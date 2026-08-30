import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { extractErrorMessage } from '../utils/http';
import './Login.css';

export default function LoginForm({ initialEmail = '', onSubmit }) {
  const navigate = useNavigate();
  const { login } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [banner, setBanner] = useState(null);
  const [form, setForm] = useState(() => ({
    email: initialEmail,
    password: '',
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    setBanner(null);

    try {
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      navigate('/app', { replace: true });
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
          <label className="auth-form__label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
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
          <label className="auth-form__label" htmlFor="login-password">Password</label>
          <div className="auth-form__inputWrap">
            <input
              id="login-password"
              className="auth-form__input"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              autoComplete="current-password"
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

        <button type="submit" className="auth-form__submit" disabled={pending}>
          {pending ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
