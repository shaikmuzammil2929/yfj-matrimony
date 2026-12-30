import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  Heart,
  Home,
  Info,
  Lock,
  LogIn,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Send,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const HERO_SLIDES = [
  {
    src: '/assets/hero-couple-main.png',
    alt: 'YFJ Matrimony Romantic Couple',
    caption: 'Bringing Hearts Together',
    sub: 'Find Your Perfect Life Partner on YFJ Matrimony',
    posClass: 'object-[55%_top] lg:object-[82%_15%]',
  },
  {
    src: '/assets/wedding-hands.jpg',
    alt: 'Indian Bride and Groom Holding Hands',
    caption: '100% Family-Oriented Matchmaking',
    sub: 'Trusted by Thousands of Families',
    posClass: 'object-center',
  },
  {
    src: '/assets/couple-portrait.jpg',
    alt: 'Happy Indian Couple - YFJ Matrimony',
    caption: 'Verified Profiles & Real Connections',
    sub: 'Your Family. Your Future. Our Priority.',
    posClass: 'object-[50%_15%] lg:object-[82%_20%]',
  },
];

export const PublicHomeScreen: React.FC = () => {
  const {
    navigate,
    isAuthenticated,
    platformSettings,
    sections,
    plans,
    setFilters,
    showToast,
  } = useApp();

  const cms = sections.public_home?.fields || {};
  const heroSlides = cms.heroBannerUrl
    ? [
        {
          ...HERO_SLIDES[0],
          src: cms.heroBannerUrl,
        },
        ...HERO_SLIDES.slice(1),
      ]
    : HERO_SLIDES;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [searchTab, setSearchTab] = useState<'id' | 'basic' | 'advanced'>('basic');

  type PublicPage = 'home' | 'about' | 'services' | 'why-yfj' | 'registration' | 'contact';
  const getInitialPage = (): PublicPage => {
    if (typeof window === 'undefined') return 'home';
    const p = window.location.pathname.toLowerCase();
    if (p.startsWith('/about')) return 'about';
    if (p.startsWith('/services')) return 'services';
    if (p.startsWith('/why-yfj')) return 'why-yfj';
    if (p.startsWith('/registration')) return 'registration';
    if (p.startsWith('/contact')) return 'contact';
    return 'home';
  };
  const [activePage, setActivePage] = useState<PublicPage>(getInitialPage);

  useEffect(() => {
    const onPop = () => setActivePage(getInitialPage());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal-section');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => {
      el.classList.remove('is-visible');
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [activePage]);
  const [lookingFor, setLookingFor] = useState('Bride');
  const [minAge, setMinAge] = useState(21);
  const [maxAge, setMaxAge] = useState(35);
  const [religion, setReligion] = useState('All');
  const [community, setCommunity] = useState('All');
  const [profileIdQuery, setProfileIdQuery] = useState('');

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    mobile: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const openSectionPage = (page: PublicPage) => {
    setMobileMenuOpen(false);
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const target = page === 'home' ? '/' : `/${page}`;
      if (window.location.pathname !== target) {
        window.history.pushState({}, '', target);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    if (id === 'about' || id === 'services' || id === 'why-yfj' || id === 'contact') {
      openSectionPage(id);
      return;
    }
    if (id === 'how-it-works') {
      openSectionPage('registration');
      return;
    }
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((prev) => ({
      ...prev,
      query: searchTab === 'id' ? profileIdQuery.trim() : community !== 'All' ? community : '',
      minAge,
      maxAge,
      religion,
    }));
    if (isAuthenticated) {
      navigate('matches');
    } else {
      showToast('Please sign in or create your free profile to view matching profiles.');
      navigate('auth');
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      showToast('Please fill in your name, email, and message.');
      return;
    }
    setContactSubmitting(true);
    try {
      await api.submitPublicContact(contactForm);
      setContactSuccess(true);
      setContactForm({ name: '', mobile: '', email: '', subject: '', message: '' });
      showToast('Thank you! Your message has been sent to YFJ Matrimony support.');
    } catch (err: any) {
      showToast(err.message || 'Could not send message. Please try again.');
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      await api.submitPublicContact({
        name: 'Newsletter Subscriber',
        mobile: '',
        email: newsletterEmail.trim(),
        subject: 'Newsletter Subscription',
        message: `Subscribed ${newsletterEmail.trim()} to YFJ Matrimony updates.`,
      });
      showToast('Subscribed to YFJ Matrimony updates!');
      setNewsletterEmail('');
    } catch (err: any) {
      showToast(err.message || 'Could not subscribe right now.');
    }
  };

  const heroHeading = cms.heroHeading || 'Find Your Perfect Life Partner';
  const heroDescription =
    cms.heroDescription ||
    'Discover meaningful relationships and begin your beautiful journey with YFJ Matrimony. Trusted by thousands of families, chosen by millions of hearts.';
  const aboutText =
    cms.aboutText ||
    'Welcome to YFJ Matrimony – A Trusted Platform for Finding Your Life Partner. At YFJ Matrimony, we believe that marriage is a beautiful bond built on love, trust, understanding, and commitment. Our mission is to help individuals find their perfect life partner and begin a wonderful journey together.';
  const visionText =
    cms.visionText ||
    'Our vision is to become a trusted matrimonial platform that brings people together and helps build happy, loving, and lifelong relationships. We aim to make every marriage journey meaningful by connecting hearts and creating beautiful beginnings.';
  const missionText =
    cms.missionText ||
    'Our mission is to connect individuals and families through a trusted and user-friendly matrimonial platform. We strive to help people find compatible life partners by providing a simple, convenient, and meaningful matchmaking experience built on trust, respect, and shared values.';

  return (
    <div className="min-h-screen w-full bg-[#FFF9FA] text-[#2D1120] overflow-x-hidden pb-16 lg:pb-0">
      {/* Top Auto-Scrolling Crimson Announcement Bar (image copy 4.png fix) */}
      <div className="bg-[#6D002D] text-white text-xs py-2 overflow-hidden border-b border-[#D4A017]/30">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 font-medium px-4">
              <span className="inline-flex items-center gap-2">
                <Heart className="w-3.5 h-3.5 text-[#F3D06B] fill-[#F3D06B]" />
                Thousands of happy marriages. One trusted platform.
              </span>
              <span className="text-[#F3D06B]">✦</span>
              <span>YFJ Matrimony — Your Family. | Your Future. | Our Priority.</span>
              <span className="text-[#F3D06B]">✦</span>
              <span>100% Verified Profiles &amp; Family-Oriented Matchmaking</span>
              <span className="text-[#F3D06B]">✦</span>
              <span>Bringing Hearts Together, Building Beautiful Futures</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-pink-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          {/* Logo + Tagline */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-left shrink-0"
          >
            <img
              src={platformSettings.logo_url || '/assets/logo.png'}
              alt="YFJ Matrimony"
              className="h-10 sm:h-12 w-auto object-contain"
            />
            <div className="hidden xl:block">
              <p className="text-[11px] font-bold tracking-wide text-[#8C0039]">
                Your Family. | Your Future. | Our Priority.
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 text-[13px] font-bold text-[#4A1D33]">
            <button type="button" onClick={() => openSectionPage('home')} className={`transition ${activePage === 'home' ? 'text-[#B8004C]' : 'hover:text-[#B8004C]'}`}>
              Home
            </button>
            <button type="button" onClick={() => openSectionPage('about')} className={`transition ${activePage === 'about' ? 'text-[#B8004C]' : 'hover:text-[#B8004C]'}`}>
              About YFJ
            </button>
            <button type="button" onClick={() => openSectionPage('services')} className={`transition ${activePage === 'services' ? 'text-[#B8004C]' : 'hover:text-[#B8004C]'}`}>
              Our Services
            </button>
            <button type="button" onClick={() => openSectionPage('why-yfj')} className={`transition ${activePage === 'why-yfj' ? 'text-[#B8004C]' : 'hover:text-[#B8004C]'}`}>
              Why Choose YFJ
            </button>
            <button type="button" onClick={() => openSectionPage('registration')} className={`transition ${activePage === 'registration' ? 'text-[#B8004C]' : 'hover:text-[#B8004C]'}`}>
              Registration
            </button>
            <button type="button" onClick={() => openSectionPage('contact')} className={`transition ${activePage === 'contact' ? 'text-[#B8004C]' : 'hover:text-[#B8004C]'}`}>
              Contact Us
            </button>
          </nav>

          {/* Auth CTA Buttons + Mobile Login Button (image copy 3.png fix) */}
          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-4 sm:px-5 py-2 rounded-full bg-yfj-btn text-white text-xs font-extrabold shadow-md hover:shadow-lg transition flex items-center gap-1.5"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border-2 border-[#B8004C] text-[#B8004C] text-xs font-extrabold hover:bg-pink-50 transition"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="hidden sm:flex px-5 py-2 rounded-full bg-yfj-btn text-white text-xs font-extrabold shadow-md hover:shadow-lg transition items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Profile</span>
                </button>
              </>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-xl border border-pink-100 text-[#8C0039] hover:bg-pink-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-pink-100 px-4 py-4 space-y-2 shadow-lg">
            {[
              { label: 'Home', action: () => openSectionPage('home') },
              { label: 'About YFJ', action: () => openSectionPage('about') },
              { label: 'Our Services', action: () => openSectionPage('services') },
              { label: 'Why Choose YFJ', action: () => openSectionPage('why-yfj') },
              { label: 'Profile Registration', action: () => openSectionPage('registration') },
              { label: 'Contact Us', action: () => openSectionPage('contact') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="block w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold text-[#4A1D33] hover:bg-pink-50 hover:text-[#B8004C]"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); navigate('home'); }}
                  className="w-full py-2.5 rounded-full bg-yfj-btn text-white text-sm font-bold"
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); navigate('auth'); }}
                    className="flex-1 py-2.5 rounded-full border-2 border-[#B8004C] text-[#B8004C] text-sm font-bold"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); navigate('auth'); }}
                    className="flex-1 py-2.5 rounded-full bg-yfj-btn text-white text-sm font-bold"
                  >
                    Create Profile
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* DEDICATED SECTION SUB-PAGE HEADER (when clicking menu option) */}
      {activePage !== 'home' && (
        <div className="bg-yfj-header text-white py-6 px-4 sm:px-6 border-b border-[#D4A017]/30">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => openSectionPage('home')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D06B] hover:underline mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </button>
              <h1 className="font-serif-brand text-2xl sm:text-3xl font-extrabold capitalize">
                {activePage === 'about'
                  ? 'About YFJ Matrimony'
                  : activePage === 'services'
                  ? 'Our Matrimonial Services'
                  : activePage === 'why-yfj'
                  ? 'Why Choose YFJ Matrimony'
                  : activePage === 'registration'
                  ? 'Profile Registration Guide'
                  : 'Contact Us'}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
              className="px-5 py-2.5 rounded-full bg-yfj-gold text-[#4A001E] text-xs font-extrabold shadow-md hover:brightness-105 transition"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Create Free Profile'}
            </button>
          </div>
        </div>
      )}

      {/* HERO SECTION WITH DYNAMIC BACKGROUND SLIDER (Home only) */}
      {activePage === 'home' && (
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF6F8] via-[#FCEBF1] to-[#F9DCE6] border-b border-pink-100">
        {/* Full-Bleed Dynamic Background Slider (Mobile + Desktop) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.src}
              src={slide.src}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-cover ${slide.posClass} brightness-105 contrast-[1.03] saturate-[1.08] transition-all duration-1000 ease-in-out ${
                heroSlide === idx ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFF6F8]/95 via-[#FFF6F8]/50 to-transparent lg:bg-gradient-to-r lg:from-[#FFF6F8]/90 lg:via-[#FFF6F8]/45 lg:to-transparent" />
        </div>
        {/* Decorative Gold & Crimson Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#D4A017]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#B8004C]/15 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-36 pb-8 sm:pt-44 sm:pb-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center relative z-10">
          {/* Hero Copy & Search Widget */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#D4A017]/40 shadow-xs text-xs font-bold text-[#8C0039]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A017]" />
              <span>Bringing Hearts Together, Building Beautiful Futures</span>
            </div>

            <h1 className="font-serif-brand text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.12] text-[#5E0027]">
              {heroHeading.split('Perfect').length > 1 ? (
                <>
                  {heroHeading.split('Perfect')[0]}
                  <span className="text-[#B8004C]">Perfect</span>
                  {heroHeading.split('Perfect')[1]}
                </>
              ) : (
                heroHeading
              )}
            </h1>

            <p className="text-sm sm:text-base text-[#4A1D33]/85 max-w-2xl leading-relaxed">
              {heroDescription}
            </p>

            {/* Primary Hero Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
                className="px-6 py-3 rounded-full bg-yfj-btn text-white text-sm font-extrabold shadow-[0_10px_25px_rgba(184,0,76,0.3)] hover:shadow-[0_12px_30px_rgba(184,0,76,0.4)] active:scale-[0.98] transition flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isAuthenticated ? 'Open Dashboard' : 'Create Your Profile'}</span>
              </button>
              {!isAuthenticated && (
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="px-6 py-3 rounded-full bg-white text-[#8C0039] border border-[#B8004C]/30 text-sm font-extrabold shadow-xs hover:bg-pink-50 transition"
                >
                  Login
                </button>
              )}
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="px-5 py-3 rounded-full text-[#8C0039] text-sm font-bold hover:bg-white/70 transition flex items-center gap-1.5"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive Quick Match Search Card */}
            <form
              onSubmit={handleHeroSearch}
              className="bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-[0_14px_40px_rgba(109,0,45,0.12)] border border-pink-100"
            >
              <div className="flex flex-wrap items-center gap-4 border-b border-pink-100 pb-3 mb-4 text-xs font-bold">
                <span className="text-[#8C0039]/70">Search By:</span>
                {[
                  { id: 'id', label: 'Profile ID' },
                  { id: 'basic', label: 'Basic Search' },
                  { id: 'advanced', label: 'Advanced Search' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSearchTab(t.id as any)}
                    className={`pb-1 border-b-2 transition ${
                      searchTab === t.id
                        ? 'border-[#B8004C] text-[#B8004C]'
                        : 'border-transparent text-[#4A1D33]/65 hover:text-[#B8004C]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {searchTab === 'id' ? (
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={profileIdQuery}
                    onChange={(e) => setProfileIdQuery(e.target.value)}
                    placeholder="Enter Profile ID (e.g. YFJ1024) or Name"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-pink-200 bg-[#FFF9FA] text-sm focus:outline-none focus:border-[#B8004C]"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-yfj-btn text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md"
                  >
                    <Search className="w-4 h-4" />
                    <span>SEARCH</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-bold text-[#4A1D33]/70 mb-1">I am looking for</label>
                    <select
                      value={lookingFor}
                      onChange={(e) => setLookingFor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-[#FFF9FA] text-xs font-semibold focus:outline-none focus:border-[#B8004C]"
                    >
                      <option value="Bride">Bride</option>
                      <option value="Groom">Groom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#4A1D33]/70 mb-1">Age From</label>
                    <select
                      value={minAge}
                      onChange={(e) => setMinAge(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-[#FFF9FA] text-xs font-semibold focus:outline-none focus:border-[#B8004C]"
                    >
                      {[18, 20, 21, 23, 25, 27, 30, 35].map((a) => (
                        <option key={a} value={a}>{a} yrs</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#4A1D33]/70 mb-1">Age To</label>
                    <select
                      value={maxAge}
                      onChange={(e) => setMaxAge(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-[#FFF9FA] text-xs font-semibold focus:outline-none focus:border-[#B8004C]"
                    >
                      {[25, 28, 30, 32, 35, 38, 42, 45].map((a) => (
                        <option key={a} value={a}>{a} yrs</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#4A1D33]/70 mb-1">Religion</label>
                    <select
                      value={religion}
                      onChange={(e) => setReligion(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-[#FFF9FA] text-xs font-semibold focus:outline-none focus:border-[#B8004C]"
                    >
                      <option value="All">All Religions</option>
                      <option value="Hindu">Hindu</option>
                      <option value="Muslim">Muslim</option>
                      <option value="Christian">Christian</option>
                      <option value="Sikh">Sikh</option>
                      <option value="Jain">Jain</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="col-span-2 sm:col-span-1 py-2.5 px-4 rounded-xl bg-yfj-btn text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition"
                  >
                    <Search className="w-4 h-4" />
                    <span>SEARCH</span>
                  </button>
                </div>
              )}
            </form>

            {/* 4 Trust Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {[
                { icon: BadgeCheck, label: 'Verified Profiles' },
                { icon: Users, label: 'Trusted Community' },
                { icon: ShieldCheck, label: 'Safe & Secure' },
                { icon: Heart, label: 'Better Matches' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.label}
                    className="flex items-center gap-2 bg-white/85 px-3 py-2 rounded-xl border border-pink-100 shadow-2xs"
                  >
                    <div className="w-7 h-7 rounded-full bg-pink-50 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#B8004C]" />
                    </div>
                    <span className="text-xs font-bold text-[#4A1D33]">{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Right Hero Dynamic Slider Card */}
          <div className="hidden lg:block lg:col-span-5 relative">
            <div className="relative rounded-[28px] overflow-hidden shadow-[0_20px_50px_rgba(109,0,45,0.22)] border-4 border-white aspect-[4/3.6] lg:aspect-[4/4.3]">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.src}
                  src={slide.src}
                  alt={slide.alt}
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-1000 ease-in-out ${
                    heroSlide === idx ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                  }`}
                />
              ))}
              <div
                className="absolute inset-x-0 bottom-0 p-5 text-white z-10"
                style={{
                  background: 'linear-gradient(0deg, rgba(94,0,39,0.9) 0%, rgba(94,0,39,0) 100%)',
                }}
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#F3D06B]">
                  {HERO_SLIDES[heroSlide].caption}
                </p>
                <p className="font-serif-brand text-lg font-bold mt-0.5">
                  {HERO_SLIDES[heroSlide].sub}
                </p>
                <div className="flex items-center gap-1.5 mt-3">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.src}
                      type="button"
                      onClick={() => setHeroSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        heroSlide === idx ? 'w-6 bg-[#F3D06B]' : 'w-2 bg-white/50 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ABOUT YFJ MATRIMONY */}
      {(activePage === 'home' || activePage === 'about') && (
      <>
      <section id="about" className="reveal-section py-14 sm:py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="relative rounded-[28px] overflow-hidden shadow-xl border-4 border-[#FFF5F7] aspect-[4/4.2]">
              <img
                src="/assets/couple-portrait.jpg"
                alt="Happy Indian Couple - YFJ Matrimony"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-pink-50 text-[#B8004C] text-xs font-extrabold uppercase tracking-wider">
              About YFJ Matrimony
            </span>
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027]">
              A Trusted Platform for Finding Your Life Partner
            </h2>
            <p className="text-sm sm:text-base text-[#4A1D33]/85 leading-relaxed">
              {aboutText}
            </p>
            <p className="text-sm sm:text-base text-[#4A1D33]/85 leading-relaxed">
              We provide a simple and user-friendly platform where individuals and families can explore profiles and connect with potential life partners who share similar values, traditions, and aspirations. YFJ Matrimony is dedicated to making the journey of finding a life partner simple, meaningful, and memorable.
            </p>
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF5F7] to-[#FDF2E6] border border-[#D4A017]/30">
              <p className="font-serif-brand text-base sm:text-lg font-bold text-[#8C0039]">
                “YFJ Matrimony – Bringing Hearts Together, Building Beautiful Futures.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR MISSION & OUR VISION */}
      <section className="reveal-section py-14 sm:py-16 px-4 sm:px-6 bg-yfj-canvas border-y border-pink-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-7 shadow-sm border border-pink-100 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-[#B8004C]">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="font-serif-brand text-2xl font-extrabold text-[#5E0027]">Our Mission</h3>
            <p className="text-sm sm:text-base text-[#4A1D33]/80 leading-relaxed">{missionText}</p>
          </div>
          <div className="bg-white rounded-3xl p-7 shadow-sm border border-pink-100 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-[#D4A017]">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="font-serif-brand text-2xl font-extrabold text-[#5E0027]">Our Vision</h3>
            <p className="text-sm sm:text-base text-[#4A1D33]/80 leading-relaxed">{visionText}</p>
          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="reveal-section py-14 sm:py-18 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#B8004C]">What Guides Us</span>
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027] mt-1">
              Our Core Values
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { title: 'Trust', desc: 'Building relationships based on honesty and confidence.', icon: ShieldCheck },
              { title: 'Respect', desc: 'Valuing every individual and their preferences.', icon: Award },
              { title: 'Privacy', desc: 'Treating personal information with utmost care.', icon: Lock },
              { title: 'Commitment', desc: 'Supporting people throughout their partner-search journey.', icon: CheckCircle2 },
              { title: 'Togetherness', desc: 'Bringing individuals and families closer through meaningful connections.', icon: Heart },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="p-5 rounded-2xl bg-[#FFF9FA] border border-pink-100 hover:border-[#B8004C]/40 hover:shadow-md transition text-center space-y-2.5"
                >
                  <div className="w-11 h-11 mx-auto rounded-full bg-white shadow-xs border border-pink-100 flex items-center justify-center text-[#B8004C]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-base text-[#5E0027]">{v.title}</h4>
                  <p className="text-xs text-[#4A1D33]/75 leading-relaxed">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </>
      )}

      {/* WHY CHOOSE YFJ MATRIMONY */}
      {(activePage === 'home' || activePage === 'why-yfj') && (
      <section id="why-yfj" className="reveal-section py-14 sm:py-18 px-4 sm:px-6 bg-yfj-canvas border-t border-pink-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027]">
              Why Choose YFJ Matrimony?
            </h2>
            <p className="text-sm text-[#4A1D33]/75 mt-2">
              We are committed to helping you find a life partner who truly complements you.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { title: 'Easy Profile Search', desc: 'Find potential life partners with ease using smart age, community, education, and city filters.', icon: Search },
              { title: 'User-Friendly Platform', desc: 'Simple and convenient profile browsing designed for both individuals and parents.', icon: Sparkles },
              { title: 'Meaningful Connections', desc: 'Connect with people who share your values, traditions, and life preferences.', icon: Heart },
              { title: 'Privacy & Security', desc: 'We value your privacy and protect your personal contact details with strict controls.', icon: Shield },
              { title: 'Family-Friendly Experience', desc: 'A platform thoughtfully designed to support individuals and families in their search.', icon: Users },
              { title: 'A New Beginning', desc: 'Helping you take the first confident step toward a happy, lifelong married life.', icon: UserCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-6 border border-pink-100 shadow-xs hover:shadow-md transition flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-[#B8004C] shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#5E0027]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#4A1D33]/75 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* OUR SERVICES */}
      {(activePage === 'home' || activePage === 'services') && (
      <section id="services" className="reveal-section py-14 sm:py-18 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#B8004C]">What We Offer</span>
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027] mt-1">
              Our Matrimonial Services
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: 'Bride & Groom Registration', desc: 'Create a detailed, verified profile for yourself or a family member in minutes.', icon: UserPlus, cta: 'Register Now' },
              { title: 'Matrimonial Profile Search', desc: 'Basic & advanced search across religion, community, profession, and location.', icon: Search, cta: 'Search Profiles' },
              { title: 'Partner Preferences', desc: 'Personalized match recommendations tailored to your exact partner criteria.', icon: SlidersHorizontal, cta: 'Set Preferences' },
              { title: 'Browsing & Shortlisting', desc: 'Save favorite profiles to your shortlist and compare compatibility.', icon: Bookmark, cta: 'Explore Matches' },
              { title: 'Express Interest', desc: 'Send and accept interests respectfully before starting conversations.', icon: Heart, cta: 'Connect Now' },
              { title: 'Secure Messaging', desc: 'Private, real-time chat with mutual consent and privacy safeguards.', icon: MessageCircle, cta: 'Start Chatting' },
              { title: 'Family Matchmaking', desc: 'Supportive experience for parents, siblings, and families to collaborate.', icon: Users, cta: 'Create Family Profile' },
              { title: 'Membership Plans', desc: 'Flexible Free, Gold, Diamond, Platinum & Prime plans with verified benefits.', icon: Crown, cta: 'View Plans' },
            ].map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="rounded-2xl p-5 bg-[#FFF9FA] border border-pink-100 flex flex-col justify-between hover:shadow-md transition"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-[#B8004C] mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base text-[#5E0027]">{srv.title}</h3>
                    <p className="text-xs text-[#4A1D33]/75 mt-1.5 leading-relaxed">{srv.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#B8004C] hover:underline"
                  >
                    <span>{srv.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* LIVE MEMBERSHIP PLANS FROM DATABASE (Home & Services) */}
      {(activePage === 'home' || activePage === 'services') && plans.length > 0 && (
      <section className="reveal-section py-14 sm:py-16 px-4 sm:px-6 bg-yfj-canvas border-t border-pink-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#B8004C]">Membership Plans</span>
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027] mt-1">
              Choose a Plan That Suits Your Journey
            </h2>
            <p className="text-sm text-[#4A1D33]/75 mt-2">
              Transparent plans managed live from our platform — start free or unlock full messaging &amp; contact access.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {plans.filter((p) => p.active).map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 bg-white border flex flex-col justify-between transition hover:shadow-lg ${
                  plan.mostPopular ? 'border-[#B8004C] ring-2 ring-[#B8004C]/15 shadow-md' : 'border-pink-100 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-base text-[#5E0027]">{plan.name}</h3>
                    {plan.mostPopular && (
                      <span className="px-2 py-0.5 rounded-full bg-yfj-btn text-white text-[10px] font-extrabold">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-extrabold text-[#B8004C] mt-2">
                    {plan.price === 0 ? 'Free' : `₹${Number(plan.price).toLocaleString('en-IN')}`}
                  </p>
                  <p className="text-[11px] font-semibold text-[#4A1D33]/65">{plan.validityLabel}</p>
                  <p className="text-xs text-[#4A1D33]/80 mt-2.5 leading-relaxed">{plan.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? 'subscriptions' : 'auth')}
                  className="mt-5 w-full py-2.5 rounded-full bg-yfj-btn text-white text-xs font-extrabold shadow-xs hover:shadow-md transition"
                >
                  {plan.price === 0 ? 'Get Started Free' : 'Choose Plan'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* HOW IT WORKS / PROFILE REGISTRATION STEPS */}
      {(activePage === 'home' || activePage === 'registration') && (
      <section id="how-it-works" className="reveal-section py-14 sm:py-18 px-4 sm:px-6 bg-yfj-canvas border-y border-pink-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027]">
              How Profile Registration Works
            </h2>
            <p className="text-sm text-[#4A1D33]/75 mt-2">
              Six simple steps to find your compatible life partner on YFJ Matrimony.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { step: '1', title: 'Create Account', desc: 'Sign up with email or mobile OTP.' },
              { step: '2', title: 'Complete Profile', desc: 'Add personal, education & family info.' },
              { step: '3', title: 'Set Preferences', desc: 'Define your ideal partner criteria.' },
              { step: '4', title: 'Discover Matches', desc: 'Browse verified compatible profiles.' },
              { step: '5', title: 'Send Interests', desc: 'Express interest to profiles you like.' },
              { step: '6', title: 'Connect & Chat', desc: 'Communicate safely & involve family.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-2xl p-4 border border-pink-100 text-center shadow-2xs">
                <div className="w-9 h-9 mx-auto rounded-full bg-yfj-btn text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
                  {s.step}
                </div>
                <h4 className="font-bold text-sm text-[#5E0027] mt-3">{s.title}</h4>
                <p className="text-xs text-[#4A1D33]/75 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
              className="px-7 py-3 rounded-full bg-yfj-btn text-white text-sm font-extrabold shadow-lg hover:shadow-xl transition inline-flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Free Profile</span>
            </button>
          </div>
        </div>
      </section>
      )}

      {/* SUCCESS STORIES (Home only) */}
      {activePage === 'home' && (
      <>
      <section className="reveal-section py-14 sm:py-18 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-extrabold text-[#5E0027]">
              Success Stories
            </h2>
            <p className="text-sm text-[#4A1D33]/75 mt-1">Real people, Real stories, Real happiness.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                couple: 'Rohit & Ananya',
                city: 'Hyderabad',
                quote: 'Thanks to YFJ Matrimony, we found each other and our families are so happy together!',
              },
              {
                couple: 'Sandeep & Meghana',
                city: 'Vijayawada',
                quote: 'The profiles are genuine and the support team is very helpful. Highly recommended!',
              },
              {
                couple: 'Kiran & Pavithra',
                city: 'Bangalore',
                quote: 'We are grateful to YFJ Matrimony for helping us find the perfect life partner.',
              },
            ].map((st) => (
              <div
                key={st.couple}
                className="bg-[#FFF9FA] rounded-2xl p-6 border border-pink-100 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/couple-portrait.jpg"
                    alt={st.couple}
                    className="w-14 h-14 rounded-2xl object-cover object-top border border-pink-200"
                  />
                  <div>
                    <h4 className="font-bold text-base text-[#5E0027]">{st.couple}</h4>
                    <p className="text-xs text-[#8C0039] font-medium">{st.city}</p>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="w-3.5 h-3.5 text-[#D4A017] fill-[#D4A017]" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#4A1D33]/85 italic leading-relaxed">“{st.quote}”</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CRIMSON-GOLD CTA BANNER */}
      <section className="bg-yfj-header text-white py-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h2 className="font-serif-brand text-2xl sm:text-3xl font-extrabold">
              Your Search Ends Here. Your Journey Begins Now.
            </h2>
            <p className="text-sm text-white/85 mt-1">
              Join YFJ Matrimony today and find your perfect match!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
            className="px-7 py-3.5 rounded-full bg-yfj-gold text-[#4A001E] font-extrabold text-sm shadow-lg hover:brightness-105 transition shrink-0 flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>REGISTER FREE</span>
          </button>
        </div>
      </section>
      </>
      )}

      {/* CONTACT US SECTION */}
      {(activePage === 'home' || activePage === 'contact') && (
      <section id="contact" className="reveal-section py-14 sm:py-18 px-4 sm:px-6 bg-yfj-canvas">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#B8004C]">Get In Touch</span>
            <h2 className="font-serif-brand text-2xl sm:text-3xl font-extrabold text-[#5E0027]">
              Contact YFJ Matrimony
            </h2>
            <p className="text-sm text-[#4A1D33]/80 leading-relaxed">
              Have questions about profile registration, verification, or membership plans? Reach out to our dedicated support team.
            </p>
            <div className="space-y-3 pt-2 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-[#B8004C]">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-[#4A1D33]/65 font-semibold">Phone Support</p>
                  <p className="font-bold text-[#5E0027]">{platformSettings.contact_number || '7036228278'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-[#B8004C]">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-[#4A1D33]/65 font-semibold">Email</p>
                  <p className="font-bold text-[#5E0027]">{platformSettings.support_email || 'support@yfjmatrimony.in'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-[#B8004C]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-[#4A1D33]/65 font-semibold">Hours</p>
                  <p className="font-bold text-[#5E0027]">Mon – Sat: 9:00 AM – 7:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-pink-100 space-y-4"
          >
            {contactSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                Your inquiry has been submitted! Our support team will respond shortly.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#4A1D33] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:border-[#B8004C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A1D33] mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={contactForm.mobile}
                  onChange={(e) => setContactForm({ ...contactForm, mobile: e.target.value })}
                  placeholder="Enter mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:border-[#B8004C]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#4A1D33] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:border-[#B8004C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A1D33] mb-1">Subject</label>
                <input
                  type="text"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  placeholder="How can we help?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:border-[#B8004C]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A1D33] mb-1">Message *</label>
              <textarea
                rows={3}
                required
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Write your message here..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:border-[#B8004C]"
              />
            </div>
            <button
              type="submit"
              disabled={contactSubmitting}
              className="w-full py-3 rounded-full bg-yfj-btn text-white font-extrabold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </section>
      )}

      {/* FOOTER */}
      <footer className="bg-[#5E0027] text-white pt-12 pb-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-white/15">
          <div className="lg:col-span-2 space-y-3">
            <div className="inline-block bg-white rounded-2xl px-3.5 py-1.5">
              <img
                src={platformSettings.logo_url || '/assets/logo.png'}
                alt="YFJ Matrimony"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-white/80 leading-relaxed max-w-sm">
              YFJ Matrimony is a trusted platform that connects hearts and families for a lifetime of happiness. Bringing Hearts Together, Building Beautiful Futures.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="font-extrabold text-sm text-[#F3D06B] mb-3">Quick Links</h4>
            <button type="button" onClick={() => openSectionPage('home')} className="block hover:text-[#F3D06B]">Home</button>
            <button type="button" onClick={() => scrollToSection('about')} className="block hover:text-[#F3D06B]">About Us</button>
            <button type="button" onClick={() => scrollToSection('services')} className="block hover:text-[#F3D06B]">Our Services</button>
            <button type="button" onClick={() => navigate(isAuthenticated ? 'home' : 'auth')} className="block hover:text-[#F3D06B]">Profile Login</button>
            <button type="button" onClick={() => scrollToSection('contact')} className="block hover:text-[#F3D06B]">Contact Us</button>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="font-extrabold text-sm text-[#F3D06B] mb-3">Policies &amp; Support</h4>
            <button type="button" onClick={() => navigate('static-page', { staticSlug: 'privacy-policy' })} className="block hover:text-[#F3D06B]">Privacy Policy</button>
            <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="block hover:text-[#F3D06B]">Terms &amp; Conditions</button>
            <button type="button" onClick={() => navigate('static-page', { staticSlug: 'refund-policy' })} className="block hover:text-[#F3D06B]">Refund Policy</button>
            <button type="button" onClick={() => navigate('static-page', { staticSlug: 'safety-guidelines' })} className="block hover:text-[#F3D06B]">Safety Guidelines</button>
            <button type="button" onClick={() => navigate('admin')} className="block hover:text-[#F3D06B]">Admin / Staff Portal</button>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-sm text-[#F3D06B]">Newsletter</h4>
            <p className="text-white/75">Subscribe for updates on new members and services.</p>
            <form onSubmit={handleNewsletter} className="flex rounded-xl overflow-hidden bg-white/10 border border-white/20">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-3 py-2 bg-transparent text-xs text-white placeholder:text-white/60 focus:outline-none"
              />
              <button type="submit" aria-label="Subscribe" className="px-3 bg-[#B8004C] hover:bg-[#D40058] transition">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <p>© {new Date().getFullYear()} YFJ Matrimony. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="hover:text-white">Terms &amp; Conditions</button>
            <span>|</span>
            <button type="button" onClick={() => navigate('static-page', { staticSlug: 'privacy-policy' })} className="hover:text-white">Privacy Policy</button>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Quick Bar: Home | About Us | Our Services | Profile Login */}
      <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-pink-100 shadow-[0_-6px_24px_rgba(109,0,45,0.1)] px-2 py-1.5 flex items-center justify-around">
        <button
          type="button"
          onClick={() => openSectionPage('home')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-bold ${activePage === 'home' ? 'text-[#B8004C]' : 'text-[#4A1D33]'}`}
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('about')}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-semibold text-[#4A1D33] hover:text-[#B8004C]"
        >
          <Info className="w-4 h-4" />
          <span>About Us</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('services')}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-semibold text-[#4A1D33] hover:text-[#B8004C]"
        >
          <Briefcase className="w-4 h-4" />
          <span>Our Services</span>
        </button>
        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl bg-yfj-btn text-white text-[11px] font-bold shadow-xs"
        >
          <LogIn className="w-4 h-4" />
          <span>{isAuthenticated ? 'Dashboard' : 'Profile Login'}</span>
        </button>
      </nav>
    </div>
  );
};
