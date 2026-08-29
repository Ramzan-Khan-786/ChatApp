/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  register as registerRequest,
  generateOtp,
  verifyOtp,
} from '../api/authApi';
import { checkUsernameAvailability } from '../api/userApi';
import { extractErrorMessage } from '../utils/http';
import { useSession } from '../context/SessionContext';
import { Badge } from '../components/ui/Badge';
import { Field } from '../components/ui/Field';
import { Panel } from '../components/ui/Panel';

const AUTH_MODES = {
  login: 'login',
  register: 'register',
  verify: 'verify',
};

const tabClassName = (active) =>
  [
    'rounded px-3 py-2 text-sm transition',
    active
      ? 'border border-slate-500 bg-slate-100 font-medium text-slate-900'
      : 'border border-[#c9c1b4] bg-[#fbfaf6] text-slate-600 hover:border-slate-400 hover:bg-white',
  ].join(' ');

const buttonClassName =
  'rounded border border-slate-500 bg-slate-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:border-[#c9c1b4] disabled:bg-[#d7d0c6] disabled:text-slate-500';

const secondaryButtonClassName =
  'rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400';

function AuthPage() {
  const [mode, setMode] = useState(AUTH_MODES.login);
  const [sharedEmail, setSharedEmail] = useState('');
  const [banner, setBanner] = useState(null);
  const navigate = useNavigate();
  const { login } = useSession();

  const handleAuthSuccess = (message, nextMode, email) => {
    if (message) {
      setBanner({ tone: 'success', text: message });
    }

    if (email) {
      setSharedEmail(email);
    }

    if (nextMode) {
      setMode(nextMode);
    }
  };

  const handleLogin = async (credentials) => {
    try {
      await login(credentials);
      navigate('/app', { replace: true });
    } catch (error) {
      setBanner({ tone: 'danger', text: extractErrorMessage(error) });
    }
  };

  const handleRegister = async (payload) => {
    try {
      await registerRequest(payload);
      handleAuthSuccess(
        'Account created. Use the OTP tab if your backend requires email verification.',
        AUTH_MODES.verify,
        payload.email
      );
    } catch (error) {
      setBanner({ tone: 'danger', text: extractErrorMessage(error) });
    }
  };

  const handleVerifySuccess = (email) => {
    handleAuthSuccess('Email verified successfully. You can log in now.', AUTH_MODES.login, email);
  };

  const activeTone = banner?.tone === 'danger' ? 'danger' : 'success';

  return (
    <div className="min-h-screen bg-[#f2eee6] p-4 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[28px] border border-[#dfe7f1] bg-[#f9fbff] shadow-[0_30px_80px_rgba(15,23,42,0.08)] lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden border-r border-[#e3eaf3] bg-[radial-gradient(circle_at_top_left,_rgba(24,165,125,0.22),_transparent_24%),linear-gradient(135deg,#0f172a_0%,#15293a_55%,#0b1220_100%)] p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-100">
              ChatApp
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-tight text-white">
              Stay close to the people who matter most.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-200">
              Thoughtful messaging, clear conversations, and a calmer way to keep in touch every day.
            </p>
          </div>

          <div className="space-y-3 text-sm text-slate-100">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="font-medium text-white">What you can do</p>
              <ul className="mt-2 space-y-2 text-slate-200">
                <li>• Message instantly with rich conversations</li>
                <li>• Share updates, profile details, and presence</li>
                <li>• Keep your account secure and personal</li>
              </ul>
            </div>
            <Badge tone="info" className="border-emerald-300/40 bg-emerald-500/10 text-emerald-100">Private by design</Badge>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode(AUTH_MODES.login)}
              className={tabClassName(mode === AUTH_MODES.login)}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode(AUTH_MODES.register)}
              className={tabClassName(mode === AUTH_MODES.register)}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setMode(AUTH_MODES.verify)}
              className={tabClassName(mode === AUTH_MODES.verify)}
            >
              Verify Email
            </button>
          </div>

          {banner ? (
            <div
              className={`mb-4 rounded border px-3 py-2 text-sm ${
                activeTone === 'danger'
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-700'
              }`}
            >
              {banner.text}
            </div>
          ) : null}

          <div className="grid flex-1 gap-4 lg:grid-rows-[1fr_auto]">
            <div className="space-y-4">
              {mode === AUTH_MODES.login ? (
                <LoginForm
                  initialEmail={sharedEmail}
                  onSubmit={handleLogin}
                />
              ) : null}

              {mode === AUTH_MODES.register ? (
                <RegisterForm
                  initialEmail={sharedEmail}
                  onSubmit={handleRegister}
                />
              ) : null}

              {mode === AUTH_MODES.verify ? (
                <VerifyForm
                  initialEmail={sharedEmail}
                  onVerify={handleVerifySuccess}
                  onBanner={setBanner}
                />
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
              <span>Welcome back to your private conversations.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function LoginForm({ initialEmail = '', onSubmit }) {
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState(() => ({
    email: initialEmail,
    password: '',
  }));

  useEffect(() => {
    if (initialEmail) {
      setForm((current) => ({
        ...current,
        email: initialEmail,
      }));
    }
  }, [initialEmail]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === 'email' ? value.toLowerCase() : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true);

    try {
      await onSubmit({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <Panel title="Login" subtitle="Use your email and password to enter the app.">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <Field
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={form.password}
          onChange={handleChange}
          placeholder="Your password"
          autoComplete="current-password"
          required
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className={secondaryButtonClassName}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          }
        />

        <button type="submit" disabled={pending} className={buttonClassName}>
          {pending ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </Panel>
  );
}

function RegisterForm({ initialEmail = '', onSubmit }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => ({
    name: '',
    username: '',
    email: initialEmail,
    password: '',
    confirmPassword: '',
  }));

  useEffect(() => {
    if (initialEmail) {
      setForm((current) => ({
        ...current,
        email: initialEmail,
      }));
    }
  }, [initialEmail]);

  const passwordsMatch = useMemo(
    () => form.password.length > 0 && form.password === form.confirmPassword,
    [form.confirmPassword, form.password]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === 'username' || name === 'email' ? value.toLowerCase() : value,
    }));

    if (name === 'username') {
      setUsernameStatus(null);
    }
  };

  const handleCheckUsername = async () => {
    const username = form.username.trim().toLowerCase();

    if (!username) {
      setError('Enter a username first.');
      return;
    }

    setError('');
    setCheckingUsername(true);

    try {
      await checkUsernameAvailability(username);
      setUsernameStatus({
        tone: 'success',
        text: 'Username is available.',
      });
    } catch (checkError) {
      setUsernameStatus({
        tone: 'danger',
        text: extractErrorMessage(checkError),
      });
    } finally {
      setCheckingUsername(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      username: form.username.trim().toLowerCase(),
      password: form.password,
    };

    setPending(true);

    try {
      await onSubmit(payload);
      setForm((current) => ({
        ...current,
        password: '',
        confirmPassword: '',
      }));
    } finally {
      setPending(false);
    }
  };

  return (
    <Panel
      title="Register"
      subtitle="Create the account first, then verify the email if your backend uses OTP."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          label="Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Full name"
          autoComplete="name"
          required
        />

        <Field
          label="Username"
          name="username"
          value={form.username}
          onChange={handleChange}
          placeholder="lowercase_username"
          autoComplete="username"
          hint="Lowercase letters, numbers, and underscores."
          rightSlot={
            <button
              type="button"
              onClick={handleCheckUsername}
              disabled={checkingUsername}
              className={secondaryButtonClassName}
            >
              {checkingUsername ? 'Checking...' : 'Check'}
            </button>
          }
          required
        />

        {usernameStatus ? (
          <div
            className={`rounded border px-3 py-2 text-xs ${
              usernameStatus.tone === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-rose-300 bg-rose-50 text-rose-700'
            }`}
          >
            {usernameStatus.text}
          </div>
        ) : null}

        <Field
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <Field
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={form.password}
          onChange={handleChange}
          placeholder="Create password"
          autoComplete="new-password"
          required
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className={secondaryButtonClassName}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          }
        />

        <Field
          label="Confirm password"
          name="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Repeat password"
          autoComplete="new-password"
          error={error || (form.confirmPassword && !passwordsMatch ? 'Passwords do not match.' : '')}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((current) => !current)}
              className={secondaryButtonClassName}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          }
          required
        />

        <button
          type="submit"
          disabled={pending || !passwordsMatch}
          className={buttonClassName}
        >
          {pending ? 'Creating...' : 'Register'}
        </button>
      </form>
    </Panel>
  );
}

function VerifyForm({ initialEmail = '', onVerify, onBanner }) {
  const [pendingGenerate, setPendingGenerate] = useState(false);
  const [pendingVerify, setPendingVerify] = useState(false);
  const [form, setForm] = useState(() => ({
    email: initialEmail,
    otp: '',
  }));

  useEffect(() => {
    if (initialEmail) {
      setForm((current) => ({
        ...current,
        email: initialEmail,
      }));
    }
  }, [initialEmail]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === 'email' ? value.toLowerCase() : value,
    }));
  };

  const handleGenerate = async () => {
    setPendingGenerate(true);

    try {
      await generateOtp({
        email: form.email.trim().toLowerCase(),
      });

      onBanner({
        tone: 'success',
        text: 'OTP requested. Check your inbox and enter the code below.',
      });
    } catch (error) {
      onBanner({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    } finally {
      setPendingGenerate(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setPendingVerify(true);

    try {
      await verifyOtp({
        email: form.email.trim().toLowerCase(),
        otp: form.otp.trim(),
      });

      onVerify(form.email.trim().toLowerCase());
    } catch (error) {
      onBanner({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    } finally {
      setPendingVerify(false);
    }
  };

  return (
    <Panel
      title="Verify Email"
      subtitle="Request an OTP, then confirm the code from your email."
    >
      <form className="space-y-4" onSubmit={handleVerify}>
        <Field
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
          rightSlot={
            <button
              type="button"
              onClick={handleGenerate}
              disabled={pendingGenerate || !form.email.trim()}
              className={secondaryButtonClassName}
            >
              {pendingGenerate ? 'Sending...' : 'Send OTP'}
            </button>
          }
        />

        <Field
          label="OTP"
          name="otp"
          value={form.otp}
          onChange={handleChange}
          placeholder="6 digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
        />

        <button type="submit" disabled={pendingVerify} className={buttonClassName}>
          {pendingVerify ? 'Verifying...' : 'Verify OTP'}
        </button>
      </form>
    </Panel>
  );
}

export default AuthPage;
