import { useState } from 'react';
import LoginForm from './Login';
import RegisterForm from './Register';
import VerifyForm from './VerifyEmail';
import './AuthPage.css';

const AUTH_MODES = {
  login: 'login',
  register: 'register',
  verify: 'verify',
};

export default function AuthPage() {
  const [mode, setMode] = useState(AUTH_MODES.login);
  const [sharedEmail, setSharedEmail] = useState('');
  const [banner, setBanner] = useState(null);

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

  const handleRegisterSuccess = () => {
    handleAuthSuccess(
      'Account created. Use the Verify tab if your backend requires email verification.',
      AUTH_MODES.verify,
    );
  };

  const handleVerifySuccess = (email) => {
    handleAuthSuccess('Email verified successfully. You can sign in now.', AUTH_MODES.login, email);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <div className="auth-card__logo">C</div>
          <h1 className="auth-card__title">ChatApp</h1>
          <p className="auth-card__subtitle">Private and secure messaging</p>

          <div className="auth-card__tabs">
            <button
              type="button"
              className={`auth-card__tab ${mode === AUTH_MODES.login ? 'auth-card__tab--active' : ''}`}
              onClick={() => { setMode(AUTH_MODES.login); setBanner(null); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-card__tab ${mode === AUTH_MODES.register ? 'auth-card__tab--active' : ''}`}
              onClick={() => { setMode(AUTH_MODES.register); setBanner(null); }}
            >
              Register
            </button>
            <button
              type="button"
              className={`auth-card__tab ${mode === AUTH_MODES.verify ? 'auth-card__tab--active' : ''}`}
              onClick={() => { setMode(AUTH_MODES.verify); setBanner(null); }}
            >
              Verify
            </button>
          </div>
        </div>

        <div className="auth-card__body">
          {mode === AUTH_MODES.login ? (
            <LoginForm initialEmail={sharedEmail} />
          ) : null}

          {mode === AUTH_MODES.register ? (
            <RegisterForm
              initialEmail={sharedEmail}
              onSubmit={handleRegisterSuccess}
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

        <div className="auth-card__footer">
          ChatApp &mdash; Chat privately and securely with your contacts.
        </div>
      </div>
    </div>
  );
}
