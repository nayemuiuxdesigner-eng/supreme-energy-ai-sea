import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Gauge, KeyRound, Lock, Server, Shield, ShieldCheck, UserCog } from '../../components/icons';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs, TabPanel } from '../../components/ui/Tabs';
import { TextField } from '../../components/ui/Field';
import { DemoNote } from '../../components/ui/Misc';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../components/ui/toastContext';
import { useStore, PLANS } from '../../app/store';
import { company as seedCompany, type LangCode } from '../../data/demo';
import { LanguageSelect } from '../../components/language/LanguageSelect';
import { SUB_LABEL } from '../../lib/subscription';

type TabId = 'general' | 'account' | 'security';

const SECURITY = [
  { icon: KeyRound, title: 'JWT authentication', text: 'Token-based sign-in sessions' },
  { icon: UserCog, title: 'Role-based access control', text: 'Permissions by user role' },
  { icon: Lock, title: 'Data encryption', text: 'SSL/TLS in transit · AES-256 at rest' },
  { icon: CreditCard, title: 'Secure payments', text: 'PCI-DSS tokenized payments' },
  { icon: Shield, title: 'Threat protection', text: 'SQL injection, XSS and CSRF protection' },
  { icon: Gauge, title: 'API rate limiting', text: 'Limits request bursts to protect the platform' },
  { icon: Server, title: 'Secure infrastructure', text: 'Monitoring & backups' },
];

export function Settings() {
  const { company, setCompany, userEmail, subscription, workspaceLanguages } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<TabId>('general');
  const [g, setG] = useState({ name: company.name, country: company.country, defaultLang: 'EN' as LangCode, website: company.website });
  const [gErr, setGErr] = useState('');
  const [acc, setAcc] = useState({ name: company.contactName || seedCompany.user.name, email: company.contactEmail || userEmail });
  const [accErr, setAccErr] = useState<Record<string, string>>({});
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});

  return (
    <div className="stack">
      <PageHeader eyebrow="Settings" title="Settings" description="General, account and security settings for your workspace." />

      <Tabs<TabId>
        label="Settings sections"
        idPrefix="set"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'general', label: 'General' },
          { id: 'account', label: 'Account' },
          { id: 'security', label: 'Security' },
        ]}
      />

      {tab === 'general' && (
        <TabPanel idPrefix="set" id="general">
          <div className="split">
            <form
              className="panel"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (!g.name.trim()) return setGErr('Enter a company name.');
                setGErr('');
                setCompany({ ...company, name: g.name.trim(), country: g.country, website: g.website.trim() });
                toast({ tone: 'success', title: 'General settings saved' });
              }}
            >
              <div className="card__head">
                <div>
                  <h2 className="card__title">Workspace</h2>
                  <p className="card__sub">Details from your company onboarding</p>
                </div>
              </div>
              <div className="form-grid">
                <TextField className="span-2" label="Company name" required value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} error={gErr} />
                <TextField label="Country" value={g.country} onChange={(e) => setG({ ...g, country: e.target.value })} />
                <TextField label="Website" value={g.website} onChange={(e) => setG({ ...g, website: e.target.value })} />
                <LanguageSelect
                  className="span-2"
                  label="Default content language"
                  value={g.defaultLang}
                  onChange={(c) => setG({ ...g, defaultLang: c })}
                  options={workspaceLanguages}
                />
              </div>
              <div className="actions actions--end" style={{ marginTop: 20 }}>
                <button type="submit" className="btn btn--primary">
                  Save changes
                </button>
              </div>
            </form>

            <aside className="panel">
              <p className="eyebrow">Company profile</p>
              <dl className="pairs" style={{ marginTop: 12 }}>
                {[
                  ['Business type', company.businessType || '—'],
                  ['Company status', company.ownership],
                  ['Main contact', company.contactName || '—'],
                  ['Plan', `${PLANS[subscription.plan].name} · ${SUB_LABEL[subscription.status]}`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <Link to="/subscription" className="btn btn--hud" style={{ marginTop: 16, width: '100%' }}>
                <CreditCard aria-hidden="true" /> Manage subscription
              </Link>
            </aside>
          </div>
        </TabPanel>
      )}

      {tab === 'account' && (
        <TabPanel idPrefix="set" id="account">
          <div className="grid grid--2">
            <form
              className="panel"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const next: Record<string, string> = {};
                if (!acc.name.trim()) next.name = 'Enter your name.';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(acc.email.trim())) next.email = 'Enter a valid email address.';
                setAccErr(next);
                if (Object.keys(next).length) return;
                setCompany({ ...company, contactName: acc.name.trim(), contactEmail: acc.email.trim() });
                toast({ tone: 'success', title: 'Profile saved' });
              }}
            >
              <div className="card__head">
                <div>
                  <h2 className="card__title">Profile</h2>
                  <p className="card__sub">Your account details</p>
                </div>
                <StatusPill tone="info">Admin</StatusPill>
              </div>
              <div className="form-grid">
                <TextField className="span-2" label="Full name" required value={acc.name} onChange={(e) => setAcc({ ...acc, name: e.target.value })} error={accErr.name} />
                <TextField className="span-2" label="Email" type="email" required value={acc.email} onChange={(e) => setAcc({ ...acc, email: e.target.value })} error={accErr.email} />
              </div>
              <div className="actions actions--end" style={{ marginTop: 20 }}>
                <button type="submit" className="btn btn--primary">
                  Save profile
                </button>
              </div>
            </form>

            <form
              className="panel"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const next: Record<string, string> = {};
                if (!pw.current) next.current = 'Enter your current password.';
                if (pw.next.length < 8) next.next = 'Use at least 8 characters.';
                if (pw.confirm !== pw.next) next.confirm = 'Passwords don’t match.';
                setPwErr(next);
                if (Object.keys(next).length) return;
                setPw({ current: '', next: '', confirm: '' });
                toast({ tone: 'info', title: 'Password form validated', text: 'Passwords are not stored or sent.' });
              }}
            >
              <div className="card__head">
                <div>
                  <h2 className="card__title">Change password</h2>
                  <p className="card__sub">Simulated — nothing is stored</p>
                </div>
              </div>
              <div className="form-grid">
                <TextField className="span-2" label="Current password" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} error={pwErr.current} />
                <TextField label="New password" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={pwErr.next} />
                <TextField label="Confirm new password" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErr.confirm} />
              </div>
              <div className="actions actions--end" style={{ marginTop: 20 }}>
                <button type="submit" className="btn btn--hud">
                  Update password
                </button>
              </div>
            </form>
          </div>
        </TabPanel>
      )}

      {tab === 'security' && (
        <TabPanel idPrefix="set" id="security">
          <div className="stack" style={{ gap: 16 }}>
            <section className="panel" aria-labelledby="sec-title">
              <div className="card__head">
                <div>
                  <h2 id="sec-title" className="card__title">
                    Security foundation
                  </h2>
                  <p className="card__sub">Planned platform security — to be validated with the development team</p>
                </div>
                <ShieldCheck aria-hidden="true" style={{ width: 28, height: 28, color: 'var(--site-gold)' }} />
              </div>
              <ul className="grid grid--3">
                {SECURITY.map((s) => (
                  <li key={s.title} className="sec-item">
                    <span className="icon-tile" style={{ '--tile': 'var(--site-gold)' } as React.CSSProperties}>
                      <s.icon aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-white" style={{ fontWeight: 600 }}>
                        {s.title}
                      </p>
                      <p className="small muted">{s.text}</p>
                      <span className="pill pill--neutral" style={{ marginTop: 8 }}>
                        Planned · to be validated
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <DemoNote>
              These items are implementation requirements from the client brief. They are not yet implemented or certified.
            </DemoNote>
          </div>
        </TabPanel>
      )}
    </div>
  );
}