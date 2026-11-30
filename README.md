# Kaasa Voice Billing — *Speak It, Bill It.*

**A voice-first GST billing app for Indian kirana shops. The shopkeeper speaks a sale in Tamil, Hindi, English or a mix of them, and gets a correct GST invoice. No typing needed.**

> Theme: **Livelihoods and small business** · Built during the **Scaler × Wispr Flow “Build for Bharat”** hackathon · Team **Vektor Labs**

- 🌐 **Live app:** https://kaasa-voice-billing.vercel.app/ (open in Chrome or Edge)
- 🎥 **Demo video (3 min):** https://youtu.be/jaD-c5LdWBA
- 🧭 **Full product vision:** [kaasa.vektorlabs.in](https://kaasa.vektorlabs.in)

| Live bill | GST invoice | Phone |
|---|---|---|
| ![Bill](docs/screenshots/bill.png) | ![Invoice](docs/screenshots/invoice.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## The problem

Most small shops in India still bill on paper or by tapping through POS menus, which is slow when there is a queue. Billing apps assume the owner will type English item names, but many shopkeepers would much rather *say* “rendu kilo sugar, oru Aavin milk” or “दो किलो चीनी, एक अमूल मक्खन” in the language they think in. When the shop is busy, the bill gets skipped, GST records go wrong, and the owner loses track of the day’s sales.

## What this prototype does

One flow, end to end, **completely by voice**:

1. **Tap the mic (or press Space) and speak the sale.** Tamil, Hindi, English and mixes all work, in Latin, Tamil or Devanagari script.
2. Kaasa **transcribes** the speech, **parses** quantities, fractions and units, **fuzzy-matches** each item to the shop catalog, and adds bill lines with price and GST. Items it is unsure of are highlighted as *“Did you mean…?”*. Anything it can’t match is shown as *Not found*. **It never silently adds the wrong item.**
3. **Correct the bill by voice:** *“sugar moonu kilo pannu”*, *“चीनी को तीन किलो करो”*, *“remove Parle-G”*, *“मैगी हटाओ”*, *“undo”*, *“10 percent discount”*, *“aama / हाँ”*.
4. **Finish by voice:** *“bill pannu”* / *“बिल बना दो”* / *“total”*, then *“cash”* / *“UPI”* / *“card”*. A proper **GST tax invoice** appears (HSN codes, CGST/SGST summary by slab, round-off, total in words with lakh/crore). The **total is spoken back** in Tamil, Hindi or English, and the invoice **prints** on 80 mm thermal paper or A4.

**91 products** for a south- and north-Indian kirana, each with an English, Tamil and Hindi name and the words people actually say (brand names, transliterations, common mis-hearings). In हिन्दी mode the bill and invoice show Hindi names. North-Indian staples are included: Amul, Fortune sarson tel, rajma, kabuli chana, masoor dal, MDH / Everest masala, hing, Haldiram bhujia, bhindi, palak.

## How to use it — step by step

1. **Open the app in Chrome or Edge** (https://kaasa-voice-billing.vercel.app/, or http://localhost:3000 if you run it yourself). Allow the microphone when the browser asks. On other browsers, use the sample chips or the type box; everything else works.
2. **Pick your language** at the top: **தமிழ்**, **English** or **हिन्दी**. English item names are fine in every mode.
3. **Tap the big mic (or press Space) and say the order.** You can say several items in one breath, with the quantity before or after the item. The mic stays on until you tap it again.
   *“rendu kilo sugar, oru Aavin milk, moonu Parle-G”* · *“दो किलो चीनी, एक अमूल मक्खन, दो मैगी”*
4. **Check the bill.** Green means added. Amber means *Did you mean…?*: say *yes / aama / हाँ* or *no*, or tap the right item. Red means the item isn’t in the catalog and nothing was added.
5. **Fix anything by voice:** *“sugar moonu kilo pannu”*, *“मैगी हटाओ”*, *“undo”*, *“10 percent discount”*. The + / − / bin buttons also work.
6. **Finish:** say *“bill pannu”* or *“बिल बना दो”*, then *“cash”*, *“UPI”* or *“card”*. The invoice opens and the total is read out loud. Choose **Print 80 mm** or **Print A4**.
7. **Set up your shop (once):** the **gear** icon holds the shop name, address, GSTIN and whether prices include GST. The **book** icon holds the catalog: add items with Tamil and Hindi names, or import a CSV.

No mic? Tap a **“Try a sample”** chip, or type what you’d say and press Enter. Both run through the same parser as voice. The **?** icon or the **How to use** button opens these steps inside the app. The same steps are in [docs/HOW_TO_USE.md](docs/HOW_TO_USE.md). The 3-minute demo script and filming guide: [docs/DEMO_VIDEO_SCRIPT.md](docs/DEMO_VIDEO_SCRIPT.md).

## Quick start

```bash
docker compose up --build
```

Then open **http://localhost:3000** in **Chrome or Edge**. **No `.env` file, no API keys, no configuration.**

Without Docker (Node 20+):

```bash
npm ci
npm run build && npm start      # http://localhost:3000
# or, for development with hot reload:
npm run dev                     # http://localhost:5173
```

## What you can say

| Action | Tamil / Tanglish | English | Hindi / Hinglish |
|---|---|---|---|
| Add items | `rendu kilo sugar, oru Aavin milk` · `ரெண்டு கிலோ சர்க்கரை` | `two kilo sugar and one Aavin milk` | `दो किलो चीनी, एक अमूल मक्खन` · `ek kilo rajma` |
| Fractions | `arai kilo thakkali` · `kaal kilo inji` · `onnara kilo` | `half kilo tomato` · `one and half kilo rice` | `आधा किलो प्याज़` · `डेढ़ किलो आलू` · `dhai kilo` · `saadhe teen kilo` |
| Units | `250 gram paruppu` · `oru dozen muttai` | `1 litre milk` (= 2 × 500 ml packets) | `एक दर्जन अंडे` · `एक लीटर सरसों का तेल` |
| Qty after item | `sugar rendu kilo` | `sugar two kilo` | `cheeni do kilo` |
| Change qty | `sugar moonu kilo pannu` | `make sugar 3` · `change sugar to 2` | `चीनी को तीन किलो करो` |
| Remove | `Parle-G vendam` | `remove Parle-G` · `delete sugar` | `मैगी हटाओ` · `Parle-G hatao` |
| Undo / clear | `last item vendam` · `ellam cancel` | `undo` · `clear bill` · `new bill` | `पिछला हटाओ` · `सब हटाओ` · `नया बिल` |
| Discount | `pathu percent kazhivu` | `10 percent discount` · `discount 50 rupees` | `दस प्रतिशत छूट` |
| Confirm a suggestion | `aama` / `illa` | `yes` / `no` | `हाँ` / `नहीं` |
| Finalize | `bill pannu` · `bill podu` · `mudinchidhu` | `total` · `print` · `done` | `बिल बना दो` · `bill karo` |
| Payment | `cash` · `UPI` · `card` | `cash` · `GPay` · `PhonePe` · `card` | `कैश` · `यूपीआई` · `पेटीएम` · `कार्ड` |

The whole sale can be said in one breath: *“rendu kilo sugar, oru Aavin milk, bill pannu, cash”*.

## Architecture

```mermaid
flowchart LR
    Mic[🎙️ Mic / Space] --> WS[Browser speech recognition<br/>Chrome / Edge · ta-IN · en-IN · hi-IN<br/>up to 5 alternatives]
    Chips[Sample chips / typed text] --> P
    WS --> P
    subgraph Parser [src/lib · pure TypeScript · runs in the browser · no LLM]
      P[normalize<br/>Tamil + Devanagari → tokens] --> C[commands<br/>finalize · remove · qty · undo · discount · pay]
      P --> S[segment + numbers + units]
      S --> M[matcher<br/>alias → token → Jaro-Winkler/Levenshtein → phonetic]
      C --> B
      M --> B[bill reducer<br/>undo history]
    end
    B --> G[GST engine<br/>integer paise · CGST/SGST · round-off]
    G --> INV[GST tax invoice<br/>print 80mm / A4 · spoken total]
    INV --> H[(localStorage<br/>history · catalog · settings)]
```

The server is a tiny Express app that serves the built React app (plus `/api/health` for Docker). Everything else, from understanding to GST to the invoice, runs in the browser.

**Why there is no LLM in the loop.** Parsing has to be instant, work offline, cost nothing per bill, and give the same result every time. A shop bills hundreds of times a day, and a billing record must not change between runs. The parser is about 1,450 lines of pure, unit-tested TypeScript:

- **Normalisation:** Tamil and Devanagari digits become ASCII. About 170 Tamil-script and Devanagari words (numbers, units, commands, payment words) map to canonical tokens. The nukta is stripped and chandrabindu is normalised. Splits like `2kg` → `2 kg`, `₹50` and `10%` are handled.
- **Numbers:** digits and decimals; English (`twenty five`, `two hundred fifty`, `one and a half`); Tamil (`oru … pathu`, `arai`, `kaal`, `mukkaal`, `onnara`, `rendara`); Hindi (`ek … das`, `aadha`, `dedh`, `dhai`, `saadhe teen`, `sava`, `paav`). Words that are also ordinary words (`a`, `to`, `do`) count as numbers only in a quantity context.
- **Segmentation:** splits on commas, `and / um / matrum / aur / plus / then`, and on a number that begins a new item. It handles quantity before *or* after the item. If a phrase has no separators, a small dynamic-programming pass splits it into the fewest catalog items. Adjacent pieces that name the same product (“Fortune” + “sarson tel”) are merged back into one line.
- **Matching:** exact alias (English / Tamil / Hindi names) → token coverage → Jaro-Winkler + Levenshtein → an Indian-English phonetic key (`shugar`→`sgr`, `biskut`→`bskt`). Scores ≥ 0.85 are added automatically; 0.6–0.85 shows *Did you mean* with the top 3 alternatives; < 0.6 shows *Not found*. When two items score almost the same, the app asks instead of guessing.
- **Unit conversion:** `250 gram` of a per-kg item → 0.25 kg; `1 litre` of a 500 ml packet → 2 packets; `dozen` → 12.
- **Best of N:** the recogniser returns up to 5 transcripts. Every one is parsed, and the one that matches the catalog best wins.

**GST maths (exact).** All money is in integer paise with one round-half-up division per value, so there is no floating-point drift. Prices are GST-inclusive MRP by default; this can be switched in Settings. Per line, `CGST = SGST = round(amount × rate / (2 × (100 + rate)))` and `taxable = amount − CGST − SGST`, so every line adds back to the MRP exactly. A bill discount is applied **before** the tax split, spread across lines in proportion to their amounts (largest remainder, so the shares sum exactly). The grand total is rounded to the nearest rupee and the difference is shown as round-off. GST slabs follow GST 2.0 (0 / 5 / 18 / 40 %, from 22 Sep 2025); 12 % is still supported.

```
src/lib/        normalize · numbers · units · fuzzy · matcher · commands · parser · bill · gst · words · invoice · csv · names
src/data/       catalog.ts (91 items: English + Tamil + Hindi names, 4–17 aliases each) · samples.ts
src/hooks/      useVoice.ts (Web Speech loop + AnalyserNode level meter)
src/components/ VoicePanel · BillPanel · PaymentModal · InvoiceView · HistoryModal · CatalogModal · HelpOverlay · …
server/         index.ts (Express: serves the app + /api/health)
tests/          247 Vitest cases
```

## Dependencies and fallback plan

| Layer | Primary | Fallback |
|---|---|---|
| Speech-to-text | Browser speech recognition (Chrome / Edge, no key) | **Typed text and sample chips** (any browser, no mic) |
| Understanding | Deterministic parser (runs in the browser, works offline) | n/a: it has no external dependency |
| Billing / GST / invoice | Pure TypeScript, in the browser | n/a |
| Storage | `localStorage` (catalog, history, settings, open bill) | In-memory if storage is blocked |
| Spoken total | `speechSynthesis` with a Tamil / Hindi voice | English voice reading “Mottham 245 rupees” → silent |

Handled failure cases: browser without speech recognition (e.g. Firefox) → banner *“Use Chrome or Edge for voice”* (typing still works). Mic permission denied → clear message. No microphone → message. Speech service unreachable → message, typing still works. Insecure origin → message.

**Roadmap:** an on-device Indic speech model, so voice works fully offline on low-end Android, plus syncing with the full Kaasa POS (stock, credit ledger, multi-device, e-invoicing). See [kaasa.vektorlabs.in](https://kaasa.vektorlabs.in).

## Tests

```bash
npm test        # 247 tests, 6 files — all passing
```

The tests cover: every number-word set (English, Tamil transliterated, Tamil script, Hindi, Devanagari, digits); Tamil-script and Devanagari sentences; Hinglish; mixed-language multi-item sentences; quantity before and after the item; unit conversion; fuzzy mis-hearings; every voice command in Latin, Tamil and Devanagari; low-confidence and not-found handling; choosing among recogniser alternatives; GST and rounding edge cases (inclusive and exclusive, 0/5/12/18/40 %, discount allocation, round-off up and down, slab totals); Indian number formatting and amount-in-words; CSV import; that every product has a Hindi name; and full voice flows in Tamil and in Hindi (speak → correct → finalize → pay → invoice total).

## Deploy to Vercel

`vercel.json` builds the Vite app into `dist/` and serves it as a single-page app. Import the repo in Vercel and deploy; no environment variables are needed. Every push to `main` redeploys.

## Credits

Built during the **Scaler × Wispr Flow “Build for Bharat”** hackathon by **Vektor Labs** (Vektor Technologies). Kaasa is our voice-first, offline-first GST billing and POS product for Indian small retailers: [kaasa.vektorlabs.in](https://kaasa.vektorlabs.in).
