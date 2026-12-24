# Quality targets

What the sites promise besides features, as numbers. Each has something that
measures it, or says what is missing.

| ID | Target | Measured by |
|---|---|---|
| QT-1 | Every page meets WCAG 2.2 AA | axe in `apps/sites-e2e`, at every stop, plus a manual pass per chapter |
| QT-2 | The words of a page show within 2.5 seconds on a mid-range phone with 4G | _nothing yet: needs the public address_ |
| QT-3 | The 3D scene keeps 30 frames per second on a mid-range phone | _nothing yet: needs a real phone_ |
| QT-4 | A chapter page downloads at most 350 kB of script before the 3D, compressed | _nothing yet_ |
| QT-5 | The maps and images of a chapter weigh at most 2 MB | _nothing yet_ |
| QT-6 | Every fact was checked in the last 12 months, one marked open in the last 6 | the `facts` unit, in CI |
| QT-7 | English texts read at about grade 8 or below: adult readers, no jargon without an explanation | _nothing yet: reviewed by a person_ |
| QT-8 | Coverage of a project never falls | `coverage-baseline.json`, in CI |
