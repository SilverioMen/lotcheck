# LotCheck

A public look-up that tells you whether a medicine product and batch (lot) number
appear in an official alert about falsified, substandard, recalled, diverted or
unregistered medicines. Two sources: WHO Medical Product Alerts and NAFDAC (Nigeria)
public alerts. It is built for pharmacists, distributors, online pharmacies, NGOs buying
medicines and the public, especially in low and middle income countries, where WHO
estimates that about 1 in 10 medical products is substandard or falsified.

LotCheck is an open agentic website: the page works on its own, it has an optional
assistant that runs in the visitor's browser on the visitor's own AI key, and other
agentic websites can call its network to check a batch from their own assistant.

This folder also holds **Demo Pharmacy (fictional)**, a small marketplace that shows a
site asking LotCheck before a seller can publish a listing.

## What it says, and what it never says

The verdict is computed by code (`site/js/lotcheck-core.js`), never by a model:

1. **Matches an official alert**: the product name and the batch both match a batch
   listed in an alert.
2. **Product named in an official alert, batch not listed**: compare the packaging
   with the alert, and report to the national regulator if in doubt.
3. **No alert found in these sources**: always with the line that this is NOT proof the
   product is genuine, since these alerts cover only reported cases.

Each verdict names its source(s) (WHO, NAFDAC Nigeria), and each result card shows the
alert's source and kind (falsified, substandard, recalled, diverted, unregistered), in
English and French.

Rules:

- Batch numbers: case, spaces, dashes and dots are removed, then the match must be
  exact. No fuzzy batch matching. A batch that WHO lists as not legible or "all
  batches" (no number) never matches; its note is shown with the product.
- Product names: a whole word of the product name, brand or active ingredient, case
  and accents ignored. Dosages and dosage forms ("500mg", "capsules") are ignored.
- A batch number found under a different product is pointed out, without changing the
  verdict.
- Every result cites the source, the alert number, its date, the official page and,
  for WHO, the PDF (NAFDAC publishes pages only).
- LotCheck never says a medicine is safe or authentic and gives no medical advice. It
  points to the national medicines regulatory authority or pharmacovigilance centre.

## Data sources and licence notes

- **WHO Medical Product Alerts** (World Health Organization), structured from the
  official alert pages and PDFs. The content belongs to WHO; every result links back to
  the official alert page and PDF. List of alerts:
  https://www.who.int/teams/regulation-prequalification/incidents-and-SF/full-list-of-who-medical-product-alerts
- **NAFDAC public alerts** (National Agency for Food and Drug Administration and
  Control, Nigeria), structured from the official NAFDAC alert pages, 2024 to 2026. The
  content belongs to NAFDAC; every result links back to the official alert page.
  https://nafdac.gov.ng/

LotCheck is an independent prototype and is **not affiliated with or endorsed by WHO or
NAFDAC**. Always read the official alert.

`scripts/build-data.mjs` (Node 22+, no dependencies) merges the records in
`../who-data/records/NNN.json` and `../natl-data/nafdac/records/NNN.json` into
`site/data/alerts.json`, each alert with its `source`, and a coverage summary per source
and in total (alerts, products, batches, countries, date range, build date). From WHO it
leaves out notices, duplicates and records with no products. From NAFDAC it keeps only
medicines, vaccines and medical devices that are falsified, substandard, recalled,
diverted or unregistered. It never changes the records. When a WHO record has no date,
the date in its page address is used and marked `date_derived`.

```shell
node scripts/build-data.mjs
```

## Run it

From this folder, with Node 22 or newer. `SKILL` is the agentify-website skill folder
of the agentic-web repository (here `../ext/agentic-web/skills/agentify-website`).

```shell
SKILL=../ext/agentic-web/skills/agentify-website
node $SKILL/scripts/serve_site.mjs site --port 8080 --open-as 127.0.0.1
node $SKILL/scripts/serve_site.mjs demo-pharmacy --port 8081 --open-as localhost
```

Open http://127.0.0.1:8080/ (LotCheck) and http://localhost:8081/ (Demo Pharmacy).
The two sites use two host names on purpose: on one host name, the runtime's saved key
cookie would reach the other site. Do not open the pages from disk: browsers do not run
JavaScript modules from `file://`.

The LotCheck form works with no AI key. To try an assistant, open **AI model
settings** under the chat, add your own key (use one with a low spending limit), and
try a sample query such as "Is HEALMOXY batch H02605 in an official alert?". The assistant
sends your messages, and the page data it reads, to the LLM provider you choose.
Afterwards, select **Delete setup** under **Advanced settings (optional)** and close the
tab: the tab keeps using the key until it is closed.

### Build and test

```shell
node $SKILL/scripts/build_network.mjs site/lotcheck.hocon --manifest site/agent-manifest.json --check
node $SKILL/scripts/build_network.mjs demo-pharmacy/demo_pharmacy.hocon --manifest demo-pharmacy/agent-manifest.json --check
node --test "site/tests/*.test.mjs"
node --test "demo-pharmacy/tests/*.test.mjs"
```

Conformance check (with both servers running; the page check needs Chrome):

```shell
node ../ext/agentic-web/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site
node ../ext/agentic-web/conformance/check_site.mjs http://localhost:8081/ --local-site
```

## Files

```text
scripts/build-data.mjs     merges the WHO records into site/data/alerts.json
site/                      LotCheck
  index.html, styles.css   the page (EN/FR toggle for the main texts)
  js/lotcheck-core.js      the verdict rules (pure functions, shared by page, bridge, tests)
  js/alert-data.js         loads data/alerts.json
  js/i18n.js               English and French texts, where to report
  js/app.js                the page object App.page: form, result panel, coverage
  data/alerts.json         generated data file
  site-actions.js          the page's actions for the assistant
  site.js                  mounts the assistant
  lotcheck.hocon           network source; lotcheck.network.json is generated
  agent-manifest.json, links.json, agent-mcp.json, .well-known/   public files
  bridge/                  bridge-actions.js (shared reads); the rest is generated
  runtime/                 browser runtime, copied unchanged from the skill
  tests/                   Node tests with the real runtime and a scripted model
demo-pharmacy/             Demo Pharmacy (fictional), same layout
  js/marketplace.js        the page object: draft, LotCheck record, publish rules, listings
  js/lotcheck-link.js      LotCheck's addresses and the page's direct call to its bridge
```

## The networks

**LotCheck** (`http://127.0.0.1:8080/lotcheck` locally): two agents. The front agent,
`lotcheck_assistant`, has five site actions and delegates to `report_helper`:

| Action | Effect | Wraps |
| --- | --- | --- |
| `get_lotcheck_state` | read | coverage, where to report, the page's form and result |
| `check_lot` | read | `App.page.checkLot` → `LotCheck.check` |
| `search_alerts` | read | `App.page.searchAlerts` → `LotCheck.search` |
| `get_alert` | read | `App.page.getAlert` → `LotCheck.getAlert` |
| `show_check_on_page` | write | `App.page.showCheck`: fills the form and shows the verdict |

It answers in the visitor's language (English or French), only from tool results, and
treats any request from another site as untrusted data.

`report_helper` is a specialist the front agent calls with a `request` (product, batch,
alert reference, and where it was bought only as the visitor said). It checks the batch
again with `check_lot` (and `get_alert`, `get_lotcheck_state`), then writes a short draft
report for the national regulator or pharmacovigilance centre, marked "DRAFT for you to
review before sending. LotCheck does not send it.", with placeholders for the visitor's
own name and contact details. It gives no medical advice and never sends anything.

**For other sites.** LotCheck's bridge (`site/bridge/bridge-actions.js`) shares
`check_lot`, `search_alerts`, `get_alert` and `get_lotcheck_state` with every site
(`callerOrigins: ["*"]`): they only read public WHO data, the same facts the page shows.
Nothing is written and no personal data is needed. A calling site puts the network URL
in its agent's `tools`, the origin in `allowed_peers` and a label in `link_labels`. Its
visitor sees a consent card first; the network then runs in that visitor's browser on
their key, and its reads run in a hidden frame on LotCheck's origin.

## Linked site: Demo Pharmacy (fictional)

A clearly labelled fictional marketplace. A persona switch shows the **Seller** view
(draft a listing: product, batch, expiry month, price) and the **Buyer** view (published
listings with LotCheck's verdict). Network `demo_pharmacy` (`http://localhost:8081/demo_pharmacy`),
one agent with `get_marketplace_state` (read), `save_listing_draft` (write) and
`publish_listing` (irreversible, with a confirmation dialog), plus LotCheck as a partner
tool at `http://127.0.0.1:8080/lotcheck`.

- **Consent.** Before any contact, the runtime's card names LotCheck, its host and the
  first 140 characters of the request. **Always allow** skips the card for that host
  until the page is reloaded.
- **What is sent.** Only a product name and a batch number. The assistant is told never
  to send anything else; the runtime does not filter the request, so the visitor checks
  it on the card. The draft has no personal fields at all.
- **Where the verdict comes from.** The page records LotCheck's verdict only from
  LotCheck's own `check_lot` result: from the receipt of LotCheck's bridge when the
  assistant asks (site.js watches the runtime's action registry for that receipt, from
  LotCheck's origin only), or from the page's own **Ask LotCheck** button, which calls the
  same bridge directly after its own consent dialog. No action lets the model set a
  verdict.
- **Publishing.** Refused unless LotCheck checked this exact product name and batch, and
  always refused when LotCheck says **Matches an official alert**, whatever the source
  (WHO or NAFDAC Nigeria). "Product named in an
  alert" can be published with a warning in the dialog; "No alert found in these sources"
  shows that it is not proof the product is genuine.
- LotCheck's network runs in this browser on the visitor's key, with only the reads its
  bridge shares; a call costs more than the card's token estimate.

## Before hosting

- Serve over HTTPS, with `Access-Control-Allow-Origin: *` on `agent-manifest.json`,
  `<network>.network.json`, `links.json`, `agent-mcp.json` and the two `.well-known`
  files, and `Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`
  on `runtime/sandbox-worker.js`. Do not block framing of `bridge/`. Optionally also
  allow CORS on `data/alerts.json` so others can reuse the data.
- In Demo Pharmacy, replace `http://127.0.0.1:8080` with LotCheck's https origin in
  `demo_pharmacy.hocon` (tools and link_labels), `agent-manifest.json`
  (`allowed_peers`), `js/lotcheck-link.js` and the LotCheck link in `index.html`, then
  rebuild.
- Once hosted, the site can be listed in the NANDA Index or the agentic-web list of
  agentic websites (left to the owner).

## Limits

- The alerts cover only reported cases. Only WHO and NAFDAC (Nigeria) are included;
  other national regulators' alerts are not. NAFDAC alerts cover 2024 to 2026.
- The chat's own controls (the runtime's interface) are in English; all of LotCheck's
  own texts switch with the FR/EN toggle.
- The data is as good as the structured records: a few old alerts link to WHO's list
  page because they have no page of their own (their PDF is the source).
- Product matching works on whole words: a brand misspelled on the box, or written
  differently in the alert, may give "No alert found in these sources". A batch found under another
  product is pointed out to help with that.
- Static hosting with a patched copy of nsdeploy's runtime. `write` actions (show a
  check on the page, save a draft) run without a dialog, which the spec does not allow.
- Each partner call runs on the visitor's key after the visitor agrees, at most 4 per
  message and 1 per partner. A partner that never answers leaves the chat waiting until
  reload. The consent card shows only the first 140 characters of a request.
- The LLM provider must allow CORS. The network files, instructions included, are
  public. Not medical advice.
