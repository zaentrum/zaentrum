# Extending the apps — a search group, sections, pages

> 🔶 **Shipped on the server and the web; the other apps follow.** Since
> `v0.6.6` portal-api reads and checks the section at install
> ([what an install checks](#what-an-install-checks)), an admin approves
> what it adds and switches each contribution
> ([what an admin approves](./installing.md#what-an-admin-approves)),
> portal-api signs [the pass](#the-pass) and serves the apps what it adds
> ([what portal-api serves](#what-portal-api-serves)) and takes a
> notification that opens one of its pages
> ([opening a page of yours](./notices.md#opening-a-page-of-yours)), and the
> web draws it. The phone app and Android TV draw it as built, in no store
> build of either yet; the Samsung TV app is next.
> It says what [ADR-0026](../adr/0026-addons-extend-the-viewer-apps.md)
> decided and what the specification sets out
> ([addons in the apps](../../spec/chino/addons.md)). In an app that doesn't
> draw it yet, an addon shows as a [slot's button](./slots.md) and in the
> [bell](./notices.md), and nowhere else.

An addon can add to the apps people watch in: a group of its own results in
search, sections on a title's page, pages of its own, and buttons that do
something. It does so without a line of code in any app and without a new
release of one. The addon **declares** what it adds, as data, in its
manifest; the platform checks it and an admin approves it; portal-api
**prepares** what it shows; each app **draws** it with its own parts, on a
computer, a phone and a TV.

```mermaid
sequenceDiagram
    participant App as a chino app
    participant API as portal-api
    participant Addon as addon (in-cluster)
    App->>API: which contributions has this person?
    API-->>App: the list: addon, key, slot, title
    App->>API: the contribution "find", words = "ee"
    API->>Addon: GET the declared read, with a pass
    Addon-->>API: your own JSON
    API-->>App: the template's fields: cards with a title, a line, a picture
```

## What an addon can add

| Slot | Where the apps draw it | What you are handed | Drawn as |
|---|---|---|---|
| `search.group` | in search, under the library's own results | the words typed | one line of cards |
| `title.section` | on a library title's page, after its own rows | the title's kind, its catalog id and its outside identities | lines of facts, or a row of cards |
| `page` | a page of your own, reached from the avatar's menu, on a TV from the rail's foot | nothing | rows of cards, or a list, each row with a progress where something is on its way |
| `detail` | a page for one thing you know, opened from one of your cards or rows | what the card named | a picture, a title, facts, a text, a status and a progress, buttons, rows of cards |

A button on a page or in a row's menu is an **action**: a POST to your own
API with a body you declare. It may ask first, and it takes no text a person
types, so it works with a TV's remote. A [notification](./notices.md#opening-a-page-of-yours)
may name one of your pages for one thing, and then opens it in the app, on a
TV too.

## Declaring it

The section is `extends`, in a descriptor of
[version 2](./cli.md#descriptor-schema-v2), keyed by the product:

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
            "card": { "title": "{title}", "line": "{year}", "picture": "{poster}" } } }
      ]
    }
  }
}
```

It uses the words a descriptor already has for a command: `params`, a `path`
held to [the rule of a path](./cli.md#the-rule-of-a-path), `{placeholders}`,
`values` and `when`. `show` maps your API's own answer onto a template's
fields, so a route you already serve often needs no change.
[The specification](../../spec/chino/addons.md#193-what-an-addon-declares)
has every field, the rules a section is held to and its limits.

## Showing how far something is

A list's row and a page for one thing may carry a **progress**: how far
something on its way is, such as a title someone asked for that your addon is
fetching. The app draws it as the design system's progress bar, under the
row's lines or under the page's status, with a value line it writes itself,
in the person's language: “62% · 1.4 of 2.2 GB · 12 MB/s · about 4 minutes
left · waiting for a source”. The step itself, “on its way” or “being
prepared”, is the row's or the page's `status`, in your words.

```json
"row": { "title": "{title}",
  "status": { "text": "{step}", "values": { "coming": "on its way", "stalled": "waiting", "broke": "failed" },
              "states": { "coming": "information", "stalled": "warning", "broke": "error" } },
  "progress": { "share": "copy.share", "done": "copy.done", "total": "copy.total",
    "episodes": { "done": "copy.there", "of": "copy.episodes" },
    "speed": "copy.speed", "left": "copy.left", "text": "{copy.why}",
    "state": { "text": "{step}", "states": { "coming": "active", "stalled": "waiting", "broke": "failed" } },
    "when": { "path": "copy", "set": true } } }
```

| Field | Is |
|---|---|
| `share` | the path to how much is done, a number from 0 to 100 |
| `done`, `total` | the paths to the bytes done and the bytes in all |
| `episodes` | `{"done": …, "of": …}`: the paths to the episodes of a show that are there, and of how many. Where your answer gives both, they take the place of `done` and `total` |
| `speed` | the path to the bytes a second |
| `left` | the path to the seconds still to go |
| `failed` | the path to how many of a show's episodes failed, a whole number from 0 to 9,999; 0 is passed on as 0 |
| `lastReport` | the path to the time of the last report, a text in RFC 3339, such as `2026-12-01T10:00:00Z` |
| `text` | your own words after the numbers, a text with `{placeholders}`, 40 characters at the most |
| `state` | a text and its `states`: `active`, `waiting` or `failed`, which draw the bar blue, grey or red. Where the value names none, or there is no `state`, it is `active` |
| `when` | where it shows |

A value is a path into your answer, as `items` and a `when`'s `path` are:
names joined by dots, `copy.share`, not `{copy.share}`.

A list's row may also carry `more`, beside `progress`: the path to how many
more there are of what the row stands for, such as how many more people asked
for a title, a whole number from 0 to 9,999. It is passed on as a number, 0 as
0, and left out where your answer gives none or one past the limit.

- **`failed` and `lastReport` ride along.** They are passed on only beside a
  progress that says something else, a share, a size, episodes, a speed, a
  time left or a text. An answer that holds only these two gives no progress,
  and a progress that names only these two is refused at install.
- **A time is passed on in UTC, to the second.** A time whose year in UTC is
  not from 1 to 9,999, or that is in another form than RFC 3339, is left out.
- **A portal that knows them first, then your addon declares them.** A portal
  that doesn't know `failed`, `lastReport` and `more` ignores the three paths.

- **Give the numbers you know, and leave out the rest.** A value your answer
  doesn't give, or gives as `null`, is left out of the value line; the app
  guesses none. A share you don't know draws no bar, never one at 0: while
  it is active, the small loader stands before the value line. Numbers are numbers in your JSON, never texts that hold
  one.
- **What portal-api passes on.** Each value as a number, and only where it is
  one: a value that is no number, is below 0 or is past its limit is left
  out. The limits are 100 for the share, 30 days (2,592,000 seconds) for the
  time left, 9,999 for each of the episodes and 9,007,199,254,740,991 for
  done, total and speed. The episodes, done, total and speed are whole
  numbers: a fraction is left out, and so are episodes of none in all.
  Where done is more than total, both are left out. Your text is plain and
  cut at 40 characters with “…”.
- **Waiting and failed.** Say so with the state: a bar that waits keeps its
  share, grey; one that failed stays red at the share it reached. Give no
  speed and no time left for either.
- **Once something is done, give no progress**: leave it out of your answer,
  or let its `when` not hold, and say so in the status. The bar goes, and
  once the page shows no progress, the app stops reading it again.
- **Reading again.** An app reads a page again every 5 seconds while it shows
  a progress that is active, and every 30 seconds while all of them wait,
  never while it is hidden. portal-api keeps an answer that carries an
  active progress for 4 seconds, so each of those reads reaches your addon,
  and every other answer for ten ([the bounds](#what-portal-api-serves)).
  Your addon is asked at most once in 4 seconds for one person's page.
- **One progress** on a row and one on a page for one thing, nowhere else.
  The [sample addon](https://github.com/zaentrum/sample-addon) shows a
  progress in every state: keep each of its titles and open its page
  **kept**.

## What an install checks

portal-api reads the section when an admin installs the addon, at every
refresh, and when a [chart addon](./charts.md) is registered. It holds it to
every rule and limit of
[schema 1](../../spec/chino/addons.md#1935-the-rules-and-the-limits), and an
install whose section breaks one is refused, `422`, with the reason: the
contribution, the field and what it breaks. Nothing is written.

```
the addon's manifest is invalid: extends.chino: the contribution "find" takes the value "q" from "title.id", which the slot search.group doesn't hand over: it hands over search.words
```

- **What else is refused.**
  - An action with no label, and a group, a section or a page with no title,
    which a screen reader names it by; a question, a toast or a badge with
    no text.
  - A fact with no label, or with neither a `text` nor a `time`; a card with
    no title, in `show.card`, a row's or a section's `card`; and a list's
    row (`show.row`) with no title. An app leaves each of them out, so the
    install says why instead.
  - A `role` other than `user` or `admin`; a value's `in` other than `path`
    or `query`, or for an action's value also `body`; its `type` other than
    `string` or `int`; its name not in camelCase, or another value's; and
    `values` that are no map from each value given to the value sent, of
    the value's type. They decide who is answered and what is sent.
  - A field of another kind than schema 1 gives it, such as a `title` that
    is a list.
  - A contribution keyed `pictures`, `actions` or `contributions`, words the
    routes the apps ask keep; an action's `key` that is not of a
    contribution's key's shape, or that two actions of one contribution
    share, as it becomes a segment of the path an app runs the action at.
  - A placeholder in a read's path that no value of the contribution fills,
    one in an action's `call` that no value of the action fills, and a brace
    that opens or closes no placeholder or is percent-encoded: no call goes
    out with a brace in its path. What a slot hands over reaches a path only
    through a value that takes it with `from`, under that value's own name,
    so `{search.words}` in a path is refused too: what an admin approves is
    what the values take.
  - A path that names an address as it is written, beyond the
    [rule of a path](./cli.md#the-rule-of-a-path): `/api/https:/elsewhere`,
    `/www.elsewhere/x`.
  - `pictures` with a query or a brace, as they are one path under which
    every picture lies, and a picture written out with no placeholder that
    breaks the rule of a path or lies outside `pictures`.
  - An `icon` that is no name of the portal's palette: a word of lowercase
    letters, digits and hyphens.
  - A badge's tone other than neutral, blue, green or amber, and a status's
    state other than neutral, information, success, warning or error: the
    design system's.
  - A `progress` anywhere but on a list's row (`show.row`) or a page for one
    thing, however its name is written; one of its values that is not a path
    into the answer, as a row's `more` that is no path either; `episodes` that don't name both `done` and `of`; a
    `state` whose `states` name another state than `active`, `waiting` and
    `failed`; a progress that names neither a share nor any other value, as
    one with only a `text`, or with only `failed` or `lastReport`; and more than one, as a list of them. Its text is
    held to 40 characters and to the rules of every text
    ([showing how far something is](#showing-how-far-something-is)).
- **A section of a schema the platform doesn't know** is set aside: the
  install goes through without it, and its check says *This platform doesn't
  know what this addon adds to the apps: nothing is added.* A refresh on a
  platform that knows the schema reads it, and holds it to the rules then.
- **What is kept** is the section as schema 1 reads it, with the addon's
  manifest. A field schema 1 doesn't declare, or one of another template, is
  not kept, and changing only that offers no refresh.
- **Every text is plain text.** Markup in it is drawn as the characters it
  is written in. A control character, a bidirectional formatting character,
  a line or paragraph separator, and an address are refused. A character
  that shows nothing by itself — a joiner in Persian, a soft hyphen, an
  emoji's selector or joiner — is the text's own and kept as written; the
  apps' own words, an address and a title of nothing are looked for in the
  text as it reads, without such characters and with a full-width letter as
  its plain one. A letter of another script that only looks like a Latin one
  is not.
- **A descriptor of version 1** declares no section: one it carries is not
  read, and the addon is installed as before.
- **An older platform** ignores the section, and installs the addon as it
  did.
- **`zae` is never given the section**: the discovery document holds none of
  it, in either version.
- **An admin approves what it adds.** The install's check, in the portal and
  in `zae addon add`'s plan, lists each contribution: where it goes, its
  title, what your addon is handed for it, and *admins only* where its `role`
  is `admin`. Confirming the install
  approves them, as the check read them. A refresh that moves one to another
  slot, hands it more, answers it to more people than its `role` did, or adds
  one leaves that one waiting for an admin, and no app is answered it until
  then; what was approved stays. Each contribution has a switch, on once it
  is approved: an admin may switch one off, and then no app is answered it
  ([what an admin approves](./installing.md#what-an-admin-approves)).

## What portal-api serves

An app names one of your contributions and sends typed values; portal-api
makes your declared read or action, and answers the app the template's
fields. Your answer never reaches an app as it is.

- **To whom.** A signed-in person, and nobody else: what is approved and on,
  of an addon installed and switched on; a contribution whose `role` is
  `admin` to an admin alone. An account with a rating cap, or limited to some
  libraries, is answered none of it: your titles have no rating and are in no
  library. Of all addons, an app
  shows two groups in search, three sections on a title's page and four pages,
  those of the addons installed first.
- **What your API is called with.** Only what a contribution declares: its
  `read`, a row's `read`, an action's `call`, a picture under `pictures`,
  each with the values the contribution declares, held to their `type` and
  their `values`, a [pass](#the-pass), and the person's language as
  `Accept-Language`: the first five ranges the app sent, each with its
  weight, and nothing else of it. Answer in it, or in your own. For a section on a title's page,
  portal-api reads the title at the catalog with the person's own token, and
  hands you its kind and its identities; a title that lacks one your section
  takes is not asked for.
- **The bounds.** A read has 5 seconds, 3 for a group in search; an action
  10. An answer is 256 KiB at the most. A person calls your addon 60 times
  and runs 10 actions a minute at the most. Two of your contributions that
  name the same read with the same values are one call: portal-api keeps a
  read's answer for ten seconds, for the person, their limits and the language
  it was made for, and one that carries a progress in the state active for 4
  ([showing how far something is](#showing-how-far-something-is)).
- **Your answer** is mapped as `show` says. Every value is plain text, cut
  to its field's limit with “…”; a list holds 20 cards, a page's list 50
  rows. An answer that is no JSON, larger than the bound, a failure, or a
  list where `show` takes one and it is none, is your addon failing: the app
  leaves the group, the section or the row out.
- **An action** your API refuses with a 4xx is “refused” in the app; any
  other failure is “didn't answer”.
- **A picture** is a path under `pictures`; the app is given an address of
  portal-api's own for it, which holds for 24 hours, and portal-api fetches
  it from you with a pass: a JPEG, PNG or WebP of 2 MiB at the most. One you
  name on another host is left out.

## What your addon does

- **Serve the reads you declare**: GET routes that answer JSON, within a few
  seconds.
- **Check the pass.** A call for a contribution carries no token of the
  person's. It carries a short pass portal-api signs, which names the
  person's subject, their role and your addon, for a minute: check it
  ([the pass](#the-pass)). The subject is the one you post a
  [notification](./notices.md) to.
- **Serve your pictures yourself**, under one path of your API. An app
  fetches a picture through the platform and never from another host.
- **Write your own words.** Headings, badges, statuses and labels are yours,
  within their limits; the app writes times, counts and sizes in the person's
  language.

## The pass

Every call portal-api makes at your addon for a contribution — a read, an
action, a picture — carries a pass as its bearer, never the person's token. A
pass is a JSON Web Token signed with ES256 by a key of portal-api's own, for
that one call, and names this and nothing else:

| Claim | Is |
|---|---|
| `iss` | the platform's public origin, followed by `/api/portal`: the address the operator gives portal-api from the platform's hostname, never what a request names |
| `aud` | your addon's key |
| `sub` | the person's subject, as their sign-in has it |
| `role` | `user` or `admin` |
| `iat`, `exp` | when it was made, and 60 seconds later |
| `limited` | `true`: the person is limited to some libraries or an age; `false`: they have no limit; left out: not known |
| `libraries` | only beside `limited` `true`: the ids of the libraries the person sees, a list as in their own token; an empty list is no library |
| `max_rating` | only beside `limited` `true`: the age the person is capped at, a whole number as in their own token |

No name, no email address.

**The person's limits.** Read `limited` first. Where it is left out, don't take
the person to have no limit: portal-api couldn't tell from their token, the
pass is a picture's, or the portal-api is from before these claims. Beside
`true`, a limit left out is no limit of its kind. A changed limit is in the
passes made with the person's next token, with the bundled realm 5 minutes
later at the most. An account with a limit is answered none of your
contributions, so today a pass says `false` or nothing.

Check four things, and refuse the call, `401`, where one fails:

1. **The signature**, ES256 alone, against the JWK Set your platform's
   portal-api answers at `GET /api/portal/pass/keys`, without a sign-in: in
   the cluster, `http://portal-api/api/portal/pass/keys`. Read it at start,
   again when a pass names a key (`kid`) the set doesn't hold — at most
   every few seconds, so that passes of a key nobody holds don't flood it —
   and at the latest every five minutes, keeping exactly what the latest read
   answers: a key portal-api no longer publishes is not to be trusted. A read
   that fails is no read: don't trust an old set for it.
2. **`aud` is your addon's key.** A pass for another addon is not one for
   you.
3. **`exp` has not passed**, give or take a few seconds between the clocks.
4. **`iss`** is the platform's address your chart is told,
   `zaentrum.publicURL` ([platform values](./charts.md#platform-values)),
   followed by `/api/portal`.

Also take such a pass only where its head's `typ` is `JWT` and its `role` is
`user` or `admin`. The same key signs
[the pass of an automation](./automations.md#the-pass) (🔶 not released yet),
which has another `typ` and no `role`.

`role` is the person's role on the platform: `admin` for a person who holds
the platform's admin role, in whichever app they signed in to. That is less
than an admin of the portal, whose requests count only from the portal's own
sign-in: don't read `admin` as leave to change the platform, and decide in
your own API what it may do there. The pass is good at your addon, for a
minute, and nowhere else: no service of the platform takes one.

**When the key is replaced** — an admin deletes the Secret
`zaentrum-portal-pass`, and the operator makes a new one
([the operator's reference](../operator.md#specsecrets)) — portal-api signs
with the new key within about a minute, and its set holds the one before for
ten minutes, so a pass signed just before is still checked, and not after: a
key replaced because it leaked is trusted no longer. An addon that reads the
set again for a key it doesn't know, and every five minutes, needs nothing
else.

The [sample addon](https://github.com/zaentrum/sample-addon) checks the pass
in `internal/api/pass.go`, which is made to be copied. Your console and your
commands are still reached through the portal's proxy, which hands your
addon the person's token as before ([identity](./identity.md)).

## What it can't do

- Bring code, markup, a colour, a size or an address: a description is data,
  and what a template has no field for is not drawn.
- Show a web page of its own inside an app. That page opens in a browser, as
  a slot's link does.
- Reach a route it didn't declare, or learn more than its slot hands over and
  an admin approved at install.
- Become a tab or a view of the frame, join a title's row of actions, or
  appear in the player.

## Honest status

| Capability | Status |
|---|---|
| The decision ([ADR-0026](../adr/0026-addons-extend-the-viewer-apps.md)) and the specification ([chapter 19](../../spec/chino/addons.md)) | ✅ written |
| The `extends` section read and checked at install, at a refresh and at a chart addon's registration, and kept with the manifest | ✅ shipped in portal-api in `v0.6.6` (19.C1) |
| What an addon adds listed at install and approved there, waiting where a refresh asks for more | ✅ shipped in portal-api, the portal and `zae` in `v0.6.6` (19.C2) |
| A switch for each contribution, and approving what waits | ✅ shipped in portal-api and the portal, and declared to `zae` as `zae portal contributions`, in `v0.6.6` (19.C3) |
| The pass, signed by portal-api with a key the operator makes, its keys published, and checked by the sample addon | ✅ shipped in portal-api, the operator and the sample addon in `v0.6.6` (19.C5) |
| The person's limits in the pass: `limited`, `libraries` and `max_rating` | 🔶 as built in portal-api, in no release yet |
| The routes for the apps: the list, the content, actions and pictures; `features.extensions` | ✅ shipped in portal-api and chino-api in `v0.6.6` (19.C4) |
| A notification that names a page | 🔶 shipped in portal-api and chino-api (19.C6) and opened by the web (19.C13) in `v0.6.6`; opened by the phone app (19.C15) and Android TV (19.C16) as built, in no store build of either yet; the Samsung TV app next (19.C17) |
| The web draws contributions | ✅ shipped on the web in `v0.6.6` (19.C7 to 19.C14) |
| A progress on a list's row and a page for one thing | 🔶 checked at install and passed on as numbers and a time by portal-api, and shown in every state by the sample addon, as built, in no release yet; no app draws it yet (19.C21) |
| The phone app, Android TV and the Samsung TV app draw them | 🔶 built in the phone app (19.C15) and Android TV (19.C16), in no store build of either yet; the Samsung TV app next (19.C17) |
| A row on home; suggestions from what a person watched | 🧭 proposed, not approved |
