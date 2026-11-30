# How to use Kaasa Voice Billing

The same steps are inside the app: tap **How to use · what to say**, or the **?** icon.

## Before the first bill (once)

1. **Open the app in Chrome or Edge**: https://kaasa-voice-billing.vercel.app/ (or http://localhost:3000 if you run it with Docker). Voice works on a laptop or an Android phone.
2. **Allow the microphone** when the browser asks. If you clicked “Block”, click the mic / lock icon in the address bar → Allow → reload.
3. **Set up your shop:** tap the **gear** icon and enter your shop name, address, GSTIN and phone. Leave “prices include GST” on if your prices are MRP.
4. **Check the catalog:** tap the **book** icon. There are 91 common kirana items, each with an English, Tamil and Hindi name. Edit prices, add your own items, or import a CSV (`name,nameTa,nameHi,aliases,unit,price,gstRate,hsn`). In “What people say”, add the words your customers actually use.

## Every bill

1. **Pick the language** at the top: **தமிழ்**, **English** or **हिन्दी**. English item names work in every mode. In हिन्दी mode the bill and invoice show Hindi names.
2. **Tap the big mic** (or press **Space**). It turns orange and pulses while it listens, and stays on until you tap it again.
3. **Say the order** naturally. You can say several items in one breath, with the quantity before or after the item:
   - Tamil: “rendu kilo sugar, oru Aavin milk, moonu Parle-G”
   - Hindi: “दो किलो चीनी, एक अमूल मक्खन, आधा किलो प्याज़”
   - English: “one and half kilo rice and 250 gram toor dal”
4. **Check the bill.** The “What I understood” chips and the bill lines are coloured:
   - **Green**: added.
   - **Amber**: “Did you mean…?” Say **yes / aama / हाँ** to keep it, **no / illa / नहीं** to drop it, or tap the right item.
   - **Red chip**: not in the catalog, so nothing was added. Add the item in the catalog, or say it another way.
5. **Fix anything by voice:**
   - Change quantity: “sugar moonu kilo pannu” · “चीनी को तीन किलो करो” · “make sugar 3”
   - Remove: “Parle-G vendam” · “मैगी हटाओ” · “remove Parle-G”
   - Undo the last change: “undo” · “पिछला हटाओ”. Clear the bill: “clear bill” · “सब हटाओ”
   - Discount: “10 percent discount” · “discount 50 rupees” · “दस प्रतिशत छूट”
   - Or use the **+ / − / bin** buttons on each line.
6. **Finish:** say “bill pannu” · “बिल बना दो” · “total”. Then say the payment mode: “cash” · “UPI” / “GPay” / “PhonePe” · “card”. (Or tap **Finalize bill** and pick a mode.)
7. **The GST invoice opens** and the total is read aloud. Tap **Print 80 mm** (thermal receipt) or **Print A4**, then **New bill**, or just start speaking the next order.

## Other things

- **Today’s sales:** the clock icon shows every saved bill and today’s total. Tap a bill to reopen or reprint its invoice.
- **No mic, or a browser without voice (e.g. Firefox)?** Tap a **Try a sample** chip, or type what you’d say and press Enter. Both use the same understanding as voice.
- **Keyboard:** Space = mic on/off · Enter = add typed text · Esc = close a window.
- **Offline:** once the page has loaded, billing, GST and invoices work without internet. Chrome’s voice recognition needs internet; typing works either way.
- **Your data** (catalog, bills, settings) stays in this browser on this device.
