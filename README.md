# Personal Portfolio

My portfolio site. React 18 and Vite, no UI framework.

Two complete themes, water and fire, driven by one set of design tokens rather than duplicated styles. Every colour, shadow and radius is a custom property, and switching themes swaps the token layer underneath the same components, so no component knows which theme it is in.

Motion lives in one place too. Scroll reveals and the hover behaviour on project cards share a utility that pauses anything off screen, so nothing animates while you are not looking at it.

## Available Scripts

### `npm start` or `npm run dev`

Runs the app in development mode with hot-module replacement.
Open the local URL printed by Vite (usually [http://localhost:5173](http://localhost:5173)) to view it in your browser.

### `npm run build`

Builds the app for production to the `build` folder.
The build is minified and the filenames include content hashes.

### `npm run preview`

Serves the production build locally for verification.
