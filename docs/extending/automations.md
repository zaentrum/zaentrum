# Commands an automation may call

> 🔶 **Not released yet.** No release of the platform signs or takes the pass
> described here or runs an automation; builds of `main` do. An addon can declare
> its commands and check the pass today; what is written here can still change
> before the release.

An automation is a flow of commands the platform runs on its own, on an
admin's approval ([automations](../../spec/portal/operations.md#automations)).
It may call a command of your addon where your
[descriptor of version 2](./cli.md#descriptor-schema-v2) says so. It acts as
itself, never as a person: each call carries a pass portal-api signs for that
one request. What an admin does with automations is in
[the admin's guide](../automations.md).

## What your descriptor says

Six fields of a command, all of them additions to version 2. A `zae` or a
platform that doesn't know them takes no notice.

| Field | Says |
|---|---|
| `commands[].automation` | `true`: an automation may call the command. Without it every pass is refused |
| `commands[].key` | `true`: a second call with the same key is harmless, as [below](#the-key-of-a-call). A command that changes something is open only with it |
| `commands[].letsGo` | `true`: the command lets something go for good, or takes away what keeps it: retiring, removing, lifting a hold |
| `commands[].data` | The kinds of data its answer and its plan hold, a list of `title`, `file`, `log` and `person`; `[]` where they hold none |
| `commands[].secrets` | The paths of its answer that are secret, such as `"token"` or `"items.key"`. They are never written down and never a value of a flow, and a refusal of such a command is kept by its code alone |
| `commands[].test` | `true`: your service refuses a pass that says `test` for whatever changes something, so a [test of a flow](../automations.md#test-it-without-changing-anything) may ask the command's plan, or call it where it reads |

Say `test` `true` only where your service does that refusing by its own
judgement of the call it got, not by what the pass or the descriptor says of it:

```json
{ "name": "things list", "summary": "lists the things",
  "method": "GET", "path": "/api/things", "role": "admin",
  "automation": true, "data": ["title"], "test": true }
```

Without it a test asks nothing of the command, neither its plan nor a read.

```json
{ "name": "things sweep", "summary": "sweeps the things that are done",
  "method": "POST", "path": "/api/things/sweep", "role": "admin",
  "params": [ { "name": "kind", "in": "body", "values": ["plain", "special"] } ],
  "body": { "kind": "{kind}" },
  "confirm": { "plan": { "path": "/api/things/sweepable" } },
  "automation": true, "key": true, "letsGo": true, "data": ["title"] }
```

Whether a command changes something is not declared. A `GET` reads; every other
call of an addon's changes something.

A command says `automation` and stays closed all the same where:

- it changes something and doesn't say `key` `true`;
- its `confirm.plan` or its `wait.read` is no read;
- an input of it is of type `file`, or is `secret`;
- its call sends back a value of its plan's answer that `secrets` names, or its
  `confirm.done` reads one;
- one of `automation`, `key`, `letsGo`, `data` and `secrets` is not what the
  table says.

Such a command is not on the editor's palette; a step that names it has the
problem `automations: not open`, or `not a read`.

An admin approves an automation with what its commands declared. An addon's
command is not called, and the automation waits for approval again, where
since then its method, its path or its body changed, its `data` or its
`letsGo`, or whether it changes something; and of a command that says `letsGo`,
where one of its inputs changed, or its plan with `stop`, `done` and `bind`
([when a command changes](../../spec/portal/operations.md#when-a-command-changes)).

## How the call comes

portal-api calls your addon **at the address it reads your descriptor at**,
never through the portal's app proxy. The method, the path with its query and
the body are filled from your declaration alone, as `zae` fills them; an input
that is not given is left out. A value in the path is escaped as one segment,
`Zürich` as `Z%C3%BCrich`; one that holds `/`, `\`, `%`, `..` or a control
character is not sent. It sends:

| Header | Holds |
|---|---|
| `Authorization` | `Bearer` and the pass, nothing else. Refuse a request with a second one, or with more in it |
| `Idempotency-Key` | the call's key, for a command that changes something |
| `Content-Type` | `application/json`, where there is a body |

A plan is called first, with a pass of its own. No redirect is followed, a call
takes `commands[].timeout` at the most, and 8 MiB of an answer are read.

## The pass

A JSON Web Token signed with ES256 by the same key as
[the pass of a contribution](./apps.md#the-pass), and of another type. The two
are never taken for each other.

| Part | Holds |
|---|---|
| `typ`, in its head | `automation+jwt` |
| `iss` | the platform's public origin, followed by `/api/portal` |
| `aud` | your addon's key |
| `sub` | the automation's full name, as `owner.name` |
| `run`, `step`, `call` | the run, the step's path and the call's number within it |
| `command` | the one command: your addon's key, a space, the command's name |
| `again` | a later run that makes the call once more with the same key; left out otherwise |
| `test` | `true` in a test of a flow; left out otherwise |
| `request` | the SHA-256 of the one request, in hex |
| `iat`, `exp` | when it was made, and 60 seconds later |

It names no `role` and no person.

**Check all of it, and refuse the call where one fails**, `401` or `403`, with
`{"code": "refused"}`:

1. **The signature**, ES256 alone, against the JWK Set at
   `GET /api/portal/pass/keys`, read and kept as for
   [the pass of a contribution](./apps.md#the-pass).
2. **`typ` is `automation+jwt`.**
3. **`aud` is your addon's key**, **`iss`** your platform's address followed by
   `/api/portal`, and **`exp`** has not passed.
4. **`request` is the hash of the request you got**: SHA-256 of the method, the
   path with its query as your service receives it, and the body, with a line
   break between them.

   ```
   SHA-256( method + "\n" + path-and-query + "\n" + body )
   ```

   Hash the bytes you received, before anything parses them.
5. **`command` is the command of the route that was called**, and that command
   says `automation` `true`. Keep the list of your open commands in your tests,
   and a test that a pass is refused at every other route.
6. **For a command that changes something**, `Idempotency-Key` is
   `run/step/call` of the pass, and `test` is not `true`.

Write `sub` and `run` where you write who did something, and `again` beside
them where the pass has it.

**Refuse it everywhere else.** A route that takes a person's sign-in, or the
pass of a contribution, takes no automation's pass: take a contribution's pass
only with `typ` `JWT` and a `role` of `user` or `admin`.

One pass and its request, to test your check against:
[`automation-vector.json`](https://github.com/zaentrum/zaentrum-portal/blob/main/server/internal/pass/testdata/automation-vector.json).

## The key of a call

A call that changes something may come again: after a timeout, or from another
portal-api. For a command that says `key`:

- **Write the key down before the work begins**, and keep it for 7 days.
- A second call with it gets **the first call's answer**, and starts nothing.
- While the first still runs: **`409`** with `{"code": "key-running"}`.
- The key with another request: refuse it, **`key-used`**.
- Where the first broke off without an end, **never start a second one beside
  it**: finish it, or answer **`500`** with `{"code": "key-broken-off"}`.
- **Look the key up before anything else** but the pass. A refusal that comes
  before says nothing of the first call.

## What your answer says

| You answer | It is read as |
|---|---|
| `2xx` with the JSON your command declares; `204` or nothing | done |
| `4xx` other than `408` | **refused: nothing was done.** `code`, or `error`, is your word for why, in lowercase letters, digits, hyphens and underscores |
| `409` `key-running`, `408`, any `5xx`, a redirect, no answer in time, an answer that is no JSON, a GraphQL answer with something under `data` beside its errors | nobody knows. The same request may come again with its key |

So answer `4xx` only where nothing was done. To a call that comes again with its
key after no answer, a `4xx` ends the step as `no answer`: nobody knows what the
first one did. `409` with `{"code": "selection-changed"}` alone has the platform
ask for the plan again and call with a new key, so say it only of a call you
have not begun.
