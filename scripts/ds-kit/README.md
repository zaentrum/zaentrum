# The design system in the spec's drawings

The chino specification's drawings (`spec/chino/img/ch*.html`) draw the nalet
design system's components exactly as the package renders them. Two files carry
the package into the drawings, and this folder makes both from the package
itself:

- `spec/chino/img/ds/nalet-<version>.css`: the package's tokens and component
  stylesheet, copied unchanged. `spec/chino/img/screens.css` imports it.
- `spec/chino/img/ds.js`: the short `<ds-*>` tags the drawings write
  (`<ds-button variant="primary" icon="play">play</ds-button>`), each expanded
  to the markup the package's React component renders. Its header lists every
  tag. `frame.js` expands them before it draws the frame.

## Making them again, for a new release

1. Put the release's tarball URL in `package.json`, as the design system's
   releases are installed (never from a registry).
2. Install and capture. `capture.cjs` renders every component of `catalog.jsx`
   with the real package and React 18 in a browser, opens the menus, and saves
   the markup to `out/catalog-markup.json` and a picture of all of it to
   `out/catalog.png`; it also writes the stylesheet's copy.

   ```sh
   cd scripts/ds-kit
   npm install
   PLAYWRIGHT=<path to an installed playwright> node capture.cjs
   ```

3. Make ds.js from what was captured, then draw every figure again and compare
   them with `out/catalog.png`:

   ```sh
   python3 gen-ds.py out/catalog-markup.json ../../spec/chino/img/ds.js
   cd ../.. && node scripts/render-mockups.mjs chino
   ```

`gen-ds.py` holds the templates. The fixed pictures (chevrons, check marks,
state glyphs, illustrations) are copied byte for byte from the capture, and the
loader is drawn by the package's own formula. A component the catalog doesn't
render yet goes into `catalog.jsx` first, so its markup is always the
package's, never a guess.

A release can change the markup a component renders: 0.5.0 writes its sizes in
`rem` and added classes to the checkbox, the switch, the multi select, the
filter bar and the toaster. Compare `out/catalog-markup.json` with the one the
release before gives, and bring into line the templates in `gen-ds.py` and the
package's markup that a drawing writes out itself (the filter bar in
`ch05-browse.html`, the details in `ch17-errors.html`, the home page in
`spec/portal/img/home.html`).

Compare the new pictures with a render of the tree as it was, not only with the
committed ones: four figures differ from one run to the next. Three show the
loader, which is caught wherever it has turned to (`player-loading-phone`,
`start-checking-phone`, `start-sign-in-tv`), and in
`settings-report-sent-computer` the note beside the toast is placed while the
toast still moves in. A whole run can differ too: the pages take their fonts
from Google Fonts, which at times answers with another stylesheet (its font
addresses then hold `/l/font?kit=`) and the same faces built another way. Such
a run differs from the others in the edges of the monospace text of nearly
every figure, and is rendered again.

## What the drawings still draw by hand

Since 0.5.0 the design system has the parts below itself. The drawings were
made before that and still draw them by hand, on its tokens. None of them is
the package's markup yet:

- **The frame**: the top bar with the search, the bell and the avatar, the
  rail on a computer, on a phone held sideways and on a TV, and the phone's
  tabs (`frame.js` and screens.css), and the avatar's menu and the TV's open
  rail (`ch02-frame.html`). The package has `TopBar`, `UserMenu`, `Avatar`,
  `Rail` and `TabBar`.
- **The portal's bar of spaces** (`spec/portal/img/home.html`): the package
  has `SpacesBar`.
- **An empty state's details**: the banner's own toggle and block, class
  `kit-details` in screens.css, which `<ds-empty details>` writes, and the same
  written out in `ch17-errors.html`. The package's `EmptyState` has `details`.
- **A download's bar** (`ch13-downloads.html`): the package has `ProgressBar`.
- **The player's menus, its seek bar and its volume** (`ch11-player.html`),
  and its toast, put at the top by its style: the package's action menu has
  `choices`, and it has `Slider` and a toaster that stands at the top.
- **A toggle that is on, and the list picker's create list**
  (`ch06-title.html`): the package's icon button has `pressed`, which looks
  different from chino's on look, and its multi select has an `action`.

Putting the package's part in a drawing's place is a task of its own. The
part goes into `catalog.jsx` and gets its tag in `gen-ds.py` first, and where
the package's part differs from what a chapter says, the chapter is changed
first. Section 1.5 of the specification lists these parts.
