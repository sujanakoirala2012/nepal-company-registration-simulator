# Nepal Company Registration Simulator

**Practise registering a private limited company in Nepal, step by step, before you do it for real.**

A browser-based simulator of the Office of the Company Registrar (OCR) online registration system. It is made for **educators** who teach company law and business registration, **students**, and **professionals** (lawyers, accountants, consultants, founders) who want to learn how the system works. You type your own practice details. The simulator checks them against the rules, explains anything that is wrong, and writes the Nepali documents the portal asks for from what you entered.

It is plain HTML, CSS and JavaScript. There is no build step, no server code and no network calls. Your entries stay in your browser.

> Practice tool. It is not affiliated with the Office of the Company Registrar and it is not the real portal.

## Who it is for

- **Educators:** run a class through the full registration flow without a live portal or real data. Learners get a clear prompt for every rule they break, and there are no scores to manage.
- **Students:** see how the account, name reservation, registration, post-registration and three-month steps connect.
- **Professionals:** rehearse the portal and draft the Nepali application, MOA, AOA, minutes and register before a real filing.

## What you can do

1. **Plan a practice company.** Number of founders, nationality, profit or not-for-profit, group membership, business sector and office.
2. **Phase 1, account and name reservation.** Create an account, reserve a name, pick the company type and objectives, verify the company email.
3. **Phase 2, company registration.** Nine steps: general information, branch, objectives, capital, shareholders and directors, legal practitioner, generated documents, upload, fee, review and certificate.
4. **Phase 3, post-registration.** Initial update and share allotment: decision, auditor, payments, share numbers, registers.
5. **Phase 4, three-month update.** Change the registered office, check for lateness, submit, pay and collect the signed letter.
6. **Document Studio.** Application, MOA, AOA, board and AGM minutes, share register and OCR cover letter in Nepali Unicode. Download as .DOC or .TXT, print, or add to "My files" and attach inside the portal.

## How the checks work

There is no script and no sample data. Every check runs on what you entered:

- Your **plan** decides which company type is correct. Two Nepali founders and "sole ownership" gets a prompt.
- **Share arithmetic** is checked: issued capital against authorised capital, paid-up against issued, whole shares at the face value, shares allocated to founders, continuous share-number ranges.
- **Documents** are checked: the wrong document in a slot, a citizenship copy that does not belong to the shareholder, a generated document that still has empty fields, a file that is out of date because you changed your entries afterwards.
- **Names** are checked against a small fictional practice registry (identical names, similar names, black-listed words).
- **Dates** run from your registration date on a simulated clock.

When something is wrong, the portal shows a **prompt** that explains the rule and, where known, cites the section of the Companies Act, 2063. There are no scores and no points. Hints are free.

## Run it

Open `OCR_Simulation_Start_Here.html` in a browser. Or serve the folder:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Then visit `http://localhost:8765/`.

## Files

| File | Purpose |
| --- | --- |
| `OCR_Simulation_Start_Here.html` | Plan form and phase list |
| `OCR_Simulation_Phase1_...html` to `Phase4_...html` | The four portal phases |
| `generator.html` | Document Studio |
| `ocr_core.js` | Shared browser store, practice objectives list, fictional registry |
| `docgen.js` | Nepali document engine (builds each document from the stored entries) |
| `index.html` | Redirects to the Start page |

Phases pass data to each other through `ocr_core.js` (local storage key `ocr_sim_v2`). "Clear all practice data" on the Start page removes it.

## Limits you should know

- This is **not** the real OCR portal. Screens were rebuilt from the OCR training videos (2024) and the live portal may have changed.
- Only the first registration fee slab (capital up to Rs 1,00,000) is confirmed. Other slabs and fine amounts are not official figures.
- The objectives list, registered companies, black-listed words and offices are fictional training data.
- Statutory limits and section numbers marked `CHECK` in the code were not confirmed against the official text. Check them before relying on them.
- Generated documents are practice drafts. Check every clause against the Companies Act, 2063 and the current OCR forms before any real filing.
- Do not type real personal data.

## Credits

Conceived by Sujana Koirala. Built together with Claude (Anthropic). The screens were rebuilt from the OCR portal training videos (2024).

## Status

All four phases and the Document Studio were tested in a browser, including the error prompts, script-injection input and one continuous run from Phase 2 to Phase 4 on a single set of practice data. Not yet covered end to end: the late-filing and fine paths in Phases 3 and 4, forfeited shares, and the layout at desktop width. Statutory references marked `CHECK` in the code still need checking against the official text.

## Licence

MIT. See `LICENSE`.
