# Capabilities

What zaentrum does, for whom, and where: every capability of the platform, which
app or console offers it today, what in the code serves it, the settings that
govern it, and where this specification describes it. It is the first layer of
the specification. The chapters of [chino](../chino/README.md) and the
[portal](../portal/README.md) say how a capability looks and behaves; this layer
says that it exists, and keeps the list complete.

On the site the model is also a [map](https://zaentrum.github.io/spec/capabilities/map/):
a lane for each part, a cluster for each area, a tile for each capability, coloured
by where it is built, whether this specification describes it, the requirements open
on it, or whether its values can be set. Each tile opens the capability's fact sheet:
its requirements (the numbered changes that name it, with today and the target), the
sections that specify it, the screens and interfaces in the code that serve it, and
its settings.

> **A model, checked against the code.** The capabilities and their settings are
> data, written by hand; what the code offers is listed from the main branch of
> every repository by a program. A check fails when the code offers something no
> capability claims, when a reference into the specification leads nowhere, or
> when a table on these pages is not what the data says. The numbers here are
> computed, never typed.
>
> **And against what is expected of it.** The code can only say what is there.
> What a media server is expected to do, and zaentrum doesn't, is kept as a list of
> [expectations](./expectations.md): each names the capabilities that meet it, and
> a capability nothing serves yet is in the model because an expectation or a
> numbered change names it.

## How to read it

A **capability** is something someone can do with the platform, or something the
platform does for them, at the grain where an app either has it or hasn't:
“Resume a title where it stopped”, “Sign in on a TV with a code”, “Invite a
person”, “Retire an original once its package is verified”. A screen is not a
capability; it is where one is offered. A route of an API is not one either; it
is what serves one. A setting is a row of [configuration](./configuration.md).

**Who** it is for:

| Who | Is |
|---|---|
| person | someone watching, in a chino app |
| admin | someone with the admin role, in the portal or a console |
| operator | whoever installs and runs the platform: the operator's resources, the CLI |
| addon | an addon's own service account |
| system | the platform itself, when nobody asks |

**Where it is today**, for each chino app (web, phone, Android TV, Samsung TV) and
each face of the platform (the portal, the catalog console, the `zae` CLI, the
operator's resources), as deployed:

| Value | Means |
|---|---|
| built | there, as the specification's “As deployed” describes it |
| partial | there, with the gap its note names |
| no | not there today |
| — | not meant for it: a TV keeps no downloads |
| ? | not checked yet |

**Served by** names the routes, GraphQL operations, CLI commands and resource
fields that serve it, as the [inventory](./inventory.csv) lists them; for what
no app or face offers, such as a policy or how releases are built, it names the
repository that holds it. **Spec**
names the chapter and section that describe it; a dash means the specification
doesn't describe it yet. **Changes** names the specification's numbered changes
that touch it. **Next** says what becomes of a capability that is not built:
build, where a numbered change builds it, or the answer [scope](./scope.md)
gives it: later, an addon's, ruled out.

A capability **nothing serves** is one no app or face has, with no screen, route,
command, field or setting of its own: the platform doesn't do it at all. It is
“no” wherever it would be meant, and it is in the model only because a numbered
change or an [expectation](./expectations.md) names it. That is different from
a “no” beside something the platform does: “Retire an original once its package
is verified” is the platform's own work, with its settings, and “no” only in the
catalog console, which doesn't offer it.

## Areas, depth and keys

Capabilities are grouped in areas, the areas in parts: chino, the portal, the
catalog and the pipeline, the platform. Only a capability is counted, linked and
checked; an area is a heading. A part is where a capability is built; what it
is there for is its area's **goal**, one of the goals of
[what zaentrum is for](../goals/README.md). Each area says how deep it is modelled:

| Depth | Means |
|---|---|
| deep | every capability is described screen by screen in a chapter |
| working | every capability is named and served; described where something depends on it |
| stub | a heading, so that the model isn't silent about a product that is only registered, or only expected |

A capability's key, such as `resume-title`, is short and stable: it says what the
capability does, not where it sits, so it doesn't change when an area or a wording
does. Chapters and changes refer to capabilities by their keys.

## The files

| File | Written by | Holds |
|---|---|---|
| [areas.csv](./areas.csv) | hand | the areas: part, goal, depth, chapter |
| [capabilities.csv](./capabilities.csv) | hand | one row a capability |
| [settings.csv](./settings.csv) | hand | one row a setting |
| [expectations.csv](./expectations.csv) | hand | one row a thing people expect of a media server: the capabilities and components that meet it, or the decision record that rules it out |
| [scope.csv](./scope.csv) | hand | one row a capability or component that is not built and that no numbered change builds: later, an addon's, ruled out, or to be built with its change still to write; and why |
| [inventory.csv](./inventory.csv) | `scripts/inventory.py` | what the code offers, one row a route, operation, screen, tab, command, field, environment variable, catalog setting or constant |
| the tables of these pages | `scripts/capabilities.py` | never edited by hand |

To change the model, edit the CSV files and run `python3 scripts/capabilities.py`,
which checks them and writes the tables. To list the code again, run
`python3 scripts/inventory.py --src <a folder of clones> --fetch`; with `--approved-report` it
prints instead the changes whose row says approved while a commit on a main names them or a file of its tests mentions them.
The site's map and
fact sheets are built from `python3 scripts/capabilities.py --json <file>`: the same
model, each reference, change and id resolved, written by the same program.

## What is checked

`scripts/capabilities.py --check` runs in docs-check and fails when:

- a route, GraphQL operation, screen, tab or CLI command of the inventory has no
  capability, or a resource field, environment variable or catalog setting has no
  setting, or more than one;
- an id in the model is not in the inventory, or a key is not in the model;
- a reference into the specification leads to no page or heading, or a change
  named is no numbered change of the specification;
- an expectation names no capability, no component and no decision record, or
  one that doesn't exist;
- an area or an expectation is for no goal of [goals.csv](../goals/goals.csv);
- a capability nothing serves is named by no change and no expectation;
- a capability is not built, no numbered change names it, and
  [scope.csv](./scope.csv) has no row for it;
- a capability is `built` or `partial` on one face of its kind and `no` on
  another, the viewer apps one kind and the portal, the catalog console and the
  CLI the other, none of its numbered changes names that face in its Where, and
  scope.csv has no row for it
  ([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md));
- an admin's capability that the portal or the catalog console has, `built`,
  `partial` or `no`, is `—` on the CLI, and scope.csv has no row for it;
- a value is none of those the model allows;
- a table on these pages is not what the data says.

Where a face lacks what another of its kind has, the report names the
capability, the face that has it and the face that lacks it.

## The state of the model

<!-- generated: overview -->
| Part | Capabilities | In a chapter | Only in the docs | Nowhere | With a change | Served by nothing |
|---|---|---|---|---|---|---|
| [chino](./chino.md) | 166 | 152 | 3 | 11 | 160 | 15 |
| [the portal](./portal.md) | 74 | 55 | 9 | 10 | 53 | 13 |
| [the catalog and the pipeline](./catalog.md) | 61 | 43 | 10 | 8 | 40 | 10 |
| [the platform](./platform.md) | 37 | 22 | 13 | 2 | 26 | 7 |
| [later products](./platform.md) | 3 | 2 | 0 | 1 | 2 | 1 |
| all | 341 | 274 | 35 | 32 | 281 | 46 |

| App or face | built | partial | no | — | ? |
|---|---|---|---|---|---|
| Web | 96 | 20 | 32 | 192 | 1 |
| Phone | 86 | 43 | 32 | 179 | 1 |
| Android TV | 92 | 24 | 30 | 194 | 1 |
| Samsung TV | 61 | 26 | 58 | 195 | 1 |
| Portal | 57 | 16 | 29 | 239 | 0 |
| Catalog console | 18 | 14 | 27 | 282 | 0 |
| CLI | 58 | 13 | 45 | 225 | 0 |
| Resource | 34 | 5 | 8 | 294 | 0 |

| Numbered changes | Named by a capability | Not yet | Proposed | Approved | Built | Verified |
|---|---|---|---|---|---|---|
| 623 | 585 | 38 | 27 | 408 | 184 | 0 |
<!-- end: overview -->

## What is expected of it

What people expect of a media server they run themselves, goal by goal, and
what the model says of each: [expectations](./expectations.md) has every one with
the capabilities that meet it. An expectation is **there** when every capability
and component it names is built, **partly** when some are, **not there** when
none is, **not checked** when none was looked at, and **decided otherwise** when
a decision record rules it out.

<!-- generated: expected -->
| Expected, for the goal | Expectations | there | partly | not there | not checked | decided otherwise |
|---|---|---|---|---|---|---|
| [Watch films and shows](./expectations.md#watch-films-and-shows) | 14 | 0 | 10 | 3 | 1 | 0 |
| [Listen to music, audiobooks and podcasts](./expectations.md#listen-to-music-audiobooks-and-podcasts) | 2 | 0 | 0 | 2 | 0 | 0 |
| [Watch live channels](./expectations.md#watch-live-channels) | 1 | 0 | 0 | 1 | 0 | 0 |
| [Keep the library](./expectations.md#keep-the-library) | 12 | 1 | 9 | 1 | 0 | 1 |
| [Share it with a household](./expectations.md#share-it-with-a-household) | 11 | 2 | 7 | 2 | 0 | 0 |
| [Run it oneself](./expectations.md#run-it-oneself) | 12 | 2 | 7 | 3 | 0 | 0 |
| [Make it one's own](./expectations.md#make-it-ones-own) | 6 | 2 | 2 | 2 | 0 | 0 |
| [Trust it](./expectations.md#trust-it) | 4 | 4 | 0 | 0 | 0 | 0 |
| all | 62 | 11 | 35 | 14 | 1 | 1 |

Nothing serves 46 of the 341 capabilities yet: no app or face has them, and no screen, route, command, field or setting is theirs.
<!-- end: expected -->

## What the code offers

<!-- generated: inventory -->
| What the code offers | Rows | Claimed by |  |
|---|---|---|---|
| HTTP routes | 430 | a capability |  |
| GraphQL operations | 119 | a capability |  |
| screens | 114 | a capability |  |
| tabs | 23 | a capability |  |
| CLI commands | 32 | a capability |  |
| fields of the operator's resources | 107 | a setting |  |
| environment variables | 325 | a setting |  |
| the catalog's settings | 54 | a setting |  |
| constants in the code | 1893 | listed | 290 in a setting |

From the main branch of 19 repositories, as [inventory-sources.csv](./inventory-sources.csv) names them; the organisation has 33, each listed as well.
<!-- end: inventory -->

Constants are listed, not claimed: the ones a person notices, or that an admin
might want to change, are settings with “Where” code; the rest are the code's own.
A constant is named by its file's base name and its own, and by its directory
too where files of one base name in other directories hold one of that name
(`captions/backfill.DefaultRate`, `chapters/backfill.DefaultRate`); an id the
inventory gives to more than one row is a problem of the check.
The inventory also lists what the operator's chart runs, how it sets each part up,
and the organisation's repositories: the [architecture](../architecture/README.md)
claims those.

## Pages

| Page | Covers |
|---|---|
| [the map](https://zaentrum.github.io/spec/capabilities/map/) | every capability as a tile, by part and area, and its fact sheet (on the site only) |
| [chino](./chino.md) | the apps for watching, chapter by chapter |
| [the portal](./portal.md) | the portal's home, its registry, addons, people, running the platform |
| [the catalog and the pipeline](./catalog.md) | the catalog, the library and its originals, preparing titles |
| [the platform](./platform.md) | installing and configuring; the products that are only registered, or only expected |
| [expectations](./expectations.md) | what people expect of a media server, and what of it is there |
| [scope](./scope.md) | what becomes of everything that is not built: built by a change, later, an addon's, ruled out; and whether the specification is ready to build from |
| [configuration](./configuration.md) | every setting: who changes it, where, its default, a proposal |
