# Running the platform

This page specifies how the people who run zaentrum are told that something
is wrong, how the platform sends mail, how its databases are backed up,
restored and moved to another machine, how an admin sees what takes the
room on its volumes, and how every service declares what an admin does as
commands of the CLI. It covers the platform's resource, the operator,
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
platform to another machine, and to see what fills its volumes.

It serves the goal [Run it oneself](../goals/README.md#run-it-oneself), and
through it every goal that needs a platform that runs. Four qualities of the
goals are measured by what this page specifies:

| The platform has to | Today | With this page |
|---|---|---|
| tell whoever runs it of a failure before the household notices | a failure is shown in the portal to whoever looks; nothing is sent | five alerts, in the portal's bell for admins and by mail |
| be back after a dead disk, with little lost | the bundled databases restore into the install that made them | a backup restores into any install of its version or a newer one, from the portal and the CLI |
| lose nothing of the library | the databases: up to a day; the files: what their storage keeps | the same, said on a page: where the backups are, how old the newest is, and what only the library's own storage keeps |
| never be left broken by an update | it checks itself after each update; nothing says how an update is undone | an alert when an update fails; in a cluster a backup before each update, and the way back in the documentation. On one machine the updater of [Installing and updating](../platform/install.md) undoes it |

It answers five [expectations](../capabilities/expectations.md#run-it-oneself):
to back up and restore, to move the server to another machine, to be told when
something is wrong, to see how much room the library takes and, in part, to
reach people outside the app. Two decision records carry the reasons:
[ADR-0019](../../docs/adr/0019-mail-and-alerts.md), mail and alerts, and
[ADR-0020](../../docs/adr/0020-backup-restore-and-moving.md), backup, restore
and moving.

## As built

This section says what the platform does as of 22 November 2026, as the code
of each repository's main branch has it.

### The pages and commands for running the platform

The portal's settings group has seven tiles, for admins alone
([home page](./home.md)). Five of them are for running the platform:

| Page | Address | What it does | Its routes in portal-api |
|---|---|---|---|
| operator | `/portal/operator` | the platform's version, phase, channel and update mode; every part with its image, replicas, state and restarts; scale and restart; apply an update; the self-check's result and **verify now**; the operator's own controller | `GET` and `PATCH /api/portal/operator`, `POST /api/portal/operator/apply-update`, `POST /api/portal/operator/verify`, `POST /api/portal/operator/instances/{name}/scale`, `POST /api/portal/operator/instances/{name}/restart` |
| logs | `/portal/logs` | a part's container logs, credentials scrubbed, as they come or as a file | `GET /api/portal/debug/pods`, `GET /api/portal/debug/logs` |
| events | `/portal/events` | the event bus's topics and consumers, and the latest events | `GET /api/portal/debug/kafka/topology`, `GET /api/portal/debug/kafka/events` |
| database | `/portal/database` | seven chosen tables of the catalog's and the portal's databases, read-only; portal-api reads the catalog's four from the catalog's database itself | `GET /api/portal/debug/db/tables`, `GET /api/portal/debug/db/rows` |
| export | `/portal/export` | a support bundle as one file, credentials scrubbed | `GET /api/portal/debug/support-bundle` |

The first-run checklist, “Set Up Your Server”, stands on the home page for
admins until one marks it done. It has five steps: Metadata, Library,
Processing, Devices and People. The bell in the top bar holds notices: what an
addon tells one person.

The CLI, `zae`, does the same from a terminal: `zae platform status`,
`controller`, `update`, `restart`, `scale` and `verify`, `zae setup`,
`zae debug logs`, `events` and `bundle`, and `zae doctor`, which checks an
instance from outside. It reaches the platform through portal-api's routes
with a sign-in of its own; it never talks to the cluster.

Beside these compiled-in commands `zae` runs the commands a service declares
in its capability descriptor, version 1 ([the CLI](../../docs/extending/cli.md)).
Only addons declare any. Each is one call through the portal's app proxy, so
a platform service's command could not run: the proxy holds no platform
service. Version 1 declares no inputs, no question before a write, no table,
page, file, secret or stream; the checks it lists are run by nothing, and an
answer longer than 4 MiB is cut without a word. Most of what an admin does in
the portal and the consoles has no command: the registry, people, mail, the
database, and the catalog's titles, rules, processing and settings.

None of these pages or commands shows a backup, a volume or a certificate, and
none sets up mail or sends anything.

### Mail is set up in the resource, and no page sends it

- **The platform's resource names the mail server.** `spec.mail` holds the
  server, the sender, the Secret with the password and who alerts go to
  ([the settings](#the-settings)). The operator gives them to portal-api, has
  the realm job write them into the bundled realm, and says `NotSetUp`,
  `SecretMissing` or `Configured` in the condition `Mail`. No page sets mail
  up: it is set in the resource.
- **portal-api can send mail.** It holds a mail client and serves `GET`,
  `PUT` and `DELETE /api/portal/mail` and `POST /api/portal/mail/test`. The
  portal has no mail page and the CLI no command that calls them. While mail
  is not set up nothing is sent, and every answer says so.
- **An invite is handed over by hand.** An admin adds a person on the People
  page with a name, a username, a role and a rating cap; no address is asked
  for. The page then shows the person's invite link once, in a dialog, with
  “Send Mia this link: with it they choose their own password, then sign in on
  any app with their username.” and **Copy Invite Link**. The link works once,
  for 7 days (`PORTAL_INVITE_TTL`). portal-api's routes take an address and
  mail the link when asked ([people and addresses](#people-and-addresses));
  the page has neither the field nor the switch.
- **A forgotten password needs mail, or an admin.** The chart's realm is made
  with the password reset off; the realm job switches it on where mail is set
  up and off where it is not. With it the sign-in page shows “Forgot
  password?”, and the bundled identity provider mails the link to the
  account's address; an account without an address gets none, and no page
  sets one. Without it the page says “Forgot your password? Ask an admin for a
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

The portal's operator page shows the phase, the parts and the self-check.
portal-api reads neither the backups nor the certificate from the status.
The resource holds the thresholds of the five alerts (`spec.alerts`), each
refused outside its range. Since R.C8, portal-api reads the status every 60
seconds, starts and ends the five alerts by them, keeps them 90 days and mails
them to the admins by the rules of section Alerts; no page and no bell shows
them yet (R.C9), so an admin learns of one by its mail. The platform itself puts nothing into the
bell: a notice comes from an installed addon, is for one person, and cannot
be addressed to the admins.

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
`StorageMeasured` says what was found. No page shows any of it.

### Backups and restoring today

- **What is backed up.** Where the bundled Postgres keeps its data on a
  claim, as every new install does, a scheduled job dumps the four platform
  databases while the platform serves: `chino` (watch progress, history,
  watchlists and likes), `katalog` (the catalog), `keycloak` (the bundled
  identity provider: accounts, password hashes, roles, clients) and `portal`
  (the registry, addons, invites, notices, the setup mark).
- **When.** Every day at midnight (`spec.backup.schedule`, `@daily`), in the
  time zone of the cluster. A run that was missed while the cluster was down
  still runs within six hours.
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
  run.
- **Where nothing is backed up.** An install whose Postgres still runs on a
  volume that goes with its pod, and an install with external databases
  (`databases.mode: external`).
- **Restoring.** The annotation `zaentrum.io/restore-request` on the
  platform's resource, with a dump's name, asks for one restore. The operator
  stops every part that uses the database, portal-api and the identity
  provider among them, and suspends the backups; a job makes sure the dump is
  whole and refuses it otherwise, changing nothing; it recreates each
  database; the parts start again and the realm job runs over the restored
  realm. The phase is `Restoring` meanwhile and the platform is down.
  `status.backup.restore` and the condition `Restore` say where it stands:
  `Stopping`, `Running`, `Succeeded`, `Failed` or `Refused`. Before
  anything stops, the operator holds the set to the version that runs
  ([the version rule](#the-version-rule)): a set made by a newer release is
  refused, and so is one whose version cannot be compared, unless the
  annotation `zaentrum.io/restore-any-version` names it. A set that is not
  listed in `status.backup.sets` is read from the claim first. The restore
  refuses a dump that holds any file besides the roles, the four databases,
  the checksums and `backup.json`.
- **Who can do it.** Whoever may change the resource with `kubectl`. The
  portal and the CLI show no backup, ask for none and start no restore.
- **What a dump leaves out.** The platform's Secrets, the library's files,
  the event broker's log and the cache.

### Another machine

The operator's README describes one way, by hand: keep the platform's six
generated Secrets as a file, apply them in the new namespace before the
resource, bring the claim with the dumps along, name it in
`spec.backup.claimName`, and restore with the annotation. Without the old
Secrets the restored identity database does not fit the new install: it
holds the old password of the identity provider's own admin, which the
operator's jobs sign in with, and the old secret of the `zaentrum-manager`
client.

The one-container install keeps all three claims in one Docker volume. Its
documentation tells the admin to copy the dumps and the Secrets off the
machine by hand. A container that is replaced starts an empty platform,
unless it was started on a named volume under a fixed host name
([persistence](../../docs/self-hosting.md#persistence)).

Neither the portal nor the CLI has a part in any of it.

### Room

- The catalog keeps, for each title, the size of its originals on disk and
  the size of its package, and for each extra the size of its file and of its
  package. The catalog console's list shows a title's two sizes, and its
  rules report adds them up for the titles that break a rule. No query adds
  up the library, and no screen shows a total.
- No part asks a filesystem how much room is left, but the packager for its
  temporary folder, and the backup's run for the backups' claim: the `Backup`
  condition repeats that figure in its sentence.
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
alone is in the Secret, which portal-api writes and never reads. So a change
of the user keeps the password that is there, and a change of the password is
a new Secret with a new name.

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
| `POST /api/portal/people/{id}/invite` | `send` (true or false, default false) | the link as today, and where `send` is true `mail` and `mailError` as above |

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
| `PUT /api/portal/mail` | takes `host`, `port`, `encryption`, `from`, `fromName`, `user`, `password` (left out: the one kept stays) and `alertsTo`; answers the resource's new generation |
| `PATCH /api/portal/mail` | R.C24: takes the fields `PUT` takes, each optional, and changes only those it is given (section Mail from a terminal); answers as `PUT` does |
| `DELETE /api/portal/mail` | removes `spec.mail` |
| `POST /api/portal/mail/test` | takes `to`; sends the test mail; 200, or 502 with the reason as a sentence |

All five are for admins.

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

An alert says that one of five things is wrong. The list is fixed. Each alert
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

**what is watched** is a table of the five alerts with the columns **alert**,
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

| Route | Does |
|---|---|
| `GET /api/portal/alerts` | every active alert and the newest 500 that ended in the last 90 days (`more` where older ones are kept), each with `id`, `kind`, `about`, `title`, `text`, `link`, `startedAt`, `endedAt`, `mail` and `seen`; `unseen`, their number; `watched`, the five with their setting and what the status says now |
| `PATCH /api/portal/alerts/settings` | takes any of the four thresholds and `mail`; writes `spec.alerts` |
| `POST /api/portal/alerts/{id}/read`, `POST /api/portal/alerts/read-all` | marks one alert, or all, seen by the admin who asks |

All are for admins.

`kind` is `part-not-ready`, `volume-full`, `certificate-ends`,
`no-good-backup` or `update-failed`. `about` is the part's name, the disk's
first volume as the status names it (`media`, `postgres-data`, `backups` or
`kafka`), `certificate`, `backups` or `update`. `link` is a path of the
portal, which a mail completes with the public address. `title` and `text`
come with `values`, what filled them in. `mail` has a `state`, one for each
sentence of the **mail** column (`sent`, `sending`, `not-set-up`, `off`,
`no-address`, `admins-unread`, `sent-recently`, `ended-before-mail`, `failed`), the number of `addresses`, and with
`failed` the reason as a refusal. Each of `watched` has its `kind`, its
`setting` with `least` and `most`, and `now`: a `state`, one for each
sentence of the **now** column, with its values. `unseen` counts what the bell
shows: the active alerts and those that ended within 7 days. Where the
operator does not run the platform, the answer has `available` false with the
`reason` `no-operator`, and nothing else.

`PATCH` answers the resource's new generation. It checks the ranges itself,
and where the cluster does not know alert settings it writes nothing and says
so, as **save** on the mail page does.

Once R.C8 is built, portal-api declares them as commands of `zae` too
([commands from a terminal](#commands-from-a-terminal), R.C25):

| Command | Does | Calls |
|---|---|---|
| `zae portal alerts` | what is watched, with each threshold and what the status says now, and the alerts of the last 90 days, the active ones first: id, state, title, started, ended, mail | `GET /api/portal/alerts` |
| `zae portal alerts set` | changes the thresholds it is given, `--part-not-ready-minutes`, `--volume-full-percent`, `--certificate-days` and `--backup-age-days`, and `--mail`, `--mail=false` for no alert mail; asks first | `PATCH /api/portal/alerts/settings` |
| `zae portal alerts read <id>`, `alerts read-all` | marks one alert, or all, seen by the admin who asks, as the bell does | `POST /api/portal/alerts/{id}/read`, `POST /api/portal/alerts/read-all` |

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
  midnight by default, the newest `spec.backup.retention` kept, 7 by default.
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

1. **The summary**, four fields at the top: **last backup** (when, and its
   size), **where** (the claim, its size and what is free), **schedule** and
   **kept**.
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
| `GET /api/portal/backups` | `available` and, when not, `reason` (`no-operator`, `external-databases`); `platform`, the name to type, the one the platform is reached at; `version`; `enabled`, `schedule`, `retention`; `claim` (`name`, `sizeBytes`, `freeBytes`, `withDatabases`, `measuredAt`); `state` (`ok`, `failed`, `old`, `none-yet`, `off`, `running`); `last` (`name`, `at`, `bytes`); `failure` (`at`, `reason`); `backups[]` (`name`, `madeAt`, `bytes`, `version`, `whole`, `own`, `restorable`: `yes`, `newer`, `not-comparable`, `incomplete`); `restore`, the last one, as `status.backup.restore` has it; `request`, the backup asked for that the operator answered last, as `status.backup.request` has it, and `claim.request`, the reading of the claim answered last, as `status.storage.request` has it |
| `PATCH /api/portal/backups` | takes any of `enabled`, `schedule`, `retention`, `claimName`; writes `spec.backup`; answers the four as they are now written |
| `POST /api/portal/backups` | a backup now: sets `zaentrum.io/backup-request`; 202 with `request`, the value it set, or 409 with the reason |
| `POST /api/portal/backups/look` | sets `zaentrum.io/storage-request`; 202 with `request`, the value it set |
| `POST /api/portal/backups/{name}/restore` | takes `confirm`, the platform's name as typed, and `anyVersion` (true or false); sets the restore's annotations; 202 with the request's value; 400 when the name is not the platform's; 404 for a set the claim does not hold; 409 while a restore runs or when the version rule refuses it |

All are for admins. portal-api declares them as commands of `zae`, named
`portal`, in its descriptor of version 2
([commands from a terminal](#commands-from-a-terminal)):

| Command | Does | Calls |
|---|---|---|
| `zae portal backups` | the summary and the table, the newest first: name, made, size, version, state, and whether it can be restored here | `GET /api/portal/backups` |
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
   stopped, and removes what the recovery made.
7. It starts the parts. The realm job runs as after every restore: it writes
   the sign-in addresses of this install's name, the people client's secret
   and, where mail is set up, the mail settings.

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
asks portal-api every 10 seconds. While nothing answers, it stays. When
portal-api answers again, the page says that the restore has ended and
offers **sign in**: a sign-in made after the set was made is gone with what
was written since. After signing in, the backups page shows how the restore
ended under **the last restore**.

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
  most, and lists the sets as `zae portal backups` prints them, with the
  line that says how to restore one; it restores nothing.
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
  that command needs are not there, the line is left out.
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
of the design system.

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
| `largest(limit, offset)` | the movies and shows ordered by what they take, the largest first: `id`, `title`, `type` (`movie`, `series`), `year`, `packageBytes`, `originalBytes`, `totalBytes`. A show is one row with the sum of its episodes; a title's extras count with it. `limit` is 50 by default and 200 at most |

The sums are of what the catalog has recorded. Nothing walks the disk.

- A title is a movie, an episode or a music track, and all three count in the
  sums. `titles` and `largest` are of movies and shows.
- An original counts while the catalog has it on disk, as the catalog
  console's own figure for a title has it: every source that is present or
  kept beside a newer one, one that still lies in the arrivals included. One
  on its way to the trash does not count.
- An extra counts while it is not removed.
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
| `GET /api/portal/storage` | `volumes[]` as `status.storage.volumes[]` has them, joined by disk; `databases[]`; `library` (`packagesBytes`, `originalsBytes`, `extrasBytes`, `titles`) and `largest[]`, asked of the catalog's writer with the admin's own sign-in, and `otherBytes`, which portal-api works out and never lets fall below 0; `libraryError`, a sentence, when the catalog did not answer. It takes `limit` and `offset` for the titles |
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
| `commands[].confirm` | that the command changes something, so `zae` shows its plan and asks: `plan`, a read whose answer is shown as the plan where the inputs say too little, such as what a delete takes with it, with an `output` of its own or `as` (section How an answer is shown); `type`, what has to be typed to go on, for what can't be got back: an input's value, `{"input": "username"}`, or a value of the plan's answer, `{"plan": "title"}`; `typeWhen`, a `bool` input: the value is typed only while it is given, and otherwise the question is “go on? [y/N]” |
| `commands[].output` | how the answer is shown (section How an answer is shown): `items`, the path to the rows, with `columns`, each a heading and a path; `fields`, the lines for one thing, each a label and a path; `lines`, sentences, each printed where its `when` holds; `sections`, several of these one after another; `file`, an answer to write to a file; `follow`, what `--follow` follows: `stream`, a path at the service that sends server-sent events, and `key`, the path, or a list of paths, whose values together are a row's key in the command's own answer |
| `commands[].page` | how a list is paged: `size`, the input that carries how many, with `default`, 50 where it names none, and `max`, the most `--limit` takes, 500 where it names none and never more; `offset` or `cursor`, the input that carries where the next page starts; `next`, the path to the next cursor in the answer; `total`, the path to the count of all, where the service gives one. The inputs it names are filled by `zae`, from `--limit` and `--all`, and take no flag of their own, so they may carry any name, `limit` and `offset` included |
| `commands[].wait` | what `--wait` follows once the call is answered: `read`, a read made every 5 seconds; `until`, a `when` (section How an answer is shown), its `path` in the read's answer and in `is` the values that end the wait, one of which may be `"{answer.<path>}"`, a value of the call's own answer; `failed`, a `when` of the values that end it as failed, read only on the read where `until` holds; `output` or `as`, what is printed of the read where the wait ends; `limit`, how long it waits where `--timeout` says nothing, 60 minutes at most |
| `commands[].timeout` | how long one call may take, 10 minutes at most; 60 seconds where it says none. For an answer that is a file, how long it may go without a byte, so that a file of any length is written whole |
| `checks[]` | as in version 1, `name` and `path`; and `role`, who may run one (section Declared checks) |

A descriptor of version 2 may also hold `extends`: what an addon adds to the
apps people watch in. [Chino's chapter 19](../chino/addons.md#193-what-an-addon-declares)
specifies the section and what portal-api does with it; `zae` ignores it,
and nothing of it is built yet.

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
  segment of a path; a value that is empty, `.` or `..` is refused, as the
  rule of a path has it.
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
  sentences, one for `is` 1, the other for `not` 1.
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
  would run its commands.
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
  its `max`: `zae catalog titles` names `max` 199, as `items` takes 200 at
  most. The list paged is the `output`'s table, or among its `sections` the
  last that is a table. `--all` makes the command's call again for each
  page, and only a read is made again: on a command whose call is no GET and
  no GraphQL query, or that asks before it runs, `--all` is usage, exit 2,
  and `--limit` sets how many rows its one call lists. `--all` reads 1,000
  pages or 100,000 rows at most; a list that goes on past them is not cut:
  the command prints its line and ends with exit 1.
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
  limit, or at `--timeout`, it prints where it stood and ends with exit 4. A
  read that gets no answer is made again.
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
| `zae portal mail set` | changes what it is given of the server and the sender, and keeps the rest as it is set: `--host`, `--port`, `none` for the encryption's own, `--encryption`, `--from`, `--from-name`, `--user`, empty for none, `--password`, a secret input asked for only when the flag is given, so that left out the password kept stays, and `--alerts-to`, once for each further address alerts go to, given once and empty for none; asks first | `PATCH /api/portal/mail` |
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
  kept stays.
- portal-api lays the body over the settings as they are, checks the result
  as it checks a body of `PUT`, with the same refusals and sentences, and
  writes it as `PUT` does. So `zae portal mail set --host smtp.example.org`
  changes the server and nothing else, and where mail is not set up yet the
  body has to give `host` and `from`, as `PUT`'s does.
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
| R.C3 | The mail page | Portal | no page; mail cannot be set up | section Mail, The mail page: the tile mail in the settings group and the page at `/portal/mail`, with the form of the server and the sender, **save**, **send test mail**, **remove mail settings**, what is sent with the switch **mail alerts**, and who alerts go to with **change your address** and **further addresses**; its states and its words as the sections States and Words have them | approved |
| R.C4 | An address, and the invite by mail | Server, Portal | a person is added with a name, a username, a role and a rating cap; the invite link is shown once, to copy and hand over | portal-api: section Mail, People and addresses: `POST /api/portal/people` and `PATCH /api/portal/people/{id}` take `email`, one address for one account; `POST /api/portal/people` takes `sendInvite`, `POST /api/portal/people/{id}/invite` takes `send`, and both answer `mail`. The people page: the field **email**, the switch **send the link by mail**, and the link's dialog saying whether the mail was sent | approved |
| R.C5 | “Forgot password?” only where mail is ready | Operator | the bundled realm allows a password reset and the sign-in page shows “Forgot password?”, with no mail server to send the link | section Mail, The sign-in page: the chart's realm is made with the password reset off; the realm job switches it on with mail and off without; the chart's sign-in page shows “Forgot password?” with it, and “Forgot your password? Ask an admin for a new invite link.” without; the chart's theme gives the reset mail the words of the section Words | built |
| R.C6 | The status says since when, and until when | Operator | `status.components[]` says whether a part is ready, not since when; the certificate's end is a date inside the `TLS` condition's sentence; the resource has no thresholds | section Alerts: `status.components[].notReadySince` and `.stalled`; `status.certificate` with `notAfter` and `names`, where the platform has a certificate of its own; `spec.alerts.partNotReadyMinutes`, `.volumeFullPercent`, `.certificateDays`, `.backupAgeDays` and `.mail`, with the defaults and the ranges of The five alerts, refused outside them | built |
| R.C7 | The volumes are measured | Operator | nothing measures a volume; a backup's run reports the free space of the backups' claim inside the `Backup` condition's sentence | section Alerts, Measuring: one measuring job for each claim, every hour, on the annotation `zaentrum.io/storage-request` and, for the backups' claim, after each backup; the library's also asks the bundled Postgres; the operator writes `status.storage.volumes[]`, `status.storage.databases[]`, `status.storage.request`, `status.backup.sets[]` and the condition `StorageMeasured`; proven first as [ADR-0019](../../docs/adr/0019-mail-and-alerts.md#to-prove-first) says | built |
| R.C8 | Alerts are raised | Server | portal-api reads the phase, the parts and the self-check from the status when an admin opens the operator page; it compares nothing and keeps nothing | portal-api: section Alerts: every 60 seconds it reads the status, starts and ends the five alerts by the rules of When an alert starts and ends, keeps them in a table of its own for 90 days, mails them by the rules of By mail with the words of the section Words, and serves `GET /api/portal/alerts`, `PATCH /api/portal/alerts/settings`, `POST /api/portal/alerts/{id}/read` and `POST /api/portal/alerts/read-all` | built |
| R.C9 | Alerts in the bell and on a page | Portal | the bell shows what addons told the person; no page shows what is wrong | section Alerts, In the bell and The alerts page: the bell lists an admin's alerts above the notices, under **alerts**, each with **open**, and counts the unseen ones; the tile alerts in the settings group and the page at `/portal/alerts`, with what is watched, its thresholds and **save**, and the alerts of the last 90 days | approved |
| R.C10 | A backup says what made it, and a restore checks it | Operator | a dump holds the roles, the four databases and their checksums; nothing in it names the platform or the version that made it; the restore refuses a dump with any other file | sections Backups, The set, and Restoring, The version rule: each set also holds `backup.json`, listed in `SHA256SUMS`, written from a ConfigMap the operator keeps; the restore takes a set with or without it; the operator applies the version rule before it stops anything and refuses with the words of the section Words; the annotation `zaentrum.io/restore-any-version`, holding the set's name, lifts the rule for a version that cannot be compared, never for a newer release | built |
| R.C11 | A backup on request | Operator | a backup runs on its schedule alone | section Backups, When a backup is made: the annotation `zaentrum.io/backup-request`, with a value not yet answered, starts one backup from the schedule's own job once no backup and no restore runs, the schedule standing still meanwhile; `status.backup.request` holds the value answered, and `status.backup.running` the job of a backup that runs; where the platform makes no backups it is refused, and the `Backup` condition says so where there is one | built |
| R.C12 | A backup before an update | Operator | an update is applied at once; the newest dump is up to a day old | Recommended: section Backups, When a backup is made: before the operator applies another version than the one that runs, where backups are on, it makes a backup and applies the update when that has ended, after 30 minutes at the latest, stopping a backup that still runs then; a failure does not stop the update and shows in the `Backup` condition; another version is another tag; a one-machine install too, as long as its updater keeps no copy of its own; the other choice is no backup before an update, with **back up now** left to the admin | built |
| R.C13 | A restore brings the identity provider in step | Operator | after a restore the realm job writes the sign-in addresses and the people client's secret; the identity provider's own admin and the `zaentrum-manager` client keep the password and the secret of the dump, so a dump of another install locks the operator's jobs out | Recommended: section Restoring, What a restore does, step 6: after every restore, with the bundled identity provider, the provider's own admin signs in with this install's Secret `zaentrum-keycloak-admin` and the `zaentrum-manager` client has the secret of Secret `zaentrum-keycloak`; an account whose password the platform keeps in a Secret of its own has this install's, and every person keeps the password the set holds; then the realm job runs as today; proven first as [ADR-0020](../../docs/adr/0020-backup-restore-and-moving.md#to-prove-first) says; the other choice is the platform's Secrets in every set, sealed with a passphrase the admin keeps | approved |
| R.C14 | Backups through portal-api | Server | portal-api reads nothing of `status.backup`; a backup is set, and a restore asked for, in the resource with `kubectl` | portal-api: section Backups, The backups' interface: `GET /api/portal/backups`, `PATCH /api/portal/backups`, `POST /api/portal/backups`, `POST /api/portal/backups/look` and `POST /api/portal/backups/{name}/restore`, which takes the platform's name as typed and sets the operator's annotations | approved |
| R.C15 | The backups page | Portal | no page shows a backup | sections Backups, The backups page, and Restoring, From the portal: the tile backups in the settings group and the page at `/portal/backups`, with the summary, the warnings, **back up now**, **settings**, **look again**, the table of the backups with **restore**, the restore's dialog with the platform's name typed, the page while the platform restores, and the last restore | approved |
| R.C16 | The setup checklist offers a restore | Portal, CLI | the first-run checklist has five steps and no way to bring a platform over, in the portal and in `zae setup` | section Moving to another machine, The first run: the checklist ends with the line “Moving from another machine?” and **restore from a backup**, which opens the backups page; `zae setup`, compiled into the CLI, ends with the same question and the line that names `zae backup restore`, with the words of section Words, where the instance's discovery declares `portal.backups` (R.C18), so that a `zae` newer than its platform names no command the platform can't run (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05) | approved |
| R.C17 | The first-run page offers a restore | Server, Portal | the first page a browser opens is the sign-in page; nothing can be restored before somebody has signed in | once I.C13 and I.C14 of [Installing and updating](../platform/install.md) are built: section Moving to another machine, The first run: portal-api serves `POST /api/portal/first-run/backups` and `POST /api/portal/first-run/restore`, without a sign-in, the setup code counted and locked with the first-run page's own tries; the first-run page gets the line, **restore from a backup**, the second form with **setup code**, **claim** and **look for backups**, the list of the sets and the restore's dialog | approved |
| R.C18 | Backups and storage from the CLI | CLI, Server | `zae` has no command for backups or for storage | sections Backups, The backups' interface, Restoring, From the CLI, and Storage, The storage interface: portal-api declares `zae portal backups`, `backups look`, `backups now`, `backups set`, `storage` and `storage measure` in its descriptor of version 2 (R.C23), `--wait` following a request until its answer, for which the routes answer the requests they set and answered (`request`), and `PATCH /api/portal/backups` answers the settings it wrote; each command's words as its `output` declares them (section How an answer is shown); `zae backup restore` stays compiled into the CLI, as a restore stops portal-api and the identity provider and the command goes on while nothing answers: signed in, and, once R.C17 is built, on the first run with the setup code, where it lists the sets and restores one; their words and exit codes as the sections States and Words have them (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05) | approved |
| R.C19 | Sets onto and off one machine | CLI | on a one-machine install the sets are copied off the machine, and onto a new one, with the container runtime's own commands, as the image's README shows | once I.C9 of [Installing and updating](../platform/install.md) is built: section Moving to another machine, On one machine: `zae machine backup <folder>` and `zae machine restore <folder>`, on the machine itself, through the container, with no sign-in | approved |
| R.C20 | The catalog adds up what the library takes | Server | the catalog keeps each title's and each extra's sizes; no query adds up the library, and titles are ordered by size in the rules report alone | katalog-manager: section Storage, The library: the query `libraryStorage`, for admins, with the sums of the packages, of the originals kept and of the extras, and the movies and shows ordered by what they take, a show as one row | approved |
| R.C21 | The storage page | Server, Portal | no page shows a volume's size, what is free, or what the library takes | section Storage: portal-api serves `GET /api/portal/storage`, which joins `status.storage` with the catalog's `libraryStorage`, asked with the admin's own sign-in, and `POST /api/portal/storage/measure`; the portal gets the tile storage in the settings group and the page at `/portal/storage`, with the volumes, the library, the databases and the largest titles | approved |
| R.C22 | The documentation of running the platform | Docs | backups and restoring are described in the operator's README alone; this repository's documentation describes neither them nor moving | pages in `docs/`: mail and alerts; backups and restoring, with the claim on storage apart from the databases and, on a one-machine install, the sets copied off it; moving to another machine, on a cluster and with the one-container install, with the commands that bring the sets and the library over, and a timer that copies the sets off one machine every night; what to copy of the library, and what a set brings back that its files do not; how an update is undone with the backup made before it; the resource's reference gains `spec.mail`, `spec.alerts` and the new fields of the status | approved |
| R.C23 | The capability descriptor's version 2 | CLI, Server, Docs | `zae` runs the commands an addon declares in a descriptor of version 1, each one call through the portal's app proxy; no platform service declares any, and one couldn't run, as the proxy holds no platform service; version 1 declares no inputs, no question before a write, no table, page, file, secret or stream; its checks are listed and never run; an answer is cut at 4 MiB | section Commands from a terminal, with What a service declares, The body, How an answer is shown, Whose descriptor it is, Which version a zae is given, Declared checks and How zae runs a declared command: `zae` asks for version 2 and runs its commands as those sections set out, a platform service's at its `base` on the instance's own origin and only for a service the document marks `platform`, and `zae doctor --sign-in` runs the declared checks; a descriptor of version 2 is served at `/.well-known/zaentrum-capability-v2.json`, beside the path of version 1, a path a portal-api older than R.C23 never reads; portal-api reads it first, for discovery and an install alike, and leaves out a descriptor of version 2 at the path of version 1; portal-api's discovery answers version 1 as today and version 2 when asked for it, with `newer`, decides itself which descriptor is the platform's and writes each `kind`, reads an addon's descriptor only at its own registry entry and writes its `proxyKey` as that entry's key, leaves out a descriptor that breaks the rules of Whose descriptor it is, and declares its own; portal-api's tests and `zae`'s hold an addon's descriptor that names a `base`, or a platform service's name, or gives a `file` or `secret` input a `default` (`{"name": "report", "type": "file", "default": "~/.config/zae/credentials.json"}`), or declares a path that breaks the rule of a path (`/../../people/{id}`, `/%2e%2e/x`, `//host/x`), or a sentence that names a `secret` input, and two descriptors of one name, to being left out and not run, no file read, a call answered with a redirect, to `/api/portal/people/username:mia` or to `http://127.0.0.1:8080/`, to being refused with nothing further sent, a value or a summary that holds an escape sequence to being printed with spaces in its place, a file its answer names `../.profile` or `.profile` to nothing being written, a descriptor whose `service` is not its app's key to being kept, with that key as its `proxyKey`, a descriptor's own `proxyKey` naming another app to being replaced by its app's key, the document of version 1 to holding no command whose name has more than one word and to leaving out only the words a `zae` of version 1 keeps, and `zae` to running neither of two services reached under one proxy key; the release notes name what the rules take from version 1, a release ahead; [the CLI](../../docs/extending/cli.md) documents version 2, its path and from which release of the platform an addon may serve it, as the release notes say too, and that a command run through the app proxy hands the addon the admin's whole bearer ([releases one can trust](../platform/trust.md#what-an-addon-builds-on)). Every command of an admin's that a service declares rests on it (ADR-0025, the owner 2026-12-05) | built |
| R.C24 | Mail from the CLI | CLI, Server | portal-api serves the mail routes, which no page and no command calls, and `PUT /api/portal/mail` writes the whole setting, emptying every field it leaves out but the password; `zae` has no command for mail | section Commands from a terminal, Mail from a terminal: portal-api declares `zae portal mail`, `mail set`, `mail test` and `mail remove` in its descriptor of version 2 (R.C23), the mail's password a secret input asked for only when its flag is given; portal-api serves `PATCH /api/portal/mail`, which `mail set` calls: it changes only the fields the body holds and keeps the rest, checked as a body of `PUT` is. The database page's commands are not part of it: the owner dropped them on 2026-12-05, as they follow R.C27 (ADR-0025, the owner 2026-12-05) | approved |
| R.C25 | Alerts from the CLI | CLI, Server | the page alerts and the bell will show the alerts and set their thresholds, and nothing else | once R.C8 is built: section Alerts, The alerts page: portal-api declares `zae portal alerts`, `alerts set`, `alerts read` and `alerts read-all` in its descriptor of version 2 (R.C23) (ADR-0025) (the owner 2026-12-05) | approved |
| R.C26 | The event bus's consumers and its live tail from the CLI | CLI | `zae debug events` lists the events the tap keeps; the consumers and a live tail are the events page's alone | section Commands from a terminal, The event bus from a terminal: `zae debug events --topics` prints the topics with their consumers, and `--follow` reads the tap again every 4 seconds and prints the events it hasn't printed; `zae debug` stays compiled into the CLI (ADR-0025) (the owner 2026-12-05) | approved |
| R.C27 | The database page reads the catalog through katalog-manager | Server | portal-api's database browser reads four of the catalog's tables, its items, the pipeline's status, the steps and the playback assets, from the catalog's database itself, on the login the chart gives it, which [ADR-0003](../../docs/adr/0003-catalog-cqrs-sole-writer.md) rules out (story [zaentrum-portal#19](https://github.com/zaentrum/zaentrum-portal/issues/19)) | section The database page: katalog-manager offers admins `debugTables` and `debugRows`, the four tables with the columns, the order, the labels, the masking, the cut and the page sizes the page reads today, each read in a read-only transaction of 6 seconds at most; portal-api lists and reads the catalog's tables through them with the admin's bearer, and its own three from its database as today, answering both routes in the shape it answers today, and 502 with its sentence where katalog-manager doesn't answer; it opens no connection to the catalog's database any more; the page stays as it is built. Only after it does a command of `zae` for the database page follow, declared by portal-api (R.C23) in a change of its own; until then the page alone has it (ADR-0003, ADR-0025; the owner 2026-12-05) | approved |
| R.C28 | A platform service that doesn't answer is named so | CLI, Server | discovery lists the platform services whose descriptors portal-api could read; one that doesn't answer is left out, as one that declares nothing is, so `zae` answers its commands as not offered, and `zae doctor --sign-in`, and with it the platform's verification after an update, passes without its checks (story [zaentrum#653](https://github.com/zaentrum/zaentrum/issues/653)) | sections Whose descriptor it is and Declared checks: the document of version 2 names each platform service portal-api knows, one it could not read with `answered` `false` and `why` `no answer`, one the rules leave out with `why` `left out`, neither with a command, a check or a topic; `zae` answers a command of it, and `zae require`, with its line and exit code 4, sending nothing; `zae doctor --sign-in` fails the run for it with its line, and plain `zae doctor` prints the line; the document of version 1 stays as it is; tests in portal-api and `zae` that fail before (the owner 2026-12-07) | built |
| R.C29 | Discovery keeps its last reading, and holds an app's key to a path | Server | a reading of the descriptors that fails answers 503, though a complete one is kept; a fault in one descriptor's read isn't caught; the registry takes any key that isn't empty and a setup path with a `.` segment, and an install reads the origin's descriptor of version 1 where discovery reads none (story [zaentrum-portal#21](https://github.com/zaentrum/zaentrum-portal/issues/21)) | sections Which version a zae is given and Whose descriptor it is: a reading that fails answers the last complete one, with `readAt` in the document of version 2, and 503 only where none is kept; a fault in one descriptor's read counts as that descriptor unread, and is logged; an app's key is one segment of a path, and the registry refuses another key and a setup path that breaks the rule of a path; discovery reads no descriptor of an app that breaks either; an install reads the places discovery reads, and none it leaves out; tests in portal-api that fail before (the owner 2026-12-07) | built |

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
| Nothing is wrong | the design system's empty state of its nothing-yet kind in the place of the second table |
| An alert cannot be watched | its row in **what is watched** says why, in the column **now** |
| The thresholds were saved | the toast |
| A threshold outside its range | the field's error |
| The platform is not run by the operator | a warning banner; both tables empty |
| Couldn't load | the empty state of its error kind, with the reason and **try again** |

### On the backups page

| State | What the page shows |
|---|---|
| Loading | grey blocks in the shape of the summary and the table |
| No backup yet | the empty state of its nothing-yet kind, with when the first one runs, and the sentence for somebody who is moving |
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
| Restoring | the whole page: the title, the two sentences, a loader |
| The restore has ended and the sign-in is gone | the sentence and **sign in** |
| The restore was refused, or failed | **the last restore** says so with the operator's reason |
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
| `--all`, and the list goes on past 1,000 pages or 100,000 rows | the line for it; exit code 1 |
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

### Words of the mail page

| Where | Text |
|---|---|
| The page | mail · server · sender · what is sent · alerts go to |
| Fields | server · port · encryption · user · password · address · name · further addresses |
| Encryption | “STARTTLS” · “TLS from the start” · “none” |
| Under encryption, with STARTTLS and the bundled identity provider | “A password reset mail goes out unencrypted if the mail server offers no encryption. Choose TLS from the start where the server has it.” |
| Under the fields | server: “The name of your mail provider's SMTP server.” · user: “Leave it empty if the server asks for none.” · password: “It is kept as a secret of the platform and never shown again.” · a password is kept: “A password is kept. Type a new one to replace it.” · further addresses: “Up to 10. They get every alert mail.” |
| Buttons | save · send test mail · remove mail settings · send · cancel · remove |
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
| **save** refused | no server: “Type the name of the mail server.” · not a server's name: “The server is not a host name or an IP address.” · the port: “The port is a number from 1 to 65535.” · the encryption, from a client of the API: “Encryption is starttls, tls or none.” · no sender: “Type the sender's address.” · not an address: “The sender's address is not an e-mail address.” · the name: “The sender's name has at most 60 characters.” · the further addresses: “One of the further addresses is not an e-mail address.” · “There are more than 10 further addresses. Keep up to 10.” · a user, and no password typed or kept, under the password: “Type the password of this user.” · an address with accented or non-Latin letters, the sender's or a further one: “Addresses with accented or non-Latin letters are not supported.” · a placeholder address, the sender's or a further one: “This address is a placeholder: nothing is sent to it. Type another.” · a control character, from a client of the API: “The mail settings hold a character that cannot be used.” · a value of the wrong kind in a field that has no sentence of its own, from a client of the API: “{field} has a value of the wrong kind.” |
| The cluster refused | reading the settings: “The portal is not allowed to read the platform's settings. Update the operator, which gives the portal that right.” · changing them: “The portal is not allowed to change the mail settings. Update the operator, which gives the portal that right.” · the settings refused as invalid: “The cluster refused the mail settings.” · the cluster does not know mail settings: “The cluster does not know mail settings. Update the operator, which brings them.” · any other failure: “The cluster did not answer as expected.” · each with the cluster's own words under **details** |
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
| **now** | “all {n} parts are ready” · “{n} parts are not ready” · “the fullest is at {n} %” · “not measured yet” · “it ends on {date}” · “not watched: the platform serves no certificate of its own” · “the newest is from {date}” · “not watched: backups are off” · “not watched: the databases are not the platform's” · “{version} runs” · “no backup yet” · “not watched: the platform's certificate cannot be read” · “not watched: the databases are not on a volume of their own yet” · under an older operator: “not watched: update the operator, which says since when a part is not ready” · “not watched: whether the operator says since when a part is not ready could not be learned” · “not watched: update the operator, which measures the volumes” · “not watched: update the operator, which reads when the certificate ends” |
| **state** | “active” · “ended” |
| **mail** | “sent to {n} addresses” · “not sent: mail is not set up” · “not sent: alert mail is off” · “not sent: nobody has an address” · “not sent: the admins could not be read” · “not sent: one was sent less than a day ago” · “could not be sent: {why}” · “not sent yet: tried again within 5 minutes” · “sent to {n} of {m} addresses; the others are tried again within 5 minutes” · “sent to {n} of {m} addresses; could not be sent to the others: {why}” · “not sent: it ended before its mail went” · {why} is a sentence of Why a mail failed, “Mail is not set up.” or “Alert mail is off.” |
| Nothing is wrong | nothing is wrong · “No alert is active.” |
| Saved | “Saved.” |
| A threshold outside its range | “A number from {least} to {most}.” |
| Not run by the operator | “This platform is not run by the operator, so nothing watches it from here.” |
| **save** refused by the cluster | “The portal is not allowed to change the alert settings. Update the operator, which gives the portal that right.” · “The cluster refused the alert settings.” · “The cluster does not know alert settings. Update the operator, which brings them.” · reading, and any other failure: as on the mail page |
| Couldn't load | couldn't load the alerts · try again |
| portal-api's log | at the start: “alerts: the platform's status is read every 60s; an alert is kept 90 days after it ends” · once, while it is so: “alerts: the platform is not run by the operator, so no alert is raised” · “alerts: the platform's resource could not be read, so no alert starts or ends: {the cluster's words}” · “alerts: the resource is younger than 1 hour, so no alert is raised yet” · an alert: “alerts: {kind} about {about} started” · “alerts: {kind} about {about} ended” · the settings: “alerts: {who} saved the alert settings” · “alerts: the settings were not saved: {the cluster's words}” · the sweep: “alerts: {n} that ended more than 90 days ago went” · the mails: “mail: {an alert} was sent” · “mail: {an alert} was refused ({reason}); it is tried again in 5 minutes” · “mail: {an alert} was given up after 3 tries ({reason})” · “mail: an alert was not sent: one was sent less than a day ago” · “mail: the admins could not be read, so an alert went to the further addresses alone: {error}” · the portal's own database or the cluster failing: “alerts: the active alerts could not be read, so none starts or ends: {error}” · “alerts: {kind} about {about} could not be started: {error}” · “alerts: {kind} about {about} could not be ended: {error}” · “alerts: {kind} about {about} could not be written again: {error}” · “alerts: the tries of the alerts' mails could not be read: {error}” · “alerts: what became of an alert's mail could not be kept: {error}” · “alerts: whether a start was mailed in the last 24 hours could not be read, so it is mailed: {error}” · “alerts: the alerts past their keeping stay for now: {error}” · “alerts: a check stopped at an error, and the next one runs: {error}” · “alerts: the platform's resource could not be read: {the cluster's words}” |

In portal-api's log, {kind} is `part-not-ready`, `volume-full`, `certificate-ends`,
`no-good-backup` or `update-failed`, and {about} the alert's subject: the part's name, the
disk's first volume, `certificate`, `backups`
or `update`. {an alert} is “an alert” or
“an alert's end”. {reason} is why the mail server did not take it (`unreachable`,
`encryption`, `certificate`, `sign-in`, `sender`, `recipient`, `timeout` or `answered`),
or the code of why mail is not ready. {who} is the admin's username, and {error} the error as Go
words it. No line holds an address, a title or a text.

### Words of backups and restoring

| Where | Text |
|---|---|
| The page | backups · last backup · where · schedule · kept · made · size · version · state · the last restore |
| The summary | “{date} · {size}” · “a backup runs” · “none yet” · “claim {name} · {size}, {free} free” · “every day at 00:00” · “every 12 hours” · “every 6 hours” · “every week” · “{cron}, the cluster's time” · “the newest {n}” |
| Buttons | back up now · settings · look again · restore · turn on · how · save · cancel · sign in |
| **state** | “whole” · “incomplete” |
| Under a date | “from another platform” · “version unknown” · a version that cannot be compared: “made by {version}” |
| The last backup failed | “The last backup failed: {reason} The newest good one is from {date}.” |
| No good backup for too long | “No backup for {days} days. The newest is from {date}.” |
| On one disk | “The backups are on the same disk as the databases: a dead disk takes both. Keep them on other storage.” |
| Backups are off | “Backups are off. No new backup is made.” |
| No volume of their own | “The databases are not on a volume of their own yet. Backups start once they are.” |
| External databases | not the platform's to back up · “The databases run outside the platform. Back them up where they run.” |
| No backup yet | no backups yet · “The first backup runs at {time}.” · “Moving from another machine? Copy its backups into this claim, then look again.” |
| The settings' dialog | backup settings · back up on a schedule · how often · “every day” · “every 12 hours” · “every 6 hours” · “every week” · “another schedule” · schedule · “A cron schedule, in the cluster's time zone.” · keep · “The newest backups are kept. Older ones are deleted.” · claim · “The claim that holds the backups. Empty: the platform's own.” |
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
| **the last restore** | “Restored from {date}, on {date}.” · “The restore from {date} was refused: {reason} Nothing was changed.”, where {reason} is by the condition's reason “It was made by {version}, which is newer than this platform ({version}).”, “Its version cannot be compared with this platform's.”, “There is no backups' claim to restore from.”, “The backups' claim does not hold it.”, “The backups' claim could not be read.” or “It did not pass the restore's check.” · “The restore from {date} failed: {reason} Restore again.” · “none” |
| The operator's refusals | “refused: {name} was made by {version}, which is newer than this platform ({version}): update the platform first; nothing was changed” · “refused: the version of {name} cannot be compared with this platform's ({version}): to restore it all the same, set zaentrum.io/restore-any-version to {name} and ask again with a new value; nothing was changed” · “refused: there is no set {name} on the claim {claim} (it holds: {newest names}); nothing was changed” · “refused: {name} has no SHA256SUMS; nothing was changed” · “refused: there is no claim {claim} to restore from; nothing was changed”, as today · “refused: the claim {claim} is not bound to a volume yet; nothing was changed” · “refused: the claim {claim} could not be read, so the version of {name} is not known: {reason}; nothing was changed”, where {reason} is the measuring's, “{job} has not ended in 2 minutes”, “the backup {job} runs”, “a backup is about to start” or “the backups' Jobs could not be listed” · {newest names} are up to 10 names joined by “, ”, or “none” · the ending “; nothing was changed” is kept whole however long a {reason} is · while the claim is read: “the restore of {name} starts once the claim {claim} has been read: its version is checked before anything stops” · while something could not be read: “the restore of {name} waits: {why}; it is read again”, where {why} is “the claim {claim} could not be read”, “the measuring runs could not be listed” or “{job} could not be read” |
| The restore's message while it stops the platform | “restoring {name}: stopping the database's clients”, as today, with “; {which clients still run}” where some do · “restoring {name}: waiting for the backup {job} to end” · “restoring {name}: waiting for {job}, which measures the backups' claim, to end” · “restoring {name}: waiting for the backups' claim: the measuring runs could not be listed” |
| Not run by the operator | “This platform is not run by the operator, so its backups cannot be read from here.” |
| Couldn't load | couldn't load the backups · try again |
| The setup checklist, and the first-run page | “Moving from another machine?” · restore from a backup · in `zae setup`, under its last step, where the instance declares `portal.backups`: “moving from another machine? zae backup restore --url {address} lists the backups on its claim, and zae backup restore <name> --url {address} restores one” |
| The first-run page's second form | setup code · claim · “The claim that holds the backups. Empty: the platform's own.” · look for backups · back |
| No claim of that name | “There is no claim {name} beside this platform.” |
| No set on the claim | no backups here · “Copy the old platform's backups into this claim, then look again.” |
| After a restore from the first-run page | “The restore has ended. Sign in with an account of the platform the backup is from.” |

### Words of the storage page

| Where | Text |
|---|---|
| The page | storage · volumes · library · databases · largest titles |
| The volumes | volume · size · used · free · measured · “library” · “databases” · “backups” · “event broker” · “one disk: {volumes}” · “not measured” · measure now |
| The library | packages · originals kept · extras · everything else · “Arrivals, the trash, packages being replaced, the records and their images, and whatever else is on this disk.” |
| The databases | “catalog” · “apps” · “identity” · “portal” |
| The largest titles | title · kind · package · original · total · “movie” · “show” · show more |
| The measuring failed | “The volumes could not be measured.”, with the operator's reason under **details** |
| The catalog did not answer | “The catalog did not answer, so the library's figures are missing.” · try again |
| No title yet | no titles yet · “Scan the library to add some.” |
| Not run by the operator | “This platform is not run by the operator, so its volumes cannot be measured from here.” |
| Couldn't load | couldn't load storage · try again |

### Words of the CLI

| Command | Text |
|---|---|
| `zae portal backups` | “backups of {platform} · {schedule}, the cluster's time · the newest {n} kept · claim {claim}, {free} free” · where `state` says so: “a backup runs” · “the last backup failed: {reason}” · “backups are off” · where `last` is set: “last backup: {name}, {age} ago”, else “no backup yet: the first runs on the schedule” · the columns “NAME”, “MADE”, “SIZE”, “VERSION”, “STATE”, “RESTORE”; a state “whole” or “incomplete”; restore “yes”, “newer”, “not comparable” or “incomplete” |
| `zae portal backups now` | “a backup was asked for” · with `--wait`, where it ends: “a backup was made: {name}, {size}” · “the backup failed: {reason}” |
| `zae portal backups set` | “backups: {on or off} · {schedule} · the newest {n} kept · claim {claim}”, {on or off} “on” or “off”, and {claim} “the platform's own” where the claim is empty |
| `zae backup restore` | without a name: the table of `zae portal backups`, then “restore one with zae backup restore <name> --url {address}” · “This restores {name} into {platform}. The platform goes down for a few minutes. Everything written since {date} is lost. The library's files are not set back.” · “Type the platform's name to go on:” · “the restore was asked for” · “the platform is down while it restores…” · “restored from {name}” · “the restore was refused: {reason}” · “the restore failed: {reason}” · “The platform is back, and this sign-in is gone with the restore. Sign in again with zae login, then run zae portal backups to see how it went.” · on the first run: “setup code (not shown):” · “looking for backups on {claim}…” · the table of `zae portal backups` · “no backup on {claim}: copy the old platform's backups into it, then run this again” |
| `zae portal backups look` | “the backups' claim is being read” · with `--wait`, then what `zae portal backups` prints |
| `zae portal storage measure` | “the volumes are being measured” · with `--wait`, then what `zae portal storage` prints |
| `zae portal storage` | the columns “VOLUME”, “SIZE”, “FREE”, “MEASURED”, a volume named as the storage page names it and measured “{age} ago” or “not measured” · “library: packages {size} · originals kept {size} · extras {size} · everything else {size}”, or where the catalog didn't answer “library: the catalog did not answer, so its figures are missing” · the columns “DATABASE”, “SIZE”, the databases “catalog”, “apps”, “identity”, “portal” · the columns “TITLE”, “KIND”, “TOTAL”, a kind “movie” or “show” |
| `zae machine backup` | “a backup was made: {name}, {size}” · “copied {n} backups to {folder}” · “nothing new to copy” · “{folder} is not a folder this command can write” |
| `zae machine restore` | “copied {n} backups from {folder}” · “no backup in {folder}” · the question of `zae backup restore` · “restored from {name}” · “the platform answers at {address}” · “The platform did not come back in 30 minutes. Run zae machine status.” |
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
| A list past what `--all` reads | “zae: failed: {service} {command}: the list goes on past what --all reads, 1000 pages or 100000 rows; none of it was printed. Narrow the list with its inputs” · where rows were printed already: “what was printed is not the whole list” in place of “none of it was printed” |
| An answer past what `zae` reads | “zae: failed: {service} {command}: the answer is larger than {size}, the most zae reads of an answer that is no file; none of it was printed” |
| An event past what `zae` reads | “zae: failed: {service} {command}: an event of its stream is larger than {size}, the most zae reads of one; the stream was closed” |
| A stream that ends at once | “zae: failed: {service} {command}: its stream ended {n} times in a row before it sent an event; zae stops opening it” |
| A placeholder's value refused | “zae: usage: {input} cannot be empty, . or ..” |
| A declared list, after its rows | where the page names a total: “{n} of {total}” · where there are more and no total: “more: --all lists them all” |
| A secret asked for | “{name} (not shown):” |
| `zae doctor` without a sign-in | “{n} declared checks: run them with --sign-in” |
| A declared check | as `zae doctor`'s own, with “skipped: {role} only” where the person lacks the role, and an addon's failure as a warning |

The lines of a declared command are sentences of its `output` (section How
an answer is shown): {size} and {free} are written in the format `bytes`,
{age} in `age` and a date in `date`, and the words of a value, “on”, “whole”
or “show”, are its `values`.
