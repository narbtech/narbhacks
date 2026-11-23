# Seller shipping restrictions: evidence (read 2026-11-23)

Rules are in `catalog/data/ship-rules.ts`. All are one seller's own policy (`retailerId` set). Only 2 of 20 sellers gave a readable page that states per-state shipping limits.

## Captured

### KYGUNCO (`kygunco`)
Page: https://www.kygunco.com/page/shipping-policy, title "Shipping Policy | Easy, Safe, and Fast Delivery".
- `ammunition`, restricted: AK, HI (page: cannot ship ammunition to Hawaii, Alaska, Guam, Virgin Islands, Puerto Rico).
- `ammunition`, ships-to-ffl: CA, MA, NY (page: ammunition must ship to an FFL dealer in these states).
- `firearm.handgun`, `firearm.rifle`, `firearm.shotgun`, ships-to-ffl, all states (page: all firearms must ship to an FFL dealer).
Not captured:
- CT, IL, NJ, RI "require documentation before ammunition can ship" (page says "including, but not limited to"): a condition, not a refusal; no tag fits.
- $50 surcharge to HI, AK, Guam, Virgin Islands, Puerto Rico: a fee, not a restriction.
- Territories (Guam, Virgin Islands, PR, APO/FPO): not states in the app.
- Generic line that the buyer must know their own state's laws and may owe return shipping and restocking if a gun is not legal there.

### Target Sports USA (`target-sports-usa`)
Pages: https://www.targetsportsusa.com/pages/gun-ammo-laws, title "Gun Ammo Laws – Target Sports USA" (state table); https://www.targetsportsusa.com/pages/shipping, title "Shipping Policy Page – Target Sports USA".
- `magazine.over-10`, restricted: CA, CT, IL, MA, MD, NJ, NY (7 states; each row says "No ammunition magazines and feeding devices over 10 rounds").
- `magazine.over-15`, restricted: CO (row says over 15 rounds; the limit is exactly the tag's threshold).
- `ammunition`, restricted: AK, HI (no direct sale; ships to a freight forwarder the customer chooses), DC (row says "No ammunition sales").
- `ammunition`, ships-to-ffl: CA (must ship to an FFL dealer). The City of Los Angeles detail is in the summary.
- `firearm.handgun`, `firearm.rifle`, `firearm.shotgun`, ships-to-ffl, all states (shipping page: firearms must ship to a licensed FFL dealer).
Not captured:
- NY ammunition: the page contradicts itself (the state row says NY residents can receive shipments only if active law enforcement or an FFL holder; the NY section says non-exempt buyers get a "participating dealer" program). Left out.
- Permit or license conditions for ammunition (CT permit or ammunition certificate, IL FOID, MA LTC, NJ FPID): conditions, not refusals; no tag.
- A bullet above the state table, "No ammunition magazines and feeding devices over 10 rounds", with no state attached: not used.
- Shipping page: no shipments to AK, HI, Puerto Rico, APOs or PO boxes for all orders (AK and HI are already covered for ammunition; other items have no tag mapping beyond that); ammunition and non-firearm items ship lower 48 only.

## Read but not captured

### Bud's Gun Shop (`buds-gun-shop`)
Pages: https://www.budsgunshop.com/info-center (help index, links to PDFs), https://www.budsgunshop.com/static/pdfs/restrictions_by_state.pdf, https://www.budsgunshop.com/static/pdfs/nfa_state_restrictions.pdf.
- `restrictions_by_state.pdf` has no date on it; its file properties show creation in April 2013. It lists, by state, items it will not ship (for example no ammunition to AK, DC, HI, MA; no handguns and no semi-automatic rifles to MA; no magazines over 15 to NJ), mixed with summaries of state law. Its limits differ from other sellers' current pages (for example NJ 15 rounds), so nothing was taken from it: too old to present as the seller's current policy. Not captured: all of it.
- `nfa_state_restrictions.pdf` (file properties: October 2018) is a table of whether suppressors, SBR, SBS and others are legal in each state. It is a statement of law, not a shipping policy, so it was not captured (this task does not record `prohibited`).
- Per-state PDFs (alaska_restrictions.pdf and others) were not opened (page limit).
- Also not captured from the PDF: no tag for pepper spray, "adjustable stocks" (unclear category), "high capacity" without a number, Chicago/Cook County (local), NY counties (local), roster rules.

### Sportsman's Warehouse (`sportsmans-warehouse`)
Pages: https://www.sportsmans.com/shipping ("Shipping FAQs - Buy Online, Ship-to-Store"), https://www.sportsmans.com/local-firearm-dealer-shipping-program. No state list. Says firearms ship to a chosen store or partner FFL, only 50 states, AK/HI home orders by express only, and "where allowed by law" for ammo and accessories. Nothing state-specific to capture.

### Academy (`academy`)
Page: https://www.academy.com/shipping-returns. A free-shipping footnote says Academy does not ship to Alaska, California, Hawaii or outside the continental US. It is a general statement not tied to an item category, so no tag fits: not captured. The help page (/help/shipping-options) returned a robot-check page; host not used further.

### Primary Arms (`primary-arms`)
Pages: /faq, /help-center, /itar-shipping-restrictions. Only export rules and a ban on sales to US territories. Nothing per state. Export rules and territories: not captured.

## No readable policy page
- `brownells`: home page 403.
- `midwayusa`, `opticsplanet`, `basspro`, `cabelas`, `guns-com`: robots.txt or pages return Access Denied or Cloudflare block.
- `grabagun`, `rainier-arms`: Cloudflare "Just a moment" challenge.
- `euro-optic`: Vercel security checkpoint (429).
- `palmetto-state-armory`, `scheels`, `lucky-gunner`: home page 403.
- `sgammo`: home page did not load (redirect to a host not allowed).
- `natchez`: home page is an empty 7.8 KB JavaScript shell with no links.

## Local restrictions seen, not captured
Los Angeles city (Target Sports USA; in a summary only), Chicago and Cook County, six New York counties (Bud's PDF, not used).
