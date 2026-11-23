# Retailer site-search templates

Read on 2026-11-23 through the project's polite reader (curl via the session proxy, honest client name, cached, no retries). Per store: `/robots.txt` and the home page only. No store's home page linked an OpenSearch description, so evidence kind 1 was not available anywhere. Kinds: 2 = the home page's search form, 3 = SearchAction in JSON-LD.

| Retailer | Template | Evidence | Read on | robots.txt vs. search path | Test fetch (`holosun 510c`) |
|---|---|---|---|---|---|
| Brownells | none | robots.txt readable and allows all; home page returned HTTP 403 (refuses automated reading) | https://www.brownells.com/ | allows | not done |
| MidwayUSA | none | robots.txt HTTP 403 Access Denied; home page not requested | https://www.midwayusa.com/robots.txt | unknown | not done |
| Primary Arms | `https://www.primaryarms.com/search?keywords={q}` | 3: SearchAction target `http://www.primaryarms.com/search?keywords={search_term}` (scheme changed to https; same host). The form posts GET to `/search` but its input has no name, so the form alone gave no parameter | https://www.primaryarms.com/ | disallows `/search` and `*search?*` | no (disallowed) |
| OpticsPlanet | none | robots.txt HTTP 403 Access Denied; home page not requested | https://www.opticsplanet.com/robots.txt | unknown | not done |
| Palmetto State Armory | none | robots.txt readable; home page HTTP 403 | https://palmettostatearmory.com/ | disallows `/catalogsearch/` and `/*?q=*` | not done |
| Sportsman's Warehouse | `https://www.sportsmans.com/search/?text={q}` | 2: form `role="search"`, GET `/search/`, input `name="text"`; agrees with its SearchAction (3) | https://www.sportsmans.com/ | explicitly allows `/search/?text=*` | yes: HTTP 200, title "Search holosun 510c", query echoed |
| Bass Pro Shops | none | robots.txt HTTP 403 Access Denied; home page not requested | https://www.basspro.com/robots.txt | unknown | not done |
| Cabela's | none | robots.txt HTTP 403 Access Denied; home page not requested | https://www.cabelas.com/robots.txt | unknown | not done |
| GrabAGun | none | robots.txt HTTP 403 bot challenge ("Just a moment"); home page not requested | https://grabagun.com/robots.txt | unknown | not done |
| Bud's Gun Shop | `https://www.budsgunshop.com/products?q={q}` | 2: form `role="search"`, GET `https://www.budsgunshop.com/products`, input `name="q"`; agrees with its SearchAction (3) | https://www.budsgunshop.com/ | `/products` not disallowed | yes: HTTP 200, 21 occurrences of the query in the page |
| EuroOptic | none | robots.txt HTTP 429 Vercel security checkpoint; home page not requested | https://www.eurooptic.com/robots.txt | unknown | not done |
| Rainier Arms | none | robots.txt HTTP 403 bot challenge; home page not requested | https://www.rainierarms.com/robots.txt | unknown | not done |
| Academy Sports + Outdoors | none | home page readable but its search form has no action or input name (script-driven) and has no SearchAction | https://www.academy.com/ | disallows `/shop/CatalogSearch`; allows `/search*searchToken*` | not done |
| SCHEELS | none | robots.txt readable; home page HTTP 403 | https://www.scheels.com/ | disallows `/search` | not done |
| KYGUNCO | none | home page readable (HTTP 200) but has no search form, OpenSearch link or SearchAction (search runs through a script-driven client) | https://www.kygunco.com/ | allows | not done |
| Guns.com | none | robots.txt HTTP 403 Cloudflare challenge; home page not requested | https://www.guns.com/robots.txt | unknown | not done |
| Lucky Gunner | none | robots.txt readable; home page HTTP 403 | https://www.luckygunner.com/ | disallows `/catalogsearch/` | not done |
| SGAmmo | none | robots.txt readable; home page redirected to https://sgammo.com/, a host that is not allowed (refused) | https://www.sgammo.com/ | disallows `/*?s=` | not done |
| Target Sports USA | `https://www.targetsportsusa.com/search?q={q}&options%5Bprefix%5D=last` | 2: form `role="search"`, GET `/search`, input `name="q"` plus hidden `options[prefix]=last` (brackets percent-encoded); agrees with its SearchAction (3) `/search?q={search_term_string}` | https://www.targetsportsusa.com/ | disallows `/*?q=*` and `/*&q=*` | no (disallowed) |
| Natchez Shooters Supplies | none | home page readable but only a script shell (7.8 KB) with no search form or SearchAction | https://www.natchezss.com/ | disallows `/search` | not done |

Result: 4 of 20 have a template. For stores marked "unknown", robots.txt itself was refused, so nothing further was requested. Stores without a template keep the web-search fallback limited to their domain.
