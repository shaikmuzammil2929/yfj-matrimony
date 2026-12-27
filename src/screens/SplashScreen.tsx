import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate, isAuthenticated } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem('yfj_splash_seen', '1');
      } catch {
        // ignore
      }
      navigate(isAuthenticated ? 'home' : 'landing');
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    try {
      sessionStorage.setItem('yfj_splash_seen', '1');
    } catch {
      // ignore
    }
    navigate(isAuthenticated ? 'home' : 'landing');
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#FFF5F7] flex items-center justify-center">
      <style>{`
        @keyframes yfjLogoGlow {
          0%, 100% {
            transform: scale(0.96);
            opacity: 0.45;
          }
          50% {
            transform: scale(1.12);
            opacity: 0.95;
          }
        }
        @keyframes yfjLogoShine {
          0% { transform: translateX(-140%) skewX(-20deg); opacity: 0; }
          35% { opacity: 0.85; }
          65% { opacity: 0.85; }
          100% { transform: translateX(220%) skewX(-20deg); opacity: 0; }
        }
      `}</style>

      {/* Blurred backdrop for desktop viewports */}
      <img
        src="/assets/splash-yfj.png"
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55 pointer-events-none"
      />

      {/* Exact Pixel-Perfect Splash Screen Stage (image copy 8.png) */}
      <div className="relative w-full h-[100dvh] md:h-[min(95dvh,860px)] md:w-auto md:aspect-[9/16] overflow-hidden md:rounded-3xl md:shadow-[0_24px_70px_rgba(109,0,45,0.28)]">
        <img
          src="/assets/splash-yfj.png"
          alt="YFJ Matrimony — Find Your Life Partner"
          className="w-full h-full object-cover object-center brightness-105 contrast-[1.03] saturate-[1.06]"
        />

        {/* Logo Glow & Shimmer Effect over Top YFJ Matrimony Logo */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[2%] w-[64%] h-[20%] rounded-full overflow-hidden"
          style={{ mixBlendMode: 'screen' }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,245,196,0.75) 0%, rgba(255,210,102,0.35) 45%, rgba(255,255,255,0) 75%)',
              animation: 'yfjLogoGlow 2s ease-in-out infinite',
            }}
          />
          <div
            className="absolute inset-y-0 w-1/2"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)',
              animation: 'yfjLogoShine 2.4s ease-in-out infinite',
            }}
          />
        </div>

        {/* Interactive Click Target over "Get Started ->" Button */}
        <button
          type="button"
          onClick={handleGetStarted}
          aria-label="Get Started"
          className="absolute left-[14%] right-[14%] bottom-[2.5%] h-[8%] rounded-full cursor-pointer focus:outline-none"
        />
      </div>
    </div>
  );
};
