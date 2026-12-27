# Someone Cares

Someone Cares is a free, English-only, mobile-friendly app for small moments of comfort and connection. It offers a feelings check-in, letters and keepsakes to share, private notes for yourself, a lightweight listening experience, and calming activities with two penguin companions.

There are no accounts, ads, or analytics. Most preferences and saved items stay in the browser on the device where they were created. Shared letters, postcards, and pebble gifts travel in their links; the app has no server-side database for them.

## Get started

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Follow the start screen to enter the two names and choose a companion. Names and companion choice can be changed later from **Settings** in the header.

## Features and how to use them

### Home: check in and find a small comfort

- Choose a feeling to see a matching letter and a small comfort prompt. Your selected feeling is kept only in the current tab and is not saved or put in the address bar.
- Tap the penguin for a short hug animation.
- Use **Mark a good moment** to save one good moment for today as a gold pebble in your jar.
- Open **My pebbles** to review and manage your saved pebbles, gratitude notes, and good moments.
- A note you previously wrote to yourself may be offered on a difficult-feeling check-in.

### Letters: read and keep notes

- Browse the built-in letters, including notes grouped by feeling and occasion.
- Open a sealed letter, read another, or use **Save as PDF** to print or export it from your browser.
- Open **Letters** to manage letters you have kept, letters you wrote, postcards, and notes to yourself. Items saved here are local to this device.

### Write: send a letter or a small keepsake

Choose a format from the tabs at the top of **Write**:

1. **Write a letter** — choose an “open when” label, feeling, or occasion; edit the message; customize paper, envelope, wax seal, and stickers; preview it; then create a share link.
2. **Send a pebble** — choose its color, add a short word or emoji and an optional note, then create a link.
3. **Send a postcard** — choose an illustration, write a short message, optionally add a sign-off, and create a link.
4. **Write to future me** — save a private note in this browser. It is not made into a share link.

Use the app’s share or copy controls to pass a created link to its recipient. Anyone who has the complete link can open that item. A recipient can reply to a letter with a new letter link.

### Listen: write privately to the penguin

Open **Listen**, choose a conversation starter or type a message, and select **Tell [companion name]**. Replies are selected from pre-written lines; this is not a person or a live chat. The input is not saved or sent, and leaving the page or choosing **Let it go** clears the conversation. Listen reads English only and can miss things. If a message sounds very heavy, it responds gently and asks you to tell someone close to you. It is not a replacement for professional help.

After an ordinary conversation, the available quiet options can take you to a letter, a breathing activity, or a hug. You can continue writing after any reply.

### Calm: breathing, hugs, snow, and pebbles

The **Calm** hub includes:

- **Breathe with** — follow a gentle breathing rhythm and choose a pace.
- **A hug** — hold the button for a quiet hug.
- **Snow globe** — swirl snow by dragging, or use its controls to shake or settle it where supported.
- **Play in the snow** — interact with the penguins and snowballs. Use the on-screen controls or keyboard to add a snowball, throw one, and rebuild; snowfall level, sound, hug, and brush controls are available too.
- **Tiny gratitude note** — save a short note in the local pebble jar.
- **Pebble of the day** — read a small quote and request another pebble.

### Appearance and settings

Use the header controls to switch day/night appearance, toggle sound, or change between Sunshine and Moonlight. Settings also lets you update the names, open this privacy information, return to the start screen, and toggle outfits. Sound is not remembered after the session.

## Routes

| Path | What it opens |
| --- | --- |
| `/` | Start screen |
| `/home` | Feelings check-in and pebble jar |
| `/letters` | Saved and built-in letters, postcards, and private notes |
| `/write` | Letter, pebble, postcard, and future-self note creator |
| `/listen` | Private, pre-written penguin replies |
| `/calm` | Calm activities and gratitude tools |
| `/calm/breathe` | Breathing activity |
| `/calm/hug` | Hug activity |
| `/calm/globe` | Snow globe activity |
| `/calm/play` | Play in the snow |
| `/open#…` | Open a shared letter, postcard, or pebble link |
| `/reply#…` | Write a reply to a shared letter |
| `/about` | About and privacy details |

The names and companion setup screens are also available from the start flow and Settings.

## Privacy and storage

- **Listen text and selected feelings:** not saved or sent. Listen text exists in the current screen state and clears when you leave or let it go.
- **Saved in this browser’s local storage:** names, companion and day/night choices, outfit preferences, kept items, copies of items you wrote, pinned letters, notes to yourself, and pebble-jar entries and counts. Clearing browser storage removes these local items.
- **Shared links:** a letter, postcard, or pebble gift is encoded and compressed into the URL fragment after `#`. Browsers do not send URL fragments to the website’s server, and Someone Cares does not store these items on a server. Anyone with the full link can read it. The messaging app used to share the link can also see it. A link cannot be recalled after sharing, and the app cannot report when it was opened.
- **Site services:** no accounts, analytics, or ads. The Open Graph preview is static (“A letter for you”); the page sets `noindex` and `no-referrer`. Fonts load from Google Fonts, which can receive your IP address.

Someone Cares is not a replacement for professional help. If you are in danger, contact someone you trust or your local emergency services.

## Development commands

```sh
npm run dev      # Start the Vite development server
npm run build    # Create the production build in dist/
npm run preview  # Serve the production build locally
npm run lint     # Run Oxlint
```

## Project layout

- `src/screens/` — route-level screens, including Home, Write, Listen, Calm, and letter flows.
- `src/components/` — shared navigation, penguin, letter art, snow globe, and calm components.
- `src/context/` — companion, appearance, and outfit preferences.
- `src/data/` — built-in letters, templates, pebble quotes, and pre-written Listen replies.
- `src/utils/` — link encoding, local storage helpers, matching, names, outfits, and sound.
- `public/` — static assets and hosting metadata.
- `visual-review/` — browser review and interaction scripts.

## Stack

React, React Router, Vite, Tailwind CSS, Lucide icons, and `fflate` for compact share-link payloads.
