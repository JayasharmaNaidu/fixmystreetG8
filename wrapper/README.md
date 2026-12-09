# AduanKu new UI (wrapper)

This folder is our Progress 3 maintenance work. We use **wrapping**: a new front end sits on top of the old FixMyStreet v2.6 backend and only talks to it through URLs the backend already has. The Perl code, templates, database and emails are not changed.

- New UI: http://localhost:8080 (this folder)
- Old UI: http://localhost:8000 (still used for admin, staff and the links in emails)

## Run it

```bash
docker compose up -d
bash wrapper/dev/seed.sh
```

`seed.sh` adds the DBKL council, 8 categories and 12 sample reports with photos and updates. It is safe to run again. If you run it on an empty database it takes about a minute.

## How it is built

```
browser ──> wrapper nginx :8080 ──> /           static pages in this folder
                               └──> /api/...    old nginx :80 ──> FixMyStreet (Catalyst)
```

The browser only sees one site, so the sign-in cookie works and there is no CORS. Every call to the backend is in `js/api.js`. Pages never call `fetch` on their own.

| File | What it does |
|---|---|
| `index.html`, `js/home.js` | Home: search, live map, numbers, recent reports |
| `around.html`, `js/around.js` | Reports map: list + map, status and category filters, pin a new problem, area alerts |
| `new.html`, `js/new.js` | Report form: categories for the spot, title, details, up to 3 photos, your details |
| `report.html`, `js/report.js` | One report: photos, tracker, updates, add an update, follow, nearby |
| `signin.html`, `sent.html` | Sign in, and the "check your email" page |
| `js/api.js` | The only place that talks to the old backend |
| `js/ui.js` | Header, footer, map, pins, dates, photo shrinking |
| `js/strings.js` | Bahasa Melayu text (see below) |
| `nginx.conf` | Serves the pages and passes `/api/` to the old site |
| `dev/` | Seed script and sample photos (blocked from the web by nginx) |

## Old URLs the wrapper uses

| Feature | Old URL | Answer |
|---|---|---|
| Search a place | `GET /ajax/lookup_location?term=` | JSON |
| Address of a spot | `GET /ajax/closest?lat=&lon=` | JSON |
| Pins in the map area | `GET /around?ajax=1&bbox=` | JSON |
| One report | `GET /report/ajax/<id>` | JSON |
| Updates and "sent to council" | `GET /report/<id>` | HTML, read by `api.page()` |
| Numbers on the home page | `GET /json/problems/new`, `/json/problems/fixed` | JSON |
| Categories for a spot | `GET /report/new/ajax?latitude=&longitude=` | JSON |
| Send a report with photos | `POST /report/new/mobile` | JSON |
| Add an update | `POST /report/update` | HTML or redirect |
| Email alerts | `POST /alert/subscribe` | HTML |
| Sign in, check, sign out | `/auth/ajax/sign_in`, `/check_auth`, `/sign_out` | JSON |
| Photos | `GET /photo/<id>.<n>.jpeg`, `.full.jpeg` | image |

## Old backend problems the wrapper works around

These are things we found while testing. We fixed them in the wrapper, not in the backend.

1. `/report/new/mobile` crashes (database error) if `pc` is not sent, so the form always sends it.
2. `/ajax/closest` needs a Bing Maps key, so it always returns nothing. The wrapper falls back to OpenStreetMap's reverse lookup.
3. `/report/<id>/nearby.json` only returns reports in the same category, so "Other problems nearby" uses the map pins instead.
4. Updates, the council name and the sent time are not in the JSON, so `api.page()` reads them from the old report page HTML (screen scraping).
5. `/report/update` and `/alert/subscribe` need a CSRF token, so the wrapper reads the token from the old page first.
6. The pins from `/around` are always yellow, so the status colour comes from `/report/ajax/<id>`.
7. `/auth/ajax/check_auth` answers 401 when nobody is signed in. That shows as a red line in the browser console, but it is normal.
8. Signed-in users with no name cannot report, so the form asks for a name in that case.

## What is left

**P7: Bahasa Melayu and info pages**
- Fill `MS` in `js/strings.js`. Keys are the `data-t` values in the HTML and the first argument of `t()` in the scripts.
- Open any page in BM and run `missingStrings()` in the console to see what is not translated yet.
- Build FAQ, privacy and contact pages in the new style. They link to the old pages for now.
- Check every page on a phone (390 px wide).

**P8: Testing and slides**
- Cypress tests for each page against http://localhost:8080 after `seed.sh`.
- Slides: the wrapper diagram above, the URL table, and before (8000) / after (8080) screenshots.

**Known limits**
- Links in emails (confirm a report, update or alert) still open the old site, because the backend builds them from `BASE_URL`.
- "My reports" and the admin pages are still the old UI.
