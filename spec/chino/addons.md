# 19 Addons in the apps

Section 19.2 describes what an addon can add to the apps as it is deployed
today. The sections after it are the target, and section 19.11 lists every
difference between the two as a numbered change. Only a change the owner has
approved is built, one change at a time; anything no change names stays as it
is deployed.

The chapter covers what the addons on a server add to the apps: a group in
search, sections on a title's page, pages of their own, the actions on them,
and where a notification leads. It also covers the server's part, because the
apps draw what the server prepares: what an addon declares, what portal-api
checks, approves and serves, and the pass it hands the addon. The decision
behind it is [ADR-0026](../../docs/adr/0026-addons-extend-the-viewer-apps.md).

## 19.1 Purpose

The people who run a server add addons to it: an addon that takes requests
for titles the library doesn't hold is one. An addon's part for the people who
watch shows in the apps they watch in, on that server and on no other, without
a new release of any app: its own results in search, what it knows of a title
on the title's page, pages of its own, and buttons that do something.

An app downloads no code for this, on any device. An addon declares what it
adds as data; the server checks it, an admin approves it, the server prepares
what it shows, and each app draws it with its own parts, for a computer, a
phone and a TV. So what an addon adds looks and works like the app around it,
with a remote too, and an app without an addon shows no trace of one.

Three words are used throughout. A **slot** is a named place in an app. A
**contribution** is one thing an addon puts into a slot. A **template** is one
of the few shapes an app draws a contribution in.

The figures draw one addon, which takes requests; its name on the server is
requests. Every word under that name is the addon's own: the headings after
the dot, the badges, the statuses and the buttons' labels. The films the
library holds are the reference demo's, and the ones it doesn't hold are open
films too.

It is built in portal-api and the web first, with the first addon that takes
requests as the example; the phone app, Android TV and the Samsung TV app
follow, the Samsung TV app last (ADR-0026, point 10).

## 19.2 As deployed

This section says what an addon can add to the apps as of 7 December 2026,
from the code of each repository's main branch. It has no screenshots of its
own: the search that found nothing is drawn in [chapter 9](./search.md) and
the bell in [chapter 15](./notifications.md).

### 19.2.1 Under a search that found nothing

An addon can put buttons into one place of the apps: under a search that found
no titles and no people ([chapter 9](./search.md)). The place is the slot
`search.empty`, and a button is a row of portal-api's registry: a label, an
icon and where it leads, either a link or an action
([slots](../../docs/extending/slots.md)). Each app reads the rows through
chino-api when a search found nothing, checks each row again, and draws what
passes as a button of its own. A row that leads anywhere but to the server the
app is connected to draws nothing, and so does a slot without rows.

- **The web** draws a link as a link, which opens in the same tab, and an
  action as a button, which sends a POST with the person's token to the
  addon's own API through the portal's proxy. Nothing says how the action
  went.
- **The phone app** opens a link in the phone's browser. An action's button
  rests while it is sent, and nothing says how it went.
- **Android TV** opens nothing: a link's button shows the link's address under
  the buttons, as a picture code and as text, for a phone. An action's button
  shows a check once the addon took it and an alert when it didn't.
- **The Samsung TV app** shows a link's address under the buttons. A line
  under them says how an action went: “Sending…”, “Sent.”, “Couldn't send
  that. Try again.”

### 19.2.2 In the bell

An addon can tell one person something, and the bell of every app shows it
([chapter 15](./notifications.md)). A notification leads to a title, or to a
link on the server, which the web and the phone app open in a browser and a TV
never follows.

### 19.2.3 On the server

- **What an addon declares.** An addon's capability descriptor declares its
  commands for `zae`, its console, its tiles and its components
  ([running the platform](../portal/operations.md#what-a-service-declares)).
  For the apps it declares `ui.slots` alone: the buttons of section 19.2.1.
- **What an install shows.** An admin adds an addon in the portal's settings.
  The install's check lists the app, the tiles, the slot rows and the
  components it would create; the admin confirms the install as a whole.
- **What the addon is handed.** An action goes through the portal's app proxy,
  which hands the addon the person's token whole, as it does for the addon's
  console and its commands
  ([releases one can trust](../platform/trust.md#what-an-addon-builds-on)).

### 19.2.4 Feature by feature

The table compares the four apps feature by feature. “—” is a feature the app
doesn't have.

| Feature | Web | Phone app | Android TV | Samsung TV |
|---|---|---|---|---|
| Where an addon shows | under a search that found nothing; in the bell | the same | the same | the same |
| What it shows there | buttons: a label and an icon | the same | the same | the same |
| A link | opens in the same tab | opens in the phone's browser | its address, as a picture code and as text | its address, as text |
| An action | a POST with the person's token; nothing after it | the button rests while it is sent; nothing after it | a check, or an alert | “Sending…”, “Sent.”, “Couldn't send that. Try again.” |
| A group of its own in search | — | — | — | — |
| A section on a title's page | — | — | — | — |
| A page of its own | — | — | — | — |
| What says which addons add to the app | — | — | — | — |

## 19.3 What an addon declares

An addon declares what it adds to the apps in its capability descriptor of
version 2, in the section `extends`, under the product's name. One manifest
still declares the whole addon. `zae` ignores the section, as it ignores
`ui`.

```json
{
  "capabilityVersion": 2,
  "service": "example",
  "extends": {
    "chino": {
      "schema": 1,
      "pictures": "/api/pictures/",
      "contributions": [
        { "key": "find", "slot": "search.group", "title": "not in the library",
          "params": [ { "name": "q", "in": "query", "from": "search.words" } ],
          "read": { "path": "/api/titles/find" },
          "show": { "template": "cards",
            "when": { "path": "held", "is": [false] },
            "card": { "title": "{title}", "line": "{year}", "picture": "{poster}",
              "open": { "key": "title", "with": { "kind": "{kind}", "id": "{id}" } } } } },
        { "key": "title", "slot": "detail", "title": "a title",
          "params": [ { "name": "kind", "in": "path" }, { "name": "id", "in": "path" } ],
          "read": { "path": "/api/titles/{kind}/{id}" },
          "show": { "template": "detail", "title": "{title}", "picture": "{poster}",
            "text": "{overview}" } }
      ]
    }
  }
}
```

### 19.3.1 The section and a contribution

| Field | Says |
|---|---|
| `extends.chino.schema` | `1`. A platform that doesn't know a section's schema sets the section aside, and the install's check says so |
| `extends.chino.pictures` | the path at the addon under which its pictures lie; a contribution's picture is a path under it (section 19.4.6). Without it the addon shows no pictures |
| `extends.chino.contributions[]` | what the addon adds, nine at the most (section 19.3.5) |
| `key` | one word of lowercase letters, digits and hyphens that starts with a letter, 32 characters at the most. No two contributions of an addon have one key |
| `slot` | where it goes: `search.group`, `title.section`, `page` or `detail` (section 19.5) |
| `title` | what an app writes after the addon's name: a group's or a section's heading, a page's name. A `detail` has none: its page is named by what it shows |
| `icon` | a `page`'s icon in a menu: a name of the portal's palette ([slots](../../docs/extending/slots.md)); any other name, or none, is the puzzle |
| `role` | who is answered the contribution: `user`, also where it names none, or `admin`. The addon's own API decides what a person may do, whatever a role says |
| `params[]` | the values its read takes: `name`, in camelCase; `in`, `path` or `query`; `type`, `string` or `int`, a string where it names none; `from`, what the slot hands over (section 19.3.2); `values`, a map from the value given to the value sent, and then only those values are taken |
| `read` | a `path` that is a GET at the addon, its placeholders filled from the values. A `page` whose rows each have a read of their own names none |
| `show` | the template and its fields (section 19.6) |
| `ord` | its order among the addon's contributions to one slot |

A path holds to the rule of a path, as every path of a descriptor does
([running the platform](../portal/operations.md#what-a-service-declares)).

### 19.3.2 What a slot hands over

A slot fixes what an addon is handed. A value named in `from` is one of these,
and nothing else is handed over:

| Slot | `from` | Is |
|---|---|---|
| `search.group` | `search.words` | the words in the search field, as typed, 200 characters at the most |
| `title.section` | `title.kind` | `movie` or `series` |
| `title.section` | `title.id` | the catalog's id of the title |
| `title.section` | `title.tmdb`, `title.imdb`, `title.tvdb` | the title's identity outside the library, where the catalog has it. A contribution that takes one the title lacks is not asked for |
| `page` | none | nothing |
| `detail` | none | the values the card or the row that opened it gave (`open.with`) |

Every call also says who the person is, in the pass (section 19.4.2): their
subject, their role and, where they are known, their limits.

### 19.3.3 How an answer is shown

`show` maps the read's answer onto a template's fields, in the words a
descriptor already has for a command's output
([running the platform](../portal/operations.md#how-an-answer-is-shown)).

- **A text** holds `{<path>}` where a value of the answer goes, or of a row of
  it, and `{<path>|<format>}` where it is written as a `count` or as `bytes`.
  A list of strings is joined by “, ”. A text whose values are all missing is
  left out.
- **`values`** map a value of the answer to the words it is written as; a
  value they don't name is written as it comes. `tones`, on a badge, and
  `states`, on a status, map it to the design system's tone or state.
- **`when`** holds a `path` and one of `is`, `not` or `set`. A row, a fact, a
  section or an action whose `when` doesn't hold is left out.
- **`items`** is the path to the rows in the answer. Without it the answer
  itself is the rows.
- **A time** is a text that gives a time in RFC 3339. The app writes it as it
  writes a notification's age ([chapter 15](./notifications.md)): “5m”, “3h”,
  “28 Oct”.
- **`open`** says what a card or a row opens: `{"key": …, "with": {…}}`, a
  `detail` contribution of the same addon with every value it takes; or
  `{"item": …}`, the catalog's id of a library title, which opens the app's
  own title page. Its `else` is what opens where the first names nothing.
- **`empty`** is the sentence a page shows when its list or its rows hold
  nothing.

Every text, declared or from an answer, is plain text. portal-api writes a
control character and a bidirectional formatting character of an answer as a
space, and cuts a value longer than its field's limit with “…”.

### 19.3.4 Actions

A row of a list and a page for one thing may offer actions, three at the most
each.

```json
{ "key": "ask", "label": "request",
  "when": { "path": "canAsk", "is": [true] },
  "params": [ { "name": "id", "type": "int" }, { "name": "title" } ],
  "with": { "id": "{id}", "title": "{title}" },
  "call": { "method": "POST", "path": "/api/requests",
            "body": { "id": "{id}", "title": "{title}" } },
  "done": { "toast": "Asked for {title}" } }
```

| Field | Says |
|---|---|
| `key`, `label` | its name among the contribution's actions, and the button's words |
| `when` | where the action is offered |
| `danger` | `true` for an action that takes something away: its button is the design system's danger button |
| `params[]`, `with` | the values the call takes, and where each comes from in the row or the answer. They are typed as a read's are: an action takes no text a person types |
| `call` | a POST at the addon: its `path`, and its `body` as JSON with `"{name}"` where a value goes, as a command's body has it |
| `confirm` | `{"text": …}`: a sentence the app asks with before it sends anything |
| `done` | `{"toast": …}`: a sentence the app shows once the addon took the action |

### 19.3.5 The rules and the limits

portal-api reads the section at install and at every refresh. It refuses an
install whose section breaks a rule, with the reason, and writes nothing:

- two contributions have one key, or a key is not of its shape; two actions
  of one contribution have one key, or an action's key is not of a key's
  shape, as it becomes a segment of the action's route;
- a slot is none of schema 1's, or a template is not one its slot takes;
- a path breaks the rule of a path; a `read` names a method or a body; an
  action's `call` is not a POST; a placeholder in a read's or a call's path
  that no value of the contribution fills and its slot doesn't hand over;
- a text or a path names a scheme or a host: a description holds no address.
  A scheme is a word followed by `:` and `/` or `\`, or one of `javascript:`,
  `data:`, `mailto:`, `tel:`, `sms:`, `file:`, `blob:`, `about:` and
  `vbscript:` followed by anything but a space; a host is `//` or `\\` or
  `www.` at the start of a word;
- `from` names what the contribution's slot doesn't hand over, or a
  contribution to `search.group`, `title.section` or `page` takes a value with
  no `from`;
- an `open` names no `detail` contribution of the same addon, or leaves out a
  value it takes;
- a contribution shows a picture and the section names no `pictures`;
- a declared text is longer than its limit, or holds a control character or a
  bidirectional formatting character;
- a `title` is one of the apps' own words for their views and menus: home,
  movies, shows, watchlist, zap, downloads, search, notifications, settings,
  account, sign out, help, more;
- a `progress` stands anywhere but on a list's row or a page for one thing;
  one of its values, or a row's `more`, is not a path into the answer; its
  `states` name a state other than `active`, `waiting` and `failed`; or it
  names neither a share nor any other value: `done`, `total`, `episodes`,
  `speed` or `left`, so that one with a text alone, or with only `failed` or
  `lastReport`, is refused (19.C21, section 19.6);
- an object names a key twice, or the section is larger than 64 KiB.

The limits of schema 1:

| Of | Limit |
|---|---|
| contributions of one addon | nine: one `search.group`, two `title.section`, two `page`, four `detail` |
| contributions an app shows of all addons | two groups in search, three sections on a title's page, four pages; those of the addons installed first |
| a `title`, a row's title on a page | 40 characters |
| a card | its title 80 characters, its line 40, its badge 12 |
| a list's row | its title 80 characters, its line 40, its note 80, its status 24; its `more` a whole number from 0 to 9,999 |
| a fact | its label 24 characters, its text 80; six facts |
| a page for one thing | its title 120 characters, six facts of 40, a text of 600, a status of 24, four sections |
| an action | its label 24 characters, its question 200, its toast 120; three actions |
| a progress (19.C21) | one on a list's row, one on a page for one thing; its text 40 characters; a share from 0 to 100; a time left of 30 days at the most; episodes each a whole number, 9,999 at the most, and of at least 1; bytes done, bytes in all and a speed each a whole number from 0 to 9,007,199,254,740,991; its failed count a whole number from 0 to 9,999; its last report a time in RFC 3339, passed on in UTC with a year from 1 to 9,999 |
| `empty` | 120 characters |
| cards in a row; rows on a page; rows of a list | 20; 6; 50 |
| values of a contribution or an action | 8 |

Nothing pages in schema 1: a list shows the first 50 rows its read gives.

## 19.4 What the server does

### 19.4.1 The three routes

portal-api serves a signed-in person what the addons add, on three routes. An
app never holds an addon's path and never builds an address from a
description: it names a contribution and sends typed values.

| Route | Answers |
|---|---|
| `GET /api/portal/contributions/chino?schema=1` | the person's contributions: for each its `addon`, the addon's name `addonTitle`, its `key`, `slot`, `template`, `title` and `icon`, in the order an app shows them; `schema`; `readAt`; and in `newer` the keys of those left out because they need a newer schema than the app asked with. It carries a tag, and answers `304` to a request that names the tag it has |
| `GET /api/portal/contributions/chino/{addon}/{key}` | one contribution's content, prepared: portal-api makes the declared read at the addon, maps the answer as `show` says and answers the template's fields. The values go in the query: `words` for a group in search, `title`, the catalog's id, for a section, and what `open.with` gave for a page for one thing |
| `POST /api/portal/contributions/chino/{addon}/{key}/actions/{action}` | runs a declared action with the values of its `with`, in the body; answers what `done` declares, its sentence filled |

For a section on a title's page, portal-api reads the title at the catalog
with the person's own token and fills `title.kind` and the identities itself.
A title the person may not see is no title there.

```json
{ "template": "cards", "addon": "example", "key": "find",
  "title": "not in the library",
  "items": [
    { "title": "The Daily Dweebs", "line": "2017",
      "picture": "/api/portal/contributions/chino/example/pictures/…",
      "open": { "key": "title", "with": { "kind": "movie", "id": "4711" } } } ] }
```

A refusal carries a code and no sentence:

| Answer | Code | When |
|---|---|---|
| `400` | `bad_value` | a value is missing or is not of its type |
| `404` | `no_such_contribution` | the person has no such contribution: it doesn't exist, is switched off, waits for approval, or is not for them |
| `409` | `addon_refused` | the addon refused the action |
| `429` | `too_many` | more calls than the bounds of section 19.4.7 allow |
| `503` | `too_many` | for a picture: more fetched at once than the server takes, after a short wait; with `Retry-After` |
| `502` | `addon_failed` | the addon didn't answer, failed, or answered what `show` can't be mapped onto |
| `504` | `addon_timeout` | the addon took longer than its bound |

chino-api's `GET /api/config` says `features.extensions`, `true` where the
platform serves these routes, so an app asks nothing of a server without
them.

### 19.4.2 The pass

For each call it makes for a contribution, a read, an action or a picture,
portal-api signs a pass and sends it as the call's bearer. The person's own
token never reaches the addon on these routes.

- **What it is.** A JSON Web Token signed with ES256, with a key of
  portal-api's own.
- **What it names.** `iss`, the platform's public origin, as portal-api knows
  it, followed by `/api/portal`; `aud`, the addon's key; `sub`, the person's
  subject, as their sign-in has it; `role`, `user` or `admin`; `iat` and
  `exp`, 60 seconds apart. And, where the token of the request says them, the
  person's limits: `limited`, `true` or `false`, and beside `true` `libraries`
  and `max_rating`, as the token has them. Left out, the limits are not known;
  a picture's pass never says them. Nothing else: no name, no email address.
  (Amended on 22 December 2026.)
- **The key.** The operator makes the key at install and keeps it in a Secret
  of the platform, which every replica of portal-api reads.
  `GET /api/portal/pass/keys` answers the public half as a JWK Set, without a
  sign-in. When the key is replaced, by deleting its Secret, the set holds the
  one before for 10 minutes, as a pass lives 60 seconds; a key the set no
  longer holds is trusted nowhere. An addon chart can't render an object named
  after a platform Secret, so no addon can plant a key.
- **What an addon checks.** The signature, against the set, which it reads
  from the portal-api of its own platform, again when it meets a key it
  doesn't know and at least every 5 minutes, keeping only the keys the set
  holds now; that `aud` is its own key; and that `exp` has not passed. An
  addon that is told its platform's address checks `iss` against it too.
- **What it is good for.** The addon's own API, for a minute. No service of
  the platform takes this pass, as each checks tokens of the identity provider.
  What an automation calls with is a pass of another type, which the platform's
  services are to take for the commands open to automations
  ([running the platform](../portal/operations.md#what-an-automation-acts-as),
  change R.C32, proposed).
- **What it is not.** The portal's app proxy is as built: an addon's console
  and its commands are still handed the person's token whole
  ([releases one can trust](../platform/trust.md#what-an-addon-builds-on)).

The subject is the one an addon posts a notification to
([notices](../../docs/extending/notices.md)), so an addon can tell the person
who asked that what they asked for is there.

### 19.4.3 Approval

An admin approves what an addon adds to the apps and what it is handed.

- **The check.** The install's check lists each contribution in words: where
  it goes, its title, what the addon is handed for it, and, for one only
  admins are answered, that it is for admins only (section 19.13).
  `zae addon add` shows the same in its plan. The check names the manifest it
  read by its hash, and an install that approves names that hash: an addon
  that serves another manifest since is refused, and nothing is approved.
- **The install.** Confirming the install in the portal approves what the
  check listed. A scripted install approves it with `approveContributions`,
  `true`; without it the addon is installed and its contributions wait.
- **A refresh that asks for more.** A contribution that is new, that moved to
  another slot, that is handed more than was approved, or that is answered to
  more people than admins where admins only were approved, waits. No app is
  answered it until an admin approves it, in settings, addons, or with
  `zae portal contributions approve`. A chart addon's upgrade is such a
  refresh. What was approved before stays as it is.
- **What is kept.** portal-api keeps, for each contribution, its slot, what it
  is handed, who is answered it, what of these was approved, for which
  manifest, and whether it is on. A contribution counts as approved only where
  what was approved covers what the manifest says now; where the manifest
  changed without a check, as by an older portal-api, it is decided again as a
  refresh is. It keeps no content.

### 19.4.4 The switches

Each contribution has a switch, on once it is approved. Off, no app is
answered it, and it goes from the apps the next time they ask.

| Where | What |
|---|---|
| The portal, settings, addons | the addon's row lists its contributions, each with where it goes, its title, whether it waits for approval, and its switch |
| `zae portal contributions` | every addon's contributions: addon, key, where it goes, title, approved or waiting, on or off |
| `zae portal contributions on`, `off` | the switch of one contribution, named by its addon and its key; each asks first, and on shows what the contribution is handed |
| `zae portal contributions approve` | approves the contributions of one addon that wait, after showing what each is handed; it approves only what it showed: where what waits changed since, it is refused and approves nothing |

portal-api declares these commands in its own descriptor
([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md)).
Removing an addon removes its contributions with its slot rows and its
notifications.

### 19.4.5 Who is answered what

- **A signed-in person**, and nobody else.
- **By role.** A contribution for admins is answered to an admin alone.
- **Not an account with a rating cap, nor one limited to some libraries**
  (P.C5). The list is empty for it and each contribution is none, so no read
  and no action of it reaches an addon: an addon's titles have no rating and
  are in no library. portal-api reads both limits
  from the token of each request, so a limit that is set or taken away holds
  from the account's next token, and a token whose limits can't be read counts
  as limited. A picture's sealed address made before the limit was set still
  holds until it ends, and its picture is still fetched with a pass (section
  19.4.6). A notification about a library title still reaches the account,
  held to its limit as [chapter 15](./notifications.md) has it. (Amended on
  22 December 2026.)
- **Nor an addon's buttons, for either limit.** A row of a slot that an addon
  owns, such as a button of `search.empty` (section 19.2.1), is left out for
  an account with a rating cap or limited to some libraries. A row that no
  addon owns is answered to everyone. (Amended on 22 December 2026.)
- **Only what is approved and on**, of an addon that is installed and whose
  app is switched on.

### 19.4.6 Pictures

A picture is a path at the addon, under the section's `pictures`. portal-api
writes into the content an address of its own for it, under the content
route, sealed: it holds the addon, the path, whom it was made for and when it
ends, 24 hours on. The address needs no sign-in, as a picture's request
carries none. Asked for it, portal-api fetches the picture at the addon with a
pass and passes it on: JPEG, PNG or WebP, 2 MiB at the most.

An app fetches a picture at that address and nowhere else. A picture an
answer names on another host is left out, and the card shows the stand-in an
app draws for a title without artwork.

### 19.4.7 The bounds of a call

| Bound | Is |
|---|---|
| How long a read may take | 5 seconds; 3 for a group in search |
| How long an action may take | 10 seconds |
| How large an answer may be | 256 KiB |
| How often | 60 reads and 10 actions a minute, for one person and one addon |

Two contributions of one addon that name the same read with the same values
share one call: portal-api keeps a read's answer for ten seconds, for the
person it was made for, so the two sections of a title's page are one request
to the addon. An answer that carries a progress in the state `active` is kept
for 4 seconds alone, so that a page that reads again every 5 seconds while a
bar moves (section 19.8) gets a new answer each time. It keeps no answer
longer.

## 19.5 The slots

An addon's content follows the app's own, under a heading that names the
addon: the addon's name, a dot, then the contribution's title, the name
quieter. The name is the one the portal has for the addon's app.

### 19.5.1 A group in search

A contribution to `search.group` is a group of its own under the library's
results ([chapter 9](./search.md)). Figure 19.1 shows it on a computer.

![Figure 19.1: An addon's group in search, on a computer](./img/addons-search-computer.png)

Figure 19.1: An addon's group in search, on a computer.

1. **The group's heading**: the addon's name, then the group's title, under
   the library's own groups.
2. **A card**, at the size of the library's posters: its picture, its title
   and its line. It opens the addon's page for that title (section 19.5.4).

- The app asks for the group with the library's search, a quarter of a second
  after the last key, from the second character on. It never holds the
  library's results back: the group shows when it is answered.
- The group stands after the library's groups, **titles** and **cast &
  crew**. Where the library found nothing, it stands under **no matches**
  (figure 19.29).
- Where an addon adds a group to search, the app shows no buttons of the old
  slot `search.empty`, even while the group is empty, failed or not yet
  answered: they stay only on a server where no addon adds a group to search
  (19.C22). The app tells by its list of contributions: one to
  `search.group` among them is such a group.
- It is one line of up to 20 cards, scrolling sideways. A group with nothing
  in it, one that failed and one not answered within 3 seconds are left out
  with their heading.
- A screen reader hears the group after the library's count: its heading and
  how many it holds.

Figure 19.2 shows the group on a phone held upright, where the line scrolls
sideways as the cast and crew's does. Held sideways it is the same line under
the library's six to a line.

![Figure 19.2: An addon's group in search, on a phone held upright](./img/addons-search-phone.png)

Figure 19.2: An addon's group in search, on a phone held upright.

1. **The group's heading**, as on a computer.
2. **A card**, as wide as the library's posters above it.

Figure 19.3 shows it on a TV, beside the keyboard.

![Figure 19.3: An addon's group in search, on a TV](./img/addons-search-tv.png)

Figure 19.3: An addon's group in search, on a TV.

1. **The group's heading**, under the library's titles. The focus moves down
   from the library's results into the group, and the results scroll with it.
2. **A card.** OK opens the addon's page for that title; back returns to the
   results with the focus on the card. The focus is never on nothing: on back
   it goes at once to the first result in search, or to **play** on a title's
   page, and moves to the card when the card shows, unless the person moved it
   meanwhile; a group or a section that doesn't come leaves it where it is.

### 19.5.2 Sections on a title's page

A contribution to `title.section` is a section on a library title's page
([chapter 6](./title-actions.md)): lines of facts, or a row of cards.
Figure 19.4 shows two of them on a movie's page on a computer, further down
the page.

![Figure 19.4: An addon's sections on a title's page, on a computer](./img/addons-title-computer.png)

Figure 19.4: An addon's sections on a title's page, on a computer.

1. **A section's heading**: the addon's name, then the section's title, after
   **more like this**.
2. **Facts**: each a label and a value under it. Here the addon says who
   asked for the title and when, to an admin alone, which is the addon's own
   rule.
3. **A section of cards**, as a row of the page: here, titles like this one
   that the library doesn't hold.

- The sections stand after **more like this**, or last on the page where the
  title has none, three at the most.
- The app asks for them once the page's own parts show. A section with
  nothing in it and one that failed are left out with their heading.
- An episode's page is its show's: the section is asked for the show.
- Nothing of an addon joins the page's row of actions, and nothing of it is
  in the player.
- The page built from the phone while the server can't be reached has no
  sections ([chapter 13](./downloads.md)).

Figure 19.5 shows the sections on a phone held upright.

![Figure 19.5: An addon's sections on a title's page, on a phone held upright](./img/addons-title-phone.png)

Figure 19.5: An addon's sections on a title's page, on a phone held upright.

1. **Facts**, one under the other.
2. **A section of cards**, scrolling sideways.

Figure 19.6 shows them on a TV.

![Figure 19.6: An addon's sections on a title's page, on a TV](./img/addons-title-tv.png)

Figure 19.6: An addon's sections on a title's page, on a TV.

1. **The focus** moves down from **more like this**.
2. **Facts** take no focus: they scroll into view with the row after them.
3. **A section of cards** is a row the focus moves into, card by card.

### 19.5.3 A page of the addon's own

A contribution to `page` is a page inside the frame
([chapter 2](./frame.md)): several rows of cards, or a list. Figure 19.7
shows a page with rows on a computer: a page to discover titles.

![Figure 19.7: A page with rows of cards, on a computer](./img/addons-rows-computer.png)

Figure 19.7: A page with rows of cards, on a computer.

1. **A row's title.** The page is headed by the addon's name and the page's
   title.
2. **A card**, with a badge on a line of its own. A card of a title the
   library holds opens the app's own title page; any other opens the addon's
   page for it.
3. **The next row.** A page holds up to six rows of up to 20 cards.

- The page keeps the frame. No view of the rail or the tabs is current while
  it shows, as on a title's page.
- On the web the page has an address of its own, so a reload, a link or back
  brings the person to it.
- A row with nothing in it and a row that failed are left out with their
  title. A page all of whose rows are left out says so (section 19.12).

Figure 19.8 shows the page on a phone held upright.

![Figure 19.8: A page with rows of cards, on a phone held upright](./img/addons-rows-phone.png)

Figure 19.8: A page with rows of cards, on a phone held upright.

1. **The back arrow**, with the addon's name and the page's title in place of
   the bar. The tabs stay.
2. **A badge**, as wide as its card at the most.
3. **A row further down.** Each row scrolls sideways by itself.

Figure 19.9 shows it on a phone held sideways: the same rows beside the rail,
under the slimmer bar.

![Figure 19.9: A page with rows of cards, on a phone held sideways](./img/addons-rows-side-phone.png)

Figure 19.9: A page with rows of cards, on a phone held sideways.

Figure 19.10 shows the page on a TV.

![Figure 19.10: A page with rows of cards, on a TV](./img/addons-rows-tv.png)

Figure 19.10: A page with rows of cards, on a TV.

1. **The focus** starts on the first card of the first row. OK opens it;
   left and right move along the row, which runs past the safe area.
2. **The next row.** Down moves to it, and the page scrolls with the focus.

Figure 19.11 shows a page with a list on a computer: what was asked for.

![Figure 19.11: A page with a list, on a computer](./img/addons-list-computer.png)

Figure 19.11: A page with a list, on a computer.

1. **A row**: its picture, its title, its line and a note under them; then
   its status, how long ago, and the row's menu, which holds the row's
   actions.
2. **A row of a title the library holds** opens the app's own title page. Any
   other row opens the addon's page for it, where it names one.

Figure 19.12 shows the list on a phone held upright.

![Figure 19.12: A page with a list, on a phone held upright](./img/addons-list-phone.png)

Figure 19.12: A page with a list, on a phone held upright.

1. **The status and how long ago**, under the row's lines.
2. **The row's menu**, the design system's action menu.

Figure 19.13 shows it on a TV.

![Figure 19.13: A page with a list, on a TV](./img/addons-list-tv.png)

Figure 19.13: A page with a list, on a TV.

1. **The focused row.** OK opens what the row leads to. Holding OK opens the
   row's actions, as it opens a card's menu.

### 19.5.4 A page for one thing

A contribution to `detail` is a page for one thing the addon knows, such as a
title the library doesn't hold. A card or a row opens it. Figure 19.14 shows
it on a computer.

![Figure 19.14: A page for one thing, on a computer](./img/addons-detail-computer.png)

Figure 19.14: A page for one thing, on a computer.

1. **The addon's name**, over the page.
2. **The facts**, in one line with dots between them. A fact the addon
   doesn't have is left out, with its dot.
3. **An action**, the design system's emphasized button for the first one.
4. **A section of cards**, with a title of the addon's own.

- The page has a picture at a poster's size, a title, the facts, a text, a
  status and up to three actions, then up to four sections of cards. What the
  addon doesn't give is left out.
- It is never the page of a library title: a card that names one opens the
  app's own title page.
- On the web it has an address of its own, with the values that opened it.

Figure 19.15 shows it on a phone held upright.

![Figure 19.15: A page for one thing, on a phone held upright](./img/addons-detail-phone.png)

Figure 19.15: A page for one thing, on a phone held upright.

1. **The back arrow**, with the addon's name in place of the bar.
2. **An action**, across the page's width.

Figure 19.16 shows it on a TV.

![Figure 19.16: A page for one thing, on a TV](./img/addons-detail-tv.png)

Figure 19.16: A page for one thing, on a TV.

1. **The focus** starts on the first action. Where the page has none, it
   starts on the first card.
2. **A section of cards**, which the focus moves down to.

### 19.5.5 Reaching a page

An addon's page is never a tab and never one of the views of the rail. It is
reached in three ways: from the frame, from a card or a row of the same
addon, and from a notification.

On a computer and a phone the pages are in the avatar's menu, as figure 19.17
shows.

![Figure 19.17: An addon's pages in the avatar's menu, on a computer](./img/addons-menu-computer.png)

Figure 19.17: An addon's pages in the avatar's menu, on a computer.

1. **The pages**, in a group of their own under the app's own items: each
   with its icon and its title, and the addon's name, quieter, at its end.
2. **sign out** stays last, set apart.

The group is there while the server offers a page, four at the most, and goes
with them; nothing else in the menu moves. On a phone it is the same menu.

A TV's avatar opens who's watching, so its pages are behind one item of the
rail, as figure 19.18 shows.

![Figure 19.18: More, on a TV](./img/addons-more-tv.png)

Figure 19.18: More, on a TV.

1. **more**, at the rail's foot, over notifications and settings. It is there
   while the server offers a page, and current while one of them shows.
2. **A page**, with the addon's name at its end. OK opens it; back returns
   here.

### 19.5.6 A notification that opens a page

A notification may name a contribution of the addon that sent it: `open`,
with a `key` and the values a page for one thing takes. portal-api takes it
in place of a link, from the addon's own service account, and refuses one
that names no page of that addon.

- A notification still leads to one place ([chapter 15](./notifications.md)):
  its title first, else the page it names, else its link.
- The page opens in the app, on a TV too, under **open page**.
- One that names a page the server no longer offers the person only marks it
  read.

### 19.5.7 What comes later

Two more places are specified with a change of their own, and nothing of them
is built before it is approved:

- **A row on home**, `home.row`: a row of cards after the app's own rows
  ([chapter 4](./home.md)), with nothing handed over.
- **Suggestions from what a person watched.** An addon would be handed the
  person's recent viewing, which no slot hands over today. That takes the
  admin's approval at install and a switch for each person, and is decided
  when it is specified.

The platform's own row of library titles for one person, made from what they
watched, is not a contribution: it is the platform's own change (story
[#660](https://github.com/zaentrum/zaentrum/issues/660)).

## 19.6 The templates

An app draws five templates, each with its own parts, on the design system.
Which slot takes which:

| Template | Draws | Slot | From the design system |
|---|---|---|---|
| `cards` | one line of cards | `search.group`, `title.section` | chino's own card and row ([chapter 5](./browse.md)); the badge |
| `facts` | lines of a label and a value | `title.section` | its text |
| `rows` | several rows of cards, each with a title | `page` | chino's own row ([chapter 4](./home.md)); the badge |
| `list` | rows of one thing each | `page` | its status and its action menu |
| `detail` | a page for one thing | `detail` | its heading, buttons and status |

| Template | Fields |
|---|---|
| `cards` | `items`; `when`; `card`: `title`, `line`, `picture`, `badge` (a text and its `tones`), `open` |
| `facts` | `facts[]`: each a `label` and a `text` or a `time`, with a `when` |
| `rows` | `rows[]`: each a `title`, a `read` of its own or `items` in the page's, a `when`, and a `card`; `empty` |
| `list` | `items`; `when`; `row`: `title`, `line`, `picture`, `note`, `status` (a text and its `states`), `time`, `progress`, `more`, `open`, `actions[]`; `empty` |
| `detail` | `title`, `picture`, `facts[]`, `text`, `status`, `progress`, `actions[]`, `sections[]`: each a `title`, `items` and a `card` |

`progress` comes with 19.C21; figures 19.19 to 19.22, 19.30 and 19.31 draw it.

`more` on a row is the path to how many more there are of what the row stands
for, such as how many more people asked for a title: a whole number from 0 to
9,999, and 0 is passed on as 0. portal-api passes it on as a number where the
answer holds one, and leaves it out where it is missing, null, no number, a
fraction, below 0 or past its limit, so a row with more than 9,999 more says
nothing of them.

- **A card** is a poster at the size the library's have on that screen, its
  title on as many lines as theirs and its line under it, in the faces a library card has. A
  badge stands under the line, on a line of its own, in one of the design
  system's tones: neutral, blue, green or amber. It carries no status marks
  and no menu.
- **The cards of one group, section or page are one size.** A card keeps its
  line's place when it has no line, and where one card has a badge every card
  keeps a badge's place. So the cards end on one edge, and their titles, lines
  and badges stand level, as the library's cards do. Where no card has a badge
  the cards are as high as the library's.
- **A picture** is a poster, two wide and three high. Without one, the app
  draws its stand-in for a title without artwork.
- **A status** is the design system's status, in one of its states: neutral,
  information, success, warning or error.
- **A row of a list** is at least 56 px high on a computer and 64 dp on a
  phone, with a touch area of 48 dp for its menu. On a TV it is a row that
  takes the focus as a whole.
- **Every control** has the height of the design system's size for the
  screen, as the title page's row has it ([chapter 6](./title-actions.md)).
- **A progress** says how far something on its way is: a requested title
  being fetched, say. It is the design system's progress bar, as its
  [loading and progress](https://nalet.github.io/design-system/patterns/loading-and-progress/)
  draws it, with its value in words on the line under it. On a list's row it
  stands under the row's lines, as wide as they are, and the row grows by its
  height; on a page for one thing it stands under the status. The step itself,
  such as “on its way” or “being prepared”, is the row's or the page's status,
  in the addon's words.

| Field of `progress` | Says |
|---|---|
| `share` | the path to how much is done, a number from 0 to 100. Where it is missing, null, no number or out of range, the share isn't known |
| `done`, `total` | the paths to the bytes done and the bytes in all, each a whole number from 0 to 9,007,199,254,740,991, the largest whole number every app reads exactly: “1.4 of 2.2 GB” |
| `episodes` | `{"done": …, "of": …}`, the paths to the episodes of a show that are there, and of how many: “3 of 8 episodes”, each a whole number, 9,999 at the most and of at least 1, so “0 of 0” and “2.5 of 8” are none. Where the answer gives both, they take the place of the size in the value line; else the size shows. More done than in all is passed on as it is, not cut |
| `speed` | the path to the bytes a second, a whole number as `done` is: “12 MB/s” |
| `left` | the path to the seconds still to go: “about 4 minutes left” |
| `failed` | the path to how many of a show's episodes failed, a whole number from 0 to 9,999, and 0 is passed on as 0. Where it is missing, null, no number, a fraction, below 0 or past its limit, it is left out. It rides along: it makes no progress of its own, and a progress that names it and no other value is refused at install |
| `lastReport` | the path to the time of the last report, a text in RFC 3339, such as `2026-12-01T10:00:00Z`; portal-api passes it on in UTC, to the second, and a time whose year in UTC is not from 1 to 9,999 is left out. Where it is missing, null, no text or in another form, it is left out. It rides along as `failed` does |
| `text` | the addon's own words after the numbers, a text: “waiting for a source” |
| `state` | a text and its `states`: `active`, `waiting` or `failed`, which draw the bar blue, grey or red; without one, `active` |
| `when` | where it shows |

- **The value line** is written by the app, in the person's language: the
  share, then the size or the episodes, the speed and the time left, then the
  addon's text, with “ · ” between them. Each the addon doesn't give is left
  out, and the app guesses none: a speed of 0, and a time left while nothing
  moves, are left out too. portal-api passes the values on as numbers, and
  leaves out one that is no number, is below 0, or is past its limit, a
  fraction of a byte, of a byte a second or of an episode, and episodes of
  none in all; bytes done more than in all leave out the size. A progress
  whose share, size, episodes, speed, time left and text the answer leaves
  all missing is left out, and the row or the page shows without one; the
  failed count and the time of the last report ride along with a progress
  that says something else and make none of their own.
- **A share that isn't known** draws no bar, as the design system has it,
  since a bar that doesn't move reads as stuck: while it is `active`, the
  design system's small loader stands before the value line; while it waits
  or failed, the value line alone.
- **Waiting and failed.** A bar that waits is grey and keeps its share; one
  that failed is red at the share it reached, with no speed and no time
  left. Once something is done the addon gives no progress, and its status
  says so: the bar goes and the result takes its place.
- **On a TV** a progress is drawn as on a computer and takes no focus: the
  row is focused as a whole, as before.
- **For a screen reader** it is the platform's own progress control, named
  by the row's or the page's title, with its value in words: “62%, 1.4 of
  2.2 GB”.

Figure 19.19 shows a list with two rows on their way, on a computer.

![Figure 19.19: A list's rows with a progress, on a computer](./img/addons-progress-list-computer.png)

Figure 19.19: A list's rows with a progress, on a computer.

1. **The progress** under the row's lines: the bar, blue while it is
   `active`, and the value line under it, “62% · 1.4 of 2.2 GB · 12 MB/s ·
   about 4 minutes left”.
2. **The step**, the row's status in the addon's words, “on its way”.
3. **A show partly there**: the episodes in the size's place, “2 of 3
   episodes”.

Figure 19.20 shows the list on a phone held upright.

![Figure 19.20: A list's rows with a progress, on a phone held upright](./img/addons-progress-list-phone.png)

Figure 19.20: A list's rows with a progress, on a phone held upright.

1. **The progress** under the status and how long ago, as wide as the row's
   lines.
2. **The next row's progress**, so every row on its way moves while the page
   reads again.

Figure 19.21 shows it on a TV.

![Figure 19.21: A list's rows with a progress, on a TV](./img/addons-progress-list-tv.png)

Figure 19.21: A list's rows with a progress, on a TV.

1. **The focused row**, focused as a whole, as before.
2. **The progress**, as on a computer. It takes no focus, and a read keeps the
   focus on its row.

Figure 19.22 shows a page for one thing with a progress, on a phone.

![Figure 19.22: A page for one thing with a progress, on a phone held upright](./img/addons-progress-detail-phone.png)

Figure 19.22: A page for one thing with a progress, on a phone held upright.

1. **The status**, the step in the addon's words.
2. **The progress** under it, across the page's width.

A description holds no colour, size or address, and an app draws nothing it
wasn't given a field for. Its texts are plain: whatever they hold is kept as
written and shown as text, never read as markup.

## 19.7 Actions

An action is a button: on a page for one thing, in a row's menu. It is a
declared POST to the addon's own API and takes no typed text, so it works
with a remote.

Where the addon declares a question, the app asks first, as figure 19.23
shows.

![Figure 19.23: The question before an action, on a phone](./img/addons-question-phone.png)

Figure 19.23: The question before an action, on a phone.

1. **The dialog**, the design system's, titled with the action's label.
2. **The addon's sentence.**
3. **The action**, repeated as the confirming button, after **cancel**: the
   danger button where the addon marks the action so, else the emphasized
   one. On a TV the dialog has no ✕ and the focus starts on **cancel**.

While an action is sent its button rests, so a second press sends nothing.
Figure 19.24 shows the page once the addon took it.

![Figure 19.24: After an action, on a computer](./img/addons-done-computer.png)

Figure 19.24: After an action, on a computer.

1. **The contribution is read again**, so the page shows what is true now:
   here a status in place of the button.
2. **The toast**, the design system's, with the sentence the addon declared.
   It leaves by itself.

An action that failed shows no toast: the design system's warning banner
stands on the page, with the app's own sentence (section 19.13), until the
person leaves the page or the action works. Nothing on the page changes.

## 19.8 Asking the server, and what an app keeps

- **When.** Where the server says `features.extensions`, an app asks for the
  list of contributions once the person is signed in, when it comes back to
  the front, and every five minutes while it is shown. It asks for a
  contribution's content when the place that shows it opens.
- **While something is on its way** (19.C21). A page that shows a progress
  which is `active` reads its contribution again every 5 seconds, and one
  whose progresses all wait, every 30 seconds. portal-api keeps an answer
  with an `active` progress for 4 seconds, not 10, so each read is new
  (section 19.4.7). Five seconds is often enough
  for a speed and a time left to mean something, and it is one read of one
  contribution for one open screen, which portal-api and the addon bear and a
  phone's battery hardly feels while the screen is on; a number that stands
  still for minutes looks broken. It never reads while the app is hidden: a
  tab in the background, an app not in front, a TV whose screen is off or
  shows something else. Back in front it reads at once. Once the page shows
  no progress, it reads no more until it opens again. A read changes only
  what changed: the focus stays on its row, or on the row that took its place
  where it left the list; the page stays scrolled where it was, and a row's
  menu that is open stays open. A screen reader is told when a row's or the
  page's status changes, such as “Sintel, being prepared”, and when a
  progress ends, done or failed, once; never each number as it moves.
- **What it keeps.** The list, for the server's origin and the account's
  subject, with its tag, so that it draws at once and corrects itself. It
  keeps no content beyond the screen that shows it.
- **One server, one account.** Changing the server, switching to another
  account and signing out drop the list at once, as they drop the
  notifications ([chapter 15](./notifications.md)). Nothing of one server
  shows while the app is connected to another, and a notification's page is
  looked up in the connected server's list alone.
- **Without the server.** An app shows no contributions while the server
  can't be reached. Downloads play as before.
- **Versions.** An app asks with the highest schema it knows and is answered
  with that or less. It ignores a field it doesn't know. A contribution whose
  slot or template it doesn't know is left out whole, never half drawn. No
  description names an app's version.
- **What needs a release of the apps.** A new slot or template does, on every
  app at once
  ([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md)).
  A new addon, page, section, wording or action needs none.

## 19.9 Accessibility, languages, and what a screen can't draw

- **Screen readers and the keyboard.** A contribution is drawn with the app's
  own controls, so what [chapter 2](./frame.md) sets out holds for it: every
  control has a name, a kind and a state, and the order of focus is the order
  of reading. A card is named by its title, a row's menu “actions for” and
  its title, a group by its heading. portal-api refuses a section whose
  action has no label or whose group, section or page has no title.
- **Text size and motion** follow the device, as everywhere in the app.
- **Languages.** An addon's words are the addon's, and are shown as it wrote
  them
  ([ADR-0023](../../docs/adr/0023-languages-and-accessibility.md)). The app
  sends the person's language with every call, portal-api passes it on, and
  the addon answers in it or in its own. Times, counts and sizes are values
  the app writes in the person's language. The words around a contribution
  are the app's, from the message catalogue.
- **A TV** follows no link and types no text. A link of the slot
  `search.empty` shows its address, as today, where the slot's buttons show at
  all: only on a server where no addon adds a group to search (19.C22).
- **What the templates can't draw** is the addon's own page on the server,
  opened in a browser, as a slot's link opens it today. No app shows an
  addon's web page inside itself.

## 19.10 What the server adds, in settings

Settings name the addons that add to the app
([chapter 16](./settings.md)), so that nothing an app shows is hidden from
the person who uses it. Figure 19.25 shows the group on a phone.

![Figure 19.25: Settings on a phone, further down: what the server's addons add](./img/addons-settings-phone.png)

Figure 19.25: Settings on a phone, further down: what the server's addons add.

1. **addons**, a group of its own before **about**, there while the server
   has a contribution for the person.
2. **An addon**: its name and, as its value, what it adds, in the app's own
   words: search, a title's page, pages.

The group holds nothing to press, and no line explains it. On a computer and a
TV it is the same group, in the place settings have for it there.

## 19.11 Changes

Every difference between section 19.2 and the target is one change in the
table. A change names where it is built, what is there today and the target,
with the section or the figure that sets it out; it is built as its row says,
and nothing else changes with it. The order is the order of
[ADR-0026](../../docs/adr/0026-addons-extend-the-viewer-apps.md): the
server's changes and the web's first, 19.C1 to 19.C14, with the first addon
that takes requests as the example; then the phone app, Android TV and the
Samsung TV app, each as the web has it by then. The web is the reference the
other apps follow. The addon's own side is the addon's, and no change here.

| No. | Change | Apps | Today | Target | Status |
|---|---|---|---|---|---|
| 19.C1 | The descriptor's section for the apps | Server, Docs | for the apps a descriptor declares `ui.slots` alone: a button each, a link or an action, in the slot `search.empty` (section 19.2.3) | section 19.3: portal-api reads `extends.chino` of a descriptor of version 2 at install and at refresh: its schema, its `pictures` and its contributions, each with its slot, its values and what the slot hands over, its read, its template and its actions; it refuses an install whose section breaks a rule or a limit of section 19.3.5, with the reason, and sets aside a section of a schema it doesn't know; a platform before this change ignores the section; [extending the apps](../../docs/extending/apps.md) says the contract for an addon's author (the owner 2026-12-07) | built |
| 19.C2 | An install says what an addon adds to the apps, and an admin approves it | Server, Portal, CLI | the install's check lists the app, the tiles, the slot rows and the components it would create, and the admin confirms the install as a whole | section 19.4.3: the check and `zae addon add`'s plan list each contribution with where it goes, its title and what the addon is handed for it, in the words of section 19.13; confirming the install approves them, a scripted install with `approveContributions`; a refresh, a chart addon's upgrade among them, whose contribution is new, moved or handed more leaves that one waiting until an admin approves it, and what was approved stays (the owner 2026-12-07) | built |
| 19.C3 | A switch for each contribution | Server, Portal, CLI | a slot row has a switch in the registry's console; nothing else of an addon in the apps can be switched | section 19.4.4: settings, addons lists an addon's contributions, each with where it goes, its title, whether it waits and its switch; portal-api declares `zae portal contributions`, `contributions on`, `off` and `approve`; a contribution that is off is answered to no app; removing the addon removes its contributions (the owner 2026-12-07) | built |
| 19.C4 | portal-api serves a person's contributions | Server, Docs | portal-api serves a slot's rows, which chino-api copies for the apps, and its proxy passes everything under an app's key on to the addon | sections 19.4.1 and 19.4.5 to 19.4.7: the three routes, the list with its tag and `newer`, the content prepared from the declared read, and a declared action; only what a contribution declares is called; a section's title read at the catalog with the person's token; the refusals' codes; who is answered what, an account with a rating cap or limited to some libraries nothing (amended on 22 December 2026); pictures at sealed addresses of portal-api's own; the bounds of a call, and one call for two contributions with one read; chino-api's `/api/config` says `features.extensions`; [what the apps send](../../docs/releases.md#what-the-apps-send) says that on a server with such an addon what a slot hands over goes on to that addon (the owner 2026-12-07) | built |
| 19.C5 | The pass | Server, Operator, Docs | the portal's proxy hands an addon the person's token whole, for its console, its slot actions and its commands | section 19.4.2: for each call it makes for a contribution, portal-api signs a pass of its own, valid for 60 seconds, that names the person's subject, their role and that addon as its audience and nothing else, and sends it in place of the person's token; the operator makes the key and portal-api publishes its public half at `GET /api/portal/pass/keys`; the documentation says what an addon checks, and the sample addon checks it; the proxy for consoles and commands stays as built (the owner 2026-12-07; amended on 22 December 2026: the pass also says the person's limits where their token does, as section 19.4.2 has it) | built |
| 19.C6 | A notification names a page | Server | a notification holds a title, a text, a link and a library title's id | section 19.5.6: an addon's service account may post `open`, a contribution of its own with the values it takes, in place of a link; portal-api refuses one that names no page of that addon, and chino-api's copy of the notifications passes it on (the owner 2026-12-07) | built |
| 19.C7 | The web asks what the server's addons add | Web | the web reads the rows of the slot `search.empty` when a search found nothing, and the notifications; nothing else of an addon reaches it | section 19.8: where the server says `features.extensions`, the list of contributions once signed in, when the tab is shown again and every five minutes while it is shown, with the highest schema the web knows; the list kept for the account with its tag and dropped at sign-out; a contribution whose slot or template the web doesn't know left out whole (the owner 2026-12-07) | built |
| 19.C8 | The templates | Web | an addon's row is drawn as one button | section 19.6 and the figures of section 19.5 at a computer's and a phone's size: `cards`, `facts`, `rows`, `list` and `detail`, built from the design system's parts and chino's own cards and rows; every text as plain text; a picture from the address the content names and from nowhere else; the states of section 19.12 (the owner 2026-12-07) | built |
| 19.C9 | An addon's group in search | Web | an addon shows only where a search found nothing, as buttons | section 19.5.1, figures 19.1, 19.2 and 19.29: after the library's own results, a group for each contribution to `search.group`, two at the most, headed by the addon's name and the group's title; asked for with the library's search from the second character on and never holding it back; one line of up to 20 cards; left out where it is empty, failed or not answered within 3 seconds; said to a screen reader after the library's count (the owner 2026-12-07) | built |
| 19.C10 | An addon's sections on a title's page | Web | the page shows nothing of an addon | section 19.5.2, figures 19.4 and 19.5: after **more like this**, or last on the page, a section for each contribution to `title.section`, three at the most, as facts or as a row of cards; asked for once the page's own parts show; left out where empty or failed; nothing in the row of actions (the owner 2026-12-07) | built |
| 19.C11 | An addon's pages, and the way to them | Web | a slot's link opens the addon's console in the same tab; the avatar's menu holds the app's own items | sections 19.5.3 to 19.5.5, figures 19.7 to 19.9, 19.11, 19.12, 19.14, 19.15 and 19.17: a page with rows of cards or with a list, and a page for one thing, inside the frame, each with an address of its own; a card of a library title opens the app's own title page; the pages in the avatar's menu, in a group of their own before **sign out**, four at the most, each with its icon, its title and the addon's name; never a tab or a view of the rail (the owner 2026-12-07) | built |
| 19.C12 | Actions | Web | a slot's action is sent with the person's token, and nothing says how it went | section 19.7, figures 19.23 and 19.24: the design system's button, resting while it is sent; the design system's dialog first where the addon declares a question; then the declared toast, and the contribution read again; where it failed, the warning banner with the sentence of section 19.13, never a toast (the owner 2026-12-07) | built |
| 19.C13 | A notification opens an addon's page | Web | a notification leads to its title, else to its link, in the same tab | section 19.5.6: a notification that names a page opens it in the app, under **open page**; its title still comes first; one whose page the server no longer offers only marks it read (the owner 2026-12-07) | built |
| 19.C14 | Settings say what the server adds | Web | settings name no addon | section 19.10, figure 19.25: a group **addons** before **about**, there while the server has a contribution for the person: each addon by its name with what it adds, in the words of section 19.13 (the owner 2026-12-07) | built |
| 19.C15 | The phone app draws what the web draws | Phone app | the phone app draws the buttons of `search.empty`, a link in the phone's browser, and the notifications | built once 19.C7 to 19.C14 are built on the web: all of them in the phone app, on Android and iOS, at the phone's size held upright and sideways (figures 19.2, 19.5, 19.8, 19.9, 19.12, 19.15, 19.23, 19.25, 19.26 and 19.29); the list kept for the server and the account and dropped when either changes; no contributions while the server can't be reached; a page with a back arrow and its name in place of the bar, the tabs staying (the owner 2026-12-07) | built |
| 19.C16 | Android TV draws what the web draws | Android TV | Android TV draws the buttons of `search.empty`, a link as a picture code and its address, and the notifications | built once 19.C15 is built: 19.C7 to 19.C14 on Android TV at the TV's size (figures 19.3, 19.6, 19.10, 19.13, 19.16, 19.18 and 19.27); **more** at the rail's foot while the server offers a page, current while one shows; the focus as sections 19.5 and 19.7 set it out; the question's focus on **cancel**; a row's actions on a held OK (the owner 2026-12-07) | built |
| 19.C17 | The Samsung TV app draws what the web draws | Samsung TV | the Samsung TV app draws the buttons of `search.empty`, a link as its address, and the notifications | built last, once 19.C16 is built: 19.C7 to 19.C14 on the Samsung TV app, as Android TV has them (the owner 2026-12-07) | approved |
| 19.C18 | An addon's row on home | Server, Web, Phone app, Android TV, Samsung TV | home shows nothing of an addon | section 19.5.7: the slot `home.row`, a row of up to 20 cards after the app's own rows, one an addon and two in all, with nothing handed over; left out where empty or failed. Its section and figures are written before it is approved | proposed |
| 19.C19 | Suggestions from what a person watched | Server, Portal, Web, Phone app, Android TV, Samsung TV | no slot hands an addon what a person watched | section 19.5.7: a slot's handover of the person's recent viewing, for an addon's suggestions of titles the library doesn't hold; approved by an admin at install, with a switch for each person, off until the person turns it on. What is handed over, and for how long, is decided when it is specified | proposed |
| 19.C20 | An addon's cards are one size | Web, Phone app, Android TV, Samsung TV | a card is as high as what it holds: one without a line or without a badge is lower than its neighbours, so a line of cards ends on different edges and doesn't look like the library's | section 19.6: every card keeps its line's place, and every card of a group, a section or a page keeps a badge's place where one of them has a badge; without badges the cards are as high as the library's | built |
| 19.C21 | Progress in what an addon adds | Server, Web, Phone app, Android TV, Samsung TV, Docs | a list's row has a title, a line, a note, a status and a time, and a page for one thing facts and a status: nothing draws how far something on its way is, and an addon can write it only into a note or a fact, as of the read; a page is read when it opens, when the app comes back to the front and after an action, not while it shows, so a number on it stands still | sections 19.6 and 19.8: `progress` on a list's row and on a page for one thing, the design system's progress bar with its value line written by the app in the person's language (the share, the size or the episodes, the speed, the time left, the addon's text), none guessed, the small loader where the share isn't known, grey while it waits and red where it failed; portal-api refuses at install what section 19.3.5 lists, and passes the values on as numbers, with a failed count, the time of the last report and, on a row, how many more beside them, leaving out one past its limit; a page that shows a progress reads again every 5 seconds, every 30 while all of them wait, never while the app is hidden, and no more once none shows, keeping the focus and the place; a screen reader told the step and the end, not the numbers; the states and words of sections 19.12 and 19.13; [extending the apps](../../docs/extending/apps.md) says the part for an addon's author; figures 19.19 to 19.22, 19.30 and 19.31 (story [#733](https://github.com/zaentrum/zaentrum/issues/733); the owner 2026-12-12) | approved |
| 19.C22 | The old buttons go where an addon has a search group | Web, Phone app, Android TV, Samsung TV | under a search that found nothing, every app draws the buttons of the slot `search.empty` (section 19.2.1) under **no matches**, also where an addon adds a group to search, after the group | sections 19.5.1 and 19.9, figure 19.29: where the app's list of contributions holds one to `search.group`, the app shows no buttons of `search.empty`, whether the group shows for these words or not; on a server where no addon adds a group to search they stay as today; no route changes (the owner 2026-12-12) | approved |

## 19.12 States

Figures 19.1 to 19.25 show contributions with something in them.
Figures 19.26 to 19.31 show the other states.

![Figure 19.26: A page loading, on a phone](./img/addons-loading-phone.png)

Figure 19.26: A page loading, on a phone.

A page shows nothing for the first 0.4 seconds, and after that grey blocks in
the shape of what loads, as the design system's
[loading and progress](https://nalet.github.io/design-system/patterns/loading-and-progress/)
describes. A group in search and a section on a title's page show no blocks:
they appear when they are answered, so that the page around them doesn't
jump twice.

![Figure 19.27: A list with nothing in it, on a TV](./img/addons-empty-tv.png)

Figure 19.27: A list with nothing in it, on a TV.

1. **nothing here yet**, the design system's empty state of the nothing-yet
   kind, in the list's place.
2. **The addon's sentence**, where it declares one.

![Figure 19.28: A page that couldn't load, on a computer](./img/addons-couldnt-load-computer.png)

Figure 19.28: A page that couldn't load, on a computer.

1. **couldn't load this page**, the design system's empty state of its error
   kind, with the sentence that names the addon.
2. **try again** asks the server again.

![Figure 19.29: A search the library has nothing for, on a phone](./img/addons-no-match-phone.png)

Figure 19.29: A search the library has nothing for, on a phone.

1. **no matches**, as [chapter 9](./search.md) has it: the library's own
   answer comes first.
2. **The addon's group** under it. The buttons of the slot `search.empty`
   don't show where an addon adds a group to search; they stay only on a
   server where none does (19.C22).

![Figure 19.30: A download that stalls, on a phone held upright](./img/addons-progress-stalled-phone.png)

Figure 19.30: A download that stalls, on a phone held upright.

1. **A progress that waits**: the bar grey at the share it reached, no speed
   and no time left, and the addon's words why, “62% · 1.4 of 2.2 GB ·
   waiting for a source”.

![Figure 19.31: A download that failed, on a phone held upright](./img/addons-progress-failed-phone.png)

Figure 19.31: A download that failed, on a phone held upright.

1. **The status**, the addon's “failed”.
2. **The bar** red at the share it reached, with the addon's words why.

| State | What shows |
|---|---|
| Loading, a page | Figure 19.26 |
| Loading, a group or a section | Nothing, until it is answered |
| Nothing in a group, a section or a row | It is left out, with its heading |
| Nothing in a list, or in every row of a page | Figure 19.27 |
| A group, a section or a row that couldn't load | It is left out, without a word |
| A page that couldn't load, or every row of it | Figure 19.28; [chapter 17](./errors.md) has the sentence where the server itself can't be reached |
| An action that failed | The warning banner on the page, and no toast |
| An addon switched off, or removed, while its page shows | The next read answers that the page is gone: the app goes back one step, and the page leaves the menu |
| The server has no addon that adds to the app | No group, no section, no item in the menu, no **more**, no group in settings |
| An account with a rating cap, or limited to some libraries | The same as a server without such an addon |
| The phone app can't reach the server | No contributions; the banner of [chapter 13](./downloads.md) |
| Something on its way (19.C21) | Figures 19.19 to 19.22: the bar and its value line: “62% · 1.4 of 2.2 GB · 12 MB/s · about 4 minutes left”; the page reads again every 5 seconds |
| Its share isn't known | No bar: the small loader and the value line, “1.4 GB · 12 MB/s” |
| A download that stalls | Figure 19.30. The addon says it waits: the bar grey at its share, no speed and no time left, and the addon's words, “62% · 1.4 of 2.2 GB · waiting for a source”; the page reads again every 30 seconds |
| A download that failed | Figure 19.31. The bar red at its share, the addon's status, such as “failed”, and its words why; the page reads no more for it |
| A show partly there | The bar at the share the addon gives, and the episodes: “3 of 8 episodes” (figure 19.19, part 3) |
| Nothing on its way any more | The bar gone, the status the addon gives, “ready”; the page reads no more |

## 19.13 Words

The words of the apps. Everything an addon names is the addon's own and is
shown as it wrote it: a contribution's title, a row's title, a badge, a
status, an action's label, its question and its toast.

| Where | Text |
|---|---|
| A group's, a section's and a page's heading | the addon's name, a dot, the contribution's title: “requests · not in the library” |
| A group in search, for a screen reader, after the library's count | requests · not in the library, 1 result · requests · not in the library, 3 results |
| A page for one thing, over it | the addon's name: “requests” |
| A row's menu, for a screen reader | actions for Wing It! |
| The avatar's menu, an addon's page | its title, then the addon's name: “discover · requests” |
| The TV's rail, and the page it opens | more |
| A notification that leads to a page | open page |
| The question before an action | the action's label as the title and as the confirming button · cancel |
| A list with nothing in it | nothing here yet |
| A page that couldn't load | couldn't load this page · requests didn't answer. · try again |
| An action that failed | That didn't work: requests didn't answer. · That didn't work: requests refused it. |
| A progress's value line (19.C21), in the person's language | “62%” (in German “62 %”) · “1.4 of 2.2 GB” · “3 of 8 episodes” · “12 MB/s” · “about 4 minutes left”, “about 1 hour left”, “less than a minute left” · joined by “ · ” |
| A progress, for a screen reader | the title, then the value: “Sintel, 62%, 1.4 of 2.2 GB” |
| Settings, the group | addons |
| Settings, what an addon adds | search · a title's page · pages; more than one joined by “, ”: “search, a title's page” |

The words of the portal and of `zae`:

| Where | Text |
|---|---|
| The install's check, over the list | adds to the apps |
| A contribution only admins are answered, in the check | admins only |
| Where a contribution goes | a group in search · a section on a title's page · a page · a page for one thing |
| What an addon is handed | the words people type in search · the title a person has open · who the person is |
| A contribution that waits | waits for your approval · approve; on the addon's row in settings, addons, while any of its contributions waits, folded or not |
| A section of a schema the platform doesn't know | This platform doesn't know what this addon adds to the apps: nothing is added. |
| `zae portal contributions`, its columns | addon · key · where · title · approved · on |
| `zae portal contributions approve`, its plan | under “waits for your approval”, the columns key · where · title · handed, and “admins only” beside one for admins alone; as its last line “approve what {addon} adds to the apps?”, then `zae`'s own question, “go on? [y/N]”; where nothing waits, “nothing waits for your approval” alone, and the answer “nothing was approved” |
| `zae portal contributions on` and `off`, their plan | on: the contribution's where · title · handed, and “admins only” where it is so, then “go on? [y/N]”; off: “go on? [y/N]” |
