import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from '../../components/icons';
import { AuthShell } from '../../components/layout/AuthShell';
import { PasswordField, TextField } from '../../components/ui/Field';
import { DemoNote, FormAlert } from '../../components/ui/Misc';
import { DEMO_ACCOUNT, useStore } from '../../app/store';
import { EMAIL_RE } from '../../lib/validation';
import './auth-pages.css';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const { login } = useStore();
  const [email, setEmail] = useState((location.state as { email?: string } | null)?.email ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [authError, setAuthError] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address, e.g. name@company.com.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    setAuthError(false);
    if (Object.keys(next).length) return;

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (login(email, password)) navigate('/dashboard');
      else {
        setAuthError(true);
        setPassword('');
      }
    }, 700);
  };

  return (
    <AuthShell
      variant="hero"
      eyebrow="Global AI content platform"
      headline={
        <>
          Create. <span className="auth-visual__accent">Localize.</span> Scale.
        </>
      }
      text="An AI-powered platform to create promotional content, manage brands, and reach global markets."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-form__head">
          <p className="eyebrow">Sign in</p>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-sub">Sign in to your Supreme Energy Ai-SEA account.</p>
        </div>

        {notice && !authError && <FormAlert tone="success" title={notice} />}
        {authError && (
          <FormAlert tone="error" title="Invalid email or password.">
            Check your details and try again, or reset your password.
          </FormAlert>
        )}

        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setAuthError(false);
          }}
          error={errors.email}
          required
        />

        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setAuthError(false);
          }}
          error={errors.password}
          required
        />

        <div className="auth-form__row">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" state={{ email }} className="auth-link">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn btn--primary auth-form__submit" disabled={loading} aria-busy={loading}>
          {loading ? <span className="spinner" aria-hidden="true" /> : <LogIn aria-hidden="true" />}
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <p className="auth-switch">
          New to Ai-SEA? <Link to="/signup">Create an account</Link>
        </p>

        <DemoNote>
          Demo login for an existing user: <strong>{DEMO_ACCOUNT.email}</strong> / <strong>{DEMO_ACCOUNT.password}</strong>.{' '}
          <button
            type="button"
            className="demo-fill"
            onClick={() => {
              setEmail(DEMO_ACCOUNT.email);
              setPassword(DEMO_ACCOUNT.password);
              setErrors({});
              setAuthError(false);
            }}
          >
            Fill in
          </button>
        </DemoNote>
      </form>
    </AuthShell>
  );
}
