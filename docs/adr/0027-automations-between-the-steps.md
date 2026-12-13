# ADR-0027: What happens between the platform's steps is an automation on the installation: steps publish what they did, automations call the actions services declare, and every decision point keeps a built-in default; taking over a library, re-encoding and retiring ship as automations

**Status:** Accepted · 2026-12-13, by the owner, with three changes to the proposal: script steps from the first version (point 8), a step that asks a model through an adapter (point 9), and the platform's own runner as the product's only engine, with every part of the automations open source (point 10). Rests on [ADR-0005](./0005-kafka-event-bus-and-schema-contracts.md) (events), [ADR-0025](./0025-every-face-offers-what-it-is-meant-to.md) (declared commands) and [ADR-0026](./0026-addons-extend-the-viewer-apps.md) (approval by the manifest); extends the seams of [ADR-0001](./0001-neutral-core-and-addon-seams.md) by one, the import adapter. Nothing of it is built.

## Context

The platform's steps are code with contracts: probe, analyse, convert, package, verify, the deletion gate, delete, and their likes in the other services. What links them, and what runs a whole library through them, is code too, or it is not on the installation at all.

- **The chain is wired, not decided.** Each worker consumes the previous step's topic: the transcoder `catalog.item.analyzed`, the packager `catalog.item.transcoded`. An event is the fact that a step ended and the command for the next one at once. Nowhere in between is anything decided. After enrichment, katalog-manager sends a title on to analysis by a rule in its code (matched or not found go on; a series, a covered episode and a disc image do not). A step that failed for good waits for an admin, and no event says so. katalog-ingest, a scheduler meant to send processing tasks, is an idle scaffold.
- **Campaigns are written five times.** The re-encode queue, the backfills of chapters, picture areas and closed captions each have a window, a rate, a number in flight and settings of their own. The retire job has a delay, a rate and one order, oldest version first. None of them knows a free-space condition, an order other than first in first out, or a report, and none says when it has stopped.
- **A library's migration was run from outside.** The re-encode campaign and the retiring of originals after packaging were driven by scripts on a workstation. The scripts selected titles, ordered the queue for space, kept hold lists and a pause file, ran a dry run and then a run of the retire list with the list's setting switched on for the run alone, renamed the files of the media server the library came from, and reported free space. They called the platform with an admin's token lifted from a browser, and their state was in files beside them. When they stopped, nothing on the installation showed it, and nothing slowed what kept filling the storage.
- **Half of those scripts were deletion checks.** Subtitle timing, the equality of a copied picture, the HDR of a Dolby Vision base, closed captions: each was a check the gate lacked when the scripts were written ([ADR-0015](./0015-the-package-is-the-master.md), found on 16 and 17 November). A check outside the gate is a second gate that only some runs pass through.
- **Taking over a store is phases run by hand.** Inventory, stage, adopt, verify, project, switch the layout, retire, clean up, re-encode, names and checksums run as one job each, from an operator's own tooling, each needing the one before. katalog-manager offers the adopt and its revert, the names, the checksums and the subtitles of a run as routes. A new installation given a household's existing tree has no flow for this: [ADR-0021](./0021-libraries-folders-and-scans.md)'s `legacy` layout reads the tree where it lies, and the retire job does nothing under `legacy`.
- **What a new installation would take over from an existing media server** was copied by scripts as well: a person's watch history and progress, the titles the old server lists, their pictures, and what becomes of the old server's names for a file once its original is retired.
- **What there is to build on.** A service's commands in the capability descriptor of version 2 declare their inputs, a plan that is shown before anything changes, a confirmation, a wait and checks (ADR-0025). `retireOriginals` runs a dry run, then a run of exactly what the dry run found. `queueReworkMatching` takes the count its plan read, so that a selection that changed meanwhile is refused. portal-api approves what an addon is handed by the manifest's hash, and a refresh approves nothing new (ADR-0026). `library.superseded.accept` may narrow what the gate lets go and is refused when it would widen it. The operator measures every volume every hour.
- **Not every fixed behaviour belongs here.** Home's rows, the search's tolerance and when a title counts as finished are decided on every request, in milliseconds, and must be the same on every face (ADR-0025). Some behaviour is fixed in code that is not a step at all: a viewer's bug report is filed in one of two issue trackers compiled into chino-api.

## Decision

```mermaid
flowchart LR
    subgraph services ["Platform services"]
        S[Steps<br/>code, options, profiles]
        D{Decision point<br/>built-in default}
    end
    S -- "fact: step, outcome, reason" --> B[[Event bus]]
    B --> R[Automation runner]
    R -- "declared action:<br/>plan, then run" --> S
    D -- "asks, with a deadline" --> R
    R -- "one declared outcome" --> D
    R --> L[(Run log)]
    L --> P[Portal and zae]
```

1. **Three layers.**
   - **Steps stay platform code with fixed contracts.** Their flexibility is the options and the profile a step takes: versioned, reported to the catalog as the transcoder and the packager report their rules today, set by an admin.
   - **What happens between steps becomes data:** facts out, declared actions in, and named decision points.
   - **Campaigns and operations are automations:** what is processed when, in which order, how fast, with which approval, under which free-space floor; housekeeping, reports, notices.

   Behaviour decided on every request stays out of all three. Where it should be changeable, the server gives it as data, the same to every app (a list of home's rows, a shared value), never as a flow.
2. **Facts out.** Every step publishes one event when it ends, under the tenant prefix of ADR-0005: done, failed with no attempt left, skipped. The envelope is the item events' envelope with the step, the outcome, a reason code and the attempt, and the id of the run that asked for it, where one did. The facts that have no event today get one: a step failed for good, an original retired, held or kept and why, a version verified, a scan finished, a campaign paused, resumed or done. A fact is a fact, never a command. The workers' triggers move to topics of their own, sent by katalog-manager, which already sends them again for retries. Until then the item topics keep both roles, and nothing that needs the split is built.
3. **Actions in are the commands services declare.** There is no second registry. An automation calls what a service declares in its descriptor of version 2, as `zae` does. A command that changes something declares its plan, and an automation calls the plan first, as `zae` shows it. A run is idempotent by a key the automation sends, the run's id and its step. A command that selects many titles takes the count, or the fingerprint, its plan read. A long job answers with what to wait for, declared as a command's `wait` is. Every admin action a service already offers becomes callable this way when it is declared, which ADR-0025 asks anyway.
4. **An automation acts as itself.** The platform makes an identity for each installed automation, which carries exactly the actions its manifest declares. An admin approves them at install by the manifest's hash, as for an addon's contributions; a refresh that asks for more waits for approval again. Every action is recorded on the automation's word, as a retirement is recorded on the admin's today. No automation ever holds a person's token, and none holds more than an admin may do.
5. **A decision point is named, has a default, and is handed over by a setting.**
   - A service names each point and its outcomes: after enrichment, *go on* or *hold until matched*; before an encode, *now*, *later* or *with priority*; after a step failed for good, *try again*, *try on the processor*, *wait* or *tell the admins*; in an addon, before it takes a release, *take* or *hold*.
   - The built-in behaviour is the point's default and stays in the code. The platform runs with no automation installed and no flow engine at all.
   - A setting of the service hands a point to one installed automation, which answers within the point's deadline with one of the declared outcomes.
   - No answer by the deadline, an outcome not declared, an automation switched off or failing: the point takes its default where the default destroys nothing, and holds otherwise. It never takes the outcome that loses more.
6. **What is never handed over.**
   - The deletion gate and the verification before a delete. An automation may hold an original, add a condition, slow a run down or stop it: it narrows, as `library.superseded.accept` does. It never widens what may be lost, never sets `library.originals`, and never releases a hold an admin set. A check an automation would make before a delete belongs in the gate.
   - People's rights, rating caps and what the identity provider decides.
   - The package's format and the master spec, which every player relies on.
   - The catalog's sole writer (ADR-0003). An automation calls katalog-manager's actions and never touches a database.
   - The backup before an update, the self-check after it, and the guardrails an addon's chart is held to.
7. **Automations are files, installed and seen like addons.**
   - An automation is a package: a manifest (its name and version; the events it listens to; the actions it calls; the decision points it may take; the steps that ask a model and what each sends; its settings with their defaults) and its flows as files, whose steps may be scripts (point 8) or questions to a model (point 9).
   - It is installed by pulling its manifest, planned and approved like an addon ([ADR-0009](./0009-pull-based-addon-installation.md), [ADR-0011](./0011-addon-charts-installed-by-the-operator.md)), and versioned. An addon may bring automations of its own, held to the same approval.
   - The automations the platform ships come with its release. An admin may copy one and change it, and the copy is the installation's own from then on: it is updated only by its admin, and the release names what changed in the original.
   - Every run is in a run log an admin opens in the portal and with `zae`: what started it, each plan and its answer, each action and its answer, what it waited for, what it changed, and why it stopped. A run that fails, or a campaign that stops before its end, raises one alert for the admins. It is a sixth kind beside the five fixed ones of [ADR-0019](./0019-mail-and-alerts.md), with its own words and its own page.
8. **A flow's step may be a script, from the first version, in Starlark.** Without scripts every condition a flow can state would be one the platform wrote in advance. The boundary of a script:
   - It is given data and nothing else: the fact or the decision point's input that started it, the automation's settings, and the answers of the actions it called.
   - It calls only the actions its automation's manifest declares, through the runner, with the automation's identity, and the plan first where the command declares one. It has no other way out: no network, no files, no clock but the time the runner hands it, nothing it can start.
   - It runs within a limit of steps and of time, and with a bounded input and answer. It returns data for the flow's next step, or one of the decision point's declared outcomes.
   - A script that throws, runs over its limit or returns what was not declared has not answered, and point 5's rule decides what follows.

   Starlark, because the language is built for this: its execution cannot reach the file system, the network or the clock, the same code with the same input gives the same result, a run can be held to a number of steps and stopped, and it reads as Python, which most admins who write a script already know. Its implementation in Go embeds in the runner.
9. **A flow's step may ask a model, through a model adapter.** Some decisions are judgements no rule states well: what a failed step's log is saying, which of two descriptions fits a title, how to word a report for the admins. A step may put such a question to a language model.
   - **A model adapter is an addon**, one for each way of reaching a model: a model server the installation runs itself, or a hosted model service. An adapter names what it connects to, as an import adapter does (point 13), and holds the address and the key as its own secret. The core names no model and no service, and the platform ships no model and no model server: an adapter is a client. With no adapter installed and approved, a model step has not answered.
   - **A model step is given data and gives data back, as a script is** (point 8). Its input is what the flow hands it, within a limit of size. Its answer is checked against the shape the step declares, a value of a named kind or one of a decision point's declared outcomes, before the flow goes on. A model calls no action: the flow does, from the checked answer, with the plan first. An answer that is late, does not fit its shape or is refused is no answer, and point 5's rule decides what follows.
   - **A model's answer never lets anything go.** A model step chooses among what its automation may already do, and it may hold. It approves no deletion, releases no hold and never stands in for the gate.
   - **What leaves the installation is declared and approved.** An automation's manifest names the steps that ask a model and the kind of data each sends: a title's names and facts, a log. Nothing about a person is sent unless the manifest says so and an admin approved exactly that. With an adapter for a model server on the installation, nothing leaves it. With an adapter for a hosted service the question does, and the addon's approval says so in plain words: the core calls no address outside the platform (ADR-0019), an addon may on its approval.
   - **The run log keeps the question and the answer**, with the adapter, the model and its version. A run read again from its log uses the answer it holds, and the model is not asked twice.
   - A model step has a limit of time, and an adapter a number of questions an hour that an admin sets.
10. **The platform builds and ships its own runner, and the product has no other engine.** The runner reads the facts, keeps the runs and their waits, calls declared actions and answers decision points. The change that builds it decides which service holds it: portal-api already reads the bus, the platform's status and the descriptors, and approves by hash.
   - The runner is the platform's own code, under the platform's licence. What it embeds is under an open-source licence the platform's licence allows; the Starlark interpreter is (BSD, three clauses). Software whose source may be read but whose use is restricted, to a kind of user or a kind of purpose, is not open source in this sense, and no part of the automations is such software.
   - No feature of the product and no automation the platform ships needs an engine from outside, and the contract names none.
   - The facts and the declared actions are public contracts. An installation may point a tool of its own at them, with an identity an admin gives it; that tool is the installation's, and the product neither ships it nor depends on it.
11. **Re-encoding and retiring are product features, and their automations ship.** They replace the scripts a migration was run with.
   - **The re-encode campaign:** which titles (those the compliance check finds outside today's rules, or a list); in which order (the order that frees space first: copies before encodes, the largest first, the largest pictures last); at which pace, in which hours, and not while the library is being watched; stopped by the free-space floor; with its progress in the run log.
   - **Retiring:** which due originals go first and how many an hour; holds with their reasons; each batch a dry run, then a run of what the dry run found, through the retire job's own path and the gate; a report of what was retired, kept and why, and what it freed.
   - **The free-space floor:** it reads the volumes the operator measures. Below a floor an admin sets, it pauses what fills the library (the re-encode campaign, a take-over's stage, an addon's taking of releases through its decision point) and tells the admins. Above a second mark it resumes them.
   - The deletion checks the scripts made are in the gate before the retire automation runs on any title they covered. Until a check is there, its titles are held, by the gate or by a hold with its reason.
12. **Taking over a library is a product flow on the new installation.** The phases are katalog-manager's steps: an inventory; a stage that adopts the household's tree in place, with a second name for each file on the same filesystem and no copy; the adopt and its revert; the verification; the switch to the library's layout; the re-encode; the retiring; the clean-up. The tools that stage and fill a store today become steps of katalog-manager. The flow between them is a shipped automation the admin changes: which phases run, in which hours, which problems of an inventory are accepted, which checks hold a phase, and what becomes of the old names. It pauses at the floor and stops at a phase that fails. Each phase's journal and the run log say where it stands, and the revert is an action like any other.
13. **An import adapter reads an existing media server's library, as an addon.** It is a seam of the core and adapters plug into it (ADR-0001). An adapter names the product it imports from, in its own repository, its descriptor and its screens; nothing else in the project does. There is one adapter for each existing media server the project supports, and an admin connects one only for a move. The [scope](../../spec/capabilities/scope.md) already says this of bringing people and their history from another media server (`import-people-and-history`): an importer reads the other server and writes through the platform's interfaces.
    - An adapter lists what the old library holds (titles, their files, their ids, their pictures) and hands it to the take-over: files by path to the stage, titles by identity (ADR-0012).
    - It hands each person's watch history and progress to a declared action of chino-api: a plan first, then a write that adds what is missing and never replaces a newer record.
    - It answers the take-over's decision point about the old names once an original is retired: leave the name, remove it, or point it to the platform's apps.
    - It acts with an automation's identity and never touches a database, the old server's included, other than through what that server offers.

## Consequences

- An installation does its own re-encoding, retiring and taking over. Nothing runs outside it, a stop is an alert, and an admin changes the flow without a release.
- What happened to a title, and on whose word, is in one place: the run log beside the retire job's events.
- **The steps' inner decisions become options, which is most of the cost.** The largest:
  - the transcoder's caps, encoder, quality and ladder move from environment variables into a versioned profile an admin sets;
  - the analyzer's detectors become options of its step;
  - the packager's language order becomes an option;
  - the retry policy and the step timeouts become settings;
  - the four hand-written campaign engines (the re-encode queue and the three backfills) become one campaign mechanism, which also gives the re-encode queue an order of its own;
  - the retire job's order and pace become a campaign's.
- The item topics are split into facts and the workers' triggers: every worker moves to a new topic, and addons that read the item topics keep reading facts.
- New events (a step failed for good, retired, held, verified, scan finished, a campaign's state) are published contracts that do not change later except by additions.
- katalog-manager, portal-api and the operator declare their admin actions in descriptors (ADR-0025's stories). Each action an automation needs is one of them.
- The platform grows a runner with a Starlark interpreter held to its limits, a model step and the seam its adapters plug into, an identity for each automation, a run log and its pages, and one more kind of alert. Starlark bounds a run's steps, not its memory: the runner bounds what a script is given and may return, and runs scripts where an overrun stops the script and not the service.
- The take-over's tools move from an operator's tooling into katalog-manager, and the migration's runbook becomes the description of a shipped flow.
- Each import adapter is an addon in a repository of its own that names the product it reads. The neutrality check lets an adapter's repository name its product, and no other repository.
- Where a viewer's bug report goes becomes an automation's, or an addon's, choice; the core keeps the report.

### What this rules out

- **Production work driven from outside the installation:** scripts on a workstation, a person's lifted token, state kept in files beside a script.
- **A deletion check in an automation**, or anywhere but the gate. An automation narrows what may be lost and never widens it.
- **An automation that reads or writes a database**, the catalog's or another server's.
- **An engine from outside as a part of the product:** one the contract names, one a feature or a shipped automation needs, or one shipped with the product.
- **A part of the automations under a licence that restricts use**: the runner, what it embeds and every automation the platform ships are open source.
- **Flows for what is decided on every request.** Home's rows, the search and when a title is finished are data the server gives, the same to every app.
- **A second orchestrator beside the runner.** The scaffold of katalog-ingest is not where this goes.
- **Calling addresses outside the platform from the core's automations** (ADR-0019). An addon may bring an automation that does, with the addon's approval.
- **Another product's name, or its formats, anywhere but its adapter**: what an existing media server holds is read by its adapter alone.
- **A model that acts by itself**: a model step that calls an action, approves a deletion or the release of a hold, or whose answer a flow passes on unchecked.
- **A model in the core**: the core names no model and no model service, the platform ships neither a model nor a model server, and no feature and no shipped automation needs one to work.
- **A script with a way out of its data**: one that opens a file or a connection, reads the machine's clock or environment, starts a process, loads a module, calls an action its manifest does not declare, or keeps anything from one run to the next other than through a declared action. A script that answers late answers nothing.

## Not decided here

- **A second script language**, and **a visual editor** for flows.
- **A model that plans several steps by itself**, calling for one action after another. Here a model answers one question at a time, and the flow decides what follows.
- **Which model adapters the project publishes first**: one for a model server on the installation, and one for each hosted service it supports.
- **Which decision points a release opens first**, beyond those point 5 names and the take-over's.
