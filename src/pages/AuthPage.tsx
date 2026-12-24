import React, { useState } from 'react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { useStore } from '../context/StoreContext';
import { apiClient, setInMemoryAuthToken } from '../services/apiClient';

export const AuthPage: React.FC = () => {
  const { profile, updateProfile, signInWithGoogle, signInWithOtp, signOutCustomer, navigate } = useStore();
  const [authTab, setAuthTab] = useState<'otp' | 'email' | 'google'>('otp');
  const [otpChannel, setOtpChannel] = useState<'email' | 'phone'>('email');
  const [emailMode, setEmailMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [phone, setPhone] = useState(profile.phone || '+91 ');
  const [email, setEmail] = useState(profile.email || '');
  const [password, setPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [challengeId, setChallengeId] = useState('');
  const [otpHint, setOtpHint] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your registered email and password.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res =
      emailMode === 'signup'
        ? await apiClient.signupCustomer({
            name: fullName.trim() || email.split('@')[0],
            email: email.trim(),
            password,
            phone: phone.trim(),
          })
        : await apiClient.loginCustomer({
            email: email.trim(),
            password,
          });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Authentication failed.');
      return;
    }
    setInMemoryAuthToken(res.data.token);
    updateProfile({
      ...profile,
      fullName: res.data.fullName || fullName || profile.fullName,
      email: res.data.email || email,
      phone: res.data.phone || profile.phone,
      isSignedIn: true,
      authProvider: 'Email & Password',
      sessions: [
        { id: `sess-${Date.now()}`, device: 'Studio Account · Live Auth', location: 'India', lastActive: 'Just now', current: true },
        ...profile.sessions.map((s) => ({ ...s, current: false })),
      ],
    });
    navigate('profile');
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpChannel === 'email') {
      const cleanEmail = email.trim();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setError('Enter a valid email address for free OTP verification.');
        return;
      }
      setError('');
      setSubmitting(true);
      const res = await apiClient.sendOtp({ email: cleanEmail });
      setSubmitting(false);
      if (!res.ok || !res.data) {
        setError(res.message || 'Unable to send Email OTP.');
        return;
      }
      setChallengeId(res.data.challengeId);
      setOtpHint(
        res.data.delivery === 'preview' && res.data.devOtp
          ? `Preview OTP code: ${res.data.devOtp}`
          : `Enter the 6-digit OTP sent to ${cleanEmail}.`
      );
      setOtpSent(true);
      return;
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await apiClient.sendOtp({ phone: phone.trim() });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Unable to send OTP.');
      return;
    }
    setChallengeId(res.data.challengeId);
    setOtpHint(
      res.data.delivery === 'preview' && res.data.devOtp
        ? `Preview gateway code: ${res.data.devOtp}`
        : 'Enter the 6-digit OTP sent via WhatsApp.'
    );
    setOtpSent(true);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setError('Enter the 6-digit OTP code.');
      return;
    }
    const target = otpChannel === 'email' ? email.trim() : phone.trim();
    setError('');
    setSubmitting(true);
    const res = await apiClient.verifyOtp({
      challengeId: challengeId || undefined,
      target,
      otp: cleanOtp,
      fullName: fullName.trim(),
      email: otpChannel === 'email' ? email.trim() : undefined,
    });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Invalid or expired OTP.');
      return;
    }
    setInMemoryAuthToken(res.data.token);
    if (otpChannel === 'email') {
      updateProfile({
        ...profile,
        fullName: res.data.fullName || fullName || profile.fullName,
        email: res.data.email || email.trim(),
        isSignedIn: true,
        authProvider: 'Email OTP',
        sessions: [
          { id: `sess-${Date.now()}`, device: 'Email OTP Verified · Browser', location: 'India', lastActive: 'Just now', current: true },
          ...profile.sessions.map((s) => ({ ...s, current: false })),
        ],
      });
    } else {
      signInWithOtp(res.data.phone || phone, res.data.fullName || fullName);
    }
    navigate('profile');
  };

  return (
    <StorefrontLayout>
      <section className="max-w-3xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-10 md:py-12 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <img
            src="/favicon.png"
            alt="AstroLogical Solutions"
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="font-label text-label-md uppercase tracking-widest text-light-primary">
            Studio Access · India DPDP Compliant
          </span>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface">
            Sign In or Verify via Mobile OTP
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Account creation is never mandatory to shop. Sign in for saved addresses, consultation history, or 5% off on your first Google sign-in order.
          </p>
        </div>

        {profile.isSignedIn ? (
          <div className="glass-card-elevated rounded-2xl p-6 sm:p-8 flex flex-col gap-4 items-center text-center">
            <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined">verified_user</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Signed in as {profile.fullName}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Method: {profile.authProvider} · {profile.phone || profile.email}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <GlassButton variant="primary" size="md" onClick={() => navigate('profile')}>
                Open My Account
              </GlassButton>
              <GlassButton variant="secondary" size="md" onClick={() => navigate('orders')}>
                View My Orders
              </GlassButton>
              <GlassButton variant="danger" size="md" onClick={signOutCustomer}>
                Sign Out
              </GlassButton>
            </div>
          </div>
        ) : (
          <div className="glass-card-elevated rounded-2xl overflow-hidden">
            <div className="grid grid-cols-3 border-b border-light-outline-variant/60">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('otp');
                  setError('');
                }}
                className={`py-3.5 px-2 font-label text-label-md sm:text-label-lg transition-colors cursor-pointer ${
                  authTab === 'otp'
                    ? 'bg-light-primary-container/90 text-light-on-primary-container'
                    : 'bg-white/40 text-light-on-surface-variant hover:bg-white/70'
                }`}
              >
                Email / WhatsApp OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('email');
                  setError('');
                }}
                className={`py-3.5 px-2 font-label text-label-md sm:text-label-lg transition-colors cursor-pointer ${
                  authTab === 'email'
                    ? 'bg-light-primary-container/90 text-light-on-primary-container'
                    : 'bg-white/40 text-light-on-surface-variant hover:bg-white/70'
                }`}
              >
                Password Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('google');
                  setError('');
                }}
                className={`py-3.5 px-2 font-label text-label-md sm:text-label-lg transition-colors cursor-pointer ${
                  authTab === 'google'
                    ? 'bg-light-primary-container/90 text-light-on-primary-container'
                    : 'bg-white/40 text-light-on-surface-variant hover:bg-white/70'
                }`}
              >
                Google (5% Off)
              </button>
            </div>

            <div className="p-6 md:p-8 flex flex-col gap-5">
              {authTab === 'otp' ? (
                <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <GlassButton
                      type="button"
                      size="sm"
                      variant={otpChannel === 'email' ? 'primary' : 'secondary'}
                      onClick={() => {
                        setOtpChannel('email');
                        setOtpSent(false);
                        setError('');
                      }}
                    >
                      Free Email OTP
                    </GlassButton>
                    <GlassButton
                      type="button"
                      size="sm"
                      variant={otpChannel === 'phone' ? 'primary' : 'secondary'}
                      onClick={() => {
                        setOtpChannel('phone');
                        setOtpSent(false);
                        setError('');
                      }}
                    >
                      WhatsApp OTP
                    </GlassButton>
                  </div>

                  <GlassInput
                    label="Full Name (Optional)"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                  />

                  {otpChannel === 'email' ? (
                    <GlassInput
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  ) : (
                    <GlassInput
                      label="WhatsApp / Mobile Number"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98100 44210"
                      className="font-mono"
                      required
                    />
                  )}

                  {otpSent && (
                    <GlassInput
                      label={otpHint || 'Enter 6-Digit OTP'}
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="6-digit OTP"
                      className="font-mono tracking-widest"
                      required
                    />
                  )}

                  {error && (
                    <p role="alert" className="font-label text-label-md text-error bg-error/10 border border-error/25 rounded-xl px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <GlassButton type="submit" variant="primary" size="lg" loading={submitting}>
                      {otpSent ? 'Verify OTP & Continue' : otpChannel === 'email' ? 'Send Free Email OTP' : 'Send WhatsApp OTP'}
                    </GlassButton>
                    {otpSent && (
                      <GlassButton variant="secondary" size="lg" onClick={() => setOtpSent(false)}>
                        Change {otpChannel === 'email' ? 'Email' : 'Number'}
                      </GlassButton>
                    )}
                  </div>
                </form>
              ) : authTab === 'email' ? (
                <form onSubmit={handleEmailAuth} className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <GlassButton
                      type="button"
                      size="sm"
                      variant={emailMode === 'login' ? 'primary' : 'secondary'}
                      onClick={() => {
                        setEmailMode('login');
                        setError('');
                      }}
                    >
                      Sign In
                    </GlassButton>
                    <GlassButton
                      type="button"
                      size="sm"
                      variant={emailMode === 'signup' ? 'primary' : 'secondary'}
                      onClick={() => {
                        setEmailMode('signup');
                        setError('');
                      }}
                    >
                      Create Account
                    </GlassButton>
                  </div>

                  {emailMode === 'signup' && (
                    <GlassInput
                      label="Full Name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      required
                    />
                  )}

                  <GlassInput
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />

                  <GlassInput
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />

                  {error && (
                    <p role="alert" className="font-label text-label-md text-error bg-error/10 border border-error/25 rounded-xl px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <GlassButton type="submit" variant="primary" size="lg" loading={submitting}>
                    {emailMode === 'signup' ? 'Create Account' : 'Sign In with Email'}
                  </GlassButton>
                </form>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="glass-subtle rounded-xl p-4 flex flex-col gap-1">
                    <span className="font-title text-title-md text-light-on-surface">
                      First Sign-In Benefit · 5% Instant Discount
                    </span>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Sign in once with Google OAuth to unlock an automatic 5% first-order discount at checkout and merge any guest cart or wishlist items.
                    </p>
                  </div>
                  <GlassButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={submitting}
                    onClick={async () => {
                      setSubmitting(true);
                      setError('');
                      const result = await signInWithGoogle();
                      setSubmitting(false);
                      if (!result.ok) {
                        setError(result.message || 'Unable to sign in with Google.');
                        return;
                      }
                      navigate('cart');
                    }}
                  >
                    <span className="material-symbols-outlined">login</span>
                    Continue with Google OAuth
                  </GlassButton>
                </div>
              )}

              <div className="border-t border-light-outline-variant/60 pt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Prefer ordering without signing in? Guest checkout uses mobile OTP at payment.
                </span>
                <button
                  type="button"
                  onClick={() => navigate('cart')}
                  className="font-label text-label-md text-light-primary underline cursor-pointer"
                >
                  Continue as Guest to Cart →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </StorefrontLayout>
  );
};
