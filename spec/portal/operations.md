# Running the platform

This page specifies how the people who run zaentrum are told that something
is wrong, how the platform sends mail, how its databases are backed up,
restored and moved to another machine, how an admin sees what takes the
room on its volumes, how every service declares what an admin does as
commands of the CLI, and how an automation decides what happens between the
platform's steps. It covers the platform's resource, the operator,
portal-api, the catalog's writer, the portal's pages and the CLI. The pages
for the platform's parts, its logs, its events, its database and the support
bundle stay as they are built, but for where the database page reads the
catalog's tables: through the catalog's own service.

The section As built describes what the platform does today. The sections after it are
the target, and the section Changes lists every difference between the two as a numbered
change. Only a change the owner has approved is built, one change at a time; anything no
change names stays as it is built.

## Purpose

Somebody runs zaentrum for a household: most often one person, an admin, who
is seldom a developer of any part of it. This page is for what that person
needs once the platform is installed: to learn of a failure without looking
for it, to have the platform send the few mails a household needs, to know
that the databases are backed up and how to get them back, to take the
platform to another machine, to see what fills its volumes, and to change what
the platform does between its steps without waiting for a release.

It serves the goal [Run it oneself](../goals/README.md#run-it-oneself), and
through it every goal that needs a platform that runs; the section Automations
serves [Make it one's own](../goals/README.md#make-it-ones-own). Six qualities
of the goals are measured by what this page specifies:

| The platform has to | Today | With this page |
|---|---|---|
| tell whoever runs it of a failure before the household notices | five alerts, in the portal's bell for admins, on its alerts page and, where mail is set up, by mail | a sixth alert, an automation that stopped, within 15 minutes (built, in no release yet) |
| be back after a dead disk, with little lost | the bundled databases restore into another install of the same version or a newer one (a release before v0.7.0 needs the old install's Secrets); the sets and the library's files are copied by hand | a backup restores into any install of its version or a newer one, from the portal and the CLI |
| lose nothing of the library | the databases: up to a day; the files: what their storage keeps | the same, said on a page: where the backups are, how old the newest is, and what only the library's own storage keeps |
| never be left broken by an update | it checks itself after each update; the way back from one is by hand, [documented for a cluster](../../docs/backups.md#undo-an-update) | an alert when an update fails; in a cluster a backup before each update, and the way back in the documentation. On one machine the updater of [Installing and updating](../platform/install.md) undoes it |
| keep its library within its storage | a volume 90 % full raises an alert; nothing stops what fills it | under a floor the admin sets, the automations that add to the library are paused, and the admins are told (proposed) |
| let what happens between the steps be changed on the installation | rates and windows are settings, and an automation of the installation's own calls the services' commands by hand or on a schedule (in no release yet); order and conditions are code | every decision point, and the automations the platform ships (proposed) |

It answers five [expectations](../capabilities/expectations.md#run-it-oneself):
to back up and restore, to move the server to another machine, to be told when
something is wrong, to see how much room the library takes and, in part, to
reach people outside the app. Three decision records carry the reasons:
[ADR-0019](../../docs/adr/0019-mail-and-alerts.md), mail and alerts,
[ADR-0020](../../docs/adr/0020-backup-restore-and-moving.md), backup, restore
and moving, and
[ADR-0027](../../docs/adr/0027-automations-between-the-steps.md), automations.

## As built

This section says what the platform does as of 22 November 2026; its pages and
commands, its mail, its backups and restores, what the portal and the CLI show
of them and of the volumes, and another machine, as of 22 December 2026; its
alerts and what it does between its steps, as of 29 December 2026, as the code
of each repository's main branch has it.

### The pages and commands for running the platform

The portal's settings group has eleven tiles, for admins alone
([home page](./home.md)). Nine of them are for running the platform:

| Page | Address | What it does | Its routes in portal-api |
|---|---|---|---|
| operator | `/portal/operator` | the platform's version, phase, channel and update mode; every part with its image, replicas, state and restarts; scale and restart; apply an update; the self-check's result and **verify now**; the operator's own controller | `GET` and `PATCH /api/portal/operator`, `POST /api/portal/operator/apply-update`, `POST /api/portal/operator/verify`, `POST /api/portal/operator/instances/{name}/scale`, `POST /api/portal/operator/instances/{name}/restart` |
| mail | `/portal/mail` | the mail server, the sender, the further addresses for alerts and whether alerts are mailed; a test mail; remove the settings | `GET`, `PUT`, `PATCH` and `DELETE /api/portal/mail`, `POST /api/portal/mail/test` |
| alerts | `/portal/alerts` | what is watched, with its thresholds and what the status says now; **save**; the alerts of the last 90 days | `GET /api/portal/alerts`, `PATCH /api/portal/alerts/settings`, `POST /api/portal/alerts/{id}/read`, `POST /api/portal/alerts/read-all` |
| backups | `/portal/backups` | the last backup, where the backups are, the schedule and how many are kept; **back up now**, **settings**, **look again**; each backup with **restore**; the last restore | `GET` and `PATCH /api/portal/backups`, `POST /api/portal/backups`, `POST /api/portal/backups/look`, `POST /api/portal/backups/{name}/restore` |
| storage | `/portal/storage` | the volumes, what the library takes, the databases and the largest titles; **measure now** | `GET /api/portal/storage`, `POST /api/portal/storage/measure` |
| logs | `/portal/logs` | a part's container logs, credentials scrubbed, as they come or as a file | `GET /api/portal/debug/pods`, `GET /api/portal/debug/logs` |
| events | `/portal/events` | the event bus's topics and consumers, and the latest events | `GET /api/portal/debug/kafka/topology`, `GET /api/portal/debug/kafka/events` |
| database | `/portal/database` | seven chosen tables of the catalog's and the portal's databases, read-only; portal-api reads the catalog's four from the catalog's database itself | `GET /api/portal/debug/db/tables`, `GET /api/portal/debug/db/rows` |
| export | `/portal/export` | a support bundle as one file, credentials scrubbed | `GET /api/portal/debug/support-bundle` |

The first-run checklist, “Set Up Your Server”, stands on the home page for
admins until one marks it done. It has five steps: Metadata, Library,
Processing, Devices and People, and under them the line “Moving from another
machine?” with **restore from a backup**, which opens the backups page. The
bell in the top bar holds notices, what an addon tells one person, and for an
admin the platform's alerts above them.

The CLI, `zae`, does the same from a terminal: `zae platform status`,
`controller`, `update`, `restart`, `scale` and `verify`, `zae setup`,
`zae debug logs`, `events` and `bundle`, and `zae doctor`, which checks an
instance from outside. It reaches the platform through portal-api's routes
with a sign-in of its own; it never talks to the cluster.

`zae backup restore` is compiled in too: it lists the backups and restores
one.

Beside these compiled-in commands `zae` runs the commands a service declares
in its capability descriptor ([the CLI](../../docs/extending/cli.md)).
portal-api declares, in version 2 of it, the registry's apps, spaces, tiles and
slot rows, the addons' contributions to the apps, people, notices, mail, the
alerts, the backups and the storage (`zae portal …`); katalog-manager declares
the catalog's titles, rules, processing and activity (`zae catalog …`). No
command shows the database page's tables, and none covers the catalog's
settings, its libraries, scans and collections, or a title's pages from its
matches to its extras.

The backups page and `zae portal backups` show the backups, the storage page
and `zae portal storage` the volumes, and the mail page and `zae portal mail`
set mail up and send the test mail. The alerts page and `zae portal alerts`
show the alerts, and when the platform's own certificate ends.

### Mail is set up in the resource, by hand or from its page

- **The platform's resource names the mail server.** `spec.mail` holds the
  server, the sender, the Secret with the password and who alerts go to
  ([the settings](#the-settings)). The operator gives them to portal-api, has
  the realm job write them into the bundled realm, and says `NotSetUp`,
  `SecretMissing` or `Configured` in the condition `Mail`. The mail page and
  `zae portal mail set` write `spec.mail` and the password's Secret through
  portal-api; an admin may write both by hand.
- **portal-api sends the platform's mail:** the test mail, invite links and
  alerts. While mail is not set up nothing is sent. The mail page's words for
  that state say that alerts show in the bell only.
- **An invite goes by mail, or is handed over by hand.** An admin adds a person
  on the People page; the field **email** is optional. Where mail is ready and
  the person has an address, **add person** and the question before a new link
  have the switch **send the link by mail**, on at first. The page then shows
  the invite link once, in a dialog, with “Send Mia this link. With it they
  choose their own password, then sign in on any app with their username.”,
  **copy invite link** and what became of the mail
  ([people and addresses](#people-and-addresses)). The link works once, for 7
  days (`PORTAL_INVITE_TTL`).
- **A forgotten password needs mail, or an admin.** The chart's realm is made
  with the password reset off; the realm job switches it on where mail is set
  up and off where it is not. With it the sign-in page shows “Forgot
  password?”, and the bundled identity provider mails the link to the
  account's address; an account without an address gets none until one is set,
  on the People page or on the identity provider's account page. Without it the
  page says “Forgot your password? Ask an admin for a
  new invite link.”, and the admin makes one on the People page.
- **The first admin has a placeholder address**, at the domain
  `zaentrum.local`, from the realm's import.
- **The repository `notifications` is an idle scaffold.** Its README calls it
  a service that hands pushes to Apple's and Google's push services and to
  browsers. Its server answers a health check and a metrics route and nothing
  else; every sender in it returns “not implemented”. The operator's chart
  does not hold it, and no other repository names it.

### What is known, and who is told

The operator writes what it knows into the status of the platform's resource,
every 30 seconds:

| In the status | Says |
|---|---|
| `phase` | `Reconciling`, `Progressing`, `Ready`, `Degraded` when a rollout has given up, `Restoring`, `Error` |
| `components[]` | each part's name and image, whether it is ready, since when it is not (`notReadySince`), and whether its rollout has given up (`stalled`) |
| the condition `Ready` | why not: `ComponentsNotReady`, `RolloutStalled` with the parts' names, `Restoring` |
| `verification` and the condition `Verified` | the self-check after each update and on request: the checks of `zae doctor` from outside. Its check `tls` warns when the certificate it is served ends within 14 days |
| the condition `TLS` | how the hosts are served. With a certificate of the platform's own, the date it ends on is inside the sentence |
| `certificate` | with a certificate of the platform's own: when it ends (`notAfter`) and the names it is for |
| the condition `Mail` | whether mail is set up: `NotSetUp`, `SecretMissing` or `Configured` |
| `backup` and the conditions `Backup` and `Restore` | the newest dump, the last failure, the dumps kept, the backup that runs, the request answered last, and where a restore stands |
| `currentVersion`, `availableUpdate` | the version applied, and a newer one on the channel |

The portal's operator page shows the phase, the parts and the self-check, the
backups page `status.backup`, the storage page `status.storage`, and the
alerts page when the certificate ends (`status.certificate.notAfter`).
The resource holds the thresholds of the five alerts (`spec.alerts`), each
refused outside its range. portal-api reads the status every 60 seconds,
starts and ends the five alerts by them, and a sixth, an automation that
stopped, by its own run log; it keeps them 90 days and mails them to
the admins by the rules of section Alerts. The portal shows them in every
admin's bell, above the notices, and on the alerts page; `zae portal alerts`
lists them. A notice is another thing: it comes from an installed addon, is
for one person, and cannot be addressed to the admins. What an automation tells
is for every admin: portal-api keeps it and answers it, and the bell doesn't
show it yet.

What the operator may read in a cluster is what its role gives it: it reads
and writes Deployments, Jobs, CronJobs, Secrets, ConfigMaps and claims, and
it reads pods. So it knows the size a claim asks for and the size it is bound
to, and it reads the certificate's Secret on every pass. It holds no
permission on nodes. How full a volume is, only its node knows, and the
operator cannot ask it. So it has each volume measured by a short job that
mounts it read-only, every hour and when the annotation
`zaentrum.io/storage-request` asks: `status.storage` holds each claim's size,
what is free and its filesystem's id, and the size of each database;
`status.backup.sets` lists the sets on the backups' claim; the condition
`StorageMeasured` says what was found. The storage page and
`zae portal storage` show the volumes and the databases, the backups page the
sets.

### Backups and restoring today

- **What is backed up.** Where the bundled Postgres keeps its data on a
  claim, as every new install does, a scheduled job dumps the four platform
  databases while the platform serves: `chino` (watch progress, history,
  watchlists and likes), `katalog` (the catalog), `keycloak` (the bundled
  identity provider: accounts, password hashes, roles, clients) and `portal`
  (the registry, addons, invites, notices, the setup mark).
- **When.** Every day at midnight (`spec.backup.schedule`, `@daily`), in the
  zone `spec.backup.timeZone` names, a name of the time zone database; without
  it in the time zone of the cluster's controller manager. A run that was
  missed while the cluster was down still runs within six hours.
- **On request.** The annotation `zaentrum.io/backup-request` on the
  platform's resource, with a value not yet answered, starts one backup from
  the schedule's own job once no backup and no restore runs. Where the
  platform makes no backups it is refused.
- **Before an update.** Where backups are on, the operator makes a backup
  before it applies another version than the one that runs, and applies the
  update when the backup has ended. A backup that still runs after 30 minutes
  is stopped, and the update is applied at 35 minutes at the latest. A failed
  backup does not stop the update; the condition `Backup` says so. A
  one-machine install is no exception since v0.6.5: no updater there keeps a
  copy of the databases' files yet
  ([installing and updating](../platform/install.md), I.C16), so this backup
  is the only one made before its update.
- **Where.** A dump is a directory on the claim `backups` (`spec.backup.size`,
  5Gi; or an existing claim named in `spec.backup.claimName`), named after the
  moment it began, in UTC, such as `2026-11-15T00-00-05Z`. It holds
  `globals.sql` (the database's roles but the superuser), one file for each
  database in pg_dump's custom format, and `SHA256SUMS`. The newest 7 stay
  (`spec.backup.retention`). The claim is kept when the platform is deleted.
- **What a set says of itself.** Each set also holds `backup.json`, listed
  in `SHA256SUMS`: the platform's name, uid and version, the operator's
  version, the databases, the resource's `spec` as it was, the names of the
  Secrets it refers to, never a value, and the addons ([the set](#the-set)).
  A set made before that, or in an install without the operator, has none.
- **What the status says.** `status.backup` has `lastSuccess`, `lastDump`,
  `lastFailure`, the names of the `dumps`, the last `job`, the job of a backup
  that runs (`running`) and the request answered last (`request`). The condition
  `Backup` is `Succeeded` with the dump's size and the claim's free space,
  `Failed` with the run's reason, `Disabled`, or `Scheduled` before the first
  run. It has `schedule`, the schedule the CronJob runs.
  Where the schedule has a zone, it also has `timeZone`, the zone the
  schedule is read in, and `nextRun`, when it is next due, in UTC (an `@every`
  schedule has none); `timeZoneRefused` says why `spec.backup.timeZone` is not
  that zone. The backups page and `zae portal backups` show them: the zone
  beside the schedule's time, the next backup and, where a zone is refused, the
  reason. Without a zone the time is the cluster's; a schedule that names its
  own zone is read in that one. While a zone is refused, the CronJob, where it
  exists already, keeps the schedule and zone it has: the page and `zae` show
  that schedule, as `status.backup.schedule` names it, and apart the one of the
  resource that waits. A cluster whose CronJobs take no time
  zone is the exception: there the new schedule runs.
- **Where nothing is backed up.** An install whose Postgres still runs on a
  volume that goes with its pod, and an install with external databases
  (`databases.mode: external`).
- **Restoring.** The annotation `zaentrum.io/restore-request` on the
  platform's resource, with a dump's name, asks for one restore. The operator
  stops every part that uses the database, portal-api and the identity
  provider among them, and suspends the backups; a job makes sure the dump is
  whole and refuses it otherwise, changing nothing; it recreates each
  database; with the bundled identity provider it then brings the provider in
  step with this install, the provider still stopped: its own admin, the
  `zaentrum-manager` client, and the accounts whose password the platform
  keeps in a Secret and nobody has changed get this install's
  ([what a restore does](#what-a-restore-does), step 6); the parts start
  again and the realm job runs over the restored realm. The phase is
  `Restoring` meanwhile and the platform is down. `status.backup.restore` and the condition `Restore` say where it stands:
  `Stopping`, `Running`, `Succeeded`, `Failed` or `Refused`. Before
  anything stops, the operator holds the set to the version that runs
  ([the version rule](#the-version-rule)): a set made by a newer release is
  refused, and so is one whose version cannot be compared, unless the
  annotation `zaentrum.io/restore-any-version` names it. A set that is not
  listed in `status.backup.sets` is read from the claim first. The restore
  refuses a dump that holds any file besides the roles, the four databases,
  the checksums and `backup.json`.
- **Who can do it.** An admin, on the backups page or with
  `zae portal backups` and `zae backup restore`, and whoever may change the
  resource with `kubectl`. Where nobody can sign in, only the resource.
- **What a dump leaves out.** The platform's Secrets, the library's files,
  the event broker's log and the cache.

### Another machine

A set restores into a new install of the same version or a newer one
([moving](../../docs/moving.md)): the sets are brought along on their claim or
copied into the new install's own, the library's files by the tools of their
storage, and the restore is asked for as any other. The new install keeps its
own Secrets: with the bundled identity provider the restore brings the provider
in step with them, people keep the passwords the set holds, and the whole
self-check then passes, as a test in the operator runs it, over containers that
stand in for a cluster. This is since v0.7.0: up to v0.6.9 the platform's six
generated Secrets of the old install have to be applied in the new namespace
before the resource.

The one-container install keeps all three claims in one Docker volume. Its
documentation tells the admin to copy the dumps and the Secrets off the
machine by hand. A container that is replaced starts an empty platform,
unless it was started on a named volume under a fixed host name
([persistence](../../docs/self-hosting.md#persistence)).

Once an admin of the new install has signed in, a set is restored there from
the backups page or with `zae backup restore`. Neither lists nor restores
anything on the first run, before that (R.C17).

### Room

- The catalog keeps, for each title, the size of its originals on disk and
  the size of its package, and for each extra the size of its file and of its
  package. The catalog console's list shows a title's two sizes, and its
  rules report adds them up for the titles that break a rule. The catalog adds
  up the library (R.C20), and the storage page shows the totals and the largest
  titles.
- Besides the operator's measuring job, the packager asks a filesystem how
  much room is left, for its temporary folder, and the backup's run, for the
  backups' claim: the `Backup` condition repeats that figure in its sentence.
- The first-run checklist names the claim and the folder of the library, not
  their size.

### The library's files and the catalog

- A library is in one of two layouts, by the catalog's setting
  `library.layout`: `legacy`, the default, or `v2`. Only in the `v2` layout
  does each title's folder carry its record: its identity, its texts and
  images as the catalog last wrote them, its sources, versions and packages,
  each with checksums ([the record](../../docs/library/record.md)).
- A scan reads no record. It walks one folder, the arrivals in the `v2`
  layout, and takes every video and audio file it does not know by its path
  or its size and hash as a new title. Over an empty catalog it brings back
  the titles whose originals are still in that folder, as new titles to be
  packaged again; it finds no package.
- A rebuild of the catalog from the records is a tool of the schemas
  repository, which the migration to the `v2` layout uses to compare a tree
  with the catalog. Nothing in the platform starts it: no command, no route,
  no screen.
- What the record does not hold, by the catalog's code: a title's age rating,
  the single fields a person locked, a hold on an original, track languages
  set by hand, a chosen subtitle default, the catalog's settings and rules,
  and the log of what was deleted. The accounts, the watch history and the
  lists are in other databases and in no file of the library.

### What happens between the steps

- **An installation can have automations of its own**, where
  `spec.automations.enabled` is on, once an admin has approved them. portal-api
  runs them, by hand or on a schedule: they call commands of portal-api and
  katalog-manager with a pass of their own, choose by what was answered, wait
  for a time, and tell the admins. A flow may loop over a list and run
  branches side by side, and run another automation inside itself; an automation
  may start when another's run failed, and a failed run is run again from a step
  (all in no release yet). The portal's pages list them, show each with
  its runs and each run with its steps, make a new one, change a draft as a
  drawing, a list and code, publish it, test it without changing anything, and
  approve, start, pause, resume, copy and remove them.
- **The platform ships none**, and no service asks one: what follows a step is
  code of the service that takes the step before or after.
- **A fact starts one, and so does a failed run** (in no release yet). The
  portal-apis read the topics of the facts that automations name, together, as
  one consumer group.
- **The events page reads the bus for itself**: the latest 500 events, in
  memory. Its place in the bus is kept for each pod: one that starts again goes
  on from there, a new one begins at the bus's end and never reads what passed
  before.
- **Free space is measured and nothing acts on it.** The volumes' figures are
  in the resource's status, every hour; they raise the alert and pause
  nothing.
- **No model is asked anything**, and no addon can say it reaches one.

## Mail

Mail is the platform's one way to reach somebody outside its apps. It goes
through an SMTP server the admin names. Without one the platform sends
nothing, everything else works as today, and each screen that would have sent
a mail says so.

### The settings

Mail is set in the platform's resource, with the same names in the chart's
values:

| Field | Values | Default |
|---|---|---|
| `spec.mail.host` | the name of an SMTP server | none: no mail is sent |
| `spec.mail.port` | 1 to 65535 | 587 with `starttls`, 465 with `tls`, 25 with `none` |
| `spec.mail.encryption` | `starttls`, `tls`, `none` | `starttls` |
| `spec.mail.from` | the sender's address | none; the resource is refused when `host` is set and this is not |
| `spec.mail.fromName` | the sender's name as a mail program shows it, at most 60 characters | `zaentrum` |
| `spec.mail.user` | the name the platform signs in to the server with | none: it does not sign in |
| `spec.mail.secretName` | a Secret in the platform's namespace with the key `password`, the password of `user`; a name a Secret can have | none; the resource is refused when `user` is set and this is not |
| `spec.mail.alertsTo` | at most 10 addresses that get every alert mail | none |

Mail is **set up** when `host` and `from` are set. The operator then:

1. gives portal-api the settings as environment variables
   (`PORTAL_MAIL_HOST`, `PORTAL_MAIL_PORT`, `PORTAL_MAIL_ENCRYPTION`,
   `PORTAL_MAIL_FROM`, `PORTAL_MAIL_FROM_NAME`, `PORTAL_MAIL_ALERTS_TO`,
   `PORTAL_MAIL_USERNAME` from `user`, `PORTAL_MAIL_PASSWORD` from the Secret,
   and `PORTAL_MAIL_SECRET`, the Secret's name, so that portal-api can tell a
   password that changed without reading any Secret), and starts portal-api
   again when one of them changes or the Secret named appears. The
   platform's public address (`PORTAL_PUBLIC_URL`), which the links in a mail
   start with and the issuer of an addon's pass names
   ([chino, chapter 19](../chino/addons.md#1942-the-pass)), is given always,
   mail or not;
2. with the bundled identity provider, has the realm job write the server,
   the port, the encryption, the sender, the user and the password into the
   realm's mail settings, and switch the realm's password reset on; without
   mail the job clears them and switches the reset off. The job reads the
   realm's mail settings as they are after that step and switches by them: on
   while they name a server, off while they name none. The chart's realm is
   made with the reset off, so a new platform offers none before the job has
   run. The job runs again when the mail settings change and when the Secret
   named appears. Each of its writes changes what it names and leaves every
   other setting of the realm at the value it had, one set in the identity
   provider's console among them. The realm's mail settings alone are the
   platform's: a write replaces them whole;
3. says in the condition `Mail` where it stands: `NotSetUp`, `SecretMissing`
   when the Secret named is not there or lacks its key, or a user has none
   named where the resource's rule did not run, `Configured`. While the Secret
   is missing the realm's mail settings stay as they were, and the password
   reset with them: on where a server is still in the realm, off where none
   is.

The user's name is in the resource, where an admin can read it; the password
alone is in the Secret, which portal-api writes and never reads. A change of
the password is a new Secret with a new name. The password kept is the one of
the server, the port and the user it was typed for: a save through portal-api
that changes one of them, or makes the encryption weaker, brings it again
(section The mail page).

Mail is **ready** once the condition is `Configured` and the portal-api that
answers runs with the settings, with the password where a user is set, and
with the public address. A link in a mail
and the platform's name in it come from the public address alone, never from
the request that asked for the mail: a portal-api without a full public
address, a scheme and a host, sends none. Where portal-api cannot read the
resource it sends no mail either, and gives the cluster's refusal as the
reason.

A platform that the operator does not run has no resource. There mail is set
up when the server, the sender and the public address are in portal-api's own
settings, and it is ready with that.

### What is sent

| Mail | Sent by | To | When |
|---|---|---|---|
| an invite | portal-api | the address of the person's account | an admin adds the person, or makes them a new invite link, with **send the link by mail** on |
| a password reset link | the bundled identity provider | the address of the person's account | the person asks for it on the sign-in page |
| an alert, and its end | portal-api | every admin who has an address, and the addresses of `spec.mail.alertsTo` | an alert starts or ends (section Alerts) |
| a test mail | portal-api | the address the admin names | **send test mail** on the mail page |

Nothing else is sent. What an addon tells a person stays in the bell.

Every mail portal-api sends is plain text in UTF-8, to one address, with the
headers `From`, `To`, `Subject`, `Date`, `Message-ID` and
`Auto-Submitted: auto-generated`. The password reset has the identity
provider's form: one mail to one address, with a text part and an HTML part
that carry the same lines, a paragraph each, the link in the HTML part marked
`rel="nofollow"`, and no `Auto-Submitted` header. No mail carries a picture
or anything that reports whether it was opened. The words are in the section
Words.

An **address**, wherever one is typed or set, is one bare address of at most
254 characters: no name, no angle brackets, no line break, and a domain that
is a host name of at least two parts. Its letters are ASCII. An address with
accented or non-Latin letters is refused, because not every mail server
carries one.

### Sending

- portal-api opens one connection for each mail: 10 seconds to connect, 30
  seconds in all.
- With `starttls` the server has to offer encryption after the greeting; a
  server that does not is refused, never spoken to in the clear. With `tls`
  the connection is encrypted from the start. With `none` nothing is
  encrypted, and the mail page warns. The server's certificate is checked
  against the authorities the image trusts; there is no setting to skip the
  check.
- portal-api signs in when a user is set, and only then.
- An admin may name any server portal-api can reach, one on the home network
  or inside the cluster among them. portal-api speaks SMTP to it and nothing
  else, and of its answer it repeats only an SMTP reply, 300 characters at
  most.
- The identity provider sends its own mails, the password reset among them,
  through the same server. With `tls` they are encrypted as the platform's
  are. With `starttls` the identity provider asks for encryption and goes on
  without it where the server offers none: it cannot be told to refuse. The
  mail page says so beside “STARTTLS”, and “TLS from the start” is the value
  to choose where the mail server has it.
- An invite and a test mail are sent while the admin waits: the answer says
  whether the server took the mail, and why not. An alert mail that fails is
  tried again after 5 minutes, three times in all, and then given up.
- portal-api writes into its log that a mail of a kind was sent or refused,
  never an address and never the text.

### People and addresses

A person's address is the address of their account in the identity provider.
One address belongs to one account.

- **On the people page** the form to add or change a person has the field
  **email**, optional. portal-api refuses an address another account has, and
  one that is not an address. An account that administers the identity
  provider itself is changed in the provider's console, as today, its address
  included.
- **A person's own address** is theirs to set on the identity provider's
  account page ([people](./people.md)). The mail page links the admin who is
  signed in to it. An account the people page does not change, such as the
  first admin's of an install made with one, gets its address there.
- **A placeholder address**, one at the domain `zaentrum.local` as the
  realm's import gave the first admin, counts as no address: nothing is
  mailed to it, the people routes answer its account without an address, and
  the form refuses one that is typed. The identity provider does not know it
  for one: a password reset asked for such an account is handed to the mail
  server, which cannot deliver it.
- **With an external identity provider** the platform keeps no addresses.
  Invites and password resets are the provider's own, and alert mail goes to
  `spec.mail.alertsTo` alone.

When an admin adds a person, or makes them a new invite link, the dialog has
the switch **send the link by mail**. It is shown when mail is ready and the
person has an address, and it is on at first. portal-api then sends the
invite and still answers the link, which the page shows once, as today.

| Route | Takes | Answers |
|---|---|---|
| `POST /api/portal/people` | as today, and `email` (optional), `sendInvite` (true or false, default false) | as today, and where `sendInvite` is true `mail`: `sent`, `not-set-up`, `no-address` or `failed`, with `mailError`, the reason: its code, its values and its sentence, when it failed |
| `PATCH /api/portal/people/{id}` | as today, and `email`; an empty one removes the address | the person |
| `POST /api/portal/people/{id}/invite` | `send` (true or false, default false) | the link as today, and where `send` is true `mail` and `mailError` as above, and `email`, the person's address, where they have one (amended on 22 December 2026, the owner) |

### The sign-in page

With mail ready and the bundled identity provider, the sign-in page shows
“Forgot password?” as today. It leads to the identity provider's own page,
which mails a link that works for the realm's time for such a link: 5
minutes today. The mail names the time the realm has, so it stays true where
somebody changes it. Without mail the page shows no link, and under the
form: “Forgot your password? Ask an admin for a new invite link.”

The pages after “Forgot password?” are the identity provider's own, in its
words and under the realm's name: the one that asks for the username or the
address, and the one that answers “You should receive an email shortly with
further instructions.” for every account. The chart words the sign-in page
and the mail, not them.

### The mail page

The settings group gets a tile, **mail**, “Mail server, and what is sent”,
which opens `/portal/mail`. The page is a form in four parts:

1. **server**: the fields **server**, **port**, **encryption** (the design
   system's select: “STARTTLS”, “TLS from the start”, “none”), **user** and
   **password**. The password is never shown: once one is kept the field is
   empty with “A password is kept. Type a new one to replace it.” under it.
   As soon as the form names another server, port or user than the saved ones,
   or a weaker encryption, and has a user, the line reads “needed for a new
   server” instead, and **save** asks for the password before it sends.
   While “STARTTLS” is chosen and the platform runs the identity provider,
   the hint under **encryption** reads “A password reset mail goes out
   unencrypted if the mail server offers no encryption. Choose TLS from the
   start where the server has it.”
2. **sender**: the fields **address** and **name**.
3. **what is sent**: three rows, “Invite links”, “Password reset links” and
   “Alerts”, each with one sentence, and the design system's switch **mail
   alerts** on the third (`spec.alerts.mail`).
4. **alerts go to**: a table with the columns **who** and **address**: every
   admin whose account is enabled, with their address or “no address”, then
   the further addresses.
   Under it are the link **change your address**, which opens the identity
   provider's account page for the admin signed in, and the field **further
   addresses**, which takes up to 10.

The buttons are **save** (emphasized), **send test mail** (standard) and
**remove mail settings** (quiet). **send test mail** asks for an address in a
dialog, with the admin's own filled in. **remove mail settings** asks first,
in a dialog with a danger button.

**save** writes the settings into the platform's resource. A new password is
written into a new Secret, which the resource then names, the way an addon's
secret values are kept. portal-api labels that Secret `zaentrum.io/mail`, and
the operator removes one with the label that the resource has not named for
10 minutes, counted from when the operator first sees it unnamed; a restart of
the operator starts the count again. The page says “Applying the settings…” until mail is ready,
about a minute.

| Route | Does |
|---|---|
| `GET /api/portal/mail` | the settings without the password, `passwordSet`, `setUp`, `ready`, `secretMissing` (the condition `Mail` says so), `runByOperator` (false where the operator does not run the platform), `identity` (`bundled` or `external`), `alertMail`, and `recipients`: each admin's name and address, and the further addresses |
| `PUT /api/portal/mail` | takes `host`, `port`, `encryption`, `from`, `fromName`, `user`, `password` (left out: the one kept stays, for the same server, as said below) and `alertsTo`; answers the resource's new generation |
| `PATCH /api/portal/mail` | R.C24: takes the fields `PUT` takes, each optional, and changes only those it is given (section Mail from a terminal); answers as `PUT` does |
| `DELETE /api/portal/mail` | removes `spec.mail` |
| `POST /api/portal/mail/test` | takes `to`; sends the test mail; 200, or 502 with the reason as a sentence |

All five are for admins.

The password kept goes to no other server than the one it was typed for.
While one is kept, `PUT` and `PATCH` without a password are refused with
`mail_password_needed`, “password: needed for a new server”, and write
nothing, where the server's name, the port or the user would change or the
encryption would become weaker. A request whose result has no user needs no
password: nothing signs in. The server's name is compared without case and
without a last dot; the port is the one in use, the encryption's own where
none is set; “TLS from the start” is stronger than “STARTTLS”, and “STARTTLS”
than “none”. The check is made against the very settings the save writes over:
where the platform's resource changed meanwhile, portal-api reads it and checks
again, and where it changes under every try the save is refused and nothing is
written. A `PATCH` with a password takes what it does not name from the
resource; where reading again would put that password next to another server,
port, user or encryption than the first reading did, it is refused the same way.

A value of the wrong kind in a body, a port that is no whole number for
instance, is refused with its field's sentence and code like any other value,
and a port of 0 is no port. No setting takes a control character: the resource
refuses one in every mail field, and portal-api refuses it before it writes.
Where the cluster does not know mail settings, as under an operator from
before them, **save** writes nothing, keeps no Secret and says so.

A code has one sentence. Where two pages word the same case differently, each
has a code of its own that starts with the page's name (`mail_`, `alerts_`,
`backups_`, `storage_`); a case worded the same everywhere keeps one code. A
refusal's values are numbers and names as they are, not all of them strings.

## Alerts

An alert says that one of six things is wrong: the five of the next section,
which the operator knows of, and an automation that stopped
([the sixth alert](#the-sixth-alert)). The list is fixed. Each alert
shows in the portal's bell for admins, and where mail is set up it is mailed
when it starts and when it ends.

### The five alerts

| Alert | It starts when | Its setting | Default | Values |
|---|---|---|---|---|
| A part is not ready | a part of the platform has not been ready for this many minutes | `spec.alerts.partNotReadyMinutes` | 10 | 1 to 1440 |
| A volume is almost full | a volume is at least this full, in per cent | `spec.alerts.volumeFullPercent` | 90 | 50 to 99 |
| The certificate ends soon | the platform's certificate ends within this many days, or has ended | `spec.alerts.certificateDays` | 14 | 1 to 90 |
| No good backup | the last backup failed, or the newest good one is older than this many days | `spec.alerts.backupAgeDays` | 2 | 1 to 30 |
| An update failed | a rollout has given up, or the self-check after an update failed; on one machine, the updater went back or could not start | none | | |

`spec.alerts.mail` (true or false, default true) says whether alerts are
mailed. Every alert shows in the bell whatever it says. The resource holds
no defaults: a setting left out means its default, which portal-api applies.
A value outside its range is refused by the cluster, in the cluster's words.

### Where each fact comes from

Every fact is in the status of the platform's resource, which portal-api
reads as itself; on a one-machine install one more is in the updater's
report, which portal-api reads the same way. portal-api asks no other
service: it reaches the catalog's writer only with the sign-in of an admin,
and an alert is checked while nobody is signed in. The addresses an alert is
mailed to it reads from the identity provider with its own client, as the
people page does.

| Alert | The status it reads | Who writes it |
|---|---|---|
| A part is not ready | `status.components[]`: `ready` and `notReadySince` | the operator, from the parts' Deployments, on every pass |
| A volume is almost full | `status.storage.volumes[]`: `sizeBytes`, `freeBytes`, `filesystem` | the operator, from the measuring jobs (below) |
| The certificate ends soon | `status.certificate.notAfter` | the operator, from the Secret of `spec.tls`, on every pass |
| No good backup | `status.backup.lastSuccess`, the condition `Backup` | the operator, from the backups' runs, as today |
| An update failed | the condition `Ready` with the reason `RolloutStalled`, and `status.components[].stalled`; `status.verification`; on a one-machine install the updater's report ([Installing and updating](../platform/install.md), I.C17) | the operator, as today; the updater |

The operator adds these to the status:

- **`status.components[].notReadySince`**: the time a part was first seen
  not ready while it is meant to run. It is absent while the part is ready,
  and while the part is meant to run at 0: one an admin stopped, and every
  part the operator keeps stopped for a restore.
- **`status.components[].stalled`**: true while the part's rollout has given
  up, and absent otherwise. A part can be ready and stalled at once: what ran
  before still serves.
- **`status.certificate`**: `notAfter`, the time the certificate ends, and
  `names`, the names it is for. It is there when the platform has a
  certificate of its own (`spec.tls`) that can be read, and absent otherwise.
  It is there whenever the Secret holds a certificate that can be read,
  whatever else the condition `TLS` says of it.
- **`status.storage`**: what the measuring jobs found.

### Measuring

The operator cannot see how full a volume is. So each volume is measured by a
short job that mounts it:

- The chart has one measuring job for each claim the platform uses: the
  library's (`media`), the backups', and the event broker's where it has a
  claim. Each runs every hour, started by the operator, never two runs of one
  job at once, mounts its claim read-only, and reports the filesystem's size, what an ordinary
  writer can still use of it, and the filesystem's id.
- **The backups' claim has one reader or writer at a time.** No run of the
  backups' job starts while a backup runs or may start: while the schedule is
  held for a backup, a backup asked for waits, an update is held back for the
  backup before it, a backup job has not ended (one being deleted among
  them), or one has failed while its pod still runs. The other way round, a
  backup asked for and the backup before an update wait for a run of the
  backups' job, and the schedule is held while one runs. That hold comes one
  pass after the run starts, about ten seconds: a backup the schedule starts
  in that time, which for a run that ends within it is the whole run, runs
  beside the reader. The backup is not affected. On a claim only one node
  can mount, the later of the two pods waits for the other; on a shared
  claim the reader may list a set that is being written or removed with a
  wrong size or as not whole, and the run that follows the backup corrects
  it.
- **A run holds its claim until its pod has ended**, and no new run of a job
  starts before that, also where the run has failed. It never holds it past
  its deadline of 10 minutes and its pod's grace of 30 seconds: a run that
  has not ended by then, as on a node that is gone, is removed and counted
  as failed, and holds nothing from then on.
- The library's job also asks the bundled Postgres for the size of each
  platform database, and for the size, the free space and the filesystem id
  of the volume its data is on: the database server reads those itself, for
  its superuser. A database server without a claim of its own has no volume
  listed, and with external databases nothing is asked. Where the database
  server may not read its own volume, that is no failure: the volume is
  listed with the size its claim asks for alone, it raises no alert, and the
  condition says so.
- The backups' job also lists the sets on the claim, the newest 30 with
  their size, the version in their `backup.json`, whether they are whole (the
  checksums file is there) and whether this platform made them: the `uid` in
  the set's `backup.json` is this resource's. A set without `backup.json` has
  no version, and nothing says who made it. A report holds 4096 bytes at
  most: where 30 sets do not fit, the job lists fewer, and it always says how
  many the claim holds. Asked for one set by name, it reports that set as
  well, however old it is. The backups' claim is measured wherever it is
  there, with backups on or off; where there is none, it is not among the
  volumes and no set is listed. A set whose `backup.json` cannot be read, or
  names a version of more than 128 characters, is listed without a version.
- A claim that is not bound yet is not measured: measuring never decides
  where a volume is made. It is listed with the size it asks for.
- The operator reads each job's result as it reads a backup's, and writes:

  | Field | Holds |
  |---|---|
  | `status.storage.volumes[]` | `name` (`media`, `postgres-data`, `backups`, `kafka`), `claim`, `requestBytes` (the size the claim asks for, there for every claim, measured or not), `sizeBytes`, `freeBytes`, `filesystem`, `measuredAt` |
  | `status.storage.databases[]` | `name` (the database's key: `chino`, `katalog`, `keycloak`, `portal`), `bytes` |
  | `status.storage.request` | the last `zaentrum.io/storage-request` answered |
  | `status.backup.sets[]` | `name`, `bytes`, `version`, `whole`, `own`, `versionRule` (what the version rule says of the set now: `ok`, `newer` or `not-comparable`), newest first |
  | the condition `StorageMeasured` | `Measured`, or `Failed` with the job's reason, or `NotMeasured` where a request was answered without the backups' claim before any job has ended; absent until then. What a failed run did measure is written, and the other figures stay, with their time |

- The annotation `zaentrum.io/storage-request` on the resource, with a value
  the operator has not answered, starts every measuring job at once. The
  operator also measures the backups' claim when a backup has ended. A
  request is answered, in `status.storage.request`, once every job it
  started has ended and been read; a pass that cannot read a claim or a run
  answers nothing and reads again. While a backup runs or may start, a
  request starts no run of the backups' job and is answered without it: the
  condition then says that the backups' claim was not measured and that its
  figures stay, until a run of that claim has ended since.
- No measuring job starts while a restore runs, and a restore waits for one
  that still runs on the backups' claim, or whose pod still runs, as at its
  deadline. A request made meanwhile is answered after the restore.

Two volumes that report the same filesystem id are on one disk: they have one
size and one free space, and they are one alert. The id is the filesystem's
own, with the node it was measured on in front; a filesystem that reports
none, as a network share does, joins nothing. Volumes with different ids can
still share their free space, as the volumes of one storage pool do: they are
measured and alerted apart. A volume whose job cannot run, such as a claim
that only one pod may mount, is not measured, and the condition says why.

### When an alert starts and ends

portal-api reads the status every 60 seconds and keeps each alert in a table
of its own: its kind, what it is about, when it started, when it ended, and
what was mailed. One alert of a kind can be active for one subject. Where
portal-api runs more than once, the write that starts or ends an alert
decides which of them sends its mail.

| Alert | About | Starts | Ends |
|---|---|---|---|
| A part is not ready | the part | `notReadySince` is older than the setting. Not counted: a part that is meant to run at 0, which has none; every part while the phase is `Restoring`; and a part whose own rollout has given up, which An update failed names | the part is ready, or it was stopped or is no part of the platform any more |
| A volume is almost full | the disk: every volume with that filesystem id | size less free, over size, is at or above the setting | it is below the setting, or the volume is no longer measured |
| The certificate ends soon | the certificate | `notAfter` is within the setting, or past | `notAfter` is later than that, or the platform serves no certificate of its own any more |
| No good backup | the backups | the condition `Backup` is `Failed`; or `lastSuccess` is older than the setting; or there is none and the platform is older than the setting. Not where backups are off or the databases are external | none of the three holds, or backups were switched off or the databases made external |
| An update failed | the update | `Ready` is false with `RolloutStalled`; or the last self-check was started by an update and ended `Failed` or `Error`; or, on a one-machine install whose updater reports to the platform, its last update went back or did not start | none of the three holds; after a failed check, only once a later check has passed, whatever started it |

While an alert is active its title and its text are written from the status
at each check, so the figures in them are current; once it has ended it keeps
its last. An alert changes when it starts and when it ends, not when its
figures do. A percentage is rounded down, and compared before it is rounded;
the days until a certificate ends are rounded up, the days since a backup
down; sizes are written as the storage page writes them. A date in a title or
a text is written as a mail writes it, in UTC. The routes answer the values
beside the sentences.

A disk's alert is about its first volume, in the order library, databases,
backups, event broker. The filesystem id only says at each check which
volumes are one disk: an id that changes neither ends an alert nor starts
one. A volume that reports another filesystem id and another size than the
alert's volume is on another disk from that check on, and raises its own alert
by its own figures; one that reports another id and the same size is taken for
the same disk until the alert ends. Where a volume's figures are older than
two hours, its alert's text says when they were measured. After a restore the
alerts are those the restored database holds: what started or ended since is
found again at the next check, and may be mailed again. While the phase is
`Restoring`, no alert about a part or about the update starts or ends. A check writes every start and every end before it
sends a mail, so a mail server that does not answer delays no alert, and a
check that fails stops no later one.

An alert whose subject stops being watched while it is active ends at the
next check, with a sentence that says so: a part that was stopped or is gone,
a certificate the platform no longer serves, backups switched off, a volume
no longer measured, and a part's alert under an operator found older than the
check that started it: “{part} is not watched now: the platform's operator is
older than this check.” A part that is ready again ends its alert whatever is
known of the operator, as readiness is a fact every operator writes. The mail
page and the alert mail name the same people: the admins whose accounts are
enabled and whose addresses are real, and the further addresses. Where the
volumes of two active alerts come to report one disk, they become one alert:
the one of the volume first in order stays, and the other ends with “{volumes}
are on one disk with {other volumes}; one alert watches it now.” and sends no
end mail, as the disk is still full.

A rollout that has given up is raised whatever started it, an update or a
restart, and names the parts whose rollout has given up (`stalled`). Under an
operator that does not say which, it names none. No app reads a condition's
message for them.
The updater's report of a one-machine install is read once portal-api can
read it (I.C17).

An alert is kept until 90 days after it ended. portal-api keeps two tables:
the alerts, and which admin has seen which.

A platform whose resource is younger than 1 hour raises no alert. A platform
that the operator does not run has no status to read: it raises none, and the
alerts page says so. Under an operator that is older than a fact, the alert
that needs the fact is not watched, and the alerts page says to update the
operator.

### In the bell

The portal's bell shows an admin the alerts above the notices, under the
heading **alerts**, with the notices under **notices** when there are both.
An alert has its title, its text, how long ago it started or ended, and
**open**, which leads to the page that explains it:

| Alert | **open** leads to |
|---|---|
| A part is not ready, An update failed | the operator page |
| A volume is almost full | the storage page |
| The certificate ends soon | the alerts page |
| No good backup | the backups page |

- An alert that has ended stays in the bell for 7 days, its title starting
  with “Ended:”, and then leaves it.
- The bell's number counts the unread notices and the alerts the admin has
  not seen since they last changed. Opening an alert, or the bell's “Mark All
  Read”, marks it seen.
- An alert cannot be deleted from the bell.
- The bells of the chino apps do not show alerts.

### By mail

- When an alert starts, portal-api sends one mail to every admin whose
  account is enabled and has an address, and to every address of
  `spec.mail.alertsTo` that is no placeholder: the addresses the mail page
  lists under **alerts go to**. When it ends, it sends one more, to the addresses the first reached.
  The start mail carries the title and the text as they were then, the end
  mail's subject the last title.
- Where the admins cannot be read when an alert starts, the further addresses
  get the mail, and the admins' are tried again.
- For the same alert about the same subject, a start mail is sent at most
  once in 24 hours. An alert that starts again sooner shows in the bell and
  is not mailed, and neither is its end. So one alert sends two mails a day
  at most: that it started, and that it ended. The 24 hours count from when
  the mail server first took the mail of the last start for an address.
- A mail the server does not take is tried again after 5 minutes, three times
  in all for each address, by whichever portal-api runs then; so is one held
  back while mail is set up and not ready, and one whose mail settings could
  not be read, with the cluster's refusal as its reason. An alert that ends
  while its start mail still waits sends neither.
- An address gets a start mail once and an end mail once, however many
  portal-apis run. What became of a mail is kept after each address, so a
  portal-api that stops while it sends repeats the mail to one address at
  most; a try it left is made again by another.
- The **mail** column says what happened: once the server took a mail for an
  address it is sent, to so many of so many, whatever changes afterwards, and
  a mail that failed always has its reason.
- portal-api keeps the addresses an alert was mailed to until its end mail is
  done, and their number after that.
- No mail is sent while mail is not set up, while `spec.alerts.mail` is
  false, or when nobody has an address. The alerts page says which. An alert
  that starts then is never mailed, not later either, and neither is its
  end.
- An address the start mail has not reached when the alert ends gets
  neither mail.

### The alerts page

The settings group gets a tile, **alerts**, “What is watched, and what is
wrong”, which opens `/portal/alerts`. The page has two parts.

**what is watched** is a table of the six alerts with the columns **alert**,
**when** and **now**. **when** holds the threshold in a number field, **now**
what the status says at the moment, such as “all 17 parts are ready” or “the
fullest is at 62 %”, or why an alert is not watched. **save** writes the
thresholds.

**alerts** is the design system's table of the alerts of the last 90 days,
the active ones first, then the newest: **state** (“active”, “ended”),
**alert** (its title, with its text under it), **started**, **ended** and
**mail**, which says what was sent or why nothing was. The design system's
filter bar above it has **active** and **last 90 days**; it opens on
**active** when an alert is active, and on **last 90 days** otherwise.

The page and the bell read again every 60 seconds while they are shown; a
read not answered within 30 seconds has failed. What was read last stays
under a failed read, on the page with a banner above it. A threshold typed and
not saved stays through these reads and through another page of the portal, as
on the mail page. The page says that nothing is wrong only while the last read
was answered and everything watched could be read.

| Route | Does |
|---|---|
| `GET /api/portal/alerts` | every active alert and the newest 500 that ended in the last 90 days (`more` where older ones are kept), each with `id`, `kind`, `about`, `title`, `text`, `link`, `startedAt`, `endedAt`, `mail` and `seen`; `unseen`, their number; `watched`, the six, each with its setting and what is known of it now |
| `PATCH /api/portal/alerts/settings` | takes any of the four thresholds and `mail`; writes `spec.alerts` |
| `POST /api/portal/alerts/{id}/read`, `POST /api/portal/alerts/read-all` | marks one alert, or all, seen by the admin who asks |

All are for admins.

`kind` is `part-not-ready`, `volume-full`, `certificate-ends`,
`no-good-backup`, `update-failed` or `automation-stopped`. `about` is the part's
name, the disk's first volume as the status names it (`media`, `postgres-data`,
`backups` or `kafka`), `certificate`, `backups`, `update` or the automation's
full name. `link` is a path of the
portal, which a mail completes with the public address. `title` and `text`
come with `values`, what filled them in. `mail` has a `state`, one for each
sentence of the **mail** column (`sent`, `sending`, `not-set-up`, `off`,
`no-address`, `admins-unread`, `sent-recently`, `ended-before-mail`, `failed`), the number of `addresses`, and with
`failed` the reason as a refusal. Each of `watched` has its `kind`, its
`setting` with `least` and `most`, and `now`: a `state`, one for each
sentence of the **now** column, with its values. The sixth has no setting, and
its `when` in words. Where the cluster does not
answer for the platform's resource, the kept alerts are answered all the same,
and each of the five has the `state` `status-unreadable`. `unseen` counts
what the bell shows: the active alerts and those that ended within 7 days.
Where the operator does not run the platform, the answer has `available`
false with the `reason` `no-operator`, and `alerts`, `unseen` and `watched` hold
the sixth kind alone.

`PATCH` answers the resource's new generation. It checks the ranges itself,
and where the cluster does not know alert settings it writes nothing and says
so, as **save** on the mail page does.

portal-api declares them as commands of `zae` too
([commands from a terminal](#commands-from-a-terminal), R.C25):

| Command | Does | Calls |
|---|---|---|
| `zae portal alerts` | what is watched, with each threshold and what the status says now, and the alerts of the last 90 days, the active ones first: id, state, title, started, ended, mail | `GET /api/portal/alerts` |
| `zae portal alerts set` | changes the thresholds it is given, `--part-not-ready-minutes`, `--volume-full-percent`, `--certificate-days` and `--backup-age-days`, and `--mail`, `--mail=false` for no alert mail; asks first | `PATCH /api/portal/alerts/settings` |
| `zae portal alerts read <id>`, `alerts read-all` | marks one alert, or all, seen by the admin who asks, as the bell does | `POST /api/portal/alerts/{id}/read`, `POST /api/portal/alerts/read-all` |

### The sixth alert

**An automation stopped** stands beside the five. Everything the sections above
say of an alert holds for it, but for this:

| | An automation stopped |
|---|---|
| It starts when | a run ended as `failed`; a run that should go on was written by nobody for 3 minutes; or another automation paused it, the free-space floor too |
| Its setting | none |
| Its fact | the run log, in portal-api's own database, where the other five have the resource's status |
| About | the automation, by its full name: one alert for an automation, however many of its runs fail |
| It ends when | a run of it that began after the failed one ends as `done`, or it goes on again after the pause; or an admin paused it too, its approval was withdrawn, it was removed, or the runner was switched off |
| **open** leads to | the run that failed first; after a pause, the automation's page |
| `kind` | `automation-stopped` |
| **when**, on the alerts page | “run: failed · pause: by an automation” |

- **Not counted:** what an admin stopped or paused, what a restore paused, and
  a decision point that took its default. A run that failed before an admin last
  resumed the automation, or before the approval that stands, raises none either:
  the admin knew of it.
- **A silent run is told once the checks held.** For 3 minutes in a row they were
  answered and found the database at home. A check that failed, a restore that was
  met and more than 90 seconds between two checks begin the 3 minutes anew. So a
  portal-api that has just come back tells of no run it had no time to take up.
- **Within 15 minutes.** The run log is read every 60 seconds with the
  resource's status. So a failed run is an alert within 1 minute and a silent
  one within 4, and with the mail's three tries, at once and after 5 and 10
  minutes, a mail server that takes one of them has it within 14.
- **It needs portal-api**, as the other five do: while portal-api is down no
  automation runs and none is reported. The run goes on once it is back, or
  fails and is reported then.
- **It is raised without the operator too**, as its fact is not the
  operator's. The alerts page of such a platform shows this one alone, under
  the banner that says the others are not watched, and the bell counts this one
  alone.

### What a one-machine install sees

On one machine every claim is a folder of one disk. The measuring jobs then
report one disk three times, and the platform shows and alerts it once. It
sees its own parts, its own certificate where it has one, its backups and
its updates.

It does not see: the machine's other folders and its other disks, the disk's
health, the machine's memory and processor, a certificate that a proxy in
front of the platform serves, and itself being switched off. An alert is
raised by portal-api: while portal-api, the operator or the whole machine is
down, none is raised.

## Backups

### The set

A backup is one set, a directory on the backups' claim, that restores into
any install of the same version or a newer one. It holds what it holds today
and one file more:

| File | Holds |
|---|---|
| `backup.json` | what made the set: `v` (1), `createdAt`, `platform` (`name`, `uid`, `version`, `operator`), `databases` (each with its tables and bytes), `resource` (the `spec` of the platform's resource as it was), `secrets` (the names of the Secrets the resource refers to, and of those an admin provides under a fixed name where they exist, the metadata key's among them, and with `spec.secrets.external` every one of the platform's; never one the operator makes itself, and never a value), `addons` (each addon's name, its chart and the version installed, else the one asked for) |
| `globals.sql` | the database's roles but the superuser, as today |
| `chino.dump`, `katalog.dump`, `keycloak.dump`, `portal.dump` | the four databases, as today |
| `SHA256SUMS` | the checksum of every file above, `backup.json` included |

The operator keeps what a job cannot know (the platform, the resource, the
Secrets' names, the addons) in a ConfigMap, `zaentrum-backup`, which the
backup's job reads; the job adds the time and the databases. `platform` is the
file's first field: `name` and `uid` are the resource's, `version` is the
version that runs, as `status.currentVersion` has it, and `createdAt` is when
the run began. A URL in the file, an addon's chart or one in the resource, is
written without its user, its password and its query, so that no credential
kept in a URL reaches a set. A value that cannot be read as URLs of hosts, or
that holds a user and a password, is written as “(left out)”; a mail address
and an image pinned by its digest stay as they are. Addons that cannot be
listed when the record is written keep the last list known; where none is
known the file holds `null` for them, never an empty list. Where the ConfigMap is missing, as in an install without the
operator, the set is made without `backup.json` and the job's log says so.

A set does not hold:

- **The platform's Secrets.** An install into which a set is restored keeps
  its own (section Restoring).
- **The library's files.** They are backed up with the storage they are on
  (section Moving to another machine).
- **An addon's own data**, the event broker's log and the cache.

### When a backup is made

- **On its schedule**, as today: `spec.backup.schedule`, every day at
  midnight by default. Of the platform's own dumps the newest
  `spec.backup.retention` are kept, 7 by default; some are held back besides
  ([which sets are kept](../../docs/backups.md#which-sets-are-kept)).
  `spec.backup.timeZone` names the zone the schedule is read in; the operator
  refuses a name the time zone database does not hold, `Local`, and a zone
  beside a schedule that names one itself, says why in
  `status.backup.timeZoneRefused`, and leaves the schedule and zone as they
  were. Without the field the zone is the cluster's controller manager's.
- **On request.** The annotation `zaentrum.io/backup-request` on the
  resource, with a value the operator has not answered, starts one backup
  from the schedule's own job: the same script, the same mounts and the same
  label, so that whatever reads the backups reads this one too.
  - **It waits** while another backup runs, while a measuring job reads the
    backups' claim, or while a restore stops the platform or has it stopped,
    and starts once none does. A backup that
    ran meanwhile does not answer it. It waits too while the resource is
    refused, until the resource is corrected.
  - **While the resource is refused** the operator applies nothing and
    starts nothing. It only lets the schedule move again once nothing holds
    it still: no backup asked for without its answer, no backup of the
    platform's that has not ended or whose pod may still write, no backup
    before an update counted, no restore, and no run that measures the
    backups' claim. So a hold made for a run that has ended does not last as
    long as the refusal.
  - **The schedule stands still** from the request to its answer, and for as
    long as a backup asked for runs, whatever has become of its request
    meanwhile, so that the schedule's run and the one asked for never write
    at once: the schedule is stopped first, and the backup starts on a pass
    that finds it stopped and no backup running. It stands still too while
    a measuring job reads the backups' claim. A run the schedule missed
    meanwhile follows once the one asked for has ended.
  - **The answer.** `status.backup.request` is the value answered: the
    backup it started has ended, well or not, and has been read, so that the
    last backup and the `Backup` condition are that run's; or the request
    was refused. Until then the request waits or runs. A run that could not
    be read on a pass is read on the next; one whose job is gone before it
    was read is answered as not read, and no second backup is started for
    it.
  - **Refused** where the platform makes no backups. With backups off, and
    while the databases are not on a volume of their own, the `Backup`
    condition says that the backup asked for is not made, for as long as the
    annotation holds that value and no backup carries it. With external
    databases there is no `Backup` condition: the request is answered, and
    the operator's log says why.
  - **The job** is the platform's own and goes with it, carries the
    request's value, and is named `zaentrum-backup-` and five random
    characters. The operator keeps the newest job asked for that has ended
    and deletes the ones before it once that one has been read. Turning
    backups off does not stop one that runs.
  - **While a backup runs**, the schedule's or one asked for,
    `status.backup.running` is its job's name, so that what cannot list jobs
    knows of it. It also names a backup job that has failed while its pod
    still runs: a job is failed at its deadline while its pod may still be in
    its grace period. Until that pod has ended no backup starts, the schedule
    stands still and a restore waits.
- **Before an update.** Before the operator applies another version than the
  one that runs, where backups are on, it makes a backup and applies the
  update when the backup has ended. It waits 30 minutes at the most, and up
  to five more for a backup it then stops. A backup that fails does not stop
  the update; the `Backup` condition says that it failed. A one-machine
  install backs up the same way for as long as its updater keeps no copy of
  the databases' files itself while it updates
  ([Installing and updating](../platform/install.md)); once it does, the
  operator can leave that copy to it.
  - **Another version** is another tag than the one that runs. New images
    under the same tag, as an install that follows `latest` gets them,
    another operator, another image for the identity provider and a new
    install's first version are applied as today, without a backup first.
  - **While it waits**, the version that runs keeps running, and the set is
    that version's and says so. `status.availableUpdate` goes on naming the
    version that waits. The `Backup` condition keeps its state, and its
    sentence ends with what the update waits for.
  - **One backup.** A backup that already runs when the operator first holds
    the update back is the backup before it. Otherwise the operator starts
    one as a request does, and it answers a request that waits. The schedule
    stands still meanwhile.
  - **The 30 minutes** count from when the operator first holds the update
    back, whichever version it then waits to apply. A backup that still runs
    when they are over is stopped and counts as one that failed, so that no
    set is written while the databases change under it; the update is
    applied without a backup, and the `Backup` condition says so. The update
    is applied once the stopped backup no longer runs, and five minutes later
    whether or not it has stopped. A backup that still runs then is stopped
    as the update is applied, and a set it still finishes is not said to be
    made before the update. Where no backup could be started in the 30
    minutes, the update is applied without one, and the operator's log says
    so. A measuring job that reads the backups' claim as the update is first
    held back is waited for inside the 30 minutes: it ends within ten and a
    half minutes, and none starts while the update waits.
  - **During a restore** the update waits for the restore to end, and the
    30 minutes start then.

### Where the backups are

The backups are on the claim the resource names, as today: the platform's own
claim `backups`, or an existing one in `spec.backup.claimName`. The
documentation tells admins to put that claim on storage apart from the
databases, and on a one-machine install to copy the sets off the machine.

### The backups page

The settings group gets a tile, **backups**, “Backups of the databases, and
restoring”, which opens `/portal/backups`. The page is the design system's
worklist, from top to bottom:

1. **The summary**, at the top: **last backup** (when, and its size),
   **where** (the claim, its size and what is free), **schedule** (the one
   that runs, with the zone it is read in where it shows a time of day or the
   cron schedule itself),
   **next backup** (where the status says when, in the browser's time zone),
   **kept**, **waiting schedule** (where another schedule runs than the
   resource asks for: that one, with a zone only where it names its own)
   and, where the zone asked for is not used, **time zone** “refused”
   with the operator's words under **details**.
2. **Warnings**, each one of the design system's banners above the table:
   - an error banner when the last backup failed, or when no good backup is
     newer than `spec.alerts.backupAgeDays` days;
   - a warning banner when the backups' claim and the databases' are on one
     disk;
   - an information banner when backups are off.
3. **The buttons**: **back up now** (standard), **settings** (quiet) and
   **look again** (quiet), which has the operator list what the claim holds.
4. **The table** of the backups, newest first, with the columns **made**,
   **size**, **version** and **state** (“whole”, “incomplete”), and
   **restore** in each row. A set another platform made says so under its
   date.
5. **The last restore**, under the table: what was restored, when, and how
   it ended.

**settings** opens a dialog: the switch **back up on a schedule**; the
select **how often** (“every day”, “every 12 hours”, “every 6 hours”, “every
week”, “another schedule”, which shows a field for a cron schedule); the
number field **keep** (1 to 365); and the field **claim**, empty for the
platform's own. The claim's size and its storage class are set in the
resource alone.

### The backups' interface

| Route | Does |
|---|---|
| `GET /api/portal/backups` | `available` and, when not, `reason` (`no-operator`, `external-databases`); `platform`, the name to type, the one the platform is reached at; `version`; `enabled`, `schedule`, `retention`; `noVolume`, true where no backup is made because the databases are not on a volume of their own, which `enabled` and `state` answer as they do for backups switched off; `claim` (`name`, `sizeBytes`, `freeBytes`, `withDatabases`, `measuredAt`); `state` (`ok`, `failed`, `old`, `none-yet`, `off`, `running`); `last` (`name`, `at`, `bytes`); `failure` (`at`, `reason`); `backups[]` (`name`, `madeAt`, `bytes`, `version`, `whole`, `own`, `restorable`: `yes`, `newer`, `not-comparable`, `incomplete`); `restore`, the last one, as `status.backup.restore` has it; `restoreAsked`, the value of a restore asked for that the operator has not taken up, `""` for none; `request`, the backup asked for that the operator answered last, as `status.backup.request` has it, and `claim.request`, the reading of the claim answered last, as `status.storage.request` has it; `timeZone`, `nextRun` and `timeZoneRefused`, as `status.backup` has them (`""`, `null` and `""` where it says none; no next run and no refusal while backups are off); `runningSchedule`, as `status.backup.schedule` has it (`""` where it names none and while backups are off); `scheduleText`, the schedule that runs, else the one of `schedule`, as it is said; `waitingScheduleText`, the one of `schedule` while another runs, else `""` |
| `PATCH /api/portal/backups` | takes any of `enabled`, `schedule`, `retention`, `claimName`; writes `spec.backup`; answers the four as they are now written |
| `POST /api/portal/backups` | a backup now: sets `zaentrum.io/backup-request`; 202 with `request`, the value it set, or 409 with the reason |
| `POST /api/portal/backups/look` | sets `zaentrum.io/storage-request`; 202 with `request`, the value it set |
| `POST /api/portal/backups/{name}/restore` | takes `confirm`, the platform's name as typed, `anyVersion` (true or false) and, where the caller gives it, `lastRestore`, the `restore.request` it knows of, `""` for none; sets the restore's annotations; 202 with the request's value; 400 when the name is not the platform's; 404 for a set the claim does not hold; 409 while a restore runs, when the version rule refuses it, or when the status has another `restore.request` than `lastRestore` |

All are for admins. portal-api declares them as commands of `zae`, named
`portal`, in its descriptor of version 2
([commands from a terminal](#commands-from-a-terminal)):

| Command | Does | Calls |
|---|---|---|
| `zae portal backups` | the summary and the table, the newest first: name, made, size, version, state, and whether it can be restored here; the schedule that runs with its zone, the next backup in the terminal's time zone, where a zone is refused the reason and where another schedule waits that one | `GET /api/portal/backups` |
| `zae portal backups look` | has the operator read what the claim holds; `--wait` waits for the reading, 2 minutes at most, until `claim.request` is the answer's `request`, and prints what `zae portal backups` prints | `POST /api/portal/backups/look` |
| `zae portal backups now` | a backup now; `--wait` follows it to its end, until `request` is the answer's `request`, and fails where `state` is then `failed`, with the sentence of its end | `POST /api/portal/backups` |
| `zae portal backups set` | changes what it is given: `--enabled`, `--schedule`, a cron schedule, `--keep`, from 1 to 365, and `--claim`, empty for the platform's own; asks first; prints the settings as they are now | `PATCH /api/portal/backups` |

Each prints in the words of the section Words, as its `output` declares them
(section How an answer is shown).

A restore is the one command for backups that stays compiled into `zae`:
`zae backup restore`, as the section Restoring, From the CLI, has it.

## Restoring

A restore sets the four databases back to a set. Everything written since
the set was made is lost. The library's files are not touched.

### What a restore does

The operator does what it does today, with two steps more, the second and
the sixth:

1. It reads the request: `zaentrum.io/restore-request` with the set's name
   and, after a `#`, a value of its own so that one set can be restored
   twice.
2. **It checks the version**, before anything stops (below). It reads the
   set's version from `status.backup.sets[]`; for a set that is not listed
   there it has the backups' claim measured first, with the set's name, and
   waits 2 minutes at most for that run's answer, and 15 minutes at most in
   all where another run has to end first, a backup holds the claim, or the
   run cannot be made. The 15 minutes count from when the `Restore` condition
   began to wait for the set, also across a restart of the operator. What is
   listed counts only for the claim the restore reads from: after a change of
   the claim, nothing listed before is trusted. A request that is taken away
   while the operator waits takes the wait's condition with it. A set the claim does not hold, a
   set without its checksums file, a claim that is not there and a claim that
   could not be read are refused at this step, with nothing stopped.
3. It stops every part that uses the database and suspends the backups and
   the measuring.
4. The restore's job makes sure the set is whole: its files are the roles,
   the four databases and the checksums, with `backup.json` or without, each
   is listed in the checksums, every checksum matches, and every database can
   be read. A set that is not whole, or that holds any other file, is
   refused, and nothing is changed.
5. It recreates each database from the set.
6. **It brings the identity provider in step with this install**, where the
   provider is the bundled one: the provider's own admin signs in with this
   install's Secret again, and the `zaentrum-manager` client has this
   install's secret. The operator regains the admin with the provider's own
   recovery, run against the restored database while the provider is
   stopped, and removes what the recovery made. The self-check's account,
   and the demo user and the first administrator while nobody has changed
   their password, get this install's too; every other account keeps the
   password the set holds, and the restore's message names each of the
   platform's own that does.
7. It starts the parts. The realm job runs as after every restore: it writes
   the sign-in addresses of this install's name, the people client's secret
   and, where mail is set up, the mail settings.

Every automation is paused afterwards, with R.C33
([the runner](#the-runner)).

### The version rule

| The set's version | The platform's version | The restore |
|---|---|---|
| a release | the same release or a newer one | goes on |
| a release | an older release | is refused |
| any other tag, such as `latest`, `0.5` or a build's | the same tag | goes on |
| anything else: no `backup.json`, a release on one side and another tag on the other, or two different tags | | is refused, unless the annotation `zaentrum.io/restore-any-version` holds the set's name |

A version is the tag the operator renders, `status.currentVersion`, on both
sides, not `spec.version`. A release is `v` and a version number, a
pre-release included. Releases are compared as such numbers are: `v0.10.0` is
newer than `v0.9.0`, and `v0.5.0-rc.2` is older than `v0.5.0`. A set made
before sets held `backup.json` has no version, so it needs the annotation.

The operator writes what the rule says of each listed set into its
`versionRule`, on every pass, and portal-api reads it there. The operator
reads the annotation and never writes or removes it. A refusal names its cause
as the reason of the condition `Restore`: `NewerVersion`,
`VersionNotComparable`, `NoClaim` (the claim is not there, or not bound),
`NotOnClaim` or `ClaimUnreadable`, and `Refused` for what the restore's job
refuses.

A set of an older version is brought
up to date by the parts themselves: each brings its database to its own
version when it starts, as after an update.

### From the portal

**restore** in a row of the backups page opens the design system's dialog:

- the title names the set by its date;
- three sentences say what happens: the platform goes down for a few
  minutes; the databases are set back and everything written since is lost;
  the library's files are not set back;
- a sentence says who signs in again;
- a set another platform made says so, and that the accounts afterwards are
  that platform's;
- a set whose version cannot be compared has a checkbox to restore it all
  the same; a set of a newer version cannot be restored, and the dialog says
  to update first;
- the admin types the platform's name, the one it is reached at, into a
  field. **restore**, a danger button, stays off until the name matches.

portal-api tells why the operator refused a restore by the reason of the
condition `Restore`, and the page shows a sentence of its own with the
operator's under **details**.

A restore stops portal-api with the other parts, so the page cannot follow
it. From the moment the restore is accepted the page shows “restoring” and
asks portal-api every 10 seconds. While nothing answers, it stays. It says
that the platform is down only once portal-api has not answered or the status
says the restore runs: while the restore only waits, nothing is down. When
portal-api answers again, the page says that the restore has ended and
offers **sign in**: a sign-in made after the set was made is gone with what
was written since. A sign-in that has run out is renewed first; where it
cannot be and portal-api was never away, the page offers **sign in** and says
no more. Where the request neither waits nor runs and portal-api has answered
all along, the backups page is back. After signing in, the backups page shows
how the restore ended under **the last restore**, and with R.C38, while the restore's pause
stands on an automation, how many it paused, each with its title, its full name
and its approval, by whom and when, and **resume automations**, which lifts that
pause on them all. An approval withdrawn after the backup was made is there again,
and is withdrawn on the automation's page first. So those go on that ran when the backup was made;
one that was paused then stays paused.

### From the CLI

`zae backup restore [<name>] [--any-version] [--yes] [--wait] [--timeout 30m]`
is compiled into `zae`, and no service declares it, as what must run while
the instance is down ([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md),
its third decision as amended on 2026-12-05): a restore stops portal-api,
which declares every other command and answers the CLI, and the identity
provider, so the command has to go on while nothing answers, and to say
afterwards whether its own sign-in went with the restore.

- It reads the set and the platform's name from `GET /api/portal/backups`,
  shows the same sentences as the portal's dialog and asks for the platform's
  name to be typed, unless `--yes` is given; then it calls
  `POST /api/portal/backups/{name}/restore`.
- **Without a set's name** it has the claim read, as **look again** does
  (`POST /api/portal/backups/look`), waits for the reading, 2 minutes at
  most, and lists the sets as `zae portal backups` prints them, with how the
  last restore ended, in the words of the backups page's **the last restore**
  line, and the line that says how to restore one; it restores nothing.
- With `--wait` it follows the restore: it prints one line while the platform
  is down, asks every 10 seconds, and when portal-api answers again it prints
  the result, 30 minutes at most or as long as `--timeout` says. Where its own
  sign-in is gone with the restore it says so, asks to sign in again, and ends
  with the exit code for “could not find out”.
- **On the first run**, once R.C17 is built, nobody has an account yet:
  `zae backup restore --setup-code [--claim NAME]` asks for the setup code
  without echo, or reads it with `--setup-code-file FILE` or
  `--setup-code-stdin`, never from the command line. Without a set's name it
  lists the sets the claim holds, as `POST /api/portal/first-run/backups`
  answers them once it has looked; with one it restores it with
  `POST /api/portal/first-run/restore`. Both ask with the one code, which the
  first-run page's tries count.

### What a restore leaves as it is

- **The platform's resource.** A restore changes no setting of the install.
- **The Secrets** of the install.
- **The library's files.** A title added, packaged again or deleted after
  the set was made is on the volume as it is now, and in the catalog as it
  was then. The catalog console's check of a title's files finds one that no
  longer matches.

## Moving to another machine

A platform moves by a restore into a new install. The new install has its
own Secrets; the set brings the databases, and with them the accounts; the
library's files are brought by the admin.

```mermaid
sequenceDiagram
    participant A as Admin
    participant O as Old machine
    participant N as New machine
    A->>O: back up now, if it still runs
    A->>N: install zaentrum, the same version or a newer one
    A->>N: bring the sets, and the library's files
    A->>N: restore from a backup, on the first run, with the platform's name typed
    N->>N: stop, check, restore, bring the identity provider in step, start
    A->>N: sign in with an account of the old platform
```

1. **The newest set is what moves.** If the old machine still runs, the
   admin presses **back up now** first.
2. **A new install**, of the same version or a newer one, on the new
   machine, with its own generated Secrets.
3. **The sets come along.** Either the new install is pointed at the claim
   that holds them (**claim** on the first-run page and in the backups'
   settings, `--claim` of `zae portal backups set` and of
   `zae backup restore --setup-code`, `spec.backup.claimName`), or the sets'
   directories are copied into the new install's own claim. On one machine
   `zae machine restore` copies them from a folder.
4. **The first run offers it**: the first-run page, before anybody has an
   account, and the setup checklist, for an admin who is signed in (below).
5. **The restore**, as the section Restoring has it. It refuses a set of a
   newer version.
6. **Afterwards** the accounts are the old platform's, and whoever restored
   signs in with theirs. An account made on the new install before the
   restore is gone with its databases.

### The first run

- **The setup checklist** ends with the line “Moving from another machine?”
  and **restore from a backup**, which opens the backups page. **look
  again** lists what the claim holds, also on an install that has made no
  backup yet. `zae setup` ends with the same question and a line that names
  `zae backup restore`, which lists the sets the claim holds and restores
  one (section Restoring, From the CLI), where the instance's discovery
  declares `zae portal backups` (R.C18): on an older platform, whose routes
  that command needs are not there, the line is left out. Before the line
  stand `backups`, the number of whole backups portal-api lists, and `last
  backup`, when the newest of them was made. portal-api lists the newest 30
  sets, so where it lists that many the number ends in “+”. It is `unknown`
  where the backups could not be read, or where portal-api names a last backup
  and lists none. Where the platform's backups are not the operator's, neither
  stands there. `zae setup` restores nothing, asks nothing and does not have
  the claim read.
- **The first-run page**, where an install has one
  ([Installing and updating](../platform/install.md), I.C14), has the same
  line and the quiet button **restore from a backup** under its form. The
  button puts a second form in the place of the first: **setup code**,
  **claim** (empty for the platform's own) and the standard button **look
  for backups**. The sets are then listed as on the backups page, each with
  **restore**, which opens the restore's dialog. **back** brings the first
  form again.

The first-run page's two routes for it work without a sign-in, as its own
do:

| Route | Takes | Answers |
|---|---|---|
| `POST /api/portal/first-run/backups` | `code`; `claimName` (optional) | names the claim where one is given, and has it read: `{"looking": true}` until that is done, 2 minutes at most, then `platform`, `version` and `backups[]` as `GET /api/portal/backups` has them. Asked again with the same body, it answers where it stands |
| `POST /api/portal/first-run/restore` | `code`; `name`, the set; `confirm`, the platform's name as typed; `anyVersion` | as `POST /api/portal/backups/{name}/restore` |

Both answer 404 where the first-run page is not open. A wrong code is
counted with the first-run page's own tries, and locks both. After the
restore the page is closed, because the restored platform has
administrators; a restore that was refused leaves it open.

### On one machine

On a one-machine install the sets are folders inside the container's volume.
Two commands of `zae machine`
([Installing and updating](../platform/install.md), I.C9) carry them off the
machine and onto it:

| Command | Does |
|---|---|
| `zae machine backup <folder>` | makes a backup now, waits for it, and copies every set the claim holds into the folder, leaving out the sets that are there already; prints what it copied |
| `zae machine restore <folder> [--name NAME] [--any-version] [--yes]` | copies the sets of the folder into the install's backups claim; restores the newest, or the one named; asks for the platform's name unless `--yes` is given; waits for the platform to be ready, and prints where it answers |

They run on the machine itself, with the rights `zae machine install` needs,
and reach the platform's resource through the container, as the updater
does: they ask for no sign-in and no setup code. The documentation shows how
a timer runs `zae machine backup` every night, to another disk or a share.

### What comes over

| | With the set | By the admin |
|---|---|---|
| The accounts, their passwords, roles and rating caps | yes | |
| Watch progress, history, watchlists and likes | yes | |
| The catalog, with every edit made by hand | yes | |
| The portal's registry, invites, notices and alerts | yes | |
| The library's files | | copied to the new `media` volume, in the same folders |
| The certificate, the mail server's password, the metadata key where it is a Secret | | brought again; `backup.json` names each Secret |
| The settings of the resource: the pipeline's rules, the schedule, the thresholds | | set again; `backup.json` holds them as they were |
| Addons | | installed again; their own data is theirs to move |
| The name the platform is reached at | | under a new name every app is pointed to it and everyone signs in again |

### The library's files

The library's files are not in a set, and the platform does not back them up
([ADR-0020](../../docs/adr/0020-backup-restore-and-moving.md)). They are
backed up, and moved, with the tools of the storage they are on. The
documentation says what to copy: the whole `media` volume; of it the folders
`.work/trash`, `.work/staging`, `.work/inbox` and `.work/quarantine` may be
left out.

What a rebuild of the catalog from the library's files brings back, and what
only a set brings back:

| | From the files, in the `v2` layout | From a set |
|---|---|---|
| Titles with their texts, images and credits as the catalog last wrote them; the people in them | yes | yes |
| Sources, versions, packages, extras and the marks of a version | yes | yes |
| The accounts and their passwords | no | yes |
| Watch progress, history, watchlists and likes | no | yes |
| The portal's registry, invites and notices | no | yes |
| An age rating, single locked fields, a hold on an original, track languages set by hand, a chosen subtitle default | no | yes |
| The catalog's settings and rules, and the log of what was deleted | no | yes |

A library in the `legacy` layout carries no record: nothing of its catalog
comes back from its files. This page builds no rebuild: it is a tool of the
schemas repository today.

## Storage

The settings group gets a tile, **storage**, “Volumes, and what takes the
room”, which opens `/portal/storage`. The page has four parts, each a table
of the design system, and with R.C42 a fifth, the free-space floor.

### The volumes

One row for each disk: a volume, or the volumes that share a filesystem id,
named together.

| Column | Holds |
|---|---|
| **volume** | “library”, “databases”, “backups”, “event broker”; several on one disk as “one disk: library, databases, backups” |
| **size** | the filesystem's size |
| **used** | size less free, and its share in per cent, with the design system's status: critical at or above `spec.alerts.volumeFullPercent`, a warning from 10 points below it |
| **free** | what is free |
| **measured** | how long ago |

**measure now** (quiet) has the operator measure at once
(`POST /api/portal/storage/measure`). A volume that could not be measured
shows the size its claim asks for and “not measured”.

Sizes are written as the catalog console writes them: in decimal units, in
MB below 1 GB, then in GB with one decimal and no trailing zero, and in TB
from 1,000 GB.

### The free-space floor

The floor (R.C42) is how much of the library's disk stays free. Two marks, in
per cent of the disk: under **pause below** what fills the library is paused,
above **resume above** it goes on. This page is the one place they are set;
they are `spec.automations.floor` of the resource
([the switch](#the-switch-in-the-resource)).

`GET /api/portal/storage` answers `floor`: the two marks and its `state`.
portal-api sets the state at each new measuring of the library's disk: `below`
under the first mark, `above` over the second, what it was between them, at
first `above`, and `not-measured` where the disk was not measured for more than 3
hours.

The platform's automation `zaentrum.free-space-floor` does the pausing. It
runs after each measuring and at each question it is asked, and reads that
state:

- **Below** it pauses every approved automation that says `fills`, but
  one an admin paused. Where an admin lifts its pause, the next measuring below
  sets it again.
- **Above** it lifts the pauses it set itself.
- **At a decision point it is handed** it answers below the floor with the
  outcome that waits, `later` before a new title's first encode
  ([the pipeline](../catalog/pipeline.md)) and `hold` before an addon takes a
  release, both with the reason `below-floor`. Above it answers `now` and
  `take`. A point is handed to it as to any automation, by an admin.
- **The admins are told**, while it is on, by the alert A volume is almost full,
  which then starts for the library's disk also where its free space is below
  the first mark, whatever `spec.alerts.volumeFullPercent` says, and ends for
  it once neither holds; and of each automation it pauses, by
  [the sixth alert](#the-sixth-alert).
- **Only an admin pauses it.** Neither an automation nor its own flow does.
- **What a person does by hand is not paused:** a scan, a title packaged on
  request. Nothing is deleted.
- **Where the library's disk was not measured for more than 3 hours**, it
  changes nothing, gives no answer at a point, and its run fails with
  `no answer`.

The storage page has a part **free-space floor** under the volumes (figure 21,
in the section [Automations](#the-floor-on-the-storage-page)). `PATCH
/api/portal/automations/settings` writes the two marks.

### The library

Four rows with their size and their share of what is used on the library's
disk:

| Row | Is |
|---|---|
| **packages** | the sum of every title's package: the one in use, not one being built or replaced |
| **originals kept** | the sum of every original that is on disk: a title's, and an extra's once the extra has its package |
| **extras** | the sum of every extra's package, and of its file while it waits to be packaged |
| **everything else** | what is used on the library's disk and is none of the three, nor a database or a backup where those are on the same disk: arrivals no title has yet, the trash, a package being built or replaced, the records and their images, files the catalog does not know and, on a disk the library shares, whatever else is on it |

The catalog's writer answers the three sums and the largest titles in one
query, `libraryStorage`, for admins:

| Field | Holds |
|---|---|
| `packagesBytes`, `originalsBytes`, `extrasBytes` | the three sums |
| `titles` | how many movies and shows have a file or a package |
| `unsized` | how many files and packages the catalog holds without their size |
| `largest(limit, offset)` | the movies and shows ordered by what they take, the largest first: `id`, `title`, `type` (`movie`, `series`), `year`, `packageBytes`, `originalBytes`, `totalBytes`, `unsized`. A show is one row with the sum of its episodes; a title's extras count with it. `limit` is 50 by default and 200 at most |

The sums are of what the catalog has recorded. Nothing walks the disk. Where
`unsized` is above 0 they are partial, and under the four rows the page says
**sums** “partial” and **without a size** with the number.

- A title is a movie, an episode or a music track, and all three count in the
  sums. `titles` and `largest` are of movies and shows.
- An original counts while the catalog has it on disk, as the catalog
  console's own figure for a title has it: every source that is present or
  kept beside a newer one, one that still lies in the arrivals included. One
  on its way to the trash does not count.
- An extra counts while it is not removed.
- A file or a package the catalog holds without its size, or with a size of 0,
  adds nothing to a sum and counts in `unsized`: of the library once, as a sum
  counts it, and of the row of each movie or show that has it.
- In a row of `largest`, `packageBytes` is the title's packages and its
  extras' packages, `originalBytes` its originals and its extras' files,
  waiting or kept, and `totalBytes` the two. A show's row adds up its
  episodes, an episode that another's file covers once. A figure is 0 where
  there is none.
- `titles` counts every movie and show that takes anything: a file or a
  package of its own, of its episodes or of its extras. `largest` lists
  exactly those, by `totalBytes`, the largest first, and by `id` where two
  take the same.
- An episode with no show above it counts in the sums and has no row.
- `limit` and `offset` follow the catalog's other lists: a limit outside 1 to
  200 is 50, an offset below 0 is 0. No value is refused, and a caller who is
  no admin gets the catalog's own refusal.

### The databases

One row for each platform database, with its size: “catalog”, “apps”,
“identity”, “portal”. With external databases the part is not shown.

### The largest titles

The 50 titles that take the most, with the columns **title**, **kind**
(“movie”, “show”), **package**, **original** and **total**. A title leads to
its page in the catalog console. **show more** adds 50.

### The storage interface

| Route | Does |
|---|---|
| `GET /api/portal/storage` | `volumes[]` as `status.storage.volumes[]` has them, joined by disk; `databases[]`; `library` (`packagesBytes`, `originalsBytes`, `extrasBytes`, `titles`, `unsized`) and `largest[]`, asked of the catalog's writer with the admin's own sign-in, and `otherBytes`, which portal-api works out and never lets fall below 0; `libraryError`, a sentence, when the catalog did not answer. It takes `limit` and `offset` for the titles |
| `POST /api/portal/storage/measure` | sets `zaentrum.io/storage-request`; 202 with `request`, the value it set |

`GET /api/portal/storage` also answers `request`, the measuring answered
last, as `status.storage.request` has it. Both are for admins. portal-api
declares them as commands of `zae`
([commands from a terminal](#commands-from-a-terminal)):

| Command | Does | Calls |
|---|---|---|
| `zae portal storage` | the volumes, the library's four rows, the databases and the 10 largest titles; `--limit` and `--all` for more titles | `GET /api/portal/storage` |
| `zae portal storage measure` | has the operator measure at once; `--wait` waits for it, 2 minutes at most, until `request` is the answer's, and prints what `zae portal storage` prints | `POST /api/portal/storage/measure` |

## The database page

The database page, `/portal/database`, stays as it is built: seven chosen
tables, read-only, a page of rows at a time, a secret masked and a long value
cut. Four of them are the catalog's: its items, the pipeline's status of each
item, the processing steps and the playback assets. portal-api reads those
from the catalog's database itself, on the login the chart gives it, which
[ADR-0003](../../docs/adr/0003-catalog-cqrs-sole-writer.md) rules out:
nothing but katalog-api and katalog-manager touches the catalog's database
(story [zaentrum-portal#19](https://github.com/zaentrum/zaentrum-portal/issues/19)).
With R.C27 it reads them through katalog-manager, the catalog's own service.

### Where each table is read

| Tables | Read by | From |
|---|---|---|
| `portal.apps`, `portal.spaces`, `portal.tiles` | portal-api, as today | the portal's database |
| `katalog.items`, `katalog.status`, `katalog.steps`, `katalog.playback` | katalog-manager, asked by portal-api with the admin's bearer at `/api/manage/query` | the catalog's database |

katalog-manager offers admins two queries for it:

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `debugTables` | nothing | the four tables, each its key, its label, its description and how many rows it holds, or -1 where they couldn't be counted | |
| `debugRows` | `table`, a key `debugTables` answers; `limit`, 100 when left out and 500 at most; `offset` | the table's columns, and a page of its rows, each value as text, a secret masked and a value longer than 400 characters cut, as portal-api's browser writes them today; the total, the limit and the offset | `NOT_FOUND`, for a key it doesn't know |

- **The same tables.** Each answers the columns and the order the page reads
  today, the labels and descriptions with them. They are katalog-manager's
  own, kept in its code and never taken from the request, so that a
  migration that changes a column changes the read with it, in the one
  service that owns the schema.
- **Read-only.** Each read runs in a read-only transaction that may take 6
  seconds, as portal-api's does today.
- **portal-api** lists its own three tables and the four `debugTables`
  answers at `GET /api/portal/debug/db/tables`, and reads a catalog table's
  rows with `debugRows` at `GET /api/portal/debug/db/rows`, each in the
  shape it answers today. Where katalog-manager doesn't answer within 6
  seconds, the list holds the catalog's four with -1 rows, and their rows are
  answered 502 with “The catalog did not answer.”; a refusal of
  katalog-manager's is answered with its status and its sentence. portal-api
  opens no connection to the catalog's database any more.

### The database page from a terminal

The database page has no command of `zae` yet. A command for it follows
R.C27, declared by portal-api as the section Commands from a terminal sets
out, in a change of its own: declared before it, it would carry portal-api's
read of the catalog's database to the command line as well
([scope](../capabilities/scope.md)).

## Commands from a terminal

Everything an admin does in the portal or in a console can be done with `zae`
too ([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md)).
`zae` doesn't learn these commands one by one: each service with an admin's
actions declares them in its capability descriptor, as an addon does
([the CLI](../../docs/extending/cli.md)), and `zae` runs what the instance
declares. portal-api declares the registry, people, mail, alerts, backups
and storage, named `portal`, and the database page once it reads the
catalog through katalog-manager (section The database page);
katalog-manager the catalog's titles, rules, processing, settings,
collections, libraries and scans, named `catalog`. An addon's commands come
and go with the addon.

What has to run where no instance answers for it stays compiled into `zae`,
each for its reason:

| Command | Why it is compiled in |
|---|---|
| `zae login`, `logout`, `whoami`, `discover`, `require`, `doctor` | signing in, and finding out what an instance offers, come before any declared command; `doctor` checks an instance that may not answer at all |
| `zae setup` | the first-run checklist is what a platform needs before anything is installed on it that could declare a command |
| `zae platform` | the platform's version, its update and its parts, on which every declared command rests; while it updates, the services that declare are being replaced |
| `zae debug` | a part's logs, the event bus and the support bundle are read when something is wrong, when a service may not be able to declare anything |
| `zae addon` | installing is how an addon reaches the instance, so no addon can declare the command that installs it |
| `zae machine` ([installing and updating](../platform/install.md), I.C9; R.C19) | it runs on the machine itself, through the container: before there is an instance, and while it is replaced |
| `zae backup restore` (R.C18) | it must run while the instance is down: a restore stops portal-api, which declares every other command, and the identity provider, so the command goes on while nothing answers, and says when the platform is back and whether its sign-in went with the restore; on the first run nobody has an account to sign in with |

ADR-0025's third decision keeps compiled in what runs before there is an
instance, and, as the owner amended it on 2026-12-05, what must run while the
instance is down; the table holds each command that does, each for that
reason: it has to run where no service answers to declare it, or goes on
while the services that declare are stopped. Nothing is compiled in because
one declared call can't do what it needs: the service offers the one call
that does, as katalog-manager exports a whole show in one call, walking its
episodes itself, so that `zae catalog export` is declared as every other
command ([the library](../catalog/library.md#the-cli), L.C18). The same
decision names chino-api's
admin side and the operator among the services that declare. Neither
declares a descriptor of its own, and nothing of theirs is left out by it:

- **chino-api's admin routes** are reached through the services that
  declare: a person's data in the apps goes with `zae portal people remove`,
  which portal-api passes on with the admin's bearer, as the people page
  does; the streams playing now and an account's code come through
  portal-api the same way ([people](./people.md#from-a-terminal), P.C10,
  P.C14, P.C18); and a title is packaged with `zae catalog package`,
  katalog-manager's own operation for what chino-api's admin route asks.
- **The operator** has no route of its own outside the cluster: what it does
  is asked of it in the platform's resource, which portal-api writes for the
  backups, storage, mail and alerts it declares, and `zae platform` drives
  for the platform's version, its update and its parts.

A service that comes to have admin routes of its own that the admin's faces
call declares them, as katalog-manager does.

### The event bus from a terminal

`zae debug events`, compiled in, lists what the portal's event tap has read,
as the events page's table has it. With R.C26 it shows the rest of the page
too: `--topics` prints the bus's topics with their consumers, as
`GET /api/portal/debug/kafka/topology` answers them and the page shows them;
and `--follow` reads the tap again every 4 seconds, as the page's live tail
does, and prints only the events it hasn't printed, oldest first, until
Ctrl-C.

### What a service declares

The capability descriptor's version 2 says what an admin's command needs. A
descriptor of version 1 stays readable, and runs as it does today.

| Field | Says |
|---|---|
| `capabilityVersion` | `2`; a descriptor without the field is of version 1 |
| `base` | a platform service's path on the instance's own origin, under which its commands' paths lie: `/api/portal` for portal-api, `/api/manage` for katalog-manager. `zae` calls the instance's address, then `base`, then the command's `path`, never another host. Only a platform service names one, and only its own (section Whose descriptor it is); an addon's commands go through the portal's app proxy, as with version 1 |
| `commands[].name` | one to three words of lowercase letters, digits and hyphens, separated by spaces: `people add` is run as `zae portal people add`. No two commands of a service have one name |
| `commands[].role` | as in version 1, `user` or `admin`; or `none`, for a route that takes no sign-in, such as the first-run page's: `zae` then sends no bearer and asks for no sign-in |
| `commands[].params[]` | the command's inputs: `name`, in camelCase; `in`, where it goes, `path`, `query` or `body`; `type`, `string`, `int`, `bool`, `list` or `file`; `required`; `summary`, its line in the help; `values`, where only some are taken: a list of them, or a map from the word typed to the value sent (section How an answer is shown); `default`, never for a `file` input or a `secret` one; `positional`, an argument in place of a flag, in the order declared, a `list` only as the last, which takes every argument left; `secret`, a value that never goes on the command line; `clear`, the value that empties it (section The body) |
| `commands[].body` | the request's body as JSON, with `"{name}"` where an input's value goes and `"{plan.<path>}"` where a value of the plan's answer goes. For katalog-manager a GraphQL operation: its `query` fixed in the descriptor, its `variables` filled the same way, and `result`, the path to the answer under `data`; a GraphQL error is the service's refusal |
| `commands[].confirm` | that the command changes something, so `zae` shows its plan and asks: `plan`, a read whose answer is shown as the plan where the inputs say too little, such as what a delete takes with it, with an `output` of its own or `as` (section How an answer is shown); `type`, what has to be typed to go on, for what can't be got back: an input's value, `{"input": "username"}`, or a value of the plan's answer, `{"plan": "title"}`; `typeWhen`, a `bool` input: the value is typed only while it is given, and otherwise the question is “go on? [y/N]”; `typeIf`, `stop`, `done` and `bind`, which go by the plan's answer (section How zae runs a declared command) |
| `commands[].output` | how the answer is shown (section How an answer is shown): `items`, the path to the rows, with `columns`, each a heading and a path; `fields`, the lines for one thing, each a label and a path; `lines`, sentences, each printed where its `when` holds; `sections`, several of these one after another; `file`, an answer to write to a file; `follow`, what `--follow` follows: `stream`, a path at the service that sends server-sent events, and `key`, the path, or a list of paths, whose values together are a row's key in the command's own answer; `refusal`, `"full"` where a refusal of the command is printed in full (section How zae runs a declared command) |
| `commands[].page` | how a list is paged: `size`, the input that carries how many, with `default`, 50 where it names none, and `max`, the most `--limit` takes, 500 where it names none and never more; `offset` or `cursor`, the input that carries where the next page starts; `next`, the path to the next cursor in the answer; `total`, the path to the count of all, where the service gives one. The inputs it names are filled by `zae`, from `--limit` and `--all`, and take no flag of their own, so they may carry any name, `limit` and `offset` included |
| `commands[].wait` | what `--wait` follows once the call is answered: `read`, a read made every 5 seconds; `until`, a `when` (section How an answer is shown), its `path` in the read's answer and in `is` the values that end the wait, one of which may be `"{answer.<path>}"`, a value of the call's own answer; `failed`, a `when` of the values that end it as failed, read only on the read where `until` holds; `output` or `as`, what is printed of the read where the wait ends or its time is up, with a `when` that may name `"{answer.<path>}"` as `until` does (section How an answer is shown); `limit`, how long it waits where `--timeout` says nothing, 60 minutes at most |
| `commands[].timeout` | how long one call may take, 10 minutes at most; 60 seconds where it says none. For an answer that is a file, how long it may go without a byte, so that a file of any length is written whole |
| `checks[]` | as in version 1, `name` and `path`; and `role`, who may run one (section Declared checks) |

A descriptor of version 2 may also hold `extends`: what an addon adds to the
apps people watch in. [Chino's chapter 19](../chino/addons.md#193-what-an-addon-declares)
specifies the section and what portal-api does with it; `zae` ignores it.

A **read**, in `plan`, `wait` and a check, is a call that changes nothing,
declared as a command's call is: a `path` that is a GET at the service, its
placeholders filled from the command's inputs, or for katalog-manager a `body`
that holds a GraphQL query.

**A path**, every one a descriptor declares, a command's, a read's in `plan`
and `wait`, a stream's in `output.follow` and a check's, holds to the rule of
an addon's `setup.path` ([the CLI](../../docs/extending/cli.md#components-and-setup)):
it starts with `/`; it has no `//`, no `.` or `..` segment, spelled out or
percent-encoded (`%2e`, `%2e%2e`, `.%2e`), and no segment that holds `..`
anywhere in it, as `/api/range/1..5` does; no `\` and no encoded `/` or `\`;
it names no scheme or host; it has no `#` fragment, no space, no control
character and no character outside printable ASCII, as it is written and once
it is decoded, so that no letter that looks like another's leads elsewhere.
A query is allowed. A placeholder `{name}` is filled inside one
segment, never across a `/`. The rule holds for a platform service's paths under its `base` as
for an addon's under the app proxy, so that a path never leaves the service
it is declared for, whatever a proxy in front of the platform does with dot
segments. A placeholder's value is held to it too: `zae` refuses a value that
is empty, `.` or `..` before anything is sent, as usage.

**The shape of version 2.** A service is called by one word of lowercase
letters, digits and hyphens that starts with a letter, so that no name is
another's in capitals, in another script's letters or with a space after
it. A command's name is one to three such words with one space between
them, none starting with a hyphen, as a flag does. An input's `in` is
`path`, `query` or `body`, or says nothing; its `type` one of those the
table names, or nothing, a `string`; a command's `role` `user`, `admin` or
`none`, and a check's `user` or `admin`. No object of a descriptor names a
key twice, nor two keys that differ only by case. A descriptor that breaks
one of these is left out (section Whose descriptor it is). These hold for
version 2 alone: a descriptor of version 1, a service `My_Addon` or a
command `list_all` among them, is held to what it was held to before, and
to the words `zae` keeps, the base and the rule of a path.

**Where an input goes** where its `in` says nothing: into the path where the
path names it, else into the body where the body names it or it is a `file`
or a `secret`, else into the query.

### The body

- **An input that is not given is left out**: its key leaves the body, its
  variable the operation and its parameter the query. So a command that
  changes what it is given changes nothing else. A `default` counts as given,
  and a required input is never left out. A `file` input and a `secret` one
  take no `default`: nothing of the descriptor fills them, only what the admin
  gives on the command line.
- **`"{name}"` stands for the input's value as JSON** of its type: a string, a
  number, `true` or `false`, a list of strings. A list's flag given once and
  empty is `[]`.
- **An input's `clear` value**, given, is sent as `null`, and a list's as `[]`:
  `--rating-cap none` takes a rating cap off, `--max-height none` a limit. A
  value the route itself reads as empty, such as an empty `--email`, is sent
  as it is given.
- **A path's placeholder `{name}`** is filled with the value, escaped as one
  segment of a path, a letter outside ASCII too, `Zürich` as `Z%C3%BCrich`; a
  value that is empty, `.` or `..` is refused, as the rule of a path has it. In
  an automation's call so is one that holds `/`, `\`, `%`, `..` or a control
  character.
- **A `secret` input goes into a body, never into an address**, as a path
  and a query are written into every log on their way. A descriptor whose
  secret input is declared `in` `path` or `query`, whose secret a path of
  the command holds as a placeholder, its call's, its plan's, its wait's or
  its stream's, or whose secret is an input of a call that carries no body,
  a GET or a HEAD that declares none, is left out by portal-api, and `zae`
  does not run such a command: it sends nothing.
- **A `file` input** is sent as the body itself, with the media type its name's
  ending says, where the command has no `body`; a command has one at most.
  Where it has a `body`, `"{name}"` stands for the file's text, read as UTF-8,
  as a string: `zae catalog subtitles add` sends a subtitle's text so. `zae`
  reads the file only from the path typed for it on its own command line, or
  from stdin where that path is `-`, and names the file and its size before
  it sends anything (section How zae runs a declared command).
- **`"{plan.<path>}"`** is the value at that path of the plan's answer, as the
  question showed it: `zae catalog rework matching` sends back the count and
  the fingerprint of the titles it asked about, so that nothing is queued when
  the titles changed meanwhile.

### How an answer is shown

A command's `output` says how its answer is printed; a plan's and a wait's
read are printed the same way. So the words of a declared command are the
descriptor's, and `zae` knows none of them.

- **The parts.** `items` is a table: the path to its rows, and `columns`, each
  a `heading` and a `path` in a row. `fields` are lines of a `label` and a
  value, each with a `path`. `lines` are sentences, each a `text` and, where
  it is printed only sometimes, a `when`. A column and a field may name a
  `format` and `values`. An `output` is one part, or `sections`, parts printed
  one after another, each with a `title` above it where it has one:
  `zae portal storage` prints the volumes as a table, the library as a
  sentence, then the databases and the largest titles as tables.
- **A sentence's text** holds `{<path>}` where a value of the answer goes,
  `{<path>|<format>}` where it is written in a format, and `{input.<name>}`
  where an input's value goes as it was given:
  `"last backup: {last.name}, {last.at|age} ago"`. Its `values` name, for a
  path, the words its values are written as. `{input.<name>}` never names a
  `secret` input: portal-api leaves out a descriptor whose sentence does
  (section Whose descriptor it is), and `zae`, given one all the same, writes
  “set” in its place.
- **`when`** holds a `path` and one of `is`, the values for which it holds;
  `not`, the values for which it doesn't; or `set`, `true` where the path
  holds a value that is not `null`, empty, `0` or `false`, and `false` where it
  holds none: `{"path": "state", "is": ["none-yet"]}`,
  `{"path": "last", "set": true}`. A sentence, a field or a section whose
  `when` doesn't hold is left out. So “1 title” and “2 titles” are two
  sentences, one for `is` 1, the other for `not` 1. A `when` may also name in
  `with` a `bool` input that has to be given as well, so that a plan shows
  what goes with `--files` only where `--files` is given; a command whose
  `with` or `typeWhen` names no `bool` input of it is not run, and a
  `zae` that doesn't know `with` shows the part without the input too.
- **The formats.** `bytes`: in decimal units, in MB below 1 GB, then in GB
  with one decimal and no trailing zero, and in TB from 1,000 GB, as the
  storage page writes sizes. `age`: how long ago a time was, in its largest
  whole unit, “45 seconds”, “12 minutes”, “3 hours”, “2 days”. `date`: a time
  as the section Words writes one, “15 November 2026, 00:00”, in the time zone
  of the machine `zae` runs on. `count`: a whole number with a comma between
  thousands, “1,204”, and of a list how many it holds. A value without a
  format is written as it comes; a list of strings joined by “, ”; `null` as
  “—”.
- **`values`**, on a column, a field or for a sentence's path, map a value of
  the answer to the words it is written as, `null` included:
  `{"true": "whole", "false": "incomplete"}`; a value they don't name is
  written as it comes. On an input they map the word typed to the value sent,
  as for a GraphQL enum, `{"movie": "MOVIE", "package-size": "PACKAGE_SIZE"}`;
  then only those words are taken, and `--help` lists them.
- **A plan and a wait** are printed with an `output` of their own, or with
  `as`, the name of a command of the same service whose read is the same route
  and whose output they borrow: `zae portal backups look --wait` ends with
  what `zae portal backups` prints (`"as": "backups"`). A wait's own sentences
  say how a run ended, by `when`: “a backup was made: {last.name},
  {last.bytes|bytes}” where `state` is `ok`, “the backup failed:
  {failure.reason}” where it is `failed`. A plan without either is printed as
  fields, a label for each value at the top of its answer.
- **A `when` of what a wait prints**, of a section, a sentence or a field, in
  its own `output` or one borrowed with `as`, may name `"{answer.<path>}"`, a
  value of the call's own answer, in `is` and `not`, as `until` does. A wait
  prints its read where its time is up too, so a sentence of how a run ended
  stands in a section that holds only of the request asked for,
  `{"path": "request", "is": "{answer.request}"}`, and what says where it
  stood in one with `not` in place of `is`. So no sentence about an end is
  printed for a run before the one asked for. A `zae` built before this
  compares the text as it is written: an `is` that names it matches nothing
  and a `not` leaves nothing out for it, so it prints where it stood and no
  sentence about an end.
- **`--json`** prints the service's answer as it came, whatever `output`
  says; a plan's and a wait's too.
- **Text, and nothing else.** What `zae` prints of a descriptor, a summary,
  a heading, a label or a sentence, and of an answer, a plan's, a wait's or
  an event's, holds no control character: each one, C0 or C1, DEL and the
  escape that starts a terminal's sequences among them, and each
  bidirectional formatting character, is written as a space, as the alerts
  write one (section Words, The alerts). So no service sets the terminal's
  colours, its title or its clipboard, or rewrites the plan and the question
  above it. With `--json`, `zae` writes the answer out again with its own
  encoder, the same values, so that such a character in a string is an
  escape, `\u001b`; a file written to `--output` is written as it came.

### Whose descriptor it is

- **portal-api decides which descriptor is the platform's, never the
  descriptor.** It knows the platform's own services in its code, each by its
  name, where it is reached and its base: itself, `portal`, whose descriptor
  is in its code, at `/api/portal`; katalog-manager, `catalog`, at its Service
  in the platform's namespace, at `/api/manage`. A platform service that comes
  to declare commands later is added to that list with it. These alone may
  name a `base`, each its own.
- **An addon's descriptor is the one its registry entry serves.** portal-api
  reads an addon's descriptor at the proxy address of an app of the registry
  that is switched on, and ties it to that app: it writes `proxyKey` itself,
  as the app's key, whatever the descriptor says, so that an addon's commands
  go through its own proxy and no other addon's. The descriptor's `service`
  may differ from that key, as version 1 allows, and still names its
  commands: an install keys an addon's app by its `service`, and an addon
  whose descriptor set `proxyKey` to an app's key of its own runs as before.
  Where several apps that are switched on serve one address, the descriptor
  is read once and tied to the one among them that its own `proxyKey`, or
  else its `service`, names, and otherwise to the first of them by key; a
  `proxyKey` naming an app at another address is never kept. It reads a
  descriptor from no other workload: the platform's services are those it
  knows, and every addon is an app of the registry. A descriptor of version
  1 is held to the same, in the document of either version.
- **A name is one service's.** Where two descriptors would carry one
  `service`, both are left out, and the log names the name and both
  addresses; neither shadows the other.
- **portal-api writes each service's `kind`** into the document itself:
  `platform` for these, `addon` for every other, whatever a descriptor says of
  itself.
- **A platform service that doesn't answer is named so** (R.C28). The
  document of version 2 names every platform service portal-api knows. One
  whose descriptor it could not read, as katalog-manager's when it is down or
  slower than the reading's bound, is named with its `service`, its `kind` and
  `answered`, `false`, and `why`, `no answer`, and holds no command, check or
  topic; one whose descriptor these rules leave out is named the same way,
  with `why` `left out`. One that answers and serves no descriptor declares
  nothing, and is not named, as katalog-manager before it declares a
  command. A service that answered carries no `answered` key, as every
  service did before R.C28, so a `zae` reads a missing key as answered. So
  the document tells a service that doesn't answer from one that declares
  nothing, and a `zae` that reads it answers a command
  of that service with the line for it and exit 4, sending nothing, not as a
  command not offered; `zae require` answers it so too. The document of
  version 1, which names no platform service, stays as it is.
- **An app's key is one segment of a path** (R.C29), as the app proxy builds
  `/api/portal/apps/<key>/` from it: printable ASCII, no `/`, `\`, `%`, `?`,
  `#`, `;`, space or control character, and neither `.` nor `..`. The registry refuses
  another key, and an app's setup path that breaks the rule of a path
  ([the CLI](../../docs/extending/cli.md#components-and-setup)); discovery
  reads no descriptor of an app whose key or setup path breaks it, an app
  kept from before included, and its log names the app.
- **It leaves a descriptor out of the document**, whole, and its log says which
  and why, where one that is not the platform's names a `base`; where it
  calls itself by a word `zae` keeps for its own commands: in the documents
  of both versions a word a `zae` of version 1 keeps, `login`, `logout`,
  `whoami`, `doctor`, `discover`, `require`, `addon`, `platform`, `setup`,
  `debug`, `version` or `help`, and in the document of version 2 also a
  platform service's name, `portal` or `catalog`, or a word a newer `zae`
  keeps, `backup` or `machine`; where an input that takes a flag
  has the name of one of `zae`'s own flags (section How zae runs a declared
  command); where a `file` input or a `secret` one has a `default`; where a
  sentence names a `secret` input (section How an answer is shown); where a
  path breaks the rule of a path (section What a service declares); and
  where a platform service names another base than its own.
- **An install follows discovery.** portal-api refuses an addon's install
  whose descriptor discovery would leave out of either document, with the
  reason its log would give, so that no admin sees an install go well whose
  commands no `zae` is given: an addon that calls itself `portal`,
  `catalog`, `backup` or `machine` among them, though a `zae` of version 1
  would run its commands. With R.C30 `zaentrum`, `own`, `portal` and `catalog`
  are refused as an addon's `service` and as the key of its app, as they stand
  in an automation's name and in the pass for its calls; an addon kept from
  before under one of them declares no automation and is called with no such
  pass.
- **`zae` holds to the same**: it calls a `base` only for a service the
  document marks `platform`. A command of a service marked `addon` that names
  a `base`, a command whose `file` or `secret` input has a `default`, and a
  command with a path, or a read of its, that breaks the rule of a path, is
  not run: `zae` sends nothing, reads no file, prints the line of the section
  Words and ends with exit 1. Where the document holds two services of one
  name, as from a portal-api older than this section, `zae` runs neither's
  commands and answers as for a command not offered. Where it holds two
  services reached under one proxy key, the `proxyKey` of each or, where one
  names none, its `service`, as when a portal-api older than this section
  passed on a descriptor's own `proxyKey`, `zae` runs neither's commands: it
  sends nothing, prints the line of the section Words and ends with exit 1.
- **What an addon is given.** A command run through the app proxy reaches the
  addon with the admin's bearer, whole, as every request through the proxy
  does: the addon is trusted with it, as its console in the shell's page is,
  until a token exchange at the identity provider narrows the bearer to the
  addon alone ([what an addon is trusted with](../platform/trust.md#what-an-addon-builds-on)).
  The rules of this section, with `zae` following no redirect (section How
  zae runs a declared command), keep a descriptor to its own service and to
  the instance, and keep the admin's own machine out of its reach; they don't keep
  the admin's bearer from an addon that is installed.

### Which version a zae is given

- **Where a descriptor of version 2 is served**: at
  `/.well-known/zaentrum-capability-v2.json`, beside version 1's
  `/.well-known/zaentrum-capability.json`, never in its place. A portal-api
  older than R.C23 reads the path of version 1 alone, and reads every
  descriptor there as one of version 1: a command of version 2 would lose its
  inputs, its body, its question and its output, and go to every `zae` to
  run as a bare call. At a path of its own, no older platform sees it.
  portal-api reads the path of version 2 first, for discovery and for an
  install's manifest alike, and the path of version 1 where that one serves
  no descriptor: it answers 404 or a refusal (401, 403, 405 or 410), or
  something that is no JSON object, as an addon does that serves its
  console's page for every path it doesn't know. Both paths are read at the
  app's address, its scheme, its host and its path; and the path of version
  1 at that address's origin too, where the address has a path and serves no
  descriptor under it, as a portal-api before R.C23 read it there. So an
  addon written before version 2 is read as it was. A redirect there is not
  followed and leads to no other path: the descriptor is left out, and so is
  a JSON object at the path of version 2 that breaks a rule, with the
  descriptor of version 1 beside it not read in its place. A descriptor at
  the path of version 1 that says `capabilityVersion` 2 is left out, and the
  log says why. An addon that is to run on older platforms too serves a
  descriptor of version 1 there as well, with the commands version 1 runs
  and the same `ui`, `components` and `setup`; katalog-manager serves its
  descriptor at the path of version 2 alone.
  [The CLI](../../docs/extending/cli.md) and the release notes say from
  which release of the platform an addon may serve the path of version 2, as
  they say it of a hosted console of version 2 ([the home page](./home.md),
  H.C21).
- **`GET /api/portal/cli/discovery`**, asked for nothing more, answers version
  1, as today: `capabilityVersion` 1; every addon's descriptor of version 1 as
  it is; and of an addon's descriptor of version 2 its service, kind, version,
  topics and checks, and those of its commands that version 1 runs the same
  way: a name of one word, as a `zae` of version 1 takes one word for a
  command; no input but its path's placeholders, no body, no question, page,
  output, wait or follow, and the role `user` or `admin`. The platform's
  services are left out of it, as version 1 reaches nothing but the app proxy.
- **`GET /api/portal/cli/discovery?capabilityVersion=2`** answers version 2:
  `capabilityVersion` 2, and every descriptor in its own version, which it
  names. A portal-api that knows version 1 alone doesn't read the parameter
  and answers version 1, which a newer `zae` reads as such.
- **A reading that fails** (R.C29), as one that breaks off before its end or
  stops on a fault, answers the last complete reading where one is kept, in
  either version, and the document of version 2 says in `readAt` when that
  reading was made; the log says that the new one failed, and the next
  request reads again. Only where no complete reading is kept does discovery
  answer 503. A fault in the read of one descriptor is that descriptor's
  alone: it counts as a descriptor that could not be read, and the log names
  the app.
- **A `zae` asks for the newest version it knows**, and is answered with that
  one or an older one, never a newer. A document of an older version than
  portal-api knows lists in `newer` the commands it left out because they need
  a newer one, named as `zae require` names them (`portal.people.add`); a
  `zae` that reads it answers such a command with exit 6 and the line for a
  newer schema. Version 1 has no such list.
- **So a `zae` that knows version 1 alone** runs every addon's command it ran
  before, but those the rules of section Whose descriptor it is leave out,
  and answers `zae portal …`, `zae catalog …` and `zae require portal` with
  exit 3, not offered, where no addon calls itself so.
- **What the rules take from version 1** is named in the release notes a
  release ahead, as What an addon builds on has it for a change that breaks
  an addon: a descriptor a portal-api before R.C23 served and these rules
  leave out, one with a path that breaks the rule of a path or one of two
  that claim one name; and, for a `zae` of version 2 alone, an addon that
  calls itself `portal`, `catalog`, `backup` or `machine`, whose
  commands a `zae` of version 1 still runs.
- **The operator's verification Job** runs the `zae` of the platform's own
  tag, or `zae:latest` where no `zae` image carries that tag: one as new as
  the platform or newer, which asks for the newest version it knows.
- **The descriptor is one of the interfaces an addon builds on**
  ([Releases one can trust](../platform/trust.md#what-an-addon-builds-on)):
  version 2 is its next version, and version 1 stays served, as the document
  of version 1 above, for as long as that section has it.
- **Each service's tests hold its descriptor to what it serves**, as acquire's
  do: a command whose route or operation the service doesn't serve fails the
  build.

### Declared checks

- **`zae doctor` runs the declared checks only with `--sign-in`**, as the
  person it signs in as: in the operator's verification Job its own account,
  else the caller's sign-in. Plain `zae doctor`, outside-in and without a
  sign-in, says how many checks are declared and runs none.
- **A check is one read**, at the service's `base` for a platform service and
  through the app proxy for an addon, answered within 10 seconds. A 2xx
  answer passes; one that is `{"status": …, "detail": …}`, its status `ok`,
  `warn` or `fail`, says which, and its detail is printed after the check's
  name. A check whose `role` the person lacks is skipped, and says so; one
  that names no `role` is anybody's who signs in. A check answered 401 or 403
  for a person who has its role fails, as a sign-in that no longer reaches
  the service is what the verification after an update is there to find. Any
  other answer, or none in time, fails.
- **A platform service's check counts as `zae doctor`'s own**: one that fails
  fails the run, and with it the platform's verification after an update. An
  addon's counts as a warning at most: it is printed, and never fails the run
  or the verification, as no update of the platform is undone for an addon.
- **A platform service that doesn't answer fails the run** (R.C28): where the
  document names one with `answered` `false`, `zae doctor --sign-in` prints
  its line and fails, as for a platform service's check that fails, since its
  checks could not run. So a verification after an update never passes
  without the checks of a platform service that is down. Plain `zae doctor`
  says so too, and runs no check.

### How zae runs a declared command

- **Its name.** `zae <service> <words…>` is matched against the service's
  commands, the longest name first: `zae portal people add mia` runs
  `people add` with `mia` as its first argument, and `zae portal people` runs
  `people`. `zae require` names a command with dots between its words,
  `zae require portal.people.add`, the first word the service.
- **`zae`'s own flags** are `--url`, `--json`, `--yes`, `--limit`, `--all`,
  `--output`, `--force`, `--follow`, `--wait`, `--timeout` and `--help`, and
  version 1's `--arg`, `--query` and `--data`. No input of a declared command
  takes one of their names, or a name that ends in `-file` or `-stdin`, but
  the inputs its `page` names, which `zae` fills from `--limit` and `--all`
  and which take no flag: `GET /api/portal/storage` is paged by its own
  `limit` and `offset` so.
- **Inputs** are flags named after them in kebab-case, `--proxy-url` for
  `proxyUrl`, and the positional ones arguments, in their order. A list takes
  its flag again for each value. A `bool` is `--name` for true and
  `--name=false` for false. `zae <service> <command> --help` lists them with
  their lines.
- **A command that changes something shows its plan and asks**, as
  `zae platform` and `zae addon` do: the instance, what the command does, each
  input with its value, a secret as “set”, and the answer of its `plan`; then
  “go on? [y/N]”. Where `confirm.type` names a value, the question asks for
  that value to be typed instead, and with `typeWhen` only while that input is
  given. `--yes` goes on without asking. Without a terminal to ask on, such a
  command needs `--yes`, and exits 2 before anything is sent.
- **A question can go by its plan's answer**, with four members of `confirm`.
  `typeIf`, a `when`: the value of `type` is typed only where it holds, and
  where the answer holds nothing at its path, so that an answer that doesn't
  say never makes the question the weaker one. `stop`, a `when`: where it
  holds, the plan is shown and the command ends with exit 1, nothing asked and
  nothing sent, with `--yes` too; one with `set` `true` or `is` doesn't hold
  on a missing value and lets the call through, so a descriptor names what is
  there when the command may go on, with `set` `false` or `not`, and the
  service refuses such a call by itself too. `done`, a `when`: where it holds
  there is nothing to do: the plan is shown, nothing is asked and nothing sent,
  with `--yes` too, no id is asked of the answer for `bind`, and the command
  ends with exit 0; with `--json` the plan's answer is all that stdout holds.
  `done` goes by `is` alone, with at least one value and none of them `null`, no
  `not` and no `set`, and never holds where the answer has no value or `null` at
  its path: an answer that doesn't say is asked about and the call sent. It
  stands beside a `plan` and no `wait`. `zae` runs no command that declares it
  otherwise, and portal-api leaves such a descriptor out. A command whose `done`
  reads what its `secrets` name is closed to automations. Without a terminal and without `--yes` the
  command exits 2 as any that asks, before the plan is read. A `zae` that
  doesn't know `done` asks and sends, so the service answers such a call as one
  that changed nothing. Where an automation makes the call and `done` holds,
  nothing is sent, the call succeeds and it answers `null`, as a call of a
  service that answers without a body, a script's too. `bind`: an id at the path `plan`
  of the answer goes with the command's call as the query parameter `query`,
  and the service answers 409, nothing changed, where the call's words, such
  as a username, stand for another by then; where the answer holds no id
  there, the command ends with exit 1 and sends nothing, and a call without
  the parameter, from a `zae` that doesn't know `bind`, is the service's to
  take by its words alone or to refuse. Where a command declares one of the
  four and its plan's answer is no JSON object, it ends with exit 1 and sends
  nothing, with `--yes` too.
- **A refusal** is printed on one line, cut at 200 characters. With
  `output.refusal` `"full"` the service's own sentence is printed whole, to
  65,536 characters, without a secret and without the sign-in's bearer; an
  answer that holds no sentence, such as a proxy's page, is cut as before.
- **An answer** prints as its `output` says (section How an answer is shown):
  a table with its headings in capitals as in `zae`'s other tables, lines of
  a label and its value, sentences. Without an `output`, a list prints as a
  table, a column for each value of its first row, and one thing as lines of
  a label and its value. `--json` prints the service's answer as it came.
- **Pages.** A list prints as many rows as its `page` declares; `--limit`
  sets how many, and `--all` follows every page. After the rows it prints
  the count of all where the page names a `total`, or that there are more.
  Where the page names a `next`, there are more while the answer gives a
  cursor. Where it names neither, `zae` asks for one row more than it
  prints, and there are more where that row comes; the next page starts
  after the last row printed, and `--all` stops at a page that brings no row
  more. So a list without either takes, for its `size` input, one more than
  its `max`. The list paged is the `output`'s table, or among its `sections` the
  last that is a table. `--all` makes the command's call again for each
  page, and only a read is made again: on a command whose call is no GET and
  no GraphQL query, or that asks before it runs, `--all` is usage, exit 2,
  and `--limit` sets how many rows its one call lists. Without `--limit`,
  `--all` asks for pages of the page's `max`, where it names one and a `size`
  input; on a page with neither `next` nor `total` it asks for `max` rows and
  prints one less, so that it never asks past the `max`. `--all` reads 1,000
  pages or 100,000 rows at most; a list that goes on past them is printed as
  far as it was read, and the command prints its line on stderr, ends with
  exit 1 and follows nothing.
- **A file.** An answer that is a file goes to `--output FILE`, written to a
  name ending `.part` and renamed once the answer ended whole; nothing of it
  is cut, and a file that is there already is written over only with
  `--force`. Where `--output` names a folder, and on a terminal where it is
  left out, the file goes into that folder, or the current one, under the
  name the answer's `Content-Disposition` gives: `zae catalog export` writes
  `./Pioneer One.zip` so. A name that holds a `/`, a `\` or a control
  character, or that starts with `.`, is refused, and so is an answer that
  names none, with nothing written: `--output` then names the file. Without
  `--output` it goes to stdout where that is no terminal. While it writes, on
  a terminal, `zae` says how much it has written, and once the file is
  renamed it prints its path and its size. An answer that breaks off before
  its end leaves nothing: the `.part` file is deleted, and `zae` says how much
  had come and ends with exit 1.
  An input that is a file is read from the path typed for it, or from stdin
  where that path is `-`, and from nowhere else. Before anything is sent,
  `zae` prints the file's path and its size on a line of its own, in the
  question where the command asks and on stderr where it doesn't, `--yes`
  included, so that what leaves the machine is named every time.
- **A secret** is asked for on the terminal without echo, or read from a file,
  `--<name>-file FILE`, or from stdin, `--<name>-stdin`; it is never taken
  from the command line, and never printed. A required secret given neither
  way is asked for. An optional one is asked for only when its flag is given,
  bare: `zae portal mail set --password`; otherwise it is left out of the
  body, so that the password kept stays.
- **Following.** `--follow` keeps the stream of `output.follow` open until
  Ctrl-C. Where it names a `key`, `zae` makes the command's call again at each
  event and prints only the rows whose key, the values of its paths together,
  it hasn't printed, oldest first, so that a note telling a view to read
  again becomes the rows that are new. A row that changes in place, such as a
  step that goes from running to done, is printed again with each change
  where its key holds what changes: `zae catalog activity` keys a step by its
  id, its state and when it changed. Where it names none, `zae` prints each
  event as it comes. A list is read as holding its newest row first, so the
  rows that are new are printed from the last of them to the first. A
  stream that breaks is opened again within 30 seconds, and the call made
  once. A stream that ends before it sends an event, within 5 seconds of
  being opened, five times in a row, is no stream: `zae` opens it no more,
  prints its line and ends with exit 1. A command that declares `follow` changes nothing,
  as its call is made again: its call is a GET or a GraphQL query, and it has
  no `confirm`; portal-api leaves out a descriptor where it isn't so.
- **Waiting.** `--wait` follows `wait` once the call is answered: `zae` makes
  its read every 5 seconds until `until` holds, and prints what it read last.
  `failed` is read on that same read, once `until` holds: one of its values
  ends the wait with exit 1, any other with exit 0. While `until` doesn't
  hold, `failed` isn't read, so what an earlier run left, such as a backup
  that failed before, doesn't end the wait for the one asked for now. At its
  limit, or at `--timeout`, it prints where it stood, without a sentence of
  how the run asked for ended (section How an answer is shown), and ends with
  exit 4. A read that gets no answer is made again.
- **No redirect is followed.** `zae` follows no redirect for a command of the
  document, of either version: its call, the reads of its plan and its wait,
  its stream, a file it fetches, and a check. An answer of 3xx is the
  service's refusal: `zae` prints the line of the section Words and ends
  with exit 1, and sends nothing further; a check answered so fails, or
  warns for an addon's (section Declared checks). So no answer of a service
  sends a call, its method, its body or the admin's bearer to another route
  of the instance or to another host, the admin's own machine included, as
  portal-api's discovery follows none when it reads a descriptor.
- **Limits.** `zae` reads the discovery document up to 8 MiB, an answer
  that is no file up to 64 MiB, and one event of a stream up to 1 MiB; a
  file written with `--output` has none. What goes past one is never cut:
  the command prints its line, shows nothing of the answer, and ends with
  exit 1, or exit 4 for the document. portal-api reads an addon's
  descriptor up to 256 KiB and a platform service's up to 1 MiB, and
  leaves a larger one out, its log saying so.
- **A command of version 1** runs as before R.C23: its answer is printed as
  the service sent it, as compact JSON, and never as a table.
- **Exit codes** are the CLI's contract
  ([the CLI](../../docs/extending/cli.md#exit-codes--the-scripting-contract)):
  0 done; 1 the service refused, with its sentence, or the question was
  answered no; 2 usage; 3 not offered by this instance; 4 couldn't find out;
  5 the sign-in is missing or no admin's; 6 the command needs a newer version
  of the descriptor than this `zae` knows.

### Mail from a terminal

portal-api declares, as `portal`:

| Command | Does | Calls |
|---|---|---|
| `zae portal mail` | the server, the port, the encryption, the sender's address and name and the user, as the mail page shows them; whether a password is kept; whether mail is set up and ready; whether alerts are mailed, and to whom | `GET /api/portal/mail` |
| `zae portal mail set` | changes what it is given of the server and the sender, and keeps the rest as it is set: `--host`, `--port`, `none` for the encryption's own, `--encryption`, `--from`, `--from-name`, `--user`, empty for none, `--password`, a secret input asked for only when the flag is given, so that left out the password kept stays, needed for another server, port or user and for a weaker encryption (section The mail page), and `--alerts-to`, once for each further address alerts go to, given once and empty for none; asks first | `PATCH /api/portal/mail` |
| `zae portal mail test <address>` | sends the test mail to the address, and prints what the mail server answered | `POST /api/portal/mail/test` |
| `zae portal mail remove` | removes the mail settings; asks first | `DELETE /api/portal/mail` |

`PUT /api/portal/mail` writes the whole setting, as the mail page sends it: a
field it leaves out is emptied, the password alone kept. So portal-api serves
`PATCH /api/portal/mail` too (R.C24), which `mail set` calls:

- It takes the fields `PUT` takes, each optional. A field the body leaves out
  keeps what the resource holds, a port never set included, which then
  follows the encryption. `port` given `null` goes back to the encryption's
  own; `user` and `fromName` given empty, and `alertsTo` given `[]`, are
  emptied. The password is as with `PUT`: left out, `null` or empty, the one
  kept stays, and it is needed where `PUT` needs it.
- portal-api lays the body over the settings as they are, checks the result
  as it checks a body of `PUT`, with the same refusals and sentences, and
  writes it as `PUT` does. So `zae portal mail set --from media@example.org`
  changes the sender's address and nothing else. With a password kept for a
  user, `zae portal mail set --host smtp.example.org` is refused with
  “password: needed for a new server”; with `--password` it is asked for and
  the server changes. Where mail is not set up yet the body has to give `host`
  and `from`, as `PUT`'s does.
- It answers as `PUT` does, the resource's new generation, and refuses as
  `PUT` does, where the platform is not run by the operator or the cluster
  refuses; `mail set` then prints “Saved.”, the mail page's word.

The database page has no command yet: it follows once the page reads the
catalog's tables through katalog-manager (section The database page,
R.C27).

The other commands portal-api and katalog-manager declare are set out
where their pages are: the registry's in [the home page](./home.md#from-a-terminal),
people's in [People and what they may do](./people.md#from-a-terminal), and
the catalog's in [the catalog console](../catalog/console.md#from-a-terminal).

## Automations

An automation is what happens between the platform's steps, where an admin can
draw it, read it, change it, approve it and pause it: which titles are encoded
again and in which order, which of the due originals go first, what waits while
a volume is almost full. The steps themselves stay the platform's code. A step
says what it did on the event bus; an automation reads it, and calls the
commands the services declare ([commands from a terminal](#commands-from-a-terminal)).
The reasons are in
[ADR-0027](../../docs/adr/0027-automations-between-the-steps.md), and those for
the drawing, the code and the engine in
[ADR-0031](../../docs/adr/0031-an-automations-flow-is-drawn-and-is-code.md). What
the steps publish, where they can ask and what is never handed over is in
[the pipeline](../catalog/pipeline.md).

The platform runs with no automation at all: every decision point has a default
in the service that keeps it, and every page and command works as before.

### What an automation is

An automation is an object of the platform, kept in the portal's database. It is
no file. It has

- **a name**, its owner's word and one of its own, at most 32 lowercase letters,
  digits and hyphens: `zaentrum.free-space-floor` for one of the platform's,
  `<addon>.<key>` for an addon's, `own.<key>` for one made on the installation;
- **a definition**, which says all it is: the table below;
- **a draft**, at most one: the definition as an admin changes it. Only what is
  the installation's own has one;
- **versions**, numbered from 1. A version is a definition that was published or
  loaded, with who and when, and never changes. One of them is the version that
  runs;
- **a state**, its pauses, the values of its parameters, and its runs.

| In the definition | Says |
|---|---|
| `flow` | `1`, the number of this form |
| `title` | its name on the pages; `titles`, the same in other languages, by the language's code |
| `fills` | `true` where what it does adds to the library, so that the free-space floor pauses it |
| `campaign` | `true` where it works through a stock: a run then ends as done only where its progress is whole, or where nothing was left to do |
| `runs` | `at-once`, how many of its runs there are at once, 1 to 10, 1 where it says nothing. Every run that has not ended counts, one that waits too |
| `parameters[]` | what an admin may set without changing the flow |
| `starts[]` | what starts a run (section What starts a run) |
| `steps[]` | the flow (section The flow) |
| `layout` | where each start and step stands on the drawing; for a frame its size too |
| remarks | what an admin wrote beside an entry (section The flow as code) |

Each field with its form is in the section [Every field](#every-field). A
definition has 200 steps at most, frames four deep, and 256 KiB as code. One
past any of these has the one problem `too-large`, found before anything else in
it is looked at, and portal-api takes no request of more than 1 MiB for one.
Code of more than 256 KiB is not read at all, and a name in it of more than 200
characters is not taken: each is a fault. Its form is published in
zaentrum/schemas as a JSON Schema, as the facts are.

**What ships with the platform or an addon arrives with its release.** The
platform's own come in portal-api's image as code. An addon names its own in its
descriptor of version 2, under `extends.automations`, each with `key`, `path`,
where the addon answers the code, and `sha256`, its checksum. portal-api reads
them when it starts and when it reads the descriptors, and one that differs from
the last it loaded becomes that automation's next version, with the `release` it
came with. One whose checksum differs, that can't be read, that has a problem
which keeps it from being published, or that names a command that is never open
to automations is left out, and the page says why. Nobody edits what was loaded;
an admin copies it (section Copying one).

**What it may do is read from its steps**: the commands its steps and scripts
call, whether each changes anything, the decision points it answers, the facts
it reads, the automations it runs, and the kinds of data it sends to a model.
Nothing of it is typed a second time, and the approval shows it.

### What starts a run

A start has an `id`, a `kind` and `next`, the step a run begins with. An
automation may have several; each may begin at a step of its own.

| Kind | Starts a run |
|---|---|
| `hand` | at an admin's **run now** |
| `schedule` | at the times of `cron`, in [the platform's time zone](#the-switch-in-the-resource) |
| `fact` | when a fact of this name comes, `where` its fields hold the values named |
| `measured` | each time the volumes were measured |
| `point` | when a decision point asks (section Handing a decision point over): `catalog.before-encode`; or `*.<name>`, the point of that name of whichever addon has one, as the platform's automations name no addon |
| `flow` | when another automation runs this one |
| `failed` | when a run of another automation failed, of those in `of`, or of any |

`hand` and `flow` may say with `takes[]` what has to be given, in the form of
parameters; one without a `default` has to be there. **run now** then asks for
it. A run that a `failed` start began starts none itself where it fails, so that
no failure calls itself.

**A start by a fact** names it in `fact`, by its topic after the prefix. A
message of that topic is a fact where it is a JSON object of 64 KiB at most with
`occurredAt`, and one `eventId` is kept once. `where` is met where each field it
names holds the value: a list there means any of its values, a field of the fact
that is a list is met where one entry is, and a field the fact lacks meets
nothing. The fact is what started the run. A time without a fraction is held
against the platform's own cut to the second. Built, in no release yet.

- **One run.** A fact starts at most one run of an automation, by the first of
  its starts whose `where` it meets.
- **None** where the fact is from before the standing approval or the switching
  on; where it came or happened while the automation was paused or its approval
  was withdrawn; where it happened more than 7 days ago; where its `runId` is a
  run of this same automation, so that nothing goes round; and where it is about
  a title or an extra, by its `itemId`, else its `extraId`, that a run of the
  automation begun by a fact still goes on about. An approval that is carried
  over keeps the automation's place in the facts.
- **A command declared otherwise** than it was approved: the flow starts nothing
  by facts meanwhile, and those facts are passed over.
- **A limit for each title.** At most 20 runs in 24 hours about one title or
  extra, 100 about facts that name neither. The next is one failed run,
  `over its limit`, and then none until the day allows one.
- **A full queue.** While 10,000 runs of the automation wait to begin, facts
  wait. Those that got older than 7 days meanwhile are one failed run,
  `over its limit`.
- **A fact that can't be dealt with** in three looks is one failed run,
  `runner stopped`, and the facts after it go on.

### The flow

A flow is steps and the connections between them. A step has an `id`, a `kind`,
its settings and its **exits**. An exit names the step that follows; it may be
an earlier one, as a campaign goes back for its next batch. An exit that names
none ends the path: a run is `done` there, and `failed` where the exit was
`failed` or `late`, the second with the reason `no answer`.

| Kind | Does | Exits |
|---|---|---|
| `action` | calls one `command` with the inputs of `with`. One that declares a plan is asked for its plan first, and called with the same inputs and what the plan read. With `until-done` it waits for the end of what it began, as the command's `wait` declares it; a later step reads the call's own answer, and what the wait read last stands in the run log alone | `next` `late` `failed` |
| `choose` | takes the first of its `cases[]` that holds for `value` | each case by its name, `otherwise` |
| `each` | a frame: does its steps for every item of the list `in`, `at-once` 1 to 20 of them, `most` of them | `next` `failed` |
| `parallel` | a frame: does its 2 to 10 `branches[]` side by side, and goes on when all have ended | `next` `failed` |
| `wait` | waits `for` a time, `until` a time of day, or for a `fact` `where` its fields hold | `next` `late` `failed` |
| `ask` | asks the admins for a yes, with what `show` holds | `yes` `no` `late` |
| `tell` | tells the admins, in their bell, what `show` holds | `next` `failed` |
| `script` | runs `code` (section A script step) | `next` `failed` |
| `flow` | runs another automation with the inputs of `with`, and waits for its end | `next` `late` `failed` |
| `model` | asks a model (section A step that asks a model) | `next` `failed` |
| `answer` | gives a decision point one of its outcomes, and ends the run | none |
| `end` | ends the run as `done`, or as `failed` with a `reason` | none |

- **Every exit has a name.** `choose` has those of its cases and `otherwise`, and
  no `next`; `ask` has `yes`, `no` and `late`. Where no case holds and
  `otherwise` names no step, the path ends.
- **A frame holds steps** and says with `first` which begins. Connections stay
  inside it: none leads into a frame or out of it, and it ends when each path in
  it has ended. In an `each`, `{item}` is the item and `{index}` its number from
  1; in an `each` inside another these are the inner one's, and
  `{<outer>.item}` and `{<outer>.index}` the outer one's, by its id.
- **`on-failure`** says what an `each` does once an item failed: `stop`, where it
  says nothing, begins no further item, and what runs beside it ends before its
  next step; `go-on` does the others first. Either way it then takes its exit
  `failed`. An item whose failure is expected has its `failed` exit connected
  inside the frame, and has not failed. `parallel` does as `stop` does.
- **`end` inside a frame** ends the item or the branch, as done or as failed, and
  not the run. `answer` stands on the top level alone.
- **A frame's answer** holds `done`, `failed` and `left`, three numbers, and, of an
  `each`, `results`: one entry for each item it did, in their order, with
  `index`, `state` (`done` or `failed`), `reason` and `value`, what `gives` says.
  A list longer than `most` is done up to there, and `left` counts the rest,
  and with it those that were ended early; neither has an entry in `results`. An
  empty list is no failure. `{<frame>.reason}` is the reason of the first
  failure.
- **After a failure** in a frame that stops, what runs beside it finishes what
  it has sent and sends nothing new, and a wait for a time ends at once, `left`.
  A line has failed with the exit that names no step.
- **A choice** holds its `value` against each case: `is` or `not` one of some
  values, at `least` or at `most` a number, or both; or `set`, whether it is
  there at all. A value and what it is held against are of one type: the text
  `"true"` is not the yes `true`. A value that isn't there meets a case with `set`,
  `false`, and no other: `not` doesn't turn it round. Then `otherwise` follows.
- **Trying again.** `action` and `flow` may have `retry`: `times`, the first
  `wait`, doubled each time, and the `longest`. The step takes its exit `failed`
  after the last. What is tried how is in the section The runner.
- **A time limit.** A command's `timeout` bounds one call. `limit`, where it is
  written, bounds the whole step, its tries and the pauses between them included,
  and `late` follows once it is over. One shorter than the first pause between
  two tries leaves room for one try alone, and is a hint.
- **Without a `limit`** an `action` ends when its tries are over, by `failed`. With
  `until-done` it then waits for the end as long as the command's `wait` says, and
  `late` follows. An `ask` and a wait for a fact take `late` after 30 days, and a
  `flow` ends when the inner run does. A `model` step waits 60 seconds at most and
  is then `failed`.
- **`progress`** names how many are `done` and `of` how many, which the run's page
  shows.
- **1,000 steps without a wait** end a run as failed, and 100,000 in all, each
  `over its limit`. In an `each` the 1,000 are counted for each item. These and
  a changed command end the run also from inside an item: calls under way are
  written first, and no exit `failed` is followed.

A `tell` and an `ask` show names and values, in the order of the names, never a
sentence, and nothing a model wrote. A time among a `tell`'s values is written
as the pages write a time, in the bell and on the run's page. The bell names the
automation with its full name beside the title, and leads to the run.

### Where a value comes from

A value is written in braces: `"{start.<path>}"`, of what started the run;
`"{setting.<name>}"`, a parameter; `"{<step>.<path>}"`, of a step's answer;
`"{run.id}"` and `"{run.began}"`; in an `each`, `"{item}"`, `"{item.<path>}"` and
`"{index}"`. After a `failed` or a `late` exit `"{<step>.reason}"` says why. One
that stands alone keeps its type; with text around it, it becomes text. `{{` and
`}}` stand for the braces themselves.

- **A step's `reason` is the runner's own word**, one of the codes of [the run
  log](#the-run-log), also in `results`, and nothing stands under it. No later
  step reads an answer's own field of that name, which the run log keeps, and no
  part of a model's answer is named `reason`.
- **A `flow` step's answer** holds `run`, the inner run's id, and `state`, and
  nothing from inside the inner run.
- **A wait for a fact answers with the fact**, so that a later step reads its
  fields, and **an `ask` with `by` and `at`**, who answered and when. Who
  answered is a person's and goes into no command: a flow that would give it to
  one has the problem `value for: other service`.
- **A step that came before.** A value may name a step that is before this one on
  some path of the same level, or before the frame this one is in; not one on
  the level beside it. So a step after a choice may read either side's answer.
- **Out of an `each`** a value comes only through `results`, and through `done`,
  `failed` and `left`. **Out of a `parallel`** a step after it reads each step
  of its branches by its id, once the frame has ended.
- **A step done more than once** gives its last answer, and none where it failed
  the last time; in an `each`, the one of the same item.
- **A value that isn't there**, `null` among them, fails the step before anything
  is called, with the reason `value missing`: in an input of a command, of an
  automation or of a question, and wherever a step needs it to go on, as `in`,
  `where`, `until` or `limit` do. No input can be marked as one that may be
  missing; `choose` asks with `set` whether a value is there. What is only shown,
  in `show`, in `progress` and in `gives`, stays empty and is shown as “—”.
- **An empty text and an empty list** in an input of a command are `value missing`
  too, written so or come from a value: nothing is called. Who wants no filter
  leaves the input out. Written empty, it is a problem in the editor already.
- **An input a command doesn't declare** is a problem, `no-such-input` at its line,
  and so is a required one that is left out, `missing`. The inputs its `page`
  names are declared as the others are. The runner compares again before each
  call, as a command may have changed since, and ends the step without calling,
  `not declared` or `value missing`. What a script gives to `plan` and `call`, and
  what `with` gives an automation, held to its `takes[]`, is compared the same way.
- **A value over its range**, as an `at-once` of 40 from a parameter, fails the
  step, `over its limit`.
- **Nothing is computed.** A command, a fact, a decision point and an automation
  are named as they are, never by a value, so that the approval can show them.
- **What is a value's own service.** A command says which kinds of data its answer
  holds (`commands[].data`). A value of a command that says nothing, and one of
  the kind `person`, goes into no command of another service than the one it came
  from, and into no other automation through `with`. A script holds what it is
  handed and what its calls answer, and neither goes to a call of another
  service. An answer's `reason` takes it to no decision point of another
  service. A flow that does so can't be published, and the runner refuses the
  call or the step, `not declared`.
- **A secret** a command declares in its answer is not kept, and no later step can
  use it.

### Every field

The order is the order they are written in. **Needed** is `yes`, or the kinds
that need it; a field that isn't needed is left out. A field that a kind has no
use for is a problem, and one the form doesn't have a fault.

| Form | Is |
|---|---|
| name | 1 to 40 lowercase letters, digits and hyphens, none of them a hyphen at the ends |
| id | a name, of a start or a step, once in the whole flow, what stands in frames included. `start`, `setting`, `run`, `item`, `index` and `results` are refused |
| text *n* | a text of one line, *n* characters at most |
| language | `de`, `zh`, `pt-BR` |
| duration | a whole number and its unit: `30s`, `5m`, `12h`, `7d` |
| time | hour and minute of the day, `"22:00"`, in the platform's time zone |
| schedule | five fields, minute, hour, day of the month, month, day of the week from 0, Sunday, to 6: `0 22 * * *`. In each `*`, a number, `a-b`, a `/` with a step after `*` or `a-b`, and several of these with commas. Where both days are named, either starts a run |
| command | the service and the command's name: `catalog retry all` |
| step | the id of a step of the same level |
| value | anything, with values in braces |
| *form* or a value | the form, or one value in braces alone |

| In | Field | Form | Needed |
|---|---|---|---|
| the definition | `flow` | `1` | yes |
| | `title` | text 40 | yes |
| | `titles` | language: text 40 | |
| | `fills`, `campaign` | `true`, `false` | |
| | `runs` | `at-once`, 1 to 10, needed | |
| | `parameters`, `starts`, `steps` | lists | `starts`, `steps` |
| | `layout` | id: right, down; for a frame then width, height | |
| `parameters[]`, `takes[]` | `name` | name, once | yes |
| | `label` | text 60 | yes |
| | `labels` | language: text 60 | |
| | `type` | `int`, `percent`, `duration`, `time`, `bool`, `choice`, `text` | yes |
| | `default` | of its type | in `parameters` |
| | `least`, `most` | of its type, for `int`, `percent` and `duration`; for `text`, `most` alone, its length | |
| | `values` | list of text 60, for `choice` alone | `choice` |
| `starts[]` | `id` | id | yes |
| | `kind` | of the table in What starts a run | yes |
| | `title` | text 60 | |
| | `cron` | schedule | `schedule` |
| | `fact` | the fact's name | `fact` |
| | `where` | field: a fixed value, or a list of them | |
| | `point` | the point's name | `point` |
| | `of` | list of automations, for `failed` | |
| | `takes` | list, for `hand` and `flow` | |
| | `next` | step | yes |
| `steps[]` | `id` | id | yes |
| | `kind` | of the table in The flow | yes |
| | `title` | text 60 | |
| | `command` | command | `action` |
| | `flow` | an automation's full name | `flow` |
| | `with` | input: value, or a list of them, for `action` and `flow`; for `action` neither empty | |
| | `until-done` | `true`, `false`, for `action`; `true` only where the command declares a `wait` | |
| | `value` | value | `choose` |
| | `cases` | list | `choose` |
| | `in` | value, a list | `each` |
| | `at-once` | 1 to 20 or a value, for `each`; 1 without it | |
| | `most` | 1 to 10,000 or a value, for `each`; 10,000 without it | |
| | `on-failure` | `stop`, `go-on`, for `each`; `stop` without it | |
| | `gives` | value, read once the item has ended, for `each` | |
| | `for`, `until`, `fact` | duration or a value; time or a value; the fact's name: one of the three | `wait` |
| | `where` | field: value, or a list of them, for a wait for a fact | |
| | `show` | name: value, or a list of them, 20 names at most | `ask`, `tell` |
| | `calls` | list of commands, for `script` | |
| | `code` | text of several lines, 64 KiB | `script` |
| | `question` | value, of several lines | `model` |
| | `answer` | list | `model` |
| | `adapter` | text 40, or a parameter `"{setting.<name>}"` alone, for `model`; the default one without it | |
| | `outcome` | of the point, or `done`, `failed` | `answer`, `end` |
| | `reason` | for `answer`, a value, text 80, what gets longer through a value being cut there; for an `end` that failed, a reason of [the run log](#the-run-log) by its code, never a value, needed there | |
| | `progress` | `done` and `of`, both a value and needed, for `action`, `each` and `flow` | |
| | `retry` | `times`, 1 to 10, needed; `wait`, duration, `1m` without it; `longest`, duration, `1h` without it; for `action` and `flow` | |
| | `limit` | duration or a value, for `action`, `ask`, `flow` and a wait for a fact, 30 days at most, and for `model`, 60 seconds at most | |
| | `first` | step of the frame | `each` |
| | `steps` | list, the frame's | `each` |
| | `branches` | list, 2 to 10 | `parallel` |
| | the exits | step, in the order `next`, `yes`, `no`, `otherwise`, `late`, `failed`, each for the kinds that have it | |
| `cases[]` | `name` | text 40, once in its step, not `otherwise` | yes |
| | `is`, `not` | list of values | one group |
| | `least`, `most` | a number or a value | one group |
| | `set` | `true`, `false` | one group |
| | `next` | step | |
| `branches[]` | `name` | text 40, once in its step | yes |
| | `first`, `steps` | as of an `each` | yes |
| `answer[]` | `name` | name, once | yes |
| | `type` | `choice`, `number`, `text` | yes |
| | `values` | list of text 60, for `choice` alone | `choice` |
| | `least`, `most` | a number, for `number`; for `text`, `most` alone, its length, a whole number | |

### The flow as code

The code is the whole definition as text, in a strict part of YAML. The drawing,
the list and the code show the same definition, and a change in one is there in
the other two at once. The free-space floor:

```yaml
# Keeps room on the library's disk.
flow: 1
title: free-space floor

starts:
  - id: measured
    kind: measured
    next: read-floor
  - id: before-encode
    kind: point
    point: catalog.before-encode
    next: read-room

steps:
  - id: read-floor
    kind: action
    command: portal storage
    retry:
      times: 3
      wait: 1m
      longest: 10m
    next: read-automations

  - id: read-automations
    kind: action
    command: portal automations
    next: which-side

  - id: which-side
    kind: choose
    value: "{read-floor.floor.state}"
    cases:
      - name: below
        is: [below]
        next: hold-back
      - name: above
        is: [above]
        next: let-go
    otherwise: not-measured

  - id: hold-back
    kind: each
    in: "{read-automations.automations}"
    on-failure: go-on
    first: fills
    steps:
      - id: fills
        kind: choose
        value: "{item.fills}"
        cases:
          - name: fills the library
            is: [true]
            next: pause
      - id: pause # one an admin paused stays the admin's
        kind: action
        command: portal automations pause
        with:
          name: "{item.name}"

  - id: let-go
    kind: each
    in: "{read-automations.automations}"
    on-failure: go-on
    first: fills-too
    steps:
      - id: fills-too
        kind: choose
        value: "{item.fills}"
        cases:
          - name: fills the library
            is: [true]
            next: resume
      - id: resume
        kind: action
        command: portal automations resume
        with:
          name: "{item.name}"

  # The disk was not measured for more than 3 hours.
  - id: not-measured
    kind: end
    outcome: failed
    reason: no-answer

  # A question is answered from the same figure.
  - id: read-room
    kind: action
    command: portal storage
    next: room

  - id: room
    kind: choose
    value: "{read-room.floor.state}"
    cases:
      - name: below
        is: [below]
        next: later
      - name: above
        is: [above]
        next: now
    otherwise: not-measured

  - id: later
    kind: answer
    outcome: later
    reason: below-floor

  - id: now
    kind: answer
    outcome: now

layout:
  measured: [0, 60]
  before-encode: [0, 440]
  read-floor: [200, 60]
  read-automations: [400, 60]
  which-side: [600, 60]
  hold-back: [810, 0, 400, 150]
  fills: [16, 48]
  pause: [216, 48]
  let-go: [810, 180, 400, 150]
  fills-too: [16, 48]
  resume: [216, 48]
  not-measured: [810, 370]
  read-room: [200, 440]
  room: [400, 440]
  later: [600, 390]
  now: [600, 500]
```

Its third start, before an addon takes a release, is left out here: it is a
start of the kind `point` like the second, answered with `take` or `hold`.

- **One definition has one text.** The writer has one order for the fields, one
  way to write each value, and a blank line between two steps. So two versions
  compare line by line, and a step that was moved changes one line of `layout`.
- **Text the reader takes** is YAML without anchors, tags, a second document,
  braces or folded text. A list or a text with several lines is written one
  way each: `[a, b]`, or a `-` for each value, and `|`. Nor is a control
  character, but for the tab: in quotes it is written as an escape. What isn't
  taken is refused with its line.
- **A sign that is not seen**, as a sign of direction or a space of no width, is
  written as an escape, in quotes. A remark can't hold one, and a script that
  holds one is a problem, `hidden-sign`. Which signs these are is a list in
  zaentrum/schemas.
- **What some YAML reader takes for something else.** Only `true`, `false`,
  `null` and numbers as they are usually written are no text. `yes`, `22:00` and
  `2026-12-28` typed without quotes are read as the text they are, and written
  in quotes, a field's name too: the exits `"yes"` and `"no"`. A number in
  another form (`010`, `1e3`, `.5`), `True` and `~` are refused without quotes.
- **A remark is kept.** One above an entry, or at the end of its line, belongs
  to that entry, moves with it and goes with it; one after the last entry
  belongs to the whole. One on a single value of a list goes above the list.
  Blank lines are the writer's. In the definition as JSON the remarks are the
  field `notes`.
- **`layout` stands last**, a line for each step: how far right and how far down,
  in a frame from the frame's corner; for a frame its width and height after
  them. A line whose step is gone is dropped. A step without a line is placed by
  the editor. A comparison leaves `layout` out.
- **What stands in the code as typed** is written anew, in the one form, with the
  next change on the drawing or in the list, and at **publish**.
- **No secret.** A definition holds no password and no key, as an automation has
  none.

The reader, the writer and the check for problems are in portal-api and in the
portal, and both hold to one set of texts in zaentrum/schemas: what each reads,
writes and refuses, and with which code at which line.

### Approving one

Nothing an automation brings runs before an admin has approved it.

- **An approval holds for what was shown, and for nothing else**: the starts,
  the commands, the decision points, the facts and the automations it runs, the
  kinds of data sent to a model and where they go, whether it fills the library,
  the parameters with their defaults, the words it shows to an admin, the flow
  and its scripts. It is kept by the **hash of the meaning**: the SHA-256 of the
  definition as canonical JSON
  ([RFC 8785](https://www.rfc-editor.org/rfc/rfc8785)) without what the next
  table names. **approve** and **publish** name that hash, a hash of what the
  commands declare, and where the data goes, as the admin was shown them; where
  one of them changed since, it is refused and nothing is approved.
- **What changed is read from the same definition.** Every path the hash covers
  that differs is a line of the question, with its old and its new value: an exit
  that leads elsewhere, `retry`, `at-once`, `most`, `on-failure`, `in` and `fills`
  as much as an input or a word. There is no list of what is worth showing beside
  the list of what is left out, so where the hash moved, the question has a line.
- **With the approval the platform keeps what each command declared then**, and
  holds each call to it (section When a command changes).
- **What is made on the installation is approved as it is published**, by the
  admin who publishes (section Publishing).
- **An addon's** is approved in the addon's own install, whose check lists it
  beside what the addon adds to the apps
  ([chino, chapter 19](../chino/addons.md#1943-approval)). **The platform's**
  wait, on a new platform and after the update that first brings them, until an
  admin approves each on the page.
- **A new version that was loaded waits for approval**, and the approved one
  goes on until then. Two go on without one: one whose meaning is the approved
  one's; and one of the platform's own that was approved, after an update of the
  platform, unless it asks for a command, a point, a start, a fact, an
  automation or a kind of data the approved one lacked, or no longer says
  `fills`.
- **Data about a person** is approved apart, with a tick of its own that is
  never set beforehand, and never by a scripted install.
- **An admin can withdraw an approval** on the automation's page. That covers
  every version of it, those that ran before too. It then waits for approval as a
  new one does. Its runs end as `stopped`, of whichever version; its open
  questions take the point's default, or hold where the default would destroy
  something; the holds it set stay until an admin releases them; what a service
  has begun goes on to its end, but for a batch that retires, which ends before
  its next original. The same follows where it, or its addon, is removed.
- **To install an addon is to trust it.** Its own console is handed the admin's
  sign-in whole
  ([what an addon is trusted with](../platform/trust.md#what-an-addon-builds-on)).
  The approval guards against mistakes and against what the addon's automations
  do later, not against a hostile console.

These are all the places the hash leaves out, each a path of the definition.
Nothing else is, and nothing under `with`, `show`, `where` or `code` ever is,
whatever it is called there:

| Left out | Is |
|---|---|
| `layout` | the places |
| the remarks | kept beside the definition |
| `title`, `titles` | the automation's name; every question, select and notice shows its full name beside it |
| `starts[].title` | a start's name on its card |
| `steps[].title`, of a step in a frame too | a step's name on its card, but not of an `ask` or a `tell`, whose title is a word an admin reads and answers |

So the labels of a parameter and of what a start takes, the names of cases and
branches, and what an `ask` or a `tell` shows are part of it.

An automation is in one of four states: `draft`, never published; `on`;
`paused`; `waits for approval`. One whose approved version goes on while a newer
one waits is `on` or `paused`.

### When a command changes

A command's declaration can change with the next release of its service. The
approval keeps, for each command the version names:

| Kept | Of the platform's own services | Of an addon |
|---|---|---|
| whose service it is, by its key | held | held |
| whether it changes something | held | held |
| the kinds of data it answers | held | held |
| whether it lets something go | held | held |
| its method, its path and its document | may change with a release, which answers for them | held |
| where it lets something go: its inputs, without the line that explains each, and its plan with what stops it, what says there is nothing to do and what it binds | may change with a release | held |

What stands in no row may change without a new approval: an input's default of a
command that lets nothing go, or what a command calls a secret. An addon's
changes with an update of the addon, which an admin makes, and its call goes to
the addon alone.

portal-api compares them at each call, before it signs anything. Where one
differs, nothing is signed and nothing is called: the step fails with the reason
`command changed`, the run ends there as failed, whichever step the exit
`failed` names, and the automation **waits for approval**. Its page and the
question show the command, with what it declared then and what it declares now.
An admin approves the same version again with it, one made on the installation as
much as a loaded one.
A command that is gone fails its step as `refused`. A command declared again as
it was approved ends the waiting by itself.

### What an automation acts as

An automation acts as itself, never as a person. The bearer of a person never
reaches the runner. For each call portal-api signs a pass with the key of
[the addons' pass](../chino/addons.md#1942-the-pass), of a type of its own:

| In the pass | Holds |
|---|---|
| `typ`, in its head | `automation+jwt`, where the addons' pass has `JWT` |
| `iss`, `iat`, `exp` | as in the addons' pass; 60 seconds |
| `aud` | the one service it is for: `portal`, `catalog` or an addon's key |
| `sub` | the automation's full name |
| `run`, `step`, `call` | the run; the step's path, with the item and the visit; the call's number within that (section The runner) |
| `command` | the one command it is for; for a question to a model adapter, `model` |
| `again` | the run that makes the call, where it repeats one of an older run with its key (section Running it again from a step); then `run`, `step` and `call` are the older run's, as the key is. Nothing otherwise |
| `test` | `true` in a test (section Testing a flow), and nothing otherwise |
| `request` | the SHA-256 of the one request it is for: its method, its path with the query as the service receives it, and its body, with a line break between them |

It names no `role`, so that a route that takes the addons' pass refuses it.

- **Before each pass and each question** portal-api checks, at that moment,
  that the runner is on; that the automation is installed and not paused; that
  the version the run began with was approved and its approval not withdrawn;
  that the command is declared as it was approved (section When a command
  changes); and that it still holds the run. Otherwise it signs nothing: a paused
  run waits, a changed command fails it, and any other ends as `stopped`. A
  newer version does not end a run of an older one. One made again under the
  name of a removed one is another automation, and no run of the first goes on
  as one of it.
- **What is declared is read no longer than 30 seconds before.** Where it can't
  be read anew, as when a service doesn't answer, nothing is signed, and the
  runner asks again after a pause: no pass goes by an older reading, and no
  command counts as gone because nobody answered for it.
- **It signs a pass only for a command that version names**, and for the
  service's `points.answer` where the question was asked of this automation.
- **A test is the one exception** to both, and only for a plan and for a command
  that reads: its pass is signed for the text that is tested, the draft's or a
  version's, approved or not, on the word of the admin who pressed **test**, and says `test`,
  `true`. A service refuses such a pass for whatever changes something, by its
  own judgement of the request and not by the pass.
- **The service checks** that the pass stands alone, one `Authorization` header
  with `Bearer`, the pass and nothing else in it; then the signature, the type,
  that the pass is for it and still holds, that `request` is the hash of the
  request it got, that this is the command the pass names, its inputs read, that
  the call's key is the pass's run, step and call, and that the command is open
  to automations. So
  `catalog hold` and `catalog unhold`, one call with another input, are told
  apart. It writes the automation's name and the run where it writes an admin's
  name today, and `again` beside them where the pass has it.
- **An addon does the same** for its own commands and its `points.answer`.
  portal-api calls it at its own address, not through the app proxy, which
  hands on a person's bearer. An addon that doesn't know this pass refuses it.

**What reads, and what changes something.** A command reads where its call is a
GET, or a GraphQL document whose one operation is a `query`. Every other call
changes something, whatever its declaration says: it is shown as `changes: yes`,
it is open to automations only with a key, and a test doesn't call it. A plan, a
wait and a check have to be reads: where the call that a command declares as its
plan, its wait or its check is none, the command is left out of what automations
may call, and the palette's answer says so, `not a read`. The command's own call
is not held to that, whether it has a `confirm` or not: `catalog hold` and
`catalog retry` are steps, and change something.

**A command is open to an automation only where its declaration says
`automation`, `true`,** and one that changes something only where it also says
`key`, `true`. Each service's tests hold the list of its open commands, and
that a pass is refused for every other one. Never open are:

| Never open | Because |
|---|---|
| a command that takes the name or the id of a setting | it would reach every setting, those that widen or speed deletion among them |
| of portal-api's commands that change something, all but `automations pause` and `automations resume` | an automation could change its own limits, approve itself or send mail |
| people, their rights, rating caps, invites and sign-in | what a person may do is an admin's word |
| anything past the deletion gate; removing a title, a version or a file; emptying the trash | an automation narrows what may be lost and never widens it |
| changing the pipeline's options, the master spec or the package's format | every player relies on them |
| a restore, an update of the platform with the backup before it and the check after it, and what an addon's chart is held to | they stay the platform's own |
| what else [the pipeline](../catalog/pipeline.md) never hands over | as said there |

- **What lets something go** says so in its declaration, `letsGo`: retiring,
  removing, and lifting a hold. A flow with a `model` step can't be published
  with such a command, in a step, in a script, or in an automation it runs, and
  the runner starts no automation that names one from a run that asked a model.
- **Pausing.** Each pause is kept with who set it: an admin, an automation or a
  restore. The automation goes on only when none is left. An automation can't
  pause or resume itself, and lifts only the pauses it set. An admin may pause
  one that something else paused already, and an admin's **resume** lifts every
  pause. A pause stays though the automation that set it is gone. A pause by an
  automation is told to the admins, as a failed run is
  ([the sixth alert](#the-sixth-alert)).
- **Nothing to do is no failure.** `automations pause` answers and changes nothing
  for one that is a draft, waits for its first approval or is paused by an admin
  already, and so does `automations resume` for one the caller did not pause. The
  log has no entry of a change for either.
- **The free-space floor is paused by an admin alone.** The two commands refuse a
  pass for `zaentrum.free-space-floor`, `refused`.
- **`storage` answers an automation** the volumes and the databases, without the
  library's figures and the largest titles, which portal-api asks the catalog for
  with an admin's sign-in. The palette offers no more of it than that.
- **Holds.** `catalog hold` and `catalog unhold` are open to automations only
  once a hold says who set it. An automation then releases only a hold it set
  itself. Holding an original that is held already changes nothing, and makes
  nobody its owner.
- **Retiring.** The one command that lets an automation retire is
  `catalog retire due`. Its plan is a dry run of the originals the policy lets
  go; the call takes what the plan found and nothing else, through the deletion
  gate. Its inputs are the order, the most of a batch, 50 at most, and a rate
  in originals a minute, refused above `library.retire.rate`: an automation may
  be slower than the admin's setting, never faster. That setting counts for all
  callers together, the policy's own runs and an admin's among them. The
  command is a change of [the library](../catalog/library.md)
  (zaentrum/zaentrum#761). It is not built (R.C32): until it is, no automation
  retires.
- **A batch that retires can be ended.** Before each original katalog-manager
  asks portal-api whether the run goes on, the one in `again` where the pass has
  it. A stop, a pause, a withdrawal or the switch ends the batch there, and so does
  no answer within 10 seconds. The command then answers what it did and what is
  left.

An installation's own tool, outside the platform, reads the facts and calls the
commands with an account an admin gives it at the identity provider. It is no
automation, and nothing of this section holds for it.

### The runner

The runner is a part of portal-api. It reads the facts from the bus in a
consumer group of its own, keeps each run in the portal's database, and calls
the services. The runner, and the Starlark interpreter it embeds, are open
source, and nothing here needs an engine from outside.

**Starting**

- **One run for one start.** A fact that is read twice starts one run. While
  a run about a title goes on, another fact about the same title starts none
  of the same automation; a schedule or a measuring that comes while the run
  the last one started goes on starts none either. A question always starts
  its own.
- **A schedule's time is one row**, of the automation, the start and the time in
  UTC. Whichever portal-api writes it first makes the run, so that two make one.
- **An approval counts from the next minute.** A schedule starts a version in a
  minute that began after its approval. One approved within the minute its
  schedule names starts at the schedule's next time.
- **A time missed is not made up.** Where no portal-api ran at a schedule's time,
  the next regular one counts. **last run** and **next run** on the automation's
  page show it. An hour the clock skips starts the run at the first minute after
  it, and an hour the clock has twice starts it once, the first time.
- **`at-once`** counts every run of the automation that has not ended, one that
  waits too. More starts than it allows wait their turn, 10,000 of one automation
  at most; one past that is written into the log as a run that failed,
  `over its limit`.
- **10 runs go on at once**, of all automations together; the others wait in the
  order they came. A run gives its place back while it waits for something, and
  asks for one again after it. Runs that a question or a measuring started take
  none of the 10: each begins at once. Of one point the runner takes 10 questions
  at a time and leaves any other unanswered, whatever the asking service does.
- **A run makes 20 calls at once**, and the runs of one portal-api 40, a call with
  its plan as one. Others wait in the order they were asked for, and a step's
  `limit` goes on while it waits for its turn. The place among the 10 is the
  run's, not an item's or a branch's.
- **Past 200 items and branches** going on in a run, a frame begins another only
  where none of its own goes on, so that none waits for ever.

**Calling**

- **What a call is.** Every command that changes something is called with a
  **key** in the header `Idempotency-Key`, which is also in the pass: the run's id,
  the step's path and the call's number within it, with a `/` between them. The
  path has each step's id from the top, with `:` and which visit this is, and in
  an `each` with the item in brackets:
  `6f0c2a…/batch:1[17]/encode:1/1`. So a step a loop comes back to, each item,
  and a script's second call have keys of their own.
- **Written first.** The number, what the plan answered and the exact request
  are in the log before the request is sent.
- **No answer.** Nothing came back within the command's `timeout`, the connection
  broke, the service answered with a 5xx, with something under `data` beside a
  GraphQL error, or that the first call still runs (`key-running`). Nobody knows
  then whether it was done. The same request is
  sent again with the same key and no new plan, after 1 and after 5 minutes, or as `retry` says; then the step ends,
  `no answer`, and earlier where its `limit` is over. A service that has seen the
  key answers with the first call's answer and starts nothing.
- **Waiting for the end** of what a call began, with `until-done`: the read of the
  command's `wait` is made every 5 seconds, each for 30 seconds at most, whatever
  the command's `timeout` says. One without an answer is made again. The step's
  `limit` ends the waiting, else the command's, else 60 minutes; the step then
  takes its exit `late`, `no answer`, with what was read last in the log. A read
  that is refused, or meets the command's `failed`, takes the exit `failed`.
- **An answer that says failed** is any other: a refusal, `selection-changed`, or
  a plan that holds nothing to go by, as for a title that is gone. Nothing was
  done. With `retry` the step tries again as something new: a number
  of its own, and a plan made anew. Without it the exit `failed` follows.
- **A refusal after no answer** says nothing of the call nobody knows about: a
  service may refuse before it looks for the key. So the step ends as
  `no answer` at once, with no new number, whatever `retry` says, and the log
  keeps the refusal beside it. A call that was sent by a portal-api that stopped
  before it had the answer is one nobody knows about too. `selection-changed`
  alone goes on as said above, as a service says it only of a call it has not
  begun.
- **After 6 days** from the first time it was sent a call without an answer is
  never sent again, as a service keeps a key for 7: the step ends as
  `no answer`, whatever `retry` says, and the same holds for a run taken up
  again and for one run again from a step.
- **A changed selection is refused.** A command whose plan answered a count
  and a fingerprint gets them back, and refuses where the titles changed
  since, as `selection-changed`.

**Going on**

- **A run's state is its log.** The runner keeps no other record of where a run
  stands. Taken up again, it goes through the flow from the start with the
  answers the log holds, and calls nothing twice. A run ends with the version
  and the parameters it began with, though a newer version was published
  meanwhile.
- **It goes on after a restart.** What a run did and what it waits for is
  written before the next step begins. Where portal-api runs more than once,
  one of them holds a run and says so every 20 seconds; a run nobody has held
  for a minute is taken up by another.
- **Each hold has a number**, one more than the last. Whatever is written about the
  run, and each pass, is refused where the run has a newer number. So a
  portal-api that stood still for a while and wakes up changes nothing and calls
  nothing.
- **After a restore** of the databases nothing old goes on: a run the set holds
  as `running`, `waiting` or `paused` ends as `stopped`, and raises no alert.
  Every automation that wasn't removed, the platform's own too, gets a pause by
  the restore, beside those the set holds. An approval withdrawn since the set was made is there
  again, so the page lists every automation with its approval, by whom and when,
  before **resume automations** lifts these pauses together
  ([restoring, from the portal](#from-the-portal)). A run's id is random, so no
  new run has the keys of an old one.
- **How it knows of a restore.** The database tells it, with an operator and
  without. In a table of its own portal-api keeps the numbers Postgres gave the
  database, this table, those of the runs and of the approvals, and the server. A
  restore from a set makes the database or these tables anew, with other numbers,
  while the set brings the old ones along. Where one differs, or none is written
  though a run or an approval is there, it was a restore. portal-api looks at its
  start and before a run begins, is taken up or is written; the numbers are
  written anew once every pause is set. It errs to the safe side: a move
  to another server counts as one, and so does a later version that makes one of
  the three tables anew. The server's number is left out while the database
  doesn't give it, and filled in later, which counts as none.
- **What it can't see** is the database's files put back as they were, from a
  volume's snapshot or from the database server's own base backup, and a restore
  that puts the data alone back into the tables as they stand: every number
  is then the old one. The documentation says so where it describes backups:
  before such a restore an admin switches automations off in the resource, which
  is not in the database, and on again after looking at the list. After one of
  the data alone the row of the table with the numbers is deleted before that, so
  that the restore is met.
- **Paused**, an automation starts no run, and a run that goes on waits before
  its next step or its next call. Once the automation goes on, so does the run,
  each check made anew; a script begins again, and gets the calls it had made
  answered from the run log. A run that a question started ends as `stopped`
  instead, as its point takes the default.
- **On a pause, a stop or an end** nothing begins any more in any item or branch.
  Calls under way are written first; a plan or a read ends with the work.
- **A stop, a withdrawal, a removal and the switch** end a run before its next
  call: at once where the portal-api that is asked holds the run, within 5 seconds
  where another does. No pass of the run is taken from then on, one that only
  reads neither. What a service has already begun, it ends, but for a batch that
  retires (section What an automation acts as).
- **Off** (section The switch, in the resource), the runner reads nothing and
  answers nothing, and every run ends as `stopped`, one too that an older
  portal-api still began. Each decision point takes its default.
- **A wait for a fact** is met by the first fact, by number, that has what
  `where` asks for, has met no other wait of its line, and happened since the
  last action before the wait on its line began, a frame with an action in it
  counting as one. A `flow` step is an action; a wait, `choose`, `tell` and
  `ask` are none. With no action before it, it counts from the starting fact,
  else from when the run was made. In a later round it also counts no fact from
  before this same wait last began. So a fact that came while the action before
  the wait still ran is not missed.
- **Which fact counts where.** Facts that met waits in a frame count for the
  line around it once the frame ends. The starting fact meets no wait, nor does a
  fact the runner took in before it, or one that happened after the wait's
  `limit`.
- **While it waits** the run holds no place. After `limit`, else 30 days, the
  step takes `late`, with the reason `no answer`. A value in `where` that isn't
  there is `value missing`.
- The runner numbers the facts it reads in the order it takes them in, and keeps
  those that a version which runs starts on or waits for, for 7 days.

**Asking and telling**

- **A question to the admins** (`ask`) shows what a `tell` of the same names
  would show, under the step's title. It stands in their bell and on the run's
  page, and the run holds no place while it waits. One admin's answer counts,
  whoever is first; of an answer, a stop and the limit the first that is
  committed wins. No automation answers a question. The log keeps who and when.
  Past its `limit`, else 30 days, it takes `late`, `no answer`. A paused run
  keeps its question, and it can be answered.
- **What an automation tells** (`tell`) is one entry for all admins, in the
  portal's bell under **notices**, among their own by its time: the step's title,
  the automation's with its full name, and each name with its value, 20 at most.
  It opens the run. A value past 1 KiB is cut, with its size, and one that isn't
  there says `value missing` and fails nothing. Each admin has it read or unread
  for themselves, as with an alert. It is kept for 90 days, never mailed, and not in
  the bells of the chino apps. Past 20 in an hour one automation's further ones are
  one entry with their number, which names no run and no step.

### An automation inside another

A step of the kind `flow` runs an automation that has a start `flow`. Built, in
no release yet.

- **A run of its own**: its own log, approval, place and passes. It begins in the
  change that writes its id into the outer log, one for each try of the step.
- **The outer run** holds no place while it waits. Its page says for which
  automation, in which run, and how that one stands, also `paused` or waiting for
  a place of its own.
- **Ended or stopped**, or its step past its `limit`, the outer run stops every
  run inside it in the same change, all the way down: `stopped`, `outer run:
  ended` (`outer-ended`).
- **Five at most** stand inside each other, the outermost counted, and none closes
  a circle. Publishing refuses both, `automation: over five deep` (`too-deep`)
  and `automation: in a circle` (`goes-round`), and the runner holds each start
  to the same.
- **A flow with a `model` step** runs no automation that names a `letsGo`
  command, over however many others: a draft that does has the problem `lets go:
  model in the flow`. It is looked at for the flow being saved or published. An
  inner automation approved later with such a command isn't refused yet; the
  `model` kind isn't open yet.
- **Values written out in `with`** are held to the inner input's type, choices
  and range when a draft is saved and published: `value: not allowed`, `value:
  out of range`. A value from a step is held to them in the run alone.

| The inner run | The step |
|---|---|
| done | goes on, with `run` and `state` |
| failed | `failed` with its reason; `retry` makes a new run |
| stopped, or gone | `failed`, `refused`, no further try |
| not begun: not approved, or its commands declared otherwise | `failed`, `not-approved` |
| not begun: removed or paused | `failed`, `refused`; `retry` holds |
| not begun: no start `flow`, an input that isn't declared or of another type | `failed`, `not-declared` |
| not begun: a needed input without a value | `failed`, `value-missing` |
| not begun: over five deep, a circle, its queue full, a value out of range | `failed`, `over-limit` |
| goes on past the step's `limit` | is stopped; the step goes `late` |

**In the editor** the palette has the group **automations**: each automation the
step may run, by title and full name. Not offered: the automation itself, one
that leads back to it, one without a start `flow`, one not approved. The step's
form has **automation** and **inputs**, a field for each input the approved
version takes, with its type, default, choices and whether it is needed. Another
automation drops the inputs it doesn't take, in one step that one **undo** takes
back.

**On a run's page** a step that ran an automation says **run** before the inner
run, which it leads to, with how that stands and what it waits for: in the table
of steps, in the flow's list and below the drawing, however old the step's row
is. Each try and each item has a row of its own. An inner run leads to the outer
one. The page is read on while an inner run it shows isn't over. A run that is
gone is named without a link.

### A start by a failure

A start `failed` makes a run when a run of another automation failed. Built, in
no release yet.

- **`of`** names the automations; empty, or left out, it is any other. In the
  editor the field **automations**.
- **One run** for each failed run in each automation that starts by it, over a
  restart, with two portal-apis and beside an approval that comes meanwhile. A
  failed run inside another counts like any other.
- **None** for what a failure began, or a run inside that, so that no failure
  calls itself; none for a failure from before the standing approval or the
  switching on, from a time the automation was paused or its approval was
  withdrawn, or older than 7 days.
- **A command declared otherwise** than approved: nothing begins, and those
  failures are passed over.
- **At most 100 in 24 hours.** The next is one failed run, `over its limit`, and
  then none until the day allows one. While 10,000 runs of the automation wait
  to begin, failures wait.
- **A failure that can't be dealt with** in three looks is passed over.
- **`{start}`** has `run`, `automation`, `reason`, `step` and `ended`: nobody's
  name and no text of a service. Steps after it read them.

### Running it again from a step

A run that failed can be run again from the step that failed, or from one before
it: **run again**, on the run's page. It is a new run, which names the
old one. The steps before keep the answers of the old run, written into its log
as `kept`; the step and what follows are done anew, each plan too. It can be
done for 7 days after the run ended, as long as its answers are kept whole
(section The run log).

- **version**: the one the old run had, where that version is still approved, or
  the one that runs now, where that still has the step on the same level and of
  the same kind, and a `parallel` the same branches. The admin chooses; the second
  is set where it differs, as one mostly mends the flow first. By the second a
  step whose command, `with`, `code`, `calls`, `until-done` or a parameter it
  names differs begins anew.
- **step**: the one the run failed at, or one of the top level that began, but
  for an `end`. From an earlier step nothing after it is kept.
- **A call that had no answer** is made again with the key it had and the same
  request, so that a service that did it after all does nothing twice, up to 6
  days after it was first sent. Its pass names the old run, its step and its
  call, as the key does, and beside them the new run, `again`, for the log.
  After the 6 days the admin is asked with **result: unknown** beside the command,
  and the step is a new call.
- **Inside an `each`** the items that ended well are kept, and those that failed
  are done again; so are the branches of a `parallel`.

Built, in no release yet. Where it goes on:

| The run failed at | The new one |
|---|---|
| an action without an answer | sends it again, the same bytes and key |
| the same, 6 days after it was first sent | makes a new call, told before as `unknown` |
| an action that was refused | makes a new call |
| an action whose end was waited for | waits for it once more |
| a call whose plan said there is nothing to do (`confirm.done`) | keeps it as answered, with `null` |
| a step in a frame | leaves the items and branches that are done; each other one goes on at its own step |
| a time round a loop | goes on in that round |
| a script with three of its five calls | starts it with the three answers |
| a step whose inner run failed | runs that inner run again, from its own step; where it was run again by itself, the last of those |
| the same, the inner run's log gone | begins the inner run anew |
| a step the admin names | begins that step anew, and all after it |

**What is told before the press.** A look (`GET`) changes nothing and answers:

| Field | Is |
|---|---|
| `repeated` | each call made once more, `result` `done` or `unknown`. A step that begins anew tells every call it had made that changes something; so does an inner run that begins anew, with every run that went on for it |
| `repeated`, `cleared` | in place of the calls of an inner run whose log is gone: `unknown`, without a key |
| `missing` | values a step names that aren't there: run, step, name. Looked for by the version that runs now, and in a run again of a run again; also of items not begun and of runs inside |
| `inside`, `insideTotal` | where in a frame it goes on, the first 100 places and how many there are |
| `beside` | a run a fact began, of the same automation and about the same title or extra, that goes on |
| `told` | a digest of where it goes on, the version, `repeated` and `missing` |

- **The press** sends `told` back, with `unknown` `true` where any call is
  repeated, also one that is `done`. On the page **call again** is the tick where a
  result is `unknown`; with calls all `done` there is none.
- **A run again of a run again** may be without the values that an earlier time
  round a loop gave: they are `missing`.
- **A run again that was stopped** doesn't count. What it did is told to the
  next: its own calls as repeated, and those of the runs inside it.

**Refused**, with a 409:

| Code | Where |
|---|---|
| `not-failed` | the run didn't fail; with its `state` |
| `log-gone` | 7 days after it ended, or its log can't be read any more, also that of a stopped run again of it; an inner run by itself once its outer run is cleared away |
| `run-again` | a run goes on for it or went on to its end, or an inner run's place was taken by a newer one; with that `run`, `state`, `by` and `at` |
| `no-step` | the version doesn't have the step where the run had it |
| `not-approved` | a command is declared otherwise; the approval is withdrawn |
| `removed`, `paused` | the automation, at the press |
| `over-limit` | 10,000 runs of it wait, or the texts kept would pass 256 MiB |
| `automations-off` | the runner is off, at the press |
| `changed` | at the press: `told` is another by now, or a run below began or ended meanwhile |
| `not-told` | at the press: no `told` where something is told, or no `unknown` where a call is repeated |

`changed` with another `told`, and `not-told`, answer with what holds `now`.

**An inner run run again by itself** is a run of its own: the outer one learns of
it when it is run again itself. It answers `run-again` once a newer run took its
place in any run again of the same outer run, also a stopped one, and names that
one. While a run again of an inner run goes on, the outer run answers `run-again`.

### Testing a flow

**test** runs the draft, or a version, and changes nothing. It needs no approval,
and a paused automation is tested too. Built, in no release yet.

| In a test | What happens |
|---|---|
| a command that reads, of a service that is asked | called, once, without another try; a read's end (`until-done`) is looked at once |
| a command that changes something, of such a service | its plan is asked, where the plan reads; the call is built, shown and not sent |
| a command of any other service | nothing is asked, neither its plan nor a read, and no request is shown |
| a step `flow` | no automation is begun |
| a notice, a question | nobody is told or asked |
| a wait for a time | passes at once |
| a wait for a fact | answered as a call that isn't made |
| a script | runs as it would; what it asks for is held to the rows above |
| no model | is asked |
| a step with a problem | fails as `not declared` without being begun, with the problem |

**What is a read.** A GET without a body, or a POST of one GraphQL query with no
field beside `query`, `variables` and `result`. The address is read whole: the
parts of its path, and its parameters by name and value, with the JSON in them
decoded. It is no read where one of them is a GraphQL document that does more
than query, names a persisted query, or has a brace or an escape and can't be
read. What a definition, a value or a descriptor says of the command plays no
part. A pass is signed for a test only for such a request, and says `test`.

**A service is asked** only where it is known to refuse, under a test's pass,
whatever changes something: the catalog, portal-api, and an addon's command with
`test` `true` in its descriptor.

**A test goes by the declarations it began with.** Before each call every command
the text names is compared with what it was: its service and address, whether it
is open, its method, path, body, inputs, plan, wait and pages, and what it says
for automations, `test` among that. Where one differs, the test ends as
`command-changed`. Another summary or label ends nothing.

**Where an answer comes from**, for what isn't called:

| Order | Answer | `answerFrom` |
|---|---|---|
| 1 | the one typed for the step | `typed` |
| 2 | else the past run's of the same step at the same path: same kind, command, automation and fact; of a script's call, the same command with the same inputs | `run` |
| 3 | else none: the path ends there, `not called` | |

- **Of a past failure** only what says what the service did is taken: `refused`,
  `no-answer`, `selection-changed`, `answer-too-large` and `late`. Of an
  automation inside, only where its run ended.
- **Not taken**: an answer of which only the beginning is kept (`cut`), and for a
  wait, typed or past, one that doesn't meet its `where`.
- **Typed**, a step may end by an exit in place of an answer: an action or an
  automation `failed` with its reason, or `late`; a question `yes`, `no` or
  `late`, with no answer of its own; a wait `late`; a script's call `failed` or
  `late`. A question answered so is answered by the admin who tests.

**The start and its input.** The start is the one named, else the past run's,
else the only one that runs. The input is a past run's, whichever start it had,
or typed: what a start by hand or by an automation takes; a fact's body, which has
to meet the start's `where`; of a failure `run`, `automation`, `reason`, `step`
and `ended`; of a schedule nothing.

**Limits.**

| Limit | Value |
|---|---|
| tests that go on | one for each admin, three in all |
| time | 10 minutes, then `over its limit` |
| a loop with waits | held to its 1,000 steps, as a wait isn't waited for |
| steps, answers, texts | as a run's |
| kept | a day after its end |

**Refused:**

| Code | Status | Where |
|---|---|---|
| `body` | 400 | `version` with `revision`, `input` with `run`, a field that isn't one |
| `start-needed`, `no-start` | 400 | several starts and none named, with `starts`; none that runs, or one that isn't there |
| `value`, `value-missing`, `not-declared` | 400 | an input, or an answer's step |
| `no-automation`, `no-version`, `no-run` | 404 | `no-run` also for a run of another automation |
| `automations-off`, `removed`, `no-draft` | 409 | |
| `changed-meanwhile` | 409 | `revision` is not the draft's |
| `cut` | 409 | the past run's input isn't there whole |
| `test-goes-on` | 409 | the admin has one, with its `id` |
| `tests-full` | 409 | three go on |
| `too-large` | 413 | a body past 1 MiB |
| `fault` | 422 | the code can't be read, with `line` |
| `unavailable` | 503 | no test begins on this portal-api now |

**It ends** as:

| State | Reason |
|---|---|
| `done` | it came to its end, also where paths ended as `not called`; a campaign is then not held to `ended early` |
| `failed` | one a run ends with; `command-changed`; `over its limit`; `removed`; `switched off`; `runner stopped`, where the portal-api that had it went |
| `stopped` | `by an admin`; `switched off` |

**The result** is drawn on the flow as a run is, marked `test`, and says how many
paths ended as `not called`. It counts as no run: no list, count, limit, alert or
start by a failure has it, and nothing lands in the bell.

**On the pages.**

| Attribute | Value |
|---|---|
| **test**, in the editor | beside **publish**; not below 768 pixels; off with a fault in the code, in a new flow, and while a field holds text the code didn't take; on with problems |
| **test**, on an automation's page | tests the version the page shows; also below 768 pixels |
| with an older portal-api | no **test** |
| a draft that isn't saved | saved first; the test is of the revision that made |
| the editor without a draft | the version the page shows |
| the form | `test {title}`: **start** where there is more than one; **input**, `typed` or `past run`, where there are runs; **past run**, the newest 50, by when it began, its start and its state; else the start's own form, filled with the example |
| nothing to choose, fill or say | one press, no form |
| the test's page | `/portal/automations/<name>/tests/<id>`: a run's page, with **edit** or **open**, **stop** while it goes on, **test** when it is over |
| **test** again | the same version or revision, start and input, with the answers as they stand |
| **answer** | typed at the card of a step that wasn't called, or whose answer was taken: **exit** and **reason**, a fact's fields, a script's calls one by one, else JSON |
| answers | kept while the page is open, the draft's apart from each version's; a faulty one is in the form, and **test** is off until it is right |
| **answers dropped** | how many typed answers belonged to steps that are gone, or are another step now; said before anything is sent without them |
| `not sent` | a script's typed call that the calls before it, taken from the past run, don't reach |
| `where: not met` | at a wait's field |

### The run log

Every run is kept for 90 days after it ended, as long as the setting says, and
one that goes on is always kept. One that ended as `done` stays while a failed one
is kept that began before it and ended after it: it is what ends the alert of the
failed one. A run holds what started it, with the fact; each
step with when it began, where in the flow and which item of a frame it was, its
kind, what it was given and what it answered; a
plan and the call after it, with its number, its key and its request; what it
waited for; what it changed, as the services answered it; and its end. An item
or a branch ends with an entry `item`, `done`, `failed` or `left`, whose text is
what `gives` says. A wait that a fact met has an entry `met`, a question that was
answered an entry `answered`.

- **Each answer is kept whole until the run has ended**, as the run goes on by
  it, and after a run that failed for 7 days more. It stands in a table of its
  own beside the log, 8 MiB at most, and 256 MiB for a whole run. A longer one
  fails the step with `answer too large`: nothing goes on with half a list. What a
  step was given, what a plan answered and the request that was sent are kept
  whole as long.
- **A command with pages is asked for one page**, as its `page` says; `with` may set
  the inputs that say how many and from where. An `each` takes the page it is
  given and no more. The editor shows how many that were of how many.
- **What is shown is cut** at 64 KiB, with `cut` and its size beside it, and so is
  what is kept after that time. A list of steps brings the first 2 KiB of each
  text; a step that is opened is read by itself.
- **A value a command declares `secret`** is never written: it stands there as
  “set”, and no later step can use it. Of a command that has one, a refusal is
  kept by its code alone, as the service's sentence might quote the value.

| State of a run | Is |
|---|---|
| `running` | a step goes on |
| `waiting` | for a fact, a time, a person's answer, another automation, the end of an action or, before its first step and after a wait, a place among the 10 |
| `paused` | with the automation |
| `done` | it came to its end |
| `stopped` | it ended from outside, for one of these reasons: `by an admin`, `restored`, `switched off`, `approval withdrawn`, `removed`, `paused`, the last only for one a question started, and `outer run: ended`, for one inside another |
| `failed` | it ended any other way, a campaign that ended before its end among them |

A run that failed has one of these reasons:

| Reason | Code | Because |
|---|---|---|
| refused | `refused` | a service said no |
| no answer | `no-answer` | a service, a model, a person or a wait was past its limit |
| value missing | `value-missing` | an input's value wasn't there, or was empty in one of a command |
| command changed | `command-changed` | a command is declared otherwise than it was approved |
| selection changed | `selection-changed` | the titles changed between the plan and the call |
| answer too large | `answer-too-large` | an answer, or the run's answers together, past what is kept |
| not declared | `not-declared` | an answer or an outcome of another shape, an input the command doesn't declare, or a value that may not go to this service |
| not approved | `not-approved` | a question that would send a kind of data, or go to a place, the approval doesn't name |
| no adapter | `no-adapter` | a model step with none connected |
| script error | `script-error` | a script ended with an error |
| over its limit | `over-limit` | steps, starts, or a value past its range |
| ended early | `ended-early` | a campaign before its end |
| runner stopped | `runner-stopped` | nobody could take the run up again |

The service's own sentence stands under **details**, but for a command with a
secret.

### Handing a decision point over

A decision point is a place between two steps where a service can ask. The
service keeps its points, their outcomes, their defaults and their deadlines;
which there are is said in its own chapter, the pipeline's in
[its own](../catalog/pipeline.md). This page specifies how the portal reads
them, hands one over and has the runner answer.

A service with points says in its descriptor of version 2 how they are
reached, under `points`:

| Field | Says |
|---|---|
| `points.read` | the declared command that answers its points, each with `name`, `label` with `labels` in other languages, `outcomes[]` with the same two, `default`, `deadline` in seconds, `automation`, the one it is handed to, and `waiting`, how many titles wait there |
| `points.hand` | the declared command that hands one to an automation, or to none |
| `points.ask` | the topic a point asks on, with the question's id, the point, the automation it is asked of, the outcomes offered, until when, and its input |
| `points.answer` | the declared command that takes an answer: the question's id, an outcome, and a reason, 80 characters at most. No flow names it |

- **The setting is the service's.** The page reads who a point is handed to
  from the service and has it changed there; the portal keeps no copy.
- **One automation at a time**, one that is approved and has a start
  for the point.
- **The service holds the deadline.** An answer after it, an outcome the point
  doesn't have, no answer, an automation that is paused, not approved, fails or
  is gone, the runner switched off: the point takes its default, or holds where
  the default would destroy something. It never takes the outcome that loses
  more.
- **A point has 10 open questions at most.** The next one waits until one of
  them is closed, and is asked then. The deadline counts from when a question
  is asked, so none takes the default because of the queue.
- **What an automation held at a point is freed** once its approval is
  withdrawn, it is removed or the runner is switched off: it takes the point's
  default, under the same rule. While something is held so, the service asks
  portal-api every minute whether the automation still decides, and changes
  nothing without an answer. A pause frees nothing.
- **A question starts a run** of the automation the point is handed to, and of
  no other. The run ends with the step `answer`; one that ends without it has
  given none.

### A script step

A script stands in its step, as `code`, in Starlark, a language made to be
embedded, that reads as Python does. The step's `calls[]` names the commands it
calls. It defines `run(input)` and returns the step's answer: a map of plain
JSON.

Built, in no release yet.

- **Given:** what started the run, `start`; the parameters, `setting`; the
  answers of the steps before by their ids; in an `each` the `item` and its
  `index`; and `run`, with the run's `id` and when it `began`, in UTC. Nothing
  else.
- **Two functions beside the language's own:** `plan(command, params)` and
  `call(command, params)`, for the commands of `calls[]` alone, with inputs they
  declare and none empty. A command that declares a plan is refused where the
  script did not ask for that plan first, with the same inputs; one plan is good
  for one call. A plan has no age, as for any other step: after a pause the call
  goes by it, and what was sent is sent again for 6 days. A change of the
  script's own is another matter: once the script has sent a call of a command
  that changes something, a plan it was given before that no longer counts for
  `done` or `stop`. A call that such a plan's `done` or `stop` would end is
  refused as one whose plan the script did not ask for, and nothing is sent: the
  script asks for the plan after its change (R.C54). The runner writes each ask
  into the run log as a step's, and each counts as a step of the run.
- **One ask at a time.** At a plan or a call the script's process ends, and once
  the answer is there the script begins again with the answers so far. A script
  that begins again and asks for something else than the log holds, or for less,
  ends as `script-error`.
- **Nothing else reaches out:** no network, no file, no clock, no random
  number, no process, no module, and nothing kept from one run to the next.
- **It runs in a process of its own**, which starts with an empty environment
  and nothing open but the pipes to portal-api: neither the portal's database
  sign-in nor its key is in it. The system refuses it every file, every
  connection and every further process.
- **Its limits:** 1,000,000 steps of the language, 5 seconds by the clock, not
  counting an action's, 64 MiB of memory, 256 KiB given, 20 asks, an answer of
  at most 256 KiB to one and 1 MiB to all together, and 64 KiB returned, at
  most 20 levels deep. portal-api holds the time and the memory from outside
  the process, and ends it past either. Past a limit the reason is `over-limit`;
  an answer that is no map of plain JSON, or deeper than 20 levels, is
  `not-declared`. Near the limit of memory or of time, the same input may be
  over it once and not the next time.
- **An error, a limit reached, or an answer that was not declared** is no
  answer: the exit `failed` follows.
- **One script runs at a time** in a portal-api. The runs take turns. A code
  that is only read goes before them, but not twice in a row before one that
  waits.
- **It needs** Linux 5.9 or later on amd64 or arm64, and 352 MiB for portal-api.
  Where no script can run, a step with one fails with its reason, and all else
  works.

**A code the language can't read** is a draft's problem `code`, at its line.
While a code could not be read, **publish** and **approve** answer
`unavailable`, and one that ships is left out, `code: not read`, and tried
again.

**try** runs a script again with what a past run gave it. The answers of its
actions come from that run's log and nothing is called or planned; an ask the
past run has no answer to ends the try. The dialog shows what the past run
answered and what the script answers now, with `same` or `different`.

- **The route** `POST /api/portal/automations/{name}/try` takes `{run, step,
  text?}` and answers `{run, step, result, past, now}`; `result` is absent where
  one side has no end. With a `text`, for one of the installation's own, the
  draft's `calls` hold, else the run's.
- **Refused:** `body` or `nul`, 400; `no-automation`, `no-run` or `no-step`,
  404; `not-own`, `no-input` or `cut`, 409; `unavailable`, 503.

**The form** has the code with numbered lines, a problem at its line. Below 768
pixels **try** is on the run's page alone. From a run's page, one of the
installation's own tries the draft's code; another is read only. A text typed
and not taken is kept with its step and goes with it. Where the draft's code
changed meanwhile, `draft: changed`, with **take theirs** and **keep mine**.
The digits of an answer stand as they were sent. A step the run never reached
reads `not reached`.

### A step that asks a model

A `model` step puts one question to a language model, through a model adapter
([Connecting a model adapter](#connecting-a-model-adapter)), and gives the flow
its answer. It calls nothing itself.

| Field of the step | Says |
|---|---|
| `question` | the text, with the values the flow fills in, 16 KiB at most once filled |
| `answer` | the shape of the answer: a list of parts, each with a `name` and a `type`, `choice` with its `values`, `number` with `least` and `most`, or `text` with `most`, its length. A later step reads each by its name. 4 KiB at most |
| `adapter` | the adapter it asks, by its key; the default one where it says nothing |
| `limit` | how long it waits, 60 seconds at most |

| Kind of data | Is |
|---|---|
| `title` | a title's name, year, ids, description, people of the cast and crew |
| `file` | what the analysis found in a file, and its name |
| `log` | the lines of a step that failed, credentials scrubbed as on the logs page |
| `person` | anything about an account: a name, an address, what it watched |

- **What is not declared is not sent.** A command declares the kinds its answer
  and its plan hold, `commands[].data`; a fact or a question of the catalog is
  `title` and `file`; the flow's own text and the parameters are of none
  of the four. Every other value is undeclared and is never sent. What a script
  made of values is of every kind they were, and an answer of every kind its
  question held. A question that holds an undeclared value, or a kind the
  approval doesn't name, is not sent, and the step has no answer.
- **It goes only where the approval says.** An automation approved as
  `on the installation` puts no question to an adapter that says `outside`,
  though that one has become the default, until an admin approves the
  automation again.
- **The answer is checked** against its shape before the next step. One that is
  late, refused or of another shape is no answer. The model is not asked a
  second time for it.
- **An answer is a value, never a permission.** The flow goes on from it as
  from any other, with the plan before each call. No flow with a model step can
  retire, remove or lift a hold (section What an automation acts as).
- **The kinds a question sends** are read from its values, not typed in the step.
- **A `text` answer goes into no action's input**, into no answer to a decision
  point, its reason included, into no other automation, no script that calls a
  command and nothing a `tell` or an `ask` shows, nor does what a script made of
  one.
- **The run log keeps** the question, the answer, the adapter, the model and
  its version. A run read again, and a script tried again, use the answer the
  log holds.
- **What a model wrote is shown in the run log alone**, beside the adapter's
  and the model's name. It is never a state, an alert, a mail, a notice or a
  tile.

With no adapter connected, a model step has no answer.

### Connecting a model adapter

A model adapter is an addon: a client for one way of reaching a model, a model
server on the installation or a model service outside it. The platform ships
none, names none and needs none. The addon declares it in its descriptor of
version 2, under `extends.adapters`: `kind`, `model`; `path`, where a question
is posted; `health`, a check; `outside`, `true` where a question leaves the
installation; `address`, `fixed`, `installation` or `any`; and `connects`, what
it connects to, in the addon's words.

`outside` is only the adapter's own word. So portal-api counts one as `outside`
also where its address can be set, `address` `any`, or where it says nothing of
its address. `installation` is for one whose address can be set and which
refuses every address off the installation, any but a Service of the platform's
cluster. Every page, question and approval shows `outside` as portal-api counts
it.

- It is installed as every addon is, and its address, its model and its key are
  set in the addon's own setup ([Settings and setup](./settings.md)). The
  portal holds none of them.
- The check of its install and the question that connects it both say where
  questions go, `on the installation` or `outside`, and what it connects to. An
  admin connects it on the model adapters' page.
- Where its `outside`, its `address` or its `connects` changes, it is
  disconnected until an admin connects it again.
- Each question carries a pass for that adapter alone, with `model` for the
  command (section What an automation acts as). The adapter refuses a question
  without one.
- **questions an hour** is the most the runner puts to it, 60 by default, 1 to
  1,000. One past it has no answer.
- Where several are connected, one is the default, and an automation's
  parameters may name another.

Its state is one of: `connected`, `waits for approval`, `needs setup`,
`unreachable`.

### The automations page

The settings group gets a tile, **automations**, “Flows, runs, decision points”,
which opens `/portal/automations`. It stands while the switch is off too, as the
page is where an admin switches the runner on. The page is the design system's
worklist with three tabs: **automations**, **decision points** and **model
adapters**. The switch for the runner stands in the header.

Figure 1 shows the tab automations on a computer.

![Figure 1: the automations tab on a computer, at 1280 × 800](./img/automations-computer.png)

Figure 1: the automations tab, seven automations.

1. The switch **automations**: `spec.automations.enabled`.
2. **new**: a title and a name; then the editor, empty. Its menu has
   **import**, which takes a file with the code.
3. The three tabs. The number beside one is what waits for an admin there; none
   where nothing does.
4. **from**: `platform`, the addon's name, or `own`.
5. **version**: the one that runs. Under it `new` with the newer one that waits
   for approval, or `draft` where one differs from it.
6. **state**: `draft`, `on`, `paused`, `waits for approval`. Under `paused`, each
   who paused it: `admin`, `restore` or an automation.
7. **last run**: its state, and how long ago it began.

The rows are in the order: something to approve, paused, on, draft; then by
title. A row opens the automation's page. Under a title stands the full name,
`<addon>.<key>`, here and wherever an automation is named, chosen or asked
about, as a title is whatever its maker wrote.

The page also shows **time zone**, the one schedules are read in; where the
resource names one that isn't known, that name with `refused`.

Figure 2 shows the same page on a phone while it loads, with nothing in it, and
where it could not be read. On a phone the columns after the first two stand
under the title, as the design system's table has it.

![Figure 2: the automations tab on a phone, loading, empty and failed](./img/automations-phones.png)

Figure 2: loading; no automations; couldn't load.

Figure 3 shows what an admin does with a phone: the list, a flow read as a list,
a run, and a question to answer.

![Figure 3: automations on a phone: the list, a flow, a run that failed and a question](./img/flow-phones.png)

Figure 3: the automations; the flow as a list; a run on it; a run that asks.

### An automation's page

`/portal/automations/<name>`, figure 4. Its header has the actions its state
allows: **edit** for one of the installation's own; **approve** where it or its
newer version waits, or where its questions to a model would now go outside and
were not approved so; **run now** where `starts[]` holds `hand` and an approval
stands; **pause** until
an admin has paused it, and **resume** while any pause stands; and under the
menu **copy**, **export**, **withdraw approval**, which asks first, and for one of
the installation's own **remove**.

![Figure 4: an automation's page on a computer, at 1280 × 1100](./img/automation-computer.png)

Figure 4: the page of the platform's free-space floor.

1. The state, and the actions it allows.
2. What it is: name, from, version, with the `release` it came with, starts, last
   run, with a schedule its next run, approved by, approved on. For a copy also **copied
   from** with that version, and **original now** where the original is newer.
3. **parameters**, each with its value; **change** opens them
   ([Settings and setup](./settings.md#an-automations-parameters)). **back to
   default** stands beside one whose value a new version didn't keep.
4. **may do**: each command it calls, with its service and whether it changes
   anything; the decision points it can answer; what it sends to a model.
5. **flow**: how many steps, and **open**: the drawing, the list and the code, to
   read alone where it is not the installation's own. **versions**: the last
   ones, with who and when; **compare** (section Versions and comparing).
6. **runs**, the newest first: started, started by, state, took, and for a
   campaign its progress. **show more** adds 50. They are read again after each
   action, and every 5 seconds while one of them goes on and the page is seen.

![Figure 5: an automation's page on a phone, loading, without runs and failed](./img/automation-phones.png)

Figure 5: loading; an automation that has not run; couldn't load.

### The editor

`/portal/automations/<name>/edit`, figure 6. It shows the draft, in one of three
views: **drawing**, **list**, **code**. What is selected stays selected from view
to view. An automation that isn't the installation's own is read alone, in the
same views: no palette, no undo, no publishing, and nothing saved.

The editor is built, in no release yet. A kind the platform doesn't run yet is
not on the palette and has no form: it is read, with its **id**, **title**,
**exits** and **remark**, and the rest as the code has it. Its form comes with
the change that brings the kind: `measured` (R.C42), `point` and `answer`
(R.C34), `model` (R.C36). `script` has its form (section A script step), `flow`
theirs in section An automation inside another, `failed` in section A start by a
failure.
**test** is built too (section Testing a flow).

![Figure 6: the editor with the free-space floor drawn, on a computer at 1280 × 860](./img/flow-editor-computer.png)

Figure 6: a copy of the free-space floor in the editor, drawn.

1. The title, and the state of the draft: `saved` with the time, `not saved`, or
   `problems` with their number, which opens the list of them.
2. The three views, and **both**: code beside the drawing.
3. **undo**, **redo**, **test** and **publish**.
4. **steps**, the palette: a search, the starts, then the flow's own kinds,
   then what each service and addon declares. One is dragged onto the drawing, or added after
   the selected step by a press or Enter.
5. A start.
6. A step: its kind, its title or else its id, what it calls or asks, a mark for
   a remark. Its exits stand on its right side: `next` at its head, without its
   name, and every other in a row of its own with its name, `late` on each kind
   that has it. A choice has a row for each case and for `otherwise`, and nothing
   at its head; so has a question for `yes`, `no` and `late`.
7. A frame, with its steps in it. It grows with them.
8. A connection. It is drawn from an exit to a step; dropped where nothing is, it
   opens the palette, and the step chosen is put there and connected.
9. **zoom**, **all in view**, **tidy**, which places every step anew, and the
   overview.

**The palette** is made from the declarations: a step for each command open to
automations, with its `summary`; a start and a wait for each fact a service
declares; a start and an answer for each decision point; the automations that
start by `flow`, as steps; and a `model` step where an adapter is connected. A
command an automation may not call is not on it, and neither is a kind of start
or step the platform doesn't run yet: these kinds appear with the
change that brings them. Code that names one is read, and has the problem `not
available yet`.

Built: the starts by hand, by a schedule, by a fact, by an automation and by a
failed run; the flow's kinds choice, for each, side by side, wait, question,
notice, script, automation and end; a step for each command open to automations,
and for each automation that may be run; a start and a wait for each declared fact, in the group of
its service, found by the search by label, name and service. A new for each is an empty frame, a new side by side has two empty
branches. A step let go in a frame stands in it, and one pressed on the palette
goes into a chosen frame that is empty. Not built: the branches put in another
order, a frame's size pulled. Not built (R.C47): what the decision points and
the model adapters add, as `GET /api/portal/automation-steps` answers neither.

**A start by a fact and a wait for one** have **fact** and **where**, a line for
each field; a field with named values offers them. Another fact keeps the lines
whose field it has, and one **undo** brings back the rest. A wait ends
**after** a time, at a **time of day**, or with **a fact**. A question and a wait
for a fact have **limit**; empty is 30 days. A question has **shows** and the
exits **yes**, **no** and **late**. The values from before include a fact's
fields, and of an answered question **by** and **at**.

**A fact nobody sends**, whose topic isn't there, is said as `away`: on the
automations page, and on an automation's page at its start, with the start's
**where** beside it.

**A step's form** opens beside the drawing when it is selected, figure 7.

![Figure 7: a step's form open in the editor, on a computer at 1280 × 860](./img/flow-step-computer.png)

Figure 7: the form of a step that calls a command.

1. **id** and **title**. Another id is written into every connection, value and
   remark that names the step.
2. The command, its service, and whether it changes anything, by the call and not
   by what it says of itself; its summary shows over its name.
3. **inputs**, each by its declared type: a text, a number, a switch, a choice, a
   list. A required one is marked. A command with pages has the inputs of its page
   among them, and **page** beside them: how many of how many the last run got,
   `50 of 1,240`, or how many alone where the command says no total; `—` before
   the first run. So has an `each` beside its **list**.
4. A value from before: the button beside the field lists what the start, the
   parameters and the earlier steps give, by the paths their declarations and
   the last run name; the value stands in the field as the code has it, its name
   under it. The last run's are those of a step with the same id and the same
   command, 100 of a step at most.
5. **exits**: a select for each exit, with the steps of the same level, `—` and
   **new step**. A choice has one for each case and for `otherwise`.
6. **try again** and **limit**.
7. **remark**.

Every kind has a form with the fields of the section [Every field](#every-field),
each under its own word, and **exits**:

| Kind | The form |
|---|---|
| `hand`, `flow` as a start | **takes**: a line for each input, with **label**, **type**, **default**, **least**, **most**, **values** |
| `schedule` | **every**: `day`, `week`, `month`, `other`; **on**, the day of the week, or of the month from 1 to 28; **at**, a time. The written form stands beside it, and is typed with `other`. **next runs** shows the next three of the draft as it is saved, `—` until it is; a flow that is read alone has no such row, as its own page says its next run |
| `fact`, and a wait for one | **fact**; **where**: a line for each field, with its values |
| `failed` | **automations**, or none for any |
| `choose` | **value**; a line for each case: **name**, one of `is`, `is not`, `at least`, `at most`, `is there`, `is missing`, and what it is held against |
| `each` | **list**, **at once**, **most**, **after a failure** (`stop`, `go on`), **keeps**, **first step**, **progress** |
| `parallel` | a line for each branch: **name**, **first step** |
| `wait` | **until**: `after`, `time of day`, `a fact`, and its value |
| `ask`, `tell` | **shows**: a line for each name and its value |
| `script` | **commands**, and the code |
| `flow` | **automation**, by title and full name; **inputs** |
| `model` | **question**, **adapter**, **answer**: a line for each part with **name**, **type**, **values**, **least**, **most** |
| `answer`, `end` | **outcome**, **reason** |

**The flow's own form** opens at a press on the title in the header: **title**,
**fills the library**, **runs at once**, **parameters**, a line for each with
**label**, **type**, **default**, **least**, **most** and **values**, and
**remark**.

A press beside the step, or Escape, closes the form.

**The code**, figure 8, is a text field with numbered lines and the language's
colours; `layout` is folded. What is typed is read 0.3 seconds after the last
key.

![Figure 8: the same flow as code, on a computer at 1280 × 860](./img/flow-code-computer.png)

Figure 8: the same flow, the view code, with a problem in line 88.

1. A step's lines. The line the cursor stands in selects its step.
2. A remark.
3. **layout**, folded.
4. **problems**: each with its line; a press goes there.

**A new flow** is empty, figure 9: it asks for its start first.

![Figure 9: a new flow, on a computer at 1280 × 860](./img/flow-empty-computer.png)

Figure 9: a new flow, with nothing in it.

1. **start**: the kinds of start.
2. **publish** is off until there is a start and a step. With neither, the flow
   is new and not wrong: its state is `saved`, and no problem is named.

**A fault and a problem.** A fault is code that can't be read. A problem is a
flow that can be read and can't run: a needed field or a required input without
a value, an input the command doesn't declare, one of a command that is written
empty, a value of another form or past its range, a choice without a case, a
field the kind has no use for, a value of a step that doesn't come before or
from inside an `each`, a command no service offers or one that isn't open, a
point nobody has, an outcome the point doesn't have, an automation nobody has,
an exit to a step of another level, a start that leads nowhere, a value that may
not go to this service, a text a model wrote that goes into an action, an
answer, another automation, a tell or an ask, or a script that calls a command,
a command that lets something go beside a model step, a script with a sign that
is not seen, a flow past its size. Two are a **hint**, and keep nothing from
being published: a step nothing leads to, and a `limit` shorter than the first
pause between two tries.

![Figure 10: a fault in the code, on a computer at 1280 × 860](./img/flow-fault-computer.png)

Figure 10: the code with a fault in line 27, and the drawing beside it.

1. The line, with what is wrong with it.
2. The drawing stays as the code last could be read, grey, and takes no change.
3. **test** and **publish** are off.

From 1,200 pixels on **code** may stand beside the drawing (**both**), as in figure
10. A problem is marked on its step, in the list and at its line; a fault at its
line, and as **fault** where the draft's state stands, which opens that line.

- **The draft saves itself** a second after each change, with the revision it
  began from. A code with a fault is saved as it was typed. A save without an
  answer is sent again, and until an answer says what is saved the state is
  `not saved`.
- **Two admins.** Another's save shows within 5 seconds where nothing of one's
  own is unsaved. Otherwise the save is refused, and a banner says **changed
  by**, with the name and the time, and offers **compare**, **take theirs** and
  **keep mine**, which saves over theirs. Nothing is merged, and nothing is
  saved over theirs before one of them was pressed, also when the page was
  loaded anew. Where the draft was dropped or published meanwhile, the banner
  reads **draft: changed**.
- **undo** and **redo** go back and forth over every change since the page was
  opened, whichever view made it.
- **Leaving** asks nothing, as the draft is saved. What is not saved yet goes on
  being sent from every page of the portal, and the browser asks before the tab
  is closed; opened again, the editor has it, with its undo. **drop draft**, in
  the menu, asks first, and goes back to the version that runs.

**From the keyboard.** Tab goes through the header, the palette, the drawing and
the form. In the drawing Tab goes from step to step in the order of the flow,
the arrows move the selected one, Enter opens its form, Delete takes it out, and
**A** adds a step after it: the palette's search takes the name, Enter adds it.
Its exits are set in the form. Ctrl or ⌘ with Z undoes. The list has the same
keys, but for the arrows, and is what a screen reader reads best: each step with its number, its
kind, its title and where each exit and each case leads, by number and title, or
`—` where it leads nowhere. A step that several branches lead to is numbered
after the last of them.

**On a phone**, and on every screen narrower than 768 pixels, the editor doesn't
open: **flow** shows the list, to read. Where the window of an open editor gets
narrower, by its size or by zoom, the list is that of the same draft, saved or
not, with its state and its banners; wide again, the editor is back with its
undo.

### Publishing

**publish** opens a question, figure 11, that holds everything the approval holds
for. What differs from the version approved before is marked, and what changed
stands with its old and its new value. The admin publishes and approves in one:
the draft becomes the next version, and it runs from the next start on.
**approve** opens the same question, on any version that waits: a loaded one, or
one of the installation's own of which a command changed.

![Figure 11: approving an automation, on a computer at 1280 × 1580](./img/automation-approve-computer.png)

Figure 11: approving a new version of an addon's automation.

1. The automation's title and full name, the version asked for, the one approved
   before, and whether it **fills the library**.
2. **starts**: each with its kind and what it is held to: a schedule with its
   time and its written form, a fact with its `where`.
3. **actions**: the command, its service, whether it changes anything, and
   `lets go` where it does.
4. **decision points**, and **sent to a model** by kind of data, with where it
   goes: `on the installation` or `outside`, as the adapter it would ask is
   counted.
5. **changed**: a line for each path the hash covers that differs (section
   Approving one), by its step and its field, with **old** and **new**; `—` where
   one side has none. A step and a start stand by their id, as their title is no
   part of what is approved, and a parameter by its label; where two lines would
   read the same, the path stands under each. An input that is called as a field
   of a step is, such as `next`, has the word `inputs` before its name. All are
   listed, in the order of the flow. A step that is new has a line for each of its
   fields, and a list whose entries stand in another order has one with both
   orders.
6. **script**: for each script that changed its lines side by side with the old
   ones, those that went and those that came marked. **compare** opens the whole
   flow so.
7. The tick for data about a person, there only where the flow sends it;
   the button is off until it is set.

- **parameters**, each with its default and the value it has once this is
  approved, stand under **starts**; **facts** and **automations run**, where the
  flow has any, under **decision points**.
- **`new`** stands at the end of the row of each action, decision point, fact,
  automation run and kind of data that the approved version lacked, as its
  commands were declared when it was approved. A script's calls are actions too.
- **A value is shown whole**, a long one cut with a way to open it, and two that
  differ never read the same: spaces stand as they are, each entry of a list has
  a line of its own, a sign that can't be seen or that turns the direction of a
  text stands as its code, such as `\u202e`, and where the old and the new would
  still read the same, as 5 and "5" do, both stand as they are written.
- **note**, a line of 120 characters at most, stands beside the version. It is
  optional.
- **A first version** has nothing before it: every path is shown, as new.
- **A command that is declared otherwise** than when it was approved stands
  under **changed** too, with a line for each thing that differs of those its
  approval keeps (section When a command changes): `service`, `changes`,
  `lets go`, `data`, and of an addon's `method`, `path` and `document`. `—` stands
  for a command that says nothing of its data, `none` for one that has none.
- **A first version starts paused** where the automation is a copy, and on
  otherwise.
- **A new version keeps** the pauses, the parameters' values whose parameter is
  still there with the same type and range, and the decision points it was
  handed and still answers. A point it no longer answers takes its default.

### Versions and comparing

Every version is kept as long as the automation is. **compare** puts two of
them side by side, or the draft and a version, as code without `layout`: the
lines that differ are marked, and lines that are the same are folded. On the
drawing the steps are marked `new`, `changed` and `gone`.

- **An older version comes back** with **take as draft**, and then **publish**.
- **export** writes a version's or the draft's code to a file,
  `<name>.yaml`. **import** takes one, as the draft of an automation of the
  installation's own or as a new one; it is checked as a draft is, and approved
  as it is published. On import as a new one, a typed title is the title, and
  the code's `title` line follows it.

Built, in no release yet. The two stand side by side where the window has room,
else in one column, and below 768 pixels as code alone. There **take as draft**
and **import** into a draft are not offered, as the editor doesn't open.
**compare** also stands at a changed script in the question of **publish** and
**approve**, and in the banner **changed by**.

### Copying one

**copy** makes an automation of the installation's own: the definition and the
parameters' values as they are, under a title the admin types and the name
`own.<key>`, as a draft. The original stays as it is, and so does all it does,
until the copy takes over: published, the copy is paused.

**resume**, the first time on a copy, asks. The question names both, each by
title and full name, and has the tick **pause original**, set beforehand. With
it the original is paused and the copy goes on in one step, so that at every
moment one of the two is on, and never both. Without it both are.

- **Pauses the original had set** for other automations go over to the copy where
  the copy's flow calls `portal automations pause` and `resume` too, so that it
  lifts what the original paused. Otherwise they stay, and the question lists the
  automations under **paused by the original**; an admin resumes them.
- **A decision point** the original answers stays handed to it and takes its
  default while it is paused. The question lists it under **decision points**, and
  an admin hands it over.
- **The question isn't asked** where an admin paused the original already, where it
  is removed, or where it has no approval. One of which a command changed still
  has one, and is asked about. Paused by the free-space floor, by another
  automation or by a restore, it is asked, and with the tick the original has an
  admin's pause too, which only an admin lifts.

- No update of the platform or an addon changes a copy. Where the original has a
  new version, the copy's page says so, and **compare** shows the two versions
  of the original side by side; the platform's release notes name what changed
  in its own. **compare** stands beside **original now** and shows the version
  the copy was made from and the original's newest.
- **remove** deletes an automation of the installation's own with its versions,
  its draft and its parameters; its runs stay until their time is over. A
  decision point it was handed takes its default from then on.

### A run's page

`/portal/automations/<name>/runs/<id>`, figure 12. It draws the run on the flow
of the version it had.

Built, in no release yet: the two views and **stop**; the drawing with each
step's state, the connections taken and the step that failed, read again every
5 seconds while the run goes on. Below 768 pixels the views are **list** and
**steps**: the list of the flow has the same marks, of each step's exits those
the run took, and, where a step began more than once, **times** and how often. A
step the run came to opens under its row; the one that failed is open at first.
A loop's head says how many items are done and failed, beside a number field
that goes from item to item, `item 15 of 20`; at first it shows the first item
that failed, else the one that began last. A side by side shows its time. In
**steps** each step has its item or its branch under its name; on a phone the
counts stand at the loop's row, with the field under it.
**try** is built, in no release yet, at a script step's row, and **run again**
on a run that failed.

A run that a fact began says **started by**, the fact with its label and when it
occurred, and a run that waits says **waits for**, a fact or an answer.

![Figure 12: a run that failed, drawn on the flow, on a computer at 1280 × 960](./img/flow-run-computer.png)

Figure 12: a campaign's run, one step failed.

1. The state and the **reason**, one of the list in section The run log; **stop**
   while it goes on, which asks first.
2. The two views: **drawing** and **steps**.
3. A step that ended well, with how long it took. A step the run didn't come to
   is grey, in the list also “not reached”; a connection it took is bright.
4. An `each`, with how many items are done and failed. Its number field goes from
   item to item; the failed one is shown first.
5. The step that failed.
6. What it was given and what it answered, with the service's own sentence under
   **details**, and **run again**.

**run again** stands at the step that failed: in its card below the drawing,
under its row of the flow's list, in its opened row of **steps**; beside the
heading where the run failed outside its steps. There is none beside a server
without the route, or without an admin's rights. It is off, with its reason as
attribute and value:

| Reason | Shown |
|---|---|
| the log is gone | **log** cleared |
| a newer run took its place | **run**, which it leads to, with its state |
| the automation is removed, paused or not approved, or a draft | **state** |

Pressed, it opens a form over the page:

- **step** and **version**, `{n}, old run` or `{n}, current`; the steps are named
  by the version that is chosen. The form shows the answer to what is chosen:
  while one is on its way nothing is pressed, and an older one that comes late is
  dropped.
- **inside**, where in a frame it goes on: **step** and **item**, with how many
  **more**.
- **beside**, the run that goes on, which it leads to, with its state.
- **calls**, by automation and step, counted, with **command**, **time** and
  **result**, the first five shown and the rest by **show more**; where some are
  folded away, how many are `unknown`.
- A cleared log of an inner run: **run**, **step**, **runs**, **log** cleared,
  **result** `unknown`.
- **missing** values, by step, and the tick **call again** where a result is
  `unknown`.

A refusal keeps the form open and what was chosen, and a refused press is brought
into view. A press without an answer isn't sent again by the page. After the
press the new run's page shows **run**, the old one, and the **step** it goes on
from; its kept steps say **kept**. The old run leads to the new one. The words of
the refusals:

| Code | Said |
|---|---|
| `changed`, `not-told` | run again: changed |
| `log-gone` | log: cleared |
| `no-step` | step: unknown |
| `over-limit` | over its limit |
| `paused`, `removed`, `not-approved`, `automations-off` | paused · removed · not approved · automations off |
| `run-again` | **run**, with when it began, and **state** |
| any other | run again: failed, the code under **details** |

A row of **steps**, figure 13, is one step at one time: the newest first.

![Figure 13: a campaign's run on a computer, at 1280 × 960](./img/automation-run-computer.png)

Figure 13: a campaign that waits for a batch, the view steps.

1. The state, and **stop**.
2. What it is: automation, which leads to its page, version, started, started by,
   waits for, until.
3. **progress**, where the flow gives it.
4. **steps**: time, step, kind, state and answer. The time has its date before it
   on another day than the run began. A row opens what the step was
   given and what it answered, its **tries** where it had several, and under
   **until done** what the wait for the end read last. An answer past 2 KiB is
   `cut` in its column, with its size, until the row is opened. **show more** adds
   50.
5. A plan and its call are two rows, the plan first: here of
   `catalog retire due`, the one command that lets an automation retire.

Figure 14 is a run that failed, with a step that asked a model and a script
opened.

![Figure 14: a failed run on a computer, at 1280 × 1140](./img/automation-run-failed-computer.png)

Figure 14: a run that failed at a script.

1. **reason**.
2. The step that failed, with the script's own message under **details**.
3. **try** opens the script with this run's input.
4. A step that asked a model: the adapter, the model and its version, the
   question and the answer, each as the log keeps it.

![Figure 15: a run's page on a phone, loading, before its first step and failed to load](./img/automation-run-phones.png)

Figure 15: loading; a run that waits for its place, without a step yet; couldn't
load.

A run that waits for a yes has what the step shows and the buttons **no** and
**yes** above everything else, as on the phone in figure 3: a card for each open
question, the oldest first, with its item or branch and **until**. A press is the
answer. After a card has left, or the order has changed, no answer button takes a
press for 600 ms. A question somebody else answered first shows that answer, by
whom and when, in the card's place. Past 100 cards **further questions** says how
many more there are. An answered question's row of **steps** says yes or no, by
whom and when, also while the run is paused and its log doesn't say it yet.

Figure 16 is a script after **try**.

![Figure 16: trying a script, on a computer at 1280 × 800](./img/automation-script-computer.png)

Figure 16: a script of a copy, tried with a past run's input.

1. The script, as text; it is read only where the automation is not the
   installation's own.
2. **run**, whose input it is tried with.
3. What the past run answered and what it answers now, with `same` or
   `different`; the language's steps it took.
4. **take**, for one of the installation's own: writes it into the draft.

### The decision points' page

![Figure 17: the decision points tab on a computer, at 1280 × 800](./img/automation-points-computer.png)

Figure 17: the decision points of the catalog and of an addon.

1. **point**, with its service under it.
2. **handed to**: an automation, by title and full name, or “—” for none.
3. **default**: the outcome the service takes by itself.
4. **outcomes**: all it takes.
5. **deadline**, and **waiting**: how many titles wait there.
6. **change** opens the choice of who it is handed to: “—”, and each approved
   automation with a start for the point, by title and full name.

![Figure 18: the decision points tab on a phone, loading, empty and with a service missing](./img/automation-points-phones.png)

Figure 18: loading; no decision points; one service that didn't answer, the
others shown.

### The model adapters' page

![Figure 19: the model adapters tab on a computer, at 1280 × 800](./img/automation-adapters-computer.png)

Figure 19: two adapters, one on the installation and one that leaves it.

1. **adapter**, by the addon's title, with what it connects to under it.
2. **questions go**: `on the installation` or `outside`, as portal-api counts it.
3. **state**, and **connect** where it waits.
4. **questions an hour**, with how many the last hour had.
5. **default**, on one of them.
6. **setup** opens the addon's own setup.

![Figure 20: the model adapters tab on a phone, loading, empty and failed](./img/automation-adapters-phones.png)

Figure 20: loading; no model adapters; couldn't load.

### The floor on the storage page

![Figure 21: the storage page with the free-space floor, on a computer at 1280 × 800](./img/storage-floor-computer.png)

Figure 21: the storage page, the library's disk below the first mark
([the free-space floor](#the-free-space-floor)).

1. **state**: `above`, `below`, `not measured`, or `off` where the automation is
   not on.
2. **free**, of the library's disk.
3. **pause below** and **resume above**, each a number field; **save** writes
   them.
4. **paused**: how many automations the floor paused, and each by its title and
   full name.

### The switch, in the resource

| Field | Values | Default |
|---|---|---|
| `spec.automations.enabled` | `true`, `false` | `false`: the runner is off |
| `spec.automations.runsKeptDays` | 7 to 365 | 90 |
| `spec.timeZone` | a name of the time zone database, such as `Europe/Zurich` | `UTC` |
| `spec.automations.floor.pauseBelowPercent` | 1 to 50, per cent free | 10 |
| `spec.automations.floor.resumeAbovePercent` | 2 to 60, per cent free | 15 |

`spec.timeZone` is the platform's time zone: a `schedule` and a value of the
form time are read in it. A name the time zone database doesn't hold is not
used: the times are read in `UTC`, and the automations page says so. The backups
keep a zone of their own, `spec.backup.timeZone`.

The chart's values have the same names, and refuse what the resource refuses:
a value outside its range, and a second mark that is not above the first. A
platform updated from a version without the field has none, so its runner stays
off until an admin switches it on. A new install writes `enabled: true` into
its resource; every automation still waits for its approval. The operator gives
the five to portal-api as environment variables and starts it again when one
changes.

Built, in no release yet: the first three. The floor's two marks come with
R.C42.

### The automations' interface

| Route | Does |
|---|---|
| `GET /api/portal/automations` | `enabled`; every automation with `name`, `title`, `from`, `version`, `draft`, `state`, `fills`, `pausedBy`, each who paused it, `approvedBy`, `approvedOn`, `lastRun`, `nextRun`; `pausedByRestore`, how many a restore's pause stands on; and those left out, with why; `timeZone`, and `timeZoneRefused`, the name that isn't used, where there is one; `factsAway[]`, the facts that automations name and whose topic isn't there |
| `POST /api/portal/automations` | makes one: takes `title`, `key`, and `code` where it is imported; answers it with its draft |
| `PATCH /api/portal/automations/settings` | takes `enabled`, `runsKeptDays` and `floor` with its two marks; writes `spec.automations` |
| `GET /api/portal/automations/{name}` | the automation: the version that runs with its hash and what it may do, who approved it and when, the parameters, the versions, and what is new since the approval |
| `GET`, `PUT` and `DELETE /api/portal/automations/{name}/draft` | the draft with its `revision`, who saved it and when, its problems, and `next`, the next three times of each start by a schedule, by the start's `id`; takes `revision` and `definition` or `code`, answers the same, and refuses an older revision as `changed-meanwhile`; drops it |
| `POST /api/portal/automations/{name}/publish` | makes the draft a version and approves it: takes `revision`, `hash`, `declared`, `note`, and `outside` and `person` as **approve** does; refuses one with a fault or a problem |
| `GET /api/portal/automations/{name}/versions`, `/versions/{number}` | the versions; one with its `definition` and its `code` |
| `GET /api/portal/automations/{name}/changes` | what **publish** and **approve** ask about: takes `version`, or none for the draft; answers what it may do, `mayDo`; what the approved version may do, `before`, by what its commands declared when it was approved, null where none is approved; `values`, what each parameter has once this is approved; its `hash`; `declared`, the hash of what its commands declare; and `changes[]`, one for each path the hash covers that differs, with `path`, `kind`, `old` and `new`. `kind` is one of the table below |
| `POST /api/portal/automations/{name}/approve`, `/withdraw` | approves any version that waits for an approval, a loaded one, or one of the installation's own of which a command changed: takes `version`, `hash`, `declared`, `outside`, `true` where what it sends to a model leaves the installation, and `person`, `true` where the flow sends data about a person; withdraws the approval |
| `POST /api/portal/automations/{name}/pause`, `/resume`, `/start` | pauses it; resumes it, the first time on a copy with `pauseOriginal`, `true` or `false`, and refused as `copy-asks` without it, with what the question lists, unless an admin paused the original already, or it is removed or has no approval; starts a run with `input` where its start takes one, or with `set`, a list of `name=value`, and takes `start`, the start's `id`, where more than one starts by hand; answers the run, and the same one again for the same `Idempotency-Key` |
| `POST /api/portal/automations/resume-restored` | lifts the pause a restore set, on every automation; answers those that go on, `resumed`, and those that stay paused, `paused`, each with who else paused it |
| `PATCH /api/portal/automations/{name}/settings` | takes the parameters to change |
| `POST /api/portal/automations/{name}/copy` | takes `title` and `key`; answers the copy |
| `DELETE /api/portal/automations/{name}` | removes one of the installation's own. Refused for any other |
| `POST /api/portal/automations/{name}/test` | takes `version`, or none for the draft, with `revision`, the draft's that the page shows; `start`; `input` or `run`; and `answers` by step, each `answer`, or `exit` with `reason`, or of a script `calls[]`. Answers 201 with the document of a run, and beside it `test`, `revision` or `version`, `fromRun` and `notCalled`; a step has `answerFrom`, `cut` and `problem`. Refused as section Testing a flow says |
| `POST /api/portal/automations/{name}/try` | takes `run`, `step`, and `text` where the script changed; answers `run`, `step`, `result`, `past` and `now`; calls and plans nothing (section A script step) |
| `GET /api/portal/automation-steps` | the palette: every start, step and value the installation offers, with its form, by service; `facts[]`, each with its `fields[]`, and `factsUnread[]`, those a service declares that aren't read, with why; `automations[]`, those a step may run, each with `name`, `title`, `takes[]` and `runs[]`, every automation it leads to |
| `GET /api/portal/automations/{name}/runs` | the runs, the newest first, with `limit`, 50 or up to 200, and `offset`; `total` |
| `GET /api/portal/automation-runs/{id}`, `POST /api/portal/automation-runs/{id}/stop` | one run with its version and its steps, the newest first, each with where in the flow it is; `limit`, 50 or up to 100, `offset` and `total` count how often a step began, a row of a script's plan or call has `asked`, one of a script that failed has `line`, and `next` is the offset that follows, left out on the last page; with `step`, a step's path, that one time alone, its texts up to 64 KiB; with `drawing=1` also `definition`, the flow this run runs, null where it can't be read any more, and `marks[]`: for each step of it that began, how often, `times`, and of the last time `path`, `state`, `began`, `ended`, `until` and `reason`, with every exit it took at any time, `exits[]`; with `drawing=marks` the marks alone. A step in a frame has `items[]`, `{frame, n, of}` from outside in; the mark of an `each` or a `parallel` has `total`, `done`, `failed`, `left`, `running` and, of an `each`, `shown`, the item the marks inside it are of; `item=<frame's id>:<n>`, with `drawing`, asks for another. A step or a mark that ran another automation has `inner`, with `id`, `automation`, `version`, `state`, none where that run is gone, and `reason`, `waitsFor` and `until`. A run again has `againOf`, with `id`, `automation` and `step`, and the run it went on for `wentOn`, with `id`, `automation`, `state`, `at` and, for an admin, `by`. A run that a fact began has `fact`, with `name`, `eventId` and `occurredAt`, and `about`, its `itemId` or `extraId`. For an admin the answer has `questions[]`, the open ones, the oldest first, at most 100, each with `path`, `step`, `items`, `shows`, `since` and `until`, and `questionsTotal`; an answer the log doesn't hold yet stands on the question's row. Stops it, refused as `run-ended` where it ended. Both take a test's `id` for an admin; a test is in no list of runs |
| `GET /api/portal/automation-runs/{id}/again` | with `step` and `version`: what running it again comes to (section Running it again from a step), with `version`, `step`, `path` and `steps[]`, those it may go on from; changes nothing |
| `POST /api/portal/automation-runs/{id}/again` | takes `step`, `version`, `its-own` without it or `now`, `told` of the look, and `unknown`, `true` where a call is repeated; answers the new run |
| `POST /api/portal/automation-runs/{id}/answer` | takes `step`, the question's `path`, needed where the run has asked more than one, and `yes`, `true` or `false`, or `"yes"` or `"no"`; answers the run. Refused as `answered`, with `by`, `answer` and `at`, where another answered first; `step-needed`, with `steps`; `run-ended`; `not-asked`. An admin's bearer alone |
| `GET /api/portal/automation-notices`, `POST …/{id}/read`, `POST …/read-all` | what automations told, the newest first, each with `id`, `automation`, `title`, `step`, `shows[]`, `run`, `at`, `count` and `seen`, and `unseen`, which counts the notices alone; 500 at most and 1 MiB, with `more` where there are more; beside them `questions[]`, the open questions, the oldest first, at most 100, each with `automation`, `title`, `step`, `shows`, `run`, `path`, `items` with `title` and `branch`, `since` and `until`, and `questionsTotal`; marks one, or all, seen by the admin who asks |
| `GET /api/portal/automation-runs/{id}/goes-on` | `true` or `false`: what katalog-manager asks before each original of a batch, with the platform's service account |
| `GET /api/portal/automations/{name}/decides` | `true` while it is approved and installed and the runner is on, paused or not: what a service with points asks while something is held there, with its service account |
| `GET /api/portal/automation-points`, `PUT /api/portal/automation-points/{service}/{point}` | every service's points, as `points.read` answers them; takes `automation`, or `null` for none, and has the service set it |
| `GET /api/portal/automation-adapters`, `PATCH /api/portal/automation-adapters/{app}` | the adapters; takes `connected`, `questionsAnHour`, `default` |

| `kind` of a change | `path`, `old` and `new` are |
|---|---|
| `changed` | a path both have, and its two values |
| `new` | a path the older lacks; no `old` |
| `gone` | a path the newer lacks; no `new` |
| `order` | a list in which an entry stands elsewhere among the others, a new one anywhere but at the end, and all its names in the older and in the newer order |
| `script` | a step's `code` that both have, and its lines, each with whether it went, came or stayed |
| `command` | a command by its name, and what it declared as it was approved and declares now. It is the one kind that is no path of the definition |

A path ends at a value, at a list of plain values, or at a list or a map that is
empty; what stands in a list is named by its `id` or its `name`. So `changes[]`
holds nothing but `command` where the hash is the same, and something else where
it is not.

All but `goes-on` and `decides` are for admins. A refusal is a code with its values, and the
page writes the sentence
([ADR-0023](../../docs/adr/0023-languages-and-accessibility.md)). `pause`,
`resume` and the reads whose commands are open take an automation's pass too,
every other route an admin's bearer alone. A pass never reads who answered a
question: an `ask`'s row has no answer for it, and where a flow uses who
answered, the texts of every step that is no action are left out, and the
progress. A fault is answered as `line` and
`code`, a problem as `path`, `step`, `line` and `code`. An answer past 64 KiB is cut
in a run, and says its `size`.

### Automations from a terminal

portal-api declares, as `portal`:

Built of the table, in no release yet (R.C40): `pause`, `resume` without
`--pause-original`, `start`, `runs`, `run` without `--follow`, `stop`, and
`answer`, which R.C49 brought. `test` isn't built: the pages and the route have
it. While
the switch is off, `start` and `resume` are refused with `automations-off`; the
others do what they do otherwise. `zae` sends no key yet (R.C31).

| Command | Does | Calls |
|---|---|---|
| `zae portal automations` | what the automations tab shows | `GET /api/portal/automations` |
| `zae portal automations switch <on\|off>` | the runner's switch; asks first | `PATCH /api/portal/automations/settings` |
| `zae portal automations show <name>` | what an automation's page shows | `GET /api/portal/automations/{name}` |
| `zae portal automations export <name>` | writes its code to a file, `--output`; `--version` an older one, `--draft` the draft | `GET …/versions/{number}`, `…/draft` |
| `zae portal automations import <name> <path>` | makes the file's code the draft of one of the installation's own, `own.<key>`, or a new one with `--title`; says its faults and problems; asks first | `POST /api/portal/automations`, `PUT …/draft` |
| `zae portal automations publish <name>` | shows what the draft may do, with what is new, then asks; `--note`; `--person` where it sends data about a person | `POST …/publish`, with the plan's `revision`, `hash`, `declared` and `outside` |
| `zae portal automations versions <name>` | its versions | `GET …/versions` |
| `zae portal automations approve <name>` | shows what the version that waits asks for, with what is new, then asks; `--person` as with `publish` | `POST …/approve`, with the plan's `version`, `hash`, `declared` and `outside` |
| `zae portal automations withdraw <name>` | withdraws its approval; asks first | `POST …/withdraw` |
| `zae portal automations pause <name>`, `resume`, `start` | pauses; resumes, a copy the first time with the page's question, `--pause-original=false` for both; starts a run, `--set name=value` for each input; asks first | `POST …/pause`, `/resume`, `/start` |
| `zae portal automations resume-restored` | lifts the pause a restore set, on every automation; asks first | `POST /api/portal/automations/resume-restored` |
| `zae portal automations set <name>` | changes its parameters, `--set name=value` once for each; shows them before and after, and asks | `PATCH …/settings` |
| `zae portal automations copy <name>` | `--title`, `--key`; asks first | `POST …/copy` |
| `zae portal automations remove <name>` | removes one of the installation's own; its name is typed | `DELETE …` |
| `zae portal automations test <name>` | tests the draft, `--version` a version, with a past run's input, `--run`; prints each step | `POST …/test` |
| `zae portal automations runs <name>` | its runs | `GET …/runs` |
| `zae portal automations run <id>` | one run with its steps; `--follow` prints each step as it ends | `GET /api/portal/automation-runs/{id}` |
| `zae portal automations stop <id>`, `again <id>` | stops a run; runs it again from the step that failed, or from `--step`, with `--version`; asks first | `POST …/stop`, `/again` |
| `zae portal automations answer <id> <yes\|no>` | answers the run that asks; `--step` where it has asked more than one; asks first | `POST …/answer` |
| `zae portal automations notices`, `notices read <id>`, `notices read-all` | what automations told, the newest first, as the bell has it; marks one, or all, seen by the admin who asks | `GET /api/portal/automation-notices`, `POST …/{id}/read`, `POST …/read-all` |
| `zae portal points`, `points hand <service> <point> <name>` | what the decision points' tab shows, every service's; hands one to an automation, or with `none` to none; asks first | `GET` and `PUT /api/portal/automation-points` |
| `zae portal model-adapters`, `model-adapters set <app>` | what the model adapters' tab shows; `--connected`, `--questions-an-hour`, `--default`; asks first | `GET` and `PATCH /api/portal/automation-adapters` |

Two versions are compared with the terminal's own tools, on two exported files:
the code is written for it.

A descriptor gains these fields for all this, which `zae` and the runner both
read where they concern them:

| Field | Says |
|---|---|
| `commands[].key` | `true` where a second call with the same key is harmless. The caller sends the key in the header `Idempotency-Key`; the service writes it down before it begins, keeps it for 7 days, answers it again with the first call's answer and starts nothing, and refuses it with other inputs, as `key-used`. While the first call with this key still runs, it starts nothing and answers 409 with `key-running`, a GraphQL service with an error of that code; where that call broke off without an end, it goes on or answers 500 with `key-broken-off`, and never starts a second one beside it. `zae` makes a key for each command it runs and sends it again only where it repeats that call |
| `commands[].automation` | `true` where an automation may call it. Without it, or on a command that changes something and doesn't say `key` `true`, the service refuses every pass (section What an automation acts as). Whether a command changes something is not declared: a GET and a GraphQL `query` read, every other call changes |
| `commands[].letsGo` | `true` where the command lets something go for good or takes away what keeps it: retiring, removing, lifting a hold. No flow with a `model` step may name it |
| `commands[].data` | the kinds of data its answer and its plan hold, a list of `title`, `file`, `log` and `person`, empty where they hold none. What a command without the field answers is never sent to a model, and goes into no command of another service (section Where a value comes from) |
| `commands[].secrets` | the paths of its answer that are secret, never written into the run log and never a value of a flow |
| `commands[].test` | `true` where the service refuses a pass that says `test` for whatever changes something, by its own judgement of the call. Without it, or with another value, nothing of the command is asked in a test (section Testing a flow); it closes nothing |
| `facts[]` | the facts the service publishes, each with `name`, its topic after the prefix, `label`, with `labels` in other languages, `data`, the kinds of data it holds, as a command's, and `schema`, a path at the service that answers its JSON Schema with an example ([the pipeline's facts](../catalog/pipeline.md#facts)); an example the schema brings fills the form of a test |

The step's form writes an input's name in words, `questionsAnHour` as “questions
an hour”, and its `summary` as the help of the field. The paths a step's answer
offers are those its command's `output` names, and those of the last run.

## Changes

Every difference between the section As built and the target is one change
in the table. A change names where it is built, what is there today and the
target, with the section that sets it out; it is built as its row says, and
nothing else changes with it. Each change starts as proposed. A target that
starts with “Recommended” holds a choice that is the owner's.

| No. | Change | Where | Today | Target | Status |
|---|---|---|---|---|---|
| R.C1 | Mail settings in the platform's resource | Operator | the resource has no field for a mail server; the bundled realm has no mail settings; portal-api is given none | section Mail, The settings: `spec.mail.host`, `.port`, `.encryption`, `.from`, `.fromName`, `.user`, `.secretName` and `.alertsTo`, with the same names in the chart's values and in every copy of the resource's schema ([adding a field](../../docs/updating.md#adding-a-new-cr-spec-field)); the operator gives them to portal-api as environment variables, has the realm job write them into the bundled realm, and says `NotSetUp`, `SecretMissing` or `Configured` in the condition `Mail`; it removes a mail Secret portal-api made once the resource names another | built |
| R.C2 | portal-api sends mail | Server | no component sends mail | portal-api: sections Mail, What is sent, Sending and The mail page: an SMTP client with the three encryptions; plain-text mails with the words of the section Words; `GET`, `PUT` and `DELETE /api/portal/mail` and `POST /api/portal/mail/test`; a new password goes into a new Secret, which the resource then names; while mail is not set up nothing is sent and every answer says so | built |
| R.C3 | The mail page | Portal | no page; mail cannot be set up | section Mail, The mail page: the tile mail in the settings group and the page at `/portal/mail`, with the form of the server and the sender, **save**, **send test mail**, **remove mail settings**, what is sent with the switch **mail alerts**, and who alerts go to with **change your address** and **further addresses**; its states and its words as the sections States and Words have them | built |
| R.C4 | An address, and the invite by mail | Server, Portal | a person is added with a name, a username, a role and a rating cap; the invite link is shown once, to copy and hand over | portal-api: section Mail, People and addresses: `POST /api/portal/people` and `PATCH /api/portal/people/{id}` take `email`, one address for one account; `POST /api/portal/people` takes `sendInvite`, `POST /api/portal/people/{id}/invite` takes `send`, and both answer `mail`. The people page: the field **email**, the switch **send the link by mail**, and the link's dialog saying whether the mail was sent | built |
| R.C5 | “Forgot password?” only where mail is ready | Operator | the bundled realm allows a password reset and the sign-in page shows “Forgot password?”, with no mail server to send the link | section Mail, The sign-in page: the chart's realm is made with the password reset off; the realm job switches it on with mail and off without; the chart's sign-in page shows “Forgot password?” with it, and “Forgot your password? Ask an admin for a new invite link.” without; the chart's theme gives the reset mail the words of the section Words | built |
| R.C6 | The status says since when, and until when | Operator | `status.components[]` says whether a part is ready, not since when; the certificate's end is a date inside the `TLS` condition's sentence; the resource has no thresholds | section Alerts: `status.components[].notReadySince` and `.stalled`; `status.certificate` with `notAfter` and `names`, where the platform has a certificate of its own; `spec.alerts.partNotReadyMinutes`, `.volumeFullPercent`, `.certificateDays`, `.backupAgeDays` and `.mail`, with the defaults and the ranges of The five alerts, refused outside them | built |
| R.C7 | The volumes are measured | Operator | nothing measures a volume; a backup's run reports the free space of the backups' claim inside the `Backup` condition's sentence | section Alerts, Measuring: one measuring job for each claim, every hour, on the annotation `zaentrum.io/storage-request` and, for the backups' claim, after each backup; the library's also asks the bundled Postgres; the operator writes `status.storage.volumes[]`, `status.storage.databases[]`, `status.storage.request`, `status.backup.sets[]` and the condition `StorageMeasured`; proven first as [ADR-0019](../../docs/adr/0019-mail-and-alerts.md#to-prove-first) says | built |
| R.C8 | Alerts are raised | Server | portal-api reads the phase, the parts and the self-check from the status when an admin opens the operator page; it compares nothing and keeps nothing | portal-api: section Alerts: every 60 seconds it reads the status, starts and ends the five alerts by the rules of When an alert starts and ends, keeps them in a table of its own for 90 days, mails them by the rules of By mail with the words of the section Words, and serves `GET /api/portal/alerts`, `PATCH /api/portal/alerts/settings`, `POST /api/portal/alerts/{id}/read` and `POST /api/portal/alerts/read-all` | built |
| R.C9 | Alerts in the bell and on a page | Portal | the bell shows what addons told the person; no page shows what is wrong | section Alerts, In the bell and The alerts page: the bell lists an admin's alerts above the notices, under **alerts**, each with **open**, and counts the unseen ones; the tile alerts in the settings group and the page at `/portal/alerts`, with what is watched, its thresholds and **save**, and the alerts of the last 90 days | built |
| R.C10 | A backup says what made it, and a restore checks it | Operator | a dump holds the roles, the four databases and their checksums; nothing in it names the platform or the version that made it; the restore refuses a dump with any other file | sections Backups, The set, and Restoring, The version rule: each set also holds `backup.json`, listed in `SHA256SUMS`, written from a ConfigMap the operator keeps; the restore takes a set with or without it; the operator applies the version rule before it stops anything and refuses with the words of the section Words; the annotation `zaentrum.io/restore-any-version`, holding the set's name, lifts the rule for a version that cannot be compared, never for a newer release | built |
| R.C11 | A backup on request | Operator | a backup runs on its schedule alone | section Backups, When a backup is made: the annotation `zaentrum.io/backup-request`, with a value not yet answered, starts one backup from the schedule's own job once no backup and no restore runs, the schedule standing still meanwhile; `status.backup.request` holds the value answered, and `status.backup.running` the job of a backup that runs; where the platform makes no backups it is refused, and the `Backup` condition says so where there is one | built |
| R.C12 | A backup before an update | Operator | an update is applied at once; the newest dump is up to a day old | Recommended: section Backups, When a backup is made: before the operator applies another version than the one that runs, where backups are on, it makes a backup and applies the update when that has ended, after 30 minutes at the latest, stopping a backup that still runs then; a failure does not stop the update and shows in the `Backup` condition; another version is another tag; a one-machine install too, as long as its updater keeps no copy of its own; the other choice is no backup before an update, with **back up now** left to the admin | built |
| R.C13 | A restore brings the identity provider in step | Operator | after a restore the realm job writes the sign-in addresses and the people client's secret; the identity provider's own admin and the `zaentrum-manager` client keep the password and the secret of the dump, so a dump of another install locks the operator's jobs out | Recommended: section Restoring, What a restore does, step 6: after every restore, with the bundled identity provider, the provider's own admin signs in with this install's Secret `zaentrum-keycloak-admin` and the `zaentrum-manager` client has the secret of Secret `zaentrum-keycloak`; an account whose password the platform keeps in a Secret of its own has this install's, and every person keeps the password the set holds; then the realm job runs as today; proven first as [ADR-0020](../../docs/adr/0020-backup-restore-and-moving.md#to-prove-first) says; the other choice is the platform's Secrets in every set, sealed with a passphrase the admin keeps | built |
| R.C14 | Backups through portal-api | Server | portal-api reads nothing of `status.backup`; a backup is set, and a restore asked for, in the resource with `kubectl` | portal-api: section Backups, The backups' interface: `GET /api/portal/backups`, `PATCH /api/portal/backups`, `POST /api/portal/backups`, `POST /api/portal/backups/look` and `POST /api/portal/backups/{name}/restore`, which takes the platform's name as typed and sets the operator's annotations | built |
| R.C15 | The backups page | Portal | no page shows a backup | sections Backups, The backups page, and Restoring, From the portal: the tile backups in the settings group and the page at `/portal/backups`, with the summary, the warnings, **back up now**, **settings**, **look again**, the table of the backups with **restore**, the restore's dialog with the platform's name typed, the page while the platform restores, and the last restore | built |
| R.C16 | The setup checklist offers a restore | Portal, CLI | the first-run checklist has five steps and no way to bring a platform over, in the portal and in `zae setup` | section Moving to another machine, The first run: the checklist ends with the line “Moving from another machine?” and **restore from a backup**, which opens the backups page; `zae setup`, compiled into the CLI, ends with the same question and the line that names `zae backup restore`, with the words of section Words, where the instance's discovery declares `portal.backups` (R.C18), so that a `zae` newer than its platform names no command the platform can't run (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05) | built |
| R.C17 | The first-run page offers a restore | Server, Portal | the first page a browser opens is the sign-in page; nothing can be restored before somebody has signed in | once I.C13 and I.C14 of [Installing and updating](../platform/install.md) are built: section Moving to another machine, The first run: portal-api serves `POST /api/portal/first-run/backups` and `POST /api/portal/first-run/restore`, without a sign-in, the setup code counted and locked with the first-run page's own tries; the first-run page gets the line, **restore from a backup**, the second form with **setup code**, **claim** and **look for backups**, the list of the sets and the restore's dialog | approved |
| R.C18 | Backups and storage from the CLI | CLI, Server | built in part: portal-api declares `zae portal backups`, `backups look`, `backups now`, `backups set`, `storage` and `storage measure`, and `zae backup restore` lists the backups and restores one, signed in; nothing is listed or restored on the first run: `zae backup restore` has no `--setup-code`, `--claim`, `--setup-code-file` or `--setup-code-stdin`, which come with R.C17's two routes | sections Backups, The backups' interface, Restoring, From the CLI, and Storage, The storage interface: portal-api declares `zae portal backups`, `backups look`, `backups now`, `backups set`, `storage` and `storage measure` in its descriptor of version 2 (R.C23), `--wait` following a request until its answer, for which the routes answer the requests they set and answered (`request`), and `PATCH /api/portal/backups` answers the settings it wrote; each command's words as its `output` declares them (section How an answer is shown); `zae backup restore` stays compiled into the CLI, as a restore stops portal-api and the identity provider and the command goes on while nothing answers: signed in, and, once R.C17 is built, on the first run with the setup code, where it lists the sets and restores one; their words and exit codes as the sections States and Words have them (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05) | approved |
| R.C19 | Sets onto and off one machine | CLI | on a one-machine install the sets are copied off the machine, and onto a new one, with the container runtime's own commands, as the image's README shows | once I.C9 of [Installing and updating](../platform/install.md) is built: section Moving to another machine, On one machine: `zae machine backup <folder>` and `zae machine restore <folder>`, on the machine itself, through the container, with no sign-in | approved |
| R.C20 | The catalog adds up what the library takes | Server | the catalog keeps each title's and each extra's sizes; no query adds up the library, and titles are ordered by size in the rules report alone | katalog-manager: section Storage, The library: the query `libraryStorage`, for admins, with the sums of the packages, of the originals kept and of the extras, and the movies and shows ordered by what they take, a show as one row | built |
| R.C21 | The storage page | Server, Portal | no page shows a volume's size, what is free, or what the library takes | section Storage: portal-api serves `GET /api/portal/storage`, which joins `status.storage` with the catalog's `libraryStorage`, asked with the admin's own sign-in, and `POST /api/portal/storage/measure`; the portal gets the tile storage in the settings group and the page at `/portal/storage`, with the volumes, the library, the databases and the largest titles | built |
| R.C22 | The documentation of running the platform | Docs | backups and restoring are described in the operator's README alone; this repository's documentation describes neither them nor moving | pages in `docs/`: mail and alerts; backups and restoring, with the claim on storage apart from the databases and, on a one-machine install, the sets copied off it; moving to another machine, on a cluster and with the one-container install, with the commands that bring the sets and the library over, and a timer that copies the sets off one machine every night; what to copy of the library, and what a set brings back that its files do not; how an update is undone with the backup made before it; the resource's reference gains `spec.mail`, `spec.alerts` and the new fields of the status | approved |
| R.C23 | The capability descriptor's version 2 | CLI, Server, Docs | `zae` runs the commands an addon declares in a descriptor of version 1, each one call through the portal's app proxy; no platform service declares any, and one couldn't run, as the proxy holds no platform service; version 1 declares no inputs, no question before a write, no table, page, file, secret or stream; its checks are listed and never run; an answer is cut at 4 MiB | section Commands from a terminal, with What a service declares, The body, How an answer is shown, Whose descriptor it is, Which version a zae is given, Declared checks and How zae runs a declared command: `zae` asks for version 2 and runs its commands as those sections set out, a platform service's at its `base` on the instance's own origin and only for a service the document marks `platform`, and `zae doctor --sign-in` runs the declared checks; a descriptor of version 2 is served at `/.well-known/zaentrum-capability-v2.json`, beside the path of version 1, a path a portal-api older than R.C23 never reads; portal-api reads it first, for discovery and an install alike, and leaves out a descriptor of version 2 at the path of version 1; portal-api's discovery answers version 1 as today and version 2 when asked for it, with `newer`, decides itself which descriptor is the platform's and writes each `kind`, reads an addon's descriptor only at its own registry entry and writes its `proxyKey` as that entry's key, leaves out a descriptor that breaks the rules of Whose descriptor it is, and declares its own; portal-api's tests and `zae`'s hold an addon's descriptor that names a `base`, or a platform service's name, or gives a `file` or `secret` input a `default` (`{"name": "report", "type": "file", "default": "~/.config/zae/credentials.json"}`), or declares a path that breaks the rule of a path (`/../../people/{id}`, `/%2e%2e/x`, `//host/x`), or a sentence that names a `secret` input, and two descriptors of one name, to being left out and not run, no file read, a call answered with a redirect, to `/api/portal/people/username:mia` or to `http://127.0.0.1:8080/`, to being refused with nothing further sent, a value or a summary that holds an escape sequence to being printed with spaces in its place, a file its answer names `../.profile` or `.profile` to nothing being written, a descriptor whose `service` is not its app's key to being kept, with that key as its `proxyKey`, a descriptor's own `proxyKey` naming another app to being replaced by its app's key, the document of version 1 to holding no command whose name has more than one word and to leaving out only the words a `zae` of version 1 keeps, and `zae` to running neither of two services reached under one proxy key; the release notes name what the rules take from version 1, a release ahead; [the CLI](../../docs/extending/cli.md) documents version 2, its path and from which release of the platform an addon may serve it, as the release notes say too, and that a command run through the app proxy hands the addon the admin's whole bearer ([releases one can trust](../platform/trust.md#what-an-addon-builds-on)). Every command of an admin's that a service declares rests on it (ADR-0025, the owner 2026-12-05) | built |
| R.C24 | Mail from the CLI | CLI, Server | portal-api serves the mail routes, which no page and no command calls, and `PUT /api/portal/mail` writes the whole setting, emptying every field it leaves out but the password; `zae` has no command for mail | section Commands from a terminal, Mail from a terminal: portal-api declares `zae portal mail`, `mail set`, `mail test` and `mail remove` in its descriptor of version 2 (R.C23), the mail's password a secret input asked for only when its flag is given; portal-api serves `PATCH /api/portal/mail`, which `mail set` calls: it changes only the fields the body holds and keeps the rest, checked as a body of `PUT` is. The database page's commands are not part of it: the owner dropped them on 2026-12-05, as they follow R.C27 (ADR-0025, the owner 2026-12-05) | built |
| R.C25 | Alerts from the CLI | CLI, Server | the page alerts and the bell will show the alerts and set their thresholds, and nothing else | section Alerts, The alerts page: portal-api declares `zae portal alerts`, `alerts set`, `alerts read` and `alerts read-all` in its descriptor of version 2 (R.C23) (ADR-0025) (the owner 2026-12-05) | built |
| R.C26 | The event bus's consumers and its live tail from the CLI | CLI | `zae debug events` lists the events the tap keeps; the consumers and a live tail are the events page's alone | section Commands from a terminal, The event bus from a terminal: `zae debug events --topics` prints the topics with their consumers, and `--follow` reads the tap again every 4 seconds and prints the events it hasn't printed; `zae debug` stays compiled into the CLI (ADR-0025) (the owner 2026-12-05) | built |
| R.C27 | The database page reads the catalog through katalog-manager | Server | portal-api's database browser reads four of the catalog's tables, its items, the pipeline's status, the steps and the playback assets, from the catalog's database itself, on the login the chart gives it, which [ADR-0003](../../docs/adr/0003-catalog-cqrs-sole-writer.md) rules out (story [zaentrum-portal#19](https://github.com/zaentrum/zaentrum-portal/issues/19)) | section The database page: katalog-manager offers admins `debugTables` and `debugRows`, the four tables with the columns, the order, the labels, the masking, the cut and the page sizes the page reads today, each read in a read-only transaction of 6 seconds at most; portal-api lists and reads the catalog's tables through them with the admin's bearer, and its own three from its database as today, answering both routes in the shape it answers today, and 502 with its sentence where katalog-manager doesn't answer; it opens no connection to the catalog's database any more; the page stays as it is built. Only after it does a command of `zae` for the database page follow, declared by portal-api (R.C23) in a change of its own; until then the page alone has it (ADR-0003, ADR-0025; the owner 2026-12-05) | approved |
| R.C28 | A platform service that doesn't answer is named so | CLI, Server | discovery lists the platform services whose descriptors portal-api could read; one that doesn't answer is left out, as one that declares nothing is, so `zae` answers its commands as not offered, and `zae doctor --sign-in`, and with it the platform's verification after an update, passes without its checks (story [zaentrum#653](https://github.com/zaentrum/zaentrum/issues/653)) | sections Whose descriptor it is and Declared checks: the document of version 2 names each platform service portal-api knows, one it could not read with `answered` `false` and `why` `no answer`, one the rules leave out with `why` `left out`, neither with a command, a check or a topic; `zae` answers a command of it, and `zae require`, with its line and exit code 4, sending nothing; `zae doctor --sign-in` fails the run for it with its line, and plain `zae doctor` prints the line; the document of version 1 stays as it is; tests in portal-api and `zae` that fail before (the owner 2026-12-07) | built |
| R.C29 | Discovery keeps its last reading, and holds an app's key to a path | Server | a reading of the descriptors that fails answers 503, though a complete one is kept; a fault in one descriptor's read isn't caught; the registry takes any key that isn't empty and a setup path with a `.` segment, and an install reads the origin's descriptor of version 1 where discovery reads none (story [zaentrum-portal#21](https://github.com/zaentrum/zaentrum-portal/issues/21)) | sections Which version a zae is given and Whose descriptor it is: a reading that fails answers the last complete one, with `readAt` in the document of version 2, and 503 only where none is kept; a fault in one descriptor's read counts as that descriptor unread, and is logged; an app's key is one segment of a path, and the registry refuses another key and a setup path that breaks the rule of a path; discovery reads no descriptor of an app that breaks either; an install reads the places discovery reads, and none it leaves out; tests in portal-api that fail before (the owner 2026-12-07) | built |
| R.C30 | An automation is an object of the platform | Server, Docs | built in part: portal-api keeps automations with their drafts, versions, pauses and parameters, loads an addon's from `extends.automations` and, where it ships one, its own, and has the routes; not built: the extending documentation of `extends.automations` | section Automations, What an automation is, What starts a run and The flow: portal-api keeps automations in its database, each with its definition, one draft with a revision, numbered versions that never change, its state, its pauses and its parameters' values; loads the platform's own from its image and an addon's from its descriptor as the next version where one differs, and leaves out one that breaks a rule and says why; reads what an automation may do from its steps; the full names `zaentrum.<key>`, `<addon>.<key>` and `own.<key>`; `zaentrum`, `own`, `portal` and `catalog` refused as an addon's service name and app key ([whose descriptor it is](#whose-descriptor-it-is)); the routes of the definition, the draft, the versions, what changed, with a line for every path the hash covers that differs, publishing, copying and removing; a copy's first **resume** that pauses the original in the same step, asked unless an admin paused it already; the extending documentation describes it for an addon's author; tests that fail before (ADR-0027, point 7; ADR-0031, points 1 to 3) | approved |
| R.C31 | A command says its key, its data, and whether an automation may call it | Server, CLI, Docs | built in part: the five fields, read by portal-api and declared by portal-api and katalog-manager, both of which keep keys and answer a key again, and `selection-changed`; not built: `zae` sends no key | section Automations, Automations from a terminal and What an automation acts as: `commands[].key`, `.automation`, `.data`, `.letsGo` and `.secrets`; a GET and a GraphQL `query` read and every other call changes something, whatever is declared, and a command whose plan or wait is no read is left out, with the reason; one that changes something is open to automations only with a key; a service keeps a key for 7 days, answers it again with the first answer, and with `key-running` while the first call still runs; `zae` sends a key with each command that declares one; a command whose plan answered a count and a fingerprint refuses a changed selection as `selection-changed`; additions to version 2, which an older `zae` ignores. portal-api and katalog-manager keep the keys, each in a table of its own, katalog-manager's commands being those of K.C28 to K.C32 of [the catalog console](../catalog/console.md#changes); chino-api with the first command it declares (ADR-0027, point 3) | approved |
| R.C32 | An automation acts as itself, on an admin's approval | Server, Docs | built in part: the approval, the withdrawal and the pauses, the pass, which portal-api and katalog-manager take for their open commands alone, and holds that say who set them; not built: the batch that retires, `catalog retire due`, and the question it asks before each original | section Automations, Approving one and What an automation acts as: an admin approves what the question showed, kept by the hash of the meaning, which leaves out the paths the section lists and no other, and by what each command declared; a command declared otherwise since is not called, and the automation waits for approval; a withdrawal covers every version; an addon's new version waits, the platform's own goes on after an update; portal-api signs a pass of a type of its own for each call, good for that one request by its hash, after it has checked the switch, the approval of the version the run began with, the install, the pauses, each kept with who set it, the command's declaration and the number of the hold on the run; no pass pauses or resumes the free-space floor, and a pause or a resume with nothing to do is no failure; a pass for a test is refused for every command that changes something; `catalog hold` and `catalog unhold` open once a hold says who set it; a batch that retires holds 50 originals at most, keeps to one rate for all callers, and ends before its next original at a stop, a pause, a withdrawal or the switch; portal-api and katalog-manager take it, chino-api with the first command it declares, and an addon that wants its commands called; each refuses it for every command that doesn't say `automation` `true`, and its tests hold the list, and that a pass is refused for another request, `unhold` with the pass of `hold` among them. The extending documentation describes the pass for an addon's author. The choices not taken: an account for each automation at the identity provider, which an external provider's admin would have to make by hand; and that the platform's own wait after each update too (ADR-0027, points 4, 6 and 7; ADR-0031, point 2) | approved |
| R.C33 | The runner and its log | Server | nothing on the installation runs an automation; portal-api reads the bus for the events page alone, each pod for itself | section Automations, The runner and The run log: a part of portal-api that runs the version that is approved, with its runs, steps and waits in the portal's database, a run's state being its log; first the starts `hand` and `schedule` and the kinds `action`, `choose`, `wait` for a time, `tell` and `end`, with an exit for failure, `retry` and `limit`; one run for one start, a schedule's time as one row, with the next time of a schedule computed, which portal-api can only check today; `at-once` and the 10 places; the key made of the run, the step's path and the number, written with the plan's answer and the request before it is sent; the same key and no new plan where there was no answer, a new number and a new plan where the answer was a failure, nothing sent again after 6 days; a rising number for each hold on a run; a value that isn't there or is empty, an input the command doesn't declare and a value that may not go to a service refused before the call; a command's `timeout` for one call and `limit` for the whole step; answers kept whole while the run goes on; a run that goes on after a restart and after a pause; a restore told by the database's own numbers, with an operator and without, and every automation then paused until an admin resumes them; what `tell` says kept for the admins, with who has seen it, and its routes; tests hold each, one of them ending the process between every two writes; the log kept 90 days; the routes of The automations' interface for the runs; with the runner off the platform does what it does today, and a test holds that. The starts and kinds that need more come with R.C34, R.C35, R.C36, R.C42, R.C48, R.C49 and R.C50, and until then a definition that names one can't be published. The choice not taken is a service of its own, with a sign-in, a database and a part in the chart of its own (ADR-0027, point 10; ADR-0031, point 6) | built |
| R.C34 | A decision point is handed to an automation | Server | what follows a step is code; no service has a point that asks | section Automations, Handing a decision point over: the start `point` and the kind `answer`; a service says in its descriptor how its points are read, handed over and answered; portal-api reads them and has the service set who one is handed to; a question starts a run, which answers within the deadline, in places apart from the 10; a point has 10 open questions at most, and the runner takes no more; what is held there is freed at a withdrawal, a removal or the switch. Each service's points, their defaults and their deadlines are changes of that service's chapter, the catalog's S.C10 (ADR-0027, point 5) | approved |
| R.C35 | Script steps | Server | no script runs in the platform | section Automations, A script step: the kind `script` in Starlark, `plan` and `call` for the commands the step names alone, nothing else that reaches out, the limits, a process of its own with an empty environment, held from outside, and **try** against a past run's input; tests hold each limit and that the same input gives the same answer (ADR-0027, point 8) | built |
| R.C36 | Steps that ask a model | Server | nothing asks a model | section Automations, A step that asks a model: the question and the answer within their limits, the answer checked against its shape, the four kinds of data as the commands declare them, nothing sent that isn't declared and approved, no command that lets something go in a flow with such a step, data about a person only where an admin approved exactly that, a text answer in no action's input, the question and the answer kept in the run log and shown there alone; no answer without an adapter (ADR-0027, point 9) | approved |
| R.C37 | A model adapter is an addon | Server, Portal, Docs | an addon cannot say that it reaches a model | section Automations, Connecting a model adapter: `extends.adapters`, `connected` on an admin's word, `outside` said at its install and in the question, and counted so where its address can be set and may lie off the installation, disconnected where `outside`, `address` or `connects` changes, a pass with each question, the questions an hour, one default; the extending documentation describes it for an adapter's author; the platform ships and names none (ADR-0027, point 9) | approved |
| R.C38 | The automations' pages | Portal | the settings group has no tile and no page for automations | section Automations, from The automations page to The model adapters' page but for the editor, publishing, comparing and the run's drawing (R.C46, R.C52, R.C53): the tile and `/portal/automations`, an automation's page, a run's page with its steps, the questions for approving, withdrawing, copying, resuming a copy and connecting, the full name beside every title, what an automation told in the bell under **notices**, figures 1, 2, 4, 5, 13 to 20, and on the backups page what a restore paused, each with its approval, and **resume automations**, with the states and the words of the sections States and Words. A tab and a dialog come with the change that gives them something to show: the decision points with R.C34, the script's dialog with R.C35, the model adapters with R.C37 (ADR-0027, point 7) | built |
| R.C39 | The sixth alert: an automation stopped | Server, Portal | five kinds of alert, each from the resource's status; a table that takes no other kind | section Alerts, The sixth alert: `automation-stopped`, one for each automation, from the run log, on a run that failed or fell silent and on a pause by another automation, mailed and shown as the five are; an admin is told within 15 minutes where the mail server takes one of the three tries (ADR-0027, point 7, which amends ADR-0019) | built |
| R.C40 | Automations from the CLI | CLI, Server | built in part: portal-api declares `automations runs`, `run`, `start`, `stop`, `pause`, `resume` and `answer`, which `zae` runs, `start` and `resume` with the switch on alone; not built: the other commands of the table, `automations test` among them, and the count of paused automations in `zae backup restore --wait` | section Automations, Automations from a terminal: portal-api declares the commands of the table in its descriptor of version 2, export, import and publish among them; each that changes something shows its plan and asks; `zae backup restore --wait` says how many automations the restore paused (ADR-0025; ADR-0027, point 7; ADR-0031) | approved |
| R.C41 | The switch and the floor in the platform's resource | Operator | built in part: `spec.automations.enabled` and `.runsKeptDays` and `spec.timeZone`, in the resource and the chart's values, on for a new install; not built: `.floor` | section Automations, The switch, in the resource: `spec.automations.enabled`, `.runsKeptDays` and `.floor`, and `spec.timeZone`, with the same names, ranges and refusals in the chart's values; an updated platform has the runner off, a new install writes it on, and every automation waits for its approval either way (ADR-0027, points 10 and 11) | approved |
| R.C42 | The free-space floor | Server, Portal | the volumes are measured every hour and nothing acts on it; the alert A volume is almost full starts by its own setting alone | section Storage, The free-space floor, and figure 21, after the commands its flow calls, `portal storage` (R.C18) and those of R.C40: the start `measured`; `floor.state` with `not-measured`; the automation `zaentrum.free-space-floor` ships with the platform, ends as failed and answers nothing where the disk was not measured for more than 3 hours, pauses what fills the library below 10 % free, lifts above 15 % the pauses it set itself, and answers with the reason `below-floor` at the decision points an admin hands it; the alert also starts at the floor while the automation is on; the part **free-space floor** on the storage page sets both marks (ADR-0027, point 11) | approved |
| R.C43 | The documentation of automations | Docs | built in part: `docs/automations.md` says what an automation is, drawing one from nothing, the code, publishing, pausing and copying one, testing it, reading a run and running it again, an automation inside another and a start by a failure, and the backups page what a restore of the database's files needs first; not built: script and model steps, adapters, the floor and decision points | pages in `docs/`: what an automation is, drawing one from nothing, the code, publishing, pausing and copying one, testing it, reading a run and running it again, writing a script step, what a model step sends and where, connecting an adapter, the floor, handing a decision point over and back, and beside the backups what a restore of the database's files as they were needs first: automations switched off | approved |
| R.C44 | A viewer's bug report is a fact | Server | chino-api files a viewer's report itself, in one of two issue trackers compiled into it | waits for zaentrum/chino-api#34, whose own chapter says what a report holds and how admins see it: chino-api keeps the report and publishes it as a fact, of the kind `person`; where it is filed is an automation's or an addon's choice, and the two trackers go (ADR-0027, point 2) | proposed |
| R.C45 | The flow as code | Server, Portal | a flow has no form as text | section Automations, The flow as code: a reader and a writer in portal-api and one in the portal's code, the platform's own, which read, write and refuse the same texts, each refusal with its line and its code, and find the same problems in the same order, each field held to the table Every field and each value to Where a value comes from; zaentrum/schemas holds these texts, that table as data and the definition's JSON Schema, with a check that a change to the form only adds; every text that is written is YAML to a YAML reader, and a test in each language holds it; remarks and `layout` as the section has them; no other library reads the code (ADR-0031, point 4) | built |
| R.C46 | The editor | Portal | no page shows or changes a flow | section Automations, The editor and Publishing, figures 6 to 11: the drawing, the list and the code of one draft; the palette without the kinds that can't be published yet, the forms with every field of a kind, a schedule chosen by day, week or month, the exits as fields; **test**, as R.C51 has it; undo and redo; faults, problems and hints; the draft that saves itself and the refusal of a second admin's; the question of **publish**; all of it from the keyboard and read by a screen reader; on a phone the list, to read. The drawing's canvas is a generic part of the design system, with a graph library under an open-source licence inside and an entry of its own in the package; the steps' cards, the forms, the palette and the code view are the portal's, and load with this page alone. The frames come with R.C48 (ADR-0031, points 5, 8 and 9) | built |
| R.C47 | The palette is made from the declarations | Server, Docs | built in part: the palette answers the kinds of start and step that run, each open command with its inputs, the automations with a start `flow` and `facts[]` with their fields, a command added to a descriptor is a step, and the five fields of a command and `test` are described; not built: the points and the adapters | section Automations, The editor and Automations from a terminal: `GET /api/portal/automation-steps` answers every start, step and value the installation offers, from the commands that say `automation` `true` with their inputs, the points, the automations with a start `flow`, the connected adapters, and `facts[]`, new in the descriptor; nothing of it is a list kept by hand, and a test holds that a command added to a descriptor is a step without a change to portal-api; a command that goes is a problem in each draft and version that names it; the extending documentation describes the fields for an addon's author (ADR-0031, point 7) | approved |
| R.C48 | Frames and flows in flows | Server, Portal | the runner of R.C33 does one step after another | section Automations, The flow: the kinds `each` and `parallel` as frames, in the runner, in the editor and in the list, with `at-once`, `most`, `on-failure`, which stops where it says nothing, `gives`, `results` and the branches, an `end` inside that ends the item or the branch; the kind `flow` and the start `flow`, the inner run a run of its own with its own approval, named in the log of the outer one and stopped with it, five deep at most and never itself; tests that a frame ends when all in it has ended, that a stop, a pause and a restart inside one lose and repeat nothing (ADR-0031, points 3 and 6) | built |
| R.C49 | Facts and people's answers in a flow | Server, Portal | the runner of R.C33 starts by hand and by a schedule and waits for a time alone | after the pipeline's facts, S.C2 and S.C3: section Automations, What starts a run, The flow and The runner: the start `fact` and the wait for one, with a consumer group of the runner's own, a fact read twice starting one run and one that came just before the wait not missed; the kind `ask`, with the question in the admins' bell and **yes** and **no** on the run's page, on a phone too; tests hold each (ADR-0031, point 6) | built |
| R.C50 | A run that failed | Server, Portal | a failed run could only be started anew | section Automations, Running it again from a step, and the start `failed`: a new run that keeps the answers of the steps before, with the version it had, where that is still approved, or the one that runs now, for 7 days, a call without an answer made again with its key up to 6 days after it was sent, its pass naming the old run and beside it the new one; another automation started by a failure, and none by such a run's own; tests hold each (ADR-0031, point 6) | built |
| R.C51 | A flow is tested without changing anything | Server, Portal | portal-api and katalog-manager refused a pass that says `test` for whatever changes something; no route or page tested a flow | section Automations, Testing a flow: **test** in the editor, with a past run's input or a typed one, reads called, plans asked for, nothing changed, nobody told, no model asked and no other automation started; a pass that says `test`, signed for the draft's own text on an admin's word, for plans and reads alone, which each service refuses for whatever changes something by its own judgement, and its tests hold it (ADR-0031, point 6) | built |
| R.C52 | A run drawn on the flow | Portal, Server | the run on its flow with each step's state, the connections taken and the step that failed, on a phone the list with the same marks, without a frame's items | section Automations, A run's page, figure 12: the run on the flow of its version, each step's state, the connections it took, a frame's items, and the step that failed with what it was given and answered; read again every 5 seconds while it goes on; on a phone the list with the same marks (ADR-0031, points 6 and 9) | built |
| R.C53 | Versions compared, exported and brought back | Portal, Server | — | section Automations, Versions and comparing: two versions or the draft side by side as code without `layout`, the steps marked on the drawing, an older version taken as the draft, **export** and **import** (ADR-0031, points 1 and 4) | built |
| R.C54 | A script's plan from before its own change | Server | a script's call goes by a plan the script was given for the same inputs, also one from before a change it has made since: where that plan's `done` holds, nothing is sent and the call succeeds, though there may be something to do by now; where its `stop` holds, the call is refused for what may no longer stand | section Automations, A script step: once the script has sent a call of a command that changes something, a plan from before no longer counts for `done` or `stop`; a call that it would end is refused as one whose plan was not asked for, and nothing is sent | approved |

## States

### On the mail page

| State | What the page shows |
|---|---|
| Loading | nothing for 0.4 seconds, then grey blocks in the shape of the form |
| Mail is not set up | the information banner; the form empty, with port 587 and STARTTLS; **send test mail** off |
| Saved, not ready yet | the toast, and “Applying the settings…” under the form; **send test mail** off |
| Ready | “Mail is ready.” under the form |
| The Secret is missing | an error banner: the password has to be typed again |
| The encryption is “none” | a warning banner under the field |
| A test mail was sent | the toast with the address |
| A test mail failed, or the settings could not be saved | an error banner with the reason as a sentence |
| Nobody has an address | a warning banner in **alerts go to** |
| An external identity provider | “Password reset links” says the provider sends its own; **alerts go to** lists the further addresses alone, with a sentence that says why |
| The platform is not run by the operator | a warning banner; the form is read-only |
| Couldn't load | the design system's empty state of its error kind, with the reason and **try again** |

### On the people page and the sign-in page

| State | What it shows |
|---|---|
| Mail is ready and the person has an address | the switch **send the link by mail**, on |
| The link was sent | the link's dialog says to which address; the link is there as today |
| The mail failed | an error banner in the dialog with the reason; the link is there |
| Mail is not set up | no switch; a sentence under the link, with **set up mail** |
| The person has no address | no switch; a sentence under the link |
| The address belongs to another account, is no address, or is a placeholder | the field's error |
| Sign-in page, mail ready | “Forgot password?” |
| Sign-in page, no mail | the sentence under the form |
| Sign-in page, a new platform before the realm job's first run | the sentence under the form: the realm is made with the reset off |
| Sign-in page, the Secret is missing | as it was before: “Forgot password?” where a server is still in the realm's mail settings, the sentence under the form where none is |
| After “Forgot password?” | the identity provider's own pages, in its words |
| An account without an address asks for a reset | the identity provider's page answers as for any account, and no mail is sent; the people page shows who has no address |

### In the bell and on the alerts page

| State | What is shown |
|---|---|
| Bell, no alert | the notices as today |
| Bell, alerts | **alerts** above **notices**; active ones first |
| Alerts page, loading | grey blocks in the shape of the two tables |
| Bell, the alerts couldn't be read | “couldn't load the alerts”; the notices as today |
| Nothing is wrong: no alert is active, everything watched could be read, and the last read was answered | the design system's empty state of its nothing-yet kind in the place of the second table |
| No alert is active, and something watched could not be read or the last read failed | the same place, with “No alert is active.” alone |
| An alert cannot be watched | its row in **what is watched** says why, in the column **now** |
| The platform's status can't be read | “couldn't load” in the column **now** of each row; no fields and no **save**; the kept alerts as they are |
| Thresholds typed and not saved | they stay in their fields when the page reads again and when another page of the portal was opened meanwhile; the browser asks before the page is reloaded or closed |
| The thresholds were saved | the toast |
| A threshold outside its range | the field's error |
| The platform is not run by the operator | a warning banner; in both tables the sixth alert alone |
| Couldn't load, the first read | the empty state of its error kind, with the reason and **try again** |
| Couldn't load, a later read | a warning banner with the reason, until a read is answered; under it what was read last |

### On the backups page

| State | What the page shows |
|---|---|
| Loading | grey blocks in the shape of the summary and the table |
| No backup yet | the empty state of its nothing-yet kind, with when the first one runs, left out where **next backup** says it, and the sentence for somebody who is moving |
| A backup runs | **last backup** says so; **back up now** is off |
| The last backup failed | the error banner with the run's reason and the date of the newest good one |
| No good backup for too long | the error banner with the date of the newest |
| Backups and databases on one disk | the warning banner, with **how** leading to the documentation |
| Backups are off | the information banner with **turn on**; the table stays |
| The databases are not on a volume of their own | the information banner that says when backups start |
| External databases | the empty state alone |
| **look again** was pressed | the button turns to a loader until the claim has been read, 2 minutes at most |
| The restore's dialog | as the section Restoring has it, by the set: this platform's, another's, of an unknown version, of a newer one |
| The name typed is not the platform's | **restore** stays off |
| Restoring | the whole page: the title, the two sentences, a loader; while the restore only waits, the second sentence alone |
| The restore has ended and the sign-in is gone | the sentence and **sign in** |
| The restore was refused, or failed | **the last restore** says so with the operator's reason |
| The restore's pause stands on an automation | under **the last restore**, **automations paused** with their number, and **resume automations** |
| The platform is not run by the operator | a warning banner; nothing else |
| Couldn't load | the empty state of its error kind, with the reason and **try again** |

### On the first-run page

| State | What the page shows |
|---|---|
| The restore's form | **setup code**, **claim** and **look for backups**; **back** |
| Looking | the button turns to a loader, 2 minutes at most |
| A wrong code, or too many | the first-run page's own words, and its count of tries |
| No claim of that name | an error banner under the field |
| No set on the claim | the empty state of its nothing-yet kind, with what to do |
| Sets were found | the table of the backups page, with **restore** in each row |
| Restoring | as on the backups page |
| The restore has ended | the sign-in page, and above its form the sentence that says whose accounts these are now |
| The restore was refused, or failed | an error banner with the operator's reason; the form stays, with its sets |

### On the storage page

| State | What the page shows |
|---|---|
| Loading | grey blocks in the shape of the four tables |
| Not measured yet | each volume with the size its claim asks for and “not measured”; **measure now** |
| Measuring | **measure now** turns to a loader, 2 minutes at most |
| The measuring failed | an error banner with the reason; the figures before it stay, with their time |
| The catalog did not answer | the volumes and the databases; an error banner in the place of the library and the largest titles |
| No title yet | **the library** with zeros; the empty state in the place of the largest titles |
| The platform is not run by the operator | a warning banner; the library and the largest titles alone |
| Couldn't load | the empty state of its error kind, with the reason and **try again** |
| The floor, its automation not on | **state** `off`, the two marks, and **open**, which leads to the automation's page |
| The floor, nothing paused | **state** `above`; **paused** `0` |
| The floor, below the first mark | **state** `below`; **paused** with the number and each automation |
| The floor, the disk not measured | **free** “not measured” |
| A mark outside its range, or the second not above the first | the field's error |

### On the automations' pages

What is the same on every page and tab: loading is nothing for 0.4 seconds,
then grey blocks in the shape of the page; couldn't load is the design system's
empty state of its error kind, with **try again** and the server's words under
**details**; a refusal of an action is an error banner above what it was asked
for, with the same **details**, in view and with the focus. While something is
being sent, the dialog it is sent from can't be closed; a call without an answer
ends after 30 seconds as one that failed.

| State | What is shown |
|---|---|
| Automations, none | the empty state of its nothing-yet kind: no automations, with **new** |
| The runner is off | an information banner, `automations off`, with **switch on**; the table stays, the states as they are. On an automation's page the banner alone |
| The switch, pressed | it stands where it was put, and the page reads again every 5 seconds while it is seen, until the runner agrees. portal-api is started again by it, so that it doesn't answer is no error for 2 minutes. A press while the one before is still being sent does nothing |
| The switch, after 2 minutes | an error banner: `automations: failed`, or couldn't load the automations where portal-api doesn't answer. With the next answer the switch shows what that says, and nothing is read by itself any more. The banner goes where that answer agrees after all, else with the next press or when the page is left |
| The switch, refused | it goes back; the error banner stands on the page if it is open by then, else once on the next one opened |
| The switch, on a platform the operator doesn't run | it is shown, and takes no press |
| The code of the automations' pages can't be loaded | the portal is loaded anew, once a minute at most; then couldn't load the automations, with **try again**, in the page's place, and on the backups page in the place of what a restore paused. The bell says that it couldn't load them, and shows its other entries |
| A draft that was never published | **state** `draft`; it opens in the editor |
| One waits for approval | its row first; the tab's number; **approve** on its page |
| A newer version waits | its row first; the tab's number; **state** as it is, `new` with the version; **approve** on its page |
| One is left out | a row with the state `left out` and the reason under **details**; it opens nothing |
| Paused | the state with each who paused it; **resume**, and **pause** where no admin did |
| A copy, resumed the first time | the question with **original**, **copy** and the tick **pause original**, set; none where an admin paused the original already |
| Automation's page, no runs | **runs** with the empty state in its small size: no runs yet |
| Automation's page, the runs couldn't be read | **runs** with the empty state of its error kind in its small size: couldn't load the runs, with **try again**; the rest of the page stays |
| **run now**, a start by hand is gone meanwhile | the refusal `start by hand: none`, in the dialog where one is open |
| An automation whose addon is gone | its page and its runs, until their time is over; state `removed`; no action |
| Approving or publishing, it changed meanwhile | the banner `question: outdated`, and under it the question again, with what it asks for now; **approve** off while it is read, and the tick for a person's data empty |
| A command is declared otherwise than it was approved | **state** `waits for approval`; the command under **changed**, with `old` and `new` |
| Approving, a person's data | the tick, empty; **approve** off until it is set |
| A run that goes on | read again every 5 seconds while the page is seen; **stop** |
| A run that waits | **waits for** and **until** |
| A run without a step yet | **waits for** “a place”; no steps yet |
| A run that failed | **state** `failed`, **reason**; the step that failed opened |
| A run that was stopped | **state** `stopped`, **reason** |
| A run past its keeping | the empty state of its search kind: no such run |
| A model step without an adapter, or whose question the approval doesn't cover | the step's answer `no answer`, its reason `no adapter` or `not approved` |
| **try**, the same answer | `same` |
| **try**, another answer | `different`, both answers |
| **try**, an action the past run didn't call | `no answer`, with the command's name |
| **try**, a step the run never reached | `not reached` |
| **try**, refused | `try: failed`, the code under **details** |
| **try**, the draft's code changed under a text not taken | the banner `draft: changed`, with **take theirs** and **keep mine** |
| The editor, loading | grey blocks in the shape of the palette and the drawing |
| The editor, couldn't load | the empty state of its error kind, couldn't load the automation, with **try again** |
| The editor, a new flow | the kinds of start, on the drawing; no problem named; **test** and **publish** off |
| The editor, a step without a place | placed by the editor, right of the step that leads to it |
| The editor, a change not saved yet | `not saved`; 10 seconds after the last answer an error banner, `draft: not saved`, with **try again**; what was changed stays |
| The editor, problems | `problems` with the number; a mark on each step, in the list and at each line; **publish** off, **test** on |
| The editor, a hint | a mark in the colour of a hint; **publish** on |
| The editor, an input the command no longer declares | the problem `input: unknown` at its line, its value kept |
| The editor, a command with pages that hasn't run | **page** `—` |
| The editor, a fault in the code | `fault`, the line with what is wrong; the drawing and the list grey, taking no change; **test** and **publish** off |
| The editor, another admin saved | the banner **changed by**, with **compare**, **take theirs** and **keep mine** |
| The editor, the draft dropped or published meanwhile | the banner **draft: changed**, with the same three |
| The editor, a command that is gone | the step with the problem `not offered`, its settings kept |
| The editor, a kind the platform doesn't run yet | not on the palette; in the code the problem `not available yet` |
| The editor, portal-api without tests | no **test** |
| The editor, the palette couldn't be read whole | the services that answered; the others by name with `no answer` and **try again** |
| The editor, below 768 pixels | the list of the draft as it stands, to read, with its state and its banners |
| Nothing differs from the version that runs | **publish** off |
| A test | the drawing of a run, marked `test`; a call that wasn't made, and an automation that wasn't started, `not called`, with what it would have been given |
| A test that is over | how many paths ended, `not called`; **past run** where its input came from one; **version** `draft` for the draft |
| A test's step whose answer was taken | **from** `past run` or `typed`; `past answer: cut` where only the beginning is kept |
| **test**, one of the admin's own goes on | `test: running`, with **open** and **stop** |
| **test**, three go on | `tests: 3 running` |
| **test**, a body past 1 MiB | `input: too large` |
| **test**, a typed input that doesn't meet the start's `where` | `where: not met` |
| A run on the drawing, going on | the step it is at marked `running` or `waiting`; read again every 5 seconds |
| A run that asks | what the step shows, **yes** and **no**; after an answer who gave it and when |
| A run that asks, another answered first | the answer given, by whom and when |
| An answer past 64 KiB | its first 64 KiB, `cut` with its size |
| An opened step, its texts couldn't be read whole | an error banner with **try again**; the beginnings as they are |
| A run again from a step | the steps before `kept`; **run** with the old run, which it leads to, and the **step** it goes on from |
| A run again, its answers kept no longer | **run again** off, **log** cleared |
| A run that was run again | **run again** off, **run** with the newer one, which it leads to, and its state |
| A run again, its automation removed, paused or not approved | **run again** off, **state** |
| A run again, a call whose end nobody knows | **result** `unknown` beside the command, and a tick **call again** |
| A run again, an inner run's log cleared | **log** cleared, **result** `unknown` |
| A run again, what holds changed before the press | the banner **run again: changed**, over what holds now; the tick empty |
| A step that ran an automation | **run** with the inner run, its state and what it waits for |
| The bell, what an automation told | under **notices**, among the admin's own by time: the step's title, the automation with its full name, the names and values, `cut` with its size before a value that was cut; it leads to the run |
| The bell, more than 20 in an hour of one automation | one entry with their number |
| The bell, open questions | first under **notices**, the oldest first, each with its item and branch, leading to its run; they count in the bell's number until they are answered; no **yes** or **no** there; past 100, **further questions** with the number of the others |
| The bell, what automations told couldn't be read | what was read last, without a word of it; read again with the others |
| After a restore | on the backups page **automations paused** with their number, and **resume automations**. Its question lists each with **approved by**, **approved on** and who else paused it, and with its state where that isn't `paused`: a draft, or one that waits for approval, doesn't go on by it |
| After a restore, resumed | in the number's place each of them: `on`, or `paused` with who paused it, then the others with their state |
| After a restore, none left to resume | the question closes, and **automations paused** `0` stands until the page is left: another admin was faster, or an answer was lost and its work done |
| **compare**, nothing differs | `same` |
| Decision points, none | the empty state of its nothing-yet kind: no decision points |
| Decision points, a service that didn't answer | an error banner with the service's name and **try again**; the others' rows |
| The automation a point is handed to is paused, not approved or gone | **handed to** its title, with its state under it |
| Model adapters, none | the empty state of its nothing-yet kind: no model adapters |
| An adapter whose `outside`, `address` or `connects` changed | **state** `waits for approval`; **connect** |
| An adapter unreachable | **state** `unreachable`; the check's words under **details** |

### In the CLI

| State | What `zae` does |
|---|---|
| Done | prints the result; exit code 0 |
| The platform refused, or a backup or a restore failed | prints the reason; exit code 1 |
| A wrong flag, or no name | prints the usage; exit code 2 |
| An older platform has no such route | “This platform does not offer this command yet. Update it.”; exit code 3 |
| The result could not be read, as after a restore that took the sign-in with it | prints what to do; exit code 4 |
| Not an admin | exit code 5 |
| `--wait` and the time is up | prints where it stood; exit code 4 |
| `--wait`, while the request isn't answered yet, an earlier run failed | waits on; the earlier failure ends nothing |
| `--wait`, the request answered, and the run failed | prints what it read, with the reason; exit code 1 |
| `zae machine backup`, the folder cannot be written | the sentence; nothing is made; exit code 1 |
| `zae machine backup`, nothing new | says so; exit code 0 |
| `zae machine restore`, no set in the folder | the sentence; nothing is changed; exit code 1 |
| `zae machine restore`, the platform did not come back in 30 minutes | says so, and names `zae machine status`; exit code 1 |
| `zae backup restore --setup-code`, a wrong code, or too many | the first-run page's words and its count of tries; nothing is changed; exit code 1 |
| `zae backup restore --setup-code`, the first-run page is not open | the first-run page is closed, as the platform has an admin: sign in and restore as an admin; exit code 3 |
| A declared command that asks, with no terminal and no `--yes` | the line that asks for `--yes`; nothing is sent; exit code 2 |
| A declared command's question, answered no | “nothing changed”; nothing is sent; exit code 1, as for `zae platform` and `zae addon` |
| The instance declares a command in a newer version of the descriptor | the line for a newer schema; exit code 6 |
| A service marked `addon` names a `base` | the line for it; nothing is sent; exit code 1 |
| A declared `file` or `secret` input has a `default` | the line for it; no file is read and nothing is sent; exit code 1 |
| A declared path breaks the rule of a path | the line for it; nothing is sent; exit code 1 |
| Two services of the document reached under one proxy key | the line for it; nothing is sent; exit code 1 |
| Two services of one name in the document | not offered, with the line for it; nothing is sent; exit code 3 |
| A value for a path's placeholder is empty, `.` or `..` | the usage line for it; nothing is sent; exit code 2 |
| A declared command sends a file | the line that names the file and its size, before anything is sent |
| A declared command's file is there already, without `--force` | the line that names `--force`; nothing is written; exit code 2 |
| A declared command's file names itself in a way `zae` doesn't take, or not at all, and `--output` names no file | the line for it; nothing is written; exit code 2 |
| A declared command's file breaks off | the line that says how much had come; the `.part` file is deleted; exit code 1 |
| A declared command's call, or a read, a stream, a file or a check of its, answered with a redirect | the line for it; the redirect is not followed and nothing further is sent; exit code 1 |
| `--follow`, and the stream breaks | opens it again within 30 seconds, reads once, and goes on |
| `--follow`, a row changed in place | printed again, as a row of its own, where its key holds what changed |
| `zae doctor` without `--sign-in` | says how many checks the services declare, and runs none |
| A declared check whose role the person lacks | the check is skipped, and says so |
| A declared check answered 401 or 403 for a person who has its role | it fails: a platform service's fails the run, an addon's is a warning |
| `--all` on a declared command whose call is no read | the usage line for it; nothing is sent; exit code 2 |
| `--all`, and the list goes on past 1,000 pages or 100,000 rows | what was read of it, then the line for it on stderr; exit code 1 |
| A declared command's answer, or an event of its stream, past what `zae` reads | the line for it; nothing of it is printed; exit code 1 |
| `--follow`, and the stream ends at once five times in a row | the line for it; it is not opened again; exit code 1 |
| A command of a platform service the document names as not answered | the line for it; nothing is sent; exit code 4 |
| `zae doctor --sign-in`, a platform service named as not answered | its line; the run fails |
| `zae doctor` without `--sign-in`, a platform service named as not answered | its line, as a warning; the run doesn't fail for it |

## Words

Labels are in lowercase; sentences end with a full stop. A value in braces
is filled in. Dates are written as “15 November 2026, 00:00”.

### The tiles

| Tile | Description |
|---|---|
| mail | “Mail server, and what is sent” |
| alerts | “What is watched, and what is wrong” |
| backups | “Backups of the databases, and restoring” |
| storage | “Volumes, and what takes the room” |
| automations | “Flows, runs, decision points” |

### Words of the mail page

| Where | Text |
|---|---|
| The page | mail · server · sender · what is sent · alerts go to |
| Fields | server · port · encryption · user · password · address · name · further addresses |
| Encryption | “STARTTLS” · “TLS from the start” · “none” |
| Under encryption, with STARTTLS and the bundled identity provider | “A password reset mail goes out unencrypted if the mail server offers no encryption. Choose TLS from the start where the server has it.” |
| Under the fields | server: “The name of your mail provider's SMTP server.” · user: “Leave it empty if the server asks for none.” · password: “It is kept as a secret of the platform and never shown again.” · a password is kept: “A password is kept. Type a new one to replace it.” · a password is kept and the server, the port or the user differs from the saved one, or the encryption is weaker: “needed for a new server” · further addresses: “Up to 10. They get every alert mail.” |
| Buttons | save · send test mail · remove mail settings · send · cancel · remove |
| Beside the buttons, while something is not saved | “unsaved changes” |
| The password's field where nothing can be typed and one is kept | “kept” |
| While the page loads, for a screen reader | “loading mail” |
| Not set up | “Mail is not set up. Invite links are handed over by hand, a forgotten password needs an admin, and alerts show in the bell only.” · with an external identity provider: “Mail is not set up. Alerts show in the bell only.” |
| No encryption | “Without encryption the password and every mail cross the network readable.” |
| After **save** | “Saved.” · “Applying the settings…” · “Mail is ready.” |
| The Secret is missing | “The mail server's password is missing. Type it again.” |
| What is sent | “Invite links” “When an admin adds a person or makes them a new link, to the person's address.” · “Password reset links” “When somebody asks on the sign-in page, to their address.” · with an external identity provider: “Your identity provider sends its own.” · “Alerts” “When one starts and when it ends, to the addresses below.” · mail alerts |
| Alerts go to | who · address · “no address” · change your address · “No admin has an address, so alerts are not mailed. Add yours on your account page, or others' on the people page.” · with an external identity provider: “The platform cannot see who the admins are with your identity provider. Alert mail goes to the further addresses.” |
| The test mail's dialog | send test mail · to · “A test mail was sent to {address}.” |
| **send test mail** refused | not an address: “This is not an e-mail address.” · accented or non-Latin letters: “Addresses with accented or non-Latin letters are not supported.” · the placeholder address: “This address is a placeholder: nothing is sent to it. Type another.” · mail not set up: “Mail is not set up.” · mail set up and not ready yet: the last two reasons of Why a mail failed |
| Removing | remove mail settings? · “The platform stops sending mail: no invite, no password reset link and no alert leaves it. The settings and the password are deleted.” |
| Why a mail failed | “Can't reach the mail server. Check its name and its port.” · “The mail server doesn't offer this encryption. Choose another.” · “The mail server's certificate could not be checked.” · “The mail server refused the user or the password.” · “The mail server refused the sender's address.” · “The mail server refused the address {address}.”, and once the address is no longer kept “The mail server refused an address.” · “The mail server didn't answer in time.” · “The mail server answered: {its words}” · “The mail settings are still being applied.” · “The mail server's password is missing.” |
| **save** refused | no server: “Type the name of the mail server.” · not a server's name: “The server is not a host name or an IP address.” · the port: “The port is a number from 1 to 65535.” · the encryption, from a client of the API: “Encryption is starttls, tls or none.” · no sender: “Type the sender's address.” · not an address: “The sender's address is not an e-mail address.” · the name: “The sender's name has at most 60 characters.” · the further addresses: “One of the further addresses is not an e-mail address.” · “There are more than 10 further addresses. Keep up to 10.” · a user, and no password typed or kept, under the password: “Type the password of this user.” · a password kept for another server, and none typed, under the password: “needed for a new server”; from a client of the API: “password: needed for a new server” · an address with accented or non-Latin letters, the sender's or a further one: “Addresses with accented or non-Latin letters are not supported.” · a placeholder address, the sender's or a further one: “This address is a placeholder: nothing is sent to it. Type another.” · a control character, from a client of the API: “The mail settings hold a character that cannot be used.” · a value of the wrong kind in a field that has no sentence of its own, from a client of the API: “{field} has a value of the wrong kind.” |
| The cluster refused | reading the settings: “The portal is not allowed to read the platform's settings. Update the operator, which gives the portal that right.” · changing them: “The portal is not allowed to change the mail settings. Update the operator, which gives the portal that right.” · the settings refused as invalid: “The cluster refused the mail settings.” · the cluster does not know mail settings: “The cluster does not know mail settings. Update the operator, which brings them.” · any other failure: “The cluster did not answer as expected.” · each with the cluster's own words under **details** · the settings changed under every try of a save, or so that a password typed would go elsewhere, with nothing under **details**: “The platform's settings changed meanwhile. Try again.” |
| Not run by the operator | “This platform is not run by the operator. Mail is set in its chart's values.” |
| Couldn't load | couldn't load mail · try again |

A refusal of **save** is shown under its field where the page finds it, and in
the error banner where portal-api answers it. The refusals of **send test
mail** and the cluster's are shown in the error banner; a refusal to read is
also the reason of couldn't load mail. portal-api answers a sentence and the
cluster's own words apart, so that the page shows the sentence as the banner's
message and the rest under **details**, as part 4 of
[ADR-0023](../../docs/adr/0023-languages-and-accessibility.md) has it for
everything a server passes on. Where the platform is not run by the
operator, portal-api answers **save** and **remove** with the sentence of Not
run by the operator.

The last two reasons of Why a mail failed say why nothing was sent while mail
is set up and not ready yet: the settings are still being applied, or the
password is missing: the condition `Mail` says `SecretMissing`, or portal-api
runs with a user and without its password. A test mail is refused with them, and
the link's dialog gives them as its {why}. Where the platform's settings
could not be read, the dialog's {why} is the sentence of The cluster refused.

{its words} are the mail server's reply on one line, at most 300 characters,
with the password replaced by “[password]”, as it is and in base64. Where
signing in failed, or the password has fewer than 8 characters, none of the
server's words are shown or logged: {its words} is the reply code alone.

### Words of the people page and the sign-in page

| Where | Text |
|---|---|
| The field | email · “For their invite, and for a forgotten password. Optional.” |
| The field's errors | “Another account already has this address.” · “This is not an e-mail address.” · a placeholder address: “This address is a placeholder: nothing is sent to it. Type another.” · accented or non-Latin letters: “Addresses with accented or non-Latin letters are not supported.” |
| The switch | send the link by mail |
| The link's dialog, sent | “The link was sent to {address}. It is also here, and shown only now.” |
| The link's dialog, failed | “The mail to {address} could not be sent. {why} Hand the link over yourself.” |
| The link's dialog, no mail | “Mail is not set up, so the link is not sent. Hand it over yourself.” · set up mail |
| The link's dialog, no address | “{name} has no address, so the link is not sent. Hand it over yourself.” |
| The sign-in page | “Forgot password?” · “Forgot your password? Ask an admin for a new invite link.” |

### The mails

| Mail | Subject | Text |
|---|---|---|
| An invite | “Your account on {host}” | “Hello {name},” · “{admin} made an account for you on {host}. Your username is {username}.” · “Open this link to choose your password:” · “{link}” · “The link works once, until {date}. After that, ask {admin} for a new one.” · “If you did not expect this mail, ignore it.” |
| A new invite link | “A new link for your account on {host}” | “Hello {name},” · “{admin} made a new link for your account {username} on {host}.” · “Open it to choose a new password:” · “{link}” · “The link works once, until {date}. Your password stays as it is until you use the link.” · “If you did not expect this mail, ignore it.” |
| A password reset | “Reset your password” | “Somebody asked to reset the password of your account.” · “If it was you, open this link and choose a new password:” · “{link}” · “The link works for {time}.” · “If it was not you, ignore this mail. Your password stays as it is.” |
| An alert starts | the alert's title | the alert's text · “See it: {link}” · “You get this mail because you are an admin of {host}, or your address is in its alert settings.” |
| An alert ends | “Ended: {the alert's title}” | the sentence of its end · “It started on {date} and ended on {date}.” · “You get this mail because you are an admin of {host}, or your address is in its alert settings.” |
| A test mail | “Test mail from {host}” | “This mail was sent from the mail page of {host}, to check that mail works. Nothing else needs doing.” |

Times in a mail are in UTC and say so: “15 November 2026, 14:02 UTC”.
{time} in the password reset is the realm's time for such a link, as the
identity provider words it: “5 minutes” today.

### Words of the resource and the realm job

These are read with `kubectl`: in the resource, in its status and in the realm
job's log. They are written as the operator's other conditions are: lowercase,
without a full stop, the parts of one message joined by “; ”. A value in braces
comes from the resource; a password is never in them.

| Where | Text |
|---|---|
| The resource refused | `host` without `from`: “from is required when host is set” · `user` without `secretName`: “secretName is required when user is set” · a control character in a mail field: “{field} must not hold a control character” · a `secretName` that no Secret can have: “secretName must be a name a Secret can have: lowercase letters, digits, hyphens and dots” |
| The operator's own check of `spec.databases` | a database's name: “{key} must be a name a database can have: at most 63 ASCII letters, digits, underscores, hyphens and dots, starting with a letter, a digit or an underscore” · with external databases, the host: “host must be a host name or an IP address in ASCII, an IPv6 address in square brackets; several are separated by commas” · with external databases, the sslmode: “sslmode must be disable, allow, prefer, require, verify-ca or verify-full” · no refusal repeats the value it refuses · at a write the cluster refuses the same values by the schema, in the cluster's own words |
| The condition `Ready`, `ResourceRefused`: what the operator's own check finds in a stored resource | the refusals of the row above that apply, joined by “; ”, then “; nothing new is applied until the resource is corrected” · a restore asked for meanwhile: “refused: the resource is refused, so nothing is restored; correct it and ask again; nothing was changed” · a restore that was in flight, in the condition `Restore`: “the restore of {name} waits: the resource is refused, and it goes on once the resource is corrected” |
| The condition `Mail`, `NotSetUp` | no server: “mail is not set up: spec.mail names no server, so the platform sends no mail” · a server and no sender, where the resource's rule did not run: “mail is not set up: spec.mail names the server {host} and no sender (from), so the platform sends no mail” |
| The condition `Mail`, `SecretMissing` | the Secret is not there: “there is no Secret {secretName}: create it with the mail server's password under the key password” · it has no key `password`: “Secret {secretName} has no key password: put the mail server's password under it” · a user and no Secret, where the resource's rule did not run: “spec.mail names no Secret for the password of {user}: name it in secretName” |
| The condition `Mail`, `Configured` | “the platform sends its mail through {host} ({encryption}), signing in as {user} with the password in Secret {secretName}” · no user: “the platform sends its mail through {host} ({encryption}), without signing in” |
| The realm job's summary: mail | written: “the realm sends mail through {host}:{port} now” · as it was: “the realm sends mail through {host}:{port}” · cleared: “the realm sends no mail now” · the Secret missing: “the realm's mail settings stay as they were until Secret {secretName} holds the password” · a user and no Secret: “the realm's mail settings stay as they were until spec.mail names a Secret for the password of {user}” |
| The realm job's summary: the password reset | switched on: “the sign-in page offers a password reset now” · switched off: “the sign-in page offers no password reset now: the realm sends no mail” · a realm without an email theme given the chart's: “the realm's email theme is {theme} now” |
| A failed run of the realm job | “cannot read the mail settings of realm {realm}: {kcadm's last line}” · “cannot clear the mail settings of realm {realm}: {kcadm's last line}” · “cannot set the mail settings of realm {realm}: {kcadm's last line}” · “cannot read realm {realm}: {kcadm's last line}” · “cannot set the email theme of realm {realm}: {kcadm's last line}” · “cannot switch the password reset of realm {realm}: {kcadm's last line}” · from the chart's values alone: “mail.encryption is {value}: use starttls, tls or none” |
| The condition `StorageMeasured` | `Measured`: “{claim} {free} free of {size}” for each disk, claims on one disk as “{claim} and {claim} on one disk: {free} free of {size}”, then “the databases take {size}”, then “{n} sets on {claim}”, “1 set on {claim}” or “{n} sets on {claim}, the newest {m} listed”, joined by “; ”, and where the database server may not read its own volume “the databases' volume is not measured: {psql's ERROR line}” · `Failed`: “{job} failed: {reason}; the figures of {time} stay” · where the status holds no figure of that job's at all: “{job} failed: {reason}; nothing is measured yet” · where the run measured a part and nothing is kept from before for the rest: “{job} failed: {reason}” · a run removed at its deadline: “{job} failed: {job} had not ended at its deadline and was removed; …” · `NotMeasured`, where no job has ended yet: “{claim} was not measured: a backup holds it; nothing is measured yet” · where a request was answered while a backup held the backups' claim, added at the end and kept whole, until a run of that claim has ended since, also across a restart of the operator: “{claim} was not measured: a backup holds it; the figures of {time} stay”, or “…; nothing is measured yet” where it has no figure · the ending is kept whole however long the reason is |
| The {reason} of a measuring that failed | “{dir} is not a directory this measuring can read” · “cannot read the filesystem at {dir}” · “the Postgres at {host} does not answer” · “Secret zaentrum-db holds no user and password” · “the Postgres has no database {db}” · “the measuring stopped at line {n} of measure-volume.sh; the Job log says why” · where the job left none: “there is no claim {claim}” · “{job} has not started: {why}” · “{job} is gone before it was read” · “{job} left no report the operator can read” |
| The backup job's log | “postgres-backup: the ConfigMap zaentrum-backup holds no record of the platform: the set is made without backup.json” |
| The measuring job's log | “measure: {dir}: {size} bytes, {free} free, filesystem {id}” · “measure: the databases take {bytes} bytes” · “measure: {n} sets, the newest {m} reported” · “measure: {name}: its backup.json cannot be read, so it is listed without a version” · “measure: {name}: its backup.json names a version of more than 128 characters, so it is listed without a version” |

{encryption} is `starttls`, `tls` or `none` as the resource has it, and
`starttls` where it has none. The realm job's summary is the message of the
condition `RealmConfigured`, joined with the run's other parts, and a line of
the job's log; a run that finds mail not set up and no mail settings in the
realm says nothing of mail. A failed run's text is the {reason} of “{job}
failed: {reason}; it runs again after {time}”, as for every failure of the
job. Should kcadm's last line hold the password, the password is taken out
before the line is printed.

### The alerts

A title has at most 80 characters and a text at most 280.

| Alert | Title | Text | When it ends |
|---|---|---|---|
| A part is not ready | “A part is not ready: {part}” | “{part} has not been ready for more than {minutes} minutes. Open operator to see why.” | “{part} is ready again.” · “{part} was stopped, so it is not watched now.” · “{part} is no longer a part of the platform.” |
| A volume is almost full | “A volume is almost full: {volumes}” | “The {volumes} volume is {percent} % full: {free} of {size} are free. Open storage to see what takes the room.” · on one disk: “The disk of {volumes} is {percent} % full: {free} of {size} are free. Open storage to see what takes the room.” · where the figures are older than two hours, “, as measured on {date}” follows “full” | “The {volumes} volume is at {percent} %.” · “The disk of {volumes} is at {percent} %.” · “The {volumes} volume is not measured any more.” · “The disk of {volumes} is not measured any more.” |
| The certificate ends soon | “The certificate ends in {days} days” · “The certificate has ended” | “The platform's certificate ends on {date}. After that browsers warn and the apps stop connecting. Renew it.” · “The platform's certificate ended on {date}. Browsers warn and the apps do not connect. Renew it.” | “The certificate now ends on {date}.” · “The platform serves no certificate of its own now.” · “The platform's certificate cannot be read now, so it is not watched.” · “The operator no longer says when the certificate ends, so it is not watched. Update the operator.” |
| No good backup | “The last backup failed” · “No backup for {days} days” | “The backup of {date} failed. The newest good one is from {date}. Open backups to see why.” · with none: “The backup of {date} failed. There is no good backup yet. Open backups to see why.” · “The newest backup is from {date}. Open backups to see why none was made since.” · none was ever made: “No backup has been made since the platform was installed on {date}. Open backups to see why.” | “A backup was made on {date}.” · no start holds any more and none was made: “The backups are within the setting again.” · “Backups are off, so they are not watched now.” · “The databases run outside the platform now, so their backups are not watched here.” |
| An update failed | “The update to {version} did not finish” · where the version is the one last checked: “The rollout of {version} did not finish” · “The check after the update to {version} failed” · on one machine: “The update to {version} was undone” · “The update to {version} did not start” | “These parts could not start: {parts}. What ran before keeps running where it can. Open operator to see why.” · one part: “This part could not start: {part}. What ran before keeps running where it can. Open operator to see why.” · more parts than fit: “These parts could not start: {parts} and {n} more. What ran before keeps running where it can. Open operator to see why.” · no part named: “The rollout did not finish. What ran before keeps running where it can. Open operator to see why.” · “{failed} of {total} checks failed: {checks}. Open operator to see the checks.” · a check without a result: “The check could not reach a result. Open operator to see why.” · “The update to {version} did not pass its check, so the machine went back to {version}. Open operator to see the checks.” · “{the updater's reason} Open operator to see more.” | “The update to {version} has finished.” · “The rollout of {version} has finished.” · “The check has passed.” · “The update to {version} is done.” |

The sixth alert:

| Alert | Title | Text | When it ends |
|---|---|---|---|
| An automation stopped | “An automation stopped: {automation}” | “A run of {automation} that started on {date} failed: {reason}. Open automations to see why.” · more than one run failed since: “{n} runs of {automation} failed since {date}, the last one: {reason}. Open automations to see why.” · after a pause: “{other} paused {automation} on {date}. Open automations to see it.” | “{automation} ran to its end.” · “{automation} goes on.” · “{automation} was paused by an admin, so it is not watched now.” · “The approval of {automation} was withdrawn, so it is not watched now.” · “{automation} was removed.” · “Automations are off, so {automation} is not watched now.” |

{automation} is its title, {other} the title of the one that paused it, and
{reason} one of the reasons of a run in
[Words of the automations' pages](#words-of-the-automations-pages), never a
script's, a service's or a model's words. On the alerts page **when** is “run:
failed · pause: by an automation”, and **now** “{n} are on” or “not
watched: automations are off”.

The volumes' names in an alert are “library”, “databases”, “backups” and
“event broker”, joined with commas and “and”. {minutes} is the setting as it
was when the alert started, and
{parts} are named as the status names them. A count of one is written in the
singular: “1 day”, “1 minute”, “1 part is not ready”, “1 address”. A value
that would take a title past 80 characters or a text past 280 is cut, and ends
with “…”. A control character in a value, a line break among them, is written
as a space, in a title, a text and a log line alike.

| Where | Text |
|---|---|
| The bell | alerts · notices · open · “Ended: {title}” · “Mark All Read”, as today, now for alerts too |
| The alerts page | alerts · what is watched · alert · when · now · state · started · ended · mail · active · last 90 days · save |
| **when** | “for {n} minutes” · “at {n} % full” · “within {n} days” · “for {n} days, or when the last one failed” · “when a rollout gives up, or the check after an update fails” |
| **now** | “all {n} parts are ready” · “{n} parts are not ready” · “the fullest is at {n} %” · “not measured yet” · “it ends on {date}” · “not watched: the platform serves no certificate of its own” · “the newest is from {date}” · “not watched: backups are off” · “not watched: the databases are not the platform's” · “{version} runs” · “no backup yet” · “not watched: the platform's certificate cannot be read” · “not watched: the databases are not on a volume of their own yet” · under an older operator: “not watched: update the operator, which says since when a part is not ready” · “not watched: whether the operator says since when a part is not ready could not be learned” · “not watched: update the operator, which measures the volumes” · “not watched: update the operator, which reads when the certificate ends” · where the platform's status can't be read: “couldn't load” |
| **state** | “active” · “ended” |
| **mail** | “sent to {n} addresses” · “not sent: mail is not set up” · “not sent: alert mail is off” · “not sent: nobody has an address” · “not sent: the admins could not be read” · “not sent: one was sent less than a day ago” · “could not be sent: {why}” · “not sent yet: tried again within 5 minutes” · “sent to {n} of {m} addresses; the others are tried again within 5 minutes” · “sent to {n} of {m} addresses; could not be sent to the others: {why}” · “not sent: it ended before its mail went” · {why} is a sentence of Why a mail failed, “Mail is not set up.” or “Alert mail is off.” |
| Nothing is wrong | nothing is wrong · “No alert is active.” · where something watched could not be read, or the last read failed: “No alert is active.” alone |
| Saved | “Saved.” |
| A threshold outside its range | “A number from {least} to {most}.” |
| Not run by the operator | “This platform is not run by the operator, so nothing watches it from here.” |
| **save** refused by the cluster | “The portal is not allowed to change the alert settings. Update the operator, which gives the portal that right.” · “The cluster refused the alert settings.” · “The cluster does not know alert settings. Update the operator, which brings them.” · reading, and any other failure: as on the mail page |
| Couldn't load | couldn't load the alerts · try again |
| portal-api's log | at the start: “alerts: the platform's status is read every 60s; an alert is kept 90 days after it ends” · once, while it is so: “alerts: the platform is not run by the operator, so no alert is raised but the automations'” · “alerts: the platform's resource could not be read, so no alert starts or ends: {the cluster's words}” · “alerts: the resource is younger than 1 hour, so no alert is raised yet” · an alert: “alerts: {kind} about {about} started” · “alerts: {kind} about {about} ended” · the settings: “alerts: {who} saved the alert settings” · “alerts: the settings were not saved: {the cluster's words}” · the sweep: “alerts: {n} that ended more than 90 days ago went” · the mails: “mail: {an alert} was sent” · “mail: {an alert} was refused ({reason}); it is tried again in 5 minutes” · “mail: {an alert} was given up after 3 tries ({reason})” · “mail: an alert was not sent: one was sent less than a day ago” · “mail: the admins could not be read, so an alert went to the further addresses alone: {error}” · the portal's own database or the cluster failing: “alerts: the active alerts could not be read, so none starts or ends: {error}” · “alerts: {kind} about {about} could not be started: {error}” · “alerts: {kind} about {about} could not be ended: {error}” · “alerts: {kind} about {about} could not be written again: {error}” · “alerts: the tries of the alerts' mails could not be read: {error}” · “alerts: what became of an alert's mail could not be kept: {error}” · “alerts: whether a start was mailed in the last 24 hours could not be read, so it is mailed: {error}” · “alerts: the alerts past their keeping stay for now: {error}” · “alerts: a check stopped at an error, and the next one runs: {error}” · where the page or the bell asks, once while it is so: “alerts: the platform's resource could not be read: {the cluster's words}” · {the cluster's words} of a cluster that gives no answer are “no answer in time”, “connection refused” or “no answer”, without its address |

In portal-api's log, {kind} is `part-not-ready`, `volume-full`, `certificate-ends`,
`no-good-backup`, `update-failed` or `automation-stopped`, and {about} the alert's
subject: the part's name, the disk's first volume, `certificate`, `backups`,
`update` or the automation's full name. {an alert} is “an alert” or
“an alert's end”. {reason} is why the mail server did not take it (`unreachable`,
`encryption`, `certificate`, `sign-in`, `sender`, `recipient`, `timeout` or `answered`),
or the code of why mail is not ready. {who} is the admin's username, and {error} the error as Go
words it. No line holds an address, a title or a text.

### Words of backups and restoring

| Where | Text |
|---|---|
| The page | backups · last backup · where · schedule · next backup · kept · waiting schedule · time zone · made · size · version · state · the last restore |
| The summary | “{date} · {size}” · “a backup runs” · “none yet” · “claim {name} · {size}, {free} free” · “every day at 00:00, the cluster's time” · “every day at 00:00, {zone}” · “every 12 hours” · “every 6 hours” · “every week” · “{cron}, the cluster's time” · “{cron}, {zone}” · “@every {interval}” · “the newest {n}” · “refused” · details |
| Buttons | back up now · settings · look again · restore · turn on · how · save · cancel · sign in |
| **state** | “whole” · “incomplete” |
| Under a date | “from another platform” · “version unknown” · a version that cannot be compared: “made by {version}” |
| The last backup failed | “The last backup failed: {reason} The newest good one is from {date}.” |
| No good backup for too long | “No backup for {days} days. The newest is from {date}.” |
| On one disk | “The backups are on the same disk as the databases: a dead disk takes both. Keep them on other storage.” |
| Backups are off | “Backups are off. No new backup is made.” |
| No volume of their own | “The databases are not on a volume of their own yet. Backups start once they are.” |
| External databases | not the platform's to back up · “The databases run outside the platform. Back them up where they run.” |
| No backup yet | no backups yet · “The first backup runs at {time}.” (where the schedule runs every day at one time, {time} is that with the schedule's zone, else the cluster's: “00:00, Europe/Zurich”, “00:00, the cluster's time”; else, and where **next backup** is shown, the sentence is left out) · “Moving from another machine? Copy its backups into this claim, then look again.” |
| The settings' dialog | backup settings · back up on a schedule · how often · “every day” · “every 12 hours” · “every 6 hours” · “every week” · “another schedule” · schedule · “A cron schedule, in the cluster's time zone.” · with a zone: “A cron schedule, in {zone}.” · keep · “The newest backups are kept. Older ones are deleted.” · claim · “The claim that holds the backups. Empty: the platform's own.” |
| **back up now** | “A backup was made: {size}.” · “The backup failed: {reason}” · “A backup already runs.” |
| The `Backup` condition | as today: “the bundled Postgres is not backed up: spec.backup.enabled is false” · “the bundled Postgres keeps its data on an emptyDir and is not backed up: backups start once it is on its claim (spec.storage.postgres.migrate), or with spec.backup.enabled true” · “no backup has run yet: the first runs on the schedule {schedule}” · “{job} runs the first backup” · “{job} failed: {reason}; the latest that succeeded wrote {dump}, {time}” · “{job} failed: {reason}; no backup has succeeded yet” · “{dump}: {n} databases, {size}; {n} dumps kept, {free} free” |
| A backup asked for where none is made | added to the condition's first sentence: “; the backup asked for is not made: set spec.backup.enabled to true and ask again with a new value” · added to its second: “; the backup asked for is not made” |
| A backup before an update | added to the condition's sentence while the update waits: “; {job} backs up {version} before the update to {target}: the update is applied once it has ended; a backup that still runs at {time} is stopped” · after it, added to the sentence of a backup that succeeded: “; made before the update to {target}” · one that failed: “{job} failed: {reason}; the update to {target} was applied all the same; the latest that succeeded wrote {dump}, {time}” · one that was stopped: “{job} had not ended after 30 minutes and was stopped; the update to {target} was applied without a backup; the latest that succeeded wrote {dump}, {time}” · one the operator stopped, where the update was taken back meanwhile: “{job} failed: stopped; the latest that succeeded wrote {dump}, {time}”, never the summary of a set its pod still finished · each of the three with none that succeeded: “…; no backup has succeeded yet” |
| The operator's log, a backup on request | “backups: started a backup on request” · “backups: the backup asked for waits” · “backups: the backup asked for is refused: backups are off” · “backups: the backup asked for is refused: the databases are external” · “backups: the backup asked for has ended” · “backups: the backup asked for is answered as not read: its Job is gone before it was read” · “backups: the status did not keep the answer to the backup asked for: the resource's CRD may not serve status.backup.request” · “backups: a run could not be read; status stays as it is” · “backups: the runs could not be listed; status stays as it is” · “backups: a Job asked for before could not be removed; trying again” · “backups: the schedule moves again while the resource is refused” · “backups: the schedule could not be let move while the resource is refused; trying again” |
| The operator's log, a backup before an update | “update: {target} waits for a backup of the version that runs” · “update: backing up before applying {target}” · “update: the backup before {target} waits for the schedule to stand still” · “update: the backup before {target} could not be started; trying again” · “update: the backup that runs could not be marked as the one before {target}; trying again” · “update: the backup before {target} has ended; applying it” · “update: the backup before {target} failed; applying it” · “update: the backup before {target} has not ended in 30 minutes; stopped it and applying” · “update: the backup before {target} could not be stopped; trying again” · “update: the stopped backup before {target} has ended; applying it” · “update: the backup before {target} has not ended in 35 minutes; applying it” · “update: the backup before {target} still runs after 35 minutes; stopped it” · “update: a backup that is being deleted has not ended; the update to {target} waits for it” · “update: no backup before {target} could be started in 30 minutes; applying it without one” · “update: the backup before {target} waits for the backups' claim to be measured” · “update: the backups' Jobs could not be listed; the update waits” · “update: the backups' Jobs could not be listed in 35 minutes; applying {target} without a backup” · “update: the backup before {target} could not be marked as made before it; trying again” · “update: a backup that has ended still has a pod that runs; the update to {target} waits for it” · “update: the backups' Jobs could not be listed; the backup before {target} is marked on a pass after” · a request that waits behind it: “backups: the backup asked for waits”, for “the update to {target} and the backup before it” |
| The operator's log, measuring | “storage: measuring” · “storage: a measuring run could not be started; tried again on the hour” · “storage: an earlier run could not be removed” · “storage: why a run waits could not be written on it” · “storage: a claim could not be read; read again on the next pass” · “storage: the measuring runs could not be listed; status stays as it is” · “storage: a run of a volume no longer measured could not be removed” · “storage: removed a run that had not ended at its deadline” · “storage: a run past its deadline could not be removed” |
| The restore's dialog | restore from {date}? · “The platform goes down for a few minutes.” · “Its databases are set back to this backup: the accounts, the watch history, the lists, the catalog and the portal's settings as they were then. Everything written since is lost.” · “The library's files are not set back.” · “Whoever signed in after this backup was made signs in again.” · another platform's: “This backup is from another platform. Afterwards, sign in with an account of that platform.” · “Restore although its version is unknown.” · “Restore although its version, {version}, cannot be compared with this platform's.” · “This backup was made by {version}, which is newer than this platform ({version}). Update the platform first.” · “type the platform's name, {name}, to restore” |
| Restoring | restoring · “The platform is down while its databases are set back. This takes a few minutes.” · “Keep this page open, or come back later.” |
| The restore has ended | “The restore has ended. Sign in to see how it went.” |
| **the last restore** | “Restored from {date}, on {date}.” · “The restore from {date} was refused: {reason} Nothing was changed.”, where {reason} is by the condition's reason “It was made by {version}, which is newer than this platform ({version}).”, “Its version cannot be compared with this platform's.”, “There is no backups' claim to restore from.”, “The backups' claim does not hold it.”, “The backups' claim could not be read.” or “It did not pass the restore's check.” · “The restore from {date} failed: {reason} Restore again.” · “none” · with R.C38: automations paused: {n} · resume automations |
| The operator's refusals | “refused: {name} was made by {version}, which is newer than this platform ({version}): update the platform first; nothing was changed” · “refused: the version of {name} cannot be compared with this platform's ({version}): to restore it all the same, set zaentrum.io/restore-any-version to {name} and ask again with a new value; nothing was changed” · “refused: there is no set {name} on the claim {claim} (it holds: {newest names}); nothing was changed” · “refused: {name} has no SHA256SUMS; nothing was changed” · “refused: there is no claim {claim} to restore from; nothing was changed”, as today · “refused: the claim {claim} is not bound to a volume yet; nothing was changed” · “refused: the claim {claim} could not be read, so the version of {name} is not known: {reason}; nothing was changed”, where {reason} is the measuring's, “{job} has not ended in 2 minutes”, “the backup {job} runs”, “a backup is about to start” or “the backups' Jobs could not be listed” · {newest names} are up to 10 names joined by “, ”, or “none” · the ending “; nothing was changed” is kept whole however long a {reason} is · while the claim is read: “the restore of {name} starts once the claim {claim} has been read: its version is checked before anything stops” · while something could not be read: “the restore of {name} waits: {why}; it is read again”, where {why} is “the claim {claim} could not be read”, “the measuring runs could not be listed” or “{job} could not be read” |
| The restore's message while it stops the platform | “restoring {name}: stopping the database's clients”, as today, with “; {which clients still run}” where some do · “restoring {name}: waiting for the backup {job} to end” · “restoring {name}: waiting for {job}, which measures the backups' claim, to end” · “restoring {name}: waiting for the backups' claim: the measuring runs could not be listed” |
| Not run by the operator | “This platform is not run by the operator, so its backups cannot be read from here.” |
| Couldn't load | couldn't load the backups · try again |
| The setup checklist, and the first-run page | “Moving from another machine?” · restore from a backup · in `zae setup`, under its last step, where the instance declares `portal.backups`: backups and the number of them, “{n}”, “30+” where 30 sets are listed, or “unknown” · last backup and “{date}”, written as `zae setup` writes a date, left out with none · then “moving from another machine? zae backup restore --url {address} lists the backups on its claim, and zae backup restore <name> --url {address} restores one” |
| The first-run page's second form | setup code · claim · “The claim that holds the backups. Empty: the platform's own.” · look for backups · back |
| No claim of that name | “There is no claim {name} beside this platform.” |
| No set on the claim | no backups here · “Copy the old platform's backups into this claim, then look again.” |
| After a restore from the first-run page | “The restore has ended. Sign in with an account of the platform the backup is from.” |

The schedule and time zone are shown as `status.backup` reports them (the
operator); where it names no schedule, the one of the
resource is shown.

### Words of the storage page

| Where | Text |
|---|---|
| The page | storage · volumes · library · databases · largest titles |
| The volumes | volume · size · used · free · measured · “library” · “databases” · “backups” · “event broker” · “one disk: {volumes}” · “not measured” · measure now |
| The library | packages · originals kept · extras · everything else · “Arrivals, the trash, packages being replaced, the records and their images, and whatever else is on this disk.” · sums · “partial” · without a size |
| The databases | “catalog” · “apps” · “identity” · “portal” |
| The largest titles | title · kind · package · original · total · “movie” · “show” · show more |
| The measuring failed | “The volumes could not be measured.”, with the operator's reason under **details** |
| The catalog did not answer | “The catalog did not answer, so the library's figures are missing.” · try again |
| No title yet | no titles yet · “Scan the library to add some.” |
| Not run by the operator | “This platform is not run by the operator, so its volumes cannot be measured from here.” |
| Couldn't load | couldn't load storage · try again |

### Words of the automations' pages

Each text has its key in the portal's word list
([ADR-0023](../../docs/adr/0023-languages-and-accessibility.md)). A title, a
parameter's label and an outcome's come from the definition or the descriptor and
are written as they come there.

| Key | Text |
|---|---|
| `automations.title` | automations |
| `automations.tab.*` | `automations`: automations · `points`: decision points · `adapters`: model adapters |
| `automations.switch` | automations |
| `automations.off`, `.switch-on` | automations off · switch on |
| `automations.field.*` | `automation`: automation · `from`: from · `version`: version · `state`: state · `last-run`: last run · `next-run`: next run · `draft`: draft · `release`: release · `name`: name · `starts`: starts · `approved`: approved version · `approved-by`: approved by · `approved-on`: approved on · `copied-from`: copied from · `original-now`: original now · `paused-by`: paused by · `by-admin`: admin · `by-restore`: restore · `time-zone`: time zone · `refused`: refused |
| `automations.from.*` | `platform`: platform · `own`: own · an addon: its title |
| `automations.state.*` | `draft`: draft · `on`: on · `paused`: paused · `waiting`: waits for approval · `left-out`: left out · `removed`: removed |
| `automations.start.*` | `fact`: a fact · `schedule`: schedule · `point`: decision point · `measured`: each measuring · `hand`: by hand · `flow`: an automation · `failed`: a failed run · `no-hand`: start by hand: none |
| `automations.part.*` | `parameters`: parameters · `may-do`: may do · `flow`: flow · `steps`: steps · `versions`: versions · `runs`: runs |
| `automations.action.*` | `approve`: approve · `run`: run now · `pause`: pause · `resume`: resume · `copy`: copy · `compare`: compare · `remove`: remove · `new`: new · `edit`: edit · `import`: import · `export`: export · `withdraw`: withdraw approval · `change`: change · `open`: open · `save`: save · `cancel`: cancel · `more`: show more |
| `automations.none`, `.no-runs` | no automations · no runs yet |
| `automations.failed`, `.failed-one` | couldn't load the automations · couldn't load the automation |
| `automations.approve.title` | approve {title} |
| `automations.approve.*` | `actions`: actions · `points`: decision points · `sent`: sent to a model · `where`: where · `fills`: fills the library · `starts`: starts · `defaults`: default · `facts`: facts · `runs`: automations run · `flow`: flow · `changes`: changes · `lets-go`: lets go · `yes`: yes · `no`: no · `changed`: changed · `old`: old · `new`: new · `gone`: gone · `order`: order · `script`: script · `action`: action · `service`: service · `command`: command · `data`: data · `method`: method · `path`: path · `document`: document · `inputs`: inputs · `plan`: plan · `none`: none · `inside`: on the installation · `outside`: outside |
| `automations.left-out.*` | `name`: name: not allowed · `twice`: name: twice · `path`: path: not allowed · `unreadable`: file: not readable · `checksum`: checksum: different · `unread`: code: not read · `too-large`: flow: too large · a fault and the problems: as in the editor, with the line |
| `automations.approve.person` | data about a person: send |
| `automations.approve.outdated` | question: outdated |
| `automations.withdraw.*` | `title`: withdraw approval of {title} · `runs`: runs: stopped · `questions`: open questions: default or hold · `holds`: holds: stay · `begun`: begun actions: continue · `retiring`: retiring: stops |
| `automations.copy.*` | `title`: copy {title} · `name`: title · `key`: name |
| `automations.resume.*` | `title`: resume {title} · `copy`: copy · `original`: original · `pause`: pause original · `paused`: paused by the original · `points`: decision points · `resume`: resume |
| `automations.new.*` | `title`: new automation · `name`: title · `key`: name · `file`: file · `taken`: name: taken |
| `automations.publish.*` | `title`: publish {title} · `publish`: publish · `note`: note · `version`: version · `same`: changes: none |
| `automations.edit.view.*` | `drawing`: drawing · `list`: list · `code`: code · `both`: both |
| `automations.edit.*` | `saved`: saved · `unsaved`: not saved · `problems`: problems · `hint`: hint · `undo`: undo · `redo`: redo · `test`: test · `start`: start · `steps`: steps · `search`: search steps · `exits`: exits · `new-step`: new step · `value`: value · `run`: run · `began`: began · `left`: left · `required`: required · `tidy`: tidy · `all`: all in view · `zoom`: zoom · `drop`: drop draft · `line`: line {n} · `save-failed`: draft: not saved · `changed`: draft: changed · `close`: close |
| `automations.edit.fault` | fault |
| `automations.edit.fault.*` | `tab`: tab: not allowed · `open-quote`: quote: not closed · `text`: text: not readable · `number`: number: not readable · `quote`: quotes: missing · `not-taken`: notation: not allowed · `list`: list: not readable · `indent`: indent: not allowed · `key`: field: no name · `unknown-key`: field: unknown · `twice`: name: twice · `no-value`: value: missing · `one-value`: value: not a list · `name-first`: first field: id or name · `name`: name: not allowed · `reserved`: name: reserved · `position`: place: not readable · `version`: form: not allowed · `too-large`: flow: too large |
| `automations.edit.problem.*` | `missing`: value: missing · `no-case`: case: missing · `form`: value: not allowed · `hidden-sign`: sign: hidden · `fixed`: value: not fixed · `range`: value: out of range · `several`: fields: more than one · `not-here`: field: not used · `name`: name: not allowed · `later`: value from: later step · `inside`: value from: loop · `no-item`: item: no loop · `no-such-input`: input: unknown · `no-setting`: parameter: unknown · `not-offered`: not offered · `not-open`: automations: not open · `not-a-read`: not a read · `no-point`: decision point: unknown · `no-outcome`: outcome: unknown · `no-automation`: automation: unknown · `goes-round`: automation: in a circle · `too-deep`: automation: over five deep · `no-step`: step: unknown · `level`: step: other frame · `other-service`: value for: other service · `secret`: value: secret · `model-text`: value from: model text · `lets-go`: lets go: model in the flow · `no-start`: start: missing · `no-steps`: steps: missing · `too-large`: flow: too large · `not-yet`: not available yet · `not-reached`: not reached · `short-limit`: limit: under first pause · `no-answer`: no answer · `code`: code: not readable |
| `automations.edit.other.*` | `by`: changed by · `theirs`: take theirs · `mine`: keep mine |
| `automations.edit.field.*` | `id`: id · `title`: title · `remark`: remark · `command`: command · `service`: service · `changes`: changes · `inputs`: inputs · `until-done`: until done · `value`: value · `cases`: cases · `name`: name · `in`: list · `at-once`: at once · `most`: most · `on-failure`: after a failure · `stop`: stop · `go-on`: go on · `gives`: keeps · `waits`: until · `for`: after · `until`: time of day · `fact`: fact · `where`: where · `show`: shows · `calls`: commands · `code`: code · `question`: question · `answer`: answer · `adapter`: adapter · `outcome`: outcome · `reason`: reason · `progress`: progress · `done`: done · `of`: of · `retry`: try again · `times`: times · `wait`: first pause · `longest`: longest pause · `limit`: limit · `first`: first step · `branches`: branches · `flow`: automation · `point`: decision point · `automations`: automations · `takes`: takes · `page`: page · `paged`: {n} of {total} · `campaign`: campaign · `fills`: fills the library · `runs`: runs at once · `parameters`: parameters · `titles`: titles · `labels`: labels |
| `automations.edit.case.*` | `is`: is · `not`: is not · `least`: at least · `most`: at most · `set`: is there · `unset`: is missing |
| `automations.edit.parameter.*` | `label`: label · `type`: type · `default`: default · `least`: least · `most`: most · `values`: values |
| `automations.edit.type.*` | `int`: number · `percent`: per cent · `duration`: duration · `time`: time of day · `bool`: yes or no · `choice`: choice · `text`: text · `number`: number |
| `automations.edit.unit.*` | `s`: seconds · `m`: minutes · `h`: hours · `d`: days |
| `automations.schedule.*` | `every`: every · `day`: day · `week`: week · `month`: month · `other`: other · `on`: on · `at`: at · `written`: written form · `next`: next runs · `daily`: every day, {time} · `weekly`: {weekday}, {time} · `monthly`: day {n} of the month, {time} · the weekdays: Monday · Tuesday · Wednesday · Thursday · Friday · Saturday · Sunday |
| `automations.told.*` | `more`: further notices · `more-questions`: further questions · `from`: automation |
| `automations.away` | away |
| `automations.flow.kind.*` | `action`: action · `choose`: choice · `each`: for each · `parallel`: side by side · `wait`: wait · `ask`: question · `tell`: notice · `script`: script · `flow`: automation · `model`: model · `answer`: answer · `end`: end |
| `automations.flow.exit.*` | `next`: next · `failed`: failed · `late`: late · `yes`: yes · `no`: no · `otherwise`: otherwise |
| `automations.versions.*` | `take`: take as draft · `without`: places: left out · `same`: same |
| `automations.remove.*` | `title`: remove {title} · `text`: deleted: versions, draft, parameters |
| `automations.kind.*` | `title`: title facts · `file`: file facts · `log`: step log · `person`: data about a person |
| `automations.run.*` | `run`: run · `started`: started · `ended`: ended · `started-by`: started by · `took`: took · `progress`: progress · `progress-value`: {n} of {total} · `reason`: reason · `waits-for`: waits for · `until`: until · `fact`: a fact · `clock`: the time · `action`: the end of an action · `person`: an answer · `flow`: an automation · `place`: a place · `steps`: steps · `time`: time · `step`: step · `kind`: kind · `answer`: answer · `given`: given · `question`: question · `adapter`: adapter · `model`: model · `tries`: tries · `until-done`: until done · `details`: details |
| `automations.run.state.*` | `running`: running · `waiting`: waiting · `paused`: paused · `done`: done · `stopped`: stopped · `failed`: failed · `kept`: kept · `test`: test · `not-called`: not called |
| `automations.run.again.*` | `again`: run again · `version`: version · `its-own`: {n}, old run · `now`: {n}, current · `of`: run · `result`: result · `unknown`: unknown · `call`: call again · `beside`: beside · `calls`: calls · `log`: log · `cleared`: cleared · `value`: value · `missing`: missing · `inside`: inside · `item`: item · `runs`: runs · `more`: more |
| `automations.run.cut` | cut · {size} |
| `automations.run.item` | item {n} of {total} |
| `automations.run.reason.*` | `refused`: refused · `no-answer`: no answer · `value-missing`: value missing · `command-changed`: command changed · `answer-too-large`: answer too large · `selection-changed`: selection changed · `script-error`: script error · `over-limit`: over its limit · `not-declared`: not declared · `ended-early`: ended early · `runner-stopped`: runner stopped · `no-adapter`: no adapter · `not-approved`: not approved · `by-admin`: by an admin · `restored`: restored · `switched-off`: switched off · `withdrawn`: approval withdrawn · `removed`: removed · `paused`: paused · `outer-ended`: outer run: ended |
| `automations.run.step.*` | `plan`: plan · the others as in `automations.flow.kind.*` |
| `automations.run.stop`, `.stop-title`, `.stop-begun`, `.stop-retiring` | stop · stop run · begun actions: continue · retiring: stops |
| `automations.run.none`, `.failed`, `.runs-failed`, `.gone` | no steps yet · couldn't load the run · couldn't load the runs · no such run |
| `automations.script.*` | `try`: try · `run`: run · `then`: past answer · `now`: answer now · `same`: same · `different`: different · `steps`: steps of the script · `take`: take |
| a **try** refused | `no-automation`: automation: unknown · `no-step`: step: unknown, or not reached where the draft has the step · any other: try: failed, the code under **details** |
| `automations.points.*` | `point`: point · `handed-to`: handed to · `default`: default · `outcomes`: outcomes · `deadline`: deadline · `waiting`: waiting · `none`: no decision points · `failed`: couldn't load the decision points · `service`: service: {service}, no answer |
| `automations.adapters.*` | `adapter`: adapter · `questions`: questions go · `hour`: questions an hour · `last-hour`: last hour · `default`: default · `setup`: setup · `connect`: connect · `disconnect`: disconnect · `none`: no model adapters · `failed`: couldn't load the model adapters |
| `automations.adapters.state.*` | `connected`: connected · `waiting`: waits for approval · `setup`: needs setup · `unreachable`: unreachable |
| `automations.adapters.connect.*` | `title`: connect {adapter} · `to`: connects to: {what} · `outside`: questions go: outside · `inside`: questions go: on the installation |
| `automations.test.*` | `test`: test · `input`: input · `typed`: typed · `past`: past run · `answer`: answer · `exit`: exit · `unsent`: not sent · `cut`: cut · `not-called`: not called · `goes-on`: test: running · `full`: tests: 3 running · `too-large`: input: too large · `where`: where: not met · `dropped`: answers dropped · `of`: test {title} |
| `automations.settings.*` | `title`: parameters of {title} · `default`: default {value} · `back`: back to default · `save-failed`: couldn't save the parameters |
| `automations.range`, `.saved` | allowed: {least} to {most} · saved |
| `storage.floor.*` | `title`: free-space floor · `state`: state · `above`: above · `below`: below · `not-measured`: not measured · `off`: off · `free`: free · `pause-below`: pause below, % free · `resume-above`: resume above, % free · `open`: open · `save`: save · `paused`: paused · `order`: allowed: more than {pause below} |

### Words of the CLI

| Command | Text |
|---|---|
| `zae portal backups` | “backups of {platform} · {schedule} · the newest {n} kept · claim {claim}, {free} free”, {schedule} “{cron}, {zone}”, “{cron}, the cluster's time” or “@every {interval}” · where the status says when: “next backup: {date}” · where a zone is refused: “time zone refused: {reason}” · where another schedule waits: “waiting schedule: {cron}”, with “, {zone}” where it names its own · where `state` says so: “a backup runs” · “the last backup failed: {reason}” · “backups are off” · where `last` is set: “last backup: {name}, {age} ago”, else “no backup yet: the first runs on the schedule” · the columns “NAME”, “MADE”, “SIZE”, “VERSION”, “STATE”, “RESTORE”; a state “whole” or “incomplete”; restore “yes”, “newer”, “not comparable” or “incomplete” |
| `zae portal backups now` | “a backup was asked for” · with `--wait`, where it ends: “a backup was made: {name}, {size}” · “the backup failed: {reason}” |
| `zae portal backups set` | “backups: {on or off} · {schedule} · the newest {n} kept · claim {claim}”, {on or off} “on” or “off”, and {claim} “the platform's own” where the claim is empty |
| `zae backup restore` | without a name: the table of `zae portal backups` · under its summary “the last restore: {line}”, {line} the page's **the last restore** line, “none” where there was none, “restoring” while one runs · then “restore one with zae backup restore <name> --url {address}” · “This restores {name} into {platform}. The platform goes down for a few minutes. Everything written since {date} is lost. The library's files are not set back.” · “Type the platform's name to go on:” · “the restore was asked for” · “the platform is down while it restores…” · “restored from {name}” · with R.C40, where it paused some: “automations paused: {n}; to resume: zae portal automations resume-restored” · “the restore was refused: {reason}” · “the restore failed: {reason}” · “The platform is back, and this sign-in is gone with the restore. Sign in again with zae login, then run zae backup restore to see how it went.” · on the first run: “setup code (not shown):” · “looking for backups on {claim}…” · the table of `zae portal backups` · “no backup on {claim}: copy the old platform's backups into it, then run this again” |
| `zae portal backups look` | “the backups' claim is being read” · with `--wait`, then what `zae portal backups` prints |
| `zae portal storage measure` | “the volumes are being measured” · with `--wait`, then what `zae portal storage` prints |
| `zae portal storage` | the columns “VOLUME”, “SIZE”, “FREE”, “MEASURED”, a volume named as the storage page names it and measured “{age} ago” or “not measured” · “library: packages {size} · originals kept {size} · extras {size} · everything else {size}”, or where the catalog didn't answer “library: the catalog did not answer, so its figures are missing” · the columns “DATABASE”, “SIZE”, the databases “catalog”, “apps”, “identity”, “portal” · the columns “TITLE”, “KIND”, “TOTAL”, a kind “movie” or “show” |
| `zae machine backup` | “a backup was made: {name}, {size}” · “copied {n} backups to {folder}” · “nothing new to copy” · “{folder} is not a folder this command can write” |
| `zae machine restore` | “copied {n} backups from {folder}” · “no backup in {folder}” · the question of `zae backup restore` · “restored from {name}” · “the platform answers at {address}” · “The platform did not come back in 30 minutes. Run zae machine status.” |
| `zae portal automations` | “automations: {on or off}” · the columns “NAME”, “TITLE”, “FROM”, “VERSION”, “STATE”, “LAST RUN” · with none, “no automations” |
| `zae portal automations import` | “{path}: line {line}: {fault}” · “problems: {n}” · the columns “STEP”, “FIELD”, “LINE”, “PROBLEM” · “draft of {name}: saved” |
| `zae portal automations publish` | what **publish** shows, a line for each, what changed as “{field}: {old} → {new}” · “{name}: version {n}” · with a problem, “problems: {n} · published: no” |
| `zae portal automations resume` | a copy, the first time: “original: {title} ({name})” · “pause original: {yes or no}” |
| `zae portal automations versions` | the columns “VERSION”, “BY”, “ON”, “RELEASE”, “NOTE”, “RUNS” |
| `zae portal automations runs` | the columns “ID”, “STARTED”, “STARTED BY”, “STATE”, “REASON”, “PROGRESS” · with none, “no runs yet” |
| `zae portal automations run` | a line for each fact of the run's page, then the columns “TIME”, “STEP”, “KIND”, “STATE”, “ANSWER” |
| `zae portal automations notices` | the columns “ID”, “TIME”, “AUTOMATION”, “TITLE”, “SHOWS”, “RUN”, “SEEN” · with none, “no notices” |
| `zae portal points` | the columns “SERVICE”, “POINT”, “HANDED TO”, “DEFAULT”, “OUTCOMES”, “DEADLINE”, “WAITING” · a point handed to none: “—” |
| `zae portal model-adapters` | the columns “ADAPTER”, “CONNECTS TO”, “QUESTIONS GO”, “STATE”, “AN HOUR”, “DEFAULT” |
| A key used with other inputs | “zae: refused: {service} {command} was run with this key and other inputs” |
| A key whose first call still runs | “zae: {service} {command} still runs; nothing more was started” |
| A selection that changed since its plan | “zae: refused: what {service} {command} would change is not what was shown; run it again” |
| An older platform | “This platform does not offer this command yet. Update it.” |
| A declared command's question | “go on? [y/N]” · “type {value} to go on:” · “nothing changed” |
| A declared command, no terminal | “stdin is not a terminal, so zae will not ask before zae {service} {command} — add --yes” |
| A platform service named as not answered | “zae: {service} did not answer the platform, so its commands can't run now; nothing was sent” · with `why` `left out`: “zae: the platform left {service}'s descriptor out, so its commands can't run; portal-api's log says why; nothing was sent” |
| `zae discover`, a platform service named as not answered | under its name: “did not answer the platform, so its commands can't run now” · with `why` `left out`: “the platform left its descriptor out, so its commands can't run; portal-api's log says why” |
| `zae doctor`, a platform service named as not answered | “{service}: did not answer, so its declared checks did not run” · with `why` `left out`: “{service}: its descriptor was left out, so its declared checks did not run” |
| A newer schema | “zae: this instance declares {service} {command} in a newer capability schema; update zae” |
| An addon that names a base | “zae: {service} is an addon and names a base of its own, which zae never calls; nothing was sent” |
| A file or a secret with a default | “zae: {service} {command} declares a default for {input}, which zae fills only from this command line; nothing was sent” |
| A file sent | “sends {path}, {size}” |
| A file written | while it writes, on a terminal, “written {size}” · “wrote {path}, {size}” · “zae: {path} is there already; --force writes over it” · “zae: {service} {command} names its file {name}, which zae doesn't write; --output names the file” · without a name, “zae: {service} {command} names no file; --output names it” · “zae: the download broke off after {size}; nothing was kept. Run the command again.” |
| A redirect | “zae: {service} {command} was answered with a redirect, which zae doesn't follow; nothing further was sent” |
| A path that breaks the rule | “zae: {service} {command} declares the path {path}, which can leave its service; nothing was sent” |
| Two services behind one proxy | “zae: {service} and {other} are reached under one proxy key, {key}, so zae runs neither's commands; nothing was sent” |
| A name claimed twice | “zae: not offered: this instance declares {service} twice, so zae runs neither” |
| `--all` on a call that is no read | “zae: usage: {service} {command} is a list whose call is no read, and zae makes a call again only where it reads: it takes no --all. --limit sets how many rows its one call lists” |
| A list past what `--all` reads | “zae: failed: {service} {command}: the list goes on past what --all reads, 1000 pages or 100000 rows; what is printed is not the whole list. Narrow the list with its inputs”, on stderr, after what was read |
| An answer past what `zae` reads | “zae: failed: {service} {command}: the answer is larger than {size}, the most zae reads of an answer that is no file; none of it was printed” |
| An event past what `zae` reads | “zae: failed: {service} {command}: an event of its stream is larger than {size}, the most zae reads of one; the stream was closed” |
| A stream that ends at once | “zae: failed: {service} {command}: its stream ended {n} times in a row before it sent an event; zae stops opening it” |
| A placeholder's value refused | “zae: usage: {input} cannot be empty, . or ..” |
| A declared list, after its rows | where the page names a total: “{n} of {total}” · where there are more and no total: “more: --all lists them all”, which is not said under a list that `--all` could not read to its end |
| A secret asked for | “{name} (not shown):” |
| `zae doctor` without a sign-in | “{n} declared checks: run them with --sign-in” |
| A declared check | as `zae doctor`'s own, with “skipped: {role} only” where the person lacks the role, and an addon's failure as a warning |

The lines of a declared command are sentences of its `output` (section How
an answer is shown): {size} and {free} are written in the format `bytes`,
{age} in `age` and a date in `date`, and the words of a value, “on”, “whole”
or “show”, are its `values`.
