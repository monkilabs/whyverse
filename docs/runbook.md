# Runbook

How to publish Whyverse and undo it. Correct a step after every incident that
shows it was wrong.

## Publish

A merge to `main` runs **Publish** (`pages.yml`). It builds both sites, joins
them with the entry page, hands them to GitHub Pages and then gives what is
online a version, as a tag and a release. It takes a few minutes.

A commit whose subject starts with `feat:` raises the middle number of the
version, one with `!` before the colon the first, and any other the last. A
pull request is merged as one commit, so its title decides.

## Undo

Revert the pull request and merge the revert. That is the only way that also
keeps `main` true.

## The settings behind it

They are made once and are in no file here.

| Where | What |
|---|---|
| The repository's **Settings → Pages** | Source: **GitHub Actions**. Custom domain: `whyverse.org`, with HTTPS enforced |
| The domain's DNS, `whyverse.org` | `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153` |
| The domain's DNS, `www.whyverse.org` | A `CNAME` to `monkilabs.github.io`. GitHub sends its visitors on to `whyverse.org` |

After a change of the domain, run **Publish** by hand: the workflow asks Pages
for the path, so the sites are built for the new one. The public address in the
pages themselves is `address` in `packages/story/src/brand.json`.

## When something breaks

| Sign | Look at | Do |
|---|---|---|
| "Read the Pages settings" fails | Settings → Pages | Set the source, see above |
| Pages without styles or pictures | The address of a file that is missing | The sites were built for another path: run **Publish** again |
| The domain doesn't answer, but the last **Publish** is green | Settings → Pages, "DNS check" | Correct the records, see above |
| Still pictures where 3D should be | The browser's console | An old browser or a blocked graphics card is normal. Otherwise fix the scene; `apps/sites-e2e` draws each one |
