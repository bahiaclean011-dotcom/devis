# Bahia Clean · Outil de devis et tarification · prototype v1

High-fidelity interactive prototype, built 2026-12-24 at Soufiane's request (brief "BAHIA CLEAN — Pricing & Quotation Management System").
**Local only. Not deployed.** All customers, quotes, rules and prices are fictional demonstration data. The real pricing method still has to be collected from the founder and validated.

## Open it
Static files, no build step. In this folder:
```
python3 -m http.server 8745
```
Then open http://localhost:8745 (or the "bahia-devis" preview in Claude Code).
Switch roles in the sidebar (desktop) or in the top bar (mobile). "Réinitialiser la démo" restores the demo data.

## Files
| File | Contents |
|---|---|
| `index.html` | App shell: sidebar, top bar, mobile tab bar |
| `assets/data.js` | Demo data: catalogue, ~56 pricing rules, settings, users, customers, quotes, assessments |
| `assets/engine.js` | Pricing engine: rule matching, conflicts, missing rates, incompatibilities, assessment decision, costs and margin |
| `assets/app.js` | Routing, roles, dashboard, quotes, quote profile, customers |
| `assets/wizard.js` | 9-step "Nouveau devis" workflow and the customer quote document |
| `assets/admin.js` | Assessments, catalogue, pricing rules (editor, consistency check, tester, settings) |
| `assets/style.css` | Design system (brand turquoise #52B6BC, Montserrat / Open Sans) |

Data is kept in the browser (`localStorage`, key `bahiaClean.devisProto.v1`). Nothing is sent anywhere.

## What is real and what is simulated
- Works: calculations, rules, statuses, versions, assessments feeding the quote, saving, duplicating, PDF through the browser's print.
- Simulated (labelled "Simulé"): sending by WhatsApp or e-mail, requesting photos from the customer. Photos added stay in the browser.
- Not built (as asked): backend, login, real roles, integrations.

## Still needed before real development
- The founder's real pricing method (prices, minimums, hours per m², product costs, margin targets).
- Company legal details for the document (address, ICE, RC, VAT status): placeholders for now.
- Confirmation of the VAT rate applied (set to 20 %, marked "à confirmer").
