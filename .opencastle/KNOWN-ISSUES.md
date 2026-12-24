<!-- Populated by agents. Add known issues here during sessions. -->

# Known Issues

Tracked issues, limitations, and accepted risks discovered during agent sessions. Agents check this file before starting work to avoid known pitfalls, and update it when new issues are found or existing ones are resolved.

## How to Use

- **Before starting work:** Scan for entries relevant to your task area
- **When discovering an issue:** Add a new row with the next available ID
- **When fixing an issue:** Update the status to `Closed` and add the resolution date

## Issues

| Issue ID | Status | Severity | Summary | Evidence | Root Cause | Solution Options |
|----------|--------|----------|---------|----------|------------|------------------|
| KI-1 | Open | Low | The browser console warns that `THREE.Clock` is deprecated | Any page with a 3D scene | React Three Fiber 9.8 still uses it | Goes away with a newer React Three Fiber |

### Status Values

- **Open** — Issue is active and unresolved
- **Mitigated** — Workaround is in place but root cause remains
- **Closed** — Issue is fully resolved

### Severity Levels

- **Critical** — Blocks core functionality or causes data loss
- **High** — Significant impact on user experience or developer workflow
- **Medium** — Noticeable issue with a reasonable workaround
- **Low** — Minor inconvenience or cosmetic issue
