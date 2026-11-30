import { AnimatePresence, motion } from 'framer-motion';
import { Printer, Volume2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BillPanel } from './components/BillPanel';
import { CatalogModal } from './components/CatalogModal';
import { Header, LANGS } from './components/Header';
import { HelpOverlay } from './components/HelpOverlay';
import { HistoryModal } from './components/HistoryModal';
import { InvoiceView } from './components/InvoiceView';
import { MicButton, type Phase } from './components/MicButton';
import { Modal } from './components/Modal';
import { PaymentModal } from './components/PaymentModal';
import { SettingsModal } from './components/SettingsModal';
import { Toasts, type Toast, type ToastKind } from './components/Toasts';
import { VoicePanel } from './components/VoicePanel';
import { SEED_CATALOG } from './data/catalog';
import { browserSpeechSupported, useVoice, type Engine, type VoiceErrorKind } from './hooks/useVoice';
import {
  applyParse,
  billTotals,
  confirmLine,
  emptyBill,
  removeLine,
  replaceLineItem,
  setLineQty,
  type BillEvent,
  type BillState,
} from './lib/bill';
import { formatINR, formatQty } from './lib/gst';
import { DEFAULT_SETTINGS, isToday, makeInvoice, type Invoice, type ShopSettings } from './lib/invoice';
import { chooseBest } from './lib/parser';
import { speakTotal, type UiLang } from './lib/speak';
import { KEYS, load, save } from './lib/storage';
import type { CatalogItem, ParseResult, PaymentMode } from './lib/types';
import { unitLabel } from './lib/units';

type ModalName = 'payment' | 'invoice' | 'help' | 'history' | 'catalog' | 'settings';

const VOICE_ERRORS: Record<VoiceErrorKind, string> = {
  denied: 'Microphone permission denied — allow mic access in the address bar. Samples and typing still work.',
  nomic: 'No microphone found. Plug one in, or use the samples / text box.',
  unsupported: 'Use Chrome or Edge for voice. Typing and the samples work in every browser.',
  insecure: 'Voice needs https:// or http://localhost. Typing and samples still work.',
  network: 'Browser speech service unreachable (it needs internet). Switch to Sarvam or type instead.',
  sarvam: 'Sarvam speech-to-text failed.',
};

export default function App() {
  const [catalog, setCatalog] = useState<CatalogItem[]>(() => {
    const c = load<CatalogItem[] | null>(KEYS.catalog, null);
    return Array.isArray(c) && c.length ? c : SEED_CATALOG;
  });
  const [settings, setSettings] = useState<ShopSettings>(() => ({ ...DEFAULT_SETTINGS, ...load<Partial<ShopSettings>>(KEYS.settings, {}) }));
  const [history, setHistory] = useState<Invoice[]>(() => load<Invoice[]>(KEYS.history, []));
  const [bill, setBill] = useState<BillState>(() => ({ ...emptyBill(), ...load<Partial<BillState>>(KEYS.bill, {}) }));
  const [lang, setLang] = useState<UiLang>(() => load<UiLang>('kvb.lang', 'ta-IN'));
  const [engine, setEngine] = useState<Engine>('browser');
  const [sarvamEnabled, setSarvamEnabled] = useState(false);
  const [interim, setInterim] = useState('');
  const [finalText, setFinalText] = useState('');
  const [lastParse, setLastParse] = useState<ParseResult | null>(null);
  const [flash, setFlash] = useState<Phase | null>(null);
  const [modal, setModal] = useState<ModalName | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [banner, setBanner] = useState<string | null>(() => (browserSpeechSupported() ? null : VOICE_ERRORS.unsupported));
  const [onboarding, setOnboarding] = useState(() => !load(KEYS.onboarded, false));
  const [online, setOnline] = useState(() => navigator.onLine);

  const billRef = useRef(bill);
  const modalRef = useRef(modal);
  modalRef.current = modal;

  /* ---------- persistence ---------- */
  useEffect(() => save(KEYS.catalog, catalog), [catalog]);
  useEffect(() => save(KEYS.settings, settings), [settings]);
  useEffect(() => save(KEYS.history, history.slice(0, 200)), [history]);
  useEffect(() => save(KEYS.bill, { lines: bill.lines, discount: bill.discount, seq: bill.seq, history: bill.history.slice(-10) }), [bill]);
  useEffect(() => save('kvb.lang', lang), [lang]);

  /* ---------- server config + connectivity ---------- */
  useEffect(() => {
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : { sarvamEnabled: false }))
      .then((c: { sarvamEnabled?: boolean }) => {
        const on = !!c.sarvamEnabled;
        setSarvamEnabled(on);
        if (on && !browserSpeechSupported()) {
          setEngine('sarvam');
          setBanner(null);
        }
      })
      .catch(() => setSarvamEnabled(false));
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  /* ---------- toasts ---------- */
  const toastId = useRef(0);
  const notify = useCallback((kind: ToastKind, text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3500);
  }, []);

  const commitBill = useCallback((s: BillState) => {
    billRef.current = s;
    setBill(s);
  }, []);

  const flashPhase = useCallback((p: Phase) => {
    setFlash(p);
    window.setTimeout(() => setFlash(null), 900);
  }, []);

  /* ---------- sale completion ---------- */
  const completeSale = useCallback(
    (mode: PaymentMode, state: BillState = billRef.current) => {
      if (!state.lines.length) {
        notify('warn', 'Bill is empty — add items first.');
        return;
      }
      const seq = load<number>(KEYS.invoiceSeq, 0) + 1;
      save(KEYS.invoiceSeq, seq);
      const inv = makeInvoice(state, settings, mode, seq);
      setHistory((h) => [inv, ...h].slice(0, 200));
      setInvoice(inv);
      setModal('invoice');
      commitBill(emptyBill());
      setLastParse(null);
      speakTotal(Math.round(inv.totals.grandTotal / 100), lang);
      notify('success', `Bill ${inv.no} saved · ${formatINR(inv.totals.grandTotal)} · ${mode.toUpperCase()}`);
    },
    [commitBill, lang, notify, settings],
  );

  const startFinalize = useCallback(
    (state: BillState = billRef.current) => {
      if (!state.lines.length) {
        notify('warn', 'Bill is empty — add items first.');
        return;
      }
      const pending = state.lines.find((l) => l.status === 'confirm');
      if (pending) {
        notify('warn', `Confirm “${pending.name}” first — say yes or no, or tap it.`);
        return;
      }
      setModal('payment');
    },
    [notify],
  );

  const reportEvents = useCallback(
    (events: BillEvent[]) => {
      for (const e of events) {
        if (e.kind === 'notFound')
          notify('warn', `Not found: “${e.phrase}”${e.suggestions.length ? ` — maybe ${e.suggestions.slice(0, 2).join(' or ')}?` : ''}`);
        else if (e.kind === 'removed') notify('info', `Removed ${e.name}`);
        else if (e.kind === 'updated') notify('info', `${e.name} → ${formatQty(e.qty)} ${unitLabel(e.unit, e.qty)}`);
        else if (e.kind === 'undone') notify('info', 'Undone');
        else if (e.kind === 'cleared') notify('info', 'Bill cleared — say “undo” to bring it back');
        else if (e.kind === 'discount')
          notify('success', e.discount ? `Discount ${e.discount.kind === 'percent' ? e.discount.value + '%' : '₹' + e.discount.value} applied` : 'Discount removed');
        else if (e.kind === 'nothing') {
          const msg = {
            empty: 'The bill is already empty.',
            noPending: 'Nothing waiting for confirmation.',
            notInBill: `“${e.detail}” is not on the bill.`,
            nothingToUndo: 'Nothing to undo.',
          }[e.reason];
          notify('info', msg);
        }
      }
    },
    [notify],
  );

  /* ---------- the heart: one utterance → bill ---------- */
  const handleUtterance = useCallback(
    (alternatives: string[]) => {
      const result = chooseBest(alternatives, catalog);
      if (!result.normalized) return;
      setFinalText(result.transcript);
      setInterim('');
      setLastParse(result);
      if (onboarding) {
        setOnboarding(false);
        save(KEYS.onboarded, true);
      }
      const commands = result.actions.flatMap((a) => (a.kind === 'command' ? [a.command] : []));
      const current = modalRef.current;

      if (current === 'payment') {
        const pay = commands.find((c) => c.type === 'payment');
        if (pay && pay.type === 'payment') completeSale(pay.mode);
        else if (commands.some((c) => c.type === 'deny' || c.type === 'clear' || c.type === 'undo')) setModal(null);
        else notify('info', 'Say the payment mode: cash, UPI or card.');
        return;
      }
      if (current === 'invoice') {
        if (commands.some((c) => c.type === 'finalize')) {
          window.print();
          return;
        }
        setModal(null);
        if (commands.some((c) => c.type === 'clear')) return;
      } else if (current === 'catalog' || current === 'settings') {
        return;
      } else if (current) setModal(null);

      const out = applyParse(billRef.current, result, catalog);
      commitBill(out.state);
      reportEvents(out.events);
      if (out.events.some((e) => e.kind === 'added' || e.kind === 'updated' || e.kind === 'confirmed')) flashPhase('added');
      if (out.payment && (out.finalize || out.state.lines.length)) {
        const pending = out.state.lines.some((l) => l.status === 'confirm');
        if (pending) startFinalize(out.state);
        else completeSale(out.payment, out.state);
      } else if (out.finalize) startFinalize(out.state);
    },
    [catalog, commitBill, completeSale, flashPhase, notify, onboarding, reportEvents, startFinalize],
  );

  /* ---------- voice ---------- */
  const keyterms = useMemo(() => catalog.map((c) => c.name.replace(/\s*\d+\s*(g|kg|ml|l|L)\b/g, '').trim()).slice(0, 50), [catalog]);
  const onVoiceError = useCallback(
    (kind: VoiceErrorKind, detail?: string) => {
      if (kind === 'sarvam') {
        notify('error', `${VOICE_ERRORS.sarvam} ${detail ?? ''}`.trim());
        if (detail?.toLowerCase().includes('key not set')) {
          setSarvamEnabled(false);
          setEngine('browser');
        }
        return;
      }
      if (kind === 'unsupported' || kind === 'denied' || kind === 'insecure') setBanner(VOICE_ERRORS[kind]);
      notify('error', VOICE_ERRORS[kind]);
    },
    [notify],
  );
  const voice = useVoice({ engine, lang, keyterms, onFinal: handleUtterance, onInterim: setInterim, onError: onVoiceError });

  /* ---------- printing ---------- */
  const printInvoice = useCallback((mode: 'thermal' | 'a4') => {
    document.body.dataset.print = mode;
    let style = document.getElementById('print-page') as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = 'print-page';
      document.head.appendChild(style);
    }
    style.textContent = mode === 'thermal' ? '@page { size: 80mm auto; margin: 3mm; }' : '@page { size: A4; margin: 14mm; }';
    window.setTimeout(() => window.print(), 50);
  }, []);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if (e.key === 'Escape' && modalRef.current) {
        setModal(null);
        return;
      }
      if ((e.code === 'Space' || e.key === ' ') && !typing && !e.repeat) {
        if (modalRef.current === 'catalog' || modalRef.current === 'settings') return;
        e.preventDefault();
        voice.toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [voice]);

  /* ---------- derived ---------- */
  const totals = useMemo(() => billTotals(bill, settings.inclusive), [bill, settings.inclusive]);
  const today = history.filter((h) => isToday(h.createdAt));
  const todaySales = today.reduce((a, h) => a + h.totals.grandTotal, 0);
  const phase: Phase = flash ?? (voice.uploading ? 'processing' : voice.listening ? 'listening' : 'idle');
  const langLabel = LANGS.find((l) => l.code === lang)?.label ?? lang;
  const engineNote =
    engine === 'sarvam'
      ? `Sarvam AI speech-to-text · ${langLabel}`
      : `Browser speech · ${langLabel}${sarvamEnabled ? '' : ' · Sarvam key not set — using browser speech'}`;
  const status: { text: string; tone: 'idle' | 'live' | 'busy' | 'warn' } = voice.uploading
    ? { text: 'Transcribing…', tone: 'busy' }
    : voice.listening
      ? { text: 'Listening', tone: 'live' }
      : banner
        ? { text: 'Voice unavailable', tone: 'warn' }
        : { text: 'Ready', tone: 'idle' };

  const pickAlt = (id: string, itemId: string) => {
    const item = catalog.find((c) => c.id === itemId);
    if (item) commitBill(replaceLineItem(billRef.current, id, item));
  };

  return (
    <div className="min-h-screen pb-36 md:pb-10">
      <Header
        shopName={settings.shopName}
        lang={lang}
        onLang={setLang}
        engine={engine}
        onEngine={(e) => {
          if (e === 'sarvam' && !sarvamEnabled) {
            notify('info', 'Sarvam key not set — using browser speech.');
            return;
          }
          setEngine(e);
          if (e === 'sarvam') setBanner(null);
          else if (!browserSpeechSupported()) setBanner(VOICE_ERRORS.unsupported);
        }}
        sarvamEnabled={sarvamEnabled}
        status={status}
        online={online}
        todaySales={todaySales}
        todayCount={today.length}
        onHelp={() => setModal('help')}
        onHistory={() => setModal('history')}
        onCatalog={() => setModal('catalog')}
        onSettings={() => setModal('settings')}
      />

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Speak it, bill it<span className="text-saffron-500">.</span>
            </h1>
            <p className="text-sm text-slate-500">Tamil · English · Hindi — or all three in one sentence. GST invoice in seconds.</p>
          </div>
        </div>

        <AnimatePresence>
          {onboarding && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="mb-4 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-ink-900 to-ink-700 px-4 py-3 text-white shadow-soft"
            >
              <span className="text-2xl" aria-hidden>
                🎙️
              </span>
              <p className="flex-1 text-sm">
                Tap the mic and say: <span className="font-bold text-saffron-300">“rendu kilo sugar, oru Aavin milk”</span>
                <span className="hidden sm:inline"> — then “bill pannu” and “cash”.</span>
              </p>
              <button
                className="rounded-full p-1.5 hover:bg-white/10"
                aria-label="Dismiss tip"
                onClick={() => {
                  setOnboarding(false);
                  save(KEYS.onboarded, true);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-5 md:grid-cols-12">
          <div className="md:col-span-5">
            <VoicePanel
              phase={phase}
              onMic={voice.toggle}
              analyserRef={voice.analyserRef}
              interim={interim}
              finalText={finalText}
              lastParse={lastParse}
              banner={banner}
              engineNote={engineNote}
              onSample={(t) => handleUtterance([t])}
              onSubmitText={(t) => handleUtterance([t])}
            />
          </div>
          <div className="md:col-span-7">
            <BillPanel
              bill={bill}
              totals={totals}
              onQty={(id, q) => commitBill(setLineQty(billRef.current, id, q))}
              onRemove={(id) => commitBill(removeLine(billRef.current, id))}
              onConfirm={(id) => commitBill(confirmLine(billRef.current, id))}
              onPickAlt={pickAlt}
              onUndo={() => handleUtterance(['undo'])}
              onClear={() => handleUtterance(['clear bill'])}
              onFinalize={() => startFinalize()}
            />
          </div>
        </div>

        <footer className="no-print mt-8 pb-4 text-center text-xs text-slate-400">
          Built for the Scaler × Wispr Flow “Build for Bharat” hackathon by Vektor Labs ·{' '}
          <a className="underline hover:text-slate-600" href="https://kaasa.vektorlabs.in" target="_blank" rel="noreferrer">
            kaasa.vektorlabs.in
          </a>
        </footer>
      </main>

      {/* mobile: mic fixed at the bottom */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total</p>
            <p className="tabular text-xl font-extrabold text-ink-900">{formatINR(totals.grandTotal)}</p>
          </div>
          <MicButton phase={phase} onClick={voice.toggle} size="md" />
          <button className="btn-saffron px-4 py-3" onClick={() => startFinalize()} disabled={!bill.lines.length}>
            Bill
          </button>
        </div>
      </div>

      <PaymentModal open={modal === 'payment'} total={totals.grandTotal} onPick={(m) => completeSale(m)} onClose={() => setModal(null)} listening={voice.listening} />

      <Modal
        open={modal === 'invoice' && !!invoice}
        onClose={() => setModal(null)}
        title="GST tax invoice"
        wide
        footer={
          invoice && (
            <div className="flex flex-wrap justify-end gap-2">
              <button className="btn-ghost" onClick={() => speakTotal(Math.round(invoice.totals.grandTotal / 100), lang)}>
                <Volume2 className="h-4 w-4" /> Speak total
              </button>
              <button className="btn-ghost" onClick={() => printInvoice('a4')}>
                <Printer className="h-4 w-4" /> Print A4
              </button>
              <button className="btn-primary" onClick={() => printInvoice('thermal')}>
                <Printer className="h-4 w-4" /> Print 80 mm
              </button>
              <button className="btn-saffron" onClick={() => setModal(null)}>
                New bill
              </button>
            </div>
          )
        }
      >
        {invoice && <InvoiceView inv={invoice} />}
      </Modal>

      <HelpOverlay open={modal === 'help'} onClose={() => setModal(null)} />
      <HistoryModal
        open={modal === 'history'}
        onClose={() => setModal(null)}
        history={history}
        onOpen={(inv) => {
          setInvoice(inv);
          setModal('invoice');
        }}
      />
      <CatalogModal
        open={modal === 'catalog'}
        onClose={() => setModal(null)}
        catalog={catalog}
        onChange={setCatalog}
        onReset={() => setCatalog(SEED_CATALOG)}
        notify={notify}
      />
      <SettingsModal open={modal === 'settings'} onClose={() => setModal(null)} settings={settings} onSave={setSettings} />
      <Toasts toasts={toasts} onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </div>
  );
}
