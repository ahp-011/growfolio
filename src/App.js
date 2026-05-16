import React, { useState, useEffect, useContext, createContext, useRef } from 'react';
import emailjs from '@emailjs/browser';

/* ─────────────────────────── UTILITIES ─────────────────────────── */

const genId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);
const EN_TO_BN = {'0':'০','1':'১','2':'২','3':'৩','4':'৪','5':'৫','6':'৬','7':'৭','8':'৮','9':'৯'};
const toBD = (s) => s.replace(/[0-9]/g, (d) => EN_TO_BN[d]);
const fmtWith = (n, bn) => {
  const s = '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return bn ? toBD(s) : s;
};
const fmtEN = (n) => fmtWith(n, false);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const getDaysLeft = (endDate) => Math.ceil((new Date(endDate) - new Date()) / 86400000);
const calcProgress = (startDate, endDate) => {
  const total = new Date(endDate) - new Date(startDate);
  if (total <= 0) return 100;
  return Math.min(100, Math.max(0, (Date.now() - new Date(startDate)) / total * 100));
};
const today = () => new Date().toISOString().split('T')[0];

/* ─────────────────────────── ICONS ─────────────────────────── */

const PATHS = {
  home:      'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  briefcase: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  plus:      'M12 4v16m8-8H4',
  trash:     'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
  check:     'M5 13l4 4L19 7',
  bell:      'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
  trending:  'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
  chart:     'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  x:         'M6 18L18 6M6 6l12 12',
  calendar:  'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  sun:       'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
  moon:      'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z',
  user:      'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  edit:      'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  download:  'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
  upload:    'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
  cloud:     'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z',
};

function Icon({ name, size = 20, color = 'currentColor', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0, ...style }}>
      <path d={PATHS[name]} />
    </svg>
  );
}

/* ─────────────────────────── LOGO MARK ─────────────────────────── */

function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#059669" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#logo-grad)" />
      {/* glow layer */}
      <polyline points="7,25 13,17 19,21 26,11" stroke="rgba(255,255,255,0.3)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* chart line */}
      <polyline points="7,25 13,17 19,21 26,11" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* peak dot — outer ring */}
      <circle cx="26" cy="11" r="3.5" fill="white" />
      {/* peak dot — inner fill matches gradient */}
      <circle cx="26" cy="11" r="1.8" fill="url(#logo-grad)" />
    </svg>
  );
}

/* ─────────────────────────── CATEGORIES ─────────────────────────── */

const CATEGORIES = ['Stocks', 'Crypto', 'Real Estate', 'Bonds', 'Mutual Funds', 'Fixed Deposits', 'Agricultural'];

const CAT_COLORS = {
  'Stocks':         '#3b82f6',
  'Crypto':         '#f97316',
  'Real Estate':    '#8b5cf6',
  'Bonds':          '#059669',
  'Mutual Funds':   '#ec4899',
  'Fixed Deposits': '#06b6d4',
  'Agricultural':   '#84cc16',
};

/* ─────────────────────────── ALERTS ─────────────────────────── */

const ALERT_DAYS     = [7, 5, 3];
const ALERT_CFG_KEY  = 'it_alert_cfg';
const ALERT_SENT_KEY = 'it_alerts_sent';

const defaultAlertCfg = () => ({ email: '', enabled: false, serviceId: '', templateId: '', publicKey: '' });

const loadAlertCfg  = () => { try { return { ...defaultAlertCfg(), ...JSON.parse(localStorage.getItem(ALERT_CFG_KEY)) }; } catch { return defaultAlertCfg(); } };
const loadAlertSent = () => { try { return JSON.parse(localStorage.getItem(ALERT_SENT_KEY)) || {}; } catch { return {}; } };

const sendReminderEmail = (cfg, inv, days) =>
  emailjs.send(cfg.serviceId, cfg.templateId, {
    to_email:        cfg.email,
    investment_name: inv.name,
    end_date:        fmtDate(inv.endDate),
    days_left:       String(days),
    amount:          fmtEN(inv.amount),
    expected_return: fmtEN(inv.amount * (1 + inv.estimatedROI / 100)),
    profit:          fmtEN(inv.amount * inv.estimatedROI / 100),
  }, cfg.publicKey);

/* ─────────────────────────── PROFILE ─────────────────────────── */

const PROFILE_KEY   = 'it_profile';
const AVATAR_COLORS = ['#059669', '#3b82f6', '#8b5cf6', '#f97316', '#ef4444', '#ec4899', '#06b6d4', '#64748b'];

const defaultProfile = () => ({ name: '', email: '', title: '', avatarColor: AVATAR_COLORS[0] });
const loadProfile    = () => { try { return { ...defaultProfile(), ...JSON.parse(localStorage.getItem(PROFILE_KEY)) }; } catch { return defaultProfile(); } };

const getInitials = (name) =>
  name.trim() ? name.trim().split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2) : null;

/* ─────────────────────────── THEME ─────────────────────────── */

const lightC = {
  green:    '#059669', greenBg: '#d1fae5', greenText: '#065f46',
  blue:     '#3b82f6', purple: '#8b5cf6',
  amber:    '#f59e0b', amberBg: '#fef3c7', amberText: '#92400e',
  red:      '#ef4444', redBg: '#fee2e2',   redText: '#991b1b',
  slate:    '#64748b', border: '#e2e8f0',  bg: '#f1f5f9',
  surface:  '#ffffff', text: '#1e293b',    muted: '#94a3b8',
};

const darkC = {
  green:    '#10b981', greenBg: '#022c22', greenText: '#6ee7b7',
  blue:     '#60a5fa', purple: '#a78bfa',
  amber:    '#fbbf24', amberBg: '#451a03', amberText: '#fde68a',
  red:      '#f87171', redBg:  '#450a0a',  redText: '#fca5a5',
  slate:    '#94a3b8', border: '#334155',  bg: '#0f172a',
  surface:  '#1e293b', text: '#f1f5f9',    muted: '#64748b',
};

const ThemeContext = createContext(null);
const useTheme = () => useContext(ThemeContext);

const getStyles = (C) => ({
  card: {
    backgroundColor: C.surface,
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
    border: `1px solid ${C.border}`,
  },
  btn: (variant = 'primary') => {
    const map = {
      primary:   { bg: C.green,       color: '#fff',   border: 'none' },
      secondary: { bg: C.surface,     color: C.green,  border: `1px solid ${C.green}` },
      danger:    { bg: C.surface,     color: C.red,    border: `1px solid ${C.red}44` },
      ghost:     { bg: 'transparent', color: C.slate,  border: 'none' },
    };
    const v = map[variant];
    return {
      backgroundColor: v.bg, color: v.color, border: v.border,
      borderRadius: '8px', padding: '8px 16px', fontSize: '14px',
      fontWeight: '500', cursor: 'pointer', display: 'inline-flex',
      alignItems: 'center', gap: '6px', fontFamily: 'inherit', lineHeight: '1',
    };
  },
  input: {
    width: '100%', padding: '10px 12px', border: `1px solid ${C.border}`,
    borderRadius: '8px', fontSize: '14px', color: C.text,
    fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
    backgroundColor: C.surface,
  },
  badge: (type) => {
    const map = {
      active:    { bg: C.greenBg, color: C.greenText },
      completed: { bg: C.border,  color: C.slate },
      warning:   { bg: C.amberBg, color: C.amberText },
      overdue:   { bg: C.redBg,   color: C.redText },
    };
    const t = map[type] || map.active;
    return {
      display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
      borderRadius: '100px', fontSize: '12px', fontWeight: '600',
      backgroundColor: t.bg, color: t.color,
    };
  },
});

/* ─────────────────────────── DONUT CHART ─────────────────────────── */

function polarToCart(cx, cy, r, deg) {
  const rad = (deg - 90) * (Math.PI / 180);
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function slicePath(cx, cy, outerR, innerR, start, end) {
  const [x1, y1] = polarToCart(cx, cy, outerR, start);
  const [x2, y2] = polarToCart(cx, cy, outerR, end);
  const [x3, y3] = polarToCart(cx, cy, innerR, end);
  const [x4, y4] = polarToCart(cx, cy, innerR, start);
  const large = end - start > 180 ? 1 : 0;
  return `M${x1},${y1} A${outerR},${outerR},0,${large},1,${x2},${y2} L${x3},${y3} A${innerR},${innerR},0,${large},0,${x4},${y4}Z`;
}

function CategoryBreakdown({ investments }) {
  const { C, fmt, toN } = useTheme();
  const S = getStyles(C);

  const active = investments.filter((i) => i.status === 'active');
  const total  = active.reduce((s, i) => s + i.amount, 0);
  if (active.length === 0) return null;

  const grouped = {};
  active.forEach((inv) => {
    const cat = inv.category || 'Other';
    grouped[cat] = (grouped[cat] || 0) + inv.amount;
  });

  const data = Object.entries(grouped)
    .map(([label, value]) => ({ label, value, color: CAT_COLORS[label] || C.slate }))
    .sort((a, b) => b.value - a.value);

  const SIZE = 164, cx = 82, cy = 82, outerR = 70, innerR = 46;
  let cum = 0;
  const slices = data.map((d) => {
    const sweep = total > 0 ? (d.value / total) * 359.99 : 0;
    const s = { ...d, start: cum, end: cum + sweep };
    cum += sweep;
    return s;
  });

  return (
    <div style={S.card}>
      <div style={{ fontSize: '16px', fontWeight: '600', color: C.text, marginBottom: 20 }}>Category Breakdown</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>

        {/* Donut */}
        <div style={{ flexShrink: 0 }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            {slices.map((s, i) => (
              <path
                key={i}
                d={slicePath(cx, cy, outerR, innerR, s.start, s.end)}
                fill={s.color}
                stroke={C.surface}
                strokeWidth="2.5"
              />
            ))}
            <circle cx={cx} cy={cy} r={innerR - 1} fill={C.surface} />
            <text x={cx} y={cy - 10} textAnchor="middle" fontSize="11" fill={C.muted} fontFamily="Inter,sans-serif">categories</text>
            <text x={cx} y={cy + 12} textAnchor="middle" fontSize="22" fontWeight="700" fill={C.text} fontFamily="Inter,sans-serif">
              {toN(data.length)}
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div style={{ flex: 1, minWidth: 200 }}>
          {data.map((d) => {
            const pct = total > 0 ? (d.value / total) * 100 : 0;
            return (
              <div key={d.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: d.color, flexShrink: 0 }} />
                    <span style={{ fontSize: '13px', fontWeight: '500', color: C.text }}>{d.label}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: C.text }}>{fmt(d.value)}</span>
                    <span style={{ fontSize: '11px', color: C.muted, marginLeft: 6 }}>{toN(pct.toFixed(1))}%</span>
                  </div>
                </div>
                <div style={{ height: 5, backgroundColor: C.border, borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, backgroundColor: d.color, borderRadius: 3, transition: 'width 0.4s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── STAT CARD ─────────────────────────── */

function StatCard({ label, value, sub, accent, icon }) {
  const { C } = useTheme();
  return (
    <div style={{ ...getStyles(C).card, padding: '20px 24px', borderLeft: `4px solid ${accent}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '11px', color: C.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '8px' }}>
            {label}
          </div>
          <div style={{ fontSize: '26px', fontWeight: '700', color: C.text, lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ fontSize: '12px', color: C.muted, marginTop: '6px' }}>{sub}</div>}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: '10px', backgroundColor: accent + '1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={22} color={accent} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── NOTIFICATION BANNER ─────────────────────────── */

function NotificationBanner({ investments }) {
  const { C, toN } = useTheme();
  const ending = investments.filter((inv) => {
    if (inv.status !== 'active') return false;
    const d = getDaysLeft(inv.endDate);
    return d >= 0 && d <= 7;
  });
  if (ending.length === 0) return null;
  return (
    <div style={{ backgroundColor: C.amberBg, border: `1px solid ${C.amber}44`, borderRadius: '10px', padding: '14px 16px', marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
      <Icon name="bell" size={18} color={C.amber} style={{ marginTop: 1 }} />
      <div>
        <div style={{ fontWeight: '600', fontSize: '14px', color: C.amberText, marginBottom: '4px' }}>
          {toN(ending.length)} investment{ending.length > 1 ? 's' : ''} ending within 7 days
        </div>
        {ending.map((inv) => {
          const d = getDaysLeft(inv.endDate);
          return (
            <div key={inv.id} style={{ fontSize: '13px', color: C.amberText, marginTop: '2px' }}>
              <strong>{inv.name}</strong> — {d === 0 ? 'ends today' : `${toN(d)} day${d > 1 ? 's' : ''} left`}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────── PROGRESS BAR ─────────────────────────── */

function ProgressBar({ pct, color }) {
  const { C } = useTheme();
  const barColor = color || C.green;
  return (
    <div style={{ height: 8, backgroundColor: C.border, borderRadius: 4, overflow: 'hidden', marginTop: 8 }}>
      <div style={{ height: '100%', width: `${pct}%`, backgroundColor: barColor, borderRadius: 4, transition: 'width 0.4s ease' }} />
    </div>
  );
}

/* ─────────────────────────── INVESTMENT CARD ─────────────────────────── */

function InvestmentCard({ investment: inv, onComplete, onDelete }) {
  const { C, fmt, toN } = useTheme();
  const S = getStyles(C);
  const days   = getDaysLeft(inv.endDate);
  const prog   = calcProgress(inv.startDate, inv.endDate);
  const soon   = inv.status === 'active' && days >= 0 && days <= 7;
  const over   = inv.status === 'active' && days < 0;
  const ret    = inv.amount * (1 + inv.estimatedROI / 100);
  const profit = ret - inv.amount;

  const badgeType = inv.status === 'completed' ? 'completed' : soon ? 'warning' : over ? 'overdue' : 'active';
  const badgeText = inv.status === 'completed' ? 'Completed' : soon ? `${toN(days)}d left` : over ? 'Overdue' : 'Active';
  const barColor  = soon ? C.amber : over || inv.status === 'completed' ? C.muted : C.green;

  return (
    <div style={{ ...S.card, padding: '20px', marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', gap: '12px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '15px', fontWeight: '600', color: C.text, marginBottom: '6px' }}>{inv.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={S.badge(badgeType)}>{badgeText}</span>
            <span style={{ fontSize: '12px', color: C.muted }}>
              <Icon name="calendar" size={12} color={C.muted} style={{ verticalAlign: 'middle', marginRight: 3 }} />
              {fmtDate(inv.startDate)} → {fmtDate(inv.endDate)}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          {inv.status === 'active' && (
            <button onClick={() => onComplete(inv.id)} style={{ ...S.btn('secondary'), padding: '6px 12px', fontSize: '13px' }}>
              <Icon name="check" size={14} color={C.green} />
              Complete
            </button>
          )}
          <button onClick={() => onDelete(inv.id)} style={{ ...S.btn('danger'), padding: '6px 10px' }}>
            <Icon name="trash" size={14} color={C.red} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: inv.status === 'active' ? '14px' : 0 }}>
        <div>
          <div style={{ fontSize: '11px', color: C.muted, marginBottom: '3px' }}>INVESTED</div>
          <div style={{ fontSize: '15px', fontWeight: '700', color: C.text }}>{fmt(inv.amount)}</div>
        </div>
        <div>
          <div style={{ fontSize: '11px', color: C.muted, marginBottom: '3px' }}>EXPECTED RETURN</div>
          <div style={{ fontSize: '15px', fontWeight: '700', color: C.green }}>{fmt(ret)}</div>
        </div>
        <div>
          <div style={{ fontSize: '11px', color: C.muted, marginBottom: '3px' }}>ROI / PROFIT</div>
          <div style={{ fontSize: '15px', fontWeight: '700', color: C.green }}>{toN(inv.estimatedROI)}% / {fmt(profit)}</div>
        </div>
      </div>

      {inv.status === 'active' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: C.muted }}>
            <span>Time elapsed</span>
            <span>{toN(Math.round(prog))}%</span>
          </div>
          <ProgressBar pct={prog} color={barColor} />
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── ERROR BOX ─────────────────────────── */

function ErrorBox({ msg }) {
  const { C } = useTheme();
  if (!msg) return null;
  return (
    <div style={{ backgroundColor: C.redBg, border: `1px solid ${C.red}44`, borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px', color: C.redText }}>
      {msg}
    </div>
  );
}

/* ─────────────────────────── EMPTY STATE ─────────────────────────── */

function Empty({ icon, title, subtitle, action }) {
  const { C } = useTheme();
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
      <Icon name={icon} size={40} color={C.border} />
      <div style={{ marginTop: 12, fontSize: '15px', fontWeight: '500', color: C.muted }}>{title}</div>
      {subtitle && <div style={{ fontSize: '13px', color: C.muted, marginTop: 4 }}>{subtitle}</div>}
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}

/* ─────────────────────────── ADD INVESTMENT MODAL ─────────────────────────── */

function AddInvestmentModal({ onAdd, onClose }) {
  const { C } = useTheme();
  const S = getStyles(C);
  const [form, setForm] = useState({ name: '', amount: '', startDate: today(), endDate: '', estimatedROI: '', category: CATEGORIES[0] });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setErr('');
    if (!form.name.trim())                                                            return setErr('Investment name is required.');
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0)                      return setErr('Enter a valid amount.');
    if (!form.endDate)                                                                 return setErr('End date is required.');
    if (new Date(form.endDate) <= new Date(form.startDate))                           return setErr('End date must be after start date.');
    if (form.estimatedROI === '' || isNaN(form.estimatedROI) || +form.estimatedROI < 0) return setErr('Enter a valid ROI percentage.');

    onAdd({
      id: genId(), name: form.name.trim(), amount: +form.amount,
      startDate: form.startDate, endDate: form.endDate,
      estimatedROI: +form.estimatedROI, category: form.category,
      status: 'active', createdAt: new Date().toISOString(),
    });
    onClose();
  };

  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: C.text, marginBottom: 6 };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}
    >
      <div style={{ backgroundColor: C.surface, borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: C.text }}>New Investment</div>
          <button onClick={onClose} style={{ ...S.btn('ghost'), padding: 4 }}>
            <Icon name="x" size={20} color={C.muted} />
          </button>
        </div>

        <ErrorBox msg={err} />

        <form onSubmit={submit}>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Investment Name</label>
            <input style={S.input} type="text" placeholder="e.g. Government Bond, FD — Prime Bank" value={form.name} onChange={set('name')} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Amount (৳)</label>
            <input style={S.input} type="number" placeholder="0.00" min="0" step="0.01" value={form.amount} onChange={set('amount')} />
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              {[{ label: '50K', value: 50000 }, { label: '1L', value: 100000 }, { label: '5L', value: 500000 }].map(({ label, value }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, amount: String(value) }))}
                  style={{
                    padding: '5px 12px', border: `1px solid ${C.border}`, borderRadius: '6px',
                    fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
                    backgroundColor: form.amount === String(value) ? C.green : C.surface,
                    color: form.amount === String(value) ? '#fff' : C.slate,
                    transition: 'background 0.15s, color 0.15s',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Start Date</label>
              <input style={S.input} type="date" value={form.startDate} onChange={set('startDate')} />
            </div>
            <div>
              <label style={labelStyle}>End Date</label>
              <input style={S.input} type="date" value={form.endDate} onChange={set('endDate')} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Estimated ROI (%)</label>
              <input style={S.input} type="number" placeholder="e.g. 8.5" min="0" step="0.01" value={form.estimatedROI} onChange={set('estimatedROI')} />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <select style={{ ...S.input, cursor: 'pointer' }} value={form.category} onChange={set('category')}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
            <button type="button" onClick={onClose} style={S.btn('secondary')}>Cancel</button>
            <button type="submit" style={{ ...S.btn('primary'), padding: '12px 20px', fontSize: '15px', borderRadius: 10 }}>
              <Icon name="plus" size={16} color="#fff" />
              Add Investment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────── DASHBOARD TAB ─────────────────────────── */

function DashboardTab({ investments, onTabChange, onOpenAdd }) {
  const { C, fmt, toN } = useTheme();
  const S = getStyles(C);
  const active        = investments.filter((i) => i.status === 'active');
  const totalInvested = active.reduce((s, i) => s + i.amount, 0);
  const expected      = active.reduce((s, i) => s + i.amount * (1 + i.estimatedROI / 100), 0);
  const profit        = expected - totalInvested;

  return (
    <div>
      <NotificationBanner investments={investments} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Invested"   value={fmt(totalInvested)} sub={`${toN(active.length)} active position${active.length !== 1 ? 's' : ''}`} accent={C.blue}   icon="briefcase" />
        <StatCard label="Expected Returns" value={fmt(profit)}       sub={`${toN(totalInvested > 0 ? ((profit / totalInvested) * 100).toFixed(1) : '0.0')}% portfolio ROI`} accent={C.purple} icon="trending"  />
        <StatCard label="Active Positions" value={toN(active.length)} sub="currently running"                                                  accent={C.green}  icon="chart"     />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ fontSize: '13px', fontWeight: '700', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
          Active Investments
        </div>
        <button onClick={() => onTabChange('investments')} style={{ ...S.btn('ghost'), fontSize: '13px', color: C.green, padding: '4px 8px' }}>
          View all →
        </button>
      </div>

      <div style={S.card}>

        {active.length === 0 ? (
          <Empty
            icon="briefcase"
            title="No active investments"
            subtitle="Use the New Investment button above to add your first position"
          />
        ) : (
          active.slice(0, 4).map((inv, idx) => {
            const d    = getDaysLeft(inv.endDate);
            const prog = calcProgress(inv.startDate, inv.endDate);
            const soon = d >= 0 && d <= 7;
            const over = d < 0;
            const barColor = soon ? C.amber : over ? C.muted : C.green;
            const daysLabel = over
              ? `${toN(Math.abs(d))} day${Math.abs(d) !== 1 ? 's' : ''} overdue`
              : d === 0 ? 'ends today'
              : `${toN(d)} day${d !== 1 ? 's' : ''} left`;
            return (
              <div key={inv.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: C.text }}>{inv.name}</span>
                    {soon && <span style={{ ...S.badge('warning'), marginLeft: 8 }}>Ending soon</span>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: C.text }}>{fmt(inv.amount)}</div>
                    <div style={{ fontSize: '12px', color: C.green }}>+{toN(inv.estimatedROI)}% ROI</div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: C.muted, marginBottom: 4 }}>
                  <span>{fmtDate(inv.startDate)} → {fmtDate(inv.endDate)}</span>
                  <span style={{ color: soon ? C.amber : over ? C.red : C.muted, fontWeight: soon || over ? '600' : '400' }}>
                    {toN(Math.round(prog))}% · {daysLabel}
                  </span>
                </div>
                <div style={{ height: 10, backgroundColor: C.border, borderRadius: 5, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${prog}%`, backgroundColor: barColor, borderRadius: 5, transition: 'width 0.4s ease' }} />
                </div>
                {idx < Math.min(active.length, 4) - 1 && (
                  <div style={{ borderTop: `1px solid ${C.border}`, margin: '16px 0' }} />
                )}
              </div>
            );
          })
        )}

        {active.length > 4 && (
          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '13px', color: C.muted }}>
            +{toN(active.length - 4)} more —{' '}
            <button onClick={() => onTabChange('investments')} style={{ ...S.btn('ghost'), padding: 0, fontSize: '13px', color: C.green, display: 'inline' }}>
              view all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── ANALYTICS TAB ─────────────────────────── */

function AnalyticsTab({ investments }) {
  const hasCategories = investments.some((i) => i.status === 'active' && i.category);
  if (!hasCategories) {
    return (
      <Empty
        icon="chart"
        title="No category data yet"
        subtitle="Add investments with categories to see your portfolio breakdown here"
      />
    );
  }
  return <CategoryBreakdown investments={investments} />;
}

/* ─────────────────────────── INVESTMENTS TAB ─────────────────────────── */

function InvestmentsTab({ investments, onAdd, onComplete, onDelete }) {
  const { C, toN } = useTheme();
  const S = getStyles(C);
  const [filter, setFilter] = useState('active');
  const [showModal, setShowModal] = useState(false);

  const counts = {
    active:    investments.filter((i) => i.status === 'active').length,
    completed: investments.filter((i) => i.status === 'completed').length,
    all:       investments.length,
  };
  const filtered = investments.filter((i) => filter === 'all' || i.status === filter);

  return (
    <div>
      <NotificationBanner investments={investments} />

      <div style={S.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: '16px', fontWeight: '600', color: C.text }}>
            Positions <span style={{ fontSize: '14px', fontWeight: '400', color: C.muted }}>({toN(filtered.length)})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', gap: 4, backgroundColor: C.bg, borderRadius: 10, padding: 4 }}>
              {['active', 'completed', 'all'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '6px 14px', border: 'none', borderRadius: 8, cursor: 'pointer',
                    fontSize: '13px', fontWeight: '500', fontFamily: 'inherit',
                    backgroundColor: filter === f ? C.surface : 'transparent',
                    color: filter === f ? C.text : C.slate,
                    boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)} ({toN(counts[f])})
                </button>
              ))}
            </div>
            <button onClick={() => setShowModal(true)} style={S.btn('primary')}>
              <Icon name="plus" size={16} color="#fff" />
              New
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <Empty
            icon="briefcase"
            title={`No ${filter !== 'all' ? filter : ''} investments`}
            subtitle={filter === 'active' ? 'Add your first investment to get started' : undefined}
            action={
              filter === 'active' ? (
                <button onClick={() => setShowModal(true)} style={S.btn('primary')}>
                  <Icon name="plus" size={16} color="#fff" />
                  Add Investment
                </button>
              ) : null
            }
          />
        ) : (
          filtered.map((inv) => (
            <InvestmentCard key={inv.id} investment={inv} onComplete={onComplete} onDelete={onDelete} />
          ))
        )}
      </div>

      {showModal && <AddInvestmentModal onAdd={onAdd} onClose={() => setShowModal(false)} />}
    </div>
  );
}

/* ─────────────────────────── ALERT SETTINGS MODAL ─────────────────────────── */

function AlertSettingsModal({ investments, onClose }) {
  const { C } = useTheme();
  const S = getStyles(C);

  const [cfg,    setCfg]    = useState(loadAlertCfg);
  const [sent,   setSent]   = useState(loadAlertSent);
  const [status, setStatus] = useState({}); // key → 'sending' | 'sent' | 'error'

  const field = (k) => (e) => setCfg((p) => ({ ...p, [k]: e.target.value }));

  const save = () => {
    localStorage.setItem(ALERT_CFG_KEY, JSON.stringify(cfg));
    onClose();
  };

  const markSent = (key) => {
    const updated = { ...sent, [key]: new Date().toISOString() };
    setSent(updated);
    localStorage.setItem(ALERT_SENT_KEY, JSON.stringify(updated));
  };

  const sendOne = async (inv, days) => {
    const key = `${inv.id}_${days}`;
    setStatus((s) => ({ ...s, [key]: 'sending' }));
    try {
      await sendReminderEmail(cfg, inv, days);
      markSent(key);
      setStatus((s) => ({ ...s, [key]: 'sent' }));
    } catch {
      setStatus((s) => ({ ...s, [key]: 'error' }));
    }
  };

  const isReady = cfg.email && cfg.serviceId && cfg.templateId && cfg.publicKey;

  const labelStyle  = { display: 'block', fontSize: '13px', fontWeight: '500', color: C.text, marginBottom: 6 };
  const sectionHead = { fontSize: '11px', fontWeight: '700', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 12 };
  const divider     = { borderTop: `1px solid ${C.border}`, margin: '20px 0' };

  const rows = investments
    .filter((i) => i.status === 'active')
    .flatMap((inv) => {
      const dl = getDaysLeft(inv.endDate);
      return ALERT_DAYS
        .filter((days) => dl >= 0 && dl <= days)
        .map((days) => {
          const key = `${inv.id}_${days}`;
          return { inv, days, key, isSent: !!sent[key], dl };
        });
    });

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}
    >
      <div style={{ backgroundColor: C.surface, borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: C.text }}>Email Reminders</div>
            <div style={{ fontSize: '13px', color: C.muted, marginTop: 3 }}>Get notified 3, 5 & 7 days before an investment matures</div>
          </div>
          <button onClick={onClose} style={{ ...S.btn('ghost'), padding: 4, flexShrink: 0 }}>
            <Icon name="x" size={20} color={C.muted} />
          </button>
        </div>

        {/* Enable toggle row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', backgroundColor: C.bg, borderRadius: 10, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '600', color: C.text }}>Enable reminders</div>
            <div style={{ fontSize: '12px', color: C.muted, marginTop: 2 }}>Auto-send emails on app open when a reminder is due</div>
          </div>
          <button
            onClick={() => setCfg((p) => ({ ...p, enabled: !p.enabled }))}
            style={{ width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', backgroundColor: cfg.enabled ? C.green : C.border, position: 'relative', transition: 'background 0.2s', flexShrink: 0, marginLeft: 16 }}
          >
            <span style={{ position: 'absolute', top: 3, left: cfg.enabled ? 23 : 3, width: 18, height: 18, borderRadius: '50%', backgroundColor: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.25)', display: 'block' }} />
          </button>
        </div>

        {/* Recipient email */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Recipient Email</label>
          <input style={S.input} type="email" placeholder="you@example.com" value={cfg.email} onChange={field('email')} />
        </div>

        <div style={divider} />

        {/* EmailJS credentials */}
        <div style={sectionHead}>EmailJS Configuration</div>
        <div style={{ fontSize: '12px', color: C.muted, marginBottom: 14, lineHeight: 1.7 }}>
          This app uses <strong style={{ color: C.text }}>EmailJS</strong> to send emails directly from the browser — no server needed.
          Sign up for a free account at <strong style={{ color: C.text }}>emailjs.com</strong>, create an email service &amp; template, then paste the IDs below.
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={labelStyle}>Service ID</label>
            <input style={S.input} placeholder="service_xxxxxx" value={cfg.serviceId} onChange={field('serviceId')} />
          </div>
          <div>
            <label style={labelStyle}>Template ID</label>
            <input style={S.input} placeholder="template_xxxxxx" value={cfg.templateId} onChange={field('templateId')} />
          </div>
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Public Key</label>
          <input style={S.input} placeholder="Your EmailJS public key" value={cfg.publicKey} onChange={field('publicKey')} />
        </div>

        {/* Template variable hint */}
        <div style={{ backgroundColor: C.bg, borderRadius: 8, padding: '10px 14px', fontSize: '12px', color: C.muted, marginBottom: 4 }}>
          <div style={{ fontWeight: '600', color: C.text, marginBottom: 6 }}>Available template variables</div>
          <div style={{ fontFamily: 'monospace', lineHeight: 2, color: C.slate }}>
            {'{{to_email}}  {{investment_name}}  {{end_date}}'}<br />
            {'{{days_left}}  {{amount}}  {{expected_return}}  {{profit}}'}
          </div>
        </div>

        <div style={divider} />

        {/* Reminder schedule */}
        <div style={sectionHead}>Reminder Schedule</div>
        {rows.length === 0 ? (
          <div style={{ fontSize: '13px', color: C.muted, textAlign: 'center', padding: '20px 0' }}>
            No investments ending within the next 7 days
          </div>
        ) : (
          rows.map((r) => {
            const st = status[r.key];
            const alreadySent = r.isSent || st === 'sent';
            return (
              <div key={r.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderTop: `1px solid ${C.border}` }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: C.text }}>{r.inv.name}</div>
                  <div style={{ fontSize: '12px', color: C.muted, marginTop: 2 }}>
                    {r.days}-day reminder · {r.dl === 0 ? 'ends today' : `${r.dl} day${r.dl !== 1 ? 's' : ''} left`}
                  </div>
                </div>
                {alreadySent ? (
                  <span style={{ fontSize: '12px', fontWeight: '600', color: C.green }}>✓ Sent</span>
                ) : st === 'error' ? (
                  <span style={{ fontSize: '12px', color: C.red }}>Failed — check config</span>
                ) : (
                  <button
                    onClick={() => sendOne(r.inv, r.days)}
                    disabled={!isReady || st === 'sending'}
                    style={{ ...S.btn('secondary'), padding: '5px 12px', fontSize: '12px', opacity: !isReady || st === 'sending' ? 0.5 : 1, cursor: !isReady ? 'not-allowed' : 'pointer' }}
                  >
                    {st === 'sending' ? 'Sending…' : 'Send Now'}
                  </button>
                )}
              </div>
            );
          })
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
          <button onClick={save} style={{ ...S.btn('primary'), padding: '10px 22px' }}>Save Settings</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── EDIT PROFILE MODAL ─────────────────────────── */

function EditProfileModal({ profile, onSave, onClose }) {
  const { C } = useTheme();
  const S = getStyles(C);
  const [form, setForm] = useState({ ...profile });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const initials = getInitials(form.name);

  const save = () => {
    const saved = { ...form };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(saved));
    onSave(saved);
    onClose();
  };

  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: C.text, marginBottom: 6 };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}
    >
      <div style={{ backgroundColor: C.surface, borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: C.text }}>Edit Profile</div>
          <button onClick={onClose} style={{ ...S.btn('ghost'), padding: 4 }}>
            <Icon name="x" size={20} color={C.muted} />
          </button>
        </div>

        {/* Avatar preview + colour picker */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <div style={{
            width: 76, height: 76, borderRadius: '50%', backgroundColor: form.avatarColor,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', fontWeight: '700', color: '#fff', marginBottom: 16,
            boxShadow: `0 0 0 4px ${form.avatarColor}33`,
          }}>
            {initials ?? <Icon name="user" size={30} color="#fff" />}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {AVATAR_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setForm((p) => ({ ...p, avatarColor: color }))}
                style={{
                  width: 22, height: 22, borderRadius: '50%', border: 'none', cursor: 'pointer',
                  backgroundColor: color,
                  outline: form.avatarColor === color ? `3px solid ${color}` : '3px solid transparent',
                  outlineOffset: 2,
                  transform: form.avatarColor === color ? 'scale(1.25)' : 'scale(1)',
                  transition: 'transform 0.12s, outline 0.12s',
                }}
              />
            ))}
          </div>
        </div>

        {/* Fields */}
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Full Name</label>
          <input style={S.input} type="text" placeholder="Your name" value={form.name} onChange={set('name')} autoFocus />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Email</label>
          <input style={S.input} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Title / Role</label>
          <input style={S.input} type="text" placeholder="e.g. Individual Investor" value={form.title} onChange={set('title')} />
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={S.btn('secondary')}>Cancel</button>
          <button onClick={save} style={S.btn('primary')}>Save Profile</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── APP ROOT ─────────────────────────── */

const STORE_KEY = 'it_investments';

const load = () => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch { return []; }
};

const TABS = [
  { id: 'dashboard',   label: 'Dashboard',   icon: 'home' },
  { id: 'investments', label: 'Investments',  icon: 'briefcase' },
  { id: 'analytics',   label: 'Analytics',    icon: 'chart' },
];

/* ─────────────────────────── FILE SYNC (File System Access API) ─────────────────────────── */

const FS_SUPPORTED = typeof window !== 'undefined' && 'showSaveFilePicker' in window;
const FS_DB = 'it_fs_db';
const FS_ST = 'fh';

const fsOpenDB = () => new Promise((res, rej) => {
  const r = indexedDB.open(FS_DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(FS_ST);
  r.onsuccess = () => res(r.result);
  r.onerror   = () => rej(r.error);
});

const fsGetHandle = async () => {
  try {
    const db = await fsOpenDB();
    return await new Promise((res) => {
      const req = db.transaction(FS_ST).objectStore(FS_ST).get('main');
      req.onsuccess = () => res(req.result ?? null);
      req.onerror   = () => res(null);
    });
  } catch { return null; }
};

const fsPermission = async (handle) => {
  try {
    const opts = { mode: 'readwrite' };
    if (await handle.queryPermission(opts)   === 'granted') return true;
    if (await handle.requestPermission(opts) === 'granted') return true;
    return false;
  } catch { return false; }
};

const fsWrite = async (handle, investments) => {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify({ version: 1, savedAt: new Date().toISOString(), investments }, null, 2));
  await writable.close();
};

function App() {
  const [investments,  setInvestments] = useState(load);
  const [activeTab,    setActiveTab]   = useState('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAlerts,   setShowAlerts]  = useState(false);
  const [showProfile,  setShowProfile] = useState(false);
  const [profile,      setProfile]     = useState(loadProfile);
  const alertsFiredRef  = useRef(new Set());
  const fileHandleRef   = useRef(null);
  const saveTimerRef    = useRef(null);
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('it_dark') === 'true'; }
    catch { return false; }
  });
  const [bangla, setBangla] = useState(() => {
    try { return localStorage.getItem('it_bangla') === 'true'; }
    catch { return false; }
  });

  const C = dark ? darkC : lightC;
  const S = getStyles(C);

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(investments));
  }, [investments]);

  useEffect(() => {
    const cfg = loadAlertCfg();
    if (!cfg.enabled || !cfg.email || !cfg.serviceId || !cfg.templateId || !cfg.publicKey) return;
    const sent = loadAlertSent();
    investments
      .filter((i) => i.status === 'active')
      .forEach((inv) => {
        const dl = getDaysLeft(inv.endDate);
        ALERT_DAYS.forEach((days) => {
          const key = `${inv.id}_${days}`;
          if (dl >= 0 && dl <= days && !sent[key] && !alertsFiredRef.current.has(key)) {
            alertsFiredRef.current.add(key);
            sendReminderEmail(cfg, inv, days)
              .then(() => {
                const fresh = { ...loadAlertSent(), [key]: new Date().toISOString() };
                localStorage.setItem(ALERT_SENT_KEY, JSON.stringify(fresh));
              })
              .catch(() => alertsFiredRef.current.delete(key));
          }
        });
      });
  }, [investments]);

  useEffect(() => {
    localStorage.setItem('it_dark', dark);
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('it_bangla', bangla);
  }, [bangla]);

  // Restore file handle from IndexedDB on mount and load data from file
  useEffect(() => {
    if (!FS_SUPPORTED) return;
    (async () => {
      const handle = await fsGetHandle();
      if (!handle) return;
      const ok = await fsPermission(handle);
      if (!ok) return;
      try {
        const file   = await handle.getFile();
        const parsed = JSON.parse(await file.text());
        const data   = Array.isArray(parsed) ? parsed : parsed.investments;
        if (Array.isArray(data)) setInvestments(data);
      } catch {}
      fileHandleRef.current = handle;
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-save to file whenever investments change
  useEffect(() => {
    if (!fileHandleRef.current) return;
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try { await fsWrite(fileHandleRef.current, investments); } catch {}
    }, 800);
  }, [investments]);

  const endingSoon = investments.filter((i) => {
    if (i.status !== 'active') return false;
    const d = getDaysLeft(i.endDate);
    return d >= 0 && d <= 7;
  }).length;

  const exportPDF = () => {
    const active    = investments.filter((i) => i.status === 'active');
    const completed = investments.filter((i) => i.status === 'completed');
    const totalInv  = active.reduce((s, i) => s + i.amount, 0);
    const totalRet  = active.reduce((s, i) => s + i.amount * (1 + i.estimatedROI / 100), 0);

    const rows = (list) => list.map((inv) => `
      <tr>
        <td>${inv.name}</td>
        <td>${inv.category || '—'}</td>
        <td class="r">${fmtEN(inv.amount)}</td>
        <td class="r">${inv.estimatedROI}%</td>
        <td class="r">${fmtEN(inv.amount * (1 + inv.estimatedROI / 100))}</td>
        <td>${fmtDate(inv.startDate)}</td>
        <td>${fmtDate(inv.endDate)}</td>
        <td><span class="badge ${inv.status}">${inv.status}</span></td>
      </tr>`).join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<title>InvestTrack Report</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;padding:40px;font-size:13px}
  h1{font-size:22px;font-weight:700;color:#059669;margin-bottom:4px}
  .meta{color:#64748b;font-size:12px;margin-bottom:28px}
  .stats{display:flex;gap:16px;margin-bottom:28px}
  .stat{flex:1;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px}
  .stat-label{font-size:10px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
  .stat-value{font-size:18px;font-weight:700;color:#1e293b}
  h2{font-size:13px;font-weight:700;color:#1e293b;margin:24px 0 10px;text-transform:uppercase;letter-spacing:.5px}
  table{width:100%;border-collapse:collapse}
  th{background:#f1f5f9;padding:8px 10px;text-align:left;font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.4px}
  th.r,td.r{text-align:right}
  td{padding:9px 10px;border-bottom:1px solid #f1f5f9;font-size:12px}
  td:first-child{font-weight:500}
  .badge{display:inline-block;padding:2px 8px;border-radius:100px;font-size:11px;font-weight:600}
  .active{background:#d1fae5;color:#065f46}
  .completed{background:#e2e8f0;color:#475569}
  .footer{margin-top:32px;font-size:11px;color:#94a3b8;text-align:center}
  @media print{body{padding:20px}}
</style></head><body>
  <h1>InvestTrack — Portfolio Report</h1>
  <div class="meta">Generated on ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
  <div class="stats">
    <div class="stat"><div class="stat-label">Total Invested</div><div class="stat-value">${fmtEN(totalInv)}</div></div>
    <div class="stat"><div class="stat-label">Expected Profit</div><div class="stat-value">${fmtEN(totalRet - totalInv)}</div></div>
    <div class="stat"><div class="stat-label">Active Positions</div><div class="stat-value">${active.length}</div></div>
    <div class="stat"><div class="stat-label">Completed</div><div class="stat-value">${completed.length}</div></div>
  </div>
  ${active.length > 0 ? `<h2>Active Investments (${active.length})</h2>
  <table><thead><tr><th>Name</th><th>Category</th><th class="r">Invested</th><th class="r">ROI</th><th class="r">Expected Return</th><th>Start</th><th>End</th><th>Status</th></tr></thead>
  <tbody>${rows(active)}</tbody></table>` : ''}
  ${completed.length > 0 ? `<h2>Completed Investments (${completed.length})</h2>
  <table><thead><tr><th>Name</th><th>Category</th><th class="r">Invested</th><th class="r">ROI</th><th class="r">Return</th><th>Start</th><th>End</th><th>Status</th></tr></thead>
  <tbody>${rows(completed)}</tbody></table>` : ''}
  <div class="footer">InvestTrack Portfolio Manager · ${new Date().getFullYear()}</div>
</body></html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  };

  const addInvestment = (inv) => setInvestments((p) => [inv, ...p]);
  const completeInv   = (id)  => setInvestments((p) => p.map((i) => i.id === id ? { ...i, status: 'completed' } : i));
  const deleteInv     = (id)  => { if (window.confirm('Delete this investment?')) setInvestments((p) => p.filter((i) => i.id !== id)); };

  return (
    <ThemeContext.Provider value={{ C, dark, bangla, fmt: (n) => fmtWith(n, bangla), toN: (s) => bangla ? toBD(String(s)) : String(s) }}>
      <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", minHeight: '100vh', backgroundColor: C.bg, color: C.text, display: 'flex' }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 240, flexShrink: 0, backgroundColor: C.surface,
          borderRight: `1px solid ${C.border}`,
          display: 'flex', flexDirection: 'column',
          position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50,
        }}>
          {/* Logo */}
          <div style={{ padding: '24px 20px', borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <LogoMark size={36} />
              <div>
                <div style={{ fontSize: '16px', fontWeight: '800', color: C.text, letterSpacing: '-0.4px', lineHeight: 1.15 }}>
                  Invest<span style={{ color: C.green }}>Track</span>
                </div>
                <div style={{ fontSize: '9.5px', fontWeight: '600', color: C.muted, letterSpacing: '1.2px', textTransform: 'uppercase', marginTop: '2px' }}>
                  Portfolio Manager
                </div>
              </div>
            </div>
          </div>

          {/* Nav items */}
          <nav style={{ padding: '16px 10px', flex: 1 }}>
            <div style={{ fontSize: '11px', fontWeight: '600', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.8px', padding: '4px 10px', marginBottom: 6 }}>
              Menu
            </div>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontFamily: 'inherit', fontSize: '14px', fontWeight: isActive ? '600' : '500',
                    backgroundColor: isActive ? C.greenBg : 'transparent',
                    color: isActive ? C.green : C.slate,
                    marginBottom: 2, textAlign: 'left', transition: 'background 0.15s, color 0.15s',
                  }}
                >
                  <Icon name={tab.icon} size={18} color={isActive ? C.green : C.muted} />
                  {tab.label}
                  {tab.id === 'investments' && endingSoon > 0 && (
                    <span style={{
                      marginLeft: 'auto', width: 18, height: 18,
                      backgroundColor: C.amber, borderRadius: '50%',
                      fontSize: '10px', fontWeight: '700', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {endingSoon}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Ending-soon pill */}
          {endingSoon > 0 && (
            <div style={{ margin: '0 12px 8px', padding: '12px 14px', backgroundColor: C.amberBg, borderRadius: 10, border: `1px solid ${C.amber}44` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="bell" size={15} color={C.amber} />
                <span style={{ fontSize: '13px', fontWeight: '600', color: C.amberText }}>
                  {endingSoon} ending soon
                </span>
              </div>
            </div>
          )}

          {/* Profile */}
          <div style={{ borderTop: `1px solid ${C.border}`, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
              backgroundColor: profile.avatarColor || AVATAR_COLORS[0],
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: '700', color: '#fff',
            }}>
              {getInitials(profile.name) ?? <Icon name="user" size={16} color="#fff" />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.name || 'Your Name'}
              </div>
              <div style={{ fontSize: '11px', color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.title || profile.email || 'Set up your profile'}
              </div>
            </div>
            <button
              onClick={() => setShowProfile(true)}
              title="Edit profile"
              style={{ ...S.btn('ghost'), padding: 5, flexShrink: 0 }}
            >
              <Icon name="edit" size={14} color={C.muted} />
            </button>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main style={{ marginLeft: 240, flex: 1, padding: 28, minHeight: '100vh' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h1 style={{ fontSize: '22px', fontWeight: '700', color: C.text, margin: 0 }}>
              {activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'investments' ? 'Investments' : 'Analytics'}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Export */}
              <button
                onClick={exportPDF}
                title="Download portfolio as PDF"
                style={{ ...S.btn('ghost'), padding: '8px', borderRadius: '8px', backgroundColor: C.surface, border: `1px solid ${C.border}` }}
              >
                <Icon name="download" size={18} color={C.slate} />
              </button>
              {/* Alert reminders */}
              {(() => {
                const hasDue = investments.some((i) => {
                  if (i.status !== 'active') return false;
                  const dl = getDaysLeft(i.endDate);
                  const sent = loadAlertSent();
                  return ALERT_DAYS.some((d) => dl >= 0 && dl <= d && !sent[`${i.id}_${d}`]);
                });
                return (
                  <button
                    onClick={() => setShowAlerts(true)}
                    title="Email reminders"
                    style={{ ...S.btn('ghost'), padding: '8px', borderRadius: '8px', backgroundColor: C.surface, border: `1px solid ${C.border}`, position: 'relative' }}
                  >
                    <Icon name="bell" size={18} color={C.slate} />
                    {hasDue && (
                      <span style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', backgroundColor: C.amber, border: `2px solid ${C.surface}`, display: 'block' }} />
                    )}
                  </button>
                );
              })()}
              {/* Bangla numeral toggle */}
              <button
                onClick={() => setBangla((b) => !b)}
                title={bangla ? 'Switch to English numerals' : 'বাংলা সংখ্যায় দেখুন'}
                style={{
                  ...S.btn('ghost'),
                  padding: '6px 10px',
                  borderRadius: '8px',
                  backgroundColor: bangla ? C.greenBg : C.surface,
                  border: `1px solid ${bangla ? C.green : C.border}`,
                  color: bangla ? C.green : C.slate,
                  fontSize: '15px',
                  fontWeight: '700',
                  lineHeight: 1,
                }}
              >
                অ
              </button>
              {/* Dark mode toggle */}
              <button
                onClick={() => setDark((d) => !d)}
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                style={{
                  ...S.btn('ghost'),
                  padding: '8px',
                  borderRadius: '8px',
                  backgroundColor: C.surface,
                  border: `1px solid ${C.border}`,
                  color: C.slate,
                }}
              >
                <Icon name={dark ? 'sun' : 'moon'} size={18} color={C.slate} />
              </button>
              {activeTab === 'dashboard' && (
                <button onClick={() => setShowAddModal(true)} style={{ ...S.btn('primary'), padding: '10px 18px', borderRadius: 9 }}>
                  <Icon name="plus" size={16} color="#fff" />
                  New Investment
                </button>
              )}
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <DashboardTab investments={investments} onTabChange={setActiveTab} onOpenAdd={() => setShowAddModal(true)} />
          )}

          {showAddModal  && <AddInvestmentModal onAdd={addInvestment} onClose={() => setShowAddModal(false)} />}
          {showAlerts    && <AlertSettingsModal investments={investments} onClose={() => setShowAlerts(false)} />}
          {showProfile   && <EditProfileModal profile={profile} onSave={setProfile} onClose={() => setShowProfile(false)} />}
          {activeTab === 'investments' && (
            <InvestmentsTab
              investments={investments}
              onAdd={addInvestment}
              onComplete={completeInv}
              onDelete={deleteInv}
            />
          )}
          {activeTab === 'analytics' && <AnalyticsTab investments={investments} />}
        </main>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;
