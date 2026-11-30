# Kaasa Voice Billing — *Speak It, Bill It.*

**A voice-first GST billing app for Indian kirana shops. The shopkeeper speaks a sale in Tamil, English, Hindi or a mix of them, and gets a correct GST invoice. No typing needed.**

> Theme: **Livelihoods and small business** · Built during the **Scaler × Wispr Flow “Build for Bharat”** hackathon · Team **Vektor Labs**

| Live bill | GST invoice | Phone |
|---|---|---|
| ![Bill](docs/screenshots/bill.png) | ![Invoice](docs/screenshots/invoice.png) | ![Mobile](docs/screenshots/mobile.png) |

- 🎥 **Demo video:** _YouTube link — to be added_
- 🌐 **Live link:** _Vercel link — to be added_
- 🧭 **Full product vision:** [kaasa.vektorlabs.in](https://kaasa.vektorlabs.in)

---

## The problem

India has more than a crore small retail shops. At the counter, most of them still bill on paper or by tapping through POS menus, which is slow when there is a queue. Billing apps assume the owner will type English item names, but many shopkeepers would much rather *say* “rendu kilo sugar, oru Aavin milk” in the language they think in. When the shop is busy, the bill gets skipped, GST records go wrong, and the owner loses track of the day’s sales.

## What this prototype does

One flow, end to end, **completely by voice**:

1. **Tap the mic (or press Space) and speak the sale**, for example *“rendu kilo sugar, oru Aavin milk, moonu Parle-G”*. Tamil, English, Hindi and mixtures all work, in Latin, Tamil or Devanagari script.
2. Kaasa **transcribes** the speech, **parses** quantities, fractions and units, **fuzzy-matches** each item to the shop catalog, and adds bill lines with price and GST. Items it is unsure of are highlighted as *“Did you mean…?”*. Anything it can’t match is shown as *Not found*. **It never silently adds the wrong item.**
3. **Correct the bill by voice:** *“sugar moonu kilo pannu”*, *“remove Parle-G”*, *“undo”*, *“clear bill”*, *“10 percent discount”*, *“aama / illa”*.
4. **Finish by voice:** *“bill pannu”* / *“total”* / *“bill bana do”*, then *“cash”* / *“UPI”* / *“card”*. A proper **GST tax invoice** appears (HSN codes, CGST/SGST summary by slab, round-off, total in words with lakh/crore). The **total is spoken back** (“மொத்தம் 144 ரூபாய்”), and the invoice **prints** on 80 mm thermal paper or A4.

Also included: “Try a sample” chips and a type-what-you’d-say box, so the flow can be tested without a microphone; bill history with today’s sales; a catalog editor with CSV import and export; shop settings; a help overlay with phrases in all three languages; keyboard shortcuts (Space for the mic, Enter to add, Esc to close).

## Quick start

```bash
docker compose up --build
```

Then open **http://localhost:3000** in **Chrome or Edge**. **No `.env` file and no API keys are needed.** The default speech engine is the browser’s built-in recogniser.

Without Docker (Node 20+):

```bash
npm ci
npm run build && npm start      # http://localhost:3000
# or, for development with hot reload:
npm run dev                     # http://localhost:5173 (API proxied to :3000)
```

### Optional: enable Sarvam AI speech-to-text

```bash
cp .env.example .env
# edit .env → SARVAM_API_KEY=<your key from dashboard.sarvam.ai>
docker compose up --build
```

The header toggle **Engine: Browser / Sarvam** then becomes active. Audio is recorded with `MediaRecorder` and cut at each pause. It goes to `POST /api/stt` on our server, which forwards it to Sarvam (`saaras:v4`, `codemix` mode, with the catalog names sent as `keyterms`). **The key never reaches the browser.** Without a key, the toggle stays disabled with the tooltip *“Sarvam key not set”*, and `/api/stt` returns a clean `503 {"error":"Sarvam key not set — using browser speech"}`.

| Variable | Default | Purpose |
|---|---|---|
| `SARVAM_API_KEY` | *(empty)* | Turns on the Sarvam engine |
| `SARVAM_STT_URL` | `https://api.sarvam.ai/speech-to-text` | Sarvam REST endpoint |
| `SARVAM_STT_MODEL` | `saaras:v4` | STT model |
| `SARVAM_STT_MODE` | `codemix` | `transcribe` / `codemix` / `translit` / `verbatim` |
| `PORT` | `3000` | Server port (Docker always uses 3000) |

## What you can say

| Action | Tamil / Tanglish | English | Hindi / Hinglish |
|---|---|---|---|
| Add items | `rendu kilo sugar, oru Aavin milk` · `ரெண்டு கிலோ சர்க்கரை` | `two kilo sugar and one Aavin milk` | `do kilo cheeni, ek Maggi` · `दो किलो चीनी` |
| Fractions | `arai kilo thakkali` · `kaal kilo inji` · `onnara kilo` | `half kilo tomato` · `one and half kilo rice` | `aadha kilo` · `dedh kilo aloo` · `dhai kilo pyaz` |
| Units | `250 gram paruppu` · `oru dozen muttai` | `1 litre milk` (= 2 × 500 ml packets) | `ek darjan ande` |
| Qty after item | `sugar rendu kilo` | `sugar two kilo` | `cheeni do kilo` |
| Change qty | `sugar moonu kilo pannu` | `make sugar 3` · `change sugar to 2` | `cheeni ko teen karo` |
| Remove | `Parle-G vendam` | `remove Parle-G` · `delete sugar` | `Parle-G hatao` |
| Undo / clear | `last item vendam` · `ellam cancel` | `undo` · `clear bill` · `new bill` | `pichhla hatao` · `sab hatao` |
| Discount | `pathu percent kazhivu` | `10 percent discount` · `discount 50 rupees` | `das percent chhoot` |
| Confirm a suggestion | `aama` / `illa` | `yes` / `no` | `haan` / `nahi` |
| Finalize | `bill pannu` · `bill podu` · `mudinchidhu` | `total` · `print` · `done` | `bill bana do` · `bill karo` |
| Payment | `cash` · `UPI` · `card` | `cash` · `GPay` · `PhonePe` · `card` | `nakad` · `UPI` · `card` |

The whole sale can be said in one breath: *“rendu kilo sugar, oru Aavin milk, bill pannu, cash”*.

## Architecture

```mermaid
flowchart LR
    Mic[🎙️ Mic / Space] --> Eng{Speech engine}
    Eng -->|default, no key| WS[Browser Web Speech API<br/>ta-IN · en-IN · hi-IN<br/>5 alternatives]
    Eng -->|SARVAM_API_KEY set| REC[MediaRecorder clip<br/>cut on silence]
    REC --> API[/Express or Vercel fn<br/>POST /api/stt/]
    API --> SAR[Sarvam AI STT<br/>saaras:v4 codemix]
    SAR --> API
    Chips[Sample chips / typed text] --> P
    WS --> P
    API --> P
    subgraph Parser [src/lib · pure TypeScript · offline · no LLM]
      P[normalize<br/>Tamil/Devanagari → tokens] --> C[commands<br/>finalize · remove · qty · undo · discount · pay]
      P --> S[segment + numbers + units]
      S --> M[matcher<br/>alias → token → Jaro-Winkler/Levenshtein → phonetic]
      C --> B
      M --> B[bill reducer<br/>undo history]
    end
    B --> G[GST engine<br/>integer paise · CGST/SGST · round-off]
    G --> INV[GST tax invoice<br/>print 80mm / A4 · spoken total]
    INV --> H[(localStorage<br/>history · catalog · settings)]
```

**Why there is no LLM in the loop.** Parsing has to be instant, work offline, cost nothing per bill, and give the same result every time. A shop bills hundreds of times a day, and a billing record must not change between runs. The parser is ~1,400 lines of pure, unit-tested TypeScript:

- **Normalisation:** Tamil and Devanagari digits become ASCII. About 140 Tamil-script and Devanagari words (numbers, units, commands) map to canonical tokens. Splits like `2kg` → `2 kg`, `₹50` and `10%` are handled.
- **Numbers:** digits and decimals; English (`twenty five`, `two hundred fifty`, `one and a half`); Tamil (`oru … pathu`, `arai`, `kaal`, `mukkaal`, `onnara`, `rendara`); Hindi (`ek … das`, `aadha`, `dedh`, `dhai`, `saadhe teen`, `sava`). Words that are also ordinary words (`a`, `to`, `do`) count as numbers only in a quantity context.
- **Segmentation:** splits on commas, `and / um / matrum / aur / plus / then`, and on a number that begins a new item. It handles quantity before *or* after the item. If a phrase has no separators, a small dynamic-programming pass splits it into the fewest catalog items (`sugar aavin milk maggi` → 3 items).
- **Matching:** exact alias → token coverage (recall × precision) → Jaro-Winkler + Levenshtein → an Indian-English phonetic key (`shugar`→`sgr`, `biskut`→`bskt`, `aavin`/`avin`). Scores ≥ 0.85 are added automatically; 0.6–0.85 shows *Did you mean* with the top 3 alternatives; < 0.6 shows *Not found*. When two items score almost the same, the app asks instead of guessing.
- **Unit conversion:** `250 gram` of a per-kg item → 0.25 kg; `1 litre` of Aavin 500 ml → 2 packets; `dozen` → 12.
- **Best of N:** the browser recogniser returns up to 5 transcripts. Every one is parsed, and the one that matches the catalog best wins.

**GST maths (exact).** All money is in integer paise with one round-half-up division per value, so there is no floating-point drift. Prices are GST-inclusive MRP by default; this can be switched in Settings. Per line, `CGST = SGST = round(amount × rate / (2 × (100 + rate)))` and `taxable = amount − CGST − SGST`, so every line adds back to the MRP exactly. A bill discount is applied **before** the tax split, spread across lines in proportion to their amounts (largest remainder, so the shares sum exactly). The grand total is rounded to the nearest rupee and the difference is shown as round-off. GST slabs follow GST 2.0 (0 / 5 / 18 / 40 %, from 22 Sep 2025); 12 % is still supported.

```
src/lib/        normalize · numbers · units · fuzzy · matcher · commands · parser · bill · gst · words · invoice · csv
src/data/       catalog.ts (67 TN kirana items, Tamil names, 4–17 aliases each) · samples.ts
src/hooks/      useVoice.ts (Web Speech + Sarvam recorder + AnalyserNode level meter)
src/components/ VoicePanel · BillPanel · PaymentModal · InvoiceView · HistoryModal · CatalogModal · HelpOverlay · …
server/         index.ts (Express: static app + /api/config + /api/stt) · sarvam.ts (shared proxy logic)
api/            stt.ts · config.ts — the same logic as Vercel serverless functions
tests/          216 Vitest cases
```

## Dependencies and fallback plan

| Layer | Primary | Fallback |
|---|---|---|
| Speech-to-text | Sarvam AI `saaras:v4` (when a key is set) | Browser Web Speech API (no key) → **typed text and sample chips** (any browser, no mic) |
| Understanding | Deterministic parser (runs in the browser, works offline) | n/a: it has no external dependency |
| Billing / GST / invoice | Pure TypeScript, in the browser | n/a |
| Storage | `localStorage` (catalog, history, settings, open bill) | In-memory if storage is blocked |
| Spoken total | `speechSynthesis` with a Tamil / Hindi voice | English voice reading “Mottham 245 rupees” → silent |

Handled failure cases: Firefox has no Web Speech → banner *“Use Chrome or Edge for voice”* (typing still works). Mic permission denied → clear message. No microphone → message. Speech service offline → message suggesting Sarvam or typing. Sarvam error → toast; the app falls back to browser speech if the key is missing. Insecure origin → message.

**Roadmap:** on-device **IndicConformer** ASR, so voice works fully offline on low-end Android, plus syncing with the full Kaasa POS (stock, credit ledger, multi-device, e-invoicing). See [kaasa.vektorlabs.in](https://kaasa.vektorlabs.in).

## Tests

```bash
npm test        # 216 tests, 5 files — all passing
```

The tests cover: every number-word set (English, Tamil transliterated, Tamil script, Hindi, Devanagari, digits); Tamil-script and Devanagari sentences; mixed-language multi-item sentences; quantity before and after the item; unit conversion; fuzzy mis-hearings; every voice command; low-confidence and not-found handling; choosing among recogniser alternatives; GST and rounding edge cases (inclusive and exclusive, 0/5/12/18/40 %, discount allocation, round-off up and down, slab totals); Indian number formatting and amount-in-words; CSV import; and the full voice flow (speak → correct → discount → finalize → pay → ₹144.00).

## Deploy to Vercel (optional live link)

`vercel.json` builds the Vite app into `dist/`, and `api/stt.ts` / `api/config.ts` reuse `server/sarvam.ts`. Import the repo in Vercel, optionally add `SARVAM_API_KEY` as an environment variable, and deploy.

## Credits

Built during the **Scaler × Wispr Flow “Build for Bharat”** hackathon by **Vektor Labs** (Vektor Technologies). Kaasa is our voice-first, offline-first GST billing and POS product for Indian small retailers: [kaasa.vektorlabs.in](https://kaasa.vektorlabs.in).
