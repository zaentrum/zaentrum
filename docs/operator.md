# Running Zaentrum with the operator

The Zaentrum operator is a Kubernetes controller that turns a single `Zaentrum`
custom resource into the whole platform — the catalog core, the media pipeline,
the per-product streaming backends, the web/mobile/TV clients, the bundled
Postgres/Valkey/Kafka, and OIDC (roughly 16 services). You declare the platform
you want in one CR; the operator reconciles it and reports progress on the CR
status.

## What the operator is, and why

The operator renders the **entire platform from one canonical Helm chart**
(`operator/platform/chart`) that is `go:embed`-ed into the operator image. The
chart values map 1:1 onto the `Zaentrum` CR spec (see the comments in
[`values.yaml`](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/platform/chart/values.yaml)), so the CR *is* the
values file. On every reconcile the operator:

1. Reads the `Zaentrum` CR (CRD `zaentrums.zaentrum.io`, apiVersion
   `zaentrum.io/v1alpha1`, kind `Zaentrum`, namespace-scoped).
2. Builds chart values from the spec and renders the embedded chart as a pure
   template engine (client-side render — not `helm install`).
3. Applies every rendered object via **server-side apply (SSA)**, so it owns the
   fields it manages and continually corrects drift.
4. Writes back `status` — `phase`, `currentVersion`, `availableUpdate`, and a
   per-Deployment `components[]` list of `ready`/`image` — so you can watch the
   rollout converge.

Because the chart is embedded in the operator image, this is also the **day-2**
control loop: it reconciles on CR changes and on a resync interval, keeps the
declared replica counts (a raw `Deployment` edit is reverted on the next pass),
and follows the configured release `channel`: `stable` names the newest
release, `edge` the moving `latest` ([releases](./releases.md#the-channels)). A
new install starts on what its channel serves. With `spec.update.mode: manual`
(the default) an install then keeps the version it runs and surfaces the next
one on `status.availableUpdate`; with `auto` it rolls to it itself. On every
reconcile the operator also resolves each `ghcr.io/zaentrum/*` image to the
digest of the tag it renders, so a newly published image rolls on its own where
that tag moves — `latest`, on `edge` — while a release's tag never does.

> **A chart change is not a live change.** The chart ships *inside* the operator
> image. Editing `operator/platform/chart/**` has no effect until the operator
> image is rebuilt and the operator is rolled. See [updating.md](./updating.md).

The same CR is the unit of configuration in every deploy topology — the
all-in-one appliance, self-host on your own cluster (see
[self-hosting.md](./self-hosting.md)), and the reference demo (see
[reference-demo.md](./reference-demo.md)). The portal's operator console
(`/portal/operator`) and the [`zae`](#updating-from-the-command-line) CLI read and
write this CR.

## Install

Installing the operator applies its manifest bundle — the CRD, the cluster
RBAC, and the controller-manager Deployment into the `zaentrum-operator-system`
namespace. This is a one-time, **cluster-admin bootstrap** step (see
[prerequisites.md](./prerequisites.md) for cluster requirements).

```bash
# a release's operator, for the stable channel (the default):
oc apply -f https://github.com/zaentrum/zaentrum-operator/releases/latest/download/operator-install.yaml
# or the newest build of main, for edge:
#   oc apply -f https://raw.githubusercontent.com/zaentrum/zaentrum-operator/main/deploy/operator-install.yaml
```

(`kubectl apply -f` the same URL on a plain Kubernetes cluster.) A release's manifest pins the
controller to `ghcr.io/zaentrum/operator:vX.Y.Z` (`…/releases/download/vX.Y.Z/…` is that one
release); main's pins an immutable `ghcr.io/zaentrum/operator:sha-<commit>`. Either way an
install is reproducible and rolling back is applying the previous manifest. On OpenShift or
any OLM cluster, the OLM bundle is the alternative — see
[the bundle](https://github.com/zaentrum/zaentrum-operator/tree/main/operator/bundle).

This creates, from [`deploy/operator-install.yaml`](https://github.com/zaentrum/zaentrum-operator/blob/main/deploy/operator-install.yaml):

| Object | Name | Purpose |
|---|---|---|
| `Namespace` | `zaentrum-operator-system` | Where the controller runs. |
| `CustomResourceDefinition` | `zaentrums.zaentrum.io` | The `Zaentrum` CR type (shortName `stb`). |
| `CustomResourceDefinition` | `zaentrumaddons.zaentrum.io` | The `ZaentrumAddon` type (shortName `zaddon`): one addon chart per resource — see [addon charts](extending/charts.md). |
| `ServiceAccount` | `zaentrum-operator-controller-manager` | The controller identity. |
| `ClusterRole` / `ClusterRoleBinding` | `zaentrum-operator-manager-role` | Manage namespaces, Deployments, Services, ConfigMaps, Secrets, ServiceAccounts, PVCs, Jobs, Ingresses, OpenShift Routes, Roles/RoleBindings, `zaentrums` and `zaentrumaddons`. |
| `ClusterRole` / `ClusterRoleBinding` | `zaentrum-operator-leader-election-role` | Leader-election leases + events. |
| `Deployment` | `zaentrum-operator-controller-manager` | The controller (`/manager --leader-elect`, image `ghcr.io/zaentrum/operator:<tag>`). |

Confirm the controller is running:

```bash
oc -n zaentrum-operator-system rollout status deploy/zaentrum-operator-controller-manager
oc -n zaentrum-operator-system get pods
```

Then create a namespace for the platform and apply a `Zaentrum` CR into it
(examples below). Watch it converge with the printer columns from the CRD:

```bash
kubectl -n zaentrum get zaentrum -w
# NAME       PHASE         VERSION   HOST                AGE
# zaentrum   Reconciling   latest    zaentrum.localhost   30s
# zaentrum   Ready         latest    zaentrum.localhost   3m
```

## Zaentrum CR spec reference

Every field of `spec` (authoritative source:
[`operator/api/v1alpha1/zaentrum_types.go`](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/api/v1alpha1/zaentrum_types.go)).
Defaults are the CRD-embedded defaults; a self-host deployment can leave most of
them unset.

### Top level

| Field | Type | Default | Meaning |
|---|---|---|---|
| `spec.version` | string | `latest` | Image tag applied to **every** `ghcr.io/zaentrum/*` image. |
| `spec.channel` | enum `stable` \| `edge` | `stable` | Release train: `stable` serves the newest release, `edge` serves `latest` ([releases](./releases.md#the-channels)). |
| `spec.hostname` | string | `zaentrum.localhost` | The single public host: OIDC issuer host + ingress/route host + Keycloak `KC_HOSTNAME`. |
| `spec.partOf` | string | the namespace | `app.kubernetes.io/part-of` label value on all workloads. |
| `spec.imagePullSecrets` | []string | `[]` | Pull secret names added to every workload (private registries; empty for public ghcr). |
| `spec.replicas` | map[string]int32 | `{}` | Per-Deployment replica overrides by name, e.g. `{"chino-api": 2, "katalog-api": 3}`. Unlisted app services stay at 1. Stateful backers (postgres/valkey/kafka/keycloak) are **not** scalable this way. Set from the portal operator console; the operator reconciles it so the change persists. |
| `spec.eventStreaming` | object | `mode: bundled` | The Kafka the platform uses. `mode: external` renders no broker and needs `bootstrap`, with `certSecret` (a Secret with `user.crt`, `user.key`, `ca.crt` for mTLS; empty: plaintext), `topicPrefix` (default `stube.`) and `groupPrefix` (default empty, before every consumer group's name; changing it on a running install re-reads what the topics retain). A broker that creates no topic by itself needs the [extras' topics and the fact topics](./extending/events.md#connecting) made first. portal-api's group for automations is `portal-automations` after the `groupPrefix`, which the operator hands it in `PORTAL_AUTOMATIONS_GROUP` (in no release yet). |
| `spec.pipeline` | object | `encoder: gpu` | How the media pipeline (`features.pipeline`) encodes and packages: `encoder` `gpu` \| `cpu`, `ladder`, `extraLadder`, `segmentSeconds` (1–30), `surroundAudio` `off` \| `eac3` \| `ac3`, `hlsSubtitles` (default `false`), `preferredLanguages`. An empty field leaves the worker's own default. |
| `spec.liveWorker` | object | `enabled: false` | The service that makes chino-stream's live encodes: `enabled`, `mode` `off` (default) \| `shadow` \| `on`, `slots.gpu` (default 4) and `slots.cpu` (default 2), `resources`, and `gpu.enabled` (default `true`), `gpu.nodeSelector`, `gpu.tolerations`. |
| `spec.vpn` | object | — | The platform's VPN, which addons assign pods to; no platform pod uses it. `proxy`, a `socks5://` or `socks5h://` URL with host and port and no credentials, and `clusterCIDRs`, the cluster's pod and service networks, required with a proxy. Without a proxy an addon that asks for the VPN is refused. |

### `spec.identity` — OIDC

| Field | Type | Default | Meaning |
|---|---|---|---|
| `identity.mode` | enum `bundled` \| `external` | `bundled` | `bundled` ships in-cluster Keycloak + the `zaentrum` realm import; `external` uses your own OIDC provider — services validate its tokens directly — and does not render Keycloak. The CRD accepts no other value: `broker` ([ADR-0007](./adr/0007-identity-modes.md)) is not built. |
| `identity.issuer` | string | — | Explicit public issuer URL. Empty → derived as `<scheme>://<hostname>/auth/realms/zaentrum`, in `external` mode too (it is not rejected), so set it there. |
| `identity.issuerScheme` | enum `http` \| `https` | `http` | Scheme of the derived issuer + Keycloak `KC_HOSTNAME`. Use `https` when TLS is terminated at the edge — needed for any host but a `localhost` name, where plain http cannot sign in. |
| `identity.clientId` | string | `chino-web` | Public OIDC client id the web SPA authenticates as. |
| `identity.tvClientId` | string | — | Public client the TV apps sign in through, with the device authorization grant and PKCE (S256); chino-api advertises it in `/api/config`. Empty: the bundled realm's `chino-tv` with `bundled`, chino-api's own default `chino` with `external`. |
| `identity.mobileClientId` | string | — | Public client the phone and tablet apps sign in through: the authorization code with PKCE (S256) in the system browser, returning to a redirect URI of the app's ([sign-in redirects](#sign-in-redirects)); chino-api advertises it in `/api/config` (`oidcClientId.mobile`). Empty: the bundled realm's `chino-mobile` with `bundled`, chino-api's own default `chino` with `external`. |
| `identity.mobileRedirectUris` | []string | `[]` | Redirect URIs of phone and tablet apps, at most 8, each an app's id and `:/oauth/callback` and at most 255 characters; chino-api names them in `/api/config` (`oidcRedirectUris.mobile`). With the bundled realm's `chino-mobile`: a fork's, which the operator registers beside the published app's two. With `external`, or a client of your own in `mobileClientId`: what is registered at that client, and nothing else is named. The resource and the chart refuse anything else: a web address, a wildcard, a name without a dot. |
| `identity.audience` | string | `chino` | Expected token audience services validate against. |
| `identity.loginTheme` | string | — (Keycloak default) | Bundled Keycloak login theme name (the demo uses `zaentrum`). |
| `identity.exposeAdminConsole` | bool | `false` | Publish the bundled Keycloak's admin console and admin API on the public host, under `/auth/admin` (the Ingress or Routes then send `/auth` whole to Keycloak). Off: the public host routes only what people sign in through — `/auth/realms` (the login and account pages, the OIDC endpoints) and `/auth/resources` — and the console answers only through a port-forward, at `http://localhost:8080/auth/admin/` after `kubectl port-forward svc/keycloak 8080:80` ([the admin console](./self-hosting.md#the-admin-console)). |

#### Sign-in redirects

With bundled identity, a sign-in returns only to the platform's own origins, derived
from `hostname` and the routing: the public URL — with plain `http` beside it where
OpenShift Routes serve the host, and `https://<routing.hosts.chino>` for `chino-web` in
subdomains routing. `chino-web` returns to `<origin>/auth/callback`; the portal and the
catalog consoles (`zaentrum-web`) to `<origin>/portal/`, `/katalog/` and
`/katalog-manage/`, each followed by `auth/callback`; the phone and tablet apps (`chino-mobile`)
to `io.github.zaentrum.chino:/oauth/callback`, the published app's own, to
`cloud.nalet.chino:/oauth/callback`, which every build returned to before, and to those
of `identity.mobileRedirectUris`; the TV app signs in with the device grant, and `zae`
keeps its loopback redirects. Web origins are those origins; signed out, `chino-web` returns to the bare
origin, the portal and the consoles to their base paths.

A new realm imports those lists. On a realm that exists the operator runs a realm Job
(`zaentrum-realm-<suffix>`) that writes exactly those lists into these clients whenever
they change, and once a day besides; it changes nothing else of a client and no other
client, and the `RealmConfigured` condition reports its last run. So the wildcard (`*`)
redirect URIs and web origins an earlier import gave `zaentrum-web`, `chino-web` and
`chino-mobile` are replaced — and so is a redirect added to these clients by hand. A
client served from any other address needs a client of its own in the realm, made in the
[admin console](./self-hosting.md#the-admin-console), with the audience the services
validate (`identity.audience`).

A phone app signs in through its own redirect URI, its app id and `:/oauth/callback`,
where `/api/config` names it, and through `cloud.nalet.chino:/oauth/callback` where it
doesn't. With bundled identity chino-api names a URI only once the realm has it: once the
realm Job of the render that registers it has succeeded. So it is on a new install too,
as the import skips a realm that exists, and after a restore, which brings back the realm
of its dump; until then the apps sign in through the earlier URI. With an external
provider, or a client of your own, chino-api names what `identity.mobileRedirectUris`
lists, at once: register a URI at the client first, then list it, the published app's
own, `io.github.zaentrum.chino:/oauth/callback`, among them. To take one away, take it
off the list first, and off the client once chino-api runs without it.

### `spec.features`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `features.kafka` | bool | `true` | Run the bundled single-node KRaft broker (`kafka:9092`, PLAINTEXT). |
| `features.gpu` | bool | `false` | Enable hardware (NVENC) transcoding on the stream plane (needs a GPU node + device plugin). |
| `features.pipeline` | bool | `false` | Enable the media pipeline (analyzer / packager / transcoder / katalog-ingest). |

### `spec.storage`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `storage.mediaSize` | quantity | `50Gi` | Size of the media library PVC. |
| `storage.className` | string | cluster default | Optional StorageClass for platform PVCs. |
| `storage.mediaAccessMode` | `ReadWriteOnce` \| `ReadWriteMany` | `ReadWriteOnce` | Access mode of the `media` PVC the chart makes. `ReadWriteOnce` fits one node and node-local storage; `ReadWriteMany` is for storage that several nodes share (NFS, CephFS). |
| `storage.provisionMedia` | \*bool | `true` | Whether the chart creates the `media` PVC. Set `false` when an external PV backs it (e.g. an NFS export). |
| `storage.libraryVolumes[]` | list | `[]` | [Further volumes for libraries](#further-volumes-for-libraries). Since v0.7.0. |
| `storage.kafkaPvc` | string | `""` | Name of a **pre-created** PVC to back the bundled Kafka log dir so **topics survive a pod restart/reschedule**. Empty → ephemeral `emptyDir`. |
| `storage.kafkaNode` | string | `""` | Pin the bundled Kafka broker to a node (`kubernetes.io/hostname`). Required when `kafkaPvc` is a node-local volume. Empty → unpinned. |
| `storage.postgres.size` | quantity | `10Gi` | Size of the claim made for the bundled Postgres (`databases.mode` `perApp` or `single`), `postgres-data`, `ReadWriteOnce`. |
| `storage.postgres.className` | string | `storage.className`, else cluster default | StorageClass of that claim. |
| `storage.postgres.claimName` | string | `""` | An existing PersistentVolumeClaim to keep the data on instead; none is created then. |
| `storage.postgres.migrate` | bool | `false` | Move a database that lives anywhere else — on the `emptyDir` an install from before the claim runs on, or on another claim — onto the claim: a Job copies every database into it from the running Postgres, and only once the copy has succeeded does the Postgres switch over. Without it the operator never moves the database, since a Postgres started on a new volume starts empty. |

> Bundled Kafka defaults to `emptyDir`, so **topics are lost on a broker
> restart** unless `storage.kafkaPvc` is set. Topics auto-create and
> katalog-manager retries transient produce errors, so the pipeline self-heals;
> setting `kafkaPvc` (+ `kafkaNode` for node-local volumes) makes it durable.
> Switching an existing broker from `emptyDir` to a PVC is a known trap — see
> [troubleshooting.md](./troubleshooting.md).

> The bundled Postgres of a **new install** starts on its claim, so users, watch
> state and the catalog outlive the pod. Where its data is, though, is read from
> the running Postgres before every render, and one that already runs elsewhere —
> on an `emptyDir`, as the chart had it before, or on another claim — stays there
> until `storage.postgres.migrate` copies it over. The `DatabasePersistent`
> condition says which: `OnClaim` (True) on its claim; `EmptyDir` or `OtherClaim`
> (False) where it ran before; `Migrating` (False) while the copy runs; `Migrated`
> (True) once the copy succeeded, as the Postgres switches; `MigrationFailed`
> (False), with the reason, when the copy failed and the Postgres stays.
> Writes made while it copies, until the switch, are not carried across — see
> [the bundled Postgres](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/README.md#the-bundled-postgres-keeps-its-data-specstoragepostgres)
> in the operator's README. With `databases.mode: external` there is no claim,
> no copy and no condition.

#### Further volumes for libraries

Since v0.7.0. Up to 8 volumes beside `media`, on
which the catalog may keep a library's folders.

| Field | Meaning |
|---|---|
| `storage.libraryVolumes[].name` | 1 to 30 lowercase letters, digits and hyphens, the first a letter; not `media`. A library's folder is written with it: `archive:/films`. |
| `storage.libraryVolumes[].claimName` | An existing claim in the platform's namespace; the chart makes none. Each claim once; not `media`. |

```yaml
spec:
  storage:
    libraryVolumes:
      - name: archive
        claimName: media-archive
```

Each volume is mounted at `/var/lib/katalog-volumes/<name>` in every service
that mounts the library. Where those run on several nodes, the claim has to be
`ReadWriteMany`. A claim that no pod could mount (not there, not bound yet, one
of the platform's own) is left out, and the `LibraryVolumes` condition names
it. A volume holds no library by itself: an admin
[adds its folders to one](./self-hosting.md#the-default-folder-and-libraries).
More:
[the operator's README](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/README.md#further-volumes-for-libraries-specstoragelibraryvolumes).

#### Storages for titles

Since v0.8.0. A further volume can also be a
storage: a volume on which the catalog keeps titles. The first storage is
`media`. It needs the library layout `v2`
([the record](./library/record.md)), and a volume that no library has a folder
on. An admin does it with the CLI ([signing in](./extending/cli.md#signing-in--zae-login)):

```
zae catalog storages                         # what there is, and how full
zae catalog storages add fast                # make the mounted volume a storage
zae catalog storages set fast --new-titles   # new titles go to it
zae catalog storages move <id> large         # move one movie, episode or series
zae catalog storages moves                   # what moves, and what it waits for
```

A title plays on while it moves. Its old folder stays for a day.

##### Finished titles on another storage

A storage can pass its finished titles on to another one, so that new titles are
made on a quick volume and kept on a large one:

```
zae catalog storages set fast --finished-to large
```

Before it changes anything the command says how many titles lie on the storage,
how much is on record of them, what is free on the other storage, and whether
they fit. Where they don't, it can be done all the same: what doesn't fit waits
for room.

| | |
|---|---|
| Which titles go | every movie, series and episode of the storage, once nothing is under way or due for it; those that are there already too |
| In which order | the one whose package was finished longest ago first, one at a time; what an admin or a flow ordered goes before |
| When | in the hours of the catalog's setting `library.move.window`, at the rate of `library.move.rate` |
| Originals | those of every storage but `media` are kept for now, and move with their titles |
| Refused (`STORAGE_PASSES_ON`) | no chain: a storage that passes its titles on can't be named by another, and no title can be moved to it |

To see how far it is:

```
zae catalog storages
zae catalog storages moves --storage fast --state to-go
zae catalog storages moves --storage fast --state stays
```

In the first, `to go` counts the titles still to go, those that aren't finished
yet among them, and `not moved` those that stay where they are. The last command
says why a title stays. It is tried again once it gets a new version, once an
admin moves it, and when `--finished-to` is set again, also to the same storage.

To stop it, at any time:

```
zae catalog storages set fast --finished-to stay
```

The title under way stays where it is, and so do all that haven't moved. What
has moved stays on the other storage; `zae catalog storages move <id> <storage>`
brings a title back.

`zae catalog storages end-move <id>` ends one title's move. It is then listed as
`ended` among those that stay, until it gets a new version or `--finished-to` is
set again. It works once the title's turn has come and it is in the list of
moves: a title that is only still to go has no move to end.

Setting `--finished-to` to a storage also ends every move that still waits to go
to the storage it is set on, whoever ordered it.

Leave room on the smaller storage for what is made in about 30 hours: a title
may go up to 6 hours after it is finished, and its old folder stays for a day
after that. Leave more where moves run in few hours of the day, and where the
smaller storage is `media` and originals are deleted there: a title goes only
once its original has left the trash.

##### A storage that is emptied

To take a storage out, or to put another device in its place, while titles
play. Here `old` is emptied and `new` takes its titles.

1. Add the new volume to `storage.libraryVolumes`, and make it a storage:
   `zae catalog storages add new`
2. Have the new titles go to a storage that stays:
   `zae catalog storages set new --new-titles`. Then give each storage whose
   finished titles go to `old` the new one:
   `zae catalog storages set <name> --finished-to new`. As long as one names
   `old`, the next step is refused with `STORAGE_PASSES_ON`.
3. Have the titles go: `zae catalog storages set old --finished-to new`
4. Follow it with `zae catalog storages`. Once `to go` is 0, see to what is
   `not moved`: `zae catalog storages moves --storage old --state stays` says why
   each one stays.

   | It waits for | What to do |
   |---|---|
   | damaged | make it anew from its original, replace its file, or remove the title |
   | file gone | the catalog has no whole version of it, or a file lies outside its folder: bring the file back, replace it, or remove the title |
   | not a file | a link or another thing that is no file lies in its folder: take it out, then set `--finished-to new` again |
   | ended | somebody ended its move: set `--finished-to new` again |
   | failed | a file could not be read or written five times: the log of `katalog-manager` says which; then set `--finished-to new` again |

   A title that is replaced or made anew goes by itself once it is finished.
5. The old folders stay for a day after the last title went. Then take the
   storage out: `zae catalog storages remove old`. Until then it is refused with
   how many titles lie there, their old folders counted. After it the volume's
   entry can leave `storage.libraryVolumes`. A storage that still named `old`
   keeps its finished titles from then on.

The first storage, `media`, can be emptied the same way with steps 1 to 4. It is
never taken out: people and the platform's own folders stay there, and so does
whatever is listed as `not moved`.

### `spec.backup`

Backups of the bundled Postgres ([backups and restoring](./backups.md)).

| Field | Type | Default | Meaning |
|---|---|---|---|
| `backup.enabled` | \*bool | on, where the database is on a claim | Runs the backups. |
| `backup.schedule` | string | `@daily` | A cron schedule, read in `backup.timeZone`. |
| `backup.timeZone` | string | the zone of the cluster's controller manager | A name of the time zone database, such as `Europe/Zurich`. A once-a-day time in the hour the clocks change runs twice in autumn and not at all in spring ([time zone](./backups.md#the-schedules-time-zone)). Since v0.7.0. |
| `backup.retention` | int, at least 1 | `7` | How many sets are kept, newest first. Since v0.7.0 the platform's own are counted and some are held back besides ([which sets are kept](./backups.md#which-sets-are-kept)). |
| `backup.size` | quantity | `5Gi` | Size of the claim `backups`, `ReadWriteOnce`. |
| `backup.className` | string | the database's StorageClass | StorageClass of that claim. The class of an existing claim cannot change. |
| `backup.claimName` | string | `""` | An existing claim to keep the sets on instead. |

### `spec.mail`

The mail server ([mail and alerts](./mail-and-alerts.md)).

| Field | Type | Default | Meaning |
|---|---|---|---|
| `mail.host` | string | — | The SMTP server. Empty: no mail is sent. |
| `mail.port` | int, 1–65535 | `587` `starttls`, `465` `tls`, `25` `none` | The server's port. |
| `mail.encryption` | `starttls` \| `tls` \| `none` | `starttls` | How the connection is encrypted. |
| `mail.from` | string | — | The sender's address. Required with a host. |
| `mail.fromName` | string, at most 60 | `zaentrum` | The sender's name. |
| `mail.user` | string | — | Name to sign in to the server with. Empty: no sign-in. |
| `mail.secretName` | string | — | A Secret in the platform's namespace with the key `password`. Required with a user. |
| `mail.alertsTo` | []string, at most 10 | `[]` | Further addresses that get every alert mail. |

### `spec.alerts`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `alerts.partNotReadyMinutes` | int, 1–1440 | `10` | How long a part is not ready before the alert starts. |
| `alerts.volumeFullPercent` | int, 50–99 | `90` | How full a volume is when the alert starts. |
| `alerts.certificateDays` | int, 1–90 | `14` | Days before the certificate of `spec.tls` ends. |
| `alerts.backupAgeDays` | int, 1–30 | `2` | How old the newest good backup may be. A failed backup starts the alert at once. |
| `alerts.mail` | \*bool | `true` | Whether alerts are mailed, where mail is set up. |

### `spec.network`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `network.issuerHostAliasIP` | string | `""` | Adds a `hostAliases` entry (this IP → the public host) to the OIDC validators so **in-cluster** token validation reaches an edge-terminated HTTPS issuer (split-horizon). Empty → no `hostAliases`. |

### `spec.routing`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `routing.provisionIngress` | \*bool | `true` | Render a plain-Kubernetes `Ingress` (single-origin paths). |
| `routing.provisionRoutes` | \*bool | `false` | Render OpenShift `Route`s (single-origin paths). Enable on OKD/OpenShift. |

### `spec.tls`

The platform's own certificate. With `spec.tls` set, the `Ingress` and the `Route`s serve it and
every address the platform derives is https (the issuer, the identity provider's host name, the
address its checks use), whatever `identity.issuerScheme` says. Without it the platform serves
plain http and leaves TLS to whatever stands in front of it. The `TLS` condition of the status
says how the hosts are served.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `tls.secretName` | string | `zaentrum-tls` | A `kubernetes.io/tls` Secret in the platform's namespace, with `tls.crt` (the certificate and its chain) and `tls.key`, for the public host and, with subdomain routing, chino's host. Bring it yourself, or let cert-manager write it (`tls.issuerRef`). |
| `tls.issuerRef.name` | string | — | The cert-manager `Issuer` (in the platform's namespace) or `ClusterIssuer` that signs a certificate for those hosts into the Secret. It needs cert-manager's resource definitions in the cluster; without them nothing is issued, and the `TLS` condition says so. |
| `tls.issuerRef.kind` | enum `Issuer` \| `ClusterIssuer` | `Issuer` | The issuer's kind. |
| `tls.issuerRef.group` | string | `cert-manager.io` | The issuer's API group, for an issuer from outside cert-manager. |

### `spec.secrets`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `secrets.external` | bool | `false` | `true` → the platform's Secrets are pre-created (e.g. by CI) and left alone: the operator makes, reads and reports none of them. `false` → the operator generates each Secret the platform needs once, from `crypto/rand`, owns it and never rotates it — `zaentrum-db`, `zaentrum-stream-signing`, `zaentrum-portal-pass` (the key portal-api signs an addon's [passes](./extending/apps.md#the-pass) with: an ECDSA key on P-256 in PEM, which portal-api reads mounted, optionally — without it no pass is signed; deleting the Secret replaces the key, as the operator makes a new one, which every replica takes up within about a minute, and portal-api's set of keys holds the one before for ten minutes; the operator keeps it only where it made it itself, and the condition `PassKey` names one somebody else made; with `secrets.external`, make it yourself, as an ECDSA key on P-256 in PEM, key `key`) and, with bundled identity, `zaentrum-keycloak`, `zaentrum-keycloak-admin` (the first administrator's one-time password among them) and `zaentrum-demo-user`. |

### Bug reports: the Secret `zaentrum-feedback`

An optional Secret you make in the platform's namespace; the operator never makes it, and
without it the apps offer no bug reports and nothing fails. It names the tracker reports go
into, by its `kind`, and the operator passes its keys on to chino-api, each optional:

| `kind` | Keys | Reports become |
|---|---|---|
| `openproject`, or no `kind` | `url`, `token`, `project-id`, `bug-type-id` | work packages of that type in that OpenProject project |
| `gitlab` | `url`, `project` (path or numeric id), `token` (a project access token) | issues in that GitLab project, which should be private |

A `kind` that is neither, or a key its kind needs left out, takes no reports, and chino-api's
log says why. chino-api reads the Secret when it starts: after you create or change it, run
`kubectl -n zaentrum rollout restart deploy/chino-api`. What a report holds, and an example:
[self-hosting](./self-hosting.md#bug-reports-from-the-apps-optional).

### `spec.databases`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `databases.mode` | string `perApp` \| `single` \| `external` | `perApp` | `perApp` gives each service its own database; `single` shares one — both on the bundled Postgres, which keeps its data on the claim `storage.postgres` describes. `external` uses your own Postgres (`databases.external.host`, `.port`, `.sslmode`) and renders none. |
| `databases.chino` | string | `chino` | chino database name. |
| `databases.katalog` | string | `katalog` | katalog database name. |
| `databases.keycloak` | string | `keycloak` | keycloak database name. |
| `databases.portal` | string | `portal` | portal database name. |

### `spec.keycloak`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `keycloak.image` | string | `quay.io/keycloak/keycloak:26.0.7` | Bundled Keycloak container image (bundled identity mode only). |

### `spec.update`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `update.mode` | enum `manual` \| `auto` | `manual` | `manual` never bumps `spec.version` on its own: an install keeps the version it runs and reports the channel's next one in `status.availableUpdate`; `auto` lets the reconciler move to the channel's tag. A channel on `latest` (`edge`) is followed in both. |

### Status (read-only)

`status.phase`, `status.currentVersion`, `status.availableUpdate`,
`status.observedGeneration`, `status.conditions[]` (standard Kubernetes
conditions — among them `SecretsGenerated`, which says where the first
administrator's one-time password is, or which Secrets still hold an earlier
chart's values; `DatabasePersistent`, which says where the bundled Postgres
keeps its data; and `RealmConfigured`, the last run of the realm Job that keeps
the [sign-in redirects](#sign-in-redirects) in step), and `status.components[]`
(one per managed Deployment).

| Field | Says |
|---|---|
| `status.components[]` | `name`, `ready`, `image`, `notReadySince`, `stalled` |
| `status.certificate` | `notAfter` and `names` of the certificate of `spec.tls` |
| `status.controller` | the operator in charge ([updating the operator](./updating-the-operator.md)) |
| `status.verification` | the platform's last check of itself |
| `status.backup` | `lastSuccess`, `lastDump`, `lastFailure`, `job`, `running`, `request` |
| `status.backup.schedule` | the schedule that runs; empty while backups are off (since v0.7.0) |
| `status.backup.timeZone` | the zone the schedule is read in, where one is set (since v0.7.0) |
| `status.backup.nextRun` | when the schedule is next due there, in UTC (since v0.7.0) |
| `status.backup.timeZoneRefused` | why `spec.backup.timeZone` is not that zone (since v0.7.0) |
| `status.backup.sets[]` | the newest 30 sets: `name`, `bytes`, `version`, `whole`, `own`, `versionRule` (`ok`, `newer`, `not-comparable`) |
| `status.backup.restore` | `request`, `result`, `job`, `startedAt`, `finishedAt`, `message` |
| `status.storage.volumes[]` | measured every hour: `name`, `claim`, `requestBytes`, `sizeBytes`, `freeBytes`, `filesystem`, `measuredAt` |
| `status.storage.databases[]` | `name`, `bytes` |

| Condition | Says |
|---|---|
| `Backup` | the last backup |
| `Restore` | the last restore |
| `StorageMeasured` | whether the volumes could be measured |
| `Mail` | whether mail is set up, and what is missing |
| `TLS` | how the hosts are served |
| `LibraryVolumes` | which further volumes are mounted (since v0.7.0) |

Some actions are asked for with an annotation on the resource, each with a new
value:

| Annotation | Asks for |
|---|---|
| `zaentrum.io/backup-request` | a backup now |
| `zaentrum.io/restore-request` | a restore of the set it names |
| `zaentrum.io/restore-any-version` | allows the set it names although its version cannot be compared |
| `zaentrum.io/storage-request` | a new measurement of the volumes |

## Example CRs

### Minimal self-host

A single-node self-host on your own cluster: bundled identity, bundled Kafka, a
50 GiB media PVC on the default StorageClass, plain-Kubernetes Ingress, manual
updates. Everything else takes its default.

```yaml
apiVersion: zaentrum.io/v1alpha1
kind: Zaentrum
metadata:
  name: zaentrum
  namespace: zaentrum
spec:
  version: latest
  hostname: zaentrum.example.com      # the one public host — set to your real host
  identity:
    mode: bundled
    issuerScheme: https             # TLS in front of the Ingress; plain http signs in on localhost only
    clientId: chino-web
    audience: chino
  features:
    kafka: true                     # bundled broker
    gpu: false
    pipeline: true                  # scan → enrich → analyze → transcode → package
  storage:
    mediaSize: 50Gi
    kafkaPvc: kafka-log             # optional: durable topics (pre-create the PVC)
  routing:
    provisionIngress: true
  update:
    mode: manual
```

Set `spec.hostname` to the public host you will reach Zaentrum at. In bundled
mode the operator derives the OIDC issuer, the ingress/route host, and Keycloak's
`KC_HOSTNAME` from that single name. Serve that host over https: Keycloak marks
its login cookies `Secure`, so over plain http only a `localhost` name can sign
in, and the Android phone and TV apps refuse http. The Ingress carries no TLS
section — terminate TLS in front of it, and see
[split-horizon issuer resolution](./prerequisites.md#split-horizon-issuer-resolution).
When `status.phase` reaches `Ready`, open
`https://<hostname>` and sign in as `admin` with the one-time password the operator
generated for this install; Keycloak has you choose a new one at that first sign-in. The
`SecretsGenerated` condition says where the password is, never what it is:

```bash
kubectl -n zaentrum get zaentrum zaentrum \
  -o jsonpath='{.status.conditions[?(@.type=="SecretsGenerated")].message}'; echo
kubectl -n zaentrum get secret zaentrum-keycloak-admin \
  -o jsonpath='{.data.realm-admin-password}' | base64 -d; echo
```

An install made from an earlier chart keeps the values that chart shipped to every
install. `SecretsGenerated` is then `False`, reason `PublishedDefaults`, and names each
Secret and key; the operator replaces none of them, as each has to change where it is used
first — see
[the platform's Secrets](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/README.md#the-platforms-secrets)
in the operator's README. The rest of the first run is a TMDB key and your library, which the
portal's **Set Up Your Server** checklist walks an admin through — see
[self-hosting.md](./self-hosting.md#first-run). Further accounts are
made on the portal's **People** page (`/portal/people`), which invites each person by a
link. Keycloak's admin console stays for what the page doesn't do; it is not on the public
host unless `identity.exposeAdminConsole` publishes it: a port-forward reaches it, as the
master realm's bootstrap admin — see [the admin console](./self-hosting.md#the-admin-console).

### Reference-demo profile

The public demo (`zaentrum.demo.nalet.cloud`, namespace `zaentrum-demo`) runs on
an OKD cluster with edge-terminated TLS, an external NFS PV for media, and
CI-created secrets. It corresponds to
[`values-demo.yaml`](https://github.com/zaentrum/zaentrum-operator/blob/main/operator/platform/chart/values-demo.yaml). Full deploy
mechanics are in [reference-demo.md](./reference-demo.md).

```yaml
apiVersion: zaentrum.io/v1alpha1
kind: Zaentrum
metadata:
  name: zaentrum
  namespace: zaentrum-demo
spec:
  version: latest
  hostname: zaentrum.demo.nalet.cloud
  partOf: zaentrum-demo
  imagePullSecrets: []   # ghcr.io/zaentrum/* is public: leave EMPTY. Name secrets here only for a
                         # private mirror — a dead credential makes even a public image unpullable.
  identity:
    mode: bundled
    issuerScheme: https             # TLS terminated at the OpenShift router
    loginTheme: zaentrum
  features:
    kafka: true
    pipeline: true                  # the demo runs the full media pipeline
    gpu: true                       # NVENC on a GPU node
  storage:
    provisionMedia: false           # an external NFS PV backs the media PVC
    kafkaPvc: kafka-log             # node-local PV → durable topics
    kafkaNode: <node>               # pin the broker to the node holding that PV
  network:
    issuerHostAliasIP: "<router-ip>"   # HostNetwork router IP → split-horizon issuer
  routing:
    provisionIngress: false
    provisionRoutes: true           # single-origin OpenShift Routes
  secrets:
    external: true                  # zaentrum-* secrets pre-created by CI
```

The demo deliberately keeps a few things the operator does **not** render: the
media PVC (`storage.provisionMedia: false`), the CI-created secrets
(`secrets.external: true`), and the seed/scan/enqueue/kafka-topics choreography
Jobs. See [reference-demo.md](./reference-demo.md).

## Updating

- **A CR value change** (e.g. bump `spec.version`, change `spec.replicas`): edit
  the CR and re-apply; the operator reconciles it via SSA.
- **An app image change**: push the app repo → GitHub Actions builds
  `ghcr.io/zaentrum/<app>:latest`; roll the app tier to pull it (the demo CI does
  a `rollout restart`, excluding postgres/valkey/kafka).
- **A chart or operator-code change**: rebuild and roll the operator image — the
  embedded chart re-renders only after that. The controller itself is updated
  outside the platform, by the channel that installed it: see
  [updating the operator](./updating-the-operator.md).

For the operator's own update loop (`spec.update.mode` / `spec.channel`), the
reconciler resolves the channel and surfaces its tag on `status.availableUpdate`
when the install runs something else; `auto` rolls it, `manual` waits for it to
be applied. How releases reach the channels: [releases](./releases.md).

### Updating from the command line

A CR value change — the first case above, and the one you make most often —
needs no cluster access. The [`zae`](https://github.com/zaentrum/zae) CLI
drives it through the portal's operator console with an admin bearer:

```sh
zae login --url https://zaentrum.example.org
zae platform status --url https://zaentrum.example.org     # version, channel, update mode, phase, workloads, controller
zae platform controller --url https://zaentrum.example.org # what controller is in charge, and what updates it
zae platform update --apply --wait --url https://zaentrum.example.org
```

| It can | Which CR field |
|---|---|
| Pin a version, or follow a channel again | `spec.version` |
| Choose the release train | `spec.channel` |
| Let the operator update itself, or not | `spec.update.mode` |
| Apply the update the operator discovered | `spec.version` ← `status.availableUpdate` |
| Scale or restart one workload | `spec.replicas[<name>]`, or the Deployment |
| **Show** the controller in charge, and name what updates it (never do it) | `status.controller` (read-only) |

It prints what will change, asks, and with `--wait` follows the rollout. The
wait is about *that* write: the portal answers it with the CR's new
`metadata.generation`, and `zae` waits until `status.observedGeneration` has
reached it, `status.currentVersion` is the new version, and every
operator-managed Deployment has finished rolling — `observedGeneration` caught
up, every pod from the new revision, **no pod from the old one left**, all of
them available. Waiting on the replica counts alone passes mid-rollout: a
one-replica service surges, so for the whole startup of the new pod the
counters are the right size and are describing the old one. Stateful services
are protected and refused. The full reference, including what a restart and a
scale wait for, is
[the CLI contract](extending/cli.md#how-a-wait-is-exact).

**The controller itself is shown from the CLI, never updated by it.** The
controller-manager runs in `zaentrum-operator-system`, outside the platform
namespace and outside the portal's permissions, so nothing that talks to the
portal can *change* its image — but the operator reports itself on
`status.controller`, so `zae platform controller` (and the portal's operator
console) can say which build is in charge, whether something newer exists, and
which of the three channels updates it: an OLM subscription, the pinned
[`deploy/operator-install.yaml`](https://github.com/zaentrum/zaentrum-operator/blob/main/deploy/operator-install.yaml)
applied as cluster-admin (normally through your deployment repository), or the
appliance's own update. That is the third case above — the embedded chart
re-renders on the next reconcile once the new controller runs. The full page is
[updating the operator](./updating-the-operator.md); the platform's own updates
are [updating.md](./updating.md).

See also: [prerequisites.md](./prerequisites.md) ·
[self-hosting.md](./self-hosting.md) · [reference-demo.md](./reference-demo.md) ·
[updating.md](./updating.md) ·
[updating-the-operator.md](./updating-the-operator.md) ·
[troubleshooting.md](./troubleshooting.md)
