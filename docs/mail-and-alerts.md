# Mail and alerts

The platform can send mail through your mail server. It uses it to:

- tell admins that something is wrong ([alerts](#alerts));
- send a password reset from the sign-in page;
- send invite links.

## What your version has

| Part | v0.6.9 | Builds of `main` ([channel `edge`](./releases.md#the-channels)) |
|---|---|---|
| Mail set up through the resource, alert mail, password reset | yes | yes |
| The **mail** page, `/portal/mail`, and `zae portal mail` | no | yes |
| Invite links by mail with `zae` | no | yes |
| Alerts in the portal's bell, the **alerts** page, `/portal/alerts`, and `zae portal alerts` | no | yes |

## Set up mail

### On the mail page

Settings → **mail**. Fill in the server, the address and, if the server wants
it, user and password. **save**, then **send test mail**.

Saving writes `spec.mail` of the resource. If your own repository applies the
resource, put the same values there, or its next apply undoes the page.

### With `zae`

```sh
zae login --url https://zaentrum.example.org
zae portal mail set --host smtp.example.org --from zaentrum@example.org \
  --user zaentrum@example.org --password --url https://zaentrum.example.org
zae portal mail test you@example.org --url https://zaentrum.example.org
zae portal mail --url https://zaentrum.example.org
zae portal mail remove --url https://zaentrum.example.org
```

`--password` alone asks for the password; it is never typed on the command
line. `--password-file` and `--password-stdin` work too.

### Through the resource

1. Put the password into a file, without a line break, and make a Secret from
   it. The key has to be `password`.

   ```sh
   kubectl -n zaentrum create secret generic mail-password --from-file=password=./password.txt
   ```

2. Name the server.

   ```yaml
   spec:
     mail:
       host: smtp.example.org
       from: zaentrum@example.org
       user: zaentrum@example.org
       secretName: mail-password
       alertsTo: [you@example.org]
   ```

3. Check.

   ```sh
   kubectl -n zaentrum get zaentrum zaentrum \
     -o jsonpath='{.status.conditions[?(@.type=="Mail")].message}'; echo
   ```

### The fields

| Field | `zae` flag | Default | Meaning |
|---|---|---|---|
| `host` | `--host` | — | the mail server |
| `port` | `--port` | `587` for `starttls`, `465` for `tls`, `25` for `none` | the server's port |
| `encryption` | `--encryption` | `starttls` | `starttls`, `tls` (from the start) or `none` |
| `from` | `--from` | — | the sender's address; required with a host |
| `fromName` | `--from-name` | `zaentrum` | the sender's name, 60 characters at most |
| `user` | `--user` | — | empty: no sign-in to the server |
| `secretName` | (`--password`) | — | the Secret with the password; required with a user |
| `alertsTo` | `--alerts-to`, once per address | — | up to 10 further addresses for alerts |

Mail is set up once `host` and `from` are set.

## Who gets mail

| Who | Address |
|---|---|
| Admins | the address of their account. Set it on the account page, `https://<hostname>/auth/realms/zaentrum/account`; on builds of `main` also `zae portal people set <username> --email <address>` |
| Further addresses | `spec.mail.alertsTo` |

With your own identity provider the platform does not know your admins'
addresses: alerts go to `alertsTo` only.

## Password reset

With the bundled identity provider, the sign-in page offers **Forgot
password?** while mail is set up, and not otherwise. With your own identity
provider, use its reset.

With `starttls`, the identity provider may send the reset mail unencrypted if
the server offers no encryption. Choose `tls` where the server has it.

## Invite links by mail

The People page shows an invite link for you to pass on. On builds of `main`
`zae` can mail it:

```sh
zae portal people invite <username> --send --url https://zaentrum.example.org
```

## Alerts

| Alert | Starts when | Setting, default |
|---|---|---|
| A part is not ready | a service is not ready for longer than the time | `partNotReadyMinutes`, `10` |
| A volume is almost full | a volume is fuller than the limit; volumes are measured every hour | `volumeFullPercent`, `90` |
| The certificate ends | the certificate of `spec.tls` ends within the days, or has ended | `certificateDays`, `14` |
| No good backup | the newest good backup is older than the days, or a backup failed | `backupAgeDays`, `2` |
| An update failed | an update's rollout stops making progress, or the platform's own check fails after it | — |
| An automation stopped (builds of `main`) | a run of an [automation](./automations.md) failed or no longer gets on, or another automation paused it | — |

```yaml
spec:
  alerts:
    volumeFullPercent: 85
    mail: true            # false: no alert mail
```

| Behaviour | |
|---|---|
| Mail | one when an alert starts, one when it ends |
| Same alert again within 24 hours | not mailed |
| A mail the server refuses | tried three times, 5 minutes apart |
| A new install | no alerts in the first hour |
| While the portal (`portal-api`) or its database is down | no alert is raised or mailed |
| Kept | 90 days |

On builds of `main`, admins see the alerts in the portal's bell and under
Settings → **alerts**, where the thresholds are set too. With `zae`:

```sh
zae portal alerts --url https://zaentrum.example.org
zae portal alerts set --volume-full-percent 85 --url https://zaentrum.example.org
```

If your own repository applies the resource, put the same thresholds there, or
its next apply undoes them.

v0.6.9 has no page and no bell for alerts: mail is where you see them, so set
it up. It has no test mail either: check the
[`Mail` condition](#through-the-resource).

The resource also shows the state the alerts come from:

```sh
kubectl -n zaentrum get zaentrum zaentrum -o yaml
```

See also: [backups and restoring](./backups.md) ·
[the resource reference](./operator.md#specmail)
