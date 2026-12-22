# UI slots — a native button, zero coupling

The portal keeps a small registry table, `ui_extensions`. Each row is one
contribution to a named **slot**: "in this slot, render a button with this
label that goes to this URL." Product apps read their slots at render time and
draw whatever they find as **native** buttons — same design system, same feel.
The core ships the socket; the addon ships the plug.

An empty slot renders nothing. That is the uninstall story: delete the rows and
the UI is gone, and the core never knew the addon's name.

## The row

| Field | Meaning |
|---|---|
| `key` | Unique id, by convention `<addon>.<purpose>` (e.g. `acquire.search-request`) |
| `addon` | Owning addon id — enables bulk removal of everything an addon contributed |
| `slot` | Where it appears (see the catalog below) |
| `kind` | `link` (navigate) or `action` (the client POSTs to `url`) |
| `method` | For an `action`: `POST`, or empty, which is stored as `POST`; no other method is accepted, in a manifest's `ui.slots[]` too |
| `label`, `icon` | Button text and its icon: a name of the portal's palette (see [Icons](#icons)); any other name, or none, is the puzzle |
| `url` | Destination. Placeholders are substituted client-side: `{q}` = the current search query |
| `status_url` | Optional: a feed the client may poll to decorate the button with live state |
| `ord`, `enabled` | Ordering within the slot; kill-switch |

## Icons

An addon names an icon; it never ships one. `icon` is a name of the portal's
palette, the names in zaentrum-portal's
[`src/lib/icons.tsx`](https://github.com/zaentrum/zaentrum-portal/blob/main/src/lib/icons.tsx):
`download`, `globe`, `list-video` and the others listed there. Any other name,
or none, is the puzzle, the portal's icon for an installed addon. A `page` an
addon adds to the apps names its icon in the menu the same way
([addons in the apps](../../spec/chino/addons.md#1931-the-section-and-a-contribution), 19.3.1).

## The API

- **Write** — `POST /api/portal/extensions`, `PATCH`/`DELETE
  /api/portal/extensions/{key}`. Callers need the admin role **or** the addon
  role — see [identity](./identity.md) for the honest state of the addon role.
  - **`POST`** writes a row whole: a field left out is stored empty, and a row
    without `enabled` is off. An addon keeps its own rows by their keys with
    it: a `POST` of a key it holds already writes over that row. For an admin it
    only adds: a key that is there is refused with 409, “There is a slot row
    {key} already.”
  - **`PATCH`** changes only the fields the body holds and keeps every other; a
    field given empty is emptied, one given as `null` is kept. The row as it
    will be stored is checked by the rules below. A key that isn't there is
    answered 404, “There is no slot row {key}.”, and no row is made.
  - From a terminal an admin lists, adds, changes and removes rows with
    [`zae portal slots`](../../spec/portal/home.md#from-a-terminal), where a
    row's `url` is `--link`: `--url` is the instance's address to `zae`.
- **Read** — `GET /api/portal/slots/{slot}` returns the enabled rows for one
  slot, ordered. Any signed-in user; product apps forward the user's bearer.
  An account with a rating cap (the `max_rating` claim), or limited to some
  libraries (the `libraries` claim), is not answered a row an addon owns, one
  whose `addon` is set: an addon can't hold what it offers to that limit. It
  is answered the rows that no addon owns.

Product apps don't call portal-api directly from the browser in every case:
`chino-api` proxies the read (`GET /api/v1/extensions?slot=…`) best-effort, so
an unreachable portal yields an empty slot rather than an error.

## Where a row may lead

A product app renders a row as a link, or POSTs to it with the signed-in
user's bearer, so portal-api checks where a row leads when it is written — on
install from a manifest, and in the write API — by one rule. A
[notice's link](./notices.md) is held to the same rule; one function decides
both.

- `kind` is `link` or `action`; an action is sent as a POST.
- `url`, and `status_url` when set, is a path on this instance
  (`/portal/app/<addon>?q={q}`) or an absolute http(s) URL on the instance's
  own origin — never another host, never `javascript:`, `data:` or any other
  scheme, never `//host`, credentials, or `.` and `..` segments, spelled out
  or percent-encoded; at most 2048 characters, and so too once a path is
  made absolute on the instance's origin at install.
- An action an addon contributes leads to its own API through the portal's
  proxy, `/api/portal/apps/<addon>/…`: it carries the user's token.

A row written before these rules that breaks them is not served; nor is one
whose `url` is longer than 2048 characters.

## Slot catalog

The catalog is deliberately explicit: a slot exists when a product app renders
it, not when a doc mentions it.

| Slot | Rendered by | When it shows |
|---|---|---|
| `search.empty` | all four chino apps: the web, the phone app, Android TV and the Samsung TV app | A search returned no titles and no people |

That is the entire catalog today — one slot, in every app. Each app reads the
rows through chino-api, checks every row again by the rule of
[where a row may lead](#where-a-row-may-lead), and draws what passes as its
own buttons. What a button does depends on what the device can do:

| App | A `link` | An `action` |
|---|---|---|
| The web | opens in the same tab | a POST with the person's bearer; nothing says how it went |
| The phone app | opens in the phone's browser | the same POST; the button rests while it is sent |
| Android TV | opens nothing: the button shows the link's address, as a QR code and as text, for a phone | the same POST; the button shows a check once the addon took it, an alert when it didn't |
| The Samsung TV app | opens nothing: the link's address shows under the buttons | the same POST; a line under the buttons says how it went |

🔶 More places in the apps are decided and specified, not built: a group in
search, sections on a title's page and pages of an addon's own, declared as
data and drawn by each app
([ADR-0026](../adr/0026-addons-extend-the-viewer-apps.md),
[extending the apps](./apps.md)). A place is added to this table when a
client actually renders it, and not before.

## Worked example

Installing [acquire](https://github.com/laedeli/acquire) registers one row:

```json
{
  "key": "acquire.search-request",
  "addon": "acquire",
  "slot": "search.empty",
  "kind": "link",
  "label": "Request this",
  "icon": "download",
  "url": "/portal/app/acquire?q={q}#/discover",
  "ord": 10,
  "enabled": true
}
```

"No results for _X_" grows a **Request this** button that carries the query
into the addon's console. Delete the row and it is gone.
