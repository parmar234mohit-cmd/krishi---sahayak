import React, { useEffect, useRef, useState } from 'react';
import {
  Sprout,
  Sparkles,
  ArrowDown,
  CloudSun,
  TrendingUp,
  Microscope,
  Landmark,
  GraduationCap,
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Heart,
  Sun,
  Leaf,
  ArrowRight,
  Code2,
  Compass
} from 'lucide-react';

/**
 * Clean LinkedIn brand SVG icon (lucide-react v1.x removed brand icons)
 */
function LinkedInIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

/**
 * Lightweight IntersectionObserver scroll-reveal wrapper
 * Respects prefers-reduced-motion and avoids external animation libraries.
 */
function Reveal({ children, className = '', delayMs = 0 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: isVisible ? `${delayMs}ms` : '0ms' }}
      className={`${isVisible ? 'reveal-visible' : 'reveal-hidden'} ${className}`}
    >
      {children}
    </div>
  );
}

export default function AboutUsSection({ setActiveTab }) {
  const scrollToIntro = () => {
    const target = document.getElementById('about-krishi-intro');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const features = [
    {
      id: 'weather',
      title: 'मौसम जानकारी',
      description: 'स्थानीय मौसम और पूर्वानुमान की जानकारी।',
      icon: CloudSun,
      gradient: 'from-sky-500 to-blue-600',
      badge: 'लाइव Open-Meteo'
    },
    {
      id: 'mandi',
      title: 'मंडी भाव',
      description: 'मध्य प्रदेश की मंडियों में उपलब्ध कृषि उपज के भाव।',
      icon: TrendingUp,
      gradient: 'from-amber-500 to-orange-600',
      badge: 'AGMARKNET डेटा'
    },
    {
      id: 'disease',
      title: 'फसल रोग पहचान',
      description: 'फसल की समस्याओं को समझने में डिजिटल सहायता।',
      icon: Microscope,
      gradient: 'from-emerald-500 to-green-700',
      badge: 'डिजिटल जांच'
    },
    {
      id: 'schemes',
      title: 'किसान योजनाएँ',
      description: 'केंद्र और मध्य प्रदेश सरकार की कृषि योजनाओं की जानकारी।',
      icon: Landmark,
      gradient: 'from-teal-500 to-emerald-700',
      badge: 'आधिकारिक पोर्टल'
    }
  ];

  const developerSkills = [
    'Python',
    'Data Analytics',
    'NumPy',
    'Pandas',
    'SQL',
    'Power BI'
  ];

  const farmerGallery = [
    {
      src: '/images/farmers/pexels-arghadeep-chinya-2154986040-41098874.jpg',
      alt: 'भारतीय कृषि एवं हरियाली',
      span: 'sm:col-span-2 sm:row-span-2'
    },
    {
      src: '/images/farmers/pexels-drphotographer152-32938357.jpg',
      alt: 'खेत में श्रम और समर्पण',
      span: ''
    },
    {
      src: '/images/farmers/pexels-rohit-sharma-1230131-31551947.jpg',
      alt: 'कृषि संस्कृति और फसल',
      span: ''
    },
    {
      src: '/images/farmers/pexels-rabindra-sundar-de-2810538-29282018.jpg',
      alt: 'अन्नदाता और प्राकृतिक खेती',
      span: 'sm:col-span-2'
    }
  ];

  return (
    <div className="space-y-10 sm:space-y-14 pb-6 overflow-x-hidden">
      
      {/* ================================================================
          SECTION 1 — HERO / INTRODUCTION
      ================================================================ */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl border border-emerald-900/20 min-h-[430px] sm:min-h-[500px] flex items-center">
        {/* Background Farmer Photography */}
        <img
          src="/images/farmers/pexels-lenskachakkar-1747555969-30269788.jpg"
          alt="भारतीय किसान और हरियाली"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105 transition-transform duration-1000"
        />

        {/* Nature-inspired Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-kisan-950/92 via-kisan-900/80 to-emerald-900/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-kisan-950/85 via-transparent to-transparent" />

        {/* Soft Animated Background Shapes */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-emerald-400/15 blur-2xl animate-float-slow pointer-events-none" />
        <div className="absolute -bottom-20 left-1/3 w-72 h-72 rounded-full bg-harvest-400/15 blur-2xl animate-float-reverse pointer-events-none" />

        {/* Subtle Floating Agricultural Elements */}
        <div className="hidden md:flex absolute top-10 right-12 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 items-center justify-center text-harvest-300 animate-float-slow pointer-events-none">
          <Sun className="w-7 h-7" />
        </div>
        <div className="hidden md:flex absolute bottom-12 right-24 w-12 h-12 rounded-2xl bg-emerald-400/15 backdrop-blur-md border border-emerald-300/25 items-center justify-center text-emerald-200 animate-float-reverse pointer-events-none">
          <Leaf className="w-6 h-6" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-3xl px-6 py-12 sm:px-12 sm:py-16 text-white space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-emerald-100">
            <Sprout className="w-4 h-4 text-emerald-300" />
            <span>कृषि सहायक • मध्य प्रदेश</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
            तकनीक के साथ{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-harvest-300 to-emerald-200">
              खेती का नया भविष्य
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-emerald-50/95 leading-relaxed max-w-2xl font-medium">
            किसानों तक सही जानकारी, आधुनिक तकनीक और डिजिटल कृषि समाधान पहुँचाने की एक पहल।
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={scrollToIntro}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-950/40 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span>परियोजना के बारे में जानें</span>
              <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-semibold text-sm transition-all"
            >
              <span>मुख्य डैशबोर्ड देखें</span>
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2 — ABOUT KRISHI SAHAYAK
      ================================================================ */}
      <section id="about-krishi-intro" className="scroll-mt-24">
        <Reveal>
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              
              {/* Left Text Storytelling */}
              <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
                <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <Compass className="w-3.5 h-3.5 text-emerald-600" />
                  <span>हमारा परिचय</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                  कृषि सहायक —{' '}
                  <span className="text-emerald-700">स्मार्ट खेती की ओर एक कदम</span>
                </h2>

                <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  <p>
                    कृषि सहायक मध्य प्रदेश के किसानों के लिए बनाया गया एक डिजिटल कृषि प्लेटफॉर्म है, जिसका उद्देश्य मौसम, मंडी भाव, फसल स्वास्थ्य और सरकारी योजनाओं जैसी उपयोगी जानकारी को एक ही स्थान पर सरलता से उपलब्ध कराना है।
                  </p>
                  <p>
                    हमारा प्रयास है कि आधुनिक तकनीक और डिजिटल समाधानों के माध्यम से किसानों को जानकारी प्राप्त करने और बेहतर कृषि निर्णय लेने में सहायता मिले।
                  </p>
                </div>

                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-kisan-50/80 border border-kisan-200/80 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">मध्य प्रदेश केंद्रित</span>
                      <span className="text-[11px] text-slate-600">स्थानीय भाषा व क्षेत्रीय डेटा</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-harvest-50/80 border border-harvest-200/80 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-harvest-600 text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">सरल देवनागरी हिंदी</span>
                      <span className="text-[11px] text-slate-600">किसान-अनुकूल डिज़ाइन</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Farmer Visual */}
              <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] overflow-hidden group">
                <img
                  src="/images/farmers/pexels-rabindra-sundar-de-2810538-29282018.jpg"
                  alt="मध्य प्रदेश की खेती और किसान"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-kisan-950/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-white/10 lg:to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-sm">
                  <p className="text-xs font-bold text-emerald-950 flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>सही समय पर सही कृषि जानकारी, हर किसान की आवश्यकता</span>
                  </p>
                </div>
              </div>

            </div>
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SECTION 3 — OUR VISION
      ================================================================ */}
      <section>
        <Reveal>
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-kisan-900 via-emerald-900 to-kisan-950 animate-gradient-flow p-8 sm:p-12 lg:p-16 text-white shadow-lg border border-emerald-800/60">
            {/* Subtle decorative elements */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-harvest-400/10 rounded-full blur-3xl pointer-events-none" />
            <Sprout className="hidden sm:block absolute bottom-6 right-8 w-28 h-28 text-white/5 pointer-events-none" />

            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-bold text-harvest-300">
                <Sparkles className="w-4 h-4" />
                <span>हमारा विज़न</span>
              </div>

              <blockquote className="text-lg sm:text-2xl lg:text-[26px] font-bold leading-relaxed sm:leading-loose text-emerald-50">
                “मेरा उद्देश्य{' '}
                <span className="text-harvest-300 underline decoration-harvest-400/50 decoration-2 underline-offset-4">
                  आधुनिक तकनीक, आर्टिफिशियल इंटेलिजेंस और डिजिटल कृषि समाधानों
                </span>{' '}
                के माध्यम से{' '}
                <span className="text-emerald-300">
                  मध्य प्रदेश के किसानों
                </span>{' '}
                को मौसम, मंडी भाव, फसल रोग पहचान और सरकारी योजनाओं की उपयोगी जानकारी एक ही मंच पर उपलब्ध कराना है, ताकि किसान बेहतर निर्णय ले सकें और खेती को अधिक{' '}
                <span className="text-harvest-300">
                  स्मार्ट एवं आसान
                </span>{' '}
                बना सकें।”
              </blockquote>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SECTION 4 — WHAT KRISHI SAHAYAK OFFERS
      ================================================================ */}
      <section className="space-y-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
              <span>प्लेटफॉर्म की मुख्य सुविधाएँ</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              कृषि सहायक क्या प्रदान करता है
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              किसी भी सुविधा का उपयोग करने के लिए कार्ड पर क्लिक करें
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <Reveal key={feat.id} delayMs={idx * 90}>
                <button
                  onClick={() => setActiveTab(feat.id)}
                  className="w-full h-full text-left group p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-emerald-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-5">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feat.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                        {feat.badge}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors mb-2">
                      {feat.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                    <span>खोलें</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          SECTION 5 — DEVELOPER PROFILE
      ================================================================ */}
      <section>
        <Reveal>
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-kisan-950 via-emerald-950 to-slate-900 text-white shadow-xl border border-emerald-800/50 p-6 sm:p-10 lg:p-12">
            {/* Soft background glow */}
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-harvest-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Profile Image */}
              <div className="lg:col-span-4 flex flex-col items-center text-center">
                <div className="relative">
                  <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full p-1.5 bg-gradient-to-tr from-emerald-400 via-harvest-300 to-teal-400 animate-soft-glow">
                    <div className="w-full h-full rounded-full overflow-hidden bg-kisan-900 border-4 border-kisan-950">
                      <img
                        src="/images/developer/file_0000000023f08211b8e41dc99006f5dd-3.png"
                        alt="Mohit Parmar - Student Developer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-3.5 py-1 rounded-full bg-emerald-500 text-kisan-950 text-[11px] font-extrabold shadow-md">
                    Student Developer
                  </div>
                </div>
              </div>

              {/* Profile Details */}
              <div className="lg:col-span-8 space-y-5 text-center lg:text-left">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300 block mb-1">
                    डेवलपर परिचय (Developer Profile)
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
                    Mohit Parmar
                  </h2>
                  <p className="text-sm sm:text-base font-semibold text-harvest-300 mt-1">
                    Student Developer – Krishi Sahayak
                  </p>
                </div>

                {/* Education & Location Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-start gap-3">
                    <GraduationCap className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[11px] text-emerald-200/80 block">संस्थान व पाठ्यक्रम</span>
                      <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                        Madhav Institute of Technology and Science, Gwalior
                      </p>
                      <p className="text-xs text-emerald-200 mt-0.5">
                        B.Tech – Artificial Intelligence & Robotics
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-harvest-300 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[11px] text-emerald-200/80 block">स्थान (Location)</span>
                      <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                        Shujalpur, District Shajapur, Madhya Pradesh
                      </p>
                      <p className="text-xs text-emerald-200 mt-0.5">
                        मध्य प्रदेश, भारत
                      </p>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <span className="text-xs font-semibold text-emerald-200/90 flex items-center justify-center lg:justify-start gap-1.5 mb-2.5">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    <span>तकनीकी कौशल (Skills)</span>
                  </span>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                    {developerSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-emerald-500/25 border border-white/15 hover:border-emerald-400/60 text-xs font-semibold text-emerald-50 transition-all duration-200 hover:-translate-y-0.5 cursor-default"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Contact Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <a
                    href="https://www.linkedin.com/in/mohit-parmar-b01963348/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#0958a8] text-white text-xs sm:text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5"
                  >
                    <LinkedInIcon className="w-4 h-4" />
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>

                  <a
                    href="mailto:parmar234mohit@gmail.com"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5"
                  >
                    <Mail className="w-4 h-4" />
                    <span>ईमेल करें</span>
                  </a>

                  <a
                    href="tel:9575229042"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5"
                  >
                    <Phone className="w-4 h-4 text-harvest-300" />
                    <span>9575229042</span>
                  </a>
                </div>
              </div>

            </div>
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SECTION 6 — FARMERS / EMOTIONAL CONNECTION
      ================================================================ */}
      <section className="space-y-6">
        <Reveal>
          <div className="bg-gradient-to-br from-soil-50 via-white to-kisan-50/70 rounded-3xl border border-soil-200/80 p-6 sm:p-10 shadow-sm">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-harvest-100 text-harvest-700 border border-harvest-200 text-xs font-bold">
                <Heart className="w-3.5 h-3.5 fill-harvest-500 text-harvest-600" />
                <span>अन्नदाता को समर्पित</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                किसान ही हमारी प्रेरणा हैं
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                भारत की कृषि और किसानों के समर्पण से ही हमारा भविष्य जुड़ा है। कृषि सहायक का उद्देश्य तकनीक को किसानों के करीब लाना और उपयोगी जानकारी को अधिक सुलभ बनाना है।
              </p>
            </div>

            {/* Responsive Farmer Stock Photography Collage */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 sm:gap-4">
              {farmerGallery.map((img, i) => (
                <div
                  key={i}
                  className={`group relative rounded-2xl overflow-hidden bg-soil-100 border border-soil-200/70 shadow-xs aspect-[4/3] sm:aspect-auto sm:min-h-[190px] ${img.span}`}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-kisan-950/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SECTION 7 — CONTACT / CONNECT
      ================================================================ */}
      <section>
        <Reveal>
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 text-center space-y-6">
            <div className="max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                आइए, डिजिटल कृषि के भविष्य से जुड़ें
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                सुझाव, सहयोग या कृषि सहायक से जुड़े किसी भी प्रश्न के लिए संपर्क करें
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <a
                href="mailto:parmar234mohit@gmail.com"
                className="group p-5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-300 flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-900">ईमेल (Email)</span>
                <span className="text-xs text-slate-600 break-all">parmar234mohit@gmail.com</span>
              </a>

              <a
                href="tel:9575229042"
                className="group p-5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-harvest-50 hover:border-harvest-300 transition-all duration-300 flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-harvest-100 text-harvest-700 group-hover:bg-harvest-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <Phone className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-900">कॉल करें (Call)</span>
                <span className="text-xs font-semibold text-slate-700">+91 9575229042</span>
              </a>

              <a
                href="https://www.linkedin.com/in/mohit-parmar-b01963348/"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300 flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#0A66C2] group-hover:bg-[#0A66C2] group-hover:text-white flex items-center justify-center transition-colors">
                  <LinkedInIcon className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-900">लिंक्डइन (LinkedIn)</span>
                <span className="text-xs text-[#0A66C2] font-semibold inline-flex items-center gap-1">
                  <span>प्रोफ़ाइल देखें</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================================================================
          SECTION 8 — PAGE FOOTER
      ================================================================ */}
      <section>
        <div className="rounded-3xl bg-kisan-950 text-emerald-100 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 border border-emerald-900">
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                कृषि सहायक — मध्य प्रदेश के किसानों के लिए डिजिटल कृषि की एक पहल।
              </p>
              <p className="text-[11px] text-emerald-300/80 mt-0.5">
                स्मार्ट खेती, बेहतर निर्णय
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            {[
              { id: 'dashboard', label: 'डैशबोर्ड' },
              { id: 'weather', label: 'मौसम' },
              { id: 'mandi', label: 'मंडी भाव' },
              { id: 'disease', label: 'फसल रोग पहचान' },
              { id: 'records', label: 'खेती रिकॉर्ड' },
              { id: 'schemes', label: 'योजनाएँ' }
            ].map((nav) => (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-emerald-600 text-emerald-50 font-semibold transition-colors"
              >
                {nav.label}
              </button>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
