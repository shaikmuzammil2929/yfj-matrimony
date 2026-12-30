import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';
import { api, setUserToken } from '../services/api';

declare global {
  interface Window {
    google?: any;
  }
}

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '300483360146-grves28t7lple55bb46ck4id8kdblh2n.apps.googleusercontent.com';

export const AuthScreen: React.FC = () => {
  const {
    setAuthSession,
    resetTokenFromUrl,
    clearResetToken,
    navigate,
    showToast,
    sections,
    platformSettings,
    onboarding,
    updateOnboarding,
    profiles,
  } = useApp();
  const authSec = sections.auth_hero?.fields || {};

  const [view, setView] = useState<'login' | 'reg-for' | 'register' | 'forgot' | 'reset'>(
    resetTokenFromUrl ? 'reset' : 'login'
  );
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtp, setLoginOtp] = useState('');
  const [loginOtpToken, setLoginOtpToken] = useState('');

  // Register fields
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: 'Female',
    city: '',
    otp: '',
  });
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtpToken, setRegOtpToken] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirmPass, setShowRegConfirmPass] = useState(false);
  const [showResetPass, setShowResetPass] = useState(false);
  const [showResetConfirmPass, setShowResetConfirmPass] = useState(false);

  // Forgot / Reset fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');

  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [gsiRendered, setGsiRendered] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (resetTokenFromUrl) setView('reset');
  }, [resetTokenFromUrl]);

  // Initialize Real Google Sign-In button
  useEffect(() => {
    if (view !== 'login' && view !== 'register') return;
    const timer = setInterval(() => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        clearInterval(timer);
        const isAppWebView =
          typeof window !== 'undefined' &&
          (window.location.search.includes('app=1') || Boolean((window as any).ReactNativeWebView));
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          ux_mode: isAppWebView ? 'redirect' : 'popup',
          login_uri: isAppWebView ? `${(import.meta.env.VITE_API_URL || window.location.origin).replace(/\/+$/, '')}/api/user/auth/google-redirect` : undefined,
          callback: async (response: { credential?: string }) => {
            if (!response.credential) return;
            setLoading(true);
            setErrorMsg('');
            try {
              const res = await api.googleLogin(response.credential);
              showToast(`Welcome, ${res.user.fullName}!`);
              setAuthSession(res.token, res.user);
            } catch (err: any) {
              setErrorMsg(err.message || 'Google login failed');
            } finally {
              setLoading(false);
            }
          },
        });
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          width: 310,
          text: 'continue_with',
        });
        setGsiRendered(true);
      }
    }, 300);
    return () => clearInterval(timer);
  }, [view]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!acceptedTerms) {
      setErrorMsg('Please accept Terms & Conditions and Privacy Policy');
      return;
    }
    setLoading(true);
    try {
      if (loginMethod === 'otp' && !loginOtpSent) {
        const res = await api.sendUserOtp({ target: identifier, channel: 'email', purpose: 'login' });
        setLoginOtpToken(res.otpToken || '');
        setLoginOtpSent(true);
        showToast(res.message);
      } else {
        const res = await api.loginUser({
          identifier,
          password: loginMethod === 'otp' ? undefined : password,
          otp: loginMethod === 'otp' ? loginOtp : undefined,
          otpToken: loginMethod === 'otp' ? loginOtpToken : undefined,
          rememberMe,
        });
        showToast(`Welcome back, ${res.user.fullName}!`);
        setAuthSession(res.token, res.user);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRegOtp = async () => {
    setErrorMsg('');
    if (!regForm.email.includes('@')) {
      setErrorMsg('Enter a valid email address to receive your OTP');
      return;
    }
    setLoading(true);
    try {
      const res = await api.sendUserOtp({
        target: regForm.email,
        channel: 'email',
        purpose: 'register',
        name: regForm.fullName || 'Member',
      });
      setRegOtpToken(res.otpToken || '');
      setRegOtpSent(true);
      showToast(res.message);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send OTP email');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!acceptedTerms) {
      setErrorMsg('Please accept Terms & Conditions');
      return;
    }
    if (regForm.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setErrorMsg('Confirm Password does not match Create Password');
      return;
    }
    setLoading(true);
    try {
      const res = await api.registerUser({
        ...regForm,
        otpToken: regOtpToken,
        otpChannel: 'email',
        profileFor: onboarding.profileFor === 'For Myself' ? 'Myself' : onboarding.profileFor,
        creatorName: regForm.fullName,
      });
      updateOnboarding({
        fullName: regForm.fullName,
        email: regForm.email,
        phone: regForm.phone,
      });
      showToast('Basic details verified! Complete your profile to see matches.');
      setAuthSession(res.token, res.user, 'onboarding');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await api.forgotPassword(forgotEmail);
      showToast(res.message);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (resetNewPass !== resetConfirmPass) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (!resetTokenFromUrl) {
      setErrorMsg('Missing password reset token');
      return;
    }
    setLoading(true);
    try {
      const res = await api.resetPassword(resetTokenFromUrl, resetNewPass);
      setUserToken(null);
      showToast(res.message);
      clearResetToken();
      setView('login');
      setPassword('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  if (view === 'reg-for') {
    const profileForOptions = ['Myself', 'Son', 'Daughter', 'Brother', 'Sister', 'Relative', 'Friend', 'Other'];
    return (
      <div className="relative flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
        <div className="bg-sweet-header px-4 py-4 flex items-center justify-between text-white shadow-md">
          <button type="button" onClick={() => setView('login')} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-extrabold">Create Profile</h1>
          <div className="w-8" />
        </div>

        <div className="flex-1 px-5 pt-6 pb-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#0c1f57] mb-4">I am creating this profile for</h2>
            <div className="flex flex-wrap gap-2.5">
              {profileForOptions.map((opt) => {
                const selected = onboarding.profileFor === opt || (opt === 'Myself' && onboarding.profileFor === 'For Myself');
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateOnboarding({ profileFor: opt === 'Myself' ? 'For Myself' : opt })}
                    className={`px-4 py-2.5 rounded-full text-xs font-extrabold border flex items-center gap-2 transition ${
                      selected
                        ? 'bg-sweet-btn text-white border-transparent shadow-md shadow-pink-500/25'
                        : 'bg-white text-[#0c1f57] border-pink-200 hover:border-[#ec0075]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${selected ? 'border-white bg-white text-[#ec0075]' : 'border-slate-300'}`}>
                      {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-4 shadow-md border border-pink-100 space-y-3">
            <p className="text-xs font-extrabold text-[#0c1f57]">10,000+ profiles registered in last 24 hours</p>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {profiles.slice(0, 3).map((p) => (
                  <img key={p.id} src={p.photos[0]} alt={p.name} className="w-9 h-9 rounded-full object-cover border-2 border-white" />
                ))}
              </div>
              <p className="text-[11px] font-medium text-[#0c1f57]/75 leading-snug">
                Just a few more details before we show you the best matches
              </p>
            </div>
            <button
              type="button"
              onClick={() => { setErrorMsg(''); setView('register'); }}
              className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30"
            >
              Start Registration
            </button>
            <p className="text-center text-[11px] font-semibold text-[#0c1f57]/70">
              Need help? Call <span className="text-[#ec0075] font-bold">{platformSettings.contact_number}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'register') {
    return (
      <div className="relative flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
        <div className="bg-sweet-header px-4 py-4 flex items-center justify-between text-white shadow-md">
          <button type="button" onClick={() => setView('reg-for')} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-extrabold">Basic Details</h1>
          <div className="w-8" />
        </div>

        <form onSubmit={handleRegisterSubmit} className="flex-1 px-5 pt-6 pb-6 flex flex-col justify-between">
          <div className="space-y-3">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5 rounded-2xl">
                {errorMsg}
              </div>
            )}

            <div className="bg-white rounded-2xl px-4 py-3 border border-pink-100 shadow-xs flex items-center gap-2.5">
              <User className="w-4 h-4 text-[#ec0075] shrink-0" />
              <input
                required
                placeholder="Enter your name *"
                value={regForm.fullName}
                onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
              />
            </div>

            <div>
              <div className="bg-white rounded-2xl px-4 py-3 border border-pink-100 shadow-xs flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B8004C] shrink-0" />
                <input
                  required
                  type="email"
                  placeholder="Email *"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  className="w-full bg-transparent text-sm font-semibold text-[#5E0027] focus:outline-none"
                />
              </div>
              <p className="text-[11px] font-semibold text-[#B8004C] mt-1 px-1">
                OTP will be sent directly to this email inbox
              </p>
            </div>

            <div>
              <div className="bg-white rounded-2xl px-4 py-3 border border-pink-100 shadow-xs flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#ec0075] shrink-0" />
                <input
                  required
                  type={showRegPass ? 'text' : 'password'}
                  minLength={6}
                  maxLength={20}
                  placeholder="Create password *"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPass((s) => !s)}
                  aria-label={showRegPass ? 'Hide password' : 'Show password'}
                  className="text-[#0c1f57]/60 hover:text-[#ec0075]"
                >
                  {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] font-medium text-[#0c1f57]/60 mt-1 px-1">
                Your password must be 6-20 characters
              </p>
            </div>

            <div className="bg-white rounded-2xl px-4 py-3 border border-pink-100 shadow-xs flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#ec0075] shrink-0" />
              <input
                required
                type={showRegConfirmPass ? 'text' : 'password'}
                minLength={6}
                maxLength={20}
                placeholder="Confirm password *"
                value={regForm.confirmPassword}
                onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowRegConfirmPass((s) => !s)}
                aria-label={showRegConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                className="text-[#0c1f57]/60 hover:text-[#ec0075]"
              >
                {showRegConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-pink-100 shadow-xs flex items-center overflow-hidden">
              <div className="px-3.5 py-3 bg-pink-50/70 border-r border-pink-100 text-xs font-extrabold text-[#5E0027] shrink-0">
                🇮🇳 +91
              </div>
              <input
                required
                type="tel"
                placeholder="Enter mobile number *"
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                className="w-full px-3.5 py-3 bg-transparent text-sm font-semibold text-[#5E0027] focus:outline-none"
              />
            </div>

            {regOtpSent && (
              <div className="pt-1">
                <input
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit Email OTP *"
                  value={regForm.otp}
                  onChange={(e) => setRegForm({ ...regForm, otp: e.target.value })}
                  className="w-full text-center tracking-[0.4em] bg-white rounded-2xl px-4 py-3 border-2 border-[#B8004C]/40 text-base font-extrabold text-[#5E0027]"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendRegOtp}
                  className="mt-1.5 text-xs font-bold text-[#B8004C] hover:underline block mx-auto"
                >
                  Resend Email OTP
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4">
            {!regOtpSent ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleSendRegOtp}
                className="w-full bg-yfj-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Get Email OTP'}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yfj-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify Email OTP & Continue'}
              </button>
            )}

            <p className="text-center text-[11px] text-[#0c1f57]/70">
              By registering, I agree to the{' '}
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="text-[#0a4bb5] underline font-semibold">
                T&amp;C
              </button>{' '}
              and{' '}
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'privacy' })} className="text-[#0a4bb5] underline font-semibold">
                Privacy policy
              </button>
            </p>
            <p className="text-center text-[11px] font-semibold text-[#0c1f57]/70">
              Need help? Call <span className="text-[#ec0075] font-bold">{platformSettings.contact_number}</span>
            </p>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col h-[100dvh] md:h-[min(92dvh,720px)] md:max-w-md md:mx-auto md:my-4 md:rounded-[32px] md:shadow-2xl md:border md:border-pink-100 bg-yfj-canvas overflow-hidden">
      {/* Top Curved Crimson & Gold Wave Header with Logo Pill (NO status bar) */}
      <div className="relative bg-yfj-header pt-2.5 pb-5 px-4 flex justify-center items-center z-20 shrink-0">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="absolute left-4 top-2.5 inline-flex items-center gap-1 text-xs font-bold text-white/95 bg-white/15 hover:bg-white/25 px-3 py-1 rounded-full transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>
        <div className="bg-white px-4 py-1 rounded-full shadow-lg border-2 border-[#D4A017]/50">
          <img
            src={platformSettings.logo_url || '/assets/logo.png'}
            alt={platformSettings.platform_name || 'YFJ Matrimony'}
            className="h-7 w-auto object-contain"
          />
        </div>
        <svg
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          className="absolute -bottom-1 left-0 w-full h-4 pointer-events-none"
        >
          <path d="M0,0 Q200,32 400,0 L400,28 L0,28 Z" fill="#D4A017" />
          <path d="M0,4 Q200,34 400,4 L400,28 L0,28 Z" fill="transparent" />
        </svg>
      </div>

      {/* Compact Hero Wedding Hands Image so entire Login fits on 1 locked screen */}
      <div className="relative -mt-3 h-24 sm:h-30 w-full overflow-hidden shrink-0">
        <img
          src={authSec.heroImageUrl || '/assets/wedding-hands.jpg'}
          alt="YFJ Matrimony"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#5E0027]/10 via-transparent to-[#FFF9FA]" />
      </div>

      {/* Main Curved Auth Card — Form Centered Vertically in Middle of Screen */}
      <div className="relative z-10 -mt-4 flex-1 rounded-t-[28px] bg-gradient-to-b from-white/95 via-[#FFF7F9] to-[#FCEBF1] px-5 pt-3 pb-3 shadow-[0_-10px_30px_rgba(109,0,45,0.08)] flex flex-col justify-between overflow-hidden">
        <div className="flex-1 flex flex-col justify-center">
          {view === 'login' && (
            <div className="text-center mb-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-white border border-pink-200 shadow-2xs text-[10px] font-bold text-[#8C0039]">
                ❤ Your Family. Your Future. Our Priority. ❤
              </span>
            </div>
          )}
          <h1 className="font-serif-brand text-[22px] font-extrabold text-center text-[#8C0039] tracking-tight leading-tight">
            {view === 'forgot'
              ? 'Forgot Password'
              : view === 'reset'
              ? 'Set New Password'
              : authSec.heading || 'Find Your Life Partner'}
          </h1>
          <p className="text-center text-[11px] font-semibold text-[#4A1D33]/75 mt-0.5 mb-3">
            {view === 'login'
              ? authSec.subheading || 'Sign in with your Email & Password'
              : authSec.subheading || 'Trusted Matrimony for Serious Relationships'}
          </p>

          {errorMsg && (
            <div className="mb-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2 rounded-2xl">
              {errorMsg}
            </div>
          )}

          {/* SINGLE-SCREEN EMAIL LOGIN VIEW (Password or Email OTP) */}
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-2">
              <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-full border border-pink-100 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => { setLoginMethod('password'); setErrorMsg(''); }}
                  className={`py-1 rounded-full transition ${loginMethod === 'password' ? 'bg-yfj-btn text-white shadow' : 'text-[#5E0027]/75'}`}
                >
                  Email &amp; Password
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginMethod('otp'); setErrorMsg(''); }}
                  className={`py-1 rounded-full transition ${loginMethod === 'otp' ? 'bg-yfj-btn text-white shadow' : 'text-[#5E0027]/75'}`}
                >
                  Email OTP
                </button>
              </div>

              <div className="flex items-center bg-white rounded-full px-4 py-2 shadow-sm border border-pink-100">
                <Mail className="w-4 h-4 text-[#8C0039] mr-2.5 shrink-0" />
                <input
                  type="email"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={loginMethod === 'otp' ? 'Enter email for OTP' : 'Enter your email address'}
                  className="w-full bg-transparent text-sm font-semibold text-[#2D1120] focus:outline-none"
                />
              </div>

              {loginMethod === 'password' ? (
                <div className="flex items-center bg-white rounded-full px-4 py-2 shadow-sm border border-pink-100">
                  <Lock className="w-4 h-4 text-[#8C0039] mr-2.5 shrink-0" />
                  <input
                    type={showLoginPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-transparent text-sm font-semibold text-[#2D1120] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((s) => !s)}
                    aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                    className="text-[#4A1D33]/60 hover:text-[#B8004C] ml-2"
                  >
                    {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              ) : (
                loginOtpSent && (
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={loginOtp}
                    onChange={(e) => setLoginOtp(e.target.value)}
                    placeholder="Enter 6-digit Email OTP"
                    className="w-full text-center tracking-[0.4em] bg-white rounded-full px-4 py-2 shadow-sm border border-pink-200 text-sm font-extrabold text-[#5E0027]"
                  />
                )
              )}

              <div className="flex items-center justify-between text-xs px-1">
                <label className="flex items-center gap-1.5 font-semibold text-[#4A1D33]/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#B8004C]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setView('forgot');
                    setErrorMsg('');
                  }}
                  className="font-bold text-[#B8004C] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yfj-btn text-white font-bold text-sm py-2.5 rounded-full shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{loginMethod === 'otp' && !loginOtpSent ? 'Send Email OTP' : 'Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* OR + Continue with Google */}
              <div className="flex items-center gap-3 my-1">
                <div className="h-px flex-1 bg-[#5E0027]/15" />
                <span className="text-[10px] font-extrabold text-[#5E0027]">OR</span>
                <div className="h-px flex-1 bg-[#5E0027]/15" />
              </div>

              <div className="flex flex-col items-center">
                {(() => {
                  const isApp = typeof window !== 'undefined' && (window.location.search.includes('app=1') || Boolean((window as any).ReactNativeWebView));
                  return (
                    <>
                      {!isApp && <div ref={googleBtnRef} className={`${gsiRendered ? 'min-h-[38px]' : 'hidden'} flex items-center justify-center`} />}
                      {(isApp || !gsiRendered) && (
                        <button
                          type="button"
                          onClick={() => {
                            if ((window as any).ReactNativeWebView) {
                              (window as any).ReactNativeWebView.postMessage(
                                JSON.stringify({ type: 'GOOGLE_SIGNIN_REQUEST' })
                              );
                            } else {
                              const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
                              window.location.href = `${apiBase}/api/user/auth/google-oauth-start${isApp ? '?app=1' : ''}`;
                            }
                          }}
                          className="w-full max-w-[310px] bg-white border border-pink-200 hover:bg-pink-50/40 text-[#5E0027] font-bold text-xs py-2 px-4 rounded-full shadow-xs flex items-center justify-center gap-2.5 transition"
                        >
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
                            <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.03 21.15 7.21 24 12 24Z"/>
                            <path fill="#FBBC05" d="M5.03 14.02c-.25-.73-.39-1.52-.39-2.32s.14-1.59.39-2.32V6.24H1.02C.37 7.54 0 9.01 0 11.7s.37 4.16 1.02 5.46l4.01-3.14Z"/>
                            <path fill="#EA4335" d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.85 1.02 6.24l4.01 3.14c.98-2.94 3.73-5.13 6.97-5.13Z"/>
                          </svg>
                          <span>Continue with Google</span>
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            </form>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <p className="text-xs text-[#0c1f57]/75 text-center">
                Enter your registered email address. We will send a secure password reset link directly to your inbox.
              </p>
              <div className="flex items-center bg-white rounded-full px-4 py-2.5 border border-pink-100">
                <Mail className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type="email"
                  placeholder="Registered email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Link'}
              </button>
              <button
                type="button"
                onClick={() => setView('login')}
                className="w-full text-xs font-bold text-[#0a4bb5]"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {/* RESET PASSWORD VIEW (from Email Link) */}
          {view === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-3">
              <div className="flex items-center bg-white rounded-full px-4 py-2.5 border border-pink-100">
                <KeyRound className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type={showResetPass ? 'text' : 'password'}
                  minLength={6}
                  placeholder="New Password (min 6 chars)"
                  value={resetNewPass}
                  onChange={(e) => setResetNewPass(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPass((s) => !s)}
                  className="text-[#0c1f57]/60 hover:text-[#ec0075] ml-2"
                >
                  {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex items-center bg-white rounded-full px-4 py-2.5 border border-pink-100">
                <Lock className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type={showResetConfirmPass ? 'text' : 'password'}
                  minLength={6}
                  placeholder="Confirm New Password"
                  value={resetConfirmPass}
                  onChange={(e) => setResetConfirmPass(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowResetConfirmPass((s) => !s)}
                  className="text-[#0c1f57]/60 hover:text-[#ec0075] ml-2"
                >
                  {showResetConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg"
              >
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}

          {/* Terms Acceptance */}
          {view === 'login' && (
            <label className="flex items-center justify-center gap-2 mt-3 text-[11px] text-[#0c1f57]/75 cursor-pointer">
              <button
                type="button"
                onClick={() => setAcceptedTerms(!acceptedTerms)}
                className={`w-4 h-4 rounded flex items-center justify-center border ${
                  acceptedTerms ? 'bg-[#ec0075] border-[#ec0075] text-white' : 'bg-white border-slate-300'
                }`}
              >
                {acceptedTerms && <Check className="w-3 h-3 stroke-[3]" />}
              </button>
              <span>
                I accept{' '}
                <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="text-[#0a4bb5] underline font-semibold">
                  Terms
                </button>{' '}
                &amp;{' '}
                <button type="button" onClick={() => navigate('static-page', { staticSlug: 'privacy' })} className="text-[#0a4bb5] underline font-semibold">
                  Privacy Policy
                </button>
              </span>
            </label>
          )}
        </div>

        {/* Footer Switch & Helpline */}
        <div className="text-center mt-4 space-y-2.5">
          <div className="bg-[#FCEBF1] rounded-2xl py-2.5 px-4 border border-pink-100">
            <p className="text-xs font-semibold text-[#4A1D33]">New to YFJ Matrimony?</p>
            <button type="button" onClick={() => { setView('reg-for'); setErrorMsg(''); }} className="text-sm font-extrabold text-[#B8004C] hover:underline mt-0.5">
              Create Account
            </button>
          </div>
          <div className="text-[11px] font-semibold text-[#4A1D33]/80 flex items-center justify-center gap-4 flex-wrap pt-1">
            <a href={`tel:${(platformSettings.contact_number || '7036228278').replace(/\s+/g, '')}`} className="text-[#B8004C] font-bold hover:underline">
              📞 {platformSettings.contact_number || '7036228278'}
            </a>
            <span className="text-pink-200">|</span>
            <a href={`mailto:${platformSettings.support_email || 'support@yfjmatrimony.in'}`} className="text-[#8C0039] font-bold hover:underline">
              ✉️ {platformSettings.support_email || 'support@yfjmatrimony.in'}
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Crimson-Gold Curved Wave */}
      <div className="relative h-5 bg-yfj-header shrink-0">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#D4A017] via-[#F3D06B] to-[#D4A017]" />
      </div>
    </div>
  );
};
