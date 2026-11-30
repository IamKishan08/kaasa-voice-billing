# Kaasa Voice Billing — 3-minute demo video: script + how to film it

**Goal:** in 3:00, a judge should see one real sale done completely by voice, in Tamil and in Hindi, ending in a correct GST invoice. They should also understand why it works offline and never adds a wrong item. **Show the product more than the slides.**

Live app: https://kaasa-voice-billing.vercel.app/ (Chrome) · Deck: the 10-slide “Build for Bharat” pitch.

---

## 1. The script (3:00)

`VO` = your voiceover. `SAY` = what you say into the mic while the app is listening. Speak each `SAY` line clearly, at normal shop speed, and pause about half a second afterwards so the bill can catch up.

| Time | Picture | Audio |
|---|---|---|
| **0:00–0:12** | Deck slide 1 (title). Optional: 2 s of a real kirana counter first. | **VO:** “Every kirana in India makes hundreds of bills a day — with a queue waiting. This is Kaasa Voice Billing. Speak it, bill it.” |
| **0:12–0:27** | Slide 2 (problem) | **VO:** “Billing apps expect the owner to type English item names, one tap at a time. In the rush, the bill gets skipped — and the GST and sales records go wrong.” |
| **0:27–0:37** | Slide 3 (insight) | **VO:** “But the order is already spoken out loud, in Tamil, in Hindi, in English. So we made voice the input.” |
| **0:37–0:45** | Screen: the live app, Tamil (தமிழ்) selected, empty bill. Cursor moves to the mic. | **VO:** “This is the live app, in Chrome. I tap the mic once and just talk.” |
| **0:45–0:58** | Click mic. Grey live text, then three bill lines slide in. | **SAY:** “ரெண்டு கிலோ சர்க்கரை, ஒரு ஆவின் பால், மூணு பார்லே ஜி” (*rendu kilo sakkarai, oru Aavin paal, moonu Parle-G*) · **VO (after):** “Three items, quantities, prices and GST, from one sentence.” |
| **0:58–1:12** | Sugar row changes to 3 kg, then Parle-G slides out. | **SAY:** “சர்க்கரை மூணு கிலோ பண்ணு” · **SAY:** “பார்லே ஜி வேண்டாம்” · **VO:** “Corrections are voice too — change a quantity, remove an item.” |
| **1:12–1:30** | Payment window, then the GST invoice. Zoom in on the tax summary. | **SAY:** “பில் போடு” … **SAY:** “கேஷ்” · **VO:** “Finalize, say how they paid, and here’s the GST tax invoice: HSN codes, CGST and SGST, round-off, the total in words — and it reads the total out loud.” (Let the app’s spoken total play.) |
| **1:30–1:38** | Close the invoice. Click **हिन्दी**. | **VO:** “Same shop, a Hindi-speaking customer.” |
| **1:38–2:02** | Bill lines appear with Hindi names, then the invoice. | **SAY:** “दो किलो चीनी, एक अमूल मक्खन, आधा किलो प्याज़” · **SAY:** “बिल बना दो” · **SAY:** “यूपीआई” · **VO:** “Devanagari names on the bill and on the invoice. North-Indian staples — Amul, Fortune, rajma, Haldiram — are already in the catalog.” |
| **2:02–2:18** | Slide 6 (engine) | **VO:** “Under the hood there’s no LLM. The browser turns speech into text, and our own parser handles Tamil and Devanagari, fractions like arai kilo and dedh kilo, and misheard words. It’s instant, it works offline, it costs nothing per bill, and it gives the same answer every time.” |
| **2:18–2:34** | Slide 7 (trust) | **VO:** “And it never adds the wrong item silently. If it isn’t sure, it asks ‘Did you mean’ — you just say yes or no. Money is kept in whole paise, and 247 automated tests guard the maths and the languages.” |
| **2:34–2:48** | Slide 8 (Built for Bharat), or the phone view of the app | **VO:** “Ninety-one products with English, Tamil and Hindi names. It works on a phone or a laptop, and it runs with one Docker command.” |
| **2:48–3:00** | Slide 10 (close, QR code) | **VO:** “Kaasa Voice Billing, by Vektor Labs. Scan the code and bill in your own language. Speak it — bill it.” |

**If you run long, cut in this order:** slide 8 → the second correction line → the zoom on the tax summary.

---

## 2. How to record it

### Setup (15 minutes)
1. **Browser:** Chrome, normal window, **zoom 110 %** (Ctrl +), bookmarks bar hidden, other tabs closed. Open the live app and make sure the bill is empty (tap **Clear**, or say “clear bill”).
2. **Notifications off:** Windows Focus Assist / Do Not Disturb on; close WhatsApp Desktop, Slack, etc.
3. **Microphone:** a wired earphone mic or a USB mic held ~15 cm from your mouth. Laptop built-in mics pick up fan noise. Record in a quiet room; soft furnishings help.
4. **Allow the mic once** in Chrome (address-bar mic icon → Allow) *before* you start recording, so the permission pop-up never appears on camera.
5. **Language:** set **தமிழ்** before the Tamil part and **हिन्दी** before the Hindi part (one click on camera is fine — it shows the feature).
6. **Speakers on** (low) for the spoken-total moment, or record system audio (OBS: *Desktop Audio*).

### Screen recording — OBS Studio (free)
- Settings → Video: Base and Output **1920×1080**, **30 fps**. Output: Recording format **MP4**, encoder **x264** (or NVENC), quality “High”.
- Sources: **Window Capture** (Chrome) — or Display Capture if you want the cursor everywhere; **Audio Input Capture** (your mic); **Desktop Audio** (for the spoken total).
- Do a 10-second test recording and listen back: your voice should be clear and louder than the desktop audio.
- Alternatives: Windows **Snipping Tool → Record** (Win+Shift+R) or **Xbox Game Bar** (Win+G) — both fine for a single window.

### Filming the demo
- Record the **app part (0:37–2:02) as one continuous take**. That proves it’s live. If a line is misheard, keep going: the “Did you mean” or correction is part of the story. Re-take only if the bill ends up wrong.
- Speak the `SAY` lines **to the app**, not to the camera: normal speed, short pause at the end. Don’t over-enunciate; it’s built for real shop speech.
- Move the cursor slowly and keep it still when you aren’t clicking. Hover over the bill while it fills so the eye follows.
- Record the **slides separately**: open the deck, press Present, and record each slide for ~15 s with no voice. You add the voiceover in the edit.
- Optional B-roll: 3–5 s of a real shop counter on your phone (ask the owner), or a phone filming the screen with the app open on a phone in a shop.

### Voiceover
- Record the VO lines **separately** (Audacity, or your phone’s voice recorder in a quiet room), one file per row of the table. That makes timing easy in the edit.
- Read slowly and warmly. Smile while you talk; it’s audible. Leave 1 s of silence at the start and end of each file.

### Editing — CapCut (desktop, free) or DaVinci Resolve (free)
1. New project **1920×1080, 30 fps**. Drop the slides and the app take on the timeline in script order.
2. Lay the VO files under the matching pictures. **Keep the real `SAY` audio from the app take** — that’s the proof it’s voice.
3. Add **captions** (CapCut: Text → Auto captions), and fix any Tamil/Hindi words it gets wrong. Burned-in captions help judges watching muted.
4. Background music: optional, very low (−25 dB), and off under the `SAY` lines.
5. Zoom-ins (CapCut “Zoom” keyframes) on the bill lines and the invoice tax table for 2–3 s each.
6. Check the length: **≤ 3:00**. Export **1080p, 30 fps, H.264 MP4, ~10 Mbps**.

### Publish
- YouTube → Upload → visibility **Unlisted** (or Public if the hackathon asks) → title “Kaasa Voice Billing — Speak It, Bill It (Build for Bharat)”. Paste the live link and the repo link in the description.
- Put the YouTube link in the README where it says “Demo video: to be added”, and in the submission form.

### Final checklist before you upload
- [ ] Under 3:00
- [ ] Shows a full sale by voice: speak → fix → finalize → pay → invoice
- [ ] Tamil **and** Hindi both on screen
- [ ] The spoken total is audible
- [ ] No notifications, no personal tabs, no passwords on screen
- [ ] Live link + repo link in the description
