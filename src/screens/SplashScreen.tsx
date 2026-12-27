import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate, isAuthenticated, platformSettings } = useApp();
  const [slide, setSlide] = useState<0 | 1>(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSlide(1);
    }, 2600);
    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    navigate(isAuthenticated ? 'home' : 'auth');
  };

  return (
    <div className="relative w-full min-h-[100dvh] flex items-center justify-center bg-gradient-to-br from-[#FFF5F7] via-[#FCE8EF] to-[#F9DCE6] select-none overflow-hidden p-0 md:p-6">
      {/* Mobile-first 9:16 Splash Card (NO status bar icons: no time, battery, wifi, or signal) */}
      <div className="relative w-full min-h-[100dvh] md:min-h-0 md:h-[min(92dvh,840px)] md:w-auto md:aspect-[9/16] bg-gradient-to-b from-[#FFFDFB] via-[#FFF6F8] to-[#FFF0F4] md:rounded-[32px] md:shadow-[0_24px_70px_rgba(109,0,45,0.22)] md:border md:border-[#e8c6d2] overflow-hidden flex flex-col justify-between">
        {/* Top subtle back to public website */}
        <div className="relative z-20 flex items-center justify-between px-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C42] bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-pink-100 hover:bg-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </button>
          <button
            type="button"
            onClick={() => setSlide(slide === 0 ? 1 : 0)}
            className="text-xs font-semibold text-[#9E0042] hover:underline px-2 py-1"
          >
            {slide === 0 ? 'Next' : 'Replay'}
          </button>
        </div>

        {slide === 0 ? (
          /* SLIDE 1 — Matches left screen of image copy.png */
          <div className="flex-1 flex flex-col justify-between pt-3 animate-[fadeIn_0.5s_ease-out]">
            <div className="px-6 text-center">
              <img
                src={platformSettings.logo_url || '/assets/logo.png'}
                alt="YFJ Matrimony"
                className="mx-auto h-24 sm:h-28 w-auto object-contain drop-shadow-sm"
              />
              <div className="mt-2 flex items-center justify-center gap-2">
                <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#D4A017]" />
                <span className="text-[#D4A017] text-xs">❦</span>
                <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#D4A017]" />
              </div>
              <p className="mt-2 text-xs sm:text-sm font-semibold tracking-wide text-[#7A1C42]">
                Your Family. &nbsp;|&nbsp; Your Future. &nbsp;|&nbsp; Our Priority.
              </p>
            </div>

            {/* Romantic Wedding Hands Photo */}
            <div className="relative flex-1 mt-4 flex items-end overflow-hidden">
              <img
                src="/assets/wedding-hands.jpg"
                alt="Indian Bride and Groom Holding Hands"
                className="w-full h-full object-cover object-center"
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-16"
                style={{
                  background: 'linear-gradient(180deg, #FFF7F9 0%, rgba(255,247,249,0) 100%)',
                }}
              />
              {/* Bottom Crimson & Gold Curved Wave */}
              <svg
                viewBox="0 0 400 90"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-0 w-full h-20 sm:h-24 pointer-events-none"
              >
                <path
                  d="M0,18 C110,68 230,-8 400,40 L400,90 L0,90 Z"
                  fill="#D4A017"
                />
                <path
                  d="M0,26 C115,74 235,0 400,48 L400,90 L0,90 Z"
                  fill="url(#yfjSplashWave)"
                />
                <defs>
                  <linearGradient id="yfjSplashWave" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6D002D" />
                    <stop offset="55%" stopColor="#B8004C" />
                    <stop offset="100%" stopColor="#8C0039" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        ) : (
          /* SLIDE 2 — Matches right screen of image copy.png */
          <div className="flex-1 flex flex-col justify-between pt-2 pb-6 px-5 animate-[fadeIn_0.5s_ease-out]">
            <div className="text-center">
              <img
                src={platformSettings.logo_url || '/assets/logo.png'}
                alt="YFJ Matrimony"
                className="mx-auto h-16 sm:h-20 w-auto object-contain"
              />
              <div className="mt-1 flex items-center justify-center gap-2">
                <span className="h-[1px] w-8 bg-[#D4A017]/60" />
                <span className="text-[#D4A017] text-[10px]">✦</span>
                <span className="h-[1px] w-8 bg-[#D4A017]/60" />
              </div>

              <h1 className="mt-3 font-serif-brand text-2xl sm:text-[28px] font-extrabold leading-tight text-[#8C0039]">
                Find Your
                <br />
                Life Partner
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#4A1D33]/85 max-w-[270px] mx-auto leading-relaxed">
                A trusted platform to meet compatible matches for a happy marriage.
              </p>
            </div>

            {/* Couple Portrait */}
            <div className="relative my-3 flex-1 min-h-[220px] rounded-3xl overflow-hidden shadow-inner border border-pink-100/70">
              <img
                src="/assets/couple-portrait.jpg"
                alt="Happy Indian Couple"
                className="w-full h-full object-cover object-top"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
                style={{
                  background: 'linear-gradient(0deg, #FFF5F7 0%, rgba(255,245,247,0) 100%)',
                }}
              />
            </div>

            {/* Pagination Dots + Get Started CTA */}
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlide(0)}
                  aria-label="Slide 1"
                  className="w-2.5 h-2.5 rounded-full bg-[#B8004C]/30 hover:bg-[#B8004C]/60 transition"
                />
                <span className="w-6 h-2.5 rounded-full bg-[#B8004C]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#B8004C]/25" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#B8004C]/25" />
              </div>

              <button
                type="button"
                onClick={handleGetStarted}
                className="w-full py-3.5 px-6 rounded-full bg-yfj-btn text-white font-bold text-base shadow-[0_10px_24px_rgba(184,0,76,0.35)] hover:shadow-[0_12px_28px_rgba(184,0,76,0.45)] active:scale-[0.98] transition flex items-center justify-center gap-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
