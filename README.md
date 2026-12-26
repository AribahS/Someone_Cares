# Someone Cares

A free, English-only, mobile-first letter app for one sender and one recipient. A letter is compressed into its share link; there is no database or server-side letter storage.

## Local setup

1. Install packages with `npm install`.
2. Run `npm run dev`.

On first launch, set up the two names. They are saved only in that device’s local storage and can be changed from Settings → Names. The companion choice is also local to that device.

## Letter links and kept letters

The app compresses the letter JSON with `fflate` and puts the base64url payload after the URL fragment (`#`). Browsers do not send the fragment to the web server. Anyone with the complete link can read the letter without setting up names first. Either person can reply from an opened letter; the reply is a new link with the sender and recipient names reversed. Received letters you keep and letters you write are saved only in that device’s local storage. They stay on that device unless browser storage is cleared.

The Open Graph preview is static (“A letter for you”). The app sets `noindex` and `no-referrer` and does not include analytics.

## Commands

- `npm run dev` — local development
- `npm run build` — production build
- `npm run preview` — preview a production build
