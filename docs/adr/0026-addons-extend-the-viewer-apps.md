# ADR-0026: Addons extend the viewer apps with contributions they declare, the server prepares and each app draws; no app downloads code

**Status:** Accepted · 2026-12-07, by the owner, with two changes to the proposal: the pass portal-api signs (point 7) in place of a token exchange at the identity provider, and the order of building (point 10). Extends the slots seam of [ADR-0001](./0001-neutral-core-and-addon-seams.md) and the manifest of [ADR-0009](./0009-pull-based-addon-installation.md); rests on [ADR-0025](./0025-every-face-offers-what-it-is-meant-to.md). As of 22 December 2026, by the rows of [chapter 19](../../spec/chino/addons.md#1911-changes): built are 19.C1 to 19.C16 and 19.C20; approved and not built are 19.C17 (the Samsung TV app), 19.C21 (progress, built in part) and 19.C22 (the old buttons go); proposed are 19.C18 (a row on home) and 19.C19 (suggestions).

**Note, 22 December 2026, on point 7:** the pass now also says the person's limits where their token does, so it names more than "the person, their role and that one addon". What it names is in [section 19.4.2](../../spec/chino/addons.md#1942-the-pass) of the chapter (as built in portal-api, in no release yet). The decision's text below stands as accepted.

## Context

An addon can extend the server, the portal (a hosted console, tiles, slot rows) and the CLI (commands its descriptor declares). In the viewer apps it can do two things: put a button where a search found nothing (the slot `search.empty`, which all four apps draw) and leave a person a notification in the bell. An addon cannot add a search of its own, a page, or a section on a title's page, and the apps cannot gain any of it without a release in each store.

The forces:

- **The stores forbid downloaded code.** Apple's App Review Guidelines, 2.5.2: an app may not "download, install, or execute code which introduces or changes features or functionality of the app". Google Play's Device and Network Abuse policy: an app "may not download executable code (such as dex, JAR, .so files) from a source other than Google Play". Both allow interpreted code under conditions. Apple's 4.7 then asks for an index of all such software and forbids exposing native technologies to it without Apple's permission. An app that connects to servers its publisher does not run cannot list what those servers hold.
- **The apps are neutral.** ADR-0001 keeps every addon's name and vocabulary out of the core's builds. An extension compiled into an app breaks that, and each change to it is a store release.
- **Four codebases, five faces.** The web, the phone app (Android and iOS from one tree), Android TV and the Samsung TV app. ADR-0025 asks that a capability for viewers is on all of them. Whatever an addon ships once for each face, it ships four times.
- **What is built already works this way.** A slot row is data an app draws as its own button after checking it. A notification is plain text. `zae` runs the commands a descriptor declares and executes nothing an instance serves.
- **An installed addon is handed the person's token whole** by the portal's app proxy ([releases one can trust](../../spec/platform/trust.md#what-an-addon-builds-on)). Today that happens when somebody opens the addon's console or presses its button.

## Decision

```mermaid
flowchart LR
    A["addon<br/>descriptor v2: extends.chino"] -- "read at install,<br/>checked, approved" --> P["portal-api"]
    P -- "the person's contributions" --> C["chino apps"]
    C -- "a contribution's name,<br/>typed values" --> P
    P -- "declared read or action,<br/>with a pass" --> A
    P -- "the template's fields" --> C
```

1. **An addon extends the viewer apps by declaring contributions, as data.** A contribution names a slot (a place an app draws), what it reads from the addon's own API, and a template that says how the answer is shown. It holds no code, markup, colour, size or address.
2. **The declaration is a section of the capability descriptor of version 2:** `extends`, keyed by the product (`extends.chino`), with a schema number of its own. portal-api reads it at install and at refresh and holds it to the rules a descriptor is held to; a manifest that breaks one is refused.
3. **The server prepares, the apps draw.** portal-api answers a signed-in person their contributions, and for each one its content: it calls the addon's declared read, maps the answer by the declaration and answers the template's fields. An app names a contribution and sends typed values. It never holds an addon's path and never builds an address from a description. Each app draws a template with its own components, on the design system, for a computer, a phone and a TV.
4. **The slots are few and fixed.** The first round: a group in search, a section on a library title's page, a page of the addon's own, which may hold several rows of cards (a page to discover titles the library doesn't hold is one), and a page for one thing the addon knows. A row on home follows in a second round. An addon's content follows the app's own, under a heading that names the addon. A page is reached from the avatar's menu, on a TV from one item at the rail's foot, and is never one of the frame's views.
5. **An action is a declared POST to the addon's own API,** which may ask first and takes no typed text. A notification stays the notices seam and may open a contribution of its own addon.
6. **An admin approves what an addon adds and what it is handed.** The slot fixes what is handed over: the words typed in search, the title a page shows, who the person is. The install's check lists both in words; a refresh that asks for more asks again; each contribution can be switched off, in settings and with `zae`.
7. **The addon is handed a pass, not the person's token.** For each call portal-api makes for a contribution, it signs a short pass of its own, valid for about a minute, that names the person, their role and that one addon and nothing else; the addon checks it against the key portal-api publishes. It works with any identity provider, needs no client for each addon there, and never hands an addon the person's sign-in.
8. **What an app keeps belongs to one server and one account.** The list of contributions is cached under the server's origin and the account's subject and dropped when either changes; content is not kept. Without the server an app shows no contributions.
9. **A schema number, and nothing half drawn.** An app asks with the highest schema it knows and is answered with that or less. Unknown fields are ignored; a contribution whose slot or template an app does not know is left out whole. A new slot or template is specified for every face at once and reaches people with a release of each app; a new addon, page, section, wording or action needs none.

10. **The order of building.** portal-api and the web app first, with the first addon that takes requests as the example, end to end; the phone app, Android TV and the Samsung TV app follow, each with its release, the Samsung TV app last. The web is the reference the other apps follow.

**Later, each with its own change:** the row on home; and suggestions an addon makes for one person from what that person watched ("because you watched …, not in the library"). That needs a new thing handed over, the person's recent viewing, with the admin's approval at install and a switch for each person, and it is decided when it is specified. The platform's own row of titles from the library for one person, made from what they watched, is not a contribution: it is the platform's own change (story [#660](https://github.com/zaentrum/zaentrum/issues/660)).

The chapter [Addons in the apps](../../spec/chino/addons.md) sets out the slots, the templates at each size, the limits, the states and every word.

## Consequences

- An admin installs an addon and its search, its page and its sections appear in every app on that server, with no store release, and go when the addon is removed.
- One description serves five faces. An addon's author writes a section of a manifest, not four clients.
- The apps stay neutral: an addon's name and words arrive as data from the person's own server.
- The checks are written once, in portal-api, where today each app carries its own port of the slot rules. A new format or condition is a release of the platform alone.
- An addon can only show what the templates draw. Something else is the addon's own page on the server, opened in the browser, as a slot's link is today.
- portal-api grows: the rules of the section, the mapping, three routes, limits for each read. Every app grows a renderer for each template, four times over.
- portal-api keeps a key for the passes and publishes its public half; an addon that wants contributions checks the pass, which is one more thing an addon's author does.
- A new place in an app waits for a release of every app.
- The stores still judge. A section that appears from a server must not be a hidden feature (Apple's guideline 2.5.19): the notes for review describe the mechanism, the reviewers' demo server shows it, and each app lists in its settings what the server adds.
- An addon's words are in the language the addon wrote them in ([ADR-0023](./0023-languages-and-accessibility.md)).

What it rules out:

- An extension compiled into an app, for any platform.
- Code an app downloads and runs: a script, a module, a web view of an addon's page inside an app.
- An addon's page as a tab or a view of the frame, its button in a title's row of actions, anything of it in the player.
- A contribution that names an address on another host, or a picture fetched from one.
- An app calling an addon's route that no contribution declares.
- A push to a closed app for an addon's notification: that stays with the open record of [ADR-0019](./0019-mail-and-alerts.md).
