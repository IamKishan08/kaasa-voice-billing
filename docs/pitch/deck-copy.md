# Kaasa Voice Billing — Pitch Deck Copy (10 slides, 3 minutes)

**Sources & [CHECK] items**
- Product facts: `README.md`, `src/data/catalog.ts`, `src/data/samples.ts`. Sarvam is removed everywhere; speech = browser recognition + typed/sample fallback.
- Market numbers come from the v9 deck: 1.67 crore GST-registered businesses (GSTN, June 2026) and 6.5 crore small unincorporated businesses (MoSPI 2022-23). **[CHECK]** Re-confirm both against the original sources before presenting.
- **[CHECK]** README says "more than a crore small retail shops" with no source. Slide 2 uses the v9 figures instead.
- **[CHECK]** "230+ tests": README says 216. Confirm the final count after the Hindi catalog tests land.
- **[CHECK]** Hindi catalog item count and brand list (Amul, Haldiram, Fortune, MDH, Everest...). Confirm what ships before showing it on slides. Slide 4 uses only phrases the parser already handles.
- **[CHECK]** Time saved per bill (slide 9) is our estimate, not measured. Time a real counter bill or keep the "estimate" label.
- **[CHECK]** Slide 5 demo sequence: run it live on the final build and confirm the total (README's test flow gives ₹144.00 on its own sample items).
- **[CHECK]** The v9 deck's "97.1% accuracy on 374 orders" was for the Gemini build. Do NOT reuse it here. Re-benchmark the deterministic parser, or leave the number out.
- Live link and repo URLs are taken from the brief. Generate the QR from the live link.

---

## Slide 1 — Title
**Headline:** Kaasa Voice Billing: Speak It, Bill It.
**Body:**
Say the sale in Tamil, Hindi or English. Get a GST invoice.
Team Vektor Labs · Scaler × Wispr Flow "Build for Bharat"
kaasa-voice-billing.vercel.app
**Visual:** Large wordmark and tagline, a mic icon with a waveform turning into a bill line. Live-link text plus a small QR code in the corner. Soft warm background; no stock photos.
**Speaker notes:** Hi, we're Vektor Labs. We built Kaasa Voice Billing for small shops. You say the sale out loud, and you get a proper GST invoice. Let me show you why that matters.

## Slide 2 — Problem
**Headline:** The counter rush beats the keyboard
**Body:**
1.67 crore GST-registered businesses must bill correctly. [CHECK]
Another 6.5 crore small businesses run on speed. [CHECK]
In a queue, bills get skipped, so GST and sales records go wrong.
**Visual:** Two big numbers (1.67 cr, 6.5 cr), with an illustration of a busy kirana counter and a customer queue. A small paper-bill-with-a-cross icon at the bottom.
**Speaker notes:** Billing software assumes the owner has a free hand and types English item names. At a busy counter that's not true. So the bill gets skipped, or the total is guessed, and the shop's tax and sales records go wrong.

## Slide 3 — Insight
**Headline:** Shopkeepers already say the order aloud
**Body:**
"Rendu kilo sugar, oru Aavin milk."
The customer speaks. The shopkeeper repeats it.
Voice should be the input, not an extra feature.
**Visual:** Speech bubbles in Tamil script, Devanagari and English over the counter illustration, with an arrow from the bubbles into a bill. Keep it text-light.
**Speaker notes:** The order is already spoken, in the shopkeeper's own language, often mixed with English. We didn't add voice as a feature. We made it the way you bill. Speaking is the only input you need.

## Slide 4 — Solution
**Headline:** One sale, four steps, all by voice
**Body:**
1. Speak: "do kilo cheeni, ek Maggi" / "ரெண்டு கிலோ சர்க்கரை"
2. Fix: "sugar moonu kilo pannu" / "Parle-G hatao"
3. Finish: "bill pannu" / "bill bana do"
4. Pay: "cash", "UPI" or "card", then a GST invoice
**Visual:** Four-step horizontal flow with the `bill.png` screenshot behind step 1 and `invoice.png` at step 4. Phrases shown as speech chips in the three scripts.
**Speaker notes:** You speak the items, correct them by voice, say "bill pannu", and say how the customer paid. The GST invoice appears, the total is read out loud, and it prints on 80 mm paper or A4. The shopkeeper never needs to type.

## Slide 5 — Live demo moment
**Headline:** Watch a bill built in one breath
**Body:**
"Rendu kilo sugar, oru Aavin milk, moonu Parle-G"
"Sugar moonu kilo pannu" → "10 percent discount"
"Bill pannu" → "Cash" → total spoken aloud
Try it: scan the QR.
**Visual:** Large QR code and live link on the right. Left: the three demo lines as numbered cards, each with a small screenshot (`bill.png`, `invoice.png`). Add a note: "no mic? tap a sample chip".
**Speaker notes:** This is the exact sequence we'll run. I add three items, fix the sugar quantity, apply a discount, and finalize. The invoice comes up and the total is spoken back. If you scan the code, you can try it on your phone right now.

## Slide 6 — How it understands
**Headline:** Our own parser, not an LLM
**Body:**
Browser speech → normaliser → numbers and units → fuzzy and phonetic matcher → bill → GST engine.
Instant. Works offline. Free per bill. Same answer every time.
**Visual:** Left-to-right pipeline diagram, six boxes, with "Tamil / Devanagari" under the normaliser and "Jaro-Winkler + phonetic" under the matcher. A small badge: "runs in the browser, no server call to parse".
**Speaker notes:** The browser turns speech into text. Our parser then handles Tamil and Devanagari words, fractions like "arai kilo", and units, and matches each item to the catalog even when it's misheard. We chose not to use an LLM. A shop bills hundreds of times a day, so it needs to be instant, free, and give the same result every time.

## Slide 7 — Trust and correctness
**Headline:** It never adds the wrong item silently
**Body:**
85% or more: added automatically.
60–85%: "Did you mean…?" Answer yes or no by voice.
Under 60%: "Not found".
GST in integer paise. 230+ automated tests.
**Visual:** Three-lane confidence graphic (green / amber / grey) with a screenshot of a "Did you mean…?" prompt. A tick row below: "No float drift · CGST/SGST split · discount before tax · round-off".
**Speaker notes:** A wrong item on a bill is worse than a slow one, so we're strict. High confidence is added; medium asks you; low says not found. Money is kept in whole paise, so totals never drift, and over 230 automated tests cover numbers, languages, and GST edge cases.

## Slide 8 — Built for Bharat
**Headline:** Tamil, Hindi, English, and the mix
**Body:**
Latin, Tamil and Devanagari script, even in one sentence.
Tamil and North-Indian kirana catalogs. [CHECK item count]
Big touch targets. Phone and laptop. Parsing and billing work offline.
One command: docker compose up --build.
**Visual:** Three language cards (தமிழ் / हिन्दी / English), each with example items (Aavin, Amul, Haldiram, Fortune oil), above a row of icons: phone, laptop, offline, Docker. Use `mobile.png`.
**Speaker notes:** A Hindi-speaking shopkeeper gets the same experience as a Tamil one, with Devanagari names for items like Amul, Haldiram, and rajma. It works on a phone or laptop, parsing and billing run offline, and anyone can start it with one Docker command and no API keys.

## Slide 9 — Impact and what's next
**Headline:** Faster bills now, a full POS next
**Body:**
For kirana owners, their staff, and their GST records.
Bill time, estimated: about 1 minute typed, about 15 seconds spoken. [CHECK]
Next: on-device Indic speech, stock, credit ledger, more languages.
**Visual:** Left: a simple before/after time bar labelled "estimate". Right: roadmap arrow from "Voice Billing prototype" to "Kaasa POS" with four milestones.
**Speaker notes:** The time numbers are our estimates, and we'll measure them in a pilot. The prototype is the front door to Kaasa, our offline-first POS. Next we add on-device Indic speech so voice works with no internet at all, then stock, credit ledger, and more languages.

## Slide 10 — Close
**Headline:** Speak It, Bill It.
**Body:**
Try it today, then pilot it in a real shop.
Vektor Labs (Vektor Technologies)
kaasa-voice-billing.vercel.app · github.com/IamKishan08/kaasa-voice-billing · kaasa.vektorlabs.in
**Visual:** Echo of slide 1: wordmark, tagline, QR code and three links. Team name in the footer.
**Speaker notes:** Our ask is simple. Scan the code, try a bill in your own language, and tell us where it fails. We'd like to take this into real shops next. Thank you. Speak it, bill it.
