# Automations

An automation is a flow the platform runs by itself: by a schedule, when a fact
comes, or when you press **run now**. It looks something up, decides, calls
commands, asks the admins and tells them. You draw it in the portal, or write it
as code.

It may do only what a service has opened to automations, and only after an admin
has approved what it does. This guide is for admins. The full rules are in
[the specification](../spec/portal/operations.md#automations); the
[pages for addon authors](./extending/automations.md) say how an addon opens a
command.

**In no release yet.** Builds of `main`
([channel `edge`](./releases.md#the-channels)) have automations.

## What it can and can't do

With the platform's own commands:

| It can | It can't |
|---|---|
| read the catalog: titles, files, failed steps | delete a title, a version or a file, or empty the trash |
| retry failed steps, process or encode titles again | change people, their rights or sign-in |
| move a title to another storage | change settings, mail, backups or updates, or restore |
| hold a title's originals, and release a hold it set itself | release a hold that a person or another automation set |
| pause other automations, and lift the pauses it set | approve itself, or lift an admin's pause |
| tell the admins | |

- **Originals.** No command lets an automation delete an original. After it
  releases its own hold, the catalog's settings apply to that title again.
- **An addon's commands** are what the addon opens. Before you approve, the
  question shows for each action its service and whether it **lets go** of
  something.
- **The approval** holds for what you were shown: the starts, the steps, the
  commands, the parameters' defaults, the words shown to admins. Changing any of
  them takes another approval. Moving cards or editing remarks does not change
  them. It also holds for what each command said about itself then: where an
  update changes that, the command is not called, and the automation **waits for
  approval**.
- It acts as itself, never as you.

## Switch automations on

| Where | What it does |
|---|---|
| `spec.automations.enabled` in the platform's resource | switches the runner on or off. A new install has `true`; an updated platform has nothing, which is off |
| `spec.timeZone` in the resource | the zone that schedules and times of day are read in; `UTC` without it |
| the switch **automations** on the page | writes `spec.automations.enabled`. If your own repository applies the resource, set it there too |

The [resource reference](./operator.md) has the fields.

To switch automations on from the portal, open Settings → **automations** and
press **switch on**. The portal's server restarts, so give the page a moment.
Switching off ends every run that goes on, as **stopped**. On a platform without
the operator the switch is greyed: set `automations.enabled` in the chart's
values.

The list shows the **time zone** below it.

## Your first automation

“nightly retry”: every night at 03:00, look for failed steps. If there are none,
end. Else retry them all and tell the admins. It takes a screen at least 768
pixels wide.

A value such as `{failed-steps.failedTotal}` names a step by its **id**, so give
the steps the ids below. A field takes a new id or name once you leave it, or
press Enter.

| Step | Press | Then you see |
|---|---|---|
| 1 | Settings → **automations** → **new**. **title** `nightly retry`, then **new** | the editor, empty. The name is `own.nightly-retry` |
| 2 | on the left under **start**: **schedule**. **id** `nightly`, **at** `03:00` | the card, and the written form `0 3 * * *` |
| 3 | **by hand**. **id** `by-hand` | a second start |
| 4 | under **catalog**: **failed**. **id** `failed-steps` | an action, connected to **by hand** |
| 5 | drag from the exit of **nightly** onto **failed-steps** | both starts lead there |
| 6 | under **flow**: **choice**. **id** `some`. At **value** press **{ }** and choose **failed-steps**, **failedTotal** | the choice, connected to the action |
| 7 | under **cases**: **new**. **name** `some`, **value** **at least**, **at least** `1` | the exits **some** and **otherwise** |
| 8 | **retry all**. **id** `again` | an action on the exit **some** |
| 9 | **notice**. **id** `told`, **title** `tried again` | a notice after it |
| 10 | under **shows**: **new**, name `failed steps`, value `{failed-steps.failedTotal}`. Again: `tried again`, `{again.retried}` | two lines. **retried** is not in the **{ }** list before the flow has run: type it |
| 11 | drag from **otherwise** onto empty space, press **end**. **outcome** **done**. Then **tidy** | **saved** with a time beside the title |

![The editor with the nightly retry drawn. On the left the list of starts and steps, in the middle the two starts, the failed steps, the choice, the retry and the notice, on the right the form of the choice with its value and its one case.](./img/automations-step-form.png)

The draft saves itself. Problems and faults are listed by the editor, and
**publish** stays off until they are gone. The pictures on this page are from a
test run, where the hour was changed to 05:00.

## The same as code

**code** shows the flow as text, and **both** shows it beside the drawing where
the window is wide. Both are the same draft: a change in one is there in the
other. **list** is a third view of it. Use the code to copy a flow, to compare it
or to change many things at once. You can paste this over an empty draft in
place of the steps above:

```yaml
flow: 1
title: nightly retry

starts:
  - id: nightly
    kind: schedule
    cron: 0 3 * * *
    next: failed-steps
  - id: by-hand
    kind: hand
    next: failed-steps

steps:
  - id: failed-steps
    kind: action
    command: catalog failed
    next: some

  - id: some
    kind: choose
    value: "{failed-steps.failedTotal}"
    cases:
      - name: some
        least: 1
        next: again
    otherwise: none

  - id: again
    kind: action
    command: catalog retry all
    next: told

  - id: told
    kind: tell
    title: tried again
    show:
      "failed steps": "{failed-steps.failedTotal}"
      "tried again": "{again.retried}"

  - id: none
    kind: end
    outcome: done
```

![The view both: the flow as code on the left, the same flow as a drawing on the right.](./img/automations-code.png)

## Publish

Press **publish**. The question lists what you approve:

- the name and the version, and a **note** you may write;
- whether it **fills the library**;
- its **starts**, with the written form of a schedule;
- its **parameters** with their values, if it has any;
- its **actions**, each with its service, whether it **changes** something and
  whether it **lets go**;
- after the first time, the **changes** against the approved version.

Press **publish** in the question. The draft is now version 1, approved, and the
automation is **on**. Every later **publish** is a new version and a new
approval.

A schedule starts the version from the next minute on. A time missed while the
platform was down is not made up. While a run a schedule started goes on, the
schedule starts no other.

## Test it without changing anything

**test** goes through a flow and changes nothing. It is beside **publish** in the
editor, on a screen at least 768 pixels wide, and on an automation's page, where
it tests the version shown. It needs no approval.

| In a test | What happens |
|---|---|
| a command that reads | is called |
| a command that changes something | its plan is asked, where there is one; the call is shown, not sent |
| a command of a service that isn't known to refuse a test's pass | nothing is asked |
| a notice, a question, another automation | nothing is told, asked or started |
| a wait for a time | passes at once |

The catalog's and the portal's commands are asked, and an addon's where its
command says so.

- **Before the press** the form asks for the **start**, where there is more than
  one, and the **input**: **typed**, or that of a **past run**. With nothing to
  choose or fill in, one press tests.
- **A step that wasn't called** takes the answer you typed, else that of the past
  run. Without either its path ends there, as **not called**.
- **To give an answer**, open the step on the test's page, type the **answer**, or
  choose the **exit**, and press **test** again. Answers are kept while the page
  is open.
- **The page of the test** is drawn as a run's, marked **test**. It is kept for a
  day and counts as no run.
- One test of yours goes on at a time, three in all, each 10 minutes at most.

## Run it and read the run

On the automation's page press **run now**. The page of the run opens.

![A finished run drawn on its flow. The steps it went over carry a tick and their time, the step it did not reach is dimmed, and the first action's answer is shown below.](./img/automations-run.png)

- **drawing** shows the flow the run ran. A step it did carries a tick and its
  time; a step it did not reach is dimmed. Press a step to see its command, what
  it was given and what it answered.
- **steps** lists the same in order of time. On a phone this is the only view.
- **A step that failed** is selected when the page opens, with the **reason**.
  **details** has the service's own words.
- **stop** ends a run that goes on. What a service has already begun goes on.
- With nothing failed, the run goes to **end** and sends no notice.

The notice is in the portal's bell, under **Notices**, for every admin. Press it
to come to the run. It is not mailed, and not shown in the apps.

A run that failed raises the alert **An automation stopped**: in the bell, on the
alerts page and, where [mail is set up](./mail-and-alerts.md), by mail.

Runs are kept for 90 days, or `spec.automations.runsKeptDays` (7 to 365).

## Start by a fact, wait for one, ask

A [fact](./extending/events.md#facts) says what happened, such as that a step
ended or that a title was matched. In the editor each declared fact is a
**start** and a **wait** in the group of its service, and **question** is under
**flow**.

- **where** holds the start or the wait to the fact's fields, a line each.
- **One fact starts one run** at most. It starts none where it is older than the
  approval or than 7 days, came during a pause, comes from a run of the same
  automation, or is about a title that a run of it still goes on about.
- **20 runs in 24 hours** about one title, 100 about facts that name none. The
  next is one failed run, **over its limit**.
- **A wait** takes a fact that happened since the action before it, so one that
  came while that action ran counts too. After its **limit**, else 30 days, it
  is late.
- **A question** shows names and values, as a notice does, with **no** and
  **yes** on the run's page. It stands first in the bell until it is answered.
  The first admin's answer counts, and no automation answers one.
- A fact whose topic isn't there is said as **away**.

## One automation inside another

A step can run another automation and wait for its end. Under **automations** on
the left are those you can run: each approved one with a start **an
automation**, but not the one you edit, nor one that leads back to it.

- The step's form has a field for each input the other one takes.
- The inner run is a run of its own, with its own page. The step shows **run**,
  which leads there, and how it stands.
- It needs its own approval. Where it isn't approved, the step fails.
- Stopping the outer run stops every run inside it.
- Five at most stand inside each other, and none in a circle. **publish** stays
  off for both.

## Start by a failure

The start **a failed run** begins a run when another automation's run failed.
Choose them under **automations**, or none for any. Later steps can read the
failed run's id, automation, reason, step and end.

- One failed run starts one run. A run that a failure started starts none when it
  fails itself.
- At most 100 in 24 hours.
- A failure from a time the automation was paused, or from before its approval,
  starts nothing.

## Run a failed run again

On the page of a failed run press **run again**, within 7 days of its end. It is
a new run that keeps the answers of the steps before and does the rest anew.

| You choose | It means |
|---|---|
| **step** | where it goes on: the step that failed, or one before it |
| **version** | the old run's version, or the current one |

- Read the list before you press. It shows each call that is made again, with
  **done** or **unknown**, and the values that are missing.
- Where a result is **unknown**, look whether it was done, then tick **call
  again**. A call without an answer is sent with the same key for 6 days, so that
  a service does it once. After that it is a new call.
- Of **for each** and **side by side**, only the items and branches that didn't end
  well are done again.
- Where **run again** is off, the reason stands under it.

## Every day after

**…** is the menu beside the buttons on the automation's page.

| You want to | Press | A run that goes on |
|---|---|---|
| stop it for a while | **pause** | waits before its next step or call. No new run starts |
| let it go on | **resume** | goes on |
| take the approval back | **…** → **withdraw approval** | ends as **stopped**. The automation **waits for approval** |
| change it | **edit**, then **publish** | ends with the version it began with |
| change a parameter | **change** under **parameters** | keeps the values it began with |
| have an older version back | under **versions**: **take as draft**, then **publish** | ends with the version it began with |
| see what changed | **compare** under **versions** | is not touched |
| have a second one like it | **…** → **copy** | is not touched |
| save it as a file | **…** → **export** | is not touched |
| bring a file in | on the list **…** → **import**, for a new one; on your own automation's page, into its draft | is not touched |
| remove your own | **…** → **remove**, and type its name | ends as **stopped** |
| end one run | **stop** on the run's page | ends as **stopped** |

Only your own automations (`own.…`) can be edited or removed. One that came with
an addon can be copied, and the copy changed. A copy's first version starts
paused, and **resume** then asks whether to pause the original.

## When something is wrong

| You see | It means | Do |
|---|---|---|
| **automations off** | the runner is off | switch it on |
| **draft** | never published | **publish** |
| **paused**, with **paused by** | an admin, a restore or another automation paused it | **resume**, once you know why |
| **waits for approval** | never approved, withdrawn, a new version from an addon, or a command says something else than it did | read the question, then **approve** |
| **left out** | a flow from an addon or the platform was not taken | **details** says why; update the addon |
| run **waiting** for **a place** | 10 runs go on at once | nothing |
| **refused** | a service said no | read **details** |
| **no answer** | a service was away or too slow. It may or may not have done it | look before you run it again |
| **value missing** | a value a step needs was not there, or was empty | check the ids inside `{…}` |
| **command changed** | a command says something else than when you approved it | **approve** again after reading |
| **selection changed** | the titles changed between the plan and the call | run it again |
| **not declared** | a value or an answer is not what the command declares | correct the step, **publish** |
| **over its limit** | too many steps or starts, or a number out of range | correct the flow |
| **answer too large** | an answer is past what is kept | ask for less, such as a smaller `limit` |
| **runner stopped** | nobody could take the run up again | look at the portal's server |
| **not available yet**, in the editor | a kind of step or start that does not run yet | take it out |

**After a restore** by the platform, every automation is paused and every run
that was under way is **stopped**, so that nothing is done twice. An approval you
withdrew after the backup was made is back. On the [backups](./backups.md) page,
under **the last restore**, press **resume automations**: the question lists
each with who approved it and when. Withdraw what should not run first.

Where you put the databases' files back yourself, switch automations off first:
[backups and restoring](./backups.md#files-put-back-as-they-were).

**When the runner stands still**, the portal's server notices: it reads the run
log every minute, and a run that should go on and that nothing has written for 3
minutes raises **An automation stopped**. The runner is a part of that server.
While the server or its database is down, nothing runs and no alert is raised.

## Not there yet

- A page here on writing a script step. The step itself runs:
  [the specification](../spec/portal/operations.md#a-script-step).
- Asking a model.
- A test from a terminal.
