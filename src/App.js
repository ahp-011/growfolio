import React, { useState, useEffect, useContext, createContext, useRef } from 'react';
import emailjs from '@emailjs/browser';
import {
  LayoutDashboard, Briefcase, PieChart, Settings as SettingsIcon, Plus, Trash2, Check, Bell,
  TrendingUp, Activity, CalendarDays, Sun, Moon, User, Pencil, Download, Search, ArrowRight,
  Wallet, Mail, Clock,
} from 'lucide-react';

import { Button } from './components/ui/button-clean';
import { Badge } from './components/ui/badge-clean';
import { Card, CardContent, CardHeader, CardFooter } from './components/ui/card-clean';
import { SegmentedControl } from './components/ui/segmented-control-clean';
import { EmptyState } from './components/ui/empty-state-clean';
import { Dialog, AlertDialog } from './components/ui/dialog-clean';
import { TextField } from './components/ui/text-field-clean';
import { Select } from './components/ui/select-clean';
import { Switch } from './components/ui/switch-clean';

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

const ICONS = {
  home: LayoutDashboard, briefcase: Briefcase, chart: PieChart, settings: SettingsIcon,
  plus: Plus, trash: Trash2, check: Check, bell: Bell, trending: TrendingUp, activity: Activity,
  calendar: CalendarDays, sun: Sun, moon: Moon, user: User, edit: Pencil, download: Download,
  search: Search, arrow: ArrowRight, wallet: Wallet, mail: Mail, clock: Clock,
};

function Icon({ name, size = 16, color = 'currentColor', style }) {
  const Cmp = ICONS[name];
  if (!Cmp) return null;
  return <Cmp size={size} color={color} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0, ...style }} />;
}

/* ─────────────────────────── LOGO MARK ─────────────────────────── */

function LogoMark({ width = '100%', dark: isDark = false }) {
  return (
    <img
      src={`${process.env.PUBLIC_URL}/growfolio-logo.svg`}
      alt="Growfolio"
      style={{
        width, height: 'auto', display: 'block',
        filter: isDark ? 'invert(1) hue-rotate(180deg) brightness(1.4)' : 'none',
      }}
    />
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
/* Neutral greys that match the affectUI clean style; green is the one brand accent. */

const lightC = {
  brand:  '#059669', brandSoft: '#ecfdf5', brandText: '#047857',
  green:  '#059669',
  amber:  '#d97706', red: '#dc2626',
  slate:  '#52525b', border: '#e7e7ea', bg: '#fafafa', hover: '#f4f4f5',
  surface:'#ffffff', text: '#18181b', muted: '#71717a',
  track:  '#ececef', sidebar: '#ffffff',
};

const darkC = {
  brand:  '#10b981', brandSoft: 'rgba(16,185,129,0.12)', brandText: '#34d399',
  green:  '#34d399',
  amber:  '#fbbf24', red: '#f87171',
  slate:  '#a1a1aa', border: '#2a2a2e', bg: '#111113', hover: '#1f1f23',
  surface:'#1b1b1e', text: '#f4f4f5', muted: '#8b8b93',
  track:  '#2a2a2e', sidebar: '#141416',
};

const ThemeContext = createContext(null);
const useTheme = () => useContext(ThemeContext);

/* ─────────────────────────── SMALL PIECES ─────────────────────────── */

function SectionHeading({ title, description, action }) {
  const { C } = useTheme();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 12 }}>
      <div>
        <h2 style={{ fontSize: '15px', fontWeight: 700, color: C.text, margin: 0, letterSpacing: '-0.1px' }}>{title}</h2>
        {description && <div style={{ fontSize: '13px', color: C.muted, marginTop: 2 }}>{description}</div>}
      </div>
      {action}
    </div>
  );
}

function ProgressBar({ pct, color, height = 6, label }) {
  const { C } = useTheme();
  return (
    <div
      role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}
      style={{ height, backgroundColor: C.track, borderRadius: height, overflow: 'hidden' }}
    >
      <div className="gf-bar" style={{ height: '100%', width: `${pct}%`, backgroundColor: color || C.brand, borderRadius: height, transition: 'width 0.5s ease' }} />
    </div>
  );
}

/* Label above a value – used in metric rows */
function Metric({ label, value, accent }) {
  const { C } = useTheme();
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: '12px', color: C.muted, marginBottom: 2 }}>{label}</div>
      <div className="gf-num" style={{ fontSize: '14px', fontWeight: 600, color: accent || C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</div>
    </div>
  );
}

/* One status per investment, with one badge tone each */
const statusOf = (inv) => {
  if (inv.status === 'completed') return 'completed';
  const d = getDaysLeft(inv.endDate);
  if (d < 0) return 'overdue';
  if (d <= 7) return 'soon';
  return 'active';
};

function StatusBadge({ inv }) {
  const { toN } = useTheme();
  const s = statusOf(inv);
  const d = getDaysLeft(inv.endDate);
  if (s === 'completed') return <Badge tone="neutral">Completed</Badge>;
  if (s === 'overdue')   return <Badge tone="danger" dot>Overdue</Badge>;
  if (s === 'soon')      return <Badge tone="warning" dot>{d === 0 ? 'Ends today' : `${toN(d)}d left`}</Badge>;
  return <Badge tone="success" dot>Active</Badge>;
}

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

  const SIZE = 180, cx = 90, cy = 90, outerR = 80, innerR = 58;
  let cum = 0;
  const slices = data.map((d) => {
    const sweep = total > 0 ? (d.value / total) * 359.99 : 0;
    const s = { ...d, start: cum, end: cum + sweep };
    cum += sweep;
    return s;
  });

  return (
    <Card>
      <CardHeader
        title="Category breakdown"
        description="Share of active capital per category"
        icon={<Icon name="chart" />}
        action={<Badge>{toN(data.length)} categories</Badge>}
      />
      <CardContent>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap', paddingTop: 8 }}>
          <div style={{ flexShrink: 0, position: 'relative', width: SIZE, height: SIZE }}>
            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Category split of active investments">
              {slices.map((s, i) => (
                <path key={i} d={slicePath(cx, cy, outerR, innerR, s.start, s.end)} fill={s.color} stroke={C.surface} strokeWidth="2" />
              ))}
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: '11px', color: C.muted }}>Total</div>
              <div className="gf-num" style={{ fontSize: '16px', fontWeight: 700, color: C.text }}>{fmt(total)}</div>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 240, display: 'grid', gap: 14 }}>
            {data.map((d) => {
              const pct = total > 0 ? (d.value / total) * 100 : 0;
              return (
                <div key={d.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: d.color, flexShrink: 0 }} />
                      <span style={{ fontSize: '13px', fontWeight: 500, color: C.text }}>{d.label}</span>
                    </div>
                    <div className="gf-num" style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: C.text }}>{fmt(d.value)}</span>
                      <span style={{ fontSize: '12px', color: C.muted, marginLeft: 8, display: 'inline-block', minWidth: 44, textAlign: 'right' }}>{toN(pct.toFixed(1))}%</span>
                    </div>
                  </div>
                  <ProgressBar pct={pct} color={d.color} height={4} label={`${d.label} share`} />
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ─────────────────────────── STAT CARD ─────────────────────────── */

function StatCard({ label, value, sub, icon, badge }) {
  const { C } = useTheme();
  return (
    <Card>
      <CardHeader title={label} icon={<Icon name={icon} />} action={badge} />
      <CardContent>
        <div className="gf-num" style={{ fontSize: '26px', fontWeight: 700, color: C.text, lineHeight: 1.15, letterSpacing: '-0.5px', marginTop: 6 }}>{value}</div>
        {sub && <div style={{ fontSize: '12px', color: C.muted, marginTop: 6 }}>{sub}</div>}
      </CardContent>
    </Card>
  );
}

/* ─────────────────────────── PORTFOLIO CHART ─────────────────────────── */

function PortfolioChart({ investments }) {
  const { C } = useTheme();
  const all = investments.filter((i) => i.status === 'active' || i.status === 'completed');
  if (all.length < 2) return null;

  const sorted = [...all].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const W = 600, H = 250, PAD = 8;

  let cum = 0;
  const pts = sorted.map((inv) => { cum += inv.amount * (1 + inv.estimatedROI / 100); return cum; });

  const maxY = pts[pts.length - 1];
  const sx = (i) => (i / (pts.length - 1)) * (W - PAD * 2) + PAD;
  const sy = (y) => H - PAD - (y / (maxY || 1)) * (H - PAD * 2);

  const pathD = pts.map((y, i) => {
    const x = sx(i), vy = sy(y);
    if (i === 0) return `M${x},${vy}`;
    const px = sx(i - 1), py = sy(pts[i - 1]);
    const cpx = (px + x) / 2;
    return `C${cpx},${py} ${cpx},${vy} ${x},${vy}`;
  }).join(' ');

  const areaD = `${pathD} L${sx(pts.length - 1)},${H} L${sx(0)},${H} Z`;

  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Expected cumulative returns over time" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="ogGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.brand} stopOpacity="0.16" />
          <stop offset="100%" stopColor={C.brand} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke={C.border} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
      ))}
      <path d={areaD} fill="url(#ogGrad)" />
      <path d={pathD} fill="none" stroke={C.brand} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ─────────────────────────── ENDING-SOON NOTICE ─────────────────────────── */

function NotificationBanner({ investments }) {
  const { C, toN, fmt } = useTheme();
  const ending = investments.filter((inv) => {
    if (inv.status !== 'active') return false;
    const d = getDaysLeft(inv.endDate);
    return d >= 0 && d <= 7;
  });
  if (ending.length === 0) return null;
  return (
    <div style={{ marginBottom: 20 }}>
      <Card role="status">
        <CardHeader
          icon={<Icon name="bell" color={C.amber} />}
          title={`${toN(ending.length)} investment${ending.length > 1 ? 's' : ''} ending within 7 days`}
          description="Plan what to do with the returns before they mature."
          action={<Badge tone="warning" dot>Ending soon</Badge>}
        />
        <CardContent>
          <div style={{ display: 'grid', gap: 6, marginTop: 4 }}>
            {ending.map((inv) => {
              const d = getDaysLeft(inv.endDate);
              return (
                <div key={inv.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '13px' }}>
                  <span style={{ color: C.text, fontWeight: 500 }}>{inv.name}</span>
                  <span className="gf-num" style={{ color: C.muted }}>
                    {fmt(inv.amount)} · {d === 0 ? 'ends today' : `${toN(d)} day${d > 1 ? 's' : ''} left`}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ─────────────────────────── INVESTMENT CARD ─────────────────────────── */

function InvestmentCard({ investment: inv, onComplete, onDelete }) {
  const { C, fmt, toN } = useTheme();
  const days   = getDaysLeft(inv.endDate);
  const prog   = calcProgress(inv.startDate, inv.endDate);
  const s      = statusOf(inv);
  const ret    = inv.amount * (1 + inv.estimatedROI / 100);
  const profit = ret - inv.amount;
  const barColor = s === 'soon' ? C.amber : s === 'overdue' ? C.red : C.brand;

  return (
    <Card as="li">
      <CardHeader
        title={inv.name}
        description={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {inv.category && <>{inv.category}<span aria-hidden="true">·</span></>}
            {fmtDate(inv.startDate)} → {fmtDate(inv.endDate)}
          </span>
        }
        action={<StatusBadge inv={inv} />}
      />
      <CardContent>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16, marginTop: 8 }}>
          <Metric label="Invested" value={fmt(inv.amount)} />
          <Metric label="Expected return" value={fmt(ret)} />
          <Metric label="Profit" value={`+${fmt(profit)}`} accent={C.green} />
          <Metric label="ROI" value={`${toN(inv.estimatedROI)}%`} />
        </div>
        {inv.status === 'active' && (
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: C.muted, marginBottom: 6 }}>
              <span>Time elapsed</span>
              <span className="gf-num">
                {toN(Math.round(prog))}% · {days < 0 ? `${toN(Math.abs(days))}d overdue` : days === 0 ? 'ends today' : `${toN(days)}d left`}
              </span>
            </div>
            <ProgressBar pct={prog} color={barColor} label={`${inv.name} time elapsed`} />
          </div>
        )}
      </CardContent>
      <CardFooter>
        <span>Added {inv.createdAt ? fmtDate(inv.createdAt) : '—'}</span>
        <span style={{ marginInlineStart: 'auto', display: 'inline-flex', gap: 6 }}>
          {inv.status === 'active' && (
            <Button variant="secondary" size="sm" icon={<Icon name="check" size={14} />} onClick={() => onComplete(inv.id)}>
              Mark complete
            </Button>
          )}
          <Button variant="ghost" size="sm" icon={<Icon name="trash" size={14} />} aria-label={`Delete ${inv.name}`} onClick={() => onDelete(inv)} />
        </span>
      </CardFooter>
    </Card>
  );
}

/* ─────────────────────────── ADD INVESTMENT DIALOG ─────────────────────────── */

const QUICK_AMOUNTS = [{ label: '50K', value: 50000 }, { label: '1L', value: 100000 }, { label: '5L', value: 500000 }];

function AddInvestmentModal({ onAdd, onClose }) {
  const { C } = useTheme();
  const [form, setForm] = useState({ name: '', amount: '', startDate: today(), endDate: '', estimatedROI: '', category: CATEGORIES[0] });
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => {
    const v = e.target.value;
    setForm((p) => ({ ...p, [k]: v }));
    if (errs[k]) setErrs((p) => ({ ...p, [k]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim())                                                              next.name = 'Give the investment a name.';
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0)                        next.amount = 'Enter an amount above zero.';
    if (!form.endDate)                                                                   next.endDate = 'Pick the maturity date.';
    else if (new Date(form.endDate) <= new Date(form.startDate))                        next.endDate = 'Must be after the start date.';
    if (form.estimatedROI === '' || isNaN(form.estimatedROI) || +form.estimatedROI < 0) next.estimatedROI = 'Enter a ROI of 0% or more.';
    setErrs(next);
    if (Object.keys(next).length) return;

    onAdd({
      id: genId(), name: form.name.trim(), amount: +form.amount,
      startDate: form.startDate, endDate: form.endDate,
      estimatedROI: +form.estimatedROI, category: form.category,
      status: 'active', createdAt: new Date().toISOString(),
    });
    onClose();
  };

  const amt = +form.amount || 0;
  const roi = +form.estimatedROI || 0;

  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="New investment"
      description="Track a position and get reminded before it matures."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="add-investment-form" icon={<Icon name="plus" size={15} />}>Add investment</Button>
        </>
      }
    >
      <form id="add-investment-form" onSubmit={submit} noValidate style={{ display: 'grid', gap: 16 }}>
        <TextField label="Investment name" placeholder="e.g. Government Bond, FD — Prime Bank" value={form.name} onChange={set('name')} error={errs.name} data-autofocus />

        <div>
          <TextField label="Amount" type="number" prefix="৳" placeholder="0" min="0" step="0.01" value={form.amount} onChange={set('amount')} error={errs.amount} />
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }} role="group" aria-label="Quick amounts">
            {QUICK_AMOUNTS.map(({ label, value }) => (
              <Button
                key={value} type="button" size="sm"
                variant={form.amount === String(value) ? 'primary' : 'secondary'}
                aria-pressed={form.amount === String(value)}
                onClick={() => { setForm((p) => ({ ...p, amount: String(value) })); setErrs((p) => ({ ...p, amount: undefined })); }}
              >
                ৳{label}
              </Button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <TextField label="Start date" type="date" value={form.startDate} onChange={set('startDate')} />
          <TextField label="Maturity date" type="date" value={form.endDate} onChange={set('endDate')} error={errs.endDate} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <TextField label="Estimated ROI" type="number" suffix="%" placeholder="8.5" min="0" step="0.01" value={form.estimatedROI} onChange={set('estimatedROI')} error={errs.estimatedROI} />
          <Select
            label="Category"
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            value={form.category}
            onChange={(v) => setForm((p) => ({ ...p, category: v }))}
          />
        </div>

        {amt > 0 && roi > 0 && (
          <div className="gf-num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '10px 12px', borderRadius: 8, backgroundColor: C.brandSoft, color: C.brandText }}>
            <span>Expected at maturity</span>
            <strong>{fmtEN(amt * (1 + roi / 100))} <span style={{ fontWeight: 500 }}>(+{fmtEN(amt * roi / 100)})</span></strong>
          </div>
        )}
      </form>
    </Dialog>
  );
}

/* ─────────────────────────── DASHBOARD TAB ─────────────────────────── */

function DashboardTab({ investments, onTabChange, onOpenAdd }) {
  const { C, fmt, toN } = useTheme();
  const active        = investments.filter((i) => i.status === 'active');
  const completed     = investments.filter((i) => i.status === 'completed');
  const totalInvested = active.reduce((s, i) => s + i.amount, 0);
  const expected      = active.reduce((s, i) => s + i.amount * (1 + i.estimatedROI / 100), 0);
  const profit        = expected - totalInvested;
  const roiPct        = totalInvested > 0 ? ((profit / totalInvested) * 100).toFixed(1) : '0.0';
  const endingSoon    = active.filter((i) => { const d = getDaysLeft(i.endDate); return d >= 0 && d <= 7; }).length;

  const viewAll = (
    <Button variant="ghost" size="sm" iconRight={<Icon name="arrow" size={14} />} onClick={() => onTabChange('investments')}>View all</Button>
  );

  if (investments.length === 0) {
    return (
      <EmptyState
        icon={<Icon name="wallet" />}
        title="Your portfolio is empty"
        text="Add your first investment to see what you've put in, what it will return and when it matures."
        action={<Button icon={<Icon name="plus" size={15} />} onClick={onOpenAdd}>New investment</Button>}
      />
    );
  }

  return (
    <div>
      <NotificationBanner investments={investments} />

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total invested" icon="wallet" value={fmt(totalInvested)}
          sub={`Across ${toN(active.length)} active position${active.length !== 1 ? 's' : ''}`} />
        <StatCard label="Expected profit" icon="trending" value={fmt(profit)}
          sub={`${fmt(expected)} at maturity`}
          badge={<Badge tone="success">+{toN(roiPct)}%</Badge>} />
        <StatCard label="Active positions" icon="activity" value={toN(active.length)}
          sub={`${toN(completed.length)} completed`}
          badge={endingSoon > 0 ? <Badge tone="warning" dot>{toN(endingSoon)} ending soon</Badge> : null} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 16, marginBottom: 28, alignItems: 'start' }}>
        {/* Portfolio growth */}
        {investments.length >= 2 && (
          <Card>
            <CardHeader
              title="Portfolio growth"
              description="Expected cumulative value by start date"
              icon={<Icon name="trending" />}
              action={<Badge tone="success">+{toN(roiPct)}% ROI</Badge>}
            />
            <CardContent>
              <div style={{ marginTop: 12 }}>
                <PortfolioChart investments={investments} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active investments */}
        <Card>
          <CardHeader title="Active investments" description="Time elapsed toward maturity" icon={<Icon name="clock" />} action={viewAll} />
          <CardContent>
            {active.length === 0 ? (
              <div style={{ fontSize: '13px', color: C.muted, padding: '16px 0' }}>No active positions right now.</div>
            ) : (
              <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0 }}>
                {active.slice(0, 3).map((inv, idx) => {
                  const d    = getDaysLeft(inv.endDate);
                  const prog = calcProgress(inv.startDate, inv.endDate);
                  const s    = statusOf(inv);
                  const barColor  = s === 'soon' ? C.amber : s === 'overdue' ? C.red : C.brand;
                  const daysLabel = d < 0 ? `${toN(Math.abs(d))}d overdue` : d === 0 ? 'ends today' : `${toN(d)}d left`;
                  return (
                    <li key={inv.id} style={{ padding: '12px 0', borderTop: idx ? `1px solid ${C.border}` : 'none' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, marginBottom: 8 }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inv.name}</div>
                          <div style={{ fontSize: '12px', color: C.muted }}>{inv.category || 'Uncategorised'} · {daysLabel}</div>
                        </div>
                        <div className="gf-num" style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: C.text }}>{fmt(inv.amount)}</div>
                          <div style={{ fontSize: '12px', color: C.green }}>+{toN(inv.estimatedROI)}%</div>
                        </div>
                      </div>
                      <ProgressBar pct={prog} color={barColor} height={4} label={`${inv.name} time elapsed`} />
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
          {active.length > 3 && (
            <CardFooter>+{toN(active.length - 3)} more active positions</CardFooter>
          )}
        </Card>
      </div>

      {/* Recent entries */}
      <SectionHeading title="Recent entries" description="The latest positions you added" action={viewAll} />
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto', '--gf-hover': C.hover }}>
          <table className="gf-table">
            <thead>
              <tr style={{ backgroundColor: C.bg }}>
                <th style={{ color: C.muted }}>Name</th>
                <th style={{ color: C.muted }}>Category</th>
                <th className="r" style={{ color: C.muted }}>Amount</th>
                <th className="r" style={{ color: C.muted }}>ROI</th>
                <th style={{ color: C.muted }}>Matures</th>
                <th style={{ color: C.muted }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {investments.slice(0, 6).map((inv) => (
                <tr key={inv.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ fontWeight: 600, color: C.text }}>{inv.name}</td>
                  <td style={{ color: C.muted }}>{inv.category || '—'}</td>
                  <td className="r gf-num" style={{ color: C.text }}>{fmt(inv.amount)}</td>
                  <td className="r gf-num" style={{ fontWeight: 600, color: C.green }}>+{toN(inv.estimatedROI)}%</td>
                  <td className="gf-num" style={{ color: C.muted, whiteSpace: 'nowrap' }}>{fmtDate(inv.endDate)}</td>
                  <td><StatusBadge inv={inv} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ─────────────────────────── CATEGORIES TAB ─────────────────────────── */

function AnalyticsTab({ investments, onOpenAdd }) {
  const hasCategories = investments.some((i) => i.status === 'active' && i.category);
  if (!hasCategories) {
    return (
      <EmptyState
        icon={<Icon name="chart" />}
        title="No category data yet"
        text="Add active investments with a category to see how your portfolio is split."
        action={<Button variant="secondary" size="sm" icon={<Icon name="plus" size={14} />} onClick={onOpenAdd}>New investment</Button>}
      />
    );
  }
  return <CategoryBreakdown investments={investments} />;
}

/* ─────────────────────────── NOTIFICATIONS TAB ─────────────────────────── */

function NotificationsTab({ investments, onOpenAlerts }) {
  const { C, fmt, toN } = useTheme();
  const groups = [
    { label: 'Ending this week',  items: [] },
    { label: 'Ending in 2 weeks', items: [] },
    { label: 'Ending this month', items: [] },
  ];
  investments.filter((i) => i.status === 'active').forEach((inv) => {
    const d = getDaysLeft(inv.endDate);
    if (d >= 0 && d <= 7)        groups[0].items.push({ inv, d });
    else if (d > 7  && d <= 14)  groups[1].items.push({ inv, d });
    else if (d > 14 && d <= 30)  groups[2].items.push({ inv, d });
  });
  const hasAny = groups.some((g) => g.items.length > 0);
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 720 }}>
      {!hasAny && (
        <EmptyState icon={<Icon name="bell" />} title="No upcoming maturities" text="Every active investment is more than 30 days away." />
      )}
      {groups.map((g, gi) => g.items.length > 0 && (
        <Card key={g.label}>
          <CardHeader title={g.label} action={<Badge tone={gi === 0 ? 'warning' : 'neutral'} count={g.items.length} aria-label={`${g.items.length} investments`} />} />
          <CardContent>
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
              {g.items.map(({ inv, d }, idx) => (
                <li key={inv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: idx ? `1px solid ${C.border}` : 'none' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: C.text }}>{inv.name}</div>
                    <div style={{ fontSize: '12px', color: C.muted }}>Matures {fmtDate(inv.endDate)}</div>
                  </div>
                  <div className="gf-num" style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: d <= 7 ? C.amber : C.text }}>{d === 0 ? 'Today' : `${toN(d)} days left`}</div>
                    <div style={{ fontSize: '12px', color: C.muted }}>{fmt(inv.amount)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
      <div>
        <Button variant="secondary" icon={<Icon name="mail" size={15} />} onClick={onOpenAlerts}>Configure email reminders</Button>
      </div>
    </div>
  );
}

/* ─────────────────────────── SETTINGS TAB ─────────────────────────── */

function ProfileAvatar({ profile, size = 36 }) {
  const initials = getInitials(profile.name);
  return (
    <div aria-hidden="true" style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      backgroundColor: profile.avatarColor || AVATAR_COLORS[0],
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.round(size * 0.36), fontWeight: 700, color: '#fff',
    }}>
      {initials ?? <Icon name="user" size={Math.round(size * 0.45)} color="#fff" />}
    </div>
  );
}

function SettingsRow({ title, text, children, first }) {
  const { C } = useTheme();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '14px 0', borderTop: first ? 'none' : `1px solid ${C.border}` }}>
      <div>
        <div style={{ fontSize: '13px', fontWeight: 500, color: C.text }}>{title}</div>
        <div style={{ fontSize: '12px', color: C.muted, marginTop: 2 }}>{text}</div>
      </div>
      {children}
    </div>
  );
}

function SettingsTab({ profile, onEditProfile, dark, setDark, bangla, setBangla, onOpenAlerts, exportPDF }) {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 640 }}>
      <Card>
        <CardHeader
          title={profile.name || 'Your name'}
          description={profile.title || profile.email || 'No title set'}
          icon={<ProfileAvatar profile={profile} size={40} />}
          action={<Button variant="secondary" size="sm" icon={<Icon name="edit" size={14} />} onClick={onEditProfile}>Edit profile</Button>}
        />
      </Card>

      <Card>
        <CardHeader title="Preferences" description="How Growfolio looks on this device" />
        <CardContent>
          <div style={{ display: 'grid', gap: 14, paddingTop: 6 }}>
            <Switch placement="end" label="Dark mode" description="Use a dark interface" checked={dark} onChange={(e) => setDark(e.target.checked)} />
            <Switch placement="end" label="Bangla numerals" description="বাংলা সংখ্যায় দেখুন" checked={bangla} onChange={(e) => setBangla(e.target.checked)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Data & export" description="Reminders and reports for your portfolio" />
        <CardContent>
          <SettingsRow first title="Email reminders" text="Get notified 7, 5 and 3 days before an investment matures">
            <Button variant="secondary" size="sm" icon={<Icon name="mail" size={14} />} onClick={onOpenAlerts}>Configure</Button>
          </SettingsRow>
          <SettingsRow title="Export portfolio PDF" text="Download a printable report">
            <Button variant="secondary" size="sm" icon={<Icon name="download" size={14} />} onClick={exportPDF}>Export</Button>
          </SettingsRow>
        </CardContent>
      </Card>
    </div>
  );
}

/* ─────────────────────────── INVESTMENTS TAB ─────────────────────────── */

function InvestmentsTab({ investments, query = '', onClearQuery, onAdd, onComplete, onDelete }) {
  const [filter, setFilter] = useState('active');
  const [showModal, setShowModal] = useState(false);

  const counts = {
    active:    investments.filter((i) => i.status === 'active').length,
    completed: investments.filter((i) => i.status === 'completed').length,
    all:       investments.length,
  };
  const q = query.trim().toLowerCase();
  const filtered = investments
    .filter((i) => filter === 'all' || i.status === filter)
    .filter((i) => !q || i.name.toLowerCase().includes(q) || (i.category || '').toLowerCase().includes(q));

  return (
    <div>
      <NotificationBanner investments={investments} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <SegmentedControl
          aria-label="Filter investments"
          variant="tray"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'active',    label: 'Active',    count: counts.active },
            { value: 'completed', label: 'Completed', count: counts.completed },
            { value: 'all',       label: 'All',       count: counts.all },
          ]}
        />
      </div>

      <div role="status" aria-live="polite">
        {filtered.length === 0 && q ? (
          <EmptyState
            icon={<Icon name="search" />}
            title={`No matches for “${query.trim()}”`}
            text="Try another name or category, or clear the search."
            action={<Button variant="secondary" size="sm" onClick={onClearQuery}>Clear search</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="briefcase" />}
            title={filter === 'completed' ? 'Nothing completed yet' : filter === 'active' ? 'No active investments' : 'No investments yet'}
            text={filter === 'completed' ? 'Positions you mark complete will show up here.' : 'Add your first investment to start tracking returns.'}
            action={filter !== 'completed' ? (
              <Button variant="secondary" size="sm" icon={<Icon name="plus" size={14} />} onClick={() => setShowModal(true)}>New investment</Button>
            ) : null}
          />
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
            {filtered.map((inv) => (
              <InvestmentCard key={inv.id} investment={inv} onComplete={onComplete} onDelete={onDelete} />
            ))}
          </ul>
        )}
      </div>

      {showModal && <AddInvestmentModal onAdd={onAdd} onClose={() => setShowModal(false)} />}
    </div>
  );
}

/* ─────────────────────────── ALERT SETTINGS DIALOG ─────────────────────────── */

function AlertSettingsModal({ investments, onClose }) {
  const { C } = useTheme();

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

  const sectionHead = { fontSize: '11px', fontWeight: 600, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.6px', margin: '8px 0 10px' };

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
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="Email reminders"
      description="Get an email 7, 5 and 3 days before an investment matures."
      width={540}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save settings</Button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 16 }}>
        <Switch
          placement="end"
          label="Enable reminders"
          description="Emails are sent automatically when you open the app and a reminder is due"
          checked={cfg.enabled}
          onChange={(e) => setCfg((p) => ({ ...p, enabled: e.target.checked }))}
        />

        <TextField label="Recipient email" type="email" placeholder="you@example.com" value={cfg.email} onChange={field('email')} />

        <div>
          <div style={sectionHead}>EmailJS configuration</div>
          <div style={{ fontSize: '12px', color: C.muted, marginBottom: 14, lineHeight: 1.6 }}>
            Growfolio sends emails with <strong style={{ color: C.text }}>EmailJS</strong>, straight from the browser – no server needed.
            Create a free account at <strong style={{ color: C.text }}>emailjs.com</strong>, add an email service and a template, then paste the IDs below.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <TextField label="Service ID" placeholder="service_xxxxxx" value={cfg.serviceId} onChange={field('serviceId')} />
            <TextField label="Template ID" placeholder="template_xxxxxx" value={cfg.templateId} onChange={field('templateId')} />
          </div>
          <TextField label="Public key" placeholder="Your EmailJS public key" value={cfg.publicKey} onChange={field('publicKey')}
            hint={<>Template variables: <code>{'{{to_email}} {{investment_name}} {{end_date}} {{days_left}} {{amount}} {{expected_return}} {{profit}}'}</code></>} />
        </div>

        <div>
          <div style={sectionHead}>Reminder schedule</div>
          {rows.length === 0 ? (
            <div style={{ fontSize: '13px', color: C.muted, padding: '8px 0' }}>No investments mature within the next 7 days.</div>
          ) : (
            rows.map((r) => {
              const st = status[r.key];
              const alreadySent = r.isSent || st === 'sent';
              return (
                <div key={r.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: `1px solid ${C.border}` }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: C.text }}>{r.inv.name}</div>
                    <div style={{ fontSize: '12px', color: C.muted, marginTop: 2 }}>
                      {r.days}-day reminder · {r.dl === 0 ? 'ends today' : `${r.dl} day${r.dl !== 1 ? 's' : ''} left`}
                    </div>
                  </div>
                  {alreadySent ? (
                    <Badge tone="success" icon={<Icon name="check" size={12} />}>Sent</Badge>
                  ) : st === 'error' ? (
                    <Badge tone="danger">Failed – check config</Badge>
                  ) : (
                    <Button variant="secondary" size="sm" loading={st === 'sending'} disabled={!isReady} onClick={() => sendOne(r.inv, r.days)}>
                      {st === 'sending' ? 'Sending' : 'Send now'}
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </Dialog>
  );
}

/* ─────────────────────────── EDIT PROFILE DIALOG ─────────────────────────── */

function EditProfileModal({ profile, onSave, onClose }) {
  const [form, setForm] = useState({ ...profile });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const save = () => {
    const saved = { ...form };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(saved));
    onSave(saved);
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="Edit profile"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save profile</Button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, marginBottom: 20 }}>
        <div style={{ borderRadius: '50%', boxShadow: `0 0 0 4px ${form.avatarColor}33` }}>
          <ProfileAvatar profile={form} size={68} />
        </div>
        <div role="radiogroup" aria-label="Avatar colour" style={{ display: 'flex', gap: 8 }}>
          {AVATAR_COLORS.map((color) => {
            const on = form.avatarColor === color;
            return (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Colour ${color}`}
                className="gf-swatch"
                onClick={() => setForm((p) => ({ ...p, avatarColor: color }))}
                style={{
                  width: 22, height: 22, borderRadius: '50%', border: 'none', cursor: 'pointer',
                  backgroundColor: color,
                  boxShadow: on ? `0 0 0 2px var(--gf-surface, #fff), 0 0 0 4px ${color}` : 'none',
                  transform: on ? 'scale(1.1)' : 'scale(1)',
                  transition: 'transform 0.12s, box-shadow 0.12s',
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        <TextField label="Full name" placeholder="Your name" value={form.name} onChange={set('name')} data-autofocus />
        <TextField label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        <TextField label="Title / role" optional placeholder="e.g. Individual Investor" value={form.title} onChange={set('title')} />
      </div>
    </Dialog>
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
  { id: 'investments', label: 'Investments', icon: 'briefcase' },
  { id: 'categories',  label: 'Categories',  icon: 'chart' },
  { id: 'settings',    label: 'Settings',    icon: 'settings' },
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

  const [pendingDelete, setPendingDelete] = useState(null);
  const [query, setQuery] = useState('');

  const C = dark ? darkC : lightC;

  // affectUI components follow a .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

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
<title>Growfolio Report</title>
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
  <h1>Growfolio — Portfolio Report</h1>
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
  <div class="footer">Growfolio Portfolio Manager · ${new Date().getFullYear()}</div>
</body></html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  };

  const addInvestment = (inv) => setInvestments((p) => [inv, ...p]);
  const completeInv   = (id)  => setInvestments((p) => p.map((i) => i.id === id ? { ...i, status: 'completed' } : i));
  const deleteInv     = (id)  => setInvestments((p) => p.filter((i) => i.id !== id));

  const tabLabel = { dashboard: 'Dashboard', investments: 'Investments', categories: 'Categories', notifications: 'Notifications', settings: 'Settings' };
  const tabSub = {
    dashboard:     'Your capital, expected returns and what matures next',
    investments:   'Every position you track, active and completed',
    categories:    'How your active capital is spread',
    notifications: 'Investments maturing in the next 30 days',
    settings:      'Profile, preferences and data',
  };

  return (
    <ThemeContext.Provider value={{ C, dark, bangla, fmt: (n) => fmtWith(n, bangla), toN: (s) => bangla ? toBD(String(s)) : String(s) }}>
      <div style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif", minHeight: '100vh', backgroundColor: C.bg, color: C.text, display: 'flex', '--gf-surface': C.surface }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 248, flexShrink: 0, backgroundColor: C.sidebar,
          borderRight: `1px solid ${C.border}`,
          display: 'flex', flexDirection: 'column',
          position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50,
        }}>
          <div style={{ padding: '22px 20px 18px' }}>
            <LogoMark width="78%" dark={dark} />
            <div style={{ fontSize: '11px', color: C.muted, marginTop: 6 }}>Track your money, always</div>
          </div>

          <nav aria-label="Main" style={{ flex: 1, padding: '4px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  className="gf-nav-btn"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = C.hover; }}
                  onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontFamily: 'inherit', fontSize: '13px', fontWeight: isActive ? 600 : 500,
                    backgroundColor: isActive ? C.brandSoft : 'transparent',
                    color: isActive ? C.brandText : C.slate,
                    textAlign: 'left', transition: 'background-color 0.12s, color 0.12s',
                  }}
                >
                  <Icon name={tab.icon} size={16} color={isActive ? C.brandText : C.muted} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Profile */}
          <div style={{ margin: 12, padding: '10px', display: 'flex', alignItems: 'center', gap: 10, borderRadius: 10, border: `1px solid ${C.border}` }}>
            <ProfileAvatar profile={profile} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.name || 'Your name'}
              </div>
              <div style={{ fontSize: '11px', color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.title || profile.email || 'Set up profile'}
              </div>
            </div>
            <Button variant="ghost" size="sm" aria-label="Edit profile" title="Edit profile" icon={<Icon name="edit" size={14} />} onClick={() => setShowProfile(true)} />
          </div>
        </aside>

        {/* ── Main content ── */}
        <main style={{ marginLeft: 248, flex: 1, minWidth: 0, minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: C.bg }}>
          {/* Top bar */}
          <header style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16,
            padding: '0 32px', height: 64,
            backgroundColor: dark ? 'rgba(17,17,19,0.85)' : 'rgba(250,250,250,0.85)',
            backdropFilter: 'saturate(180%) blur(8px)',
            borderBottom: `1px solid ${C.border}`,
            position: 'sticky', top: 0, zIndex: 40,
          }}>
            <div style={{ fontSize: '13px', color: C.muted }}>
              Growfolio <span aria-hidden="true" style={{ margin: '0 6px' }}>/</span>
              <span style={{ color: C.text, fontWeight: 600 }}>{tabLabel[activeTab] || 'Dashboard'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 220 }}>
                <TextField
                  type="search" size="sm" aria-label="Search investments" placeholder="Search investments…"
                  prefix={<Icon name="search" size={14} />}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); if (e.target.value && activeTab !== 'investments') setActiveTab('investments'); }}
                />
              </div>
              <div style={{ position: 'relative' }}>
                <Button
                  variant="secondary" size="md" icon={<Icon name="bell" size={15} />}
                  aria-label={endingSoon > 0 ? `Notifications, ${endingSoon} ending soon` : 'Notifications'}
                  title="Notifications"
                  onClick={() => setActiveTab('notifications')}
                />
                {endingSoon > 0 && (
                  <span aria-hidden="true" style={{ position: 'absolute', top: -4, right: -4, pointerEvents: 'none' }}>
                    <Badge tone="warning" count={endingSoon} />
                  </span>
                )}
              </div>
              {(activeTab === 'dashboard' || activeTab === 'investments') && (
                <Button icon={<Icon name="plus" size={15} />} onClick={() => setShowAddModal(true)}>
                  New investment
                </Button>
              )}
            </div>
          </header>

          {/* Page content */}
          <div style={{ padding: '28px 32px 40px', flex: 1, width: '100%', maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ marginBottom: 24 }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: C.text, margin: 0, letterSpacing: '-0.4px' }}>
                {activeTab === 'dashboard' && profile.name ? `Welcome back, ${profile.name.trim().split(/\s+/)[0]}` : (tabLabel[activeTab] || 'Dashboard')}
              </h1>
              <p style={{ fontSize: '14px', color: C.muted, marginTop: 4 }}>{tabSub[activeTab]}</p>
            </div>

            {activeTab === 'dashboard'     && <DashboardTab investments={investments} onTabChange={setActiveTab} onOpenAdd={() => setShowAddModal(true)} />}
            {activeTab === 'investments'   && <InvestmentsTab investments={investments} query={query} onClearQuery={() => setQuery('')} onAdd={addInvestment} onComplete={completeInv} onDelete={setPendingDelete} />}
            {activeTab === 'categories'    && <AnalyticsTab investments={investments} onOpenAdd={() => setShowAddModal(true)} />}
            {activeTab === 'notifications' && <NotificationsTab investments={investments} onOpenAlerts={() => setShowAlerts(true)} />}
            {activeTab === 'settings'      && <SettingsTab profile={profile} onEditProfile={() => setShowProfile(true)} dark={dark} setDark={setDark} bangla={bangla} setBangla={setBangla} onOpenAlerts={() => setShowAlerts(true)} exportPDF={exportPDF} />}
          </div>

          {/* Footer */}
          <footer style={{ textAlign: 'center', padding: '18px 32px', fontSize: '12px', color: C.muted, borderTop: `1px solid ${C.border}` }}>
            Built by{' '}
            <a href="https://www.linkedin.com/in/ahp01productdesigner/" target="_blank" rel="noreferrer"
              style={{ color: C.brandText, textDecoration: 'none', fontWeight: 500 }}
              onMouseEnter={e => e.target.style.textDecoration = 'underline'}
              onMouseLeave={e => e.target.style.textDecoration = 'none'}>
              Aman Hasan
            </a>
          </footer>

          {showAddModal && <AddInvestmentModal onAdd={addInvestment} onClose={() => setShowAddModal(false)} />}
          {showAlerts   && <AlertSettingsModal investments={investments} onClose={() => setShowAlerts(false)} />}
          {showProfile  && <EditProfileModal profile={profile} onSave={setProfile} onClose={() => setShowProfile(false)} />}
          <AlertDialog
            open={!!pendingDelete}
            onOpenChange={(o) => { if (!o) setPendingDelete(null); }}
            title="Delete this investment?"
            description={pendingDelete ? `“${pendingDelete.name}” and its reminders will be removed. This can't be undone.` : undefined}
            confirmLabel="Delete investment"
            cancelLabel="Keep it"
            danger
            onConfirm={() => { if (pendingDelete) deleteInv(pendingDelete.id); setPendingDelete(null); }}
            onCancel={() => setPendingDelete(null)}
          />
        </main>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;
