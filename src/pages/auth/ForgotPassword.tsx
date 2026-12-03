import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Mail, Send } from '../../components/icons';
import { AuthShell } from '../../components/layout/AuthShell';
import { TextField } from '../../components/ui/Field';
import { DemoNote } from '../../components/ui/Misc';
import { useToast } from '../../components/ui/toastContext';
import { EMAIL_RE } from '../../lib/validation';
import './auth-pages.css';

/** Forgot password → "Reset link sent" confirmation (same screen, success state). */
export function ForgotPassword() {
  const location = useLocation();
  const toast = useToast();
  const [email, setEmail] = useState((location.state as { email?: string } | null)?.email ?? '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setError('Enter the email address for your account.');
    if (!EMAIL_RE.test(email.trim())) return setError('Enter a valid email address, e.g. name@company.com.');
    setError('');
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 700);
  };

  return (
    <AuthShell
      eyebrow="Account recovery"
      headline={
        <>
          Back in
          <br />a moment.
        </>
      }
      text="Reset your password and get straight back to your brand content."
    >
      {!sent ? (
        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="auth-form__head">
            <p className="eyebrow">Forgot password</p>
            <h1 className="auth-title">Reset your password</h1>
            <p className="auth-sub">Enter the email you use for Ai-SEA and we’ll send you a link to reset your password.</p>
          </div>
          <TextField
            label="Email address"
            type="email"
            required
            autoComplete="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <button type="submit" className="btn btn--primary auth-form__submit" disabled={loading} aria-busy={loading}>
            {loading ? <span className="spinner" aria-hidden="true" /> : <Send aria-hidden="true" />}
            {loading ? 'Sending…' : 'Send Reset Link'}
          </button>
          <Link to="/login" className="auth-back">
            <ArrowLeft aria-hidden="true" /> Back to Login
          </Link>
        </form>
      ) : (
        <div className="auth-form auth-done" role="status">
          <span className="auth-done__icon" aria-hidden="true">
            <Mail />
          </span>
          <div className="auth-form__head">
            <p className="eyebrow">Check your email</p>
            <h1 className="auth-title">Reset link sent</h1>
            <p className="auth-sub">
              We’ve sent a password reset link to your email address <strong className="text-white">{email.trim()}</strong>. Open the link to
              choose a new password.
            </p>
          </div>
          <p className="small muted">Didn’t get it? Check your spam folder or send the link again.</p>
          <div className="auth-done__actions">
            <Link to="/login" className="btn btn--primary">
              Back to Login
            </Link>
            <button type="button" className="btn btn--secondary" onClick={() => toast({ tone: 'info', title: 'Reset link sent again' })}>
              Resend link
            </button>
          </div>
          <DemoNote>
            No email is actually sent.{' '}
            <Link to={`/reset-password?email=${encodeURIComponent(email.trim())}`} className="demo-fill">
              Open the reset link
            </Link>{' '}
            to continue the flow.
          </DemoNote>
        </div>
      )}
    </AuthShell>
  );
}
