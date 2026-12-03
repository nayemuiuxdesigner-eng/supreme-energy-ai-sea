import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from '../../components/icons';
import { AuthShell } from '../../components/layout/AuthShell';
import { PasswordField, PasswordRules, TextField } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { useStore } from '../../app/store';
import { EMAIL_RE, strongEnough } from '../../lib/validation';
import './auth-pages.css';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'terms', string>>;

export function Signup() {
  const navigate = useNavigate();
  const { register, hasAccount } = useStore();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!f.name.trim()) next.name = 'Enter your full name.';
    if (!f.email.trim()) next.email = 'Enter your work email.';
    else if (!EMAIL_RE.test(f.email.trim())) next.email = 'Enter a valid email address, e.g. name@company.com.';
    else if (hasAccount(f.email)) next.email = 'An account with this email already exists. Sign in instead.';
    if (!f.password) next.password = 'Create a password.';
    else if (!strongEnough(f.password)) next.password = 'Use at least 8 characters, including letters and a number.';
    if (!f.confirm) next.confirm = 'Confirm your password.';
    else if (f.confirm !== f.password) next.confirm = 'Passwords don’t match.';
    if (!terms) next.terms = 'Accept the terms and conditions to continue.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    window.setTimeout(() => {
      register(f.name, f.email, f.password);
      navigate('/onboarding');
    }, 700);
  };

  return (
    <AuthShell
      variant="hero"
      eyebrow="Start your 7-day free trial"
      headline="Take your brand global."
      text="Create your account and set up your company in a few short steps."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-form__head">
          <p className="eyebrow">Sign up</p>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-sub">It only takes a minute.</p>
        </div>

        <TextField
          label="Full name"
          required
          autoComplete="name"
          placeholder="Your name"
          value={f.name}
          onChange={(e) => setF({ ...f, name: e.target.value })}
          error={errors.name}
        />
        <TextField
          label="Work email"
          type="email"
          required
          autoComplete="email"
          placeholder="name@company.com"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
          error={errors.email}
        />
        <PasswordField
          label="Password"
          required
          autoComplete="new-password"
          placeholder="Create a password"
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
          error={errors.password}
        />
        <PasswordRules value={f.password} />
        <PasswordField
          label="Confirm password"
          required
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={f.confirm}
          onChange={(e) => setF({ ...f, confirm: e.target.value })}
          error={errors.confirm}
        />

        <div className="field">
          <label className="check check--top">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby={errors.terms ? 'terms-error' : undefined}
            />
            <span>
              I agree to the{' '}
              <button type="button" className="auth-link" onClick={() => setShowTerms(true)}>
                Terms &amp; Conditions
              </button>{' '}
              and{' '}
              <button type="button" className="auth-link" onClick={() => setShowTerms(true)}>
                Privacy Policy
              </button>
              .
            </span>
          </label>
          {errors.terms && (
            <p className="field__error" id="terms-error" role="alert">
              {errors.terms}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--primary auth-form__submit" disabled={loading} aria-busy={loading}>
          {loading ? <span className="spinner" aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
          {loading ? 'Creating account…' : 'Create Account'}
        </button>

        <p className="auth-next">Next: set up your company in 4 short steps — then start your 7-day free trial.</p>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </form>

      <Modal
        open={showTerms}
        onClose={() => setShowTerms(false)}
        eyebrow="Legal"
        title="Terms & Privacy"
        footer={
          <button type="button" className="btn btn--primary" onClick={() => setShowTerms(false)}>
            Close
          </button>
        }
      >
        <p className="muted">
          The Terms &amp; Conditions and Privacy Policy will be supplied by Supreme Energy before launch. No personal
          data is stored on a server.
        </p>
      </Modal>
    </AuthShell>
  );
}
