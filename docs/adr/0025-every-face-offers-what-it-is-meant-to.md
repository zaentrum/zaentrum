# ADR-0025: Every face offers what it is meant to: the viewer apps the same features, and the CLI everything an admin does, through commands each service declares

**Status:** Accepted · 2026-12-05, by the owner. Amended 2026-12-05 by the owner: point 3 also keeps compiled in what must run while the instance is down (`zae backup restore`). Its part 5, the check that reports what a face lacks, is built (T.C8, 2026-12-07); the descriptor of version 2 that its CLI part rests on is built (R.C23); the gaps it names are stories on the board.

## Context

The [capabilities](../../spec/capabilities/README.md) say, for each face, where a capability is
today. An audit of the code at every repository's main on 2026-12-05 compared the faces of the
same kind with each other:

- **The viewer apps** (the web, the phone and tablet app, Android TV, Samsung TV) differ in 47
  places: 33 capabilities Android TV has are missing on a Samsung TV (accounts, filters, lists,
  parts of zap and of the player), 11 differ between the web and the phone app, 3 that a Samsung
  TV has are missing on Android TV.
- **The admin's faces** differ more: 30 things an admin can do in the portal or the catalog
  console cannot be done with the `zae` CLI (the app registry, people, mail, the catalog's
  matching, editing, rules and rework).
- `zae` is built as a "static core, discovered surface": services and addons declare commands,
  checks and topics in a capability descriptor (schema v1), and `zae` runs them. Only addons
  declare one today. A platform service's command could not run: `zae` sends every declared
  command through the portal's app proxy, where no platform service is registered. Schema v1 also
  cannot say what most admin commands need: declared inputs, a confirmation, a table, paging,
  files, secrets, a stream.

Left as it is, each face grows on its own, and what a household can do depends on which screen it
holds; and a platform that is run from scripts cannot do from a script what its admin does in a
browser.

## Decision

1. **Faces of one kind offer the same capabilities.** The viewer apps (web, phone and tablet,
   Android TV, Samsung TV) offer every capability meant for viewers; the admin's faces (the
   portal, the consoles, `zae`) every capability meant for an admin or an operator; an addon's
   console and its declared commands the same actions. A capability may be missing on a face only
   where it is not meant for it (a TV keeps no downloads), and [scope](../../spec/capabilities/scope.md)
   says why.
2. **A new capability is specified for every face of its kind at once.** A numbered change names
   all of them; it is built when every face it names does it.
3. **The CLI does not grow command by command.** Every service with an admin's actions — portal-api,
   katalog-manager, chino-api's admin side, the operator — declares them as commands in its
   capability descriptor, as an addon does; `zae` runs what is declared, and an installed addon's
   commands appear with it. Commands that run before there is an instance (`zae setup`, `zae
   platform`, `zae debug`), and commands that must run while the instance is down (`zae backup
   restore`, which stops the services that declare and goes on while nothing answers), stay
   compiled in.
4. **A descriptor schema v2 says what admin commands need:** reaching a platform service (a path
   on the instance's own origin, not only the app proxy), declared parameters and request bodies
   (a GraphQL operation fixed in the descriptor), a write that shows its plan and asks (and `--yes`
   for a script), tables and paging, files in and out, secret inputs that never go on the command
   line, a stream to follow, and declared checks that are run. Schema v1 stays readable.
5. **The model reports a gap.** A capability built on one face of its kind and `no` on another,
   without a scope row, is reported by the capabilities check, as an unclaimed route is today.

## Consequences

- The Samsung TV app catches up with Android TV, and the web and the phone app with each other: the
  47 gaps are stories on the board, under "Parity" epics.
- `zae` gains schema v2, and each platform service a descriptor of its admin's actions: the 30 gaps
  and the schema are stories on the board. Until a service declares, its actions are the portal's
  or a console's alone.
- A numbered change that names only some faces of a kind needs a scope row saying why.
- The capabilities check gains the parity report.

What it rules out:

- An admin's action in the portal or a console that no command reaches.
- A viewer's capability on one kind of TV only, without a reason in scope.
- Admin commands written into `zae` one by one, beside the descriptors.
