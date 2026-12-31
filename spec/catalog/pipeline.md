# Preparing titles to play

This page specifies the pipeline: the steps that make a title of the library
ready to play, what can be set of each, the fact a step publishes when it
ends, and what is decided between two steps.

The section As built describes what the platform does today. The sections
after it are the target, and the section Changes lists every difference
between the two as a numbered change. Only a change the owner has approved is
built, one change at a time; anything no change names stays as it is built.

## Purpose

A file that arrives is not yet a title that plays on every screen. It is
matched, analysed, encoded and packaged, and each of these is a step. The
steps are code. What happens between two of them is code today as well, so an
admin who wants it otherwise has to wait for a release.

It is for three kinds of reader:

- **Whoever runs the household's zaentrum.** They read what a step does, what
  of it they can set, and why a title waits.
- **Whoever writes an automation or an addon.** They read which facts there
  are, which decisions can be handed over, and which never are.
- **Whoever builds a step.** They read what it takes, what it gives and what
  it reports.

It serves the goal [Keep the library](../goals/README.md#keep-the-library).
Its capabilities are listed under
[Preparing titles to play](../capabilities/catalog.md#preparing-titles-to-play).

The decisions behind it are in
[ADR-0027](../../docs/adr/0027-automations-between-the-steps.md), points 1, 2,
5, 6 and 11. What a package holds is decided by
[ADR-0015](../../docs/adr/0015-the-package-is-the-master.md) and not repeated
here. Three things are set out elsewhere:

- the automations, their approval and their runs, in
  [Running the platform](../portal/operations.md);
- encoding the library again, retiring originals and moving in, in
  [The library](./library.md);
- the console's screens, in [The catalog console](./console.md).

## As built

This section says what the platform does as of 22 December 2026, as the code
of `katalog-manager`, `analyzer`, `transcoder`, `packager`, `katalog-ingest`,
`subtitler` and the operator's chart has it at their main branches. `<prefix>`
stands for the installation's topic prefix (`KAFKA_TOPIC_PREFIX`, `stube.` by
default).

### The chain today

```mermaid
flowchart TD
  F["a file: a scan, or handed over by an addon"] --> S["scan<br/>katalog-manager"]
  S -- "item.discovered" --> E["enrich<br/>katalog-manager"]
  E -- "item.enriched" --> A["analyse, six passes<br/>analyzer"]
  A -- "item.analyzed" --> T["transcode<br/>transcoder"]
  T -- "item.transcoded" --> P["package<br/>packager"]
  P --> R["recorded: item.packaged<br/>katalog-manager"]
  T -. "refused, or failed for good" .-> I["take in<br/>packager"]
  P -. "failed for good" .-> I
  R --> V["verify<br/>katalog-manager"]
  V --> G["retire, through the deletion gate<br/>katalog-manager"]
```

- **An event is a fact and a command at once.** Each worker reads the topic of
  the step before it. katalog-manager sends `item.discovered`, `item.enriched`
  and `item.packaged`, the analyzer `item.analyzed`, the transcoder
  `item.transcoded`. To start a step again katalog-manager sends the topic
  before it: `item.analyzed` for an encode, `item.transcoded` for a package and
  for a take-in. So whoever reads the item topics sees a title discovered
  twice.
- **The state is in the catalog.** Each step of a title has a row with its
  status (`pending`, `in_progress`, `done`, `failed`, `skipped`,
  `not_applicable`), its attempts, its failures in a row, its last error and
  its next retry. The workers report to katalog-manager, which alone writes
  the rows.
- **A hand-over can be lost.** katalog-manager tries an event six times, then
  only its log says so. No row of the next step waits for a retry then, so
  nothing sends the title on. The analyzer and the transcoder are done with a
  message only once the broker has taken the next event: until then they
  send again, and read their trigger again.
- **A message waits for the catalog.** The analyzer and the transcoder commit
  it only once the catalog has recorded the result or the failure, or says it
  does not know the title; the analyzer does not wait for the reports of its
  passes, and a result the catalog refuses the transcoder only logs. An
  unavailable catalog (no answer, 401, 403, 408, 429, 502, 503, 504, no
  token) is waited for without end. A plain 500 is waited for five minutes,
  then the title fails.
- **A finished step passes the title on again.** An analyzer or a transcoder
  that is sent a title whose step is finished sends the next event once more.
  For a retry it does so only while the next step still waits: the analyzer
  while `transcode` has not started, the transcoder while `package` is
  `pending`.
- **The bus says nothing of an end that is not a success.** A step that failed
  for good or was skipped, an original retired or kept, a version verified and
  a scan that ended are in the catalog or in a title's folder, and on no
  topic. Since then the [facts](#facts) say them, in no release yet.
- **A title given another file is encoded again and not analysed again.** Its
  passes and their marks stay the old file's. Once it is packaged, its chapters
  are taken from the new original's record.
- **katalog-ingest is an idle scaffold.** Its scheduler ticks and sends
  nothing.

### What each step does today

| Step, and its name in the catalog | Service | What it does | How it can end |
|---|---|---|---|
| Scan, `scan` | katalog-manager | makes a title of a new file | done; failed, when a later run of the analysis breaks as a whole (decision 8) |
| Enrich, `tmdb` | katalog-manager | matches the title with the reference database; texts, pictures, cast | done; skipped when nothing matches; failed |
| Intro times, `tidb` | analyzer | asks an outside database for the times of intro and credits, by the title's match ([The end of a step](#the-end-of-a-step)) | done; skipped; failed |
| Chapters, `chapter` | analyzer | reads the file's chapters into the catalog | done; skipped; failed |
| Fingerprints, `chromaprint` | analyzer | compares an episode's sound with up to five of its siblings, for the intro and the credits; not run where there is none | done; skipped; failed |
| Black frames, `blackframe` | analyzer | finds dark passages, for the credits | done; skipped; failed |
| Silence, `silence` | analyzer | finds silent passages | done; skipped; failed |
| Subtitle gaps, `subtitle` | analyzer | finds phrases that open a recap or the credits, and takes a long gap before the first line for the intro | done; skipped; failed |
| Transcode, `transcode` | transcoder | copies a video that meets the master spec, encodes any other once | done; not applicable: copied; failed, also when it refuses a source; no end at all for what is no video |
| Package, `package` | packager | segments, audio, subtitles, scrub thumbnails, checksums | done; failed |
| Take in, `takein` | packager | with the layout `v2`: puts an original whose title gets no package into the title's folder; it plays from the original | done; failed |
| Retire, `retire` | katalog-manager | with the layout `v2`: deletes an original the deletion gate lets go, by the policy (`library.originals`) or by an admin's list, which needs `library.retire.list` and not the policy | done; failed |

A step is also `not applicable` for an episode another episode's file covers,
and for a pass whose answer the lookup of intro times gave. A run of the
analysis that breaks as a whole leaves its unfinished passes `skipped`.

Four things run beside the chain. None of them holds a title up:

| Beside the chain | Where | When |
|---|---|---|
| Picture area | analyzer | after a title's analysis, on a thread of its own; no step of the catalog |
| The backfills of chapters, picture areas and closed captions | the analyzer asks katalog-manager for the next title | in each one's window, at its rate |
| Verification of a new version | katalog-manager | once for each version, the newest first, one at a time |
| Extras (trailers, featurettes) | transcoder, then packager | on topics of their own, with the attempts and the waits of the titles; a run may wait 24 h for its worker and be silent for 2 h, both fixed; no analysis |

Making subtitles is no step: the `subtitler` is run by hand over a list of
titles, and attaches what it made through the catalog.

### What is decided between two steps today

Every decision is code. Where an admin can change a figure of it, the figure
is named. The last column says what becomes of it; the points are in the
section [Decision points](#decision-points).

| No. | Where | What the code decides | Becomes |
|---|---|---|---|
| 1 | after a scan | a file that makes a new title is sent to enrichment; a known file is not | fixed |
| 2 | before enrichment | without a key for the reference database in the service's environment nothing reads `item.discovered`: the title stops after the scan. A key saved in the settings alone does not start it | S.C16 |
| 3 | after enrichment | matched or not, the title goes on | the point `after-enrichment` |
| 4 | after enrichment | an enrichment that failed holds the title until a retry succeeds | fixed; retries are an option |
| 5 | after enrichment | a series, and an episode another episode's file covers, go no further | fixed: they have no file of their own |
| 6 | after enrichment | a disc image goes no further: its steps fail for good | fixed: no step can read one |
| 7 | in analysis | a pass that fails does not stop the title; it is retried beside the chain | fixed: no encode and no package needs a pass. Retiring does: it waits until every step that reads the original is over |
| 8 | in analysis | a file that is gone, or a run that breaks as a whole, fails the step scan and stops the title; its retry begins the chain again | fixed |
| 9 | before the encode | a new title is encoded as soon as the transcoder is free, first come, first served; no hours, no free space, no order | the point `before-encode` |
| 10 | before the encode | what is no video is passed over, and the transcoder reports nothing | fixed; it reports it, and a fact says so (S.C2) |
| 11 | in the encode | copy or encode; at which size and rate; refuse | fixed: the master spec. Its figures are options |
| 12 | in the encode | a run whose decoding fails on the graphics card is made once more with decoding on the processor | fixed |
| 13 | after the encode | the title is packaged at once | fixed: an encode without its package is of no use |
| 14 | after the encode | a refused source is taken in (`v2`) | fixed: the original gets its place in the library |
| 15 | after a package | with `v2` the version is recorded only when it is whole and of the newest run; a hand-over older than the title's last encode is ignored | fixed |
| 16 | after a package | the new version takes the old one's place at once; the old one goes after `library.superseded.grace`, 24 h | fixed; the time is a setting |
| 17 | after a failure | three runs in a row, after 1 min, doubling to 1 h | an option of the profile |
| 18 | after a failure | a step without a word for its timeout, or sent again and not begun within it, counts as failed | an option of the profile |
| 19 | after a failure | no attempt left: the step waits for an admin, and nothing says so | the point `after-failure` |
| 20 | after a failure | an encode or a package that failed for good: the title is taken in (`v2`) | fixed, as 14 |
| 21 | after a failure | a step that reads an original is not run again once the original is retired | fixed |
| 22 | beside the chain | which titles are encoded again, in which order, at which pace: first in, first out, 4 a pass, 4 at once, in a window | the re-encode campaign ([The library](./library.md)) |
| 23 | beside the chain | the order, the rate and the window of the three backfills | campaigns ([The library](./library.md)) |
| 24 | beside the chain | a title that breaks a rule is reported and never queued | fixed; a campaign may queue it |
| 25 | beside the chain | an extra is encoded and packaged when it is taken in, whatever its title waits for | fixed: an extra is small, and no title waits for it |
| 26 | beside the chain | each new version is verified in full once, the newest first; a failed check waits 6 h, doubling to 7 days | fixed; on or off is a setting |
| 27 | before a delete | which originals are due, by the policy or by an admin's list, and whether one may go | [never handed over](#what-is-never-handed-over) |
| 28 | before a delete | which due original goes first, and how many a minute | the retire automation ([The library](./library.md)), within what the gate lets go |
| 29 | before a delete | when a replaced original goes, and what it may give up | never handed over |

### Options today

- **The workers' options are environment variables.** A change needs a restart.
  The resource sets the encoder's place (`spec.pipeline.encoder`), the ladders,
  the segments' length, surround sound, the order of languages and subtitles
  in the playlist; the chart sets the graphics card's quality; everything else
  is the image's default.
- **The packager reads three catalog settings at each run**: the languages
  kept, whether a single track stays whatever its language, and the loudness a
  quiet track is lifted to.
- **The transcoder and the packager report their rules** to katalog-manager at
  their start and every 10 minutes. The rules check holds each title against
  them. The transcoder's report names the encoder in use alone, and neither the
  decoder nor the settings for H.264. The analyzer reports none. No package
  says which rules made it.

## The steps

The steps, their order and their services stay. Each takes one trigger, reads
its options at the start of a run, reports to katalog-manager, and ends with
one fact.

| Step | Takes | Gives | Options | Ends with |
|---|---|---|---|---|
| Scan | a file | a title | [The library](./library.md) | `catalog.item.discovered` |
| Enrich | a title | its match, texts and pictures | the catalog's settings | `catalog.step.ended` |
| Analyse, each pass | the original | chapters, the times of intro, recap and credits | `analyse` | `catalog.step.ended` |
| Transcode | the original | the master's video | `transcode` | `catalog.step.ended` |
| Package | the video and the original | a recorded version that plays | `package` | `catalog.step.ended` |
| Take in | the original | a title that plays from it | none | `catalog.step.ended` |
| Verify | a recorded version | the word that every file is whole | the catalog's settings | `catalog.version.verified` |
| Retire | an original the gate lets go | free space | the catalog's settings | `catalog.original.settled` |

## The pipeline profile

The profile is the set of options an admin sets for the steps. katalog-manager
keeps it; there is one for the installation.

- **It has a version**, a number that grows by one at each change, with when it
  was set and by whom. Old versions stay readable.
- **A step reads it at the start of each run.** A change needs no restart and
  no new image. A run that has begun ends with the version it began with.
- **An update changes nothing.** The first version is made of what the workers
  run with at that moment. For that each reports every option of the table it
  runs with, those not in use too. Until they have, there is no profile, and
  setting an option is refused.
- **The resource goes first.** An option the resource sets is shown with “set
  by the resource” and cannot be changed in the profile. The chart tells
  katalog-manager which these are. With `spec.pipeline.encoder: cpu` the
  encoder is `cpu` and nothing else.
- **The workers still report their rules**, now with the profile's version,
  and the rules check reads them as today. A changed option makes the check
  look at every title again. It queues none.
- **Each version of a title names the profile** its video and its package were
  made with: in the catalog, and in the package's record (`package.json`),
  which is written with each package. The version's own record is written once
  and stays as it is. A package made before has none, and says so.
- **Only an admin sets it.** It holds the figures of the master spec, so an
  automation reads it and is refused a change.

| Option | Holds | Default | Today set in |
|---|---|---|---|
| `analyse.detectors` | which of intro times, fingerprints, black frames, silence and subtitle gaps run | all | code; intro times: `TIDB_ENABLED` |
| `analyse.keyframePicture` | a frame of the video where a title has no picture | on | `KEYFRAME_ARTWORK` |
| `transcode.encoder` | `auto`, `gpu`, `cpu` | `auto` | `ENCODER`, the resource |
| `transcode.decoder` | `auto`, `cpu` | `auto` | `DECODER` |
| `transcode.quality` | constant quality and preset, for the graphics card, HEVC and H.264 on the processor | 23, `p5` · 24, `medium` · 23, `medium` | `NVENC_*`, `X265_*`, `X264_*` |
| `transcode.caps` | Mbit/s for movies up to 1080p and 2160p, for episodes the same; the largest movie file that is copied | 8, 14 · 6, 8 · 15 GiB | `CAP_*` |
| `transcode.ladder`, `transcode.extraLadder` | the renditions of a title and of an extra | the source's size · 720p, 480p | `LADDER`, `EXTRA_LADDER`, the resource |
| `package.languageOrder` | which language's track comes first | the order of the languages kept | `PREFERRED_LANGUAGES`, the resource |
| `retries.attempts`, `.wait`, `.longestWait` | runs in a row; the first wait, doubled each time; the longest | 3 · 1 min · 1 h | `KATALOG_RETRY_*` |
| `retries.timeouts` | how long a step may be silent | scan, enrich 15 min · transcode 6 h · every other 2 h | `KATALOG_STEP_TIMEOUTS` |

Chapters and the picture area have no switch: the deletion gate waits for
both. The extras keep their own two timeouts, which are fixed. The segments'
length, surround sound and every other option stay where they are set today.

## Facts

A fact says what happened. It starts nothing in the pipeline. The facts of the
steps, of originals, of version checks and of scans are built, in no release
yet.

### The end of a step

katalog-manager publishes `<prefix>catalog.step.ended` when a step of a title
or an extra ends: done, skipped, or failed with no attempt left. It is keyed by
the title, or by the extra. A failed run that is retried is no end and no fact.

- **One fact for each end.** The fact is written with the step's row, in one
  transaction, and sent until the bus has it, so at least once. A fact sent
  twice carries the same `eventId`, by which a reader drops it. A step run
  again later ends again, with a fact of its own. A fact that has waited 7 days
  for the bus is dropped.
- **The workers publish no fact.** They report to katalog-manager as today, and
  add the reason as a code. Where a worker gives none, katalog-manager takes it
  from the status and the error, or takes `other`. The workers' reports name the
  code in the field `reasonCode`. A code katalog-manager doesn't know, from a
  newer worker, is `other` with `skipped` and `failed`, and `complete` with
  `done`.
- **A retry that could not be sent** leaves the step as it was, and is no end.
- **An original the gate keeps** is no end of the step `retire`:
  `catalog.original.settled` says it, with the gate's codes.
- **What is no video ends too.** The transcoder reports it `skipped`, with the
  reason `not-video`, and its package step ends the same way. It is not taken
  in.
- **A step that does not apply has no end and no fact**: the steps of an
  episode another episode's file covers, and a pass whose answer the lookup
  gave. A copied video is `done`, with the reason `copied`. A run of the
  analysis that breaks as a whole is one fact, of the step `scan`, and none of
  the passes it left; the `reasonCode` of
  `POST /api/analyze/items/{id}/fail` is that step's.
- **A lookup of intro times without an answer** fails the step `tidb`, with
  `lookup-failed`. It is run twice more and then stays failed; the title is
  packaged all the same. Before, the step was skipped for good. An
  installation whose analyzer has no way out sees a failed `tidb` step on every
  title until `TIDB_ENABLED` is `false`.
- **The end of the step `tidb` says which match** it looked up by, in
  `matchRevision`, an episode's by its series'. Of a match the title no longer
  has, neither the marks nor that end count, also an end that found nothing or
  failed: the step waits to run once more. The other passes' marks are of the
  file and are taken. A worker that names no match ends the step as before; its
  marks of intro times are left out where the step began before the title's
  match was made. Built, in no release yet (K.C49).
- **While an update runs**, the older server on the updated database may write
  facts of ends that are none: the scan step a retry claims, a step put back, an
  original the gate keeps, a covered episode's transcode, the passes of a broken
  analysis. A newer server sends them.
- **After a restore** the facts that waited in the backup are sent again. Data
  alone, loaded into a database that is already migrated, needs
  `--disable-triggers`, else each ended step is told once more.
- **It holds no path, no error text and no person.** Who needs the error reads
  the step from the catalog. The same holds for every fact and question on the
  bus.

The envelope is the item events' envelope. New fields are marked:

| Field | Holds | New |
|---|---|---|
| `eventId`, `itemId`, `type`, `occurredAt`, `source` | as in the [item events](../../docs/extending/events.md) | |
| `externalIds`, `seriesExternalIds`, `seasonNumber`, `episodeNumber` | the title's identities, as `item.packaged` has them | |
| `step` | the step that ended, by its name in the catalog. In the item events `step` stays the step that comes next | |
| `outcome` | `done`, `skipped`, `failed` | yes |
| `reason` | a code of the table [Reasons](#reasons), always there | yes |
| `attempt` | how many runs the step had. 0 where it ended without one, as the package step does that waited for a disc image | yes |
| `runId` | the automation's run that asked for the step; absent otherwise. The sweep's own retry keeps it | yes |
| `profile` | the profile's version, of a transcode and a package; no fact has it before S.C6 | yes |
| `versionId` | the version a package made; absent where an earlier run completed it | yes |
| `extraId`, `parentId` | of an extra, in place of `itemId` | |

**A reader refuses no message** for a value or a field it doesn't know, as both
come with a newer platform. An outcome it doesn't know is neither done nor
failed, and a reason it doesn't know is `other`.

### The other facts

| Topic after the prefix | Published when | `outcome` | Beside the envelope |
|---|---|---|---|
| `catalog.original.settled` | an original of a title or of an extra was deleted; an admin or an automation holds it, or lets go of its hold; the gate keeps it, once for each change of why | `retired`, `held`, `released`, `kept` | `sourceId`, `versionId`; `reasons`, the gate's own codes, always there with `kept`; `by`: `policy`, `admin`, `automation` |
| `catalog.version.verified` | the full check of a version ended | `whole`, `broken` | `versionId` |
| `catalog.scan.finished` | a scan ended | `done`, `failed` | `scanId`; `added`, `known`; no `itemId` |
| `catalog.campaign.changed` | a campaign changed its state | `started`, `paused`, `resumed`, `done`, `stopped` | `campaign`, `reason`; `left`, the titles still to do; no `itemId` |
| `catalog.point.asked` | a decision point asks its automation | none | `questionId`, `point`, `automation`, the one it is asked of, `outcomes`, `answerBy`, `input` |

With S.C20 two more, on what a title is. Their schemas are in
[zaentrum/schemas](https://github.com/zaentrum/schemas/tree/main/facts/v1).
katalog-manager sends `catalog.item.matched`, in no release yet, and declares it
in `facts[]`; nothing sends `catalog.file.wrong` yet. A match by the second
source alone sends none, and the same first id again tells nothing. Where the
fact can't be written the match is made all the same, and the log says so.

| Topic after the prefix | Published when | `outcome` | Beside the envelope |
|---|---|---|---|
| `catalog.item.matched` | a movie or a series got its first match, or another one | `matched`, the first; `changed` | `before` and `after`, the ids of the two matches, `before` absent with `matched`; `by`: `admin`, `automation`, `enrichment` |
| `catalog.file.wrong` | an admin said that a title's file is not the movie or the episode it was taken for, or is a part of it | `other`, `part` | `missing`, the ids of what is no longer had, for an episode its series' with `seasonNumber` and `episodeNumber`; `kept`, whether the title stays in the catalog; `sourceId`, the file's, where one is known; `by`: `admin` |

```json
{ "eventId": "b2a4…", "itemId": "3f0c…", "type": "MOVIE", "source": "katalog-manager",
  "occurredAt": "2026-12-30T10:12:04Z",
  "externalIds": { "tmdb": "990211", "imdb": "tt9902110" },
  "outcome": "changed", "by": "admin",
  "before": { "tmdb": "990417", "imdb": "tt9904170" },
  "after": { "tmdb": "990211", "imdb": "tt9902110" } }
```

```json
{ "eventId": "b2a5…", "itemId": "3f0c…", "type": "MOVIE", "source": "katalog-manager",
  "occurredAt": "2026-12-30T10:12:04Z",
  "externalIds": { "tmdb": "990211", "imdb": "tt9902110" },
  "outcome": "other", "by": "admin", "kept": true, "sourceId": "77d1…",
  "missing": { "tmdb": "990417", "imdb": "tt9904170" } }
```

- **They are two**, as each comes without the other: a movie matched wrongly
  leaves nothing missing, and a file that is removed or is a part has no new
  match. A file kept as another movie sends both, in this order.
- **Each is written in the transaction that makes it true**: `matched` with the
  ids and the age rating, `wrong` with the answer or, for a file removed,
  before the title goes.
- **Enrichment that finds the same match again** sends none.
- **Ids alone.** No title, no file, no name searched by, no reason and no
  person.
- **What follows is the reader's.** Whoever fetched a subtitle or a trailer by
  the ids in `before` removes it; whoever fetched the file can ask for
  `missing` again and leave out what it got the file from. The catalog asks for
  nothing and knows of nobody who does. An automation can be started by both.

An extra's original is told with `extraId` and `parentId` and never as its
title's. A hold is one on a title or on a series, and may have no source: then
`sourceId` is absent.

Of the first three topics, as built:

- **`kept`** is told once for each change of its codes, and again after the
  gate let the original go, after its file is another, and after an admin
  accepts it. A code's language is 2 or 3 letters, with a script and a region
  where it has them. A gate that can't read a record at all is a failed
  `retire` step, and no `kept`.
- **`released`** takes back a `held` and nothing else. Where an automation lets
  go of a series of which somebody else holds an episode still, each released
  episode has its fact, and the series none.
- **`broken`** is told once for each full check, also for a file too many. A
  check that could not be made tells nothing, nor does one while the library's
  volume was away. A move that goes on after a break tells no `whole`.
- **`known`** counts the files whose title the catalog had, at a scan's end
  alone. A failed scan says what was written by then.
- **A deletion's `retired`, a `whole` and a scan's end** are left out where
  they can't be written; each waits 2 seconds at most, and the log says so.
- **A dry run, a takeover and a revert** tell nothing. What was held or kept
  before the update is not told until something changes.
- **Every fact's `occurredAt`** has six digits of the second.
- **The topics** have to exist where the broker makes none by itself. A fact
  waits 7 days for them.

katalog-manager declares these three and `catalog.step.ended` in `facts[]` of
its [descriptor](../../docs/extending/cli.md#what-a-command-declares), for
flows, and serves the schema of each
([the events](../../docs/extending/events.md#facts)).

The six item topics stay, with the fields they have. They are the title's
milestones, `item.packaged` for “it plays from its package” among them. A title
that was taken in plays from its original and sends none; its fact is the end
of `takein`. After S.C4 they are facts alone, sent once each time a title
passes the milestone, and never for a retry. Each then says `milestone`,
`true`.

A fact's schema is published before the fact is sent. It changes only by
additions.

## Triggers

A worker starts on a trigger and on nothing else. katalog-manager alone sends
them, on topics of their own:

| Topic after the prefix | Read by | Sent when |
|---|---|---|
| `catalog.trigger.enrich` | katalog-manager | a title was discovered |
| `catalog.trigger.analyse` | analyzer | enrichment ended and its point let the title go on |
| `catalog.trigger.transcode` | transcoder | analysis ended and its point said now, or an encode is asked for again |
| `catalog.trigger.package` | packager | the transcode ended done, a package is asked for again, or a title is taken in |

- **They are internal.** No addon reads or sends one, and they may change with
  any release.
- **None is lost.** A step that is due and not sent has a row that says so. The
  sweep, every 30 seconds, sends it.
- **The analyzer says when its run over a title is over.** Today it says so
  only on the bus. The other two do so with their step's row.
- **A trigger sends nothing on.** A worker it starts reports to katalog-manager
  alone, and does nothing where it finds its step finished.
- **Until every server sends triggers** a worker reads the item topic too, and
  does with an item event what it does today. It passes over one that says
  `milestone`.
- **At the change** katalog-manager sends a trigger for every title that is
  between two steps.
- **The extras keep their topics.** `catalog.extra.queued` and
  `catalog.extra.transcoded` are triggers by their contract already, and no
  decision lies between them.

## Decision points

A decision point is a place between two steps where the catalog can ask. Its
default is what the code does today.

### How a point is decided

```mermaid
flowchart TD
  P["a title reaches the point"] --> H{"handed to<br/>an automation?"}
  H -- "no" --> D["the default, at once"]
  H -- "yes" --> Q["the point asks: catalog.point.asked"]
  Q --> A{"a declared outcome<br/>before the deadline?"}
  A -- "yes" --> O["the outcome"]
  A -- "no" --> D
```

- **A setting hands a point to one installed automation.** Nothing is handed
  over at first. With no automation the platform asks nobody and waits for
  nobody.
- **What an automation is, what it acts as and what runs it** is set out in
  [Running the platform](../portal/operations.md), changes R.C30 to R.C33, and
  how a point is handed over in R.C34 (zaentrum/zaentrum#760). Until these are
  built nobody can answer, and each point takes its default.
- **The automation answers with an action** of katalog-manager,
  `answerQuestion`, under its own identity. Only the automation the point is
  handed to is heard, and only the first answer counts.
- **A point has 10 open questions at most.** The next title waits until one of
  them is closed, and is asked about then. The deadline counts from when a
  question is asked, so no title takes the default because of the queue.
- **No answer takes the default.** So does an outcome the point does not
  declare, an answer after the deadline, and an automation that is paused, not
  approved, switched off, removed or fails. None of the defaults destroys
  anything, so none of these points holds a title for want of an answer.
- **A point whose default destroys something holds instead.** The chapter has
  none, and a later one is held to this rule.
- **A question outlives a restart.** Its deadline goes on counting.
- **An admin's word goes first.** What an admin starts by hand asks no point,
  and an admin lets a waiting title go on at any time.
- **A point handed back** asks nobody: each title that waits there takes the
  default. So does a title held there, or put off, once the automation that said
  so is withdrawn, removed or switched off; one that is paused frees none.

### The points

| Point | Asked when | Outcomes | Default | Deadline |
|---|---|---|---|---|
| `before-storage`, with several storages alone | an addon asks where the file of a new title goes | the storages, by name | today's rule: the storage for new titles, and its `whenFull` | 30 s |
| `after-enrichment` | enrichment ended without a match, for a title with a file | `go-on` · `hold-until-matched` | `go-on` | 5 min |
| `before-encode` | the first encode of a new title is due | `now` · `later` · `with-priority` | `now` | 1 min |
| `after-failure` | a step of a title failed with no attempt left | `try-again` · `try-on-processor` · `wait` · `tell-admins` | `wait` | 10 min |

A setting changes a point's deadline, from 10 seconds to 1 hour.

**After enrichment.** A matched title is not asked about; it goes on.

| Outcome | What follows |
|---|---|
| `go-on` | the title is analysed, encoded and packaged under its file's name |
| `hold-until-matched` | the title waits. It goes on when a lookup or an admin matches it, or an admin lets it go on unmatched, or the automation that holds it is withdrawn, removed or switched off. It has no package meanwhile |

The input: the title's id, type, name, year, season and episode, and the
reason it has no match.

**Before an encode.** Asked for the transcode step as a whole: whether it
copies or encodes is decided inside it. Not asked about are a title encoded
again, which is its campaign's or an admin's matter, a title given another
file, a retry and an extra.

| Outcome | What follows |
|---|---|
| `now` | the title joins the end of the line |
| `with-priority` | the title goes to the front of the line, behind others with priority. A running encode is not broken off |
| `later` | the title waits, and the point asks again after 1 hour |

For an order to be possible katalog-manager keeps the line, and every encode
joins it: a new title's, a retry and one asked for again. An extra's does not.
It sends the next title once the one sent last has begun, or has not within a
minute: with more than one transcoder the topic can give a title to one that
is busy while another is free. Today every title is on the topic at once,
first come, first served.

The input: the title's id, type and name, the file's size, its video's height
and codec, when it was added, how many titles wait, how often the point has
said `later`.

**After a step failed for good.** One question for a title and a run: passes
of the analysis that failed together are one. A failed retire asks nobody, and
neither does an extra's step.

| Outcome | What follows |
|---|---|
| `try-again` | the step gets a new round of attempts; twice for a title's file at most |
| `try-on-processor` | the transcode runs once more, decoding and encoding on the processor, for this title alone; once for a title's file. It can take hours |
| `wait` | the step waits for an admin, as today |
| `tell-admins` | the same, and the admins' bell names the title, the step and the reason |

`try-on-processor` is offered only where a transcode failed on the graphics
card. Neither it nor `try-again` is offered where no run can succeed: a disc
image, a refused source, an original that is gone. An outcome beyond its limit
counts as `wait`.

**The take-in goes first.** With `v2` a title whose transcode or package failed
for good is taken in at once, as today, and waits for no answer. The point asks
when the take-in has ended. While one waits or runs, katalog-manager refuses
`try-again` and `try-on-processor` with `TAKE_IN_RUNNING`, and the step waits
for an admin. An admin's own retry of the transcode or the package is refused
the same way; a retry of all that failed passes over such a title.

The input: the title's id, type and name, the step, the reason as its code, the
attempts, and the outcomes offered. The last error is not in it.

### The storage of a new title

Approved, with S.C17 to S.C19. A title lies whole on one of the installation's
[storages](./library.md#storages) and gets it before its file is there: an addon
asks `takePlace` for a folder and for room, and puts the file into that folder.
The point `before-storage` is in that first request, and nowhere else.

| What arrives | Asked |
|---|---|
| a file of a new movie or episode, for which an addon asks for a place and tells the catalog about it (`about`) | yes, once |
| the same, from an addon that sends no `about` | no: it does not know that an answer can take a while. Today's rule |
| a new series | not by itself. Its texts and pictures lie where the file of its first episode went |
| a further episode of a series | yes, as a new title; it is told where the series lies |
| a file someone copied into a storage's arrivals folder | no: the folder is the choice |
| a better file, a further version, an extra, an encode again | no: a title stays on its storage. Moving it is an action of its own (L.C27) |
| a place asked for with `promise` false, music | no |

With one storage the point is not in `decisionPoints` and can't be handed over.
Where the last further storage is taken out, who it was handed to is kept, and
nobody is asked.

**What it is told.** The file is not there yet, so nothing has been measured.

| Input | From | Known |
|---|---|---|
| `kind` | the addon | always: `movie`, `episode` |
| `sizeBytes` | the addon | always, as the addon gives it |
| `title`, `year`, `season`, `episode` | the addon | where it says so |
| `height`, `codec` | the addon | where it says so; what the file's source names, not what is in the file |
| `library` | the catalog | of an episode whose series the catalog holds, by the ids given: the series' library. Else not: the folder and the identity decide it at the hand-over |
| `seriesStorage` | the catalog | the same: the storage the series began on |
| `storages.<name>` | the catalog | always, for each: `state`, `freeBytes`, `promisedBytes`, `sizeBytes`, `newTitles` |

Not known, and not in it: HDR, the languages, the running time, whether the
title will be copied or encoded, and who asked for it. What isn't known is left
out, so a flow asks with `set`.

**An outcome is a storage's name.** A flow writes it fixed, as every outcome.

| What happens to a storage | What follows |
|---|---|
| one is added | it is an outcome from then on. No flow changes by itself |
| one is renamed | can't happen: a storage keeps its name while a title lies on it. A volume under another name is another storage |
| one is taken out | it is no outcome any more. An answer that names it counts as none. The editor marks it in the flow as an outcome the point doesn't have; the published version goes on, and its other answers count |

A flow the platform or an addon ships knows no installation's storages. So this
point is for an admin's own flows.

**What follows an answer:**

| Answer | What follows |
|---|---|
| a storage that is there and has the room | the place is on it, and the room is promised at once |
| a storage that is away, or full by the rule of [Room](./library.md#room) | today's rule, with the reason `storage-away` or `no-room` |
| a name that is no storage | today's rule, with the reason `not-offered` |
| none before the deadline: paused, late, failed, switched off | today's rule, with the reason `no-answer` |

- **Today's rule may say wait.** Where the storage for new titles is full and its
  `whenFull` is `wait`, the file waits with the addon as it does today. That is
  the storage's rule and not the point's.
- **The deadline counts from when the place was asked for**, not from when the
  question goes out. This point differs there from the others: with 10 questions
  open, the eleventh file is still held no longer than the deadline.
- **Once for a title.** The question belongs to the place. Asking again for the
  same place, by its id or with the same kind, size and `about`, asks nobody; the
  answer given stays tried first, as today a place asked for again stays on its
  storage. It is forgotten 6 hours after the place was last asked for.
- **The folder has the last word.** Where the file is handed over from another
  storage's folder, the title is kept there, with the reason `other-folder`.
- **The title says it.** Its tab steps shows the storage and what chose it: today's
  rule, the automation by its name, or the folder; and the reason, where an
  answer was not followed.

**The addon's side.** `takePlace` takes `about`, with any of `title`, `year`,
`season`, `episode`, `series` and `identity` (ids, as
[a hand-over](../../docs/extending/ingest.md) gives them), `height` and `codec`.
While the point is asked, it answers `waits` `DECISION`, the place's `id`, and
`askAgain` in seconds, and no folder:

```graphql
mutation {
  takePlace(kind: MOVIE, use: NEW, bytes: 31400000000,
            about: {title: "Tears of Steel", year: 2012, height: 2160, codec: "hevc"}) {
    id storage folder waits askAgain
  }
}
```

```json
{"id": "8b1e…", "storage": null, "folder": null, "waits": "DECISION", "askAgain": 5}
```

The addon asks again with `renew`, and has the folder at the deadline at the
latest, or what today's rule waits for. The hand-over names the place's id as
`place`, so that the choice is written to the right title. With nobody the point
is handed to, the first answer has the folder.

**An example.** Movies of 20 GB and more go to `fast`, everything else to
`media`. A path that ends without an answer holds its title until the deadline,
so the flow answers on every path:

```yaml
# Large movies on the fast storage.
flow: 1
title: storage by size

starts:
  - id: new-title
    kind: point
    point: catalog.before-storage
    next: what

steps:
  - id: what
    kind: choose
    value: "{start.kind}"
    cases:
      - name: movie
        is: [movie]
        next: size
    otherwise: on-media

  - id: size
    kind: choose
    value: "{start.sizeBytes}"
    cases:
      - name: large
        least: 20000000000
        next: on-fast
    otherwise: on-media

  - id: on-fast
    kind: answer
    outcome: fast
    reason: large movie

  - id: on-media
    kind: answer
    outcome: media

layout:
  new-title: [0, 60]
  what: [200, 60]
  size: [400, 60]
  on-fast: [600, 0]
  on-media: [600, 120]
```

Where `fast` is full, its movies go by today's rule, without a line for it in the
flow. A flow that wants them elsewhere asks before it answers, with
`{start.storages.fast.state}`.

### The free-space floor on the first encode

Today nothing looks at free space before an encode. Encoding a new title puts
its package beside its original, so a full volume fails the encode of every
title that arrives.

The floor is an automation the platform ships
([ADR-0027](../../docs/adr/0027-automations-between-the-steps.md), point 11).
Its two marks, what else it pauses and how it tells the admins are set out in
[Running the platform](../portal/operations.md), change R.C42
(zaentrum/zaentrum#760). Handed the point `before-encode` by an admin, it
answers:

| Free space of the library's disk | Answer |
|---|---|
| under the first mark | `later`, with the reason `below-floor`; asked again each hour |
| between the marks | what it answered last |
| above the second mark | `now` |
| not measured for more than 3 hours | none: the default, `now` |

- **The admins are told** when it goes under the first mark, by the alert that a
  volume is almost full.
- **The figure is the operator's**, measured once an hour
  (`status.storage.volumes[]`). The floor has to leave room for what an hour
  of encodes writes.
- **What already runs ends.** The floor stops the next encode, never one that
  runs.
- **A title held at the floor has no package yet.** It plays from its original,
  converted while it plays, as every title without a package does. Its page in
  the console says why it waits.
- **Where originals are retired, an encode frees space in the end.** The
  package and the original lie side by side until the original is retired and
  the trash is emptied, a day later by default. The floor counts what is free
  now.

### Points of other services

An addon names its points itself, by the same rules. The first is the one
before an addon takes a release, with the outcomes `take` and `hold`. What
becomes of an existing server's names for a file belongs to
[moving in](./library.md).

## What is never handed over

A command is open to an automation only where its declaration says so (change
R.C31 of [Running the platform](../portal/operations.md)). None that does one of
these is, and none that takes the name or the id of a setting;
katalog-manager refuses an automation's pass for every command that is not open
(R.C32).

| Never handed over | Why |
|---|---|
| **The deletion gate**, and the verification before a delete | it alone says what may be lost, and a delete is final. An automation may hold an original, add a condition, slow a run down or stop it. It never widens what may go |
| Every setting that widens or speeds a delete, listed below | only an admin says what may go, and how soon |
| An admin's list of originals to retire (`retireOriginals`) | it deletes with the policy off. An automation retires by `zae catalog retire due` alone, which takes only what the policy lets go, 50 originals at most in a batch, and no faster than `library.retire.rate`, which counts for all callers together. A stop, a pause, a withdrawal or the switch ends the batch before its next original |
| A hold the automation did not set itself | until a hold says who set it, an automation sets and releases none |
| What a replaced original may give up, and the decision on one (`decideSupersededOriginal`) | it is a delete |
| An admin's word on chapters that could not be read (`acceptChapterReads`) | it lets the gate go on without them |
| Giving a title another file, but for an addon an admin named for it | the old file goes |
| Removing a title, an extra, a version or a file | it is a delete. A version that was replaced goes by its setting, as today |
| Changing the master spec, the package's format or the profile that holds their figures | every player relies on them, and an original deleted under them does not come back |
| Which source is refused | the spec decides it |
| When a package counts as whole | a title would play broken, and its original could go |
| The catalog's tables | katalog-manager is their only writer |
| People's rights and rating caps | not the pipeline's |

The settings that widen or speed a delete. A new one joins this list with the
change that adds it:

| Setting | What it lets go, or how soon |
|---|---|
| `library.layout` | whether anything retires at all |
| `library.originals` | whether originals go by themselves |
| `library.retire.list`, `library.retire.list.maxAge` | whether an admin's list deletes, and how old its dry run may be |
| `library.retire.delay`, `library.retire.rate` | how soon after the package, and how many a minute |
| `library.verify`, `library.verify.maxAge`, `library.verify.new` | how thoroughly a version is checked before, how old that check may be, and whether new versions are checked |
| `library.trash.grace` | how long the trash keeps a file |
| `library.superseded.accept`, `library.superseded.delay` | what a replaced original may give up, and how soon it goes |
| `library.superseded.grace` | how soon a replaced version goes |
| `library.replace.clients` | which addons may give a title another file and have the old one go |

An automation may slow a run down below what these allow, by a smaller batch or
a lower rate of its own, or stop it, by the run's own actions and never by a
setting.

A check an automation would make before a delete belongs in the gate.

## What the server offers

All of it is katalog-manager's, for admins, in its GraphQL. What an automation
may call is marked.

| Operation | Does | An automation |
|---|---|---|
| `pipelineProfile(version)` | the profile now, or an older version: its options, when it was set, by whom, and which options the resource sets | reads |
| `pipelineProfiles` | the versions, the latest first | reads |
| `setPipelineProfile(expected, options)` | sets the options it is given and answers the new version. `expected` is the version the admin saw | refused |
| `decisionPoints` | each point: its outcomes, its default, the automation it is handed to, its deadline, how many titles wait there | reads |
| `openQuestions(point)` | the questions not answered yet | the point's own |
| `handPoint(point, automation)` | hands a point to an automation, or to none | refused |
| `answerQuestion(id, outcome, reason)` | answers one | the point's own |
| `waitingTitles(point)` | the titles that wait at a point: since when, the outcome, the reason, when it asks again | reads |
| `letGoOn(itemIds)` | lets waiting titles go on | refused |

The settings are `points.<point>.automation`, empty at first, and
`points.<point>.deadline`. katalog-manager's descriptor names `decisionPoints`,
`handPoint`, the topic `catalog.point.asked` and `answerQuestion` as the way to
its points, in the shape R.C34 sets; the page that hands a point over is
R.C38's, both in [Running the platform](../portal/operations.md).

The workers read the profile at `GET /api/analyze/profile`, and the analyzer
ends its run at `POST /api/analyze/items/{id}/ended`, both with the platform's
service account.

### From a terminal

katalog-manager declares these in its capability descriptor, once the change
each rests on is built:

| Command | Does |
|---|---|
| `zae catalog profile` | the profile's options, each with its value, its default and what sets it; `--version` an older one |
| `zae catalog profile set <option> <value>` | sets one option; asks first, and names what changes |
| `zae catalog points` | the decision points, as `decisionPoints` has them |
| `zae catalog points hand <point>` | hands a point to the automation `--to` names, or to none without it; asks first |
| `zae catalog points answer <id>` | the runner's: answers a question; a person is refused |
| `zae catalog waiting` | the titles that wait at a point; `--point` names one |
| `zae catalog waiting let-go <id>` | lets a title go on; asks first |

### In the console

- **The view processing** has two more parts: the profile, and the titles that
  wait at a point, with “let go on” for each.
- **The tab steps** of a title says at which point it waits, since when, why,
  and when the point asks again.

## Old and new side by side

An update replaces the server and the workers one after another, and either may
be the older one for a while. “First” is a release ahead of the other. A
change this table does not name touches no worker.

| Change | First | A new worker with an old server | An old worker with a new server |
|---|---|---|---|
| S.C2 | katalog-manager | the reason is ignored. What is no video would be taken for a copied one, whose package never comes: hence the order | the server takes the reason from the status and the error. What is no video has no end, as today |
| S.C4 | the workers, which read both topics | it gets item events alone and does what it does today | hence the order: it would miss each retry, encode asked for again and take-in. A trigger waits on its topic until a new worker reads it |
| S.C6 | the transcoder | the profile is not found: it runs with its environment, as today | without its options there is no profile yet, and setting one is refused. Later, a worker that reports no version is shown as not taken up yet |
| S.C7 | the analyzer and the packager | as S.C6. The analyzer's report is refused, and it goes on | as S.C6 |
| S.C8 | the schemas, then katalog-manager with the gate's reader, then the packager | the gate does not know the field and keeps the original: hence the order | the package names no profile: “not recorded” |
| S.C14 | the transcoder | it is never asked for the processor | it would encode on the graphics card again: hence the order |
| S.C17 | katalog-manager | no worker takes part. A new addon with an old server: `about` is refused as unknown, and it asks without | an old addon sends no `about` and is never told to wait |

## Changes

Every difference between the section As built and the target is one change in
the table. A change names where it is built, what is there today and the
target, with the section that sets it out; it is built as its row says, and
nothing else changes with it. Each change starts as proposed. A target that
starts with “Recommended” holds a choice that is the owner's, and names the
other choice last. A change that brings a topic names it in
`docs/extending/events.md`, for a broker that makes none by itself.

| No. | Change | Where | Today | Target | Status |
|---|---|---|---|---|---|
| S.C1 | The facts' schemas | Server | the item events have no published schema; the Avro records of the library in zaentrum/schemas describe events no service sends | Recommended: section Facts: zaentrum/schemas holds a JSON Schema for the envelope, the six item events as they are sent today, and each fact of the tables The end of a step and The other facts, with an example each and a check that a change only adds. Nothing in them asks for anything to be started. The other choice is Avro, as ADR-0005 has it: the facts are then binary, and an addon that reads the item events today needs a second reader. With JSON, ADR-0005 gets a note | built |
| S.C2 | A fact at the end of each step | Server, Docs | a step that succeeds is on the bus by its item topic; one that is skipped or failed for good is on none; the workers report an error's text and no code, and the transcoder reports nothing for what is no video | section Facts, The end of a step: katalog-manager publishes `catalog.step.ended` for each end of a step of a title or an extra, also for the results the workers report, written with the step's row and sent until the bus has it, with the outcomes and the reasons of the section Words. The analyzer, the transcoder and the packager report the reason's code in a new field, and the transcoder reports what is no video. katalog-manager first | built |
| S.C3 | Facts of originals, versions, scans and campaigns | Server, Docs | built in part: `catalog.original.settled`, `catalog.version.verified` and `catalog.scan.finished`; not built: `catalog.campaign.changed`, as no campaign has a state yet; an original retired is an event file in the title's folder; one that is held or kept, a version verified and a scan that ended are in the catalog alone | section Facts, The other facts: katalog-manager publishes `catalog.original.settled`, `catalog.version.verified` and `catalog.scan.finished`, as S.C2 does, and `catalog.campaign.changed` once it has campaigns that have a state. The event files stay as they are | approved |
| S.C4 | Triggers on topics of their own | Server, Operator, Docs | the chart names the item topics to the workers: the analyzer reads `item.enriched`, the transcoder `item.analyzed`, the packager `item.transcoded`; the workers send the next step's event themselves; a retry sends the item topic again; a hand-over that katalog-manager could not send is lost | section Triggers, after S.C2, in two steps. First the chart gives each worker its trigger topic beside the item topic, and the workers read both. A release later katalog-manager sends the four triggers, publishes `item.analyzed` and `item.transcoded`, and marks the item events as `milestone`; the item topics carry facts alone. A step that is due and was not sent is sent by the sweep. The extras' topics stay | approved |
| S.C5 | The new topics on the broker and in the docs | Docs | `docs/extending/events.md` lists the item topics as the contract and says a stage hands over by them | after S.C2 to S.C4: `docs/extending/events.md` describes the facts as the contract, says that the triggers are internal and that no stage hands over by an item topic, and has every topic a broker needs in one list. It says only what is built by then | approved |
| S.C6 | One pipeline profile, for the transcode first | Server, Operator | the transcoder's options are environment variables; a change needs a restart; nothing keeps what was set before; its report names the encoder in use alone, without the decoder and the settings for H.264 | Recommended: section The pipeline profile: the transcoder reports every option `transcode.*` it runs with, reads them from the profile at the start of each run, and reports its rules with the profile's version; the chart tells katalog-manager which options the resource sets; katalog-manager keeps the profile with its versions, offers `pipelineProfile`, `pipelineProfiles` and `setPipelineProfile`, and refuses an automation the last. The transcoder first. The first version is what the workers run with, and an option the resource sets cannot be changed in the profile. The other choice is that the profile replaces the resource's fields, which then go | proposed |
| S.C7 | The analysis, the order of languages and the retries in the profile | Server | the passes of the analysis have no switch but the lookup of intro times; the order of languages is the packager's environment; the retries and the timeouts are katalog-manager's environment; the analyzer reports no rules | section The pipeline profile, after S.C6: the options `analyse.*`, `package.languageOrder` and `retries.*`; the analyzer and the packager report theirs and read them at the start of each run, katalog-manager's sweep at each round. A pass that is switched off ends skipped, with the reason `switched-off`. The extras' two timeouts stay fixed. The workers first | proposed |
| S.C8 | A package says which profile made it | Server, Catalog console | no record says under which rules a package was made, and the schema of a package's record takes no further field; the catalog knows only the rules reported now | section The pipeline profile, after S.C6 and S.C7, in this order. zaentrum/schemas: `package.json` may name the profile's version of the transcode and of the package. katalog-manager: the deletion gate reads the field, the catalog keeps it, `Item.version` answers it, and the packager is given the transcode's. The packager writes it. The console: a title's page shows it, and “not recorded” for a version made before | proposed |
| S.C9 | The profile in the console and from the CLI | Catalog console, CLI, Server | no face shows or sets a step's options | sections What the server offers and Words: the view processing shows the profile, sets its options and lists its versions; katalog-manager declares `zae catalog profile` and `profile set` | proposed |
| S.C10 | Decision points | Server, Docs | what happens between two steps is code, and nothing can be asked | section Decision points, How a point is decided, after S.C4: katalog-manager has named points, the two settings of each, `decisionPoints`, `handPoint`, `openQuestions`, `answerQuestion`, `waitingTitles` and `letGoOn`, publishes `catalog.point.asked`, and declares `zae catalog points`, `points hand` and `points answer`. To hand a point over it needs the automations of zaentrum/zaentrum#760: R.C30 to R.C34. Without them it can be built, and every point takes its default. With nothing handed over each point does what the code does today. A point has 10 open questions at most, and a deadline counts from when its question is asked. No answer, one too late, an outcome not declared and an automation that is off, paused or not approved each take the default, or hold where a default would destroy; each has its test, and so have the eleventh question and a held title whose automation is withdrawn | approved |
| S.C11 | The point after enrichment | Server | a title the reference database does not know goes on under its file's name | section The points, After enrichment: the point `after-enrichment` with `go-on` and `hold-until-matched`, `go-on` by default. A lookup or an admin's match lets a held title go on, and so does the end of the automation that holds it | approved |
| S.C12 | The point before the first encode | Server | a new title's encode is on the topic at once, behind every title before it | section The points, Before an encode: the point `before-encode` with `now`, `later` and `with-priority`, `now` by default; katalog-manager keeps the line of every encode and sends the next title once the last one sent has begun, or has not within a minute | approved |
| S.C13 | The free-space floor on the first encode of a new title | Server | nothing looks at free space before an encode | Recommended: section The free-space floor on the first encode, after S.C12 and, of zaentrum/zaentrum#760, R.C34, R.C41 and R.C42, which build the floor automation, its marks and the word to the admins: handed `before-encode`, it answers `later` under the first mark and `now` above the second, and katalog-manager keeps the title waiting with the reason `below-floor`. A test holds each row of the section's table. ADR-0027 names the campaign, the take-over and an addon's taking for the floor; this adds the first encode. The other choice is that the first encode never waits for the floor, so that every title that arrived gets its package at once | approved |
| S.C14 | The point after a step failed for good | Server, Portal | the step waits for an admin, and nobody is told; an admin's retry does not look for a take-in | Recommended: section The points, After a step failed for good: the point `after-failure` with `try-again`, `try-on-processor`, `wait` and `tell-admins` and their limits, `wait` by default; the point asks after a take-in, and katalog-manager refuses another try, an admin's own retry too, while one waits or runs; the transcode trigger can ask for the processor for one run, which the transcoder has to know first; for `tell-admins` portal-api puts a notice into the admins' bell, one an hour at most, with the count. The other choice is `tell-admins` as the default, so that a failure is said without an automation | approved |
| S.C15 | Titles that wait, in the console and from the CLI | Catalog console, CLI, Server | a title that waits between two steps looks like one that is pending | sections What the server offers and Words: the view processing lists the titles that wait at a point and lets one go on; the tab steps says where and why a title waits; katalog-manager declares `zae catalog waiting` and `waiting let-go` | approved |
| S.C16 | A title goes on without a key for the reference database | Server, Docs | without a key in its environment katalog-manager does not read `item.discovered`: a new title stops after the scan and never plays from a package. A key saved in the settings starts it only after a restart with a key in the environment, while `docs/self-hosting.md` says that no restart is needed | Recommended: enrichment always runs. Without a key it ends skipped, with the reason `no-key`, and the title goes on as one without a match does, by the point `after-enrichment` once it is there; a key saved in the settings is used from the next title on. `docs/self-hosting.md` says so. The other choice is that a title waits until there is a key, and the console and the first-run checklist say that it does | proposed |
| S.C17 | An addon tells the catalog what a new file is before it has a place | Server, Docs | `takePlace` is told a new title's kind and size alone, and always answers at once; which place a handed-over file had is found by its size | section The storage of a new title, The addon's side, after L.C21: `about`, the answer `DECISION` with `askAgain`, and `place` in `POST /api/ingest`. `docs/extending/ingest.md` says how an addon asks, and asks again. While the point isn't there or isn't handed over, `about` changes no answer; a request without it is answered as today | approved |
| S.C18 | The point before a title gets its storage | Server | a setting of the storages alone says where a new title goes | Recommended: section The storage of a new title, after S.C10, S.C17 and zaentrum/zaentrum#946: the point `before-storage`, offered with several storages alone, the storages' names as its outcomes, today's rule by default, 30 seconds. A storage that is away or full is no answer, and today's rule follows. Tests: with nobody it is handed to every place is as before; each row of the section's tables; an automation that is paused, late or wrong, and the eleventh file, hold no file longer than the deadline; two files of one size asked for at once. The other choice is that a title waits for the storage the automation named until that has room, which can hold it for good | approved |
| S.C19 | A title says what chose its storage | Server, Catalog console, CLI | a title says which storage it is on, and not why | the same section, after S.C18, and Words: `Item.storageChoice` with the storage, what chose it and the reason; the tab steps shows them, and so does what `zae` prints of a title. A title from before says nothing | approved |
| S.C20 | Facts of a match and of a wrong file | Server, Docs | built in part: the schemas of `catalog.item.matched` and `catalog.file.wrong` are in zaentrum/schemas, with examples, katalog-manager sends `catalog.item.matched`, and `docs/extending/events.md` names it; not built: `catalog.file.wrong`, sent with K.C50; before it a match left no trace on the bus: `item.enriched` says that a title was enriched, not to what it was matched before; a file that is another movie is told to nobody | section Facts, The other facts: `catalog.item.matched` and `catalog.file.wrong`, their schemas in zaentrum/schemas first, with an example each; katalog-manager sends the first with K.C49 and the second with K.C50 ([the catalog console](./console.md)). `docs/extending/events.md` names both topics | approved |

## States

### A step of a title

The catalog's own statuses stay. What is new is where a step waits:

| State | When | What follows |
|---|---|---|
| pending | it is due and sent, or in the line | its worker starts it |
| asking | its point waits for an answer, or the title for its turn to be asked about | the outcome, or the default at the deadline |
| held | the point said `hold-until-matched` | a match, an admin, or the default once its automation is withdrawn, removed or switched off |
| later | the point said `later` | the point asks again at its time, or the default as for held |
| running | its worker reports | its end, or its timeout |
| retrying | it failed with an attempt left | the next run |
| done, skipped | it ended | the next step |
| failed | it failed with no attempt left | the point `after-failure`, then an admin |

### The profile

| State | When | What the server answers |
|---|---|---|
| not there yet | a worker has not reported all its options | no profile; setting one is refused with `PROFILE_NOT_READY` |
| first version | nothing was ever set | what the workers run with, set by “the platform” |
| set | an admin set an option | the new version |
| changed meanwhile | `expected` is not the version now | the refusal `PROFILE_CHANGED`; nothing is set |
| not taken up yet | a worker still reports an older version | which worker, and its version |

### A question

| State | When | What follows |
|---|---|---|
| open | asked, before its deadline | the first answer counts |
| answered | a declared outcome came in time | the outcome |
| run out | the deadline passed | the default |
| refused | the answer names an outcome the point does not offer, or another try while a take-in waits or runs | the default |
| dropped | the title was removed, or an admin let it go on | nothing |

### A place at the point `before-storage`

| State | When | What the addon is answered |
|---|---|---|
| asking | the question is open, or waits for its turn | `DECISION`, and when to ask again |
| given | an answer, or today's rule, named a storage with room | the storage and the folder |
| waiting | today's rule found no room, or the storage away | `NO_ROOM`, `STORAGE_AWAY` |
| over | nobody asked for 6 hours | asked for again, it is a new place, and a new question |

## Words

Every text this chapter adds. A face shows an attribute and its value, in
lowercase, and one word for each state. A number that is zero is shown as 0.

### Reasons

The code is in the fact, the text on every face.

| Outcome | Code | Text |
|---|---|---|
| `done` | `complete` | “complete” |
| `done` | `copied` | “video copied” |
| `skipped` | `no-match` | “no match” |
| `skipped` | `no-key` | “no key” |
| `skipped` | `nothing-found` | “nothing found” |
| `skipped` | `no-siblings` | “no other episode” |
| `skipped` | `not-video` | “not a video” |
| `skipped` | `switched-off` | “switched off” |
| `skipped` | `other` | “other” |
| `failed` | `file-missing` | “file missing” |
| `failed` | `file-unreadable` | “file unreadable” |
| `failed` | `disc-image` | “disc image” |
| `failed` | `refused` | “source not supported” |
| `failed` | `encode-failed` | “encode failed” |
| `failed` | `not-whole` | “package not whole” |
| `failed` | `timed-out` | “timed out” |
| `failed` | `lookup-failed` | “lookup failed” |
| `failed` | `other` | “other” |

A reader treats a code it does not know as `other`.

### The points and their outcomes

| Name | Text |
|---|---|
| `before-storage` | “before the storage”; its outcomes are the storages' names, as they are |
| `after-enrichment` | “after enrichment” |
| `go-on` · `hold-until-matched` | “go on” · “hold until matched” |
| `before-encode` | “before the first encode” |
| `now` · `later` · `with-priority` | “now” · “later” · “with priority” |
| `after-failure` | “after a failure” |
| `try-again` · `try-on-processor` · `wait` · `tell-admins` | “try again” · “try on the processor” · “wait” · “tell the admins” |

### In the console

| Where | Text |
|---|---|
| processing, the profile | the heading “profile” · “version” · “set” · “set by” · the columns “option” · “value” · “default” · “set by” · the values “profile” · “resource” · “default” · “save changes” · “cancel” · “versions” |
| processing, the profile's options | “detectors” · “keyframe picture” · “encoder” · “decoder” · “quality” · “caps” · “ladder” · “extras' ladder” · “language order” · “attempts” · “first wait” · “longest wait” · “timeouts” |
| processing, titles that wait | the heading “waiting” · the columns “title” · “point” · “status” · “reason” · “since” · “next check” · the statuses “asking” · “held” · “later” · “let go on” · with none: “waiting” “0” |
| a title, steps | “status” “later” · “point” “before the first encode” · “reason” “below the floor” · “since” · “next check” |
| a title, steps, its storage | “storage” “fast” · “chosen by” “default” · “automation” and its name · “folder” · “answer” “fast” · “reason” “storage away” · “no room” · “not offered” · “no answer” · “other folder” |
| a title, files | “profile” “12” · “profile” “not recorded” |
| reasons an automation gives | `below-floor`: “below the floor” · any other as the automation wrote it, 80 characters at most |
| the admins' bell | “failed steps” “3” |

### Refusals

| Code | The sentence |
|---|---|
| `PROFILE_CHANGED` | “The profile was changed meanwhile. Read it again.” |
| `PROFILE_NOT_READY` | “The workers have not reported their options yet.” |
| `PROFILE_VALUE` | “This value is not allowed for “caps”.” |
| `PROFILE_RESOURCE` | “The platform's resource sets this option.” |
| `ADMIN_ONLY` | “Only an admin can do this.” |
| `POINT_NOT_YOURS` | “This point is not handed to this automation.” |
| `QUESTION_CLOSED` | “This question is already decided.” |
| `OUTCOME_UNKNOWN` | “This point has no outcome “maybe”.” |
| `TAKE_IN_RUNNING` | “This title is being taken in.” |
| `NOT_WAITING` | “This title is not waiting.” |

### The commands

| Command | Text |
|---|---|
| `zae catalog profile` | “version” · “set” · “set by” · the columns “OPTION”, “VALUE”, “DEFAULT”, “SET BY” |
| `zae catalog profile set` | the question's line “sets caps in the pipeline profile; titles encoded from now on follow it” · the plan's fields “option”, “now”, “then” · “profile version 13” |
| `zae catalog points` | the columns “POINT”, “HANDED TO”, “DEFAULT”, “DEADLINE”, “WAITING” · a point not handed over: “—” |
| `zae catalog points hand` | the plan's fields “point”, “now”, “then” · “handed to” |
| `zae catalog points answer` | “answered” |
| `zae catalog waiting` | the columns “ID”, “TITLE”, “POINT”, “STATUS”, “REASON”, “SINCE”, “NEXT CHECK” · “0 titles waiting” |
| `zae catalog waiting let-go` | “lets Big Buck Bunny go on” · “Big Buck Bunny goes on” |
