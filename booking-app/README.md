# Booking page + share app

Two things live here, on purpose:

| File | Who it's for | What it is |
|---|---|---|
| `index.html` | **Everyone** | Your public booking page. This is the link you share. |
| `app.html` | **You** | Your share kit. QR code, copy/share buttons, and your open slots. |

Only `app.html` links the manifest, so visitors to your booking page never get
prompted to install your private tools.

Supporting files: `manifest.webmanifest` (app name and icons), `sw.js` (offline
cache), `qr.svg` (the QR image), `icons/` (home-screen icons).

---

## 1. Put it online

A home-screen app **must** be served over HTTPS. It cannot install from a file
on your Mac, so this step isn't optional.

1. Go to [github.com/new](https://github.com/new). Name the repo `book`. Set it
   to **Public** — free GitHub Pages requires it. Create it.
2. On the repo page, click **uploading an existing file**.
3. Drag in everything from this folder, including the `icons` folder. Commit.
4. Go to **Settings ▸ Pages**. Under "Branch", pick `main` / `/ (root)`. Save.
5. Wait about a minute, then reload. GitHub shows your URL at the top.

You'll end up with:

- Booking page — `https://YOURNAME.github.io/book/`
- Your app — `https://YOURNAME.github.io/book/app.html`

Everything uses relative paths, so it works at that sub-path with no edits.

> The repo is public, which means these files are public. That's fine — the
> booking page is meant to be seen. Just don't add anything private to it.

---

## 2. Install it on your phone

Open **`https://YOURNAME.github.io/book/app.html`** on the phone first. Not the
booking page — the app page.

**iPhone** — must be Safari. Chrome on iOS cannot install web apps.
Tap **Share** (the square with the arrow) ▸ scroll ▸ **Add to Home Screen** ▸ **Add**.

**Android** — Chrome usually shows an "Install app" prompt on its own. If it
doesn't, tap **⋮** ▸ **Add to Home screen** / **Install app**.

You'll get a pine-green **TN** icon. It opens full-screen with no address bar.

---

## 3. Using it

**Share tab** — a big QR code. Someone says "let's talk", you show your screen,
they point their camera at it. No typing a URL at anyone. This tab works with
**no signal** — the QR is stored on the phone.

**Calendar tab** — your live availability, the same view visitors get. Needs a
connection; it says so plainly when you're offline.

---

## 4. If you change your booking link

Three files have to agree, or phones will keep showing the old one.

1. **`qr.svg`** — regenerate, don't hand-edit:
   ```
   pip install segno
   python3 regenerate-qr.py "https://your-new-link"
   ```
2. **`app.html`** — set `BOOKING_URL` near the bottom to the same string.
3. **`sw.js`** — bump `CACHE` (`booking-app-v1` → `-v2`). Skipping this is the
   classic mistake: the old files stay cached on your phone and you'll swear
   nothing changed.

Then re-upload to GitHub. The URL under the QR is drawn from `BOOKING_URL`, so
if it ever disagrees with what the QR actually scans to, you'll spot it.

---

## The two Google Calendar URLs

Google gives you two links for one appointment schedule, and they aren't
interchangeable:

| URL | Use |
|---|---|
| `calendar.app.google/xxxxx` | **Sharing.** Short, so it makes a low-density QR that scans fast. Cannot be embedded — Google sends `X-Frame-Options: SAMEORIGIN`, which shows "refused to connect" in an iframe. |
| `calendar.google.com/calendar/appointments/schedules/xxxxx` | **Embedding.** Add `?gv=true`. This is what the iframes use. |

To get the long one: open the short link in a browser and copy the URL it
redirects to out of the address bar.

---

## Still worth checking

- **Timezone.** The embed shows times in *your* zone (GMT+7). Open the booking
  page in a private window and confirm a visitor sees *their* local time. If it
  is pinned to GMT+7, the footer line on `index.html` is wrong and needs fixing
  before someone misses a call.
- **Your name.** The calendar says "Tuyet Nhu To", the page says "Tuyet Nhu".
  Fine if deliberate.
- **Booking form fields.** Google's form is short and its custom questions are
  gated to some Workspace tiers. The "Tell me a bit when you book" card on
  `index.html` asks for that context in prose instead. If your plan does support
  custom questions, add them in Google and delete that card — real fields beat
  a polite request.
