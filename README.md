# VYBORA — Discover Your Digital Identity

A playful, mobile-first identity quiz that installs like an app. Free quiz and identity card, plus a VYBORA+ pass with deeper features.

## What's inside
- 10-question quiz → one of 12 identities (each pair of the 4 energies maps to exactly one identity)
- Energy mix, identity card (download or share straight to Facebook/Instagram)
- **Vibe Match**: share a link; when a friend takes the quiz you both see a compatibility score
- **VYBORA+** (pass): full identity report, Daily Vibe with streaks, Vibe Match+ details, Card Studio (6 styles, Story/Square sizes), and the *Your Barkada Role* quiz pack
- **Referral program**: every pass carries the member's own referral code (signed inside the unlock link); friends who open `?ref=CODE` see a bonus-days invite. Rewards and balances are tracked only in the owner's private tool, not in this repository
- Installable app (PWA) with offline support, Facebook/Messenger link preview image
- No accounts, no tracking, no server: results stay in the visitor's browser

## Files
| File | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The app |
| `content.js` | All quiz text, identities, reports, daily vibes, quiz packs, card styles |
| `config.js` | Settings: site address, prices, payment links, unlock public key |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install-as-app and offline support |
| `og-image.png` | Link preview picture for Facebook and Messenger |
| `privacy.html` | Privacy & Terms page |
| `referral.html` | Referral program terms (English and Taglish) |

## How VYBORA+ unlocking works
The owner issues each buyer a personal unlock link from a private tool that is **not** in this repository. Each link is digitally signed (ECDSA P-256); this site only contains the matching public key, so it can check links but cannot create them. Pass IDs can be switched off in `config.js` (`revokedPassIds`).

## Test locally
Open `index.html` in a browser, or run a local server in this folder (for example `python -m http.server`) and visit `http://localhost:8000`.

Never commit private keys, passwords or customer data to this repository.
