'use client';

import { useState, useEffect } from 'react';
import Link from '@/next-compat';
import { useRouter } from '@/next-compat';
import {
  ArrowRight,
  Lock,
  Heart,
  Mic,
  Send,
  Shield,
  AlertCircle,
  CameraOff,
  UserCheck,
  Briefcase,
  Stethoscope,
  Cpu,
} from 'lucide-react';
import TopNavigation from '@/components/layout/top-navigation';
import AarvyaLogo from '@/components/ui/aarvya-logo';
import { useAuth } from '@/context/auth-context';
import { useLanguage } from '@/context/language-context';
import LoginPage from '@/login/page';
import { useIsMounted } from '@/hooks/use-is-mounted';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { language: currentLang } = useLanguage();
  const isMounted = useIsMounted();
  const router = useRouter();

  useEffect(() => {
    if (isMounted && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isMounted, isAuthenticated, router]);

  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'I am here to listen. Would you like to tell me how you have been feeling?' },
    { sender: 'user', text: 'मुझे कल की सुनवाई से डर लग रहा है।' },
    { sender: 'bot', text: 'It makes sense to feel worried. Would you like a counsellor to contact you?' },
  ]);
  const [inputValue, setInputValue] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessages = [...messages, { sender: 'user', text: inputValue }];
    setMessages(newMessages);
    setInputValue('');

    setTimeout(() => {
      setMessages([
        ...newMessages,
        {
          sender: 'bot',
          text: isHindi
            ? 'आपकी भावनाएं पूरी तरह से मान्य हैं। हमारी काउंसलर टीम आपकी मदद के लिए उपस्थित है।'
            : isTelugu
            ? 'మీ భావాలు పూర్తిగా అర్థమవుతున్నాయి. మా కౌన్సిలర్ బృందం మీకు సహాయం చేయడానికి ఇక్కడ ఉంది.'
            : 'It takes courage to express that. You are in a safe space and our counsellor team is here for you.',
        },
      ]);
    }, 700);
  };

  const isHindi = currentLang === 'Hindi';
  const isTelugu = currentLang === 'Telugu';
  const tr = (en: string, hi: string, te: string) => (isHindi ? hi : isTelugu ? te : en);

  if (!isMounted || !isAuthenticated) {
    return <LoginPage onLoginSuccess={() => {}} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#142334] font-sans">
      <TopNavigation />

      <main className="flex-1">
        {/* ===================== HERO SECTION ===================== */}
        <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-[#EEF3F9]/60 via-[#F8FAFC] to-[#F8FAFC]">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                {/* Official Support Badge */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DBE2EB] shadow-xs text-xs font-medium text-slate-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Ministry of Social Justice & Empowerment</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-serif font-normal tracking-tight text-[#142334] leading-[1.15]">
                  {isHindi
                    ? 'आप हर कदम पर सहायता के पात्र हैं।'
                    : isTelugu
                    ? 'ప్రతి అడుగులోనూ మీకు సహాయం పొందే హక్కు ఉంది.'
                    : 'You deserve support at every step.'}
                </h1>

                <p className="text-base sm:text-lg text-[#64748B] max-w-xl leading-relaxed">
                  {isHindi
                    ? 'आरव्या शुरुआती दौर में ही तनाव की पहचान कर आपको प्रशिक्षित सहायकों से जोड़ता है।'
                    : isTelugu
                    ? 'ఆరవ్య ప్రారంభ దశలోనే ఒత్తిడిని గుర్తించి మిమ్మల్ని శిక్షణ పొందిన సహాయకులతో కలుపుతుంది.'
                    : 'Aarvya helps identify rising emotional distress early and connects you to trained human support.'}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
                  <Link
                    href={
                      user?.role === 'counsellor'
                        ? '/counsellor'
                        : user?.role === 'admin'
                        ? '/admin'
                        : user?.hasCompletedCheckin
                        ? '/victim'
                        : '/onboarding'
                    }
                    className="inline-flex items-center justify-center gap-2.5 h-13 px-8 rounded-full bg-[#1E3A5F] hover:bg-[#152a45] text-white font-medium text-sm shadow-sm transition group"
                  >
                    <span>
                      {user?.role === 'counsellor'
                        ? isHindi ? 'काउंसलर पोर्टल' : isTelugu ? 'కౌన్సిలర్ పోర్టల్' : 'Counsellor Portal'
                        : user?.role === 'admin'
                        ? isHindi ? 'प्रशासन पोर्टल' : isTelugu ? 'అడ్మిన్ పోర్టల్' : 'Admin Portal'
                        : user?.hasCompletedCheckin
                        ? isHindi ? 'डैशबोर्ड पर जाएं' : isTelugu ? 'డాష్‌బోర్డ్‌కు వెళ్ళండి' : 'Dashboard'
                        : isHindi ? 'सुरक्षित चेक-इन शुरू करें' : isTelugu ? 'సురక్షిత చెక్-ఇన్ ప్రారంభించండి' : 'Start secure check-in'}
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href="#privacy-by-design"
                    className="inline-flex items-center justify-center gap-2.5 h-13 px-7 rounded-full bg-white border border-[#CBD5E1] text-[#1E3A5F] hover:bg-slate-50 font-medium text-sm shadow-xs transition"
                  >
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>{isHindi ? 'गोपनीयता सुरक्षा' : 'How it protects your privacy'}</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Aarvya Companion Chat Preview Card */}
              <div className="lg:col-span-5 relative flex justify-center">
                <div className="w-full max-w-md bg-white rounded-[28px] border border-[#DBE2EB] shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 relative">
                  {/* Card Header */}
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-teal-700">
                      <Heart className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#142334]">Aarvya Companion</h3>
                      <p className="text-xs text-[#64748B]">Here to listen · human supervised</p>
                    </div>
                  </div>

                  {/* Messages Feed */}
                  <div className="py-4 space-y-3.5 min-h-[200px] max-h-[250px] overflow-y-auto pr-1">
                    {messages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                            m.sender === 'user'
                              ? 'bg-[#115E59] text-white rounded-br-xs font-medium'
                              : 'bg-[#F1F5F9] text-[#142334] rounded-bl-xs'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Chat Form */}
                  <form onSubmit={handleSendMessage} className="pt-2">
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Type how you are feeling..."
                        className="w-full h-11 pl-4 pr-20 text-xs sm:text-sm rounded-full border border-[#D1DBE6] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 transition"
                      />
                      <div className="absolute right-1.5 flex items-center gap-1">
                        <button
                          type="button"
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full"
                          aria-label="Voice input"
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                        <button
                          type="submit"
                          className="p-1.5 bg-[#1E3A5F] hover:bg-[#152a45] text-white rounded-full transition"
                          aria-label="Send message"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Floating Distress Score Badge overlapping bottom-left */}
                  <div className="absolute -bottom-6 -left-3 sm:-left-6 bg-white border border-[#DBE2EB] rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center font-bold text-[#B45309] text-sm">
                      52
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#142334]">Moderate — support available</p>
                      <p className="text-[11px] text-[#64748B]">Reviewed by trained counsellor</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== HOW IT WORKS SECTION ===================== */}
        <section className="py-16 bg-[#F8FAFC]">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="mb-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                {tr('HOW IT WORKS', 'यह कैसे काम करता है', 'ఇది ఎలా పనిచేస్తుంది')}
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-normal text-[#142334] mt-1.5">
                {tr(
                  'Gentle, regular check-ins. Real people when it matters.',
                  'सौम्य, नियमित चेक-इन। जब ज़रूरत हो तब वास्तविक मानवीय सहायता।',
                  'సున్నితమైన, క్రమమైన చెక్-ఇన్‌లు. అవసరమైనప్పుడు నిజమైన వ్యక్తుల సహాయం.'
                )}
              </h2>
            </div>

            {/* Disclaimer Banner */}
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
              <p className="text-xs sm:text-sm text-amber-900 leading-normal">
                {tr(
                  'This platform supports well-being monitoring. It does not provide a medical diagnosis or replace emergency services.',
                  'यह मंच स्वास्थ्य निगरानी में सहायता करता है। यह चिकित्सा निदान प्रदान नहीं करता या आपातकालीन सेवाओं का स्थान नहीं लेता।',
                  'ఈ వేదిక శ్రేయస్సు పర్యవేక్షణకు సహాయపడుతుంది. ఇది వైద్య నిర్ధారణను అందించదు లేదా అత్యవసర సేవలను భర్తీ చేయదు.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* ===================== PRIVACY BY DESIGN SECTION ===================== */}
        <section id="privacy-by-design" className="py-20 bg-[#132C48] text-white">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  {tr('PRIVACY BY DESIGN', 'गोपनीयता-प्रथम डिज़ाइन', 'గోప్యత-మొదటి డిజైన్')}
                </span>
                <h2 className="text-3xl sm:text-4xl font-serif font-normal text-white mt-1.5">
                  {tr(
                    'Built around dignity, choice and safety.',
                    'गरिमा, विकल्प और सुरक्षा के इर्द-गिर्द निर्मित।',
                    'గౌరవం, ఎంపిక మరియు భద్రత చుట్టూ నిర్మించబడింది.'
                  )}
                </h2>
              </div>
              <Link
                href="/privacy"
                className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-cyan-300 hover:text-white transition group"
              >
                <span>{tr('Read our safeguards', 'हमारे सुरक्षा उपाय पढ़ें', 'మా భద్రతా చర్యలను చదవండి')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* 4 Safeguard Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm hover:bg-white/10 transition">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-cyan-300 mb-4">
                  <Shield className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {tr('Your consent matters', 'आपकी सहमति मायने रखती है', 'మీ సమ్మతి ముఖ్యం')}
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {tr(
                    'Every feature is opt-in. Pause or withdraw at any time.',
                    'हर सुविधा स्वैच्छिक है। कभी भी रोकें या वापस लें।',
                    'ప్రతి ఫీచర్ స్వచ్ఛందమైనది. ఎప్పుడైనా ఆపవచ్చు లేదా ఉపసంహరించుకోవచ్చు.'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm hover:bg-white/10 transition">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-cyan-300 mb-4">
                  <CameraOff className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {tr('Camera is optional', 'कैमरा वैकल्पिक है', 'కెమెరా ఐచ్ఛికం')}
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {tr(
                    'Never required. Skip it and still receive full support.',
                    'कभी अनिवार्य नहीं। इसे छोड़ें और फिर भी पूरा सहयोग पाएं।',
                    'ఎప్పుడూ తప్పనిసరి కాదు. దాన్ని దాటవేసినా పూర్తి సహాయం పొందండి.'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm hover:bg-white/10 transition">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-cyan-300 mb-4">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {tr('Your data is encrypted', 'आपका डेटा एन्क्रिप्टेड है', 'మీ డేటా ఎన్‌క్రిప్ట్ చేయబడింది')}
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {tr(
                    'Protected in transit and at rest, with pseudonymous IDs.',
                    'सुरक्षित और एन्क्रिप्टेड, छद्म आईडी के साथ।',
                    'రవాణాలో మరియు నిల్వలో రక్షించబడుతుంది, అజ్ఞాత IDలతో.'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm hover:bg-white/10 transition">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-cyan-300 mb-4">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {tr('Trained humans review serious alerts', 'प्रशिक्षित लोग गंभीर अलर्ट की समीक्षा करते हैं', 'శిక్షణ పొందిన వ్యక్తులు తీవ్రమైన అలర్ట్‌లను సమీక్షిస్తారు')}
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {tr(
                    'No automated decision is made about you.',
                    'आपके बारे में कोई स्वचालित निर्णय नहीं लिया जाता।',
                    'మీ గురించి ఎటువంటి ఆటోమేటెడ్ నిర్ణయం తీసుకోబడదు.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== EXPLORE PORTALS SECTION ===================== */}
        <section className="py-20 bg-[#F8FAFC]">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                  {tr('EXPLORE PORTALS', 'पोर्टल देखें', 'పోర్టల్‌లను చూడండి')}
                </span>
                <h2 className="text-3xl sm:text-4xl font-serif font-normal text-[#142334] mt-1.5">
                  {tr('Three portals, one support network.', 'तीन पोर्टल, एक सहायता नेटवर्क।', 'మూడు పోర్టల్‌లు, ఒకే సహాయ నెట్‌వర్క్.')}
                </h2>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-800">
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse"></span>
                <span>{tr('Active Role Portals', 'सक्रिय भूमिका पोर्टल', 'యాక్టివ్ రోల్ పోర్టల్స్')}</span>
              </div>
            </div>

            {/* 3 Portal Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* 1. Victim Portal */}
              <Link
                href="/victim"
                className="p-6 rounded-2xl bg-white border border-[#DBE2EB] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] flex items-center justify-center text-teal-700">
                      <Heart className="w-5 h-5 text-teal-600" />
                    </div>
                    <span className="text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition">
                      ↗
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#142334]">
                    {tr('Victim portal', 'पीड़ित पोर्टल', 'బాధితుల పోర్టల్')}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {tr(
                      'Check-ins, AI chat, translator, games & calming tools',
                      'चेक-इन, AI चैट, अनुवादक, गेम्स और शांत करने वाले साधन',
                      'చెక్-ఇన్‌లు, AI చాట్, అనువాదకుడు, ఆటలు & ప్రశాంతత సాధనాలు'
                    )}
                  </p>
                </div>
              </Link>

              {/* 2. Counsellor Portal */}
              <Link
                href="/counsellor"
                className="p-6 rounded-2xl bg-white border border-[#DBE2EB] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center text-blue-700">
                      <Stethoscope className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition">
                      ↗
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#142334]">
                    {tr('Counsellor portal', 'काउंसलर पोर्टल', 'కౌన్సిలర్ పోర్టల్')}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {tr(
                      'Priority cases & explainable alerts',
                      'प्राथमिकता वाले मामले और स्पष्ट अलर्ट',
                      'ప్రాధాన్యత కేసులు & వివరణాత్మక అలర్ట్‌లు'
                    )}
                  </p>
                </div>
              </Link>

              {/* 3. Rehabilitation Portal (Admin) */}
              <Link
                href="/admin"
                className="p-6 rounded-2xl bg-white border border-[#DBE2EB] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] flex items-center justify-center text-emerald-700">
                      <Briefcase className="w-5 h-5 text-emerald-600" />
                    </div>
                    <span className="text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition">
                      ↗
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#142334]">
                    {tr('Rehabilitation & Admin', 'पुनर्वास एवं प्रशासन', 'పునరావాసం & అడ్మిన్')}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {tr(
                      'Vocational training & compensation tracking',
                      'व्यावसायिक प्रशिक्षण और मुआवजा ट्रैकिंग',
                      'వృత్తి శిక్షణ & పరిహారం ట్రాకింగ్'
                    )}
                  </p>
                </div>
              </Link>
            </div>

            {/* Bottom Links */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/architecture"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#DBE2EB] text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-xs"
              >
                <Cpu className="w-4 h-4 text-slate-500" />
                <span>{tr('Technical architecture', 'तकनीकी वास्तुकला', 'సాంకేతిక నిర్మాణం')}</span>
              </Link>

              <Link
                href="/privacy"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#DBE2EB] text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-xs"
              >
                <Lock className="w-4 h-4 text-slate-500" />
                <span>{tr('Privacy & human oversight', 'गोपनीयता और मानवीय निगरानी', 'గోప్యత & మానవ పర్యవేక్షణ')}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ===================== FOOTER ===================== */}
      <footer className="py-10 border-t border-[#DBE2EB] bg-white">
        <div className="container mx-auto px-4 max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/90 border border-slate-200/80 shadow-2xs flex items-center justify-center p-0.5">
              <AarvyaLogo size={26} interactive={false} />
            </div>
            <div>
              <span className="text-base font-bold text-[#142334]">Aarvya</span>
              <p className="text-[8px] font-bold text-slate-400 tracking-wider uppercase">WELL-BEING SUPPORT</p>
            </div>
          </div>

          <p className="text-xs text-[#64748B] text-center sm:text-right max-w-md leading-relaxed">
            Aligned with NHAA (14566) and the Integrated National Portal. Confidential well-being support platform. Not a diagnostic tool.
          </p>
        </div>
      </footer>
    </div>
  );
}
