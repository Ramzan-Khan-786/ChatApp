import { useState, useEffect, useMemo } from 'react';
import { extractErrorMessage } from '../utils/http';
import { checkUsernameAvailability } from '../api/userApi';
import { register as registerRequest } from '../api/authApi';
import './Login.css';

export default function RegisterForm({ initialEmail = '', onSubmit }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [banner, setBanner] = useState(null);
  const [form, setForm] = useState(() => ({
    name: '',
    username: '',
    email: initialEmail,
    password: '',
    confirmPassword: '',
  }));

  useEffect(() => {
    if (initialEmail) {
      setForm((current) => ({ ...current, email: initialEmail }));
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
      setBanner({ tone: 'error', text: 'Enter a username first.' });
      return;
    }
    setBanner(null);
    setCheckingUsername(true);
    try {
      await checkUsernameAvailability(username);
      setUsernameStatus({ tone: 'success', text: 'Username is available.' });
    } catch (checkError) {
      setUsernameStatus({ tone: 'error', text: extractErrorMessage(checkError) });
    } finally {
      setCheckingUsername(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBanner(null);

    if (!passwordsMatch) {
      setBanner({ tone: 'error', text: 'Passwords do not match.' });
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
      await registerRequest(payload);
      onSubmit?.();
    } catch (error) {
      setBanner({ tone: 'error', text: extractErrorMessage(error) });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="auth-form__container">
      {banner ? (
        <div className={`auth-card__banner auth-card__banner--${banner.tone}`}>
          {banner.text}
        </div>
      ) : null}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            className="auth-form__input"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full name"
            autoComplete="name"
            required
          />
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="reg-username">Username</label>
          <div className="auth-form__inputWrap auth-form__check">
            <input
              id="reg-username"
              className="auth-form__input"
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="lowercase_username"
              autoComplete="username"
              required
            />
            <button
              type="button"
              className="auth-form__checkBtn"
              onClick={handleCheckUsername}
              disabled={checkingUsername}
            >
              {checkingUsername ? '...' : 'Check'}
            </button>
          </div>
          <span className="auth-form__hint">Lowercase letters, numbers, underscores.</span>
          {usernameStatus ? (
            <span className={usernameStatus.tone === 'success' ? 'auth-form__success' : 'auth-form__error'}>
              {usernameStatus.text}
            </span>
          ) : null}
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            className="auth-form__input"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="reg-password">Password</label>
          <div className="auth-form__inputWrap">
            <input
              id="reg-password"
              className="auth-form__input"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create password"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="auth-form__toggle"
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="reg-confirm">Confirm Password</label>
          <div className="auth-form__inputWrap">
            <input
              id="reg-confirm"
              className={`auth-form__input ${form.confirmPassword && !passwordsMatch ? 'auth-form__input--error' : ''}`}
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat password"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="auth-form__toggle"
              onClick={() => setShowConfirmPassword((current) => !current)}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {form.confirmPassword && !passwordsMatch ? (
            <span className="auth-form__error">Passwords do not match.</span>
          ) : null}
        </div>

        <button
          type="submit"
          className="auth-form__submit"
          disabled={pending || !passwordsMatch}
        >
          {pending ? 'Creating...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}
