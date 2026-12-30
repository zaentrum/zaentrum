# Moving to another machine

How to take a platform from one cluster to another: its accounts, its catalog,
what people watched, and its files. These steps are for a cluster.

You move three things:

| What | How |
|---|---|
| The databases | one [backup set](./backups.md#what-a-backup-holds) |
| The library's files | the tools of your storage |
| What no set holds | your own copy: Secrets, the resource |

The new platform has to run the **same release or a newer one**. A platform on
`latest` (channel `edge`) and one on a release refuse each other's sets
([which sets can be restored](./backups.md#which-sets-can-be-restored)). Keep
the database names (`spec.databases`) as they are.

## On the old platform

1. Keep:

   ```sh
   kubectl -n zaentrum get zaentrum zaentrum -o yaml > zaentrum.yaml
   ```

   and your own Secrets: certificate, mail password, `katalog-tmdb`,
   `zaentrum-feedback`. If the **new** platform will run v0.6.9 or older, keep
   [the platform's Secrets](./backups.md#what-a-backup-does-not-hold) too.
2. Stop changes to the library until its files are copied: turn the pipeline
   off, start no scan, and change nothing in the catalog.

   ```sh
   kubectl -n zaentrum patch zaentrum zaentrum --type merge \
     -p '{"spec":{"features":{"pipeline":false}}}'
   ```

3. [Back up now](./backups.md#back-up-now), after people have stopped using it.
   What happens after this backup does not come along.
4. Note the set's name ([see what there is](./backups.md#see-what-there-is)).
5. [Copy the set out](#copy-a-set-out) and check it.
6. Copy the [library's files](./backups.md#the-librarys-files): the `media`
   volume, and each further volume in `spec.storage.libraryVolumes`.

Keep the old platform until the new one is restored.

## Copy a set out

A set lies on the claim `backups` (or the one in `spec.backup.claimName`). A
small pod reaches it. Save this as `sets.yaml`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: sets
  namespace: zaentrum
spec:
  restartPolicy: Never
  securityContext:          # on OpenShift, leave this block out
    runAsUser: 65532
    fsGroup: 65532
  containers:
    - name: sets
      image: postgres:16-alpine
      command: ["sleep", "3600"]
      volumeMounts:
        - { name: backups, mountPath: /backups }
  volumes:
    - name: backups
      persistentVolumeClaim: { claimName: backups }
```

```sh
kubectl apply -f sets.yaml
kubectl -n zaentrum wait --for=condition=Ready pod/sets
kubectl -n zaentrum cp sets:/backups/2026-10-04T00-00-05Z ./2026-10-04T00-00-05Z
kubectl -n zaentrum delete pod sets
```

Check the copy. Every file has to say `OK`:

```sh
cd 2026-10-04T00-00-05Z
sha256sum -c SHA256SUMS        # on macOS: shasum -a 256 -c SHA256SUMS
```

## On the new platform

1. [Install the operator](./operator.md#install), the same release or a newer
   one, and create the namespace.
2. Create your own Secrets. If this new platform runs **v0.6.9 or older**, whichever
   version made the set, also apply the platform's Secrets now, before the
   resource: remove `ownerReferences`, `uid` and `resourceVersion` from the file
   first. Never apply them to a platform that is already running.
3. Edit `zaentrum.yaml`:
   - remove `status`, `uid`, `resourceVersion`, `creationTimestamp` and **every
     `zaentrum.io/` annotation**: an old restore request would start a restore
     by itself;
   - set the new `hostname`;
   - check what belongs to the old cluster: `tls`, the storage classes, the
     claim names (`backup.claimName` among them), `storage.kafkaNode`,
     `storage.libraryVolumes`, `network.issuerHostAliasIP`;
   - keep `features.pipeline: false` until the files are copied.

   Apply it and wait until it is `Ready`.
4. Copy the library's files onto the new `media` volume and the further
   volumes, in the same folders.
5. Bring the set over: apply `sets.yaml` again on the new cluster, with the new
   platform's claim as `claimName`, then

   ```sh
   kubectl -n zaentrum wait --for=condition=Ready pod/sets
   kubectl -n zaentrum cp ./2026-10-04T00-00-05Z sets:/backups/2026-10-04T00-00-05Z
   kubectl -n zaentrum delete pod sets
   ```

   Delete the pod before you go on: the restore needs the claim.
6. Restore it:

   ```sh
   kubectl -n zaentrum annotate zaentrum zaentrum --overwrite \
     zaentrum.io/restore-request=2026-10-04T00-00-05Z
   ```

   Or on the backups page: **look again**, then **restore**
   ([restore](./backups.md#restore)).
7. Sign in with an account of the old platform. If you use the pipeline, turn
   `features.pipeline` on again.

### If the new cluster reaches the old storage

You can then use the old claim's volume instead of copying the set. Up to v0.6.9 the
new platform's backups remove old sets beyond `retention`, the old platform's
too. Since v0.7.0 they count only the new platform's own sets and keep the old
ones until you delete them; the `retention` in step 3 is then not needed. So:

1. After your last backup, stop the old platform's backups:

   ```sh
   kubectl -n zaentrum patch zaentrum zaentrum --type merge \
     -p '{"spec":{"backup":{"enabled":false}}}'
   ```

2. Make a claim for that volume on the new cluster.
3. In `zaentrum.yaml`, **before the new platform first starts**, set
   `backup.enabled: true`, `backup.claimName` to that claim and
   `backup.retention: 30`.
4. Restore right away, by the set's name. There is nothing to copy in step 5.

## Set again

| What | How |
|---|---|
| Certificate | the Secret `spec.tls` names |
| Mail | [set it up](./mail-and-alerts.md#set-up-mail); type the password again |
| Addons | install them again; their own data is theirs to move |
| Settings of the resource | from your `zaentrum.yaml`; `backup.json` in the set holds them too |
| A new host name | point every app at it; everyone signs in again |

See also: [backups and restoring](./backups.md)
