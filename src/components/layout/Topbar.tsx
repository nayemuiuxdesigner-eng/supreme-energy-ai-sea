import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CreditCard, LogOut, Menu, Search, Settings } from '../icons';
import { NAV_ITEMS } from '../../app/nav';
import { company } from '../../data/demo';
import { useStore } from '../../app/store';
import { Logo } from '../brand/Logo';

type Props = { onMenu: () => void; menuOpen: boolean };

export function Topbar({ onMenu, menuOpen }: Props) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onMenu}
        aria-label="Open navigation"
        aria-expanded={menuOpen}
        aria-controls="app-sidebar"
      >
        <Menu />
      </button>
      <span className="topbar__logo">
        <Logo variant="compact" />
      </span>

      <GlobalSearch />

      <div className="topbar__right">
        <UserMenu />
      </div>
    </header>
  );
}

type Result = { kind: 'Page' | 'Product' | 'Brand'; label: string; meta: string; to: string };

/** Quick search across workspace pages, products and brands — selecting a result opens it */
function GlobalSearch() {
  const { products, brands } = useStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    setQ('');
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const has = (...v: string[]) => v.some((x) => x.toLowerCase().includes(term));
    return [
      ...NAV_ITEMS.filter((i) => has(i.label)).map((i) => ({ kind: 'Page' as const, label: i.label, meta: i.description, to: i.path })),
      ...products
        .filter((p) => has(p.name, p.sku, p.brand))
        .map((p) => ({ kind: 'Product' as const, label: p.name, meta: `${p.sku} · ${p.edition}`, to: `/products/${p.sku}` })),
      ...brands.filter((b) => has(b.name)).map((b) => ({ kind: 'Brand' as const, label: b.name, meta: b.tagline, to: `/brands/${b.id}` })),
    ].slice(0, 8);
  }, [q, products, brands]);

  const go = (r: Result | undefined) => {
    if (!r) return;
    navigate(r.to);
    setOpen(false);
  };

  return (
    <div className="gsearch" ref={ref}>
      <Search className="gsearch__icon" aria-hidden="true" />
      <input
        type="search"
        className="gsearch__input"
        placeholder="Search..."
        aria-label="Search pages, products and brands"
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={listId}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter') go(results[active]);
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {open && q.trim() && (
        <ul className="gsearch__list" id={listId} role="listbox">
          {results.length ? (
            results.map((r, i) => (
              <li key={r.kind + r.to} role="option" aria-selected={i === active}>
                <button type="button" className={`gsearch__item${i === active ? ' is-active' : ''}`} onMouseDown={() => go(r)}>
                  <span className="gsearch__kind">{r.kind}</span>
                  <span className="gsearch__label">{r.label}</span>
                  <span className="gsearch__meta">{r.meta}</span>
                </button>
              </li>
            ))
          ) : (
            <li className="gsearch__empty">No results for “{q.trim()}”</li>
          )}
        </ul>
      )}
    </div>
  );
}

function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const { company: profile, signOut } = useStore();
  const name = profile.contactName || company.user.name;
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-chip" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="user-chip__text">
          <span className="user-chip__name">{name}</span>
          <span className="user-chip__role">{company.user.role} user</span>
        </span>
      </button>
      {open && (
        <div className="menu" role="menu">
          <Link role="menuitem" to="/settings" className="menu__item">
            <Settings aria-hidden="true" /> Account Settings
          </Link>
          <Link role="menuitem" to="/subscription" className="menu__item">
            <CreditCard aria-hidden="true" /> Subscription
          </Link>
          <div className="menu__sep" role="separator" />
          <Link role="menuitem" to="/login" className="menu__item" onClick={signOut}>
            <LogOut aria-hidden="true" /> Sign Out
          </Link>
        </div>
      )}
    </div>
  );
}
