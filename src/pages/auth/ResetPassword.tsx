import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck } from '../../components/icons';
import { AuthShell } from '../../components/layout/AuthShell';
import { PasswordField, PasswordRules } from '../../components/ui/Field';
import { useStore } from '../../app/store';
import { strongEnough } from '../../lib/validation';
import './auth-pages.css';

/** Reset password → "Password updated" confirmation → Login. */
export function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useStore();
  const email = params.get('email') ?? '';
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ pw?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const shell = (children: React.ReactNode) => (
    <AuthShell
      eyebrow="Account recovery"
      headline={
        <>
          Fresh start,
          <br />
          full energy.
        </>
      }
      text="Choose a new password to secure your Ai-SEA account."
    >
      {children}
    </AuthShell>
  );

  if (!email) {
    return shell(
      <div className="auth-form auth-done">
        <div className="auth-form__head">
          <p className="eyebrow">Reset password</p>
          <h1 className="auth-title">Link not valid</h1>
          <p className="auth-sub">This reset link is invalid or has expired. Request a new one to continue.</p>
        </div>
        <Link to="/forgot-password" className="btn btn--primary">
          Request a new link
        </Link>
        <Link to="/login" className="auth-back">
          <ArrowLeft aria-hidden="true" /> Back to Login
        </Link>
      </div>,
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!pw) next.pw = 'Enter a new password.';
    else if (!strongEnough(pw)) next.pw = 'Use at least 8 characters, including letters and a number.';
    if (!confirm) next.confirm = 'Confirm your new password.';
    else if (confirm !== pw) next.confirm = 'Passwords don’t match.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    window.setTimeout(() => {
      resetPassword(email, pw);
      setLoading(false);
      setDone(true);
    }, 700);
  };

  if (done) {
    return shell(
      <div className="auth-form auth-done" role="status">
        <span className="auth-done__icon auth-done__icon--ok" aria-hidden="true">
          <ShieldCheck />
        </span>
        <div className="auth-form__head">
          <p className="eyebrow">All set</p>
          <h1 className="auth-title">Password updated</h1>
          <p className="auth-sub">Your password has been changed. Sign in with your new password.</p>
        </div>
        <button
          type="button"
          className="btn btn--primary auth-form__submit"
          onClick={() => navigate('/login', { state: { notice: 'Password updated. Sign in with your new password.', email } })}
        >
          Back to Login
        </button>
      </div>,
    );
  }

  return shell(
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-form__head">
        <p className="eyebrow">Reset password</p>
        <h1 className="auth-title">Choose a new password</h1>
        <p className="auth-sub">
          For <strong className="text-white">{email}</strong>
        </p>
      </div>
      <PasswordField label="New password" required autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} error={errors.pw} />
      <PasswordRules value={pw} />
      <PasswordField
        label="Confirm new password"
        required
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        error={errors.confirm}
      />
      <button type="submit" className="btn btn--primary auth-form__submit" disabled={loading} aria-busy={loading}>
        {loading ? <span className="spinner" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
        {loading ? 'Updating…' : 'Reset Password'}
      </button>
      <Link to="/login" className="auth-back">
        <ArrowLeft aria-hidden="true" /> Back to Login
      </Link>
    </form>,
  );
}
