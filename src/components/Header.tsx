import { BookOpen, CircleHelp, History, Settings, Wifi, WifiOff } from 'lucide-react';
import type { Engine } from '../hooks/useVoice';
import { formatINR } from '../lib/gst';
import type { UiLang } from '../lib/speak';

export const LANGS: { code: UiLang; label: string; short: string }[] = [
  { code: 'ta-IN', label: 'Tamil + English', short: 'தமிழ்' },
  { code: 'en-IN', label: 'English (India)', short: 'EN' },
  { code: 'hi-IN', label: 'Hindi', short: 'हिं' },
];

interface Props {
  shopName: string;
  lang: UiLang;
  onLang: (l: UiLang) => void;
  engine: Engine;
  onEngine: (e: Engine) => void;
  sarvamEnabled: boolean;
  status: { text: string; tone: 'idle' | 'live' | 'busy' | 'warn' };
  online: boolean;
  todaySales: number;
  todayCount: number;
  onHelp: () => void;
  onHistory: () => void;
  onCatalog: () => void;
  onSettings: () => void;
}

const TONE = {
  idle: 'bg-white/10 text-slate-200',
  live: 'bg-saffron-500 text-ink-950',
  busy: 'bg-indigo-400 text-ink-950',
  warn: 'bg-amber-200 text-amber-950',
};

export function Header(p: Props) {
  const iconBtn = 'rounded-xl p-2.5 text-slate-200 transition hover:bg-white/10 hover:text-white';
  return (
    <header className="no-print sticky top-0 z-40 bg-ink-900 text-white shadow-lg shadow-ink-950/20">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-saffron-500 text-lg font-black text-ink-950">K</div>
          <div className="min-w-0">
            <p className="text-lg font-extrabold leading-none tracking-tight">
              Kaasa<span className="text-saffron-400">.</span> <span className="hidden font-semibold text-slate-300 sm:inline">Voice Billing</span>
            </p>
            <button onClick={p.onSettings} className="mt-0.5 truncate text-left text-xs text-slate-400 hover:text-white" title="Edit shop name">
              {p.shopName}
            </button>
          </div>
        </div>

        <div className="order-3 flex w-full items-center gap-2 overflow-x-auto sm:order-none sm:w-auto">
          <label className="sr-only" htmlFor="lang">
            Speech language
          </label>
          <select
            id="lang"
            value={p.lang}
            onChange={(e) => p.onLang(e.target.value as UiLang)}
            className="rounded-xl border-0 bg-white/10 px-3 py-2 text-sm font-semibold text-white focus:ring-2 focus:ring-saffron-400 [&>option]:text-ink-900"
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.short} · {l.label}
              </option>
            ))}
          </select>

          <div className="flex rounded-xl bg-white/10 p-1 text-xs font-semibold" role="radiogroup" aria-label="Speech engine">
            <button
              role="radio"
              aria-checked={p.engine === 'browser'}
              className={`rounded-lg px-2.5 py-1.5 ${p.engine === 'browser' ? 'bg-white text-ink-900' : 'text-slate-300 hover:text-white'}`}
              onClick={() => p.onEngine('browser')}
            >
              Browser
            </button>
            <span title={p.sarvamEnabled ? 'Sarvam AI speech-to-text' : 'Sarvam key not set — add SARVAM_API_KEY to .env'}>
              <button
                role="radio"
                aria-checked={p.engine === 'sarvam'}
                disabled={!p.sarvamEnabled}
                className={`rounded-lg px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 ${p.engine === 'sarvam' ? 'bg-white text-ink-900' : 'text-slate-300 hover:text-white'}`}
                onClick={() => p.onEngine('sarvam')}
              >
                Sarvam
              </button>
            </span>
          </div>

          <span className={`chip whitespace-nowrap ${TONE[p.status.tone]}`} role="status">
            {p.status.tone === 'live' && <span className="h-2 w-2 animate-pulse rounded-full bg-ink-950" />}
            {p.status.text}
          </span>
          <span className={`chip whitespace-nowrap ${p.online ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-slate-300'}`} title={p.online ? 'Online' : 'Offline — typing, samples and billing still work'}>
            {p.online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {p.online ? 'Online' : 'Offline'}
          </span>
        </div>

        <nav className="flex items-center gap-0.5" aria-label="App">
          <button className="hidden rounded-xl px-3 py-1.5 text-right hover:bg-white/10 lg:block" onClick={p.onHistory} title="Today’s sales">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">Today · {p.todayCount} bills</span>
            <span className="tabular block text-sm font-bold">{formatINR(p.todaySales)}</span>
          </button>
          <button className={iconBtn} onClick={p.onHistory} aria-label="Bill history">
            <History className="h-5 w-5" />
          </button>
          <button className={iconBtn} onClick={p.onCatalog} aria-label="Catalog">
            <BookOpen className="h-5 w-5" />
          </button>
          <button className={iconBtn} onClick={p.onSettings} aria-label="Settings">
            <Settings className="h-5 w-5" />
          </button>
          <button className={iconBtn} onClick={p.onHelp} aria-label="Help — what can I say?">
            <CircleHelp className="h-5 w-5" />
          </button>
        </nav>
      </div>
    </header>
  );
}
