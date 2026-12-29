# Backups and restoring

The operator backs up the platform's databases every night and restores them on
request. This page: where the backups are, how to restore one, how to undo an
update, and what you have to keep yourself.

## What your version has

| Part | v0.6.9 | Builds of `main` ([channel `edge`](./releases.md#the-channels)) |
|---|---|---|
| Nightly backups, **back up now** and restore through the resource | yes | yes |
| A backup before an update | yes | yes |
| The **backups** page, `/portal/backups` | no | yes |
| `zae portal backups` and `zae backup restore` | no | yes |
| Restore into another install without the old install's Secrets | no | yes |
| A [time zone](#the-schedules-time-zone) for the schedule | no | yes |
| [Sets held back](#which-sets-are-kept) that an undone update or a failed restore still needs | no | yes |

`zae backup restore` is not in a released `zae` yet: build `zae` from `main`.
The `zae` commands on this page need `zae login --url https://zaentrum.example.org`
first.

## What a backup holds

One backup is one folder, a **set**, named after the moment it began, in UTC:
`2026-10-04T00-00-05Z`.

| File | Holds |
|---|---|
| `katalog.dump` | the catalog |
| `chino.dump` | watch progress, history, watchlists, likes |
| `keycloak.dump` | accounts, password hashes, roles, sign-in clients |
| `portal.dump` | the portal's registry, addons, invites, notices, alerts |
| `globals.sql` | the database roles |
| `backup.json` | the version that made the set, the resource's settings, the names of the Secrets it needs, the addons |
| `SHA256SUMS` | the checksums a restore checks first |

It does **not** hold your library's files. See
[the library](#the-librarys-files).

There are no backups with `databases.mode: external`: back that database up
yourself. While the bundled database is still on an `emptyDir`
(`DatabasePersistent` says `EmptyDir`), backups are off unless you set
`backup.enabled: true`. Better also
[move it to a claim](./operator.md#specstorage).

## Settings

Backups are on by default on every new install. Change them under
`spec.backup`:

| Field | Default | Meaning |
|---|---|---|
| `enabled` | on, where the database is on a claim | switches the backups |
| `schedule` | `@daily` | a cron schedule, read in `timeZone` |
| `timeZone` | the zone of the cluster's controller manager | [the zone the schedule is read in](#the-schedules-time-zone). Builds of `main` |
| `retention` | `7` | how many of the platform's own sets are kept, newest first. In builds of `main` [some are kept longer](#which-sets-are-kept) |
| `size` | `5Gi` | size of the claim `backups` ([how much it needs](#how-big-the-claim-has-to-be)) |
| `className` | the database's StorageClass | StorageClass of that claim. Set it at install: the class of an existing claim cannot change |
| `claimName` | — | a claim of your own instead |

The same settings are on the backups page under **settings**, and in
`zae portal backups set --url https://zaentrum.example.org` with `--enabled`,
`--schedule`, `--keep` and `--claim`. `timeZone` is set in the resource alone.

### The schedule's time zone

In builds of `main`. `timeZone` is a name of the time zone database, such as
`Europe/Zurich` or `UTC`:

```sh
kubectl -n zaentrum patch zaentrum zaentrum --type merge \
  -p '{"spec":{"backup":{"timeZone":"Europe/Zurich"}}}'
```

The schedule then runs at that zone's time, summer time included. Around the
two changes of the clocks, a schedule that runs once a day at a time inside the
changed hour (in `Europe/Zurich`, from 02:00 to 02:59) behaves like this:

| Change | Such a time | Backups |
|---|---|---|
| autumn, the clocks go back | comes twice | two that night |
| spring, the clocks go forward | does not exist | none that night |

`@daily`, at midnight, is not affected there.

The status then says what holds:

| Field of `status.backup` | Says |
|---|---|
| `schedule` | the schedule that runs |
| `timeZone` | the zone the schedule is read in |
| `nextRun` | when the schedule is next due, in UTC. An `@every` schedule has none |
| `timeZoneRefused` | why `spec.backup.timeZone` is not the zone above |

A name the database does not hold, `Local`, a zone beside a schedule that names
one itself (`TZ=`, `CRON_TZ=`) and a name the cluster refuses leave the schedule
and zone as they were, and `timeZoneRefused` says why. Where there is no CronJob
yet, the schedule runs without a zone.

The backups page shows the schedule that runs, with its zone beside the time
(`every day at 00:00, Europe/Zurich`; “every 12 hours”, “every 6 hours” and
“every week” name no time and no zone), **next backup** in the browser's time
zone and, for a refused zone, **time zone** `refused` with the operator's words
under **details**. `zae portal backups` prints the same schedule with its zone,
the next backup in the terminal's time zone and the reason of a refusal. A
schedule that names its own zone is shown with that one, an `@every` schedule
with none. Where the status names no zone, the time is the cluster's; where it
names no schedule, as with backups switched off, the one of the resource is
shown.

While a zone is refused and the CronJob already exists, the CronJob keeps the
earlier schedule and zone, and `status.backup.schedule` and `timeZone` name
them. Where the resource asks for another schedule by then, the page shows it
as **waiting schedule** and `zae portal backups` prints it as such. The settings
keep editing the one the resource asks for. The exception is a cluster whose
CronJobs take no time zone at all: there the new schedule runs, in the
cluster's zone.

### Which sets are kept

v0.6.9 keeps the newest `retention` sets on the claim, whoever made them, and
removes the rest after each backup.

Builds of `main` keep the platform's own newest `retention` sets, and hold these
back however old they are:

| Reason | The set | For how long |
|---|---|---|
| `OtherInstallation` | another installation made it | until you delete it |
| `UnknownMaker` | nothing says who made it: no `backup.json`, or one that cannot be read | until you delete it |
| `BeforeFailedRestore` | made before a restore that ended `Failed` | [see there](#after-a-failed-restore) |
| `BeforeVersionChange` | the newest one before an update, or before an update was undone | 30 days from when it was made |

Sets of the first three kinds take no place in `retention`.

Which sets are held, and why:

```sh
kubectl -n zaentrum get zaentrum zaentrum \
  -o jsonpath='{range .status.backup.held[*]}{.name}{"  "}{.reason}{"\n"}{end}'
```

The command lists the first 25, and one for a failed restore; the `Backup`
condition counts them all.

To delete one by hand, follow
[the operator's README](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/README.md#backups-of-the-bundled-postgres-specbackup),
"Delete a dump by hand".

### How big the claim has to be

In builds of `main`, count these sets, and multiply by the size of one:

| Sets | With the defaults |
|---|---|
| `retention` | 7 |
| one for each update of the last 30 days | 3, with an update every ten days |
| the one being written | 1 |
| after a failed restore: as many again as there were when it failed | 10 |

So 11 sets, and 21 after a failed restore. Each further restore that fails adds
the sets made since the one before. If restores fail less than 30 days apart,
these add up, also with a good restore in between. If you ever said that the
databases are good ([below](#after-a-failed-restore)), say so again after each
later restore that fails, even if you then restored a good set. Otherwise all
sets from before it stay and add up.

### When the claim is full

Nothing is removed to make room. The backup fails, and the `Backup` condition
([above](#see-what-there-is)) says how many bytes were free and how many sets are
held back. Make the claim bigger, if its StorageClass allows it, or delete sets
you do not need. Saying that the databases are good ([below](#after-a-failed-restore))
frees nothing here: sets are removed only after a backup that succeeded.

## Keep the backups on other storage

By default the backups use the same StorageClass as the database. If both are
on one disk, a dead disk takes both.

1. Make a claim on other storage.

   ```yaml
   apiVersion: v1
   kind: PersistentVolumeClaim
   metadata:
     name: backups-elsewhere
     namespace: zaentrum
   spec:
     accessModes: [ReadWriteOnce]
     storageClassName: other-storage     # a class on another disk or server
     resources: { requests: { storage: 5Gi } }
   ```

2. Name it in the resource.

   ```sh
   kubectl -n zaentrum patch zaentrum zaentrum --type merge \
     -p '{"spec":{"backup":{"claimName":"backups-elsewhere"}}}'
   ```

3. Back up now, and check that a set appears.

The sets made before stay on the claim `backups`, which the operator never
removes. To bring one over:

1. On v0.6.9, [raise `retention`](#keep-more-sets) first: the next backup keeps
   only that many sets on the new claim, the older ones you bring included. In
   builds of `main` this holds for the platform's own sets; those of another
   installation, and those without a `backup.json`, stay until you delete them.
2. [Copy it out](./moving.md#copy-a-set-out) and into the new claim. `claimName`
   in `sets.yaml` is `backups` to copy out, `backups-elsewhere` to copy in.

The backup job runs as user and group `65532` (on OpenShift: a user from the
namespace's range), so the volume has to be writable by it.

### On one machine

In the [one-container install](./self-hosting.md#a-one-command-appliance) the
backups lie in the same Docker volume as the database. Copy them off the
machine:

```sh
dumps=$(docker exec zaentrum sh -c 'echo /var/lib/rancher/k3s/storage/pvc-*_zaentrum_backups')
docker cp zaentrum:"$dumps"/. ./zaentrum-backups/
```

If the platform you would restore into runs v0.6.9, keep the platform's Secrets
with them ([below](#what-a-backup-does-not-hold)); run that command through
`docker exec zaentrum`.

How to put a copied set back into a one-container install is not documented
yet.

## Back up now

On the backups page: **back up now**. Or:

```sh
zae portal backups now --wait --url https://zaentrum.example.org
```

Or through the resource, with a new value each time:

```sh
kubectl -n zaentrum annotate zaentrum zaentrum --overwrite \
  zaentrum.io/backup-request="$(date +%s)"
```

## See what there is

On the backups page, or with
`zae portal backups --url https://zaentrum.example.org`, or:

```sh
kubectl -n zaentrum get zaentrum zaentrum -o jsonpath='{range .status.backup.sets[*]}{.name}{"  "}{.version}{"  "}{.versionRule}{"\n"}{end}'
```

Whether the last backup worked:

```sh
kubectl -n zaentrum get zaentrum zaentrum \
  -o jsonpath='{.status.conditions[?(@.type=="Backup")].message}'; echo
```

A failed or old backup also raises [an alert](./mail-and-alerts.md#alerts).

## Restore

A restore replaces every database with the set's. **What was written after the
backup is gone.** The platform is down while it runs.

A restore makes no backup first. If one ends `Failed` on v0.6.9,
[keep more sets](#keep-more-sets) at once, until a restore succeeds, so that the
nightly backups don't push out the set you need. Builds of `main`
[hold the sets back themselves](#after-a-failed-restore).

1. Pick a set from the list above.
2. Ask for the restore, with one of these:
   - **Backups page:** **restore** in the set's row, then type the platform's
     name.
   - **`zae`:** `zae login --url https://zaentrum.example.org` as an admin,
     then `zae backup restore <set> --url https://zaentrum.example.org`
     (without a set it lists them).
   - **Resource:** this works even when nobody can sign in.

     ```sh
     kubectl -n zaentrum annotate zaentrum zaentrum --overwrite \
       zaentrum.io/restore-request=2026-10-04T00-00-05Z
     ```

3. Watch it.

   ```sh
   kubectl -n zaentrum get zaentrum zaentrum -o jsonpath='{.status.backup.restore}'; echo
   ```

   This is your restore only when `request` is the value you set. While yours
   waits, it still shows the restore before it, and the `Restore` condition says
   what it waits for:

   ```sh
   kubectl -n zaentrum get zaentrum zaentrum \
     -o jsonpath='{.status.conditions[?(@.type=="Restore")].message}'; echo
   ```

| Result | Meaning |
|---|---|
| `Stopping`, `Running` | in progress |
| `Succeeded` | restored |
| `Refused` | nothing was changed; the message says why |
| `Failed` | part of it may be restored; the message says what. Restore again |

To run the same set again, give the request a new value:
`2026-10-04T00-00-05Z#2`.

### After a failed restore

In builds of `main`. The databases may be partly restored, so the backups made
from then on may be worth nothing. The sets made **before** the failure are held
back, and take no place in `retention`; those made after it are pruned as usual.

| Then | The sets made before the failure |
|---|---|
| nothing | stay |
| you restore one made before the first failure, and it succeeds | stay 30 more days, and until `retention` new sets were made |
| you restore a set made after the failure, and it succeeds | stay: that set may be worth nothing |
| you say the databases are good as they are | the others beyond `retention` go, one with each backup. Up to three sets stay: the newest before the first failure, before the first failure after an earlier annotation, and before the last one. They stay until such a restore succeeds or you delete them. |
| another restore fails | stay, and so do those made between the two |

Restore again if you can: a set **older** than the time this prints, not the
newest in the list. After several failures it prints two times: take a set
older than the second, the first failure's. A set taken while an earlier
failure's half-restored databases were in place counts as good for the operator;
choose by what you know of it.

```sh
kubectl -n zaentrum get zaentrum zaentrum \
  -o jsonpath='{.status.backup.pruningHeld.since}{"  "}{.status.backup.pruningHeld.firstSince}'; echo
```

If the databases are good as they are, say so with the first of these times:

```sh
kubectl -n zaentrum annotate zaentrum zaentrum --overwrite \
  zaentrum.io/backup-pruning-resume=2026-10-04T09:12:00Z
```

Say so again after each later restore that fails, even if you then restored a
good set. Otherwise all sets from before it stay and add up.

If your last restore had already failed when you updated to such a build, the
sets you still have from before that restore are held from then on.

Apply the new CRD together with the operator. With an older CRD the hold is lost
as soon as another restore is asked for, and the next backup removes the sets.

### Which sets can be restored

| The set's version | The platform's version | Restore |
|---|---|---|
| a release | the same or newer | runs |
| a release | older | refused. Update the platform first |
| `latest` or another tag | the same tag | runs |
| anything else, or no `backup.json` | | refused, unless you allow it |

To allow a set whose version cannot be compared:

```sh
kubectl -n zaentrum annotate zaentrum zaentrum --overwrite \
  zaentrum.io/restore-any-version=2026-10-04T00-00-05Z \
  zaentrum.io/restore-request=2026-10-04T00-00-05Z#2
```

On the backups page this is a checkbox; in `zae`, `--any-version`. It never
allows a set of a newer release.

### Signing in afterwards

Accounts and passwords are those of the set. On builds of `main` the restore
also gives the platform's own accounts (the identity provider's admin, and the
first administrator and demo user while nobody has changed their password) this
install's Secrets. Read the restore's message: it names every account that
keeps the set's password.

### Automations afterwards

In no release yet. After the platform's own restore every
[automation](./automations.md) is paused and every run that was under way is
stopped, so nothing is done twice. On the backups page, under **the last
restore**, **resume automations** lists them with who approved each and when, and
lets them go on. An approval withdrawn after the set was made is back: withdraw
it again on the automation's page first.

### Files put back as they were

In no release yet. The platform can't tell that the databases' files were put
back from a volume snapshot, or from the database server's own base backup. A
run would go on from its old log and call again what was done already. So switch
automations off **before** you put the files back:

```sh
kubectl -n zaentrum patch zaentrum zaentrum --type merge \
  -p '{"spec":{"automations":{"enabled":false}}}'
```

The resource is not in the database, so they stay off. While they are off, the
runs in the restored database are stopped. No automation is paused for you: open
`/portal/automations`, pause or withdraw what should not run, then switch on
again.

If you put back the data alone, into the tables as they stand, the same holds.
Do one thing more before you switch on: run `DELETE FROM automation_home;` in
the `portal` database. The platform then treats it as a restore and pauses every
automation.

## Undo an update

These steps are for a cluster, with an install that runs releases
(`vX.Y.Z`). An install on `latest` has no earlier version to go back to.

While backups are on, the operator makes a backup before it moves the platform
to another version. It waits for it for 30 minutes at most. A failed backup
does not stop the update, so check: the `Backup` condition
([above](#see-what-there-is)) should end with
`made before the update to vX.Y.Z`.

Going back means the old version **and** the backup from before the update.
Everything written since that backup is lost.

1. Find that set: the newest one of the **old** version in the list. Note its
   name.
2. **[Keep more sets](#keep-more-sets) first**, if you run v0.6.9, or if step 3
   installs an operator older than the builds of `main`: such an operator keeps
   only the newest `retention` sets and removes the others with its first backup,
   the ones held back too. Set it higher than the number of sets kept, which the
   `Backup` condition says; the list shows only the newest 30. A newer
   operator that stays holds the set from before the update for 30 days.
3. If you also updated the operator, install the earlier release's operator:
   the [operator and the release go together](./releases.md#the-operator-and-the-release-go-together).
4. Pin the old version.

   ```sh
   kubectl -n zaentrum patch zaentrum zaentrum --type merge \
     -p '{"spec":{"version":"vX.Y.Z"}}'
   ```

5. Wait until the old version is the one that runs. The operator first backs up
   the newer one, which can take up to 35 minutes.

   ```sh
   kubectl -n zaentrum get zaentrum zaentrum -o jsonpath='{.status.currentVersion}'; echo
   ```

6. Restore the set from step 1 through the resource. The old services may not
   start on the newer databases, so the page and `zae` may not answer.

   ```sh
   kubectl -n zaentrum annotate zaentrum zaentrum --overwrite \
     zaentrum.io/restore-request=2026-10-04T00-00-05Z
   ```

   [Watch it](#restore) as above.

### Keep more sets

```sh
kubectl -n zaentrum patch zaentrum zaentrum --type merge \
  -p '{"spec":{"backup":{"retention":30}}}'
```

Set it higher than the number of sets kept now, which the `Backup` condition
says (the list shows only the newest 30). Set it back once you are done.

## What a backup does not hold

**The platform's Secrets:** `zaentrum-db`, `zaentrum-keycloak`,
`zaentrum-keycloak-admin`, `zaentrum-demo-user`, `zaentrum-people` and
`zaentrum-stream-signing`.

| Restoring into | which runs v0.6.9 | which runs a build of `main` |
|---|---|---|
| the install that made the set | not needed | not needed |
| another install | **needed** | not needed |

They go only onto a **new** install, after its namespace exists and before its
resource does, without `ownerReferences`, `uid` and `resourceVersion`
([moving](./moving.md#on-the-new-platform)). Never apply them to a running
platform: its database keeps its own password, and the platform would be locked
out.

To keep them, somewhere as safe as the sets:

```sh
kubectl -n zaentrum get secret zaentrum-db zaentrum-keycloak zaentrum-keycloak-admin \
  zaentrum-demo-user zaentrum-people zaentrum-stream-signing -o yaml > zaentrum-secrets.yaml
```

**Secrets you made yourself:** the certificate (`spec.tls`), the mail server's
password, `katalog-tmdb`, `zaentrum-feedback`. Keep your own copy of each.
`backup.json` lists their names, never their values.

**Also not in a set:** the library's files, addons' own data, and what the
event broker and the cache hold. The platform makes the last two again.

## The library's files

The platform does not back up your files. Use the tools of the storage they are
on, and copy the whole `media` volume. You may leave out these folders:

- `.work/trash`
- `.work/staging`
- `.work/inbox`
- `.work/quarantine`

If you use [further volumes](./operator.md#specstorage) for libraries, copy
those too.

Files alone are not enough:

| | Files (`v2` [layout](./library/README.md)) | A backup set |
|---|---|---|
| Titles, texts, images, people | as records beside the files | yes |
| Accounts and passwords | no | yes |
| Watch progress, history, watchlists, likes | no | yes |
| Portal registry, invites, notices | no | yes |
| Age ratings, locked fields, holds, track languages set by hand, chosen subtitle default | no | yes |
| Catalog settings and rules, the log of deletions | no | yes |

The platform has no command that rebuilds the catalog from the records, and a
library in the older `legacy` layout has no records at all. So the catalog
comes back from a set.

See also: [moving to another machine](./moving.md) ·
[mail and alerts](./mail-and-alerts.md) ·
[the operator's README](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/README.md#backups-of-the-bundled-postgres-specbackup)
