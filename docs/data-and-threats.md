# Data and threats

## Personal data

None. The sites have no accounts and send nothing about a visitor to anyone.

| Data | Where it is stored | Why we need it | Deleted when |
|---|---|---|---|
| Progress: finished levels and stars | The visitor's browser (`localStorage`) | To mark finished chapters | The visitor presses *Clear my progress*, or clears the browser |
| IP address in server logs | GitHub Pages | GitHub's own: to run and protect its service | GitHub decides, see its privacy statement |

## Services that receive it

GitHub, which hands out the files. Fonts, maps and scripts come with the site, so nobody else learns of a visit.

## Threats

| Who and what | What stops them | Proved by |
|---|---|---|
| Someone injects a script into a page | The site takes no input to show back, and a Content-Security-Policy in every page allows only what comes from the site itself. It has to allow inline scripts, because plain files can't carry a nonce | `apps/sites-e2e`: no request leaves the site |
| A dependency turns malicious | Lockfile, npm audit gate, pinned actions | `ci.yml`, `pin-check.yml` |
| Someone edits a fact to be wrong | Pull request review; every fact links to its source | `spec-check`, the `facts` unit |
| A link to a source later leads somewhere bad | Sources are science institutions and journals; each is re-read when the fact is checked again | The date on the fact |
