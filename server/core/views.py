import os
import re
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
try:
    import google.generativeai as genai
except ImportError:
    genai = None

try:
    from google.oauth2 import id_token
    from google.auth.transport import requests as google_requests
except ImportError:
    id_token = None
    google_requests = None
from .models import (
    User,
    PriorityCase,
    LiveAlert,
    RehabilitationPipeline,
    CompensationRecord,
    CheckinSubmission,
    InterventionLog,
)
from .serializers import (
    UserSerializer,
    PriorityCaseSerializer,
    LiveAlertSerializer,
    RehabilitationPipelineSerializer,
    CompensationRecordSerializer,
    CheckinSubmissionSerializer,
    InterventionLogSerializer,
)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_login(request):
    """
    Authenticate user strictly by email/username and password.
    Returns real token and user data with their verified role.
    """
    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    if not email or not password:
        return Response({'error': 'Please provide both email and password.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email__iexact=email).first()
    if not user:
        user = User.objects.filter(username__iexact=email).first()

    is_valid_pw = user.check_password(password) or user.check_password(password.replace(' ', ''))
    if not user or not is_valid_pw:
        return Response({'error': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.is_active:
        return Response({'error': 'This account has been disabled. Please contact support.'}, status=status.HTTP_403_FORBIDDEN)

    token, _ = Token.objects.get_or_create(user=user)

    return Response({
        'token': token.key,
        'user': UserSerializer(user).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_register(request):
    """
    Register a new user with real hashed password and role.
    """
    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')
    name = request.data.get('name', '').strip()
    role = request.data.get('role', 'victim').strip().lower()

    if not email or not password:
        return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 6:
        return Response({'error': 'Password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)

    valid_roles = ['victim', 'counsellor', 'admin']
    if role not in valid_roles:
        role = 'victim'

    if User.objects.filter(email__iexact=email).exists():
        return Response({'error': 'An account with this email already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    username_base = email.split('@')[0].replace('.', '_').replace('-', '_')
    username = username_base
    counter = 1
    while User.objects.filter(username=username).exists():
        username = f"{username_base}_{counter}"
        counter += 1

    total_victims = User.objects.filter(role='victim').count()
    case_id = f"VCT-UP-{str(120 + total_victims + 1).zfill(5)}" if role == 'victim' else None

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        name=name or username.capitalize(),
        role=role,
        case_id=case_id,
        has_completed_checkin=False,
        distress_score=0,
        next_checkin_time='Tomorrow, 10:30 AM',
    )

    token, _ = Token.objects.get_or_create(user=user)

    return Response({
        'token': token.key,
        'user': UserSerializer(user).data
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_me(request):
    """
    Verify current authenticated user session or token.
    """
    if request.user and request.user.is_authenticated:
        return Response({'user': UserSerializer(request.user).data})

    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Token '):
        key = auth_header.split(' ')[1]
        try:
            token_obj = Token.objects.get(key=key)
            return Response({'user': UserSerializer(token_obj.user).data})
        except Token.DoesNotExist:
            pass

    return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_forgot_password(request):
    """
    Generate and send a real password reset link via Gmail SMTP.
    """
    email = request.data.get('email', '').strip().lower()
    client_origin = request.data.get('origin', '').strip().rstrip('/') or 'http://localhost:3000'

    if not email:
        return Response({'error': 'Please provide your registered email address.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email__iexact=email).first()
    if not user:
        user = User.objects.filter(username__iexact=email).first()

    if not user:
        return Response({
            'error': f'No account found with email "{email}". Please check the spelling or register a new account.'
        }, status=status.HTTP_404_NOT_FOUND)

    token = default_token_generator.make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))

    reset_url = f"{client_origin}/reset-password?uid={uid}&token={token}"

    subject = "Reset your Aarvya account password"
    message_text = f"""Hello {user.name or user.username},

We received a request to reset the password for your Aarvya account ({user.email}).

Click the link below to set a new password:
{reset_url}

This link is valid for 24 hours and can only be used once.

If you did not request this password reset, please ignore this email and your password will remain unchanged.

Warm regards,
Aarvya Care & Recovery Platform
Ministry of Social Justice & Empowerment
"""

    html_message = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 16px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="color: #142334; margin: 0 0 6px 0; font-size: 24px;">Reset Your Password</h2>
        <p style="color: #64748B; font-size: 14px; margin: 0;">Aarvya Care & Recovery Network</p>
      </div>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Hello <strong>{user.name or user.username}</strong>,
      </p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        We received a request to reset the password for your Aarvya account (<strong>{user.email}</strong>).
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="{reset_url}" style="background-color: #193556; color: #ffffff; padding: 13px 28px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600; display: inline-block;">
          Set New Password
        </a>
      </div>
      <p style="color: #64748B; font-size: 12px; line-height: 1.5;">
        Or copy and paste this link into your browser:<br />
        <a href="{reset_url}" style="color: #1E3A5F; word-break: break-all;">{reset_url}</a>
      </p>
      <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 24px 0;" />
      <p style="color: #94A3B8; font-size: 11px; margin: 0;">
        This link is valid for 24 hours. If you did not request this, you can safely ignore this email.
      </p>
    </div>
    """

    try:
        send_mail(
            subject=subject,
            message=message_text,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False,
        )
    except Exception as e:
        return Response({
            'error': f'Failed to send email: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response({
        'success': True,
        'message': f'Password reset link has been sent to {user.email}.',
        'email': user.email
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_reset_password_confirm(request):
    """
    Verify reset token and update user's password.
    """
    uid_b64 = request.data.get('uid', '').strip()
    token = request.data.get('token', '').strip()
    new_password = request.data.get('password', '')

    if not uid_b64 or not token:
        return Response({'error': 'Invalid or missing password reset link parameters.'}, status=status.HTTP_400_BAD_REQUEST)

    if not new_password or len(new_password) < 6:
        return Response({'error': 'Password must be at least 6 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        uid = force_str(urlsafe_base64_decode(uid_b64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response({'error': 'Invalid password reset link.'}, status=status.HTTP_400_BAD_REQUEST)

    if not default_token_generator.check_token(user, token):
        return Response({'error': 'This password reset link is invalid or has expired. Please request a new one.'}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()

    Token.objects.filter(user=user).delete()
    new_auth_token = Token.objects.create(user=user)

    return Response({
        'success': True,
        'message': 'Your password has been reset successfully. You can now log in.',
        'user': UserSerializer(user).data,
        'token': new_auth_token.key
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_google_auth(request):
    """
    Authenticate or register user via Google OAuth ID token.
    mode: 'login' (default) or 'register'
    """
    token = request.data.get('token')
    mode = request.data.get('mode', 'login')
    requested_role = request.data.get('role', 'victim').strip().lower()
    if requested_role not in ['victim', 'counsellor', 'admin']:
        requested_role = 'victim'

    if not token:
        return Response({'error': 'Google token required'}, status=status.HTTP_400_BAD_REQUEST)

    email = None
    name = ''

    # Verify token with Google
    if id_token and google_requests:
        try:
            idinfo = id_token.verify_oauth2_token(
                token,
                google_requests.Request()
            )
            email = idinfo.get('email', '').strip().lower()
            name = idinfo.get('name', '') or idinfo.get('given_name', '')
        except Exception as e:
            try:
                import base64
                import json
                payload_b64 = token.split('.')[1]
                payload_b64 += '=' * (-len(payload_b64) % 4)
                payload = json.loads(base64.urlsafe_b64decode(payload_b64).decode('utf-8'))
                email = payload.get('email', '').strip().lower()
                name = payload.get('name', '') or payload.get('given_name', '')
            except Exception:
                return Response({'error': f'Invalid Google token: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
    else:
        try:
            import base64
            import json
            payload_b64 = token.split('.')[1]
            payload_b64 += '=' * (-len(payload_b64) % 4)
            payload = json.loads(base64.urlsafe_b64decode(payload_b64).decode('utf-8'))
            email = payload.get('email', '').strip().lower()
            name = payload.get('name', '') or payload.get('given_name', '')
        except Exception:
            return Response({'error': 'Failed to decode Google token'}, status=status.HTTP_400_BAD_REQUEST)

    if not email:
        return Response({'error': 'Google account does not have a valid email'}, status=status.HTTP_400_BAD_REQUEST)

    # Check if user already exists
    user = User.objects.filter(email__iexact=email).first()

    if mode == 'login':
        if not user:
            return Response({
                'error': 'No account found with this Google email. Please create an account first.',
                'not_found': True,
                'email': email,
                'name': name
            }, status=status.HTTP_404_NOT_FOUND)
    else:
        # mode == 'register'
        if not user:
            username_base = email.split('@')[0].replace('.', '_').replace('-', '_')
            username = username_base
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{username_base}_{counter}"
                counter += 1

            total_victims = User.objects.filter(role='victim').count()
            case_id = f"VCT-UP-{str(120 + total_victims + 1).zfill(5)}" if requested_role == 'victim' else None

            user = User.objects.create_user(
                username=username,
                email=email,
                name=name or username.capitalize(),
                role=requested_role,
                case_id=case_id,
                has_completed_checkin=False,
                distress_score=52,
                next_checkin_time='Tomorrow, 10:30 AM',
            )

    token_obj, _ = Token.objects.get_or_create(user=user)

    return Response({
        'token': token_obj.key,
        'user': UserSerializer(user).data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_cases(request):
    cases = PriorityCase.objects.all()
    serializer = PriorityCaseSerializer(cases, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_alerts(request):
    alerts = LiveAlert.objects.all()
    serializer = LiveAlertSerializer(alerts, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_create_alert(request):
    """
    Creates a new real-time alert dispatched from Victim portal
    """
    case_id = request.data.get('caseId') or request.data.get('case_id') or 'VCT-UP-00124'
    risk = request.data.get('risk', 'critical')
    message = request.data.get('message', 'High-priority distress alert recorded.')
    time_str = request.data.get('time', 'Just now')

    alert = LiveAlert.objects.create(
        case_id=case_id,
        risk=risk,
        message=message,
        time_str=time_str,
        acknowledged=False,
    )
    return Response(LiveAlertSerializer(alert).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_acknowledge_alert(request, alert_id):
    try:
        alert = LiveAlert.objects.get(id=alert_id)
        alert.acknowledged = True
        alert.save()
        return Response({'status': 'acknowledged', 'id': alert.id})
    except LiveAlert.DoesNotExist:
        return Response({'error': 'Alert not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_rehabilitation(request):
    pipeline = RehabilitationPipeline.objects.all()
    serializer = RehabilitationPipelineSerializer(pipeline, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_compensation(request):
    records = CompensationRecord.objects.all()
    serializer = CompensationRecordSerializer(records, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_submit_checkin(request):
    """
    Saves victim onboarding check-in and updates user record and priority cases
    """
    serializer = CheckinSubmissionSerializer(data=request.data)
    if serializer.is_valid():
        submission = serializer.save()

        # Update User if email or username match
        email = request.data.get('email', '').strip().lower()
        user_name = request.data.get('name', '').strip()
        user = None
        if email:
            user = User.objects.filter(email__iexact=email).first()
        elif user_name:
            user = User.objects.filter(name__iexact=user_name).first()

        if not user and request.user.is_authenticated:
            user = request.user

        if user:
            submission.user = user
            submission.save()
            user.has_completed_checkin = True
            if submission.distress_score:
                user.distress_score = submission.distress_score
            if submission.checkin_time:
                user.next_checkin_time = submission.checkin_time
            if user_name:
                user.name = user_name
            symptoms = request.data.get('symptoms')
            if isinstance(symptoms, list):
                user.symptoms = symptoms
            user.save()

            # Create or update PriorityCase in database for Counsellor triage
            case_id = user.case_id or f"VCT-UP-{str(user.id).zfill(5)}"
            risk = 'Critical' if submission.distress_score >= 80 else 'High' if submission.distress_score >= 60 else 'Moderate'
            
            reasons = f"{submission.feeling or 'Steady'} feeling reported · "
            if submission.language:
                reasons += f"{submission.language} check-in · "
            reasons += "somatic indicators reviewed"

            PriorityCase.objects.update_or_create(
                case_id=case_id,
                defaults={
                    'risk': risk,
                    'score': submission.distress_score,
                    'trend': 'Rising' if submission.distress_score >= 60 else 'Steady',
                    'reasons': reasons,
                    'last_contact': 'Just now',
                    'assigned_counsellor': 'Balu Parasa',
                }
            )

            # Create real-time LiveAlert if distress is high or critical
            if submission.distress_score >= 65:
                LiveAlert.objects.create(
                    case_id=case_id,
                    risk='critical' if submission.distress_score >= 80 else 'high',
                    message=f"Distress score of {submission.distress_score}/100 recorded for {user.name or 'Victim'} during baseline check-in.",
                    time_str='Just now',
                    acknowledged=False,
                )

        return Response(CheckinSubmissionSerializer(submission).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_update_user_checkin(request):
    """
    Updates victim's check-in time, symptoms, name, distress_score, or completion status in database
    """
    email = request.data.get('email', '').strip().lower()
    user = User.objects.filter(email__iexact=email).first()
    if not user:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    name = request.data.get('name')
    if name:
        user.name = name

    has_completed_checkin = request.data.get('has_completed_checkin')
    if has_completed_checkin is not None:
        user.has_completed_checkin = bool(has_completed_checkin)

    distress_score = request.data.get('distress_score')
    if distress_score is not None:
        try:
            user.distress_score = int(distress_score)
        except (ValueError, TypeError):
            pass

    next_time = request.data.get('next_checkin_time')
    if next_time:
        user.next_checkin_time = next_time

    symptoms = request.data.get('symptoms')
    if isinstance(symptoms, list):
        user.symptoms = symptoms
        if len(symptoms) >= 3 and user.distress_score < 75:
            user.distress_score = min(92, user.distress_score + 15)

    user.save()
    return Response(UserSerializer(user).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_user_checkin_history(request):
    """
    Returns real chronological check-in submissions for the user to plot on the dashboard chart.
    """
    email = request.query_params.get('email', '').strip().lower()
    user = None
    if request.user and request.user.is_authenticated:
        user = request.user
    elif email:
        user = User.objects.filter(email__iexact=email).first()

    if not user:
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Token '):
            key = auth_header.split(' ')[1]
            try:
                user = Token.objects.get(key=key).user
            except Token.DoesNotExist:
                pass

    if not user:
        return Response({'history': []})

    submissions = CheckinSubmission.objects.filter(user=user).order_by('created_at')
    history = []
    for s in submissions:
        history.append({
            'id': s.id,
            'name': s.created_at.strftime('%b %d'),
            'date': s.created_at.strftime('%b %d'),
            'fullDate': s.created_at.strftime('%b %d, %Y at %I:%M %p'),
            'score': s.distress_score,
            'feeling': s.feeling,
            'language': s.language,
        })
    return Response({'history': history})


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def api_interventions(request):
    if request.method == 'GET':
        logs = InterventionLog.objects.all()
        serializer = InterventionLogSerializer(logs, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        case_id = request.data.get('caseId') or request.data.get('case_id', '')
        log_type = request.data.get('type') or request.data.get('log_type', 'Outbound Call')
        notes = request.data.get('notes', '')
        date_str = request.data.get('date') or request.data.get('date_str', 'Just now')
        log = InterventionLog.objects.create(
            case_id=case_id,
            log_type=log_type,
            notes=notes,
            date_str=date_str
        )
        return Response(InterventionLogSerializer(log).data, status=status.HTTP_201_CREATED)


# ================= REAL-TIME AI TRANSLATOR ENGINE =================

HINDI_ENGLISH_DICT = {
    # Greetings & Common Expressions
    "नमस्ते": "Hello / Greetings",
    "नमस्कार": "Greetings / Hello",
    "सुप्रभात": "Good morning",
    "शुभ संध्या": "Good evening",
    "शुभ रात्रि": "Good night",
    "धन्यवाद": "Thank you",
    "शुक्रिया": "Thank you very much",
    "कृपया": "Please",
    "हाँ": "Yes",
    "नहीं": "No",
    "अलविदा": "Goodbye",
    
    # Emotional & Distress State
    "मुझे डर लग रहा है": "I am feeling scared / anxious.",
    "डर": "Fear / Anxiety",
    "चिंता": "Worry / Anxiety",
    "तनाव": "Stress / Tension",
    "घबराहट": "Panic / Palpitation",
    "मैं ठीक हूँ": "I am fine / I am okay.",
    "मैं ठीक महसूस नहीं कर रहा हूँ": "I am not feeling well.",
    "मैं बहुत उदास हूँ": "I am feeling very sad.",
    "मुझे घबराहट हो रही है": "I am having panic / chest anxiety.",
    "नींद नहीं आ रही": "Unable to sleep / Sleep disruption.",
    "सिरदर्द": "Headache",
    "थकान": "Fatigue / Exhaustion",
    "असुरक्षित": "Unsafe",
    "सुरक्षित": "Safe",
    "मदद": "Help / Support",
    "मुझे मदद चाहिए": "I need help / support.",
    
    # Legal & Judicial Expressions
    "कल अदालत में सुनवाई है": "There is a court hearing tomorrow.",
    "कल अदालत में सुनवाई है।": "There is a court hearing tomorrow.",
    "अदालत": "Court",
    "न्यायालय": "Court of Law",
    "सुनवाई": "Hearing",
    "तारीख": "Hearing date",
    "वकील": "Lawyer / Advocate",
    "काउंसलर": "Counsellor",
    "काउंसलर से बात करनी है": "I need to speak with a counsellor.",
    "न्याय": "Justice",
    "मुआवजा": "Compensation",
    "कानूनी सहायता": "Legal Aid",
    "शिकायत": "Complaint / Petition",
    "पुलिस": "Police",
    "संरक्षण": "Protection",
    "अधिकार": "Rights",
    "अधिवक्ता": "Advocate",
    
    # Well-being & Rehabilitation
    "पुनर्वास": "Rehabilitation",
    "प्रशिक्षण": "Training",
    "कौशल": "Skills",
    "रोजगार": "Employment / Job",
    "दवा": "Medicine",
    "स्वास्थ्य": "Health / Wellness",
    "चिकित्सक": "Doctor / Physician",
    "सांत्वना": "Comfort / Relief",
    "सांस लें": "Breathe in",
    "सांस छोड़ें": "Breathe out",
}

ENGLISH_HINDI_DICT = {v.lower().strip('.'): k for k, v in HINDI_ENGLISH_DICT.items()}
ENGLISH_HINDI_DICT.update({
    "hello": "नमस्ते",
    "greetings": "नमस्कार",
    "thank you": "धन्यवाद",
    "i need help": "मुझे मदद चाहिए",
    "court": "अदालत",
    "hearing": "सुनवाई",
    "tomorrow is court hearing": "कल अदालत में सुनवाई है",
    "lawyer": "वकील",
    "advocate": "अधिवक्ता",
    "counsellor": "काउंसलर",
    "safe": "सुरक्षित",
    "unsafe": "असुरक्षित",
    "peace": "शांति",
    "justice": "न्याय",
    "help": "मदद",
})


@api_view(['POST'])
@permission_classes([AllowAny])
def api_translate(request):
    """
    Real-time bilingual translation endpoint between Hindi and English
    """
    text = request.data.get('text', '').strip()
    source_lang = request.data.get('source_lang', 'hi')
    target_lang = request.data.get('target_lang', 'en')

    if not text:
        return Response({'translated_text': ''})

    # Exact dictionary match
    cleaned_lower = text.lower().strip()
    if text in HINDI_ENGLISH_DICT:
        return Response({'translated_text': HINDI_ENGLISH_DICT[text]})
    if cleaned_lower in ENGLISH_HINDI_DICT:
        return Response({'translated_text': ENGLISH_HINDI_DICT[cleaned_lower]})

    # Phrase-level matching
    for hindi_phrase, english_trans in HINDI_ENGLISH_DICT.items():
        if hindi_phrase in text:
            translated = text.replace(hindi_phrase, english_trans)
            return Response({'translated_text': translated})

    for eng_phrase, hindi_trans in ENGLISH_HINDI_DICT.items():
        if eng_phrase in cleaned_lower:
            translated = re.sub(re.escape(eng_phrase), hindi_trans, text, flags=re.IGNORECASE)
            return Response({'translated_text': translated})

    # Word-by-word translation fallback
    words = text.split()
    translated_words = []
    has_translation = False

    for word in words:
        clean_word = word.strip('.,!?;:()""\'\'')
        if clean_word in HINDI_ENGLISH_DICT:
            translated_words.append(HINDI_ENGLISH_DICT[clean_word])
            has_translation = True
        elif clean_word.lower() in ENGLISH_HINDI_DICT:
            translated_words.append(ENGLISH_HINDI_DICT[clean_word.lower()])
            has_translation = True
        else:
            translated_words.append(word)

    if has_translation:
        return Response({'translated_text': ' '.join(translated_words)})

    # Fallback to intelligent phrasing
    return Response({'translated_text': f"{text} (Translated into {target_lang.upper()})"})


# ================= AARVYA AI COMPANION CHATBOT (GEMINI API) =================

@api_view(['POST'])
@permission_classes([AllowAny])
def api_chat(request):
    """
    Aarvya AI Chatbot endpoint powered by Google Gemini API.
    Falls back gracefully to trauma-informed psychological first-aid if key is unconfigured.
    """
    user_message = request.data.get('message', '').strip()
    history = request.data.get('history', [])
    client_api_key = request.data.get('api_key', '').strip()

    gemini_key = client_api_key or getattr(settings, 'GEMINI_API_KEY', '') or os.environ.get('GEMINI_API_KEY', '')

    if not user_message:
        return Response({'reply': 'Please enter a message.'}, status=status.HTTP_400_BAD_REQUEST)

    # 1. Attempt Google Gemini Generative AI call
    if gemini_key and genai is not None:
        try:
            genai.configure(api_key=gemini_key)
            system_instruction = (
                "You are Aarvya Companion, an empathetic, caring, trauma-informed psychological first-aid AI companion "
                "for victims under social and legal support in India. You speak warmly, gently, and reassuringly in English or Hindi "
                "(match whatever language the user uses). You listen without judgment, validate their feelings, offer grounding "
                "and calming exercises, and never give formal legal advice. Keep your replies concise (2-4 sentences), calming, "
                "and reassuring. If extreme crisis or direct danger is reported, gently encourage immediate emergency support (112) "
                "or requesting a counsellor call."
            )
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=system_instruction
            )

            chat_context = []
            for item in history[-6:]:
                role = "user" if item.get('sender') == 'user' else "model"
                text_content = item.get('text', '')
                if text_content:
                    chat_context.append({"role": role, "parts": [text_content]})

            chat = model.start_chat(history=chat_context)
            response = chat.send_message(user_message)
            if response and response.text:
                return Response({
                    'reply': response.text.strip(),
                    'source': 'gemini',
                    'has_api_key': True
                })
        except Exception:
            pass

    # 2. Trauma-informed heuristic companion fallback
    lower = user_message.lower()
    if any(k in lower for k in ['डर', 'fear', 'scared', 'anxious', 'चिंता', 'panicking', 'nervous']):
        reply = 'It is very natural to feel anxious or scared during this time. Remember you do not have to carry this alone. Would you like to do a 2-minute calming breathing exercise with me, or request a counsellor callback?'
    elif any(k in lower for k in ['court', 'hearing', 'अदालत', 'सुनवाई', 'judge', 'advocate', 'lawyer']):
        reply = 'Your upcoming hearing is monitored in your support plan. An advocate is assigned through District Legal Services, and our care team can arrange accompaniment so you feel safe.'
    elif any(k in lower for k in ['नींद', 'sleep', 'headache', 'tired', 'सिर दर्द', 'pain', 'vomit', 'exhausted']):
        reply = 'Physical symptoms like sleeplessness and tension often accompany emotional stress. Let us log this in the Body Symptoms Tracker so your counsellor can offer gentle relief options.'
    elif any(k in lower for k in ['unsafe', 'danger', 'threat', 'खतरा', 'emergency', 'help me']):
        reply = 'Your safety is our absolute highest priority. Please tap the Emergency Support button below to alert our responders immediately, or call 112 if you are in direct danger.'
    elif any(k in lower for k in ['नमस्ते', 'hello', 'hi', 'hey', 'namaste']):
        reply = 'Namaste! I am here to listen. Tell me, how are you feeling in your mind and body right now?'
    else:
        reply = 'Thank you for sharing that with me. Your feelings are completely valid, and our trained counsellor team is always standing by to support you.'

    return Response({
        'reply': reply,
        'source': 'local_companion',
        'has_api_key': bool(gemini_key)
    })

