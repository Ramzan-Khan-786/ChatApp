import { useState, useEffect } from 'react';
import { extractErrorMessage } from '../utils/http';
import { generateOtp, verifyOtp } from '../api/authApi';
import './Login.css';

export default function VerifyForm({ initialEmail = '', onVerify, onBanner }) {
  const [pendingGenerate, setPendingGenerate] = useState(false);
  const [pendingVerify, setPendingVerify] = useState(false);
  const [form, setForm] = useState(() => ({
    email: initialEmail,
    otp: '',
  }));

  useEffect(() => {
    if (initialEmail) {
      setForm((current) => ({ ...current, email: initialEmail }));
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
      await generateOtp({ email: form.email.trim().toLowerCase() });
      onBanner?.({ tone: 'success', text: 'OTP requested. Check your inbox and enter the code below.' });
    } catch (error) {
      onBanner?.({ tone: 'error', text: extractErrorMessage(error) });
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
      onVerify?.(form.email.trim().toLowerCase());
    } catch (error) {
      onBanner?.({ tone: 'error', text: extractErrorMessage(error) });
    } finally {
      setPendingVerify(false);
    }
  };

  return (
    <div className="auth-form__container">
      <form className="auth-form" onSubmit={handleVerify}>
        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="verify-email">Email</label>
          <div className="auth-form__inputWrap auth-form__check">
            <input
              id="verify-email"
              className="auth-form__input"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
            <button
              type="button"
              className="auth-form__checkBtn"
              onClick={handleGenerate}
              disabled={pendingGenerate || !form.email.trim()}
            >
              {pendingGenerate ? '...' : 'Send OTP'}
            </button>
          </div>
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="verify-otp">OTP Code</label>
          <input
            id="verify-otp"
            className="auth-form__input"
            type="text"
            name="otp"
            value={form.otp}
            onChange={handleChange}
            placeholder="6 digit code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />
        </div>

        <button type="submit" className="auth-form__submit" disabled={pendingVerify}>
          {pendingVerify ? 'Verifying...' : 'Verify Email'}
        </button>
      </form>
    </div>
  );
}
