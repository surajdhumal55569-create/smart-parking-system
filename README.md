# Smart Parking Map UI

A complete vanilla HTML, CSS, and JavaScript map UI for a smart parking project. It uses Leaflet with OpenStreetMap tiles, optional Firebase Realtime Database data, and safe demo fallback data so the app never opens blank.

This prototype opens near Sinhgad College of Engineering / Vadgaon Budruk, asks for live user location on startup, and falls back to a fixed demo location if permission is denied.

## Files

- `index.html` - main parking map app
- `styles.css` - responsive UI styling
- `app.js` - Firebase loading, fallback data, compatibility logic, map markers, routing, and directions
- `seed.html` - one-button Firebase demo data seeder
- `README.md` - setup and deployment notes

## Run locally

Open `index.html` directly in a browser.

For best browser behavior with JavaScript modules, run a small local server from this folder:

```bash
python -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

## Firebase setup

The app is already configured for the `smart-parking-scoe` Firebase project in `app.js`.

The app uses Firebase Realtime Database modular CDN imports and does not use Firebase Analytics. It listens to:

```text
/cars
/parkingSpaces
/ev
/gate
```

`/cars` and `/parkingSpaces` update the vehicle dropdown and map markers in realtime. If either collection is empty or a listener fails, demo fallback data keeps the UI usable.

## Location mode

The app asks for live GPS permission on page load and when `Use Live Location` is clicked. If permission is denied or unavailable, it falls back to:

```js
const COLLEGE_CENTER = { lat: 18.466921, lng: 73.826561 };
const DEMO_USER_LOCATION = { lat: 18.4665, lng: 73.8272 };
```

All demo parking spaces are the eight slots `A1`, `A2`, `A3`, `A4`, `B1`, `B2`, `B3`, and `B4` within the Sinhgad College / Vadgaon Budruk area.

## Seed Firebase data

1. Open `seed.html`.
2. Paste the same Firebase config into the `firebaseConfig` object inside that file.
3. Open `seed.html` in your browser.
4. Click `Seed Demo Data`.

The seed page writes the full demo JSON to Firebase root `/`.

## Parking compatibility

Normal fuel vehicles only use normal spaces:

- `compact` fits `compact`, `sedan`, `suv`, and `large`
- `sedan` fits `sedan`, `suv`, and `large`
- `suv` fits `suv` and `large`
- `large` fits `large`

EV vehicles only use EV spaces:

- `ev_compact` fits `ev_compact` and `ev_suv`
- `ev_suv` fits `ev_suv`

Occupied or inactive spaces are never shown as available.

## Routing

After selecting an available spot, `Open Google Maps` opens Google Maps directions in a new tab.

## Deploy on Netlify

Option 1: Drag and drop

1. Go to Netlify.
2. Drag the `smart-parking-map-ui` folder into the deploy area.
3. Netlify serves `index.html` automatically.

Option 2: Git deploy

1. Push this folder to a Git repository.
2. Create a new Netlify site from that repository.
3. Use these settings:

```text
Build command: leave empty
Publish directory: .
```

If the folder is inside a larger repository, set the publish directory to:

```text
smart-parking-map-ui
```
