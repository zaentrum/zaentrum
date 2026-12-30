# ADR-0031: An automation is an object of the platform, drawn by an admin and seen as code, both views of one definition; its flow is made of steps, named exits and frames for loops and parallel paths; the code is a strict part of YAML that the platform reads and writes itself; an open-source graph library, wrapped in the design system, draws it

**Status:** Accepted · 2026-12-28, by the owner, for the direction: a full workflow engine in the platform, whose flows an admin draws by drag and drop and sees and edits as code, not files somebody edits. The points below carry it out · amends [ADR-0027](./0027-automations-between-the-steps.md): point 7 (an automation was a manifest and files), and “a visual editor” under Not decided here · leaves every other point of ADR-0027 as it is, point 6 (what is never handed over) first of all · It is built in part, in no release yet.

## Context

ADR-0027 decided that what happens between the platform's steps is an automation on the installation, run by the platform's own runner. It made an automation a manifest and files: `flow.json`, a list of steps, and one file for each script. An admin could copy one and change its files as text. That is a format for whoever writes software, and it left three things open:

- **Nobody can start from nothing.** The one way to an automation of one's own was a copy of a shipped one, changed by hand, with a checksum for each file.
- **The same thing was said twice.** The manifest listed the commands, the decision points and the questions to a model that the flow's steps name anyway, and a check compared the two.
- **The flow was a list with jumps.** It had no path beside another, no loop over titles, no flow inside a flow, no person's yes, no second try, and no word on running it again from where it failed.

The hardest demand is that a drawing and a text are two views of one thing. Where each is kept for itself they drift apart; where one is made from the other, what the other alone holds is lost: a drawing has no comments, a text has no positions. A trial outside the repositories settled it before this record was written. One flow with a loop, a parallel part, a frame inside the flow, a retry, an error exit, eight remarks and a position for each step went from code to drawing and back, in Go and in TypeScript, and so did 4,000 random ones; 6,000 spoilt texts were read by both. What it showed is in the points it decided.

## Decision

```mermaid
flowchart LR
    subgraph portal ["The portal"]
        D[Drawing] <--> M((Definition))
        L[List] <--> M
        C[Code] <--> M
    end
    M -- "saved with the revision it began from" --> DR[(Draft)]
    DR -- "publish: what it may do, approved" --> V[(Versions)]
    REL["The platform's release,<br/>an addon"] -- "loaded as its owner's version" --> V
    V --> R[Runner]
    R --> LOG[(Run log)]
    LOG -- "drawn on the flow" --> D
```

1. **There is one definition, kept in the portal's database.**
   - It holds the automation's title, its parameters, what starts it, its steps with their settings and their exits, the remarks, and where each step stands on the drawing. The drawing, the list and the code show it and change it. None of them is kept beside it.
   - **An automation has one draft and numbered versions.** The draft is what the editor changes. Publishing makes it a version, with who and when; a version never changes. The runner runs versions alone. An older version is brought back by publishing it again.
   - **What it may do is read from the steps, never typed.** The commands, the decision points, the facts and the kinds of data sent to a model are what its steps name. A script names the commands it calls in its step, as a script can't be read for them. The manifest with its checksums goes.
   - **What ships arrives as code and is loaded as a version of its owner.** The platform's own come in portal-api's image, an addon's are named in its descriptor with a checksum. portal-api reads each at its start and at each refresh; one that differs from the last it loaded becomes the next version. Nobody edits it on the installation: an admin copies it, and the copy is the installation's own.

   *Not chosen:* **files, in a volume or in version control**: a second store to back up and to guard, nothing to hold two admins apart, and the owner ruled it out. **The code as what is kept, and the drawing made from it**: a flow with a fault in its text would then have no drawing at all, and a question such as “which flows call this command” would be a search in texts.

2. **An approval holds for the meaning, by its hash.** The hash is taken over the definition written as canonical JSON (keys sorted, no spaces) without a closed list of paths that change nothing a run does and nothing an admin is asked: the places, the remarks, the automation's title, and the titles of starts and of steps. So a step moved on the drawing asks for no new approval, and a step changed does. The words of a question or a notice to an admin and the labels of parameters stay in, as an admin answers by them; and beside every title stands the automation's full name, which nobody else can take.
   - **What a command declared is held too.** The approval keeps, for each command, whose it is, whether it changes something, whether it lets something go and the kinds of data it answers, and for an addon's also its method, path and document. Where one differs at a call, nothing is signed, the run fails and the automation waits for approval, one made on the installation too. The platform's own paths may change with a release, which answers for them.
   - **Publishing approves**, by the admin who publishes, in one question that shows what the automation may do, each start with its time, and a line with the old and the new value for every path the hash covers that differs, a script line by line. So nothing moves the hash unseen.
   - **A copy starts paused.** The first time an admin resumes it, the question offers to pause the original in the same step, so that one of the two is always on. It is left out only where an admin paused the original already.
   - **A loaded version waits** as ADR-0027 has it: an addon's until an admin approves it, unless its meaning is the approved one; the platform's own goes on after an update unless it asks for more.
   - The pass for each call, the closed list of commands no automation reaches, and a person's data approved apart stay as they are.

   *Not chosen:* **approving each run**, which nobody would read, and **approving the text**, which would ask again for a moved step.

3. **A flow is steps with named exits, and a frame is a step that holds steps.**
   - A step that does something has `next`, and `failed` where it can fail; whatever has a time limit has `late`; a choice has one for each case and `otherwise`, and a question to a person has `yes`, `no` and `late`, both without a `next`. An exit leads to one step of the same level, an earlier one too. One that leads nowhere ends the path, as failed where it is `failed` or `late`.
   - **A loop over a list and parallel paths are frames**: `each` holds the steps done for every item, `parallel` holds branches. A frame ends when what is in it has ended, which is the joining; where an item or a branch failed, it leaves by `failed`, whether it stopped there or did the rest first. No connection crosses a frame's edge. So on each level a run is in exactly one place, and going back to an earlier step is safe.

   *Not chosen:* **a step that splits and one that joins, with free connections between them.** One can then draw a join that waits for a path that never comes, or a way back out of one branch into the other, and no check finds every such drawing. A frame can't be drawn wrong. The price is that a few odd shapes have to be drawn as two frames.

4. **The code is a strict part of YAML, and the platform reads and writes it itself.**
   - It is canonical: one definition has one text, with the order of the fields fixed, so that two versions compare line by line. Every YAML reader reads what the platform writes. The platform reads less than YAML: no anchors, no tags, no second document, no value and no name a reader could take for something else unless it stands in quotes, such as `yes`, a time or a date. What it refuses it refuses with the line.
   - **Positions stand at the end**, under `layout`, one line for each step. The editor folds them, and a comparison leaves them out. A position whose step is gone is dropped; a step without one is placed by the editor.
   - **Remarks are part of the definition.** One above an entry, or at the end of its line, belongs to that entry; it moves, is renamed and goes with it, and shows on the step's card and in its form. Blank lines are not kept, the writer sets its own. A remark on one value of a list goes above the list.
   - **A script stands in its step**, as a text of several lines. There is one text for one automation.
   - **The reader and the writer are the platform's own code**, about 800 lines in Go for portal-api and 400 in TypeScript for the browser, and what checks a flow about 700 and 230 more, held together by one set of texts in zaentrum/schemas that both have to read, write and refuse alike. The definition has a JSON Schema there, as the facts have.

   Why its own, where good YAML readers exist under free licences (for Go `go.yaml.in/yaml/v3`, Apache-2.0 and MIT; for TypeScript `yaml`, ISC): in the trial both read our texts as the same data, 4,000 of 4,000, but they don't agree on whose a remark is. The first step's remark hung on the step in the one and on the list of steps in the other, where it stayed behind when the step was taken away. Neither writes a text back as it was. With the platform's own reader and writer the trial's texts were the same byte for byte in both languages, 4,000 of 4,000, and the spoilt ones gave the same answer or the same error at the same line, 6,000 of 6,000, and the checks found the same problems in the same order in all of them. The two libraries stay as the tests' judge that what we write is YAML.

   *Not chosen:* **JSON**: it has no remarks, a script becomes one line full of `\n`, and its brackets and commas make every comparison noisy. **A form like Starlark**, a program that builds the flow: it reads well, but a program can compute its steps, and what was computed can't be written back as it stood. A strict part of it without computing would be YAML with more brackets. **YAML whole, by a library**, for the reasons above.

5. **Neither view destroys the other.**
   - **A fault in the code** (it can't be read) leaves the drawing at the last definition that could be, greyed and not to be changed, with the line and a way to it. The draft keeps the text as typed. It can't be tested or published.
   - **A drawing can't have a fault, only be unfinished**: an input missing, a command no service offers. The code shows it as it is, with a mark at the line. An unfinished draft can be kept and tested up to there, and not published.
   - **Two admins at once**: a save names the revision it began from, and one that comes second is refused and says by whom and when. Its admin takes the newer one, or saves theirs over it, after seeing the difference. Nothing is merged by itself.

   *Not chosen:* **a lock**, which a closed laptop holds for the night, and **editing together live**, which needs a merge of two halves of a flow that no person checked, for a page two people rarely share.

6. **The engine is a complete one.** What it can do, and in which order it comes:

   | It can | Comes |
   |---|---|
   | call a declared command, its plan first; choose by a value; go back to an earlier step; wait for a time; tell the admins; end as done or failed | first |
   | start by hand and by a schedule; try a step again with growing pauses; an error exit on each step that can fail, and a time limit on each that waits for somebody else; a limit on how many runs go on at once | first |
   | go on after a restart, pause, stop, and show each run in its log and on the drawing | first |
   | do the steps of a frame for each item of a list, so many at once; do several paths side by side and go on when all have ended | second |
   | start by a fact; wait for a fact; wait for a person's yes | second |
   | run a script; run another flow and wait for it; be started when another automation's run failed | second |
   | be tested with a past or a typed input, with nothing changed; run again from a failed step with what the steps before gave | second |
   | answer a decision point; start at each measuring of the volumes | third, with the points |
   | ask a model | fourth, with the adapters |

   Left out, and why: **compensation**, steps that undo what earlier ones did: a command that can be undone has a command for it, which the `failed` exit calls. **A call to any address**: an addon's command does that, on the addon's approval. **Going on after the first of several parallel paths**: later, if a flow needs it. **Priorities between automations** and **a store of values between runs**: what has to last is kept by a service, through a declared command.

   **A run's state is its log.** What each step was given and answered is written before the next begins, and a run that is taken up again is walked anew from its start with the answers the log holds. The same way serves a restart, a pause, a run from a failed step and the drawing of a run. There is no second record of where a run stands.

   - **A call is written before it is sent**, with its key, made of the run, the step's path with its item and visit, and a number. Where no answer comes, the same request goes again with the same key, for 6 days at most, and the service does it once. A later run that repeats it uses that key too, and its pass names the older run as the key does. Where the answer says failed, a further try is a new call, with a new plan.
   - **A command's own time limit is for one call, a step's for the whole step**, its tries and pauses included. An input that is missing, empty or not declared stops the step before the call, as a filter left empty by mistake would mean everything.
   - **An answer is kept whole until the run has ended**, as a walk needs it, up to a limit past which the step fails; what is shown of it is cut. A value a command declares as secret is not kept and can't be used by a later step.
   - **Two instances never do one run.** Each hold on a run has a rising number that every write and every pass is checked against, and each start by a schedule is one row that only one of them can write.
   - **A restore is told by the database itself**: the numbers Postgres gave the database, a table of portal-api and the server differ after a restore from a dump, and portal-api then holds every automation. The database's files put back as they were, from a volume's snapshot or from the database server's own base backup, can't be told so; the chapter and the documentation say what to do before one.

   *Not chosen:* **a second store for where a run stands**, which can say something else than the log. **Calling again under a new key after no answer**, which does twice what was done once.

7. **The palette is made from what the services and addons declare.** A step that calls a command is on it for each command open to automations, with the form its declared inputs give; a start and a wait for each fact a service says it publishes; a start and an answer for each decision point; an addon's stand under its name, like the platform's own. A service gains one field for it, the facts it publishes with their schemas, and a command says of itself what an approval has to show: the kinds of data, whether it lets something go, which values are secret. **Whether it only reads is told by the call, not by its word**: a `GET` or a GraphQL query reads, anything else changes something. No flow with a question to a model holds a command that lets something go. A kind the platform doesn't run yet is not on the palette. No list is kept by hand, and a command that goes shows as a problem in every flow that names it.

8. **The drawing is done by an open-source graph library, wrapped as a generic part of the design system.**
   - **The library is `@xyflow/react`** (MIT), 86 KiB compressed with what it brings, for React 18 and newer. The trial drew the flow with it under React 18 beside the design system's own parts. It brings moving, zooming, frames, selecting, touch, steps and connections the keyboard reaches, and words for a screen reader. **It doesn't let the keyboard make a connection**, so point 9 does.
   - **The design system gets the canvas**: cards with a place, exits the caller names, one at the head or none and any number below, connections, frames, zoom, an overview, the keys, its colours. It knows nothing of flows. It is an entry of its own in the package, so that an app without a canvas doesn't load the library. **The portal has** the steps' cards, their forms, the palette and the code view.
   - **The code view is CodeMirror** (MIT), 147 KiB compressed with its comparison view. Both load with the editor's page alone.

   *Not chosen:* **a canvas of our own**: moving, zooming and touch done well are a long work that is already done, under a free licence. **The library in the portal alone**: the next page with a graph would wrap it again. **A larger code editor** of the same kind: many times the size for one text of a few hundred lines. **A ready-made layout library**: a flow of frames is placed by a simple rule, column by column and each frame for itself, and the platform's own code does it.

9. **Without a mouse nothing is missing.**
   - **The list** is the third view: every step in order, frames indented, each exit with where it leads. It is what a screen reader reads.
   - **Every connection is also a field**: a step's form has a select for each exit. **Every step can be added from the keyboard**, after the one selected, by typing its name in the palette.
   - **On a phone** an admin sees the automations and their runs, starts, pauses, stops, approves, answers a question, changes parameters, and reads the flow as a list. The drawing and the code are not edited there.

   *Not chosen:* editing the drawing on a phone. The forms would work; placing steps with a finger on such a screen doesn't, and a half that works is worse than none.

## Consequences

- An admin makes an automation from nothing, sees at every moment what it says as code, and can hand it to another installation as one text.
- ADR-0027's manifest, its checksums for each file and `flow.json` are never built. The specification's section changes with this record ([Running the platform](../../spec/portal/operations.md#automations)).
- portal-api keeps definitions, drafts, versions and runs in its own database, so a backup of the platform holds them and a restore brings them back, paused.
- The reader and the writer exist twice, in two languages. The shared texts are the guard: a change to the form begins with a text there, and both sides fail until they follow.
- The form of the definition is a published contract with a number of its own, `flow: 1`. A later number is read beside it, and what is kept under an older one is rewritten when it is next published.
- Services add to their descriptors what the palette needs. A command without a good summary makes a poor step, so the declarations' words become words an admin reads.
- The design system gets its first part that brings a library of its own. The library's licence text goes into the portal's list of licences, and the mark with the library's name that it draws in a corner stays: the licence allows taking it off, its authors ask not to.

### What this rules out

- **An automation that is a file on a disk**, and a folder somebody watches for changes.
- **A view that keeps something the others lack**, and a text the drawing can't show or a drawing the text can't.
- **A list of steps kept by hand** in the portal.
- **A connection into or out of a frame.**
- **A draft that runs**, but for a test that changes nothing.

## Not decided here

- **A place to exchange flows between installations.** The text can be handed over by any means; it is loaded as a draft and approved as any other.
- **Editing together at the same time.**
- **Going on after the first of several parallel paths.**
- **A second script language**, as in ADR-0027.
