import React, { createContext, useContext, useState, useEffect } from 'react';

export type SupportedLanguage = 'English' | 'Hindi' | 'Telugu';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  English: {
    // Navigation
    'nav.subtitle': 'WELL-BEING SUPPORT',
    'nav.sos': 'Emergency SOS',
    'nav.login': 'Log in',
    'nav.logout': 'Log out',
    'nav.dashboard': 'Dashboard',

    // Onboarding
    'onb.step': 'Step {step} of 4',
    'onb.title.1': 'Choose your language',
    'onb.title.2': 'Your privacy & care preferences',
    'onb.title.3': 'A few details for your care plan',
    'onb.title.4': 'How are you feeling right now?',
    'onb.title.5': 'Your baseline wellness result',
    'onb.back': 'Back',
    'onb.continue': 'Continue',
    'onb.finish': 'Finish & Go to Dashboard',
    'onb.step1.desc': 'Select the language you are most comfortable with. The entire app will adapt to your choice.',
    'onb.consent.text': 'Automated gentle text check-ins',
    'onb.consent.text.desc': 'Receive supportive daily wellness prompts',
    'onb.consent.voice': 'Counsellor voice calls',
    'onb.consent.voice.desc': 'Allow trained counsellors to call if distress rises',
    'onb.consent.camera': 'Camera wellness check',
    'onb.consent.camera.desc': 'Optional non-invasive facial stress check',
    'onb.consent.med': 'Care & medication reminders',
    'onb.consent.med.desc': 'Gentle reminders for appointments and self-care',
    'onb.consent.sms': 'SMS notifications',
    'onb.consent.sms.desc': 'Receive check-in reminders via SMS',
    'onb.details.name': 'Preferred Name / Alias',
    'onb.details.age': 'Age Bracket',
    'onb.details.reach': 'Preferred Contact Mode',
    'onb.details.time': 'Preferred Check-in Time',
    'onb.feeling.Good': 'Good — Grounded & calm',
    'onb.feeling.Okay': 'Okay — Managing steady',
    'onb.feeling.Unsure': 'Unsure — Mixed emotions',
    'onb.feeling.Worried': 'Worried — Elevated stress',
    'onb.feeling.Very low': 'Very low — Immediate care needed',

    // Victim Dashboard
    'victim.greeting': 'Namaste, {name}. How are you feeling today?',
    'victim.subtitle': 'Your confidential support space · Monitored under district care guidelines',
    'victim.checkin.start': "Start Today's Check-in",
    'victim.checkin.update': "Update Today's Check-in",
    'victim.checkin.first': 'Start First Wellness Check-in',
    'victim.checkin.complete': "Complete Today's Daily Check-in",
    'victim.checkin.retake': "Update / Retake Today's Check-in",
    'victim.status.checked_in': '✓ Checked in today',
    'victim.status.due': "● Today's check-in due",
    'victim.status.pending': '● First check-in pending',
    'victim.level.not_assessed': 'Not Assessed',
    'victim.level.low': 'Low',
    'victim.level.moderate': 'Moderate',
    'victim.level.high': 'High',
    'victim.heading.not_assessed': 'Initial Wellness Assessment Pending',
    'victim.heading.low': 'Low — Wellness steady',
    'victim.heading.moderate': 'Moderate — Support available',
    'victim.heading.high': 'Elevated — Support recommended',
    'victim.desc.not_assessed': 'Welcome to Aarvya, {name}. Complete your first daily check-in to establish your baseline score and care plan.',
    'victim.desc.low': 'Your emotional indicators are stable. Routine self-care and gentle check-ins are working well.',
    'victim.desc.moderate': 'Your score is steady or showing mild tension. Aarvya is here with calming tools, and a counsellor can assist if needed.',
    'victim.desc.high': 'High emotional burden detected. A dedicated counsellor has been notified to provide immediate gentle support.',
    'victim.no_history': 'No Check-in History',
    'victim.no_history_desc': "Complete today's check-in to start tracking trends",
    'victim.next_checkin': 'NEXT GENTLE CHECK-IN',
    'victim.change_time': 'Change time',
    'victim.unsafe_title': 'I feel unsafe / need urgent support',
    'victim.unsafe_desc': 'A trained person will be alerted right away.',
    'victim.sos_badge': 'Emergency SOS',

    // Victim Actions
    'act.daily-checkin.title': 'Daily wellness check-up',
    'act.daily-checkin.desc': 'Log feelings, symptoms & real score',
    'act.chat.title': 'Talk to Aarvya chatbot',
    'act.chat.desc': 'Chat with our AI companion',
    'act.voice-assistant.title': 'AI voice assistant',
    'act.voice-assistant.desc': 'Speak naturally, get support',
    'act.translator.title': 'AI translator',
    'act.translator.desc': 'Translate in real-time',
    'act.voice-checkin.title': 'Start voice check-in',
    'act.voice-checkin.desc': 'Quick verbal wellness check',
    'act.face-check.title': 'Face detection wellness check',
    'act.face-check.desc': 'Analyze wellness indicators',
    'act.symptoms.title': 'Tell us about body symptoms',
    'act.symptoms.desc': 'Track physical symptoms',
    'act.mind-games.title': 'Mind games for wellbeing',
    'act.mind-games.desc': 'Play grounding exercises',
    'act.calming-exercise.title': 'Start 2-minute calming exercise',
    'act.calming-exercise.desc': 'Guided breathing exercise',
    'act.request-counsellor.title': 'Request counsellor call',
    'act.request-counsellor.desc': 'Schedule a call with human support',
    'act.support-plan.title': 'My support plan',
    'act.support-plan.desc': 'View your personalized plan',
    'act.case-history.title': 'My case history',
    'act.case-history.desc': 'Review past interactions',
    'act.near-me.title': 'Find help near me',
    'act.near-me.desc': 'Locate nearby support services',
    'act.reminders.title': 'Care reminders',
    'act.reminders.desc': 'Set medication & appointment reminders',

    // Daily Check-in Modal
    'modal.checkin.title': 'Daily Wellness Check-in',
    'modal.checkin.subtitle': "Record today's emotional state & physical symptoms",
    'modal.checkin.q1': '1. How are you feeling right now?',
    'modal.checkin.q2': '2. Physical symptoms experienced today',
    'modal.checkin.q2_hint': 'Select all that apply',
    'modal.checkin.court_title': 'Upcoming Court Hearing',
    'modal.checkin.court_desc': 'Do you have a legal hearing or court appointment this week?',
    'modal.checkin.preview': 'REAL-TIME SCORE CALIBRATION',
    'modal.checkin.submit': "Submit Today's Check-in",
    'modal.checkin.saving': 'Saving Check-in...',
    'modal.checkin.cancel': 'Cancel',
    'modal.checkin.saved': 'Check-in Saved!',
    'modal.checkin.step1': 'Step 1 of 3 · Language',
    'modal.checkin.step2': 'Step 2 of 3 · Support Tools',
    'modal.checkin.step3': 'Step 3 of 3 · Daily Assessment',
    'modal.checkin.lang_title': 'Select your language for today’s check-in',
    'modal.checkin.tools_title': 'Choose support tools for today',
    'modal.checkin.tools_desc': 'Select any tools you would like active during your check-in today.',
    'modal.checkin.next': 'Next',
    'modal.checkin.back': 'Back',
    'modal.checkin.yes': 'Yes (+7)',
    'modal.checkin.no': 'No',
  },

  Hindi: {
    // Navigation
    'nav.subtitle': 'कल्याण एवं सहायता',
    'nav.sos': 'आपातकालीन SOS',
    'nav.login': 'लॉग इन',
    'nav.logout': 'लॉग आउट',
    'nav.dashboard': 'डैशबोर्ड',

    // Onboarding
    'onb.step': 'चरण {step} / 4',
    'onb.title.1': 'अपनी भाषा चुनें',
    'onb.title.2': 'आपकी गोपनीयता और देखभाल प्राथमिकताएँ',
    'onb.title.3': 'आपकी देखभाल योजना के लिए कुछ विवरण',
    'onb.title.4': 'अभी आप कैसा महसूस कर रहे हैं?',
    'onb.title.5': 'आपका प्रारंभिक स्वास्थ्य परिणाम',
    'onb.back': 'पीछे',
    'onb.continue': 'आगे बढ़ें',
    'onb.finish': 'पूर्ण करें और डैशबोर्ड पर जाएँ',
    'onb.step1.desc': 'वह भाषा चुनें जिसमें आप सबसे अधिक सहज हैं। पूरा ऐप आपकी चुनी हुई भाषा में बदल जाएगा।',
    'onb.consent.text': 'स्वचालित सौम्य टेक्स्ट चेक-इन',
    'onb.consent.text.desc': 'दैनिक स्वास्थ्य और सहायता संदेश प्राप्त करें',
    'onb.consent.voice': 'काउंसलर वॉयस कॉल',
    'onb.consent.voice.desc': 'तनाव बढ़ने पर प्रशिक्षित काउंसलर को कॉल करने की अनुमति दें',
    'onb.consent.camera': 'कैमरा स्वास्थ्य जांच',
    'onb.consent.camera.desc': 'वैकल्पिक गैर-आक्रामक चेहरे के तनाव की जांच',
    'onb.consent.med': 'देखभाल और दवा अनुस्मारक',
    'onb.consent.med.desc': 'मुलाकातों और स्व-देखभाल के लिए सौम्य रिमाइंडर',
    'onb.consent.sms': 'SMS सूचनाएं',
    'onb.consent.sms.desc': 'SMS के माध्यम से चेक-इन रिमाइंडर प्राप्त करें',
    'onb.details.name': 'पसंदीदा नाम / उपनाम',
    'onb.details.age': 'आयु वर्ग',
    'onb.details.reach': 'संपर्क का पसंदीदा माध्यम',
    'onb.details.time': 'चेक-इन का पसंदीदा समय',
    'onb.feeling.Good': 'अच्छा — शांत और स्थिर',
    'onb.feeling.Okay': 'ठीक — सामान्य स्थिति',
    'onb.feeling.Unsure': 'अनिश्चित — मिश्रित भावनाएं',
    'onb.feeling.Worried': 'चिंतित — बढ़ा हुआ तनाव',
    'onb.feeling.Very low': 'बहुत कमज़ोर — तत्काल सहायता आवश्यक',

    // Victim Dashboard
    'victim.greeting': 'नमस्ते, {name}। आज आप कैसा महसूस कर रहे हैं?',
    'victim.subtitle': 'आपका गोपनीय सहायता स्थान · जिला देखभाल दिशानिर्देशों के तहत निगरानी',
    'victim.checkin.start': 'आज का चेक-इन शुरू करें',
    'victim.checkin.update': 'आज का चेक-इन अपडेट करें',
    'victim.checkin.first': 'पहला स्वास्थ्य चेक-इन शुरू करें',
    'victim.checkin.complete': 'आज का दैनिक चेक-इन पूरा करें',
    'victim.checkin.retake': 'आज का चेक-इन अपडेट / दोबारा करें',
    'victim.status.checked_in': '✓ आज का चेक-इन पूर्ण',
    'victim.status.due': '● आज का चेक-इन बाकी है',
    'victim.status.pending': '● पहला चेक-इन लंबित है',
    'victim.level.not_assessed': 'मूल्यांकन नहीं',
    'victim.level.low': 'कम (स्थिर)',
    'victim.level.moderate': 'मध्यम',
    'victim.level.high': 'उच्च (गंभीर)',
    'victim.heading.not_assessed': 'प्रारंभिक स्वास्थ्य मूल्यांकन लंबित',
    'victim.heading.low': 'कम — स्वास्थ्य स्थिर है',
    'victim.heading.moderate': 'मध्यम — सहायता उपलब्ध है',
    'victim.heading.high': 'उच्च — तत्काल सहायता की सिफारिश',
    'victim.desc.not_assessed': 'आरव्या में आपका स्वागत है, {name}। अपना आधारभूत स्कोर और देखभाल योजना बनाने के लिए पहला दैनिक चेक-इन पूरा करें।',
    'victim.desc.low': 'आपके भावनात्मक संकेतक स्थिर हैं। नियमित स्व-देखभाल और सौम्य चेक-इन अच्छा काम कर रहे हैं।',
    'victim.desc.moderate': 'आपका स्कोर स्थिर है या हल्का तनाव दिखा रहा है। आरव्या शांत करने वाले साधनों के साथ यहाँ है।',
    'victim.desc.high': 'उच्च भावनात्मक दबाव का पता चला है। तत्काल सहायता प्रदान करने के लिए एक समर्पित काउंसलर को सूचित किया गया है।',
    'victim.no_history': 'कोई चेक-इन इतिहास नहीं',
    'victim.no_history_desc': 'रुझान ट्रैक करने के लिए आज का चेक-इन पूरा करें',
    'victim.next_checkin': 'अगला सौम्य चेक-इन',
    'victim.change_time': 'समय बदलें',
    'victim.unsafe_title': 'मैं असुरक्षित महसूस कर रहा/रही हूँ / तत्काल सहायता चाहिए',
    'victim.unsafe_desc': 'एक प्रशिक्षित व्यक्ति को तुरंत सूचित किया जाएगा।',
    'victim.sos_badge': 'आपातकालीन SOS',

    // Victim Actions
    'act.daily-checkin.title': 'दैनिक स्वास्थ्य जांच',
    'act.daily-checkin.desc': 'भावनाएं, लक्षण और वास्तविक स्कोर दर्ज करें',
    'act.chat.title': 'आरव्या चैटबॉट से बात करें',
    'act.chat.desc': 'हमारे AI साथी के साथ चैट करें',
    'act.voice-assistant.title': 'AI वॉयस असिस्टेंट',
    'act.voice-assistant.desc': 'स्वाभाविक रूप से बोलें, सहायता पाएं',
    'act.translator.title': 'AI अनुवादक',
    'act.translator.desc': 'रीयल-टाइम में अनुवाद करें',
    'act.voice-checkin.title': 'वॉयस चेक-इन शुरू करें',
    'act.voice-checkin.desc': 'त्वरित मौखिक स्वास्थ्य जांच',
    'act.face-check.title': 'फेस डिटेक्शन स्वास्थ्य जांच',
    'act.face-check.desc': 'स्वास्थ्य संकेतकों का विश्लेषण करें',
    'act.symptoms.title': 'शारीरिक लक्षणों के बारे में बताएं',
    'act.symptoms.desc': 'शारीरिक लक्षणों को ट्रैक करें',
    'act.mind-games.title': 'खुशहाली के लिए माइंड गेम्स',
    'act.mind-games.desc': 'ग्राउंडिंग अभ्यास खेलें',
    'act.calming-exercise.title': '2-मिनट का शांत करने वाला व्यायाम',
    'act.calming-exercise.desc': 'निर्देशित श्वास व्यायाम',
    'act.request-counsellor.title': 'काउंसलर कॉल का अनुरोध करें',
    'act.request-counsellor.desc': 'मानवीय सहायता के लिए कॉल शेड्यूल करें',
    'act.support-plan.title': 'मेरी सहायता योजना',
    'act.support-plan.desc': 'अपनी व्यक्तिगत योजना देखें',
    'act.case-history.title': 'मेरा केस इतिहास',
    'act.case-history.desc': 'पिछली बातचीत की समीक्षा करें',
    'act.near-me.title': 'मेरे पास सहायता खोजें',
    'act.near-me.desc': 'नज़दीकी सहायता सेवाएं खोजें',
    'act.reminders.title': 'देखभाल अनुस्मारक',
    'act.reminders.desc': 'दवा और अपॉइंटमेंट रिमाइंडर सेट करें',

    // Daily Check-in Modal
    'modal.checkin.title': 'दैनिक स्वास्थ्य चेक-इन',
    'modal.checkin.subtitle': 'आज की भावनात्मक स्थिति और शारीरिक लक्षण दर्ज करें',
    'modal.checkin.q1': '1. अभी आप कैसा महसूस कर रहे हैं?',
    'modal.checkin.q2': '2. आज अनुभव किए गए शारीरिक लक्षण',
    'modal.checkin.q2_hint': 'सभी लागू विकल्प चुनें',
    'modal.checkin.court_title': 'आगामी न्यायालय सुनवाई',
    'modal.checkin.court_desc': 'क्या इस सप्ताह आपकी कोई कानूनी सुनवाई या कोर्ट अपॉइंटमेंट है?',
    'modal.checkin.preview': 'रीयल-टाइम स्कोर गणना',
    'modal.checkin.submit': 'आज का चेक-इन सबमिट करें',
    'modal.checkin.saving': 'सहेजा जा रहा है...',
    'modal.checkin.cancel': 'रद्द करें',
    'modal.checkin.saved': 'चेक-इन सहेजा गया!',
    'modal.checkin.step1': 'चरण 1 / 3 · भाषा',
    'modal.checkin.step2': 'चरण 2 / 3 · सहायता उपकरण',
    'modal.checkin.step3': 'चरण 3 / 3 · दैनिक मूल्यांकन',
    'modal.checkin.lang_title': 'आज के चेक-इन के लिए अपनी भाषा चुनें',
    'modal.checkin.tools_title': 'आज के लिए सहायता उपकरण चुनें',
    'modal.checkin.tools_desc': 'वे उपकरण चुनें जिन्हें आप आज सक्रिय रखना चाहते हैं।',
    'modal.checkin.next': 'आगे बढ़ें',
    'modal.checkin.back': 'पीछे',
    'modal.checkin.yes': 'हाँ (+7)',
    'modal.checkin.no': 'नहीं',
  },

  Telugu: {
    // Navigation
    'nav.subtitle': 'శ్రేయస్సు & సహాయం',
    'nav.sos': 'అత్యవసర SOS',
    'nav.login': 'లాగిన్',
    'nav.logout': 'లాగ్ అవుట్',
    'nav.dashboard': 'డాష్‌బోర్డ్',

    // Onboarding
    'onb.step': 'దశ {step} / 4',
    'onb.title.1': 'మీ భాషను ఎంచుకోండి',
    'onb.title.2': 'మీ గోప్యత & సంరక్షణ ప్రాధాన్యతలు',
    'onb.title.3': 'మీ సంరక్షణ ప్రణాళిక కోసం కొన్ని వివరాలు',
    'onb.title.4': 'ప్రస్తుతం మీరు ఎలా భావిస్తున్నారు?',
    'onb.title.5': 'మీ ప్రాథమిక ఆరోగ్య ఫలితం',
    'onb.back': 'వెనుకకు',
    'onb.continue': 'కొనసాగించు',
    'onb.finish': 'పూర్తి చేసి డాష్‌బోర్డ్‌కు వెళ్ళండి',
    'onb.step1.desc': 'మీకు అత్యంత సౌకర్యవంతమైన భాషను ఎంచుకోండి. మొత్తం యాప్ మీ ఎంపికకు అనుగుణంగా మారుతుంది.',
    'onb.consent.text': 'ఆటోమేటెడ్ సున్నితమైన టెక్స్ట్ చెక్-ఇన్‌లు',
    'onb.consent.text.desc': 'రోజువారీ ఆరోగ్య మరియు సహాయక సందేశాలను పొందండి',
    'onb.consent.voice': 'కౌన్సిలర్ వాయిస్ కాల్స్',
    'onb.consent.voice.desc': 'ఒత్తిడి పెరిగితే శిక్షణ పొందిన కౌన్సిలర్ కాల్ చేయడానికి అనుమతించండి',
    'onb.consent.camera': 'కెమెరా ఆరోగ్య తనిఖీ',
    'onb.consent.camera.desc': 'ఐచ్ఛిక ముఖ ఒత్తిడి తనిఖీ',
    'onb.consent.med': 'సంరక్షణ & మందుల రిమైండర్‌లు',
    'onb.consent.med.desc': 'అపాయింట్‌మెంట్లు మరియు స్వీయ-సంరక్షణ కోసం రిమైండర్‌లు',
    'onb.consent.sms': 'SMS నోటిఫికేషన్‌లు',
    'onb.consent.sms.desc': 'SMS ద్వారా చెక్-ఇన్ రిమైండర్‌లను పొందండి',
    'onb.details.name': 'మీ పేరు / మారుపేరు',
    'onb.details.age': 'వయస్సు విభాగం',
    'onb.details.reach': 'సంప్రదించడానికి ఇష్టమైన మార్గం',
    'onb.details.time': 'చెక్-ఇన్ కోసం ఇష్టమైన సమయం',
    'onb.feeling.Good': 'బాగుంది — ప్రశాంతంగా & స్థిరంగా',
    'onb.feeling.Okay': 'పర్వాలేదు — సాధారణ స్థితి',
    'onb.feeling.Unsure': 'అనిశ్చితం — మిశ్రమ భావాలు',
    'onb.feeling.Worried': 'ఆందోళన — పెరిగిన ఒత్తిడి',
    'onb.feeling.Very low': 'చాలా తక్కువ — తక్షణ సహాయం అవసరం',

    // Victim Dashboard
    'victim.greeting': 'నమస్తే, {name}. ఈరోజు మీరు ఎలా భావిస్తున్నారు?',
    'victim.subtitle': 'మీ గోప్యమైన సహాయక వేదిక · జిల్లా సంరక్షణ మార్గదర్శకాల ప్రకారం పర్యవేక్షించబడుతుంది',
    'victim.checkin.start': 'ఈరోజు చెక్-ఇన్ ప్రారంభించండి',
    'victim.checkin.update': 'ఈరోజు చెక్-ఇన్ అప్‌డేట్ చేయండి',
    'victim.checkin.first': 'మొదటి ఆరోగ్య చెక్-ఇన్ ప్రారంభించండి',
    'victim.checkin.complete': 'ఈరోజు రోజువారీ చెక్-ఇన్ పూర్తి చేయండి',
    'victim.checkin.retake': 'ఈరోజు చెక్-ఇన్ అప్‌డేట్ / మళ్ళీ చేయండి',
    'victim.status.checked_in': '✓ ఈరోజు చెక్-ఇన్ పూర్తయింది',
    'victim.status.due': '● ఈరోజు చెక్-ఇన్ పెండింగ్‌లో ఉంది',
    'victim.status.pending': '● మొదటి చెక్-ఇన్ పెండింగ్‌లో ఉంది',
    'victim.level.not_assessed': 'అంచనా వేయలేదు',
    'victim.level.low': 'తక్కువ (స్థిరంగా)',
    'victim.level.moderate': 'మధ్యస్థం',
    'victim.level.high': 'అధికం (తీవ్రం)',
    'victim.heading.not_assessed': 'ప్రాథమిక ఆరోగ్య అంచనా పెండింగ్‌లో ఉంది',
    'victim.heading.low': 'తక్కువ — ఆరోగ్యం స్థిరంగా ఉంది',
    'victim.heading.moderate': 'మధ్యస్థం — సహాయం అందుబాటులో ఉంది',
    'victim.heading.high': 'అధికం — తక్షణ సహాయం సిఫార్సు చేయబడింది',
    'victim.desc.not_assessed': 'ఆరవ్యకు స్వాగతం, {name}. మీ ప్రాథమిక స్కోర్ మరియు సంరక్షణ ప్రణాళికను రూపొందించడానికి మొదటి రోజువారీ చెక్-ఇన్ పూర్తి చేయండి.',
    'victim.desc.low': 'మీ భావోద్వేగ సూచికలు స్థిరంగా ఉన్నాయి. సాధారణ స్వీయ-సంరక్షణ బాగా పనిచేస్తోంది.',
    'victim.desc.moderate': 'మీ స్కోర్ స్థిరంగా ఉంది లేదా స్వల్ప ఒత్తిడిని చూపుతోంది. ఆరవ్య ప్రశాంతత సాధనాలతో ఇక్కడ ఉంది.',
    'victim.desc.high': 'అధిక భావోద్వేగ భారం గుర్తించబడింది. తక్షణ సహాయం అందించడానికి కౌన్సిలర్‌కు తెలియజేయబడింది.',
    'victim.no_history': 'చెక్-ఇన్ చరిత్ర లేదు',
    'victim.no_history_desc': 'ట్రెండ్‌లను ట్రాక్ చేయడానికి ఈరోజు చెక్-ఇన్ పూర్తి చేయండి',
    'victim.next_checkin': 'తదుపరి సున్నితమైన చెక్-ఇన్',
    'victim.change_time': 'సమయం మార్చండి',
    'victim.unsafe_title': 'నాకు అసురక్షితంగా అనిపిస్తోంది / తక్షణ సహాయం కావాలి',
    'victim.unsafe_desc': 'శిక్షణ పొందిన వ్యక్తికి వెంటనే తెలియజేయబడుతుంది.',
    'victim.sos_badge': 'అత్యవసర SOS',

    // Victim Actions
    'act.daily-checkin.title': 'రోజువారీ ఆరోగ్య తనిఖీ',
    'act.daily-checkin.desc': 'భావాలు, లక్షణాలు & నిజమైన స్కోర్ నమోదు చేయండి',
    'act.chat.title': 'ఆరవ్య చాట్‌బాట్‌తో మాట్లాడండి',
    'act.chat.desc': 'మా AI సహాయకుడితో చాట్ చేయండి',
    'act.voice-assistant.title': 'AI వాయిస్ అసిస్టెంట్',
    'act.voice-assistant.desc': 'సహజంగా మాట్లాడండి, సహాయం పొందండి',
    'act.translator.title': 'AI అనువాదకుడు',
    'act.translator.desc': 'రియల్-టైమ్‌లో అనువదించండి',
    'act.voice-checkin.title': 'వాయిస్ చెక్-ఇన్ ప్రారంభించండి',
    'act.voice-checkin.desc': 'త్వరిత మౌఖిక ఆరోగ్య తనిఖీ',
    'act.face-check.title': 'ముఖ గుర్తింపు ఆరోగ్య తనిఖీ',
    'act.face-check.desc': 'ఆరోగ్య సూచికలను విశ్లేషించండి',
    'act.symptoms.title': 'శారీరక లక్షణాల గురించి చెప్పండి',
    'act.symptoms.desc': 'శారీరక లక్షణాలను ట్రాక్ చేయండి',
    'act.mind-games.title': 'శ్రేయస్సు కోసం మైండ్ గేమ్స్',
    'act.mind-games.desc': 'ప్రశాంతత వ్యాయామాలు ఆడండి',
    'act.calming-exercise.title': '2-నిమిషాల ప్రశాంతత వ్యాయామం',
    'act.calming-exercise.desc': 'శ్వాస వ్యాయామం ప్రారంభించండి',
    'act.request-counsellor.title': 'కౌన్సిలర్ కాల్ అభ్యర్థించండి',
    'act.request-counsellor.desc': 'నిపుణుల సహాయం కోసం కాల్ షెడ్యూల్ చేయండి',
    'act.support-plan.title': 'నా సహాయ ప్రణాళిక',
    'act.support-plan.desc': 'మీ వ్యక్తిగత ప్రణాళికను చూడండి',
    'act.case-history.title': 'నా కేసు చరిత్ర',
    'act.case-history.desc': 'గత సంభాషణలను సమీక్షించండి',
    'act.near-me.title': 'నా దగ్గర సహాయం కనుగొనండి',
    'act.near-me.desc': 'సమీప సహాయ సేవలను గుర్తించండి',
    'act.reminders.title': 'సంరక్షణ రిమైండర్‌లు',
    'act.reminders.desc': 'మందులు & అపాయింట్‌మెంట్ రిమైండర్‌లు సెట్ చేయండి',

    // Daily Check-in Modal
    'modal.checkin.title': 'రోజువారీ ఆరోగ్య చెక్-ఇన్',
    'modal.checkin.subtitle': 'ఈరోజు మీ భావోద్వేగ స్థితి & శారీరక లక్షణాలను నమోదు చేయండి',
    'modal.checkin.q1': '1. ప్రస్తుతం మీరు ఎలా భావిస్తున్నారు?',
    'modal.checkin.q2': '2. ఈరోజు అనుభవించిన శారీరక లక్షణాలు',
    'modal.checkin.q2_hint': 'వర్తించేవన్నీ ఎంచుకోండి',
    'modal.checkin.court_title': 'రాబోయే కోర్టు విచారణ',
    'modal.checkin.court_desc': 'ఈ వారం మీకు ఏదైనా కోర్టు విచారణ లేదా లీగల్ అపాయింట్‌మెంట్ ఉందా?',
    'modal.checkin.preview': 'రియల్-టైమ్ స్కోర్ లెక్కింపు',
    'modal.checkin.submit': 'ఈరోజు చెక్-ఇన్ సమర్పించండి',
    'modal.checkin.saving': 'సేవ్ అవుతోంది...',
    'modal.checkin.cancel': 'రద్దు చేయండి',
    'modal.checkin.saved': 'చెక్-ఇన్ సేవ్ చేయబడింది!',
    'modal.checkin.step1': 'దశ 1 / 3 · భాష',
    'modal.checkin.step2': 'దశ 2 / 3 · సహాయక సాధనాలు',
    'modal.checkin.step3': 'దశ 3 / 3 · రోజువారీ అంచనా',
    'modal.checkin.lang_title': 'ఈరోజు చెక్-ఇన్ కోసం మీ భాషను ఎంచుకోండి',
    'modal.checkin.tools_title': 'ఈరోజు కోసం సహాయక సాధనాలను ఎంచుకోండి',
    'modal.checkin.tools_desc': 'ఈరోజు మీ చెక్-ఇన్ సమయంలో మీరు ఉపయోగించాలనుకుంటున్న సాధనాలను ఎంచుకోండి.',
    'modal.checkin.next': 'తదుపరి',
    'modal.checkin.back': 'వెనుకకు',
    'modal.checkin.yes': 'అవును (+7)',
    'modal.checkin.no': 'కాదు',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('aarvya_language');
      if (saved === 'English' || saved === 'Hindi' || saved === 'Telugu') {
        return saved;
      }
    }
    return 'English';
  });

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('aarvya_language', lang);
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language === 'Hindi' ? 'hi' : language === 'Telugu' ? 'te' : 'en';
    }
  }, [language]);

  const t = (key: string, params?: Record<string, string | number>): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.English;
    let text = dict[key] || TRANSLATIONS.English[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
