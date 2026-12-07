# Extending the apps — a search group, sections, pages

> 🔶 **Design ahead of the code.** Nothing on this page is built. It says
> what [ADR-0026](../adr/0026-addons-extend-the-viewer-apps.md) decided and
> what the specification sets out
> ([addons in the apps](../../spec/chino/addons.md)), so that an addon's
> author knows what is coming. Until portal-api and the web have it, an addon
> shows in the apps as a [slot's button](./slots.md) and in the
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
| `page` | a page of your own, reached from the avatar's menu, on a TV from the rail's foot | nothing | rows of cards, or a list |
| `detail` | a page for one thing you know, opened from one of your cards or rows | what the card named | a picture, a title, facts, a text, buttons, rows of cards |

A button on a page or in a row's menu is an **action**: a POST to your own
API with a body you declare. It may ask first, and it takes no text a person
types, so it works with a TV's remote. A [notification](./notices.md) may
name one of your pages, and then opens it in the app, on a TV too.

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

## What your addon does

- **Serve the reads you declare**: GET routes that answer JSON, within a few
  seconds.
- **Check the pass.** A call for a contribution carries no token of the
  person's. It carries a short pass portal-api signs, which names the
  person's subject, their role and your addon, for a minute. Check its
  signature against the keys portal-api publishes, and that it is for you
  ([the pass](../../spec/chino/addons.md#1942-the-pass)). The subject is the
  one you post a [notification](./notices.md) to.
- **Serve your pictures yourself**, under one path of your API. An app
  fetches a picture through the platform and never from another host.
- **Write your own words.** Headings, badges, statuses and labels are yours,
  within their limits; the app writes times, counts and sizes in the person's
  language.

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
| The `extends` section read, checked and approved at install | 🔶 next, in portal-api (19.C1 to 19.C3) |
| The routes for the apps, and the pass | 🔶 next, in portal-api (19.C4 to 19.C6) |
| The web draws contributions | 🔶 next (19.C7 to 19.C14) |
| The phone app, Android TV and the Samsung TV app draw them | 🧭 after the web (19.C15 to 19.C17) |
| A row on home; suggestions from what a person watched | 🧭 proposed, not approved |
