# The CLI capability contract — extending `zae`

[`zae`](https://github.com/zaentrum/zae) is the zaentrum CLI. Its design rule:
**the binary compiles in no service names.** A static core (doctor, preflight,
[installing addons](#installing-addons-zae-addon),
[driving the platform](#driving-the-platform-zae-platform)) works when the
platform cannot speak for itself; everything else is a surface the instance
*declares*. Installing an addon extends the CLI on that instance; uninstalling
it leaves no trace.

## How discovery works

1. A service MAY serve a **capability descriptor** on its own origin: one of
   [version 1](#descriptor-schema-v1) at
   `/.well-known/zaentrum-capability.json`, one of
   [version 2](#descriptor-schema-v2) at
   `/.well-known/zaentrum-capability-v2.json`, or both. It is metadata,
   served unauthenticated (like `/healthz`), versioned with the service image —
   a deployed service declares its own surface, so the CLI can never describe
   an unshipped platform.
2. portal-api aggregates: `GET /api/portal/cli/discovery` reads the
   descriptors of everything that may declare and returns one document. Who
   may declare is the platform's own state: the platform's own services,
   which portal-api knows in its code — itself, katalog-manager and chino-api —
   and the apps of the registry that are switched on and carry a proxy address
   (addons). chino-api's descriptor is read where the platform gives portal-api
   chino-api's address (`PORTAL_CHINO_API_URL`), which the operator gives with
   the bundled identity provider; without it the document names no `chino`.
   **Installing an addon is what registers its CLI surface** — the
   install creates the app with its proxy URL. No other workload is read, and
   candidates never come from the request, which is what keeps a fanning-out
   endpoint SSRF-proof. A descriptor that breaks the rules of
   [whose descriptor it is](#whose-descriptor-it-is) is left out.
3. `zae discover --url https://…` renders the document; `zae doctor` reports
   how many services declare capabilities, and how many checks.

The aggregate document also says **where a CLI signs in**, because a CLI
cannot guess it:

```json
{
  "capabilityVersion": 1,
  "auth": {
    "issuer": "https://media.example.org/auth/realms/zaentrum",
    "clientId": "zae"
  },
  "services": [ … ]
}
```

- `auth.issuer` — the issuer this instance validates bearers against.
- `auth.clientId` — the OIDC client a CLI should sign in as. portal-api reads
  it from `PORTAL_CLI_CLIENT_ID` (default `zae`), so an operator who registered
  the client under another name points that at it.

`auth` is absent when there is nothing to sign in to: no issuer configured, or
auth disabled. That is also what an instance that predates the field looks
like, and `zae login` says so and asks for `--issuer` and `--client-id`
instead. A client that does not know `auth` ignores it.

The document has a version too. Asked for nothing more, the endpoint answers
version 1, as above; `?capabilityVersion=2` answers version 2, which holds
the platform's own services and every descriptor in its own version —
[what a CLI of version 1 is given](#what-a-cli-of-version-1-is-given) says
what each holds.

**A platform service that doesn't answer is named so.** The document of
version 2 names every platform service portal-api knows. One whose
descriptor it could not read — down, slower than the reading's bound, or
answering a failure — is named with its `service`, its `kind`,
`"answered": false` and `"why": "no answer"`, and holds no command, check or
topic; one whose descriptor the rules of
[whose descriptor it is](#whose-descriptor-it-is) leave out is named the
same way, with `"why": "left out"`:

```json
{ "service": "catalog", "kind": "platform", "answered": false, "why": "no answer" }
```

A service that answered carries no `answered` key, as no service did before:
a script reads a missing key as answered. So the document tells a service
that doesn't answer from one that declares nothing. The document of version
1 names no platform service, and stays as it was.

**Discovery keeps its last reading.** The document of version 2 says in
`readAt` when its reading was made, in RFC 3339 and UTC
(`"readAt": "2026-12-07T09:30:00Z"`). Where a new reading fails — it breaks
off on a fault, or the request ends before it does — discovery answers the
last reading it made to its end, in either version, and the next request
reads again; only where it keeps none does it answer `503`. A reading in
which a platform service did not answer is made to its end: it names that
service as not answered, and is what a failure after it answers with too. A
fault in the read of one descriptor is that descriptor's alone: it counts as
one that could not be read, and portal-api's log names the app.

## Descriptor schema (v1)

```json
{
  "service": "acquire",
  "kind": "addon",
  "version": "1.2.3",
  "commands": [
    { "name": "wanted", "summary": "list requests and their state",
      "method": "GET", "path": "/api/wanted", "role": "user" }
  ],
  "checks": [
    { "name": "system", "path": "/api/health/system" }
  ],
  "topics": ["download.client.completed"],
  "ui": {
    "app": { "title": "acquire", "description": "requests and downloads", "icon": "download" },
    "console": true,
    "space": { "key": "acquire", "title": "acquire", "ord": 30 },
    "tiles": [
      { "key": "requests", "title": "requests", "description": "who asked for what",
        "icon": "download", "target": "#/requests", "ord": 10 }
    ],
    "slots": [
      { "key": "search-request", "slot": "search.empty", "kind": "link",
        "label": "Request this", "icon": "download",
        "url": "/portal/app/acquire?q={q}#/discover", "ord": 10 }
    ]
  }
}
```

- `service` — required; a descriptor that cannot name itself is dropped.
- `kind` — `platform` or `addon`. portal-api writes it into the document
  itself: `addon` for every descriptor but those of the platform's own
  services, whatever a descriptor says.
- `proxyKey` — the app-registry key the service is reached under through the
  portal proxy. portal-api writes it into the document itself, as the key of
  the app the descriptor was read at; what a descriptor says here only
  chooses among several apps at one address (see
  [below](#reaching-a-command-from-outside)).
- `commands[]` — a curated surface, not a route dump. `path` is
  **service-relative**; `role` lets the CLI hide or fail early, but the API
  enforces authorization regardless of what the descriptor claims.
- `checks[]` — GET endpoints returning structured check results, which
  `zae doctor --sign-in` runs ([declared checks](#declared-checks)). Prefer
  making these unauthenticated the way acquire's `/api/health/system` is: a
  health surface that needs working auth is useless exactly when auth is what
  broke.
- `topics[]` — event topics the service emits (logical names; the tenant
  prefix is instance configuration).
- `ui` — optional; what the addon contributes to the portal and product apps.
  The CLI ignores it. The platform reads it when an admin
  [installs the addon](./installing.md): `app` names the portal app,
  `console: true` places a tile for the [hosted console](./console.md),
  `space` and `tiles[]` place a curated set of entry points instead,
  `slots[]` become [slot rows](./slots.md). One manifest declares the whole
  addon.
- `components[]` and `setup` — optional; the containers the addon consists of
  and where its configuration state is reported. The CLI ignores both; the
  platform reads them on install. See
  [components and setup](#components-and-setup).

**Descriptors are data, never code.** Nothing an instance serves executes in
anyone's terminal. The worst a descriptor can do is describe an HTTP call the
CLI then makes with the caller's own token against the instance's own APIs —
no new surface beyond what those APIs already gate.

## Descriptor schema (v2)

Version 1 declares one call for a command and nothing about it. Version 2
says what an admin's command needs: its inputs, a question before it changes
something, how its answer is shown and paged, files in and out, secrets, a
stream to follow, a state to wait for. With it the platform's own services
declare their commands too — `zae portal …` is portal-api's descriptor,
`zae catalog …` katalog-manager's, `zae chino …` chino-api's — and an addon's
commands can do what theirs do
([ADR-0025](../adr/0025-every-face-offers-what-it-is-meant-to.md)).

```json
{
  "capabilityVersion": 2,
  "service": "example",
  "version": "0.5.0",
  "commands": [
    { "name": "things", "summary": "the things, newest first",
      "method": "GET", "path": "/api/things", "role": "user",
      "params": [
        { "name": "kind", "in": "query", "summary": "only this kind",
          "values": ["plain", "special"] },
        { "name": "limit", "in": "query", "type": "int" },
        { "name": "offset", "in": "query", "type": "int" }
      ],
      "page": { "size": "limit", "offset": "offset", "total": "total" },
      "output": {
        "items": "items",
        "columns": [
          { "heading": "title", "path": "title" },
          { "heading": "size", "path": "bytes", "format": "bytes" },
          { "heading": "made", "path": "createdAt", "format": "date" },
          { "heading": "state", "path": "done",
            "values": { "true": "done", "false": "open" } }
        ]
      } },
    { "name": "things add", "summary": "adds a thing",
      "method": "POST", "path": "/api/things", "role": "admin",
      "params": [
        { "name": "title", "in": "body", "required": true, "positional": true,
          "summary": "what it is called" },
        { "name": "kind", "in": "body", "values": ["plain", "special"],
          "default": "plain" },
        { "name": "apiKey", "in": "body", "secret": true,
          "summary": "the key of the service it is kept at" }
      ],
      "body": { "title": "{title}", "kind": "{kind}", "apiKey": "{apiKey}" },
      "confirm": {},
      "output": { "lines": [ { "text": "added {title}" } ] } },
    { "name": "things remove", "summary": "removes a thing and its files",
      "method": "DELETE", "path": "/api/things/{id}", "role": "admin",
      "params": [
        { "name": "id", "in": "path", "required": true, "positional": true }
      ],
      "confirm": {
        "plan": { "path": "/api/things/{id}/removal",
                  "output": { "lines": [
                    { "text": "removes {title} and {files} files, {bytes|bytes}" } ] } },
        "type": { "plan": "title" }
      },
      "output": { "lines": [ { "text": "removed {input.id}" } ] } }
  ],
  "checks": [
    { "name": "system", "path": "/api/health/system" },
    { "name": "storage", "path": "/api/health/storage", "role": "admin" }
  ]
}
```

```
$ zae example things --limit 2 --url https://media.example.org
TITLE   SIZE    MADE                     STATE
second  1.4 GB  15 November 2026, 00:00  open
first   512 MB  14 November 2026, 09:30  done
2 of 7
$ zae example things remove 4 --url https://media.example.org
https://media.example.org — example things remove
  removes a thing and its files
  id            4
removes second and 3 files, 1.4 GB
type second to go on:
```

### Where it is served, and from which release

A descriptor of version 2 is served at
`/.well-known/zaentrum-capability-v2.json`, **beside** version 1's
`/.well-known/zaentrum-capability.json` and never in its place.

- **A platform from `v0.6.6` on reads it.** portal-api
  reads the path of version 2 first — for discovery and for an
  [install](./installing.md)'s manifest alike — and the path of version 1
  where that one serves no descriptor: it answers `404`, a refusal (`401`,
  `403`, `405` or `410`), or something that is no JSON object, as an addon
  does that serves its console's page for every path it doesn't know. So an
  addon written before version 2 is read as it always was. A redirect is not
  followed, and is no way to the path of version 1; a JSON object there that
  breaks a rule is left out, and the descriptor of version 1 beside it does
  not stand in for it.
- **Where it is read**, by discovery and by an install alike. A descriptor of
  either version is read at the app's address — its scheme, its host and its
  path, and nothing else of it — which is where the app's commands go: the
  path of version 2 under it first, then the path of version 1. Where the
  address has a path and serves no descriptor under it, the path of version 1
  is read at the address's origin too, where a platform before version 2 read
  every descriptor. Apps of one origin share what it serves there, read once;
  where an app is registered at the origin itself, what that app's address
  serves is the origin's answer — its descriptor of version 2 is its own, and
  the one of version 1 beside it is not read for another app in its place.
- **An older platform never reads it.** It reads the path of version 1 alone,
  and reads every descriptor there as one of version 1: a command of version 2
  would lose its inputs, its body, its question and its output, and go to
  every `zae` to run as a bare call. So a descriptor at the path of version 1
  that says `capabilityVersion` 2 is left out of discovery, and refused at
  install, by a platform that knows version 2.
- **An addon that is to run on older platforms too** serves a descriptor of
  version 1 at the path of version 1 as well, with the commands version 1 runs
  and the same `ui`, `components` and `setup`.
- **A descriptor without `capabilityVersion` is of version 1**, at either
  path.

Version 1 stays served and stays run. The descriptor is one of the interfaces
an addon builds on: version 2 is its next version, and the release notes say
what changes for an addon a release ahead.

### What a command declares

| Field | Says |
|---|---|
| `capabilityVersion` | `2` |
| `base` | A **platform service's** path on the instance's own origin, under which its commands' paths lie: `/api/portal` for portal-api, `/api/manage` for katalog-manager, `/api` for chino-api. An addon names none — see [whose descriptor it is](#whose-descriptor-it-is) |
| `commands[].name` | One to three words of lowercase letters, digits and hyphens, separated by spaces: `things add` is run as `zae example things add`. No two commands of a service have one name |
| `commands[].method`, `.path` | The call, as in version 1. Every path a descriptor declares holds to [the rule of a path](#the-rule-of-a-path) |
| `commands[].role` | `user` or `admin`, as in version 1; or `none`, for a route that takes no sign-in: `zae` then sends no bearer |
| `commands[].params[]` | The command's inputs — [below](#inputs) |
| `commands[].body` | The request's body as JSON — [below](#the-body) |
| `commands[].needsOption` | Whether a line that gives none of the command's options is refused; an option is an input a line may leave out: not required, no part of the path and not one a `page` fills. `true`: it is refused; `false`: it runs. Left out, a `PATCH` whose call would hold nothing is refused — its body and the query of its path have no fixed value, and no input is sent by default or because it is required — and every other command runs. The refusal names the options and exits `2`, before anything is read, asked or sent. A portal-api or a `zae` that does not know the word takes no notice of it |
| `commands[].confirm` | That the command changes something, so `zae` shows its plan and asks. `plan`: a read whose answer is shown as the plan, with an `output` of its own or `as`. `type`: what has to be typed to go on, for what can't be got back — an input's value, `{"input": "title"}`, or a value of the plan's answer, `{"plan": "title"}`. `typeWhen`: a `bool` input; the value is typed only while it is given, and otherwise the question is *go on? [y/N]*. `typeIf`, `stop`, `done` and `bind` go by what the plan answered — [below](#a-question-that-goes-by-its-plan). `"confirm": {}` asks with nothing more |
| `commands[].output` | [How the answer is shown](#how-an-answer-is-shown) |
| `commands[].page` | How a list is paged: `size`, the input that carries how many, with `default` (50 where it names none) and `max`, the most `--limit` takes (500 where it names none, and never more); `offset` or `cursor`, the input that carries where the next page starts; `next`, the path to the next cursor in the answer; `total`, the path to the count of all. `zae` fills the inputs it names, from `--limit` and `--all`; they take no flag of their own. A service answers as many rows as `size` asks, where it has them, up to `max`; a page with neither `next` nor `total` takes one more than `max`, which `--limit <max>` asks for, as a shorter page is taken for the last |
| `commands[].wait` | What `--wait` follows once the call is answered: `read`, a read made every 5 seconds; `until`, a `path` in its answer and, in `is`, the value that ends the wait, which may be `"{answer.<path>}"`, a value of the call's own answer; `failed`, a `path` and in `is` the values that end it as failed; `output` or `as`, what is printed of the read where the wait ends or its time is up, with a `when` that [may name the call's answer](#how-an-answer-is-shown); `limit`, how long it waits where `--timeout` says nothing, 60 minutes at most |
| `commands[].timeout` | How long one call may take: a number of seconds, or a text such as `"90s"`; 10 minutes at most, 60 seconds where it says none. For an answer that is a file, how long it may go without a byte |
| `commands[].automation`, `.key`, `.letsGo`, `.data`, `.secrets` | What an automation may call, and how — [commands an automation may call](./automations.md) (🔶 not released yet) |
| `checks[]` | `name` and `path`, as in version 1; and `role`, who may run one — [below](#declared-checks) |
| `facts[]` | What the service says on the bus, for flows (in no release yet): `name`, the topic after the prefix; `label`, and `labels` in other languages; `data`, as a command's; `schema`, a path at the service that answers the fact's JSON Schema. A portal-api or a `zae` that does not know the word takes no notice of it |
| `extends` | What an addon adds to the apps people watch in — [extending the apps](./apps.md). portal-api reads it at install; the discovery document holds none of it, and `zae` is never given it |

A **read** — in `plan`, `wait` and a check — is a call that changes nothing: a
`path` that is a GET at the service, its placeholders filled from the
command's inputs. For katalog-manager alone it may be a `body` that holds a
GraphQL query instead, which `zae` posts to the read's `path` or, where it
names none, to the command's. An addon's read is a path: portal-api leaves
out an addon's descriptor whose read declares a `body`.

### Inputs

Each input is a flag named after it in kebab-case — `--display-name` for
`displayName` — or, with `positional`, an argument in the order declared.

| Field | Says |
|---|---|
| `name` | In camelCase |
| `in` | Where it goes: `path`, `query` or `body` |
| `type` | `string`, `int`, `bool`, `list` or `file`. A `bool` is `--name` for true and `--name=false` for false; a `list` takes its flag again for each value, and as an argument only as the last, which takes every argument left |
| `required`, `summary` | Whether it must be given, and its line in `--help` |
| `values` | Where only some values are taken: a list of them, or a map from the word typed to the value sent, `{"plain": "PLAIN", "special": "SPECIAL"}`. `--help` lists the words |
| `default` | The value where none is given. **Never for a `file` or a `secret` input** |
| `clear` | The value that empties it: given, `null` is sent, and for a list `[]` |
| `secret` | A value that never goes on the command line: asked for on the terminal without echo, or read from `--<name>-file FILE` or `--<name>-stdin`, and never printed. A required secret given neither way is asked for; an optional one only when its flag is given, bare — otherwise it is left out, so what the service keeps stays |

No input that takes a flag has the name of one of `zae`'s own flags — `url`,
`json`, `yes`, `limit`, `all`, `output`, `force`, `follow`, `wait`, `timeout`,
`help`, `arg`, `query`, `data` — or a name that ends in `-file` or `-stdin`.
The inputs a `page` names are filled by `zae` and may carry any name.

### The body

- **An input that is not given is left out**: its key leaves the body, its
  variable the operation and its parameter the query. So a command that
  changes what it is given changes nothing else. A `default` counts as given.
- **`"{name}"` stands for the input's value as JSON** of its type: a string, a
  number, `true` or `false`, a list of strings. Only a string that is the
  placeholder and nothing else is replaced.
- **A path's placeholder `{name}`** is filled with the value, escaped as one
  segment of a path. A value that is empty, `.` or `..` is refused, as usage,
  before anything is sent.
- **A `file` input** is sent as the body itself, with the media type its
  name's ending says, where the command has no `body`. Where it has one,
  `"{name}"` stands for the file's text, read as UTF-8. `zae` reads the file
  only from the path typed for it, or from stdin where that path is `-`, and
  names the file and its size before it sends anything.
- **`"{plan.<path>}"`** is the value at that path of the plan's answer, as the
  question showed it — so that a command can send back what it asked about,
  and the service refuse when that changed meanwhile.
- **A GraphQL operation**, as katalog-manager's commands are, is a body of
  `query`, fixed in the descriptor, `variables`, filled the same way, and
  `result`, the path to the answer under `data`. A GraphQL error is the
  service's refusal.
- **A `secret` input goes into the body**, and never into an address: a
  descriptor that declares one `in` the path or the query, names one in a
  path, or declares one for a call that carries no body — a GET without a
  `body` — is left out. A secret that names no `in` goes into the body.
- **Without a `body`** — the specification does not say what is sent then,
  so this is what `zae` does today, and a command whose route minds the shape
  declares its `body`: the inputs that go `in` the body are sent as one JSON
  object, each under its name.

### A question that goes by its plan

A plan's answer can decide what is asked, and whether anything is. A removal
that takes an account by its username, and its files only with `--files`:

```json
{ "name": "accounts remove", "summary": "removes an account",
  "method": "DELETE", "path": "/api/accounts/name:{name}", "role": "admin",
  "params": [
    { "name": "name", "in": "path", "required": true, "positional": true },
    { "name": "files", "in": "query", "type": "bool", "default": false }
  ],
  "confirm": {
    "plan": { "path": "/api/accounts/name:{name}/removal",
              "output": { "sections": [
                { "lines": [ { "text": "removes {title}" } ] },
                { "title": "goes with it", "items": "files",
                  "when": { "with": "files" } },
                { "title": "only copies, gone for good", "items": "onlyCopies",
                  "when": { "path": "onlyCopies", "set": true, "with": "files" } },
                { "title": "refused", "lines": [ { "text": "{refused}" } ],
                  "when": { "path": "refused", "set": true } } ] } },
    "type": { "plan": "title" },
    "typeWhen": "files",
    "typeIf": { "path": "onlyCopies", "set": true },
    "stop": { "path": "removable", "set": false },
    "bind": { "plan": "id", "query": "ifAccount" }
  },
  "output": { "refusal": "full", "lines": [ { "text": "removed" } ] } }
```

| Member | Says | A `zae` built before it |
|---|---|---|
| `with`, in any `when` | A `bool` input that has to be given, as true, beside what the `when` asks of the answer. With nothing else in the `when`, the input alone decides, except in `wait.failed`, which then never holds, and in `typeIf`, `stop` and `done`, which need a `path` | shows the part without the input too: more than it needs to, never less |
| `confirm.typeIf` | A `when` on the plan's answer: the value of `type` is typed only where it holds, and otherwise the question is *go on? [y/N]*. With `typeWhen`, both have to hold. Where the answer holds nothing at the path, or `null`, the value is typed: an answer that doesn't say is not one that says no | asks for the value wherever `typeWhen` does: the stronger question |
| `confirm.stop` | A `when` on the plan's answer: where it holds, the plan is shown and the command ends with exit `1`. Nothing is asked and nothing sent, with `--yes` too. What it does on a missing value is its declarer's to choose, below | shows the plan, asks, and sends the call. **The service refuses it itself**, whatever its plan said |
| `confirm.done` | A `when` on the plan's answer: where it holds there is nothing to do. The plan is shown, nothing is asked and nothing sent, with `--yes` too, and the command ends with exit `0`. Where `stop` holds too, `stop` goes first | shows the plan, asks, and sends the call. **The service answers it as a call that changed nothing** |
| `confirm.bind` | An id in the plan's answer that goes with the command's own call: `plan`, the path to it, and `query`, the parameter that carries it. Where the call's own words stand for something else by then, the service changes nothing and answers `409` with its sentence | sends the call without the parameter |
| `output.refusal`: `"full"` | The service's sentence is printed in full, on one line, where it refuses the command, and not cut at 200 characters: for a refusal that lists what is gone or left | cuts it |

- **A `stop` with `"set": true` or `is` lets the call through where the value is
  missing**, or of another type than expected: the `when` doesn't hold, so the
  question is asked, and with `--yes` the call is sent. Declare it the other
  way round: name a member that is there when the command may go on, with
  `"set": false`, or with `not` and the value that lets it, such as
  `{"path": "removable", "not": [true]}`. Both stop on a missing value, and
  the latter on every other value too. A member that is `null` when the command
  may go on can't be used so: a missing value reads as `null`.
- **A `done` names the values that say there is nothing to do, with `is`**,
  such as `{"path": "security.lock.set", "is": [false]}`: at least one value,
  none of them `null`, and no `not` or `set`. It never holds where the answer has
  no value or `null` at the path, so an answer that doesn't say is asked about
  and the call sent. It needs a `plan`, and a command that declares a `wait`
  declares no `done`. portal-api leaves out a descriptor that declares it
  otherwise. With `--json` stdout holds the
  plan's answer alone, as no call is made. An automation whose call's `done`
  holds sends nothing: the call succeeds and answers nothing.
- **`bind` is for a command that names its target by a word that can move**,
  such as a username: the word is looked up once for the question and once for
  the change. The service compares the id with the one it is about to change,
  after its own lookup, and changes that one. A call without the parameter
  comes from an older `zae`: the service goes by the word alone, as before, or
  refuses it with `409` where that is not good enough — then the command needs
  a newer `zae`, and its sentence says so.
- **The id is text a service answered**, so it has one form: a number written
  in digits alone, at most 200 — not `1.5` or `1e5` — or a text of 1 to 200
  of the characters `A`–`Z`, `a`–`z`, `0`–`9` and `. _ : @ = + -`,
  the first a letter or a digit. It is escaped as the
  parameter's value. Anything else there, or nothing, ends the command with
  exit `1`: nothing is asked or sent, with `--yes` too.
- **`query` is a name of letters and digits** that starts with a letter, at most
  64 of them, and no name an input or the path's own query has.
- **A plan that can't be read is never taken for one that says nothing.** Where
  a command declares `typeIf`, `stop`, `done` or `bind` and the plan's answer is no JSON
  object, the command ends with exit `1`, and nothing is sent, with `--yes` too.
- **`--yes`** answers the question, the stronger one too. It passes neither
  `stop` nor `bind`, and doesn't send where `done` holds.
- **A refusal in full** is the sentence a JSON answer holds, or a GraphQL
  error's message in a 2xx answer. Anything else that came back, such as a
  proxy's page, is cut as before; so is an answer over 1 MiB, as any other. A
  sentence longer than 65,536 characters is cut there and says so. A secret
  input's value and the sign-in's bearer are printed as *set*.

The members stand in `confirm` and `output`, which portal-api passes on as they
are, so they reach `zae` through any platform that reads version 2.

### How an answer is shown

The words of a declared command are the descriptor's: `zae` knows a table,
lines of a label and a value, sentences, and four formats.

- **`items`** is a table: the path to its rows, and `columns`, each a
  `heading` and a `path` in a row. With `columns` and no `items`, the answer
  itself is the rows.
- **`fields`** are lines of a `label` and the value at a `path`.
- **`lines`** are sentences, each a `text` and, where it is printed only
  sometimes, a `when`. A text holds `{<path>}` where a value of the answer
  goes, `{<path>|<format>}` where it is written in a format, and
  `{input.<name>}` where an input's value goes as it was given. A sentence's
  `values` name, for a path, the words its values are written as.
- **`sections`** are parts printed one after another, each with a `title`
  above it where it has one.
- **`when`** holds a `path` and one of `is`, the values for which it holds;
  `not`, the values for which it doesn't; or `set`, `true` where the path
  holds a value that is not `null`, empty, `0` or `false`. A sentence, a
  field or a section whose `when` doesn't hold is left out — so *1 thing* and
  *2 things* are two sentences. `with` names a `bool` input that has to be
  given as well ([above](#a-question-that-goes-by-its-plan)).
- **A `when` of what a wait prints** may name `"{answer.<path>}"` in `is` and
  `not`, a value of the call's own answer, as `until` does: of a section, a
  sentence or a field, in the wait's own `output` or one it borrows with
  `as`. A wait prints its read where its time is up too, so a part that says
  how the run ended holds where `is` names the request asked for, and a part
  that says where it stood where `not` does. A `when` holds one `path`: a
  sentence that also depends on a state stands in a section whose `when`
  names the request. A `zae` built before this compares the text as it is
  written, so an `is` that names it matches nothing and a `not` leaves
  nothing out for it: such a `zae` prints where it stood and no sentence
  about an end.
- **The formats.** `bytes`: in decimal units, in MB below 1 GB, then in GB
  with one decimal and no trailing zero, and in TB from 1,000 GB. `age`: how
  long ago a time was, in its largest whole unit — *45 seconds*, *12 minutes*.
  `date`: *15 November 2026, 00:00*, in the time zone of the machine `zae`
  runs on. `count`: a whole number with a comma between thousands, and of a
  list how many it holds. A value without a format is written as it comes: a
  list of strings joined by a comma, `null` as —.
- **`values`**, on a column, a field or for a sentence's path, map a value to
  the words it is written as, `null` included:
  `{"true": "done", "false": "open"}`.
- **`file`: `true`** — the answer is a file to write, [below](#running-a-declared-command).
- **`follow`** is what `--follow` follows: `stream`, a path at the service
  that sends server-sent events, and `key`, the path, or a list of paths,
  whose values together are a row's key in the command's own answer. A
  command that declares it changes nothing, as its call is made again at each
  event: it is a GET or a GraphQL query, and has no `confirm`.
- **A plan and a wait** are printed with an `output` of their own, or with
  `as`, the name of a command of the same service whose output they borrow.
  A plan without either is printed as fields, a label for each value at the
  top of its answer.
- **Without an `output`**, a list prints as a table, a column for each value
  of its first row, and one thing as lines of a label and its value.

### The rule of a path

Every path a descriptor declares — a command's, a read's in `plan` and
`wait`, a stream's and a check's — holds to the rule of
[`setup.path`](#components-and-setup): it starts with `/`; it has no `//`, no
`.` or `..` segment, spelled out or percent-encoded (`%2e`, `%2e%2e`, `.%2e`),
no `\` and no encoded `/` or `\`; it names no scheme or host; it has no `#`
fragment, no space and no control character. A query is allowed. So a path
never leaves the service it is declared for, whatever a proxy in front of the
platform does with dot segments. portal-api and `zae` read the rule against
every spelling of such a segment, and a platform service's `base` is held to
it too. A path is printable ASCII and nothing else, as it is written and once
it is decoded: so it holds no control character (`%00`,
`%0a`), no byte past ASCII — not a dot in more bytes than it takes
(`%c0%ae`), not a character another form of text reads as a dot or a slash,
such as the two dot leader or a full-width solidus, and none that turns the
direction of a line or takes no room in it. Decoded once it holds no `%` —
nothing in it is encoded twice (`%252e`) — and no `.` or `..` with a
parameter after it (`/a/.;x/b`). `..` is refused inside a segment too
(`/a..b`).

### Declared checks

`zae doctor --sign-in` runs the declared checks, as the person it signs in
as; plain `zae doctor` says how many it would run and runs none. A check
that breaks a rule of [whose descriptor it is](#whose-descriptor-it-is), or
whose service does, is not read: with a sign-in it is listed as not run,
with the rule, and without one it is not counted.

- **A check is one read**, answered within 10 seconds. A 2xx answer passes;
  one that is `{"status": …, "detail": …}`, its status `ok`, `warn` or `fail`,
  says which, and its detail is printed after the check's name. A check that
  gets no answer fails, and says what happened and nothing else, never the
  address: *no answer within 10s*, or *no answer: connection refused*.
- **`role`**: a check whose role the person lacks is skipped, and says so;
  one that names none is anybody's who signs in. A check answered `401` or
  `403` for a person who has its role fails.
- **A platform service's check fails the run**, and with it the platform's
  verification after an update. **An addon's is a warning at most**: no
  update of the platform is undone for an addon.
- **A platform service named as not answered fails the run** too, as its
  checks could not run: `zae doctor --sign-in` prints *catalog: did not
  answer, so its declared checks did not run* — or, where its descriptor was
  left out, *catalog: its descriptor was left out, so its declared checks did
  not run*. So a verification after an update never passes without the
  checks of a platform service that is down. Plain `zae doctor` prints the
  line too, as a warning, and runs no check.

### Whose descriptor it is

A descriptor is data a service serves about itself, and a service may say
anything. So portal-api decides what goes into the document, never the
descriptor:

- **Which service is the platform's.** portal-api knows the platform's own
  services in its code. These alone are marked `platform` and may name a
  `base`, each its own. Every other descriptor is marked `addon`, whatever it
  says of itself.
- **An addon's descriptor is the one its registry entry serves.** It is read
  at the proxy address of an app of the registry that is switched on, and
  tied to that app: portal-api writes `proxyKey` itself, as the app's key,
  whatever the descriptor says. The `service` may differ from that key and
  still names the addon's commands.
- **An app's key is one segment of a path**, as the app proxy builds
  `/api/portal/apps/<key>/` from it: printable ASCII, no `/`, `\`, `%`,
  space or control character, no `?` or `#`, which would cut the address
  there, and no `;`, which starts a parameter, and neither `.` nor `..`, as
  `zae` holds a proxy key. The registry refuses another key with `400` and
  the reason, an install refuses a manifest whose `service` — the key its
  app is given — is another, and discovery reads no descriptor of an app
  whose key, or whose recorded `setup.path`, breaks the rule of a path, an
  app kept from before included; portal-api's log names the app.
- **A name is one service's.** Where two descriptors would carry one
  `service`, both are left out.
- **A descriptor is left out, whole**, and portal-api's log says which and
  why, where it:
  - is not the platform's and names a `base`;
  - calls itself by a word `zae` keeps for its own commands — `login`,
    `logout`, `whoami`, `doctor`, `discover`, `require`, `addon`, `platform`,
    `setup`, `debug`, `version`, `help` — or, for a `zae` of version 2, by a
    platform service's name, `portal`, `catalog` or `chino`, or by `backup` or
    `machine`;
  - gives an input that takes a flag the name of one of `zae`'s own flags;
  - gives a `file` or a `secret` input a `default`;
  - names a `secret` input in a sentence — its own, or one it borrows with
    `as` — or asks for one to be typed, in `confirm.type`;
  - declares a path that breaks the rule of a path;
  - declares `follow` for a command that is no GET and no GraphQL query, or
    that has a `confirm`. Where the command's body is a GraphQL operation,
    it is a query whatever the method says; a command that names no method
    is a GET.
- **portal-api is stricter than that list** for a descriptor of version 2
  that is not shaped as one, and leaves it out too, where:
  - its `service` is not one word of lowercase letters, digits and hyphens
    that starts with a letter — so none is another's name in capitals, in
    another script's letters or with a space after it;
  - a command is not named in one to three words of lowercase letters,
    digits and hyphens with one space between them;
  - an input's `in` or `type`, or a `role`, is none of those named above — a
    check's `role` is `user` or `admin`, as a check is read with a sign-in;
  - it puts a `secret` input into an address: declares it `in` the path or
    the query, names it in a path, or declares it for a call that carries no
    body;
  - an `as` names no command of the service;
  - a read declares a `body` and the service is not the platform's own, or
    a read names neither a path nor a body.

  And, for chino-api's, where a path of it starts with `portal` or `manage`,
  or has a first segment an input could fill: its base, `/api`, holds the bases
  of portal-api and katalog-manager under it.

  And, for a descriptor of either version, where a JSON object in it names a
  key twice, or two keys that differ only by case, or it holds bytes that are
  no UTF-8.
- **A descriptor of version 1 is not held to that shape.** An addon written
  before version 2 whose service is called `My_Addon`, whose command is
  called `list_all`, or whose command names a role of its own, is in both
  documents as it was. It is held to what the list above names for it: the
  words `zae` keeps, a `base`, the rule of a path. Of such a descriptor the
  document of version 1 leaves out a command whose name is more than one
  word, and that command alone, as a `zae` of version 1 takes one word for a
  command; the document of version 2 holds the descriptor as it is.
- **An install follows discovery.** A manifest that discovery would leave
  out — of both documents, or of the one a `zae` of this platform's version
  asks for — is refused at [install](./installing.md), with the reason, for
  a check before the install and for the install alike, and for a chart
  addon when it is registered. Nothing is installed whose commands would
  never be offered. An install reads the places discovery reads, and none it
  leaves out: where the install address has a path and serves no descriptor
  under it, and another app is registered at its origin itself, the address
  shares what that app reads there — a descriptor of version 1 — as it does
  in discovery; where that app reads a descriptor of version 2 there, or
  anything else, the install is refused, `409`, with the reason. What an
  install cannot see is another app's descriptor of the same name: that is
  left out by discovery, which reads them all.

`zae` holds to the same, whoever wrote the document. It calls a `base` only
for a service the document marks `platform`. A command of a service marked
`addon` that names a `base`, a command whose `file` or `secret` input has a
`default`, and a command with a path, or a read of its, that breaks the rule
of a path, is not run: `zae` sends nothing, reads no file, says which rule it
is and ends with exit `1`. Where the document holds two services reached
under one proxy key, `zae` runs neither's commands, the same way. Where it
holds two services of one name, `zae` runs neither's commands and answers as
for a command not offered, exit `3`. A sentence that names a `secret` input
does not stop a command: `zae` writes *set* in the secret's place. Where it
names a platform service as not answered, `zae` answers a command of it, and
`zae require` of it or of a command of it, with *zae: catalog did not answer
the platform, so its commands can't run now; nothing was sent* — or, left
out, *zae: the platform left catalog's descriptor out, so its commands can't
run; portal-api's log says why; nothing was sent* — and exit `4`, sending
nothing: what it offers can't be found out now, which is not "not offered".
`zae discover` names it, and says so.

`zae` is stricter than that too, for a document that reaches it from a
portal-api older than these rules, or past one. It answers as for a service
not offered, exit `3`, where a service is called by a word `zae` keeps for
its own commands. And it does not run a command, sends nothing and ends with
exit `1`, where the command:

- would put a `secret` input into an address, as above;
- declares a read, for its `plan` or its `wait`, with a `body` that is no
  GraphQL query: a read is a GET, or one query and nothing else — a document
  that also holds a mutation is none;
- declares `follow` and is no read itself: no GET and no GraphQL query, or
  it has a `confirm` — read as portal-api reads it, a GraphQL operation a
  query whatever the method says. It is not run with `--follow` or without;
- asks for a value to be typed, in `confirm.type`, and there is none to
  type: the plan's answer does not hold it, or the input is not given or is
  a secret. The question does not become one that *y* answers;
- declares something of its question that can't be held to: a `typeWhen` that
  names no `bool` input of the command, `typeIf`, `stop`, `done` or
  `bind` without a `plan`, `typeIf` without a `type`, a `done` with a `not`, a
  `set`, no `is` or a `null` in it, or beside a `wait`, `typeIf`, `stop` or `done`
  without a `path` and one of `is`, `not` and `set`, a `bind` whose `plan` is empty or
  whose `query` breaks its rule, or a `with` that names no `bool` input of the
  command, in an output it borrows with `as` too.

### What a CLI of version 1 is given

`GET /api/portal/cli/discovery`, asked for nothing more, answers version 1 as
it always has: every addon's descriptor of version 1 as it is, and of an
addon's descriptor of version 2 its service, kind, version, topics and checks,
and those of its commands that version 1 runs the same way — a name of one
word; no input but its path's placeholders; no body, question, page, output,
wait or follow; and the role `user` or `admin`. The platform's services are
left out of it. `GET /api/portal/cli/discovery?capabilityVersion=2` answers
version 2, every descriptor in its own version, which it names. A `zae` asks
for the newest version it knows and is answered with that one or an older
one, never a newer; a document lists in `newer` the commands it left out
because they need a newer version, and `zae` answers such a command with exit
`6`.

## Components and setup

An addon is usually more than one container: the service that serves this
descriptor and the console, plus workers or gateways next to it. It is also
rarely useful the moment it starts — it needs configuration an admin enters
afterwards. Two optional sections say both, so the platform can show whether
an addon is *running* and whether it is *configured* without learning
anything else about it ([ADR-0010](../adr/0010-addon-component-groups-and-setup.md)).

```json
{
  "service": "example",
  "kind": "addon",
  "version": "0.4.0",
  "commands": [
    { "name": "setup", "summary": "what still needs configuring",
      "method": "GET", "path": "/api/setup", "role": "admin" }
  ],
  "topics": ["example.job.scheduled"],
  "components": [
    { "name": "example", "workload": "example", "role": "primary",
      "summary": "console, API and setup" },
    { "name": "worker", "workload": "example-worker", "role": "required",
      "summary": "runs jobs against the external service",
      "topics": ["example.job.finished"] }
  ],
  "setup": {
    "path": "/api/setup",
    "sections": [
      { "key": "connection", "title": "connection",
        "description": "the external service the worker calls",
        "required": true, "target": "#/settings/connection", "ord": 10 },
      { "key": "schedule", "title": "schedule",
        "description": "when jobs run",
        "required": false, "target": "#/settings/schedule", "ord": 20 }
    ]
  },
  "ui": { "app": { "title": "example" }, "console": true }
}
```

`components[]` — at most 16:

| Field | Rule |
|---|---|
| `name` | A DNS-1123 label (lowercase letters, digits and `-`), unique in the manifest |
| `workload` | A DNS-1123 label, no dots: the name of the **Deployment and the Service** in the addon's namespace, unique in the manifest. One workload has one owner — see [installing](./installing.md#what-install-refuses) |
| `role` | `primary` — exactly one; it serves this descriptor, and its `workload` equals the host of the address the addon is installed from. `required` — the addon does not work without it. `optional` — the addon works without it, with less |
| `summary` | Plain text, at most 120 characters |
| `topics` | Event topics this component emits, each under the component that emits it. Top-level `topics[]` stay what the primary emits, so the primary's `topics` may repeat them |

A manifest without `components` is a group of one:
`[{"name": <service>, "workload": <install host>, "role": "primary"}]`.
Nothing changes for an addon that is a single container. That implicit
component follows the same rules as a declared one, so `service` must then be
a DNS-1123 label. Either way the install address names the primary's Service:
its host is a DNS-1123 label (or starts with one, as in
`example.ns.svc.cluster.local`), never an IP address.

`setup` — optional; at most 16 sections:

| Field | Rule |
|---|---|
| `path` | A GET route on the primary, relative, that holds to [the rule of a path](#the-rule-of-a-path): starts with `/`, no `//`, no `.` or `..` segment — spelled out or percent-encoded (`/./x`, `%2e%2e`, `.%2e`) — no `\` or encoded `/` or `\`, no scheme or host, no `#` fragment, spaces or control characters, and printable ASCII only. A query is allowed |
| `sections[].key` | A DNS-1123 label; the status document reports the section under this key |
| `sections[].title` | At most 60 characters |
| `sections[].description` | One line saying what the section covers |
| `sections[].required` | Whether the section counts toward the addon's overall state |
| `sections[].target` | Where **configure** opens the addon's console — the same rule as a [tile target](./installing.md#declaring-a-layout-not-just-a-console): a hash route or path inside the console, never another origin |
| `sections[].ord` | Order in the checklist |

Install refuses a manifest that breaks these rules and says which one.

### The setup status document

`GET {setup.path}` answers with the state of each declared section. The
portal calls it from the admin's browser, through the
[portal proxy](#reaching-a-command-from-outside), with the admin's own bearer:

```json
{
  "state": "needs-setup",
  "sections": [
    { "key": "connection", "state": "needs-setup", "summary": "no external service configured yet" },
    { "key": "schedule",   "state": "ready",       "summary": "every 30 minutes" }
  ]
}
```

- A section's `state` is one of `ready` (nothing to do), `degraded`
  (configured, but not working as configured — unreachable, rejected, not
  applied yet) and `needs-setup` (not configured enough to work).
- The top-level `state` is the worst state among the **required** sections, in
  the order `ready` < `degraded` < `needs-setup`. Optional sections are shown
  and never lower it.
- Report every section the manifest declares, under its `key`.
- `summary` is plain text of at most 200 characters, rendered as text. Say
  what is configured and what is wrong — *2 endpoints, 1 unreachable* — never a
  value: no credential, no URL that carries one.
- Gate the route on the admin role; a checklist names what is missing, which
  is not every user's business. Answer fast — the portal asks whenever an
  admin looks at settings → addons — so bound slow checks with short
  timeouts.
- When the call fails, is refused or returns something else, the portal shows
  the checklist as **unknown**. It never infers a state.

Declaring the same path as a command, as above, lets `zae` show the checklist
too. What an addon behind a `setup` section should look like — write-only
secrets, encryption at rest, the endpoint itself — is
[configuration](./configuration.md).

## Reaching a command from outside

Descriptor paths are service-relative. From outside the cluster, `zae` reaches
an addon's through the portal's app proxy: `/api/portal/apps/<key>/<path>`,
where `<key>` is the key of the addon's app in the registry. portal-api writes
that key into the document as `proxyKey`: an install keys an addon's app by
its `service`, and where the two differ the descriptor is still read at its
own app and reached under that app's key, and no other addon's. So an addon
that wants CLI commands needs to be [installed](./installing.md) — which
registers its app with a `proxyUrl` — and nothing else: no route, no origin.

A platform service's commands are reached at its `base` on the instance's
own origin: `zae` calls the instance's address, then the `base`, then the
command's path, never another host — and only for a service the document
marks `platform`. The instance's address is the platform's host, which answers
`/api` with chino-api also where chino has a host of its own
(`routing.mode: subdomains`).

**What an addon is given.** A command run through the app proxy reaches the
addon with the admin's bearer, whole, as every request through the proxy
does: an installed addon is trusted with the sign-in of whoever uses it, as
its console in the portal's page is
([releases one can trust](../../spec/platform/trust.md#what-an-addon-builds-on)).
The rules of a descriptor, and `zae`,
which follows no redirect, keep an addon's commands to its own proxy and to
the instance, and keep the admin's own machine out of its reach; they do not
keep the admin's bearer from an addon that is installed. An admin installs
only an addon they would trust with their own sign-in.

## Running a declared command

```sh
zae <service> <words…> [arguments] [flags] --url https://media.example.org
```

- **Its name.** The words are matched against the service's commands, the
  longest name first: `zae portal people add mia` runs `people add` with
  `mia` as its first argument, and `zae portal people` runs `people`.
  `zae require` names a command with dots between its words:
  `zae require portal.people.add`.
- **`zae`'s own flags** are `--url`, `--json`, `--yes`, `--limit`, `--all`,
  `--output`, `--force`, `--follow`, `--wait`, `--timeout` and `--help`, and
  version 1's `--arg`, `--query` and `--data`. They may stand anywhere on the
  line; the command's words come before the first flag that is its own.
  `zae <service> <command> --help` lists the command's inputs with their
  lines.
- **A command of version 1** is one call: `--arg name=value` fills a path's
  placeholder, `--query name=value` adds a parameter, `--data '{…}'` sends a
  body, and the answer is printed as it came.
- **A refusal that names a field.** Where the service's JSON answer refuses
  one field, it names it at `values.field`: a member of the body the command
  declares, or an input sent under its own name. `zae` shows the option that
  fills it before the sentence,
  `HTTP 400: --volume-full-percent: A number from 50 to 99.`; where no one
  option fills the field, the sentence stands alone.
- **A command that changes something shows its plan and asks**: the instance,
  what the command does, each input with its value, a secret as *set*, and
  the answer of its `plan`; then *go on? [y/N]*, or the value that has to be
  typed. `--yes` goes on without asking. A plan can also
  [end the command](#a-question-that-goes-by-its-plan), with `--yes` too, exit
  `1`. Without a terminal to ask on, such a
  command needs `--yes`, and exits `2` before anything is sent.
- **A secret** is asked for, or read from `--<name>-file FILE` or
  `--<name>-stdin`. Its flag, alone or as `--<name>-stdin`, takes no value:
  `--password=value` is usage, exit `2`, and so is whatever follows the flag
  that is no flag of the command — a word, a `--` and what comes after it, a
  flag the command does not have. It is neither taken as an argument nor
  sent, and the line that says so does not repeat it; a command's arguments
  stand before the flag. What a service says back is printed without the
  secret, in whatever form it says it: as it was sent, on one line, or as
  JSON holds it.
- **`--json`** prints the service's answer as it came — a plan's and a wait's
  too — whatever `output` says.
- **Pages.** A list prints as many rows as its `page` declares; `--limit`
  sets how many, and `--all` follows every page. After the rows `zae` prints
  the count of all, *2 of 7*, or that there are more. Where a page names a
  `total` and a `cursor` with its `next`, the cursor decides whether there
  are more and the total only counts; a page that starts by `offset` goes by
  the total. `--all` makes the
  command's call once for each page, so it is taken only for a list whose
  call is a read — a GET or a GraphQL query, with no `confirm`. For a
  command that is no read, `--all` is a usage error, exit `2`, and nothing
  is sent; `--limit` still sets how many rows its one call lists. Without
  `--limit`, `--all` asks for pages of the page's `max`, where it names one and
  a `size` input, and on a page with neither `next` nor `total` for `max` rows,
  of which it prints one less and takes the last as the sign that the list goes
  on. A list that goes on past 1,000 pages or 100,000 rows is printed as far
  as it was read; stderr says that it is not the whole list, the exit code is
  `1`, and it is not followed with `--follow`.
- **A file out.** An answer that is a file goes to `--output FILE`, written
  beside it to a name of `zae`'s own that ends `.part` and renamed once the
  answer ended whole; a file that is there already is written over only with
  `--force`, and a file that is there under another name ending `.part` is
  left as it is. Where `--output` names a folder, and on a terminal where it
  is left out, the file goes there under the name the answer's
  `Content-Disposition` gives — a name that holds a `/`, a `\` or a control
  character, or that starts with a dot, is refused. Without `--output` it
  goes to stdout where that is no terminal. An answer that breaks off leaves
  nothing.
- **No answer is cut.** A file is written whole, whatever its length. What
  `zae` holds in memory it reads to a bound, and past it the command fails
  with the line that names the bound, exit `1`, and prints no part that
  would look whole: 64 MiB of an answer that is no file and 1 MiB of one event
  of a stream. A list that `--all` follows past 1,000 pages or 100,000 rows is
  the exception: what was read of it is printed, and the line, on stderr, says
  that it is not the whole list. The discovery document is read to 8 MiB.
- **A file in** is read from the path typed for it, or from stdin where that
  path is `-`. Before anything is sent, `zae` prints the file's path and its
  size: *sends ./poster.png, 2 MB*.
- **`--follow`** keeps the command's stream open until Ctrl-C and prints what
  is new; a stream that breaks is opened again within 30 seconds. A stream
  that ends at once — within 5 seconds, before an event — is opened again
  after a wait that doubles, and where it ends at once five times in a row
  `zae` gives up, with exit `1`: a route that answers and closes is no
  stream.
  **`--wait`** reads every 5 seconds until what the command waits for holds,
  prints what it read last, and ends with `1` where the run failed and `4`
  where its time is up.
- **Text, and nothing else.** What `zae` prints of a descriptor and of an
  answer holds no control character and no bidirectional formatting
  character: each is written as a space, so no service sets the terminal's
  colours, its title or its clipboard, or rewrites the plan and the question.
  With `--json` such a character in a string is an escape, `\u001b`.
- **No redirect is followed**, for a command of either version: its call, the
  reads of its plan and its wait, its stream, a file it fetches, and a check.
  An answer of 3xx is the service's refusal, and nothing further is sent.
  Nor is one followed for the discovery document, which says where the
  bearer goes: an instance that answers its discovery with a redirect is
  undetermined, exit `4`, and `zae` names where it pointed.

## Signing in — `zae login`

```sh
zae login --url https://media.example.org
```

The grant is the **OAuth 2.0 Device Authorization Grant**
([RFC 8628](https://www.rfc-editor.org/rfc/rfc8628)) with
[PKCE](https://www.rfc-editor.org/rfc/rfc7636). A CLI is a public client: it
cannot keep a secret, and it cannot receive a browser redirect. The device
grant is the one flow designed for exactly that — the terminal prints a URL
and a user code, and a browser, which need not be on the same machine, does
the signing in. That is what makes it work over ssh, in a container and on a
server with no desktop.

What happens, in order:

1. `zae` fetches `/api/portal/cli/discovery` and takes `auth.issuer` and
   `auth.clientId` from it ([above](#how-discovery-works)). `--issuer` and
   `--client-id` override them, and are required against an instance that
   advertises neither.
2. It reads the issuer's `/.well-known/openid-configuration` for
   `device_authorization_endpoint` and `token_endpoint`. **Endpoints are read,
   never built**: a realm may be served under a path prefix, and its endpoints
   are wherever that document says. An issuer that advertises no device
   endpoint fails with exit `3`, naming what an operator must enable.
3. It posts `client_id`, `scope`, and a **PKCE** `code_challenge` with
   `code_challenge_method=S256` to the device endpoint, prints the
   verification URL and the user code — `verification_uri_complete` when the
   provider offers one, since it already carries the code — and opens a
   browser unless `--no-browser` is given. A missing opener never fails a
   login; the URL is on the screen either way.
4. It polls the token endpoint with `grant_type=urn:ietf:params:oauth:grant-type:device_code`,
   the device code and the PKCE `code_verifier`, at the interval the provider
   set, honouring `slow_down` (add five seconds and keep it),
   `authorization_pending`, `expired_token` and `access_denied`. Ctrl-C stops
   the poll where it stands and stores nothing.
5. It stores the session and prints who you are — and whether your token
   carries the admin role. A login that succeeds *without* the role says so
   there, rather than three commands later.

The PKCE challenge goes out on every device request. An identity provider
whose client requires S256 refuses a request without it; one that does not
require it is unharmed by receiving it.

| command | does |
|---|---|
| `zae login --url …` | signs in and stores the session. `--no-browser`, `--issuer`, `--client-id`, `--scope` (default `openid`) |
| `zae logout --url …` | forgets that instance's session; `--all` removes the file |
| `zae whoami --url …` | subject, username, and whether the token carries the platform's admin role (`--role` names another) — never the token itself |

### What is stored, and where

`~/.config/zae/credentials.json` — `$XDG_CONFIG_HOME/zae/credentials.json`
when that is set — mode `0600` inside a `0700` directory, written through a
temporary file in the same directory so a crash mid-write cannot leave a
half-parsed file where credentials were.

It is keyed by **instance URL**: a session at one instance is worthless at
another and must never travel there. Each entry holds the access token, the
refresh token, the expiry, the issuer and the client id.

Which bearer a command sends, in order:

1. **`ZAE_TOKEN`**, when set — a bearer minted elsewhere (a service account's
   client-credentials token, a CI secret). It wins on purpose: a script that
   sets it is naming the identity it means, and a developer's own login must
   not quietly override it.
2. The **stored session** for that instance, renewed with its refresh token
   when it has expired and written back — so one expiry costs one extra round
   trip, not one per command.

A renewal that is refused is a session that ended: `zae` says *session expired
— run: zae login --url …* and exits `5` rather than sending a token it knows
is dead. A renewal the identity provider gives no answer to refuses nothing:
the session is kept and the command exits `4`, **undetermined**, while a wait
or a follow goes on and renews it at a later read. A token that is real and
still refused gets different words, because it needs a different fix —
signing in again with the same account does nothing about a missing role.

**Tokens are never printed** — not by `login`, not by `whoami`, not in an
error message. It is the one rule that keeps them out of scrollback, CI logs
and pasted bug reports.

### What an operator must configure

With bundled identity, nothing: the realm import makes the CLI's client, `zae`,
in a new realm, and the operator's realm Job keeps its redirect URIs
([sign-in redirects](../operator.md#sign-in-redirects)). A realm made before
the import carried it lacks it — the `RealmConfigured` condition then names
`zae` as not in the realm — and with external identity the client is yours to
make at your provider. Either way it is one public client on the instance's
realm, which every CLI user on that instance shares:

```json
{
  "clientId": "zae",
  "name": "zae CLI",
  "description": "The zaentrum CLI — device grant, public client",
  "protocol": "openid-connect",
  "enabled": true,
  "publicClient": true,
  "standardFlowEnabled": true,
  "implicitFlowEnabled": false,
  "directAccessGrantsEnabled": false,
  "serviceAccountsEnabled": false,
  "fullScopeAllowed": true,
  "attributes": {
    "oauth2.device.authorization.grant.enabled": "true",
    "pkce.code.challenge.method": "S256"
  },
  "redirectUris": [
    "http://localhost/*",
    "http://127.0.0.1/*"
  ],
  "webOrigins": []
}
```

Why each line is there:

- **`publicClient: true`** — a CLI on someone's laptop cannot hold a secret.
  A confidential client would put one in every user's shell history.
- **`oauth2.device.authorization.grant.enabled`** — the flow itself. Without
  it the realm advertises no `device_authorization_endpoint`, and `zae login`
  exits `3` saying so.
- **`pkce.code.challenge.method: "S256"`** — proof of possession for a client
  with no secret. `zae` always sends the challenge, so requiring it costs
  nothing and closes the gap for anything else using this client.
- **`fullScopeAllowed: true`** — the point of the whole exercise: the access
  token must carry the user's **realm roles** in `realm_access.roles`, or the
  platform admin role never reaches portal-api and every admin command answers
  `403`. (The `roles` client scope, assigned by default, is what puts them
  there; full scope is what stops them being filtered out.)
- **`standardFlowEnabled` with loopback `redirectUris`** — not used today:
  `zae` speaks only the device grant. They are here so a browser-redirect
  fallback can be added later without an operator touching the realm again.
  Loopback addresses only, never a public origin.
- **`serviceAccountsEnabled: false`** — this client is how *people* sign in.
  An addon that needs to act on its own behalf gets a confidential client
  instead; see [addon identity](./identity.md).

Then, per person: the platform admin role — `zaentrum-admin` by default,
`PORTAL_ADMIN_ROLE` on portal-api — assigned to the users who administer the
instance. `zae whoami --url …` shows whether it reached the token.

To use another client id, set `PORTAL_CLI_CLIENT_ID` on portal-api (it is what
the discovery document advertises) or pass `--client-id` per command.

## Exit codes — the scripting contract

A dynamic surface creates a failure mode static CLIs never had: a command can
vanish between two runs of the same script because the **instance** changed.
`zae` therefore distinguishes, by exit code, "the invocation is malformed",
"this instance definitively does not offer that", and "zae could not find
out" — the last two demand opposite reactions from a script. These are
stable and part of this contract:

| exit | meaning |
|---|---|
| `0` | ran |
| `1` | ran; the service refused, with its sentence — or the question was answered no. Also a command `zae` does not run: of an addon that names a `base`, with a `default` for a `file` or `secret` input, with a path that breaks the rule of a path, of one of two services under one proxy key, with a `secret` input an address would carry, with a read or a `follow` that could change something, with a value to type that is not there, or with a question that can't be held to ([whose descriptor it is](#whose-descriptor-it-is)). And a command its plan ends, or whose question goes by a plan that can't be read ([a question that goes by its plan](#a-question-that-goes-by-its-plan)). And an answer, an event or a list past the bound `zae` reads, or a stream that keeps ending at once ([running a declared command](#running-a-declared-command)) |
| `2` | usage — malformed invocation, missing `--url`, a placeholder not supplied, a command that asks with no terminal and no `--yes` |
| `3` | **not offered** — discovery answered and the instance declares no such service or command, or declares the service twice |
| `4` | **undetermined** — discovery unreachable, or the instance predates it; a platform service the instance names as not answered (`"answered": false`), for its commands and for `zae require`; a call that got no answer in time; a `--wait` whose time is up; a renewal of the sign-in the identity provider gave no answer to. Do **not** conclude the command is gone |
| `5` | declared, but the instance refused the caller (401/403), or `zae` has no sign-in it can use: the renewal was refused, or none is stored where the command needs one |
| `6` | the instance speaks a newer capability schema than the binary, or declares this command in one |

`zae require <service>[.<command>] --url …` answers with `0`/`3`/`4`/`6` and
prints nothing on stdout, so scripts assert prerequisites before doing work;
a command of more than one word is named with dots, `portal.people.add`.
A `404` during execution triggers one re-discovery and is reclassified as `3`
if the command is now absent.

Authentication is [`zae login`](#signing-in--zae-login). A bearer in
`ZAE_TOKEN` (for example an addon service account's client-credentials token)
is still sent as-is, and still wins over a stored session.

## Installing addons: `zae addon`

Installing is how an addon reaches an instance, so no addon can declare the
command that does it: `zae addon` is part of the static core. It drives
portal-api's [chart API](./charts.md#4-installing-from-settings) with the
caller's admin bearer — from [`zae login`](#signing-in--zae-login) or
`ZAE_TOKEN` — waits for the plan the operator made for its own write, and
prints that plan before anything is installed ([addon charts](./charts.md)).

```sh
zae login --url https://media.example.org
zae addon add oci://ghcr.io/example/charts/example --version 1.2.0 \
  --url https://media.example.org --set worker.replicas=2 --set-secret database.url
```

| Command | Does |
|---|---|
| `zae addon add <chart> --url …` | Creates the addon suspended, waits for the plan of that write and prints it — chart, workloads with images and ports, objects, violations, values errors, and the inputs: secret ones only as *set* or *missing*, generated ones as *generated* — asks, installs |
| `zae addon add http://<service> --url …` | Adds an addon deployed some other way, by its address: checks first, prints the plan with what it adds to the apps, asks, installs ([below](#two-ways-to-add-a-chart-or-an-address)) |
| `zae addon list --url …` | Every installed addon, from a chart or from an address: source, the version asked for next to the one running, phase, ready components |
| `zae addon status <name> --url …` | Phase, the chart asked for and the one running, registration, components and the current plan |
| `zae addon upgrade <name> --url …` | Changes the chart (`--version`, `--chart`, `--digest`), values (`--set` over the current values, `--values` in their place) or secret inputs (the secret flags below, `--clear-secret`). It always plans first, prints the changes, asks, installs |
| `zae addon refresh <name> --url …` | Reads an address addon's manifest again after it was redeployed; approves nothing ([below](#reading-it-again-zae-addon-refresh)) |
| `zae addon remove <name> --url …` | Deletes the addon and everything its chart applied; `--keep-values` keeps its values Secrets and its generated values for a later install |

| Flag | Meaning |
|---|---|
| `<chart>` | `oci://registry/path/chart` with `--version` or a `:tag`, or an `https://` link to a chart archive. A digest belongs in `--digest`, not in the reference |
| `--name` | The addon's name (`add`) — it must be the manifest's `service`. By default the reference's last segment without tag, extension or `-<version>`, lower-cased, exactly as the portal derives it |
| `--version`, `--digest` | The chart's tag; the `sha256:` the chart archive must match |
| `--values FILE`, `--values -` | One JSON object of values, from a file or from stdin |
| `--set path=value` | One value at a dotted path. JSON when it parses as JSON — `2`, `true`, `["a"]` — and the text as a string otherwise; quoting forces a string: `--set 'image.tag="1.10"'` |
| `--set-secret path` | A secret input, asked for on the terminal without echo |
| `--set-secret-file path=FILE` | A secret input read from a file, one trailing newline trimmed |
| `--secret-values FILE`, `--secret-values -` | Secret inputs as one JSON object of dotted path to string |
| `--set-secret path=value` | A secret input given on the command line — visible to other local users in the process list, and kept in shell history |
| `--secret-ref path=name[/key]` | A secret input read from a values Secret the addon kept (`add`); the key defaults to the path |
| `--clear-secret path` | Remove a secret input (`upgrade`) |
| `--yes` | Do it without asking |
| `--wait`, `--timeout` | Follow the install until the addon is Ready and registered; each wait — for the plan, for Ready — lasts at most `--timeout`, default `5m` |
| `--json` | Print the portal's answer as JSON (`list`, `status`) |

Secret inputs are stored in a values Secret and never shown again. They are
added to the ones already set; a path longer than 250 characters, or an empty
value, is refused.

### Scripting it

What makes it safe to script:

- **A blocked plan is never installed.** Violations or values errors exit `1`,
  with `--yes` too, and the plan names the required inputs still missing.
- **The plan is the one for zae's write.** Every write answers with a
  generation; zae waits until the operator has planned exactly that one, and
  stops with `1` when someone else changes the addon meanwhile.
- **zae asks only a person.** `add`, `upgrade` and `remove` ask on stdin, and so
  does `--set-secret path`. Without a terminal there they need `--yes` (and a
  secret from a file). Stdin cannot carry a document and an answer, or two
  documents. Each of these exits `2` before anything is written.
- **An upgrade puts back what it does not install.** Refused, declined, no plan
  in time, Ctrl-C or SIGTERM: zae re-reads the addon and restores the chart
  reference, version, digest, values and suspension it read before writing —
  unless someone else changed the addon since. Secret inputs cannot be put
  back, since zae never reads them; it names the ones that stay as written.
- **Values are JSON.** `zae` uses only the standard library and does not parse
  YAML: a partial parser would disagree with Helm about what `yes`, `on` or
  `0755` mean. JSON is valid YAML, so the same file works with Helm; convert a
  YAML file first, for example with `yq -o=json values.yaml`.
- **Exit codes** are the contract above: `0` done; `1` refused, failed,
  declined, changed by someone else, or not Ready and registered within
  `--timeout`; `2` usage; `3` no such addon, or an instance that cannot install
  addons from charts — a portal-api without the API, a cluster without the
  `ZaentrumAddon` resource; `4` the instance could not be reached; `5` the
  bearer is missing or lacks the admin role; `130` or `143` interrupted.

Each form adds its own causes to that bullet:

| Command | Exit | Cause |
|---|---|---|
| `add <address>` | `0` | Installed, or checked with `--dry-run` (on a portal-api that supports the check) |
| | `1` | Declined; `--dry-run` against a portal-api that predates the check (it installs instead, and zae reports that); an address move without `--replace-address`; the manifest changed since the check; refused or failed |
| | `2` | A chart flag with an address, `--json` without `--dry-run`, no terminal and no `--yes`; a malformed address (credentials, a query or fragment, a scheme other than `http`/`https`) |
| | `3` | `--space` names a space the launchpad does not have |
| | `4` / `5` | Instance not reached or the answer undetermined / not an admin |
| `add <chart>` | `2` | `--approve-contributions` or another address flag, a bad chart reference or name |
| `refresh` | `0` | Refreshed (contributions that wait do not change that) |
| | `1` | The portal records no address for the addon; the address moved; declined or refused |
| | `2` | No terminal and no `--yes`; the addon was installed from a chart |
| | `3` | No such addon, or no such `--space` |
| | `4` / `5` | As for `add` |

### Two ways to add: a chart, or an address

`zae addon add` takes either of two things as its argument, and tells them
apart by its shape: `http://<service>` — or an `https://` address with no path —
is an address; an `oci://` reference or an `https://` link to a chart archive
(`.tgz`, `.tar.gz`) is a chart. The two do not mix flags: a flag that describes
a chart (`--version`, `--set` and the other value and secret flags, `--wait`
…) with an address, or `--dry-run`, `--space`, `--replace-address`, `--json`
and `--approve-contributions` with a chart, is a usage error.

```sh
# a chart: the platform deploys it
zae addon add oci://ghcr.io/example/charts/example --version 1.2.0 \
  --url https://media.example.org

# an address: deployed some other way, the platform reads what it serves
zae addon add http://example --url https://media.example.org
```

An addon added by its address, `zae addon add http://<service>`, is one the
platform neither deploys nor deletes: the portal reads the manifest the
service serves and creates what it declares. The check comes first, and
nothing is written until it is answered:

| Flag | Meaning |
|---|---|
| `--dry-run` | Stop after the check: prints the plan and *checked — nothing was written*, with the command that would make it, and exits `0` — when the portal-api supports the check; an older one installs instead and zae exits `1`. With `--json` it prints the portal's answer to the check as it is |
| `--space S` | The launchpad space its tiles go to; one the launchpad does not have exits `3` before anything is checked |
| `--replace-address` | Lets an addon installed from another address move to this one — see below |
| `--yes` | Install without asking. Alone it approves nothing the addon adds to the apps |
| `--approve-contributions` | With `--yes`: also approve what the addon adds to the apps |

The plan lists, one line each: the *check* (the addon and its version),
*status* (new, already installed so that adding again refreshes it, or
registered at that address before addons were recorded), *address*, *moves*
(only when it is installed from another address), *creates* (tiles, slot
rows, CLI commands, containers), what the addon *adds to the apps*, its
components, and what still needs setting up.

*Adds to the apps* is the list of the contributions of its
[section for the apps](./apps.md), since 19.C2: where each goes, its title,
what the addon is handed for it, and *admins only* beside one only the admins
are answered. A contribution **waits for approval** until an admin approves it,
and the plan marks the ones that would wait when `--yes` is given without
`--approve-contributions`; an interactive add, which approves them on yes,
marks none. Answering yes approves them, as
confirming the install in the portal does, naming the manifest the check
read: an addon that changed since the check is refused, nothing is approved,
and zae exits `1`. `--yes` answers without anyone reading the list, so it
approves only with `--approve-contributions`; without it the addon is
installed, its contributions wait, and zae lists the ones that wait
afterwards ([what an admin approves](./installing.md#what-an-admin-approves);
in settings or with `zae portal contributions approve <addon>`). A chart's plan
holds no manifest, so `--approve-contributions` with a chart is a usage error,
and a chart addon's contributions wait once it is registered.

An addon installed from another address moves only with `--replace-address`:
the portal's proxy then sends every request for it, with its callers' tokens,
to the new address. Without the flag zae says so and exits `1`.

### Reading it again: `zae addon refresh`

```sh
zae addon refresh example --url https://media.example.org --space media --yes
```

`zae addon refresh <name> --url … [--space S] [--yes]` reads the manifest of an
address addon again, after it was redeployed, shows the same plan with
`manifest: changed` (the addon serves another manifest than the installed one,
which `zae addon status` also shows as *refresh available*) or
`manifest: unchanged` (a refresh creates again what it declares), asks, and
writes. It reads from the address the portal recorded: one that moved is not
followed — move it with `zae addon add … --replace-address`. Without `--space`
the tiles go to the launchpad's first space; when the addon has tiles and
brings no space of its own, zae says so beforehand.

A refresh **approves nothing**. What the manifest now adds to the apps that is
new, moved to another place or handed more waits for an admin's approval; what
was approved stays. The plan marks what would wait and the result lists what
does. A chart addon is not refreshed this way: the portal registers it again
by itself, and `zae addon upgrade` changes its chart.

## Driving the platform: `zae platform`

The platform's own version is what every declared command runs on top of, so
no declared command can change it: `zae platform` is part of the static core
too. It drives the portal's **operator console** — the admin API behind
settings → instances — with the caller's admin bearer, and it changes exactly
what the console changes: the operator's own resource, and the replica count
or rollout of one workload.

```sh
zae login --url https://media.example.org
zae platform status --url https://media.example.org
zae platform update --apply --wait --url https://media.example.org
```

```
$ zae platform status --url https://media.example.org
https://media.example.org — the platform
  version      1.4.0 — pinned
  channel      stable
  update mode  manual — an update is applied when someone asks for it
  phase        Ready
  running      1.4.0
  update       1.5.0 available — apply it with: zae platform update --apply --url https://media.example.org
  host         media.example.org

NAME            GROUP          IMAGE                READY  PHASE     REASON
chino-api       platform       1.4.0                2/2    ready     -
katalog-api     platform       sha256:aaaaaaaaaaaa  0/1    degraded  ImagePullBackOff
postgres        platform       16                   1/1    ready     -
example-worker  addon:example  2.0.0                1/1    ready     -
leftover        other          latest               1/1    ready     -

the operator's controller
  version      v0.4.1
  image        ghcr.io/zaentrum/operator:v0.4.1
  installed    OLM — a subscription the cluster manages
  update       v0.5.0 available
  observed     2026-09-22T08:00:00Z
Updated outside the platform: approve the update in its OLM subscription.

$ zae platform update --apply --wait --url https://media.example.org
https://media.example.org — the platform
  version      1.4.0 → 1.5.0
  rolls        3 workloads the operator manages
apply this to https://media.example.org? [y/N] y
waiting for the platform to report 1.5.0, and every workload the operator manages to be ready (timeout 10m)
  Reconciling  1.4.0 · 2/3 ready — the operator has not reconciled this change yet (at 7, waiting for 8); waiting for 1.5.0
  Reconciling  1.5.0 · 2/3 ready — katalog-api 0/1 progressing
  Ready        1.5.0 · 3/3 ready
the platform reports 1.5.0, and every workload the operator manages is ready
```

| Command | Does |
|---|---|
| `zae platform status --url …` | The version the platform is pinned to — or that nothing is pinned and it follows a channel — the channel, the update mode, the phase, the version it reports running, and whether an update is offered; then every workload it can see, grouped: what the operator renders first, addons after them, and whatever neither claims last; then the operator's own controller |
| `zae platform controller --url …` | That last section on its own, for scripts: the version in charge, its image, how it was installed, whether something newer was found — and one line naming what updates it. Never a command that does |
| `zae platform update --url …` | Changes what the platform asks for: `--version V` pins an image tag (`--version latest` follows the channel again), `--channel C` picks the release train, `--mode auto\|manual` decides whether the operator applies in-channel updates by itself, `--apply` pins the update it has already discovered |
| `zae platform restart <workload> --url …` | Rolls one workload |
| `zae platform scale <workload> <replicas> --url …` | Sets one workload's replica count |

| Flag | Meaning |
|---|---|
| `--version`, `--channel`, `--mode` | What the operator's resource should say. Only what is passed is sent; `--version ""` takes the pin off |
| `--apply` | Pin the platform to the update the operator discovered — `status.availableUpdate`. It takes no version of its own |
| `--yes` | Do it without asking |
| `--wait`, `--timeout` | Follow the rollout; each wait lasts at most `--timeout`, default `10m` |
| `--json` | Print the portal's own answer, unchanged (`status`), or its `controller` sub-document, always an object (`controller`) |

The three columns of the workload table that are not obvious: **GROUP** is how
an administrator has to reason about the workload — `platform` (the operator
renders it, so a platform update rolls it), `addon:<key>` (its own repo, its
own lifecycle, its own version) and `other` (running here, claimed by neither,
which is exactly why it is worth seeing); **IMAGE** is the tag, or the head of
the digest when the reference is pinned by digest; **REASON** is the cluster's
own words for why a workload is not healthy, because "degraded" is not
actionable and *cannot pull the image* is.

### How a wait is exact

A restart on the demo reported *ready* eight seconds after it was asked for,
while the pod that was ready was the one from **before** it. Nothing was lying:
`readyReplicas`, `updatedReplicas` and `availableReplicas` describe whatever
pods exist, and during a rollout those include the previous ones — every field
true, the conclusion false. It is the same mechanism that hid a 36-hour outage
behind a green *ready* badge, one layer down.

Two things have to be knowable, and the counters answer neither on their own:
**has my rollout started**, and **is it over**.

| Field | On | Means |
|---|---|---|
| `generation` | each workload, and the operator's resource | how many times the spec has changed |
| `observedGeneration` | the same two | which of those the controller has acted on |
| `restartedAt` | each workload | the rollout-restart stamp, `""` when there is none |
| `replicas` | each workload | `status.replicas`: the **total** pods across every ReplicaSet — not `desiredReplicas`, which is the count asked for |

`POST …/instances/{name}/{scale,restart}` answers `200` with
`{"name", "generation", "restartedAt"}`, and `PATCH /operator` and
`POST /operator/apply-update` answer `200` with `{"version", "generation"}` —
the generation *that write* produced. `zae platform … --wait` then applies the
rule `kubectl rollout status` uses:

```
observedGeneration >= the generation the write returned
updatedReplicas    == desiredReplicas      every pod asked for is from the new revision
replicas           == updatedReplicas      no pod from an older revision is left
availableReplicas  == updatedReplicas      and the new ones are past their probes
```

- **restart** — that, plus `restartedAt` having moved off the stamp from
  before, so it is *this* restart being waited on and not a rollout already
  under way;
- **scale** — that, plus the replica count that was asked for;
- **update** — the operator has reconciled the resource generation the write
  made, reports the new version as `currentVersion`, and every workload it
  manages has settled by the same rule.

The third line is the one that had to be learned. With one replica the default
strategy surges — `maxSurge 1`, `maxUnavailable 0` — so the new pod is created
**before** the old one is retired, and throughout its startup the cluster
reports `updatedReplicas 1`, `readyReplicas 1`, `availableReplicas 1`: every
number the size asked for, every one of them counting the old pod beside a new
one still in `ContainerCreating`. Only the total separates them — `2` during
the surge, `1` when the old pod is gone. And it is `availableReplicas`, not
`readyReplicas`, that closes the gate: ready counts across every revision, so
mid-surge it is describing the old pod too.

Two further contract points, both about telling states apart that used to look
alike. A workload the namespace does not run answers `404`, not `400`: absent
and refused need opposite reactions, and only one of them means *fix the name*
(a protected workload keeps its `400` and its reason). And `apply-update`
accepts an optional `{"version": "…"}` — the update the caller decided on — and
answers `409` when the operator has discovered another one since, naming what
is on the shelf now.

Against a portal-api that reports less than this, `zae` keeps working: the wait
falls back to the readiness gate it had before, and says so in one line naming
what it cannot see — *no rollout generation*, *no total replica count*, or
both. That line matters more than the fallback: a wait that quietly gets weaker
is how the original bug stayed invisible, and an instance reporting the
generation but not the total is exactly the case that still looks exact and is
not.

### The operator's own controller

`zae` shows the controller and never changes it, and those are two different
facts rather than one apology. The controller runs in
`zaentrum-operator-system`, outside the namespace the portal administers and
outside its permissions; it is installed and upgraded outside the product. What
the CLI can do honestly is say **what is in charge**, whether something newer
exists, and which path applies — which is what a reader of a status actually
needs when a reconcile does something the CR does not explain.

The operator reports itself on the CR as `status.controller`, and the portal
passes it through:

| Field | Is |
|---|---|
| `image` | what the controller pod runs, tag or digest |
| `version` | the tag, else the short digest, else `unknown` |
| `source` | `olm`, `manifest`, `appliance` or `unknown` |
| `availableUpdate` | what the channel serves, when it is not what runs; `""` when there is none, or nothing looks. A version (`v0.5.0`) is printed as `v0.5.0 available`; a moving channel tag (`latest`, `stable`, `edge`) as `the "latest" channel now serves a different image`, because the tag has not changed — what it points at has |
| `observedAt` | when the operator last looked |

The `source` is there because each one is a different thing to go and do, and
the last line of the section is exactly that thing:

| `source` | The line zae prints |
|---|---|
| `olm` | *Updated outside the platform: approve the update in its OLM subscription.* |
| `manifest` | *…: apply the pinned install manifest, usually through the deployment repository that holds it.* |
| `appliance` | *…: update the appliance — its own update carries the controller.* |
| `unknown` | *…: update it where it was installed from — an OLM subscription, the install manifest, or the appliance.* |

A source this `zae` has not heard of is printed as it came: not recognising a
word is not the same as the word being untrue. The whole subject —  what each
channel looks like, and why the product stops here — is
[updating the operator](../updating-the-operator.md).

`zae platform controller --url …` is that section alone, for scripts, and
`--json` prints the portal's own `controller` document — always an object, so
`.version` is addressed the same way whether or not there is one:

```sh
zae platform controller --url https://media.example.org --json | jq -r '.availableUpdate // ""'
```

An operator that reports no controller — every operator older than the field —
is told apart from one reporting blanks: the key is absent, the CLI says *not
reported by this operator*, and `zae platform controller` exits `3`, *not
offered by this instance*, which a check can branch on. A `status` is
unaffected and still exits `0`: the platform is what it was asked about.

**There is no command that updates the controller**, and typing the likeliest
one — `zae platform controller update` — is a usage error that answers the
question behind it by naming the three paths. `zae platform` updates the
platform that controller *deploys*, which is the other half of the same job and
the half that happens far more often.

What makes it safe to script:

- **The change is printed before it is made,** and `update`, `restart` and
  `scale` ask on stdin. Without a terminal there they need `--yes` and exit
  `2` before anything is written.
- **`--apply` refuses to race a channel change.** The update on the shelf was
  discovered on the channel the platform follows *now*, so `--apply --channel C`
  is a usage error, and so is `--apply --version V`: pinning what was found and
  pinning what you name are two different instructions. When nothing has been
  discovered, `--apply` says so and writes nothing. The request also carries
  the version zae showed you, so an update that moved in between is refused by
  the platform (`409` → exit `1`) rather than applied.
- **Protected workloads are refused by the platform.** The stateful services it
  keeps out of reach are refused by the API, in the API's own words, and zae
  prints that reason and exits `1`. The rule lives on one side only.
- **`--wait` follows the rollout the write produced,** and exits `1` on timeout
  naming what was still not ready. See
  [how a wait is exact](#how-a-wait-is-exact).
- **Exit codes** are the contract above: `0` done; `1` the platform refused it,
  the change was declined, or it was not ready within `--timeout`; `2` usage;
  `3` this instance has no operator console — portal-api is not running where
  it can manage workloads, or there is no operator resource — no workload has
  that name, or (for `controller`) the operator reports none; `4` the instance
  could not be reached; `5` the bearer is missing or lacks the admin role.

## Rules for a good descriptor

- **Declare only what is routed.** Put the drift-killer in your tests:
  acquire's `capability_test.go` walks its router and fails the build if the
  descriptor names a command the router does not serve, with the declared
  method. Copy that pattern; it is the whole reason this system can be
  trusted.
- The same test holds `setup` honest: `setup.path` is a GET route the router
  serves, every section `target` is a view the console has, and component
  names and workloads are unique with exactly one primary.
- In version 2 the same test holds the reads: a `plan`'s and a `wait`'s path
  is a GET the router serves, a `follow`'s stream a route that sends events,
  and a GraphQL operation one the schema has.
- Declare `confirm` for everything that changes something, and `type` for
  what can't be got back. A script passes `--yes`; a person sees the plan.
- Never ask for a secret in a plain input. A `secret` input stays out of the
  command line, the shell's history and the process list.
- Curate. Ten commands an operator actually reaches for beat eighty generated
  ones.
- Keep the schema boring. If a command needs conditionals or loops to
  describe, the service should expose one endpoint that does the thing.

## Honest status

| | |
|---|---|
| Aggregation endpoint (`/api/portal/cli/discovery`) | ✅ shipped in portal-api |
| A worked descriptor | ✅ [acquire](https://github.com/laedeli/acquire) declares 10 commands, 1 check, 4 topics; the [sample addon](https://github.com/zaentrum/sample-addon) declares 2 commands, 1 check and a full `ui` section |
| `components[]` and `setup` read on install; containers and setup checklist in settings → addons | ✅ shipped in portal-api — see [installing](./installing.md#what-settings--addons-shows) |
| `zae discover` / doctor integration | ✅ shipped in zae v0.1 |
| Executing discovered commands + the exit-code contract + `zae require` | ✅ zae v0.2 |
| Descriptor schema v2: read by portal-api at its own path, the document in both versions, the rules of whose descriptor it is | ✅ shipped in portal-api in `v0.6.6` |
| Running commands of version 2 (inputs, the plan and its question, tables and pages, files, secrets, `--follow`, `--wait`) | 🔶 built in zae; needs a portal-api that answers version 2 |
| A question that goes by its plan (`with`, `typeIf`, `stop`, `done`, `bind`) and a refusal in full | 🔶 built in zae. portal-api declares `bind` for `zae portal people set`, `invite`, `remove`, `clear-code` and `remove-second-factor`, and `done` for `clear-code` and `remove-second-factor`. katalog-manager declares `stop` for `zae catalog libraries set`, `remove`, `add-folder` and `remove-folder` and for `zae catalog move`, and a refusal in full for `libraries add-folder`. No platform service declares `with` or `typeIf` yet |
| A platform service's own commands (`zae portal …`, `zae catalog …`, `zae chino …`) | 🔶 portal-api declares `zae portal`'s people, mail and registry commands, katalog-manager `zae catalog`'s title, rules, processing and activity commands, chino-api `zae chino accounts gone` and `accounts gone delete` (since `v0.7.0`); the others come with the changes that declare them |
| `zae addon add`, `list`, `status`, `upgrade`, `remove` | 🔶 built in zae against the [addon chart](./charts.md) API; needs a portal-api and operator that ship it |
| `zae platform status`, `update`, `restart`, `scale` | 🔶 built in zae against the portal's operator console; needs an operator-managed instance. The controller's own image stays out of scope — that is its [install bundle](../operator.md#install) |
| `auth` in the discovery document (`PORTAL_CLI_CLIENT_ID`) | ✅ shipped in portal-api |
| `zae login`, `logout`, `whoami` (device grant with PKCE, refresh, per-instance sessions) | 🔶 built in zae; needs a portal-api that advertises `auth` and the [operator-created client](#what-an-operator-must-configure) |
| Declared checks run by `zae doctor --sign-in` | 🔶 built in zae: a platform service's at its base, an addon's through the app proxy |
