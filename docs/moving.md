# Moving to another machine

How to take a platform from one cluster to another: its accounts, its catalog,
what people watched, and its files. These steps are for a cluster.

You move three things:

| What | How |
|---|---|
| The databases | one [backup set](./backups.md#what-a-backup-holds) |
| The library's files | the tools of your storage |
| What no set holds | your own copy: Secrets, the resource |

The new platform has to run the **same version or a newer one**. Keep the
database names (`spec.databases`) as they are.

## On the old platform

1. [Back up now](./backups.md#back-up-now), after people have stopped using it.
   What happens after this backup does not come along.
2. Note the set's name ([see what there is](./backups.md#see-what-there-is)).
3. [Copy the set out](#copy-a-set-out).
4. Copy the [library's files](./backups.md#the-librarys-files).
5. Keep:

   ```sh
   kubectl -n zaentrum get zaentrum zaentrum -o yaml > zaentrum.yaml
   ```

   and your own Secrets: certificate, mail password, `katalog-tmdb`,
   `zaentrum-feedback`. With **v0.6.9**, keep
   [the platform's Secrets](./backups.md#what-a-backup-does-not-hold) too.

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

## On the new platform

1. [Install the operator](./operator.md#install), the same release or a newer
   one, and create the namespace.
2. Create your own Secrets. With a set from **v0.6.9** also apply the
   platform's Secrets now, before the next step: remove `ownerReferences`,
   `uid` and `resourceVersion` from the file first.
3. Apply your resource, with the new `hostname`. Remove `status`, `uid`,
   `resourceVersion` and `creationTimestamp` from the file first. Wait until it
   is `Ready`.
4. Copy the library's files onto the new `media` volume, in the same folders.
5. Bring the set over: apply `sets.yaml` again on the new cluster, then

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
7. Sign in with an account of the old platform.

**Already have the storage?** If the new cluster can reach the volume that
holds the old sets, make a claim for it and name that claim in
`spec.backup.claimName`. Then there is nothing to copy in step 5.

## Set again

| What | How |
|---|---|
| Certificate | the Secret `spec.tls` names |
| Mail | [set it up](./mail-and-alerts.md#set-up-mail); type the password again |
| Addons | install them again; their own data is theirs to move |
| Settings of the resource | from your `zaentrum.yaml`; `backup.json` in the set holds them too |
| A new host name | point every app at it; everyone signs in again |

See also: [backups and restoring](./backups.md)
