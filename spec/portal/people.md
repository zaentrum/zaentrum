# People and what they may do

This page specifies how a household's people are kept and what each of them
may do. It covers the portal's people console, where an admin adds a person,
sets what they may see and play, and sees who is watching now; the code that
guards an account on a device several people share; where a person looks after
their own password, second factor and sign-ins; and what the servers do for
all of it: the identity provider's realm, portal-api, chino-api, chino-stream
and the catalog. The reasons are in
[ADR-0018](../../docs/adr/0018-people-rights-and-safety.md). What chino's apps
show of it is specified in chino's chapters [3](../chino/start.md),
[16](../chino/settings.md) and [17](../chino/errors.md), in the changes this
page names.

The section As built describes what the platform does today. The sections
after it are the target, and the section Changes lists every difference
between the two as a numbered change. Only a change the owner has approved is
built, one change at a time; anything no change names stays as it is built.

## Purpose

A household is several people, and they are not alike: a parent runs the
server, a child may see only some of the library, a guest watches for a
weekend. This page is for the admins, who add people and say what each may
do; for every person, who keeps their own password and, on a shared TV, their
own code; and for parents, who have to be able to rely on a child's limits.

It serves the goal
[Share it with a household](../goals/README.md#share-it-with-a-household) and
its two qualities: a child sees only what it may, and someone who forgot a
password is back in soon. Of
[what people expect](../capabilities/expectations.md#share-it-with-a-household)
it covers rights for each person, a lock on a shared TV, a forgotten password,
a second factor, one's own devices, a limit of streams, and who is watching
now.

Three things are left out. What was watched over time comes after the page of
who is watching now. Bringing people from another media server is an addon's.
The command line's commands for people come later. How the platform sends
mail is decided in [ADR-0019](../../docs/adr/0019-mail-and-alerts.md) and set
out in [Running the platform](./operations.md#mail); this page says what a
person gets once mail is set up, and what happens without it.

## As built

This section says what the platform does as of 22 November 2026, what its
People page and invites do as of 22 December 2026, and what it does with play
sessions and the pass an app keeps as of 29 December 2026, as the code of
`zaentrum-portal`, `zaentrum-operator`, `chino-api`, `chino-stream`,
`katalog-api`, `katalog-manager` and the four chino apps has it at their main
branches.

### Accounts and the People page

There is one account per person, kept in the identity provider. With the
bundled one, Keycloak 26.0.7 and its realm `zaentrum`, portal-api manages the
accounts through a client of its own, `zaentrum-people`, whose service account
may view, query and manage the realm's users and nothing else.

An account has a username (3 to 64 characters: letters a to z, digits, and
`.`, `_` and `-` between them; it never changes), a name of up to 100
characters, a role and a switch. The role is admin or user: everyone holds the
realm role `zaentrum-user`, and an admin `zaentrum-admin` as well. An account
can hold an email address, one address for one account; an admin sets or
removes it on the People page.

The People page, `/portal/people`, is for admins. It has one list of
everyone, with a search, the selects role and status, **add person**, and the
columns name, username, role, limits, status and invite; under a name stands
the address, where the account has one. On a phone each person is a card with
the same facts. A row opens the person's page: **new invite link**, **switch
off** or **switch on**, **delete**, and the tabs account (name, username,
email, role), rights (libraries, rating cap and highest quality; no field yet
for downloads or streams) and security (account lock, with **clear code**;
second factor, with **remove second factor**; password, with **new invite
link**). **add person** is a dialog with Name, Username, email, Role and Rating
cap. Switching off, deleting, a new invite link and each removal on the
security tab ask first; a save and switching on do not.

| Route of portal-api | What it does |
|---|---|
| `GET /api/portal/people` | everyone, at most 2,000 accounts, by name, each with the state of their newest invite; and the mode: `bundled`, `external` or `unavailable` |
| `POST /api/portal/people` | adds a person, enabled and without a password, from `username`, `displayName`, `email`, `role` and `maxRating`; answers their first invite link, mailed to their address with `sendInvite` |
| `PATCH /api/portal/people/{id}` | changes `displayName`, `email` (empty removes the address), `role`, `maxRating` (null removes the cap), `libraries`, `downloads`, `maxHeight`, `maxStreams` and `enabled` |
| `GET /api/portal/people/{id}` | one person, as the list has them, with whether a code and a second factor are set and whether there is a password |
| `DELETE /api/portal/people/{id}/lock` | clears the person's code, which chino-api keeps, asked with the admin's bearer; with an outside identity provider too, `{id}` then the account's subject |
| `DELETE /api/portal/people/{id}/second-factor` | removes every second factor of the account at the identity provider, never the password; not of the admin's own account, nor of one that administers Keycloak |
| `DELETE /api/portal/people/{id}` | deletes what chino-api keeps of the person, then the account, then their invites and notices |
| `POST /api/portal/people/{id}/invite` | a new invite link, mailed to their address with `send`; the older ones stop working |
| `GET` and `POST /api/portal/invites/{token}` | without a sign-in: whose invite it is, and setting the password, once |
| `DELETE /api/portal/me` | for chino-api, with the person's bearer and the services' shared deletion token: deletes the person's own account, their invites and notices |
| `GET /api/portal/accounts/{sub}` | for chino-api, with the deletion token alone: whether the identity provider has the account, `{"account": "…", "state": "gone"}` or `"there"`; an error where it can't be told. chino-api asks it after a person's own deletion, and for an admin's count of the accounts that are gone |

A deletion that chino-api refuses deletes nothing. Where the account's own
deletion fails after chino-api has deleted the data, the admin is answered the
failure, and portal-api asks the identity provider whether the account is
still there: if it is, portal-api asks chino-api to forget that deletion
(`DELETE /api/v1/admin/accounts/{sub}/deleted`), so the person, who keeps the
account, can write again at once rather than after an hour. Their data stays
deleted. Where the look fails, the undo is asked all the same, as the account
may still be there. But after a deletion the identity provider took, nothing is
undone then: an account that is there after all can't write for up to an hour,
or until an admin deletes it again. Where chino-api named no deletion, nothing
is undone. portal-api's log says which.

A person deletes their own account from the apps, through chino-api. It has
portal-api delete the account, and deletes the person's data once the account
is gone. Where it couldn't, it asks portal-api later whether the account is
gone, and deletes the data only when the answer is that it is
([Settings](../chino/settings.md), section 16.5.6).

After a restore of chino-api's database, an admin can count the accounts it
keeps data of that are gone (`GET /api/v1/admin/accounts/gone`, the admin's
bearer in the header). The count changes nothing and runs only when asked. An
account is gone only where portal-api answers 200, names it and says gone. One
it can't tell of is unknown, and a count that can't go on says it is
incomplete. It asks first for the accounts longest without activity. Gone is
what the identity provider in use says. Where the provider was restored from a
backup, set up anew or replaced, accounts it no longer has under the same id
are listed although their people live. Last activity is the latest time a row
carries, and a watched mark carries the day it was set for. Where accounts are
not deleted here, as with an outside identity provider, there is no count.
Deleting is a second step, for one account at a time; nothing is deleted in
bulk. `DELETE /api/v1/admin/accounts/{sub}/gone`, with the same bearer, asks
portal-api for the account again and deletes what chino-api keeps of it, its
code among it, only where the answer is gone. An account that is there keeps
its data, and so does one that can't be told of. No page offers either step.
chino-api declares both as commands, `accounts gone` and `accounts gone
delete`; portal-api reads chino-api's descriptor, so `zae` has them.

portal-api keeps four rules. The last enabled admin stays an admin and stays
switched on. Nobody changes their own role, switches themselves off or deletes
themselves here. An account that administers Keycloak itself, such as the
first admin, is changed in Keycloak's admin console alone. The platform's own
test account is not listed.

With an outside identity provider (`identity.mode: external`) the page has no
list. It says “People sign in with your identity provider. Add them, change
them and give them their roles there.”, with **open identity provider** and
the claims to map for libraries, a rating cap and a highest quality, and
portal-api refuses every change to an account; it still clears a code, by the
account's subject.

### Invites, and a forgotten password

An invite link is `/portal/invite/` followed by a token of 32 random bytes.
portal-api keeps the token's SHA-256, never the token. A link holds for 7 days
(`PORTAL_INVITE_TTL`), works once, and is shown once, in a dialog with **copy
invite link**. Where mail is ready and the person has an address, **add
person** and the question before a new link have the switch **send the link by
mail**, on at first ([mail](./operations.md#people-and-addresses)). The dialog
shows the link in every case, and what became of the mail: the address it went
to; an error banner with why it was not sent; or, where no switch was offered,
that mail is not set up, with **set up mail**, or that the person has no
address. Where mail is saved and not ready yet there is no switch and no
sentence.
The person opens it without signing in and chooses a password under the
realm's policy: at least 8 characters, not the username, not the email
address. A new link stops the older ones, and switching an account off revokes
its open link.

A new invite link is also how a forgotten password is replaced today: it sets
a new password and clears a lockout from failed sign-ins. It is refused for
the admin's own account, for an account that is switched off and for one that
administers Keycloak.

The sign-in page shows “Forgot password?” only where mail is set up in the
platform's resource: the realm is made with the password reset off, and the
realm job switches it on with mail. The link goes to the account's address,
and an account without one gets none. Without mail the page says “Forgot your
password? Ask an admin for a new invite link.” The documentation still sends
an admin to Keycloak's admin console for password resets and second factors,
and that console is not on the public host.

### The rating cap

A person has a role and may have a rating cap. The cap travels in four steps.

1. **On the account.** The user attribute `max_rating`, an age from 0 to 21.
   The realm's user profile declares it so that only an admin sees or changes
   it. Keycloak keeps no attribute its profile does not declare, so portal-api
   reads every cap back after it wrote it. An admin has none: portal-api
   refuses a cap on an admin.
2. **In the token.** A mapper named `max-rating` puts the attribute into the
   access token as the whole-number claim `max_rating`, on each client whose
   tokens chino-api takes: `zaentrum-web`, `chino-web`, `chino-tv`,
   `chino-mobile` and `zae`. The realm's job, which runs after every install
   and upgrade that changes what it sets, keeps the attribute and the mappers
   so, and gives a client the audience chino-api takes only after its mapper
   for the cap.
3. **In chino-api.** A token without the claim is not capped. A claim that is
   no whole number of years caps at 0, the strictest. chino-api passes the cap
   to katalog-api as `max_rating` on every catalog request. Before it serves
   or proxies anything of one title, its stream, a picture or a subtitle, it
   asks katalog-api's `GET /api/v1/visible`, and keeps each answer for 30
   seconds.
4. **In the catalog.** katalog-api leaves out every title rated above the cap,
   and every unrated one unless the catalog's setting
   `ratings.unrated_for_capped` says show. It takes the stricter of the
   token's claim and the parameter. katalog-manager holds its picture,
   playback and subtitle routes to the cap in the same way. A title above the
   cap answers as one that is not there, with 404, so nothing says that it
   exists.

**The stream pass.** A player cannot put a bearer on the address of a stream
or a picture. It asks `POST /api/v1/me/stream-token` for a pass, a signed
token that names the person and their cap and lasts 6 hours, and puts it on
those addresses as `?stream=`. chino-stream checks the pass's signature and
its expiry and reads nothing else from it.

**How long a change takes.** An access token of the bundled realm lasts 5
minutes (`accessTokenLifespan`, 300 seconds), so lists and title pages follow
a new cap within 5 minutes, and the People page says so. A pass made before
the change keeps the old cap on streams and pictures until it runs out, 6
hours at most.

**With an outside identity provider** the admin provides the claim
`max_rating` there, as [the prerequisites](../../docs/prerequisites.md#identity)
say.

**Beside the cap.** A person can be held to libraries (P.C5): the claim
`libraries`, the parameter `libraries` on every catalog request and the list on
the stream pass (section What chino-api does with them). The other rights of
the section Rights are built as far as the section Changes says.
`DOWNLOADS_ENABLED` still switches downloads for the whole server, told to the
apps as `features.downloads`.

### Several accounts on one device

The phone app, Android TV and the Samsung TV keep a list of accounts on the
device, each with its tokens, and one of them is the active one. Choosing
another makes it the active one at once: no app asks for anything, and no
server is asked. The web keeps one account in a browser and has no chooser.
This is the one way around a rating cap that the goals name.

No app carries a pass over from one person to the next (P.C16). The web keeps
it for the account it was made for, Android TV for the choice of the account it
was made for, the phone app drops it at every switch, and the Samsung TV asks
for a new one with every screen.

`GET /api/v1/me` answers the account's name, its rights and whether it has a
code. Of the apps, the phone app reads from it whether the account is capped.

### Passwords, second factors and sign-ins

| What | Today |
|---|---|
| Changing one's password | Nowhere in the platform's own pages. The identity provider's account pages, `/auth/realms/zaentrum/account/`, are on the public host, because the chart's Ingress and Routes send Keycloak `/auth/realms` and `/auth/resources`; nothing in the portal or in an app links there. The People page tells an admin who asks for an invite for themselves “You are signed in already: change your own password in your account settings.”, and neither the portal nor chino has such settings |
| A second factor | Nothing in the platform offers one or asks for one |
| One's sign-ins | Nothing in the platform lists them; signing out is done on the device. Keycloak ends a browser's sign-in 30 minutes after its last use and 10 hours after it began, and offers “Remember me”. The phone and TV apps ask for a sign-in that outlives the browser's, which the realm keeps while it is used at least every 30 days. Switching an account off ends its sign-ins within 5 minutes |
| Failed sign-ins | The realm's protection against guessing is on |

### What the server knows of a stream

chino-api keeps a play session for a player that opens one (section A play
session). All four chino apps open one before they stream a title, and for a
visit to zap; the iOS app's zap streams nothing and opens none. The phone's
downloads open none. chino-api has the sessions since its release v0.7.0; the
apps' part is in no release yet.

| What | Today |
|---|---|
| A session holds | its id; the account's id and name; the kind; the title and extra; the device's installation id, name and kind; the app; the highest quality; when it opened and runs out; the last beat, its state, position and height; when, by whom and how it ended |
| Kept | while it is alive; 24 hours after it ended; deleted with the account |
| Installation id | 16 random bytes in hex, made by each app at its first use and kept on the device |
| Device name | web: the browser and the system; Android TV, Samsung TV, phone app: the name its owner gave the device, else its model |
| A cast from the Android app | a session of the person who cast it, under the screen's name, its id the phone's followed by `/cast` |
| A play request without a session's pass | served as before, with the account's stream pass or bearer |

A player plays without a session when the opening gets no answer or the server
keeps none. A download and an app of a release play without one too. Such a
stream is in no list and counts against no limit.

chino-api proxies every playlist and segment to chino-stream. It saves a
person's position in a title, which the players send about every 10 seconds
while they play. It logs the playback events the players send, and counts
startup times and stalls from them; it writes none to its database. The phone
app and Android TV name their device's model in those events and in a bug
report; the Samsung TV sends no events. chino-api lists the sessions that are
alive to an admin and ends one, but no page and no command of the platform
calls it.

## The person's page

The people console is one app of the portal, at `/portal/people`, for admins,
with two views in its own navigation, as the design system's
[app navigation](https://nalet.github.io/design-system/patterns/app-navigation/)
has it: **people**, and **watching now** (section Who is watching).

**people** is a [worklist](https://nalet.github.io/design-system/patterns/worklist/).
Its filter bar holds a search over name, username and email address, and two
selects, **role** and **status**. Its table has one row a person, sorted by
name:

| Column | Shows |
|---|---|
| **name** | the person's name, the row's name; under it, quieter, the email address where the account has one; the badge “you” on the admin's own row |
| **username** | what the person signs in with, in the monospace face |
| **role** | “admin” or “user”, a badge; beside it the badge “identity provider” on an account that administers the identity provider itself |
| **limits** | “none”, or what the rights tab limits, in this order, joined by “·”: “2 libraries”, “up to 12”, “no downloads”, “High (1080p)”, “2 streams” |
| **status** | “enabled” or “disabled”, the design system's status |
| **invite** | what became of the newest invite link, as today: “invited”, “joined”, “link expired”, “link revoked”, or a dash |

A row opens the person's page. The rows have no buttons of their own. On a
phone each person is a card with the same facts, as today, and the card opens
the page. **add person**, the emphasized button above the table, opens a
dialog with **Name**, **Username**, **Role** and **Rating cap**, and
**cancel** and **add person**. A cap is asked for here, so that a child's
account is capped before its invite link exists. Adding a person opens their
page, with the invite link in its dialog over it.

The person's page is a detail page with tabs, at `/portal/people/` and the
account's id. Its heading is the person's name; under it stand the username,
the role and the status. Its actions are **new invite link**, **switch off**
or **switch on**, and **delete**, the danger button. An action that is off has
its reason as a value beside its name: “own account” for the admin's own,
“last admin” for **switch off** and **delete** of the last enabled admin,
“administers the identity provider” for such an account, and “disabled” for
**new invite link** of an account that is switched off. The **new invite
link** of the security tab has the same reason beside it.

What can't be undone asks first, in the design system's dialog: **new invite
link**, which stops the older links, **switch off**, which ends the person's
sign-ins, and **delete**. The question's title is the action and the person,
in lowercase, “switch Mia off?”; its lines are the ones the page has today,
each written as a sentence; and its confirming button names the action, the
danger button for switch off and delete. **switch on**, adding a person and a
save run at once, and a toast says what was done, as the design system's
[forms and settings](https://nalet.github.io/design-system/patterns/forms-and-settings/)
and [selection and bulk actions](https://nalet.github.io/design-system/patterns/selection-and-bulk-actions/)
have it.

| Tab | Holds |
|---|---|
| **account** | a form: **Name**; **Username**, shown and not changed; **Role**, a select of user and admin; the form's footer |
| **rights** | a form with the five rights of the section Rights, and the form's footer |
| **security** | **account lock**, **second factor** and **password**, as the sections Account lock, Sign-in and security and Forgotten passwords set them out |

- **The form's footer** is the design system's: **cancel**, a quiet button,
  and **save changes**, the emphasized one, which can always be pressed. While
  a value differs from what is kept, the footer says “unsaved changes”. A save
  asks nothing: with nothing changed the toast says “No changes to save”, else
  the form is saved and the toast says “Changes saved”. **cancel** puts every
  field back without asking.
- The rules of today hold: the last enabled admin stays one, nobody changes
  their own role or switches themselves off, and an account that administers
  the identity provider is shown and not changed, under a banner that says
  where it is changed.
- **An email address** is a field of the add person dialog and of the
  account tab once [Running the platform](./operations.md#people-and-addresses)
  adds it (R.C4), with the switch that sends an invite link by mail. A person
  may also set their own address on the identity provider's page (section
  Sign-in and security).
- With an outside identity provider the view **people** has no table. It says
  that people live there, links there, and lists the claims the admin maps
  there to limit a person (section Rights). The view **watching now** works as
  with the bundled one.

portal-api offers the page what it offers today, and more:

| Route of portal-api | What it does |
|---|---|
| `GET /api/portal/people` | each person also carries `libraries`, `downloads`, `maxHeight` and `maxStreams`, beside `maxRating`; and the answer carries `libraries`, the catalog's libraries with id, name and kind, which portal-api asks of the catalog with the admin's own sign-in: an empty list while the catalog has none |
| `GET /api/portal/people/{id}` | one person, as the list has them, with `security`: `lock` (`set`, `setAt`), null where chino-api didn't answer, `secondFactor` (`set`, `kinds`) and `password` (`set`) |
| `PATCH /api/portal/people/{id}` | also takes `libraries` (a list of library ids, or null for every library), `downloads` (true or false), `maxHeight` (480, 720, 1080 or 2160, or null) and `maxStreams` (1 to 10, or null); and `ifRole` (`admin` or `user`), the role the change was decided for: where the person has another by then, nothing is written and the answer is 409 `role_changed`, “The role of {name} has changed. Nothing was saved.”; and `ifLibraries` (a list of library ids, or null for every library), the list a change of libraries was made over: where the person has another by then, nothing is written and the answer is 409 `libraries_changed`, “The libraries of {name} have changed. Nothing was saved.” |
| `DELETE /api/portal/people/{id}/lock` | clears the person's code (section Account lock); 200 with `id` and `cleared`, false where no code was set and nothing was changed, and true where chino-api does not say whether a code is set but takes the clearing; with an outside identity provider too, `{id}` then the account's subject |
| `DELETE /api/portal/people/{id}/second-factor` | removes every second factor of the account at the identity provider, never the password; 200 with `id`, `removed`, false where there was none, and `kinds`, those that went; 409 for the admin's own account and for one that administers the identity provider (section Sign-in and security) |

The changes of one person, `PATCH` and `DELETE /api/portal/people/{id}`, its
`/invite`, `/lock` and `/second-factor`, also take `?ifAccount=`, the id of
the account the change is meant for. Where `{id}` is another account's by
then, as a username can be, nothing is changed and the answer is 409
`account_changed`, “This is another account than the one the change was meant
for. Nothing was changed.” The ids are compared letter by letter, and the
change goes to the id that was compared. Without `ifAccount` there is no such
condition.

A right on an admin is refused with 400, as a cap is today: a right is for a
user. Choosing the role admin in the form empties the rights. A library id
the catalog does not name is refused with 400, unless the account holds it:
what an account holds stays through a change, and whether it holds it is
judged at the write. After each write portal-api reads the values back, as it
does for the cap, and refuses with 502 when the identity provider did not keep
one.

**Libraries** on the rights tab lists the catalog's libraries by name, any
number of them chosen. It is shown where the catalog has more than one
library, and where the account holds a list. None chosen is every library, so
taking the last one off gives every library, and each one added later. An id
the account holds and the catalog does not name is shown as the id, under “not
in the catalog”: a save keeps it, and it can be taken off. While the catalog
does not answer, the field shows what the account holds and can't be changed,
over “the catalog did not answer” and **try again**. portal-api can write no
list then, so the page saves the rest of the form; every library needs no
catalog and, chosen before, is saved.

The page sends `ifRole` with a change of the role, and wherever it removes a
limit the admin did not type. On `role_changed` it reads the person anew,
keeps what was typed and shows the sentence, but drops a role choice left over
from before the other change. While another save of the person is under way it
removes no limit that was not typed. `zae portal people set` sends the role it
showed as `ifRole`, so a change of only the name is refused too when the role
has changed meanwhile.

The page sends `ifLibraries`, the list it showed, with every change of
`libraries`, so that a page older than a narrowing gives nothing back.
portal-api compares it with the account's list as a set, at the write. On
`libraries_changed` the page reads the person anew, shows the sentence and
lets the libraries typed go. It lets them go too after any other save, taken
or refused, that finds the account's list changed. A change without
`ifLibraries` has no such condition: `zae portal people set` sends the whole
list that is typed.

## Rights

A right is a value on the person's account that travels in the person's access
token, as the rating cap does today. Every service reads it from the token and
asks no other service what a person may do.

```mermaid
flowchart LR
  A["an admin, on the rights tab"] -->|PATCH /api/portal/people/id| P[portal-api]
  P -->|user attribute| K[("the account, in the identity provider")]
  K -->|claim in the access token| C["chino-api: checks downloads and max_streams itself"]
  C -->|libraries, max_rating| R[katalog-api]
  C -->|max_height| S[chino-stream]
```

### The five rights

| Right | Attribute and claim | Values | Without it | Who enforces it | What a refused person is told |
|---|---|---|---|---|---|
| Libraries | `libraries` | a list of library ids, as [the catalog gives them](../catalog/library.md#libraries), such as `kids-movies`; at least one | every library, and each one added later | katalog-api, on every list and every title; chino-api asks it before it serves a stream, a picture or a subtitle; katalog-manager on its own picture and playback routes | nothing: a title of another library is as one that is not there, left out of every list, and its page reads “this title isn't in the library anymore” |
| Rating cap | `max_rating` | an age from 0 to 21 | no cap | as built | as built: the same as for a library |
| Downloads | `downloads` | `false`, which switches them off | downloads are allowed | chino-api: it tells the app, and it opens no play session of the kind download (section Who is watching) | the title's page offers no download; one under way stops with “Downloads are switched off for this account.” |
| Highest quality | `max_height` | 480, 720, 1080 or 2160 | no limit | chino-api puts it on every play request it proxies; chino-stream serves nothing taller | the player's quality menu lists what the account may play, over “This account plays up to High (1080p).” |
| Streams at once | `max_streams` | a whole number from 1 to 10 | no limit | chino-api, when a play session opens | the player lists the devices that are playing and offers to stop one (section Streams at once) |

- **Who sets them.** An admin, on the rights tab of the person's page. A
  person changes none; the apps say what limits them where it matters
  (change 17.C16).
- **An admin has none.** portal-api writes no right on an account with the
  admin role. A service enforces whatever a token carries, so with an outside
  identity provider an admin's token may carry one.
- **Nothing of an addon for a limited person.** A person limited to libraries,
  or with a rating cap, gets nothing of an addon
  ([Addons](../chino/addons.md#1945-who-is-answered-what)).
- **A claim gone wrong shows less, never more**, as the cap does today. A
  `libraries` that is no list of strings lets no library through; a
  `max_rating` that is no whole number caps at 0; a `downloads` that is
  neither true nor false refuses downloads; a `max_height` that is none of the
  four values counts as 480; a `max_streams` that is no whole number from 1 up
  counts as 1.
- **A height is the height a quality is named by**
  ([chapter 11](../chino/playback.md), section 11.9): a scope film of
  1920 × 818 counts as 1080.

### On the account and in the token

The realm's user profile declares each attribute as it declares `max_rating`:
seen and changed by an admin alone, so a person cannot change their own on the
identity provider's page.

| Attribute | In the user profile | The mapper, on each client whose tokens chino-api takes | The claim |
|---|---|---|---|
| `libraries` | several values, each a library id: 1 to 32 lowercase letters, digits and hyphens, starting with a letter | `libraries`, several values | a list of strings |
| `max_rating` | as built: a whole number from 0 to 21 | as built: `max-rating` | a whole number |
| `downloads` | one value, `false` | `downloads` | false |
| `max_height` | one value of `480`, `720`, `1080`, `2160` | `max-height` | a whole number |
| `max_streams` | a whole number from 1 to 10 | `max-streams` | a whole number |

The realm's job keeps the four new attributes and mappers as it keeps the
cap's: declared as above, on the same five clients, and before the audience
that makes a client's tokens ones chino-api takes. A realm made before this
change gets them at the next upgrade. ADR-0018 asks for a short trial of the
list and of the value false before P.C1 is built.

Beside them, each of the five clients carries the time of the sign-in,
`auth_time`, in seconds since 1970, by a mapper `auth-time` that reads it
from the sign-in's session, not from when a token was made: so a renewed
token keeps the time of the sign-in it renews, and the account lock's fresh
sign-in (section What chino-api keeps and checks) reads it. It is in the
access and introspection tokens and not in the ID token: a web app's sign-in
library compares a renewed ID token's time of the sign-in with the first one's
and refuses the renewal where it moved, which a fresh sign-in in another app of
the same browser does.

With an outside identity provider the admin maps the same five claims there,
with the same names and types, for the people to be limited, and `auth_time`
in the access token, kept by a renewed token; without it a person changes
their account's code only by giving the current one. The people view lists
them, and [the prerequisites](../../docs/prerequisites.md#identity) do.

### What chino-api does with them

chino-api reads the five claims from every bearer, as it reads `max_rating`
today, and says what it read:

`GET /api/v1/me` answers the account's id and name, its rights and whether it
has a code:

```json
{
  "sub": "5f0c…",
  "name": "Mia",
  "rights": {
    "libraries": ["kids", "shows"],
    "maxRating": 12,
    "downloads": false,
    "maxHeight": 1080,
    "maxStreams": 2
  },
  "lock": { "set": false }
}
```

A right the token does not carry is null, and `downloads` is true. The apps
read the rights here and never from a token.

**Libraries.** chino-api passes the list to katalog-api on every catalog
request, as `libraries`, the ids joined by commas, beside `max_rating`.
katalog-api serves a title only when its library is in the list, and takes the
list of the token's claim and of the parameter together: a library has to be
in both. `GET /api/v1/visible` takes `max_rating`, `libraries` or both, and
answers 400 with neither. chino-api's check before a stream, a picture or a
subtitle, which today runs for a capped person, runs for a person with a list
as well. katalog-manager holds its picture, playback and subtitle routes to
the list as it holds them to the cap. The routes that refuse a capped token
today, the library's holdings, refuse a token with a list.

Which libraries a person sees is kept in one place, on the accounts. The
catalog keeps no list of a library's people
([the library](../catalog/library.md#who-sees-a-library)): a library's
audience is everyone, until a person's right leaves it out. A screen that
shows who sees a library reads it from portal-api's list of people, and the
rights tab is where it is changed.

**Highest quality.** chino-api adds `max_height` to every play request it
proxies to chino-stream for a person with the right, as their bearer or their
pass says it, and takes out one a client sent. chino-stream then treats the
client as one that decodes nothing taller, as it treats a height in the
client's `caps` today: the master playlist and `/info` leave out every
rendition that is taller, a `q` that names one plays the ladder instead, and a
playlist or a segment of one answers 403. A title whose package holds nothing
at or under the height plays from the renditions chino-stream makes as it
plays.

**Downloads** and **streams at once** are checked when a play session opens
(sections Who is watching and Streams at once).

**The stream pass** names the person and carries their rights, as chino-api
read them from the bearer that asked for the pass, because a request for a
stream or a picture carries no bearer. Its user part is the account's id and
then a mark for each right the person has, in this order:

| Mark | For a person |
|---|---|
| `;play=session` | whose streams are limited or whose downloads are switched off: the play routes refuse such a pass, and such a person's bearer, with 403 `session_needed`, and serve them only for a session's pass (section Who is watching); pictures, subtitles and events take the pass as before |
| `;libraries=` and the ids joined by commas | with a list of libraries |
| `;max_height=` and the height | with a highest quality |
| `;max_rating=` and the age | with a cap, as built |

The cap's mark stays last: the services built today read the cap after the
last mark, and take the rest of the user part for the account's id.

### When a change takes effect

A change applies when the person's access token is next renewed. With the
bundled identity provider that is 5 minutes at most, the lifetime the realm
gives an access token; with an outside one, the lifetime it gives.

- Lists, title pages and the opening of a play session follow the new token.
- A title that is playing plays on under the rights it started with. An admin
  who wants it to end stops it (section Who is watching).
- A pass made before the change still shows pictures and subtitles under the
  old rights until it runs out, 6 hours at most; once play sessions are
  required (P.C12) it plays nothing.
- A stream pass, a play session, a download session and a cast session made
  before the change keep the old libraries until they run out, 6 hours at
  most.
- The rights tab says how long, from the lifetime of the admin's own access
  token, rounded up to whole minutes.

## Account lock

A person may guard their account with a code of 4 to 8 digits. Where several
accounts are signed in on one device, choosing an account that has a code asks
for it. The code is the account's: one code, on every device.

### What chino-api keeps and checks

chino-api keeps the code in its own database as a salted hash (bcrypt, cost
10), by the account's id, with the day it was set. It never answers the code
or the hash. It deletes them with the account: in a person's own deletion with
the rest of what it keeps; in an admin's, once portal-api tells it, with
`DELETE /api/v1/admin/accounts/{sub}/lock` and the admin's own bearer, that the
identity provider has deleted the account. Where chino-api doesn't answer,
portal-api keeps the account's id, never the bearer, and tells it again with
the bearer of the next admin who opens or changes people.

| Route of chino-api | For | What it does |
|---|---|---|
| `PUT /api/v1/me/lock` | the person, with their own bearer | sets, changes or removes the code: `{"code": "482913", "current": "1234", "device": "…"}`. `code` is 4 to 8 digits, or null to remove it. `current` is needed while a code is set, unless the person signed in afresh (below). Answers 204 |
| `POST /api/v1/me/lock/check` | an app, with the bearer of the account being chosen | checks `{"code": "1234", "device": "…"}`. Answers 204 when it is right, and 409 `no_code` when the account has none |
| `GET /api/v1/admin/accounts/{sub}/lock` | an admin | `{"set": true, "setAt": "2026-11-03T18:42:00Z"}` |
| `DELETE /api/v1/admin/accounts/{sub}/lock` | an admin | clears the code; 204, also when there was none |

- **Wrong tries.** A wrong `code` to the check, and a wrong `current`, answer
  403 `wrong_code` with `values.triesLeft`, 4 to 1. chino-api counts them by
  account and device, and by account: the fifth wrong try on one device, or
  the tenth on any of the account's devices within 15 minutes, answers 429
  `locked` with `values.retryAfterSeconds` and a `Retry-After` header, and no
  try is taken on that device, or on any of the account's, for 15 minutes,
  whatever is sent; the later of the two ends counts. So a code can't be
  guessed by naming new devices. A count ends with a right code, when the
  code is set, changed or cleared (every count of the account), and 15
  minutes after its last wrong try. This count, by device and by account,
  holds where ADR-0018 speaks of 5 tries on one device alone.
- **How long a code holds.** At 10 tries in 15 minutes, a code of 4 digits
  holds about five days against someone who tries all day, and one of 6
  digits more than a year. The owner keeps 4 to 8 digits and these counts; a
  wait that grows after each stop is P.C19.
- **A change without the current code** where one is set, and without a
  fresh sign-in, answers 403 `current_needed`, and isn't a try. A `current`
  that is sent is checked, and a wrong one is a try, a fresh sign-in or not.
- **The bearer** comes in the `Authorization` header alone: these routes
  refuse one in the address, 401.
- **The device** is the app's installation id: 16 random bytes in hex, which
  an app makes at its first start and keeps with its own data, through a
  sign-out and a change of server. On the web it is kept in the browser's own
  storage: one for each browser profile, made anew when the site's data are
  cleared.
- **Busy.** chino-api checks two codes at a time; a third, meanwhile, answers
  503 `account lock busy` with `Retry-After: 1`. The app sends it once more
  after a second, and then takes it as no answer.
- **A code that is no code**, anything but 4 to 8 digits, answers 400
  `code_form`.
- **A fresh sign-in stands in for the code.** A bearer whose sign-in, its
  `auth_time`, is at most 5 minutes old may set or remove the code without
  `current`, while tries are stopped too, and the counts end with it. An
  `auth_time` up to 60 seconds ahead of the server's clock counts as now, one
  further ahead as not fresh. So a person who forgot the code signs in again
  with their password and chooses a new one. ADR-0018 asks for a trial of this before
  16.C21 offers it.
- **Without a database** chino-api answers these routes 503, and
  `lock.set` is false.

### In the apps

The apps' screens are chino's: change 3.C16 for the code asked when an account
is chosen, 3.C17 for the request to set one, and 16.C21 for setting, changing
and removing it. Their rules:

- **When it is asked.** On the phone app, Android TV and the Samsung TV,
  wherever an account is chosen while the device holds two accounts or more:
  on who's watching, and on a switch from settings. The app asks
  `GET /api/v1/me` as each account to learn whether it has a code, and keeps
  the answer with the account for when the server cannot be reached.
- **Who checks.** The server, through the route above, with the bearer of the
  account being chosen. The app makes the account the active one only after
  204.
- **Without the server** an account with a code cannot be chosen: the app says
  that the server checks the code and cannot be reached. The account that was
  open stays open. An account whose last answer said it has no code opens as
  it does with the server: a code set on another device since is asked once
  the server answers again.
- **Back after a while.** Where an account on the device has a code, the app
  opens on who's watching whenever it starts, and whenever it comes back to
  the front after 15 minutes or more away, so that an account left open does
  not stay open.
- **When the open account goes**, because it signs out, is removed or its
  sign-in is refused, the app opens on who's watching, whether an account on
  the device has a code or not, and on sign in where no account is left. It
  never makes another account the active one by itself (3.C20).
- **Add account asks for the password.** On the phone, and on the web once it
  holds several accounts (3.C19), adding an account opens the identity
  provider's sign-in with `prompt=login`, so the password is asked even where
  the browser is still signed in, perhaps as another person, and no account
  opens around its code. A TV signs in with a code on another device, as
  today.
- **The one-time request.** When a device holds an account with a rating cap
  and the account being opened has no cap and no code, the app asks its person
  once, on that device, to set a code.
- **The web** keeps one account in a browser and has no chooser, so it asks
  for no code. Its account page sets, changes and removes the code like the
  apps'. Once 3.C19 is built it asks for the code as the phone app does,
  where ADR-0018 still rules a code on the web out.
- **A device with one account** asks for no code.

### An admin clears a code

The security tab of the person's page shows **account lock** with its
**status**, “set” or “not set”, and while one is set **since**, the day it was
set, and **clear code**, the danger button. It asks first, and then calls
`DELETE /api/portal/people/{id}/lock`, which portal-api passes to chino-api
with the admin's own bearer. The person then sets a new code in their app. An
admin sees that a code is set, never the code. Where chino-api doesn't
answer, `GET /api/portal/people/{id}` carries `security.lock` as null, the
status is “unknown”, and the rest of the person is as always. Clearing a code
keeps none of the four rules of the people page: an admin may clear any
account's code.

With an outside identity provider the portal lists no people, so there an
admin has no page to clear a code on. `DELETE /api/portal/people/{id}/lock`
is still served there, `{id}` the account's subject as the identity provider
names it in `sub`, and portal-api passes it on to chino-api with the admin's
own bearer, without looking the account up; `zae portal people clear-code`
calls it with `--sub` (P.C18). The fresh sign-in above works there only where
the provider puts `auth_time` into the access token and keeps it when the
token is renewed.

### What the code does not do

The code keeps a person out of another account in the apps. It does not
protect the sign-ins a device holds from someone who takes the device apart,
and it does not sign anyone out. An app changed so that it skips the question
opens any account the device holds: the code is as strong as the app, as
ADR-0018 has it, and the platform accepts that.

## Sign-in and security

Passwords, second factors and sign-ins are the identity provider's own. The
platform builds no page for them: it links to the identity provider's account
page, in one entry named **sign-in and security**.

| Where | The entry |
|---|---|
| The portal | in the avatar's user menu ([home page](./home.md), H.C2), between settings and sign out; it opens the page in a new tab |
| chino on the web | on the account page (change 16.C22); a new tab |
| The phone app | on the account page, while the phone holds one account; it opens the page in the phone's browser. With several accounts on the phone the entry is not shown, because the browser's sign-in may be another person's |
| Android TV, Samsung TV | none: a TV has no browser |

**The address.** With the bundled identity provider it is the issuer followed
by `/account/`, so `https://media.example.org/auth/realms/zaentrum/account/`.
With an outside one it is `spec.identity.accountUrl` of the platform's
resource, and without that field the entry is not shown anywhere. The chart
gives the address to chino-api as `ACCOUNT_URL`, and chino-api tells the apps
and the portal in `GET /api/config`, as `accountUrl`; it leaves the field out
when there is none.

**What the page offers** with the bundled identity provider, in Keycloak's own
look and words:

| On the page | A person can |
|---|---|
| Personal info | change their name and their email address; not their username, and not their rights, which the page does not show |
| Account security, Signing in | change their password; set up an authenticator app as a second factor, which the sign-in then asks for after the password |
| Account security, Device activity | see the devices signed in to their account, and sign one out |

This is what the identity provider's own guide describes for the version the
platform ships. ADR-0018 asks that it be seen on a running installation before
P.C15 and 16.C22 are built, with what the list of devices shows of a TV or a
phone, whose sign-in outlives a browser's.

**A lost second factor.** The security tab of the person's page shows
**second factor** with its **status**, the kinds that are set, such as
“authenticator app, passkey”, or “off”, and **remove second factor**, the
danger button, while one is set. It asks first, and then calls
`DELETE /api/portal/people/{id}/second-factor`, which removes every second
factor of the account, an authenticator app and a passkey alike, and never
the password. The person then signs in with the password alone and may add a
second factor again. A new invite link does not remove a second factor. An
admin can't remove their own second factor here, but does so under sign-in
and security, nor that of an account that administers the identity provider,
which is changed in the provider's console: the button is off, with the
reason “own account” or “administers the identity provider” beside its name,
and portal-api answers both with 409.

## Forgotten passwords

Mail is the platform's to send once an admin sets it up; how, and every word
of a mail, is in [Running the platform](./operations.md#mail). What it means
for someone who forgot their password:

| The server | Someone who forgot their password |
|---|---|
| sends mail, and the account has an email address | presses “Forgot password?” on the sign-in page and gets the identity provider's mail with a link, which works for 5 minutes, to choose a new password |
| sends mail, and the account has no address | asks an admin, who makes a new invite link, or adds the address first |
| sends no mail | reads “Forgot your password? Ask an admin for a new invite link.” on the sign-in page, and asks an admin |

- **“Forgot password?” is shown only where it works.** The realm's job
  switches the realm's password reset on with mail and off without it
  ([the sign-in page](./operations.md#the-sign-in-page), R.C5). With an
  outside identity provider the sign-in page is that provider's.
- **A new invite link** is made on the person's page, by **new invite link**
  in its actions and under **password** on the security tab, whose **status**
  is “set”, or “not set” until the person has chosen one. It does what it
  does today: the person chooses a new password with it, and their old one
  works until they do. Where mail is ready and the account has an address, the
  link's dialog offers to send it
  ([people and addresses](./operations.md#people-and-addresses), R.C4);
  otherwise the admin hands it over, as today.
- **The admin's own password.** An admin changes it under sign-in and
  security; the sentence the page says today then leads somewhere.

## Who said wrong movie

With 6.C32 ([the title page](../chino/title-actions.md), section Wrong movie) a
person can say that a title is another movie than its page says. What is kept
of them:

| What | Is |
|---|---|
| Kept by | chino-api, in its own database |
| Holds | the account's id, the title's id, the match it was said of and whose it is, when that was last answered, when it was said and when it ended |
| For the limit | the times of an account's last presses, without a title, for 10 minutes |
| Kept | until the person takes it back, until 30 days after it ended by an answer or a new match, or until the title is deleted |
| Account deleted | deleted with it, by whichever way the account goes; the catalog then gets the lower number |
| Read by | the person, as a state in the title's menu. No admin, no other service, no list, no notice |
| The catalog holds | how many people said it, a number without anybody in it |

An admin of a small household may guess who it was. Nothing in the platform
says it.

The [privacy page](../../docs/privacy.md) says what the released apps do. It
gets these words with 6.C31, and not before: in the table What the app sends,
under your server, “That a title is the wrong movie, when you say so: your
account, the title and when. The server keeps it until 30 days after it was
answered. Its administrators see how many people said it, not who”; and under
Delete account “the titles you reported as wrong” in the list of what goes.

## Who is watching

### A play session

chino-api keeps a play session for every stream: who plays what, on which
device, at which quality, since when. A session is one
player on one device, from the moment it opens until it closes. The player
opens the session before it asks for a stream, sends a beat while it is open,
and closes the session when it leaves.

| Route of chino-api | What it does |
|---|---|
| `POST /api/v1/play/sessions` | opens a session for the bearer's account. It takes `{"kind": "play", "itemId": "…", "extraId": null, "device": {"id": "…", "name": "Living Room TV", "kind": "tv"}, "client": "chino-androidtv 1.4.0"}` and answers 201 with `{"id": "…", "stream": "…", "expiresAt": "…", "beatSeconds": 30, "maxHeight": 1080}` |
| `POST /api/v1/play/sessions/{id}/beat` | says the session is alive, and what it plays: `{"state": "playing", "itemId": "…", "extraId": null, "positionSec": 1312, "height": 1080}`. Answers 204, or 410 `session_ended` with `by` (`admin`, `self` or `timeout`) and, for an admin, `name` |
| `DELETE /api/v1/play/sessions/{id}` | ends a session of the bearer's own account: the player's own as it leaves, or another one of the same person (section Streams at once). 204 |

- **Kinds.** `play` is a player with a title or one of its extras. `zap` is
  one visit to zap. `download` is a phone taking titles along.
- **The title.** The player names it at the opening, and again in its next
  beat when it goes on to another: the next episode, the next card of zap. The
  session stays the same. A `download` is for the one title it was opened for:
  a phone that takes several titles along opens a session for each, when its
  turn comes, and closes it when the title is there, its subtitles included. A
  title that waits has no session.
- **Several episodes in one file** are one download, opened for the episode
  that holds the file. For another episode of the file the opening is refused
  with 409 `episode_covered`, and `values.coveredBy` is the id of the one that
  holds it. A download of an extra is opened for the episode the extra
  belongs to.
- **The device.** `id` is the app's installation id (section Account lock).
  `name` is what the device calls itself: the name its owner gave it, else its
  model; in a browser, the browser and the system, “Firefox on Linux”. `kind`
  is `tv`, `phone`, `tablet` or `computer`.
- **A cast** is a stream of the person who cast it, on the screen it plays on.
  The phone opens the session for a screen that plays the stream by itself,
  with the phone's id followed by `/cast`, the screen's name and the kind
  `tv`. A TV app that plays a cast as its sender
  ([ADR-0022](../../docs/adr/0022-casting-starts-the-tv-app.md)) opens the
  session itself, as the sender.
- **What is checked at the opening, in this order.** The title is one the
  person may see, else 404. For a download, the right allows it, else 403
  `downloads_off`; and the title holds its own file, else 409
  `episode_covered`. For `play` and `zap`, the person is under their limit of
  streams, else 409 `too_many_streams`; for a download, the account is under
  its limit of downloads, else 409 `too_many_downloads` (section Streams at
  once).
- **The session's pass.** `stream` is a stream pass with the session's id in
  it: `;sid=` and the id, straight after the account's id. chino-api serves a
  play request that carries it only while the session is alive, and holds it
  to the person's rights as it holds every pass. For a session that ended it
  answers 410. The pass runs out with the session, 6 hours after it
  opened at the latest; a player still open then opens a new session.
  A download's pass also names its title, `;item=` and the title's id, straight
  after the session's: it opens that title, its extras, its subtitles and
  their fonts. For any other title chino-api answers 403
  `download_other_title`, and chino-stream refuses it too. Pictures it opens
  for every title the person may see, as an episode is kept with its show's
  poster.
- **Alive.** A session is alive from its opening until it is closed or
  stopped, or until 90 seconds pass without a beat. A player sends a beat
  every 30 seconds while it is open, playing or paused. A `download` sends no
  beat: its session is alive until the phone closes it, 6 hours at the
  latest. A title that is not there by then goes on with a new session for the
  same title, from where it was.
- **One a device.** Opening a session ends the one the same person had on the
  same device, without counting it: a player started again after it was
  closed without a word. A download ends only a download, and a player only a
  player, so a phone plays while it takes titles along. Of two openings of
  `play` or `zap` on a device, the one that reached chino-api last is the one
  that stays, though the other may be written after it, as the title is looked
  up in between. That late one is
  answered 410 `session_ended` with `by` `self`: nothing of it is kept, and it
  counts toward no limit. The later opening ends the other one only when it is
  itself accepted: where it is refused, the older one stays.
- **What is kept.** For each session: its id, the account's id and name as
  the bearer gave them, the kind, the device, the app, the highest quality it
  started with, when it began, its last beat with title, state, position and
  height, and when, by whom and how it ended. A session that ended is kept for
  24 hours, so that its player can be told why it ended, and then deleted.
  Nothing over time is kept. The sessions go with the account when it is
  deleted.

### A person's own devices

Changes 14.C11 to 14.C13 of [chapter 14](../chino/casting.md) are built in
chino-api, and in the apps 14.C14 to 14.C16 (the web, the phone app and Android
TV report and obey) and 14.C18 and 14.C19 (the web and the phone app show what
plays elsewhere and pause it), 14.C20 and 14.C21 (the full controls of the web
and the phone app), 14.C22 (Android TV as the remote) and 14.C24 and 14.C25
(the web and the phone app move a stream, 14.C13, and start a title elsewhere),
all in no release yet. The apps' other parts are not built. Section 14.7 says
what the apps do with it. chino-api tells each device of a person what plays on the others,
and carries what one asks of another
([ADR-0033](../../docs/adr/0033-a-persons-devices-know-each-other.md)).

| Route of chino-api | What it does |
|---|---|
| `POST /api/v1/me/devices/connect` | the device is there, for as long as this request stays open: it answers a stream of events (`text/event-stream`) |
| `POST /api/v1/me/devices/{ref}/ask` | asks one of the bearer's own devices for one thing, and answers when that device has |
| `POST /api/v1/me/devices/asks/{id}` | the asked device's answer |
| `POST /api/v1/play/sessions/{id}/take` | takes a stream over from another device of the bearer's (Moving, below) |

**The connection.** The request carries the bearer in its header, never in its
address, and says who connects:

```json
{
  "device": { "id": "…", "name": "Living Room TV", "kind": "tv" },
  "client": "chino-androidtv 1.9.0",
  "shown": true,
  "can": ["play", "pause", "seek", "back", "forward", "skip", "next", "previous", "audio", "subtitles", "stop", "start"]
}
```

`device.id` is the installation id, 32 hex digits, and `kind` is `tv`, `phone`,
`tablet` or `computer`; else 400. `shown` is the device's switch, Show on my
other devices; left out, the device is shown. `can` names the asks the app can
do; one without a volume of its own leaves `volume` out, and an ask the server
doesn't know is dropped from it. An app connects only where `/api/config` says
`features.devices`.

| The connection's refusal | When |
|---|---|
| 401 `account_deleted` | the account is deleted, or being deleted |
| 404 `devices_off` | the server can't tell devices of each other |
| 429 `too_many_devices` | the account has 32 other devices connected |
| 503 `devices_not_now` | it can, and does not just now; `Retry-After` |

The first event is the whole list, and each later one a change of it:

```
event: hello
data: {"arrived":1794768120000,"ref":"d_7Qm…","devices":[{"ref":"d_x81…","name":"Living Room TV","kind":"tv","connected":true,"can":["play","pause","…"],
      "playing":{"session":"…","itemId":"…","extraId":null,"title":"Pioneer One","code":"S01E03","state":"playing","positionSec":1043,
      "ageMs":400,"durationSec":2483,"rate":1,"audio":"a0","subtitle":null,"volume":80,"muted":false,"part":null,"startedAt":"2026-11-15T18:42:00Z"}}]}

event: device
data: {"ref":"d_x81…", …the same fields, whole…}

event: gone
data: {"ref":"d_x81…"}

event: ask
data: {"id":"…","from":"Alex's phone","until":1794768133000,"do":"seek","positionSec":1200}

event: catalog
data: {…what GET /api/v1/events sends…}
```

- **`ref`** stands for a device of this account, made from the account's id and
  the installation id with a key of the server's. The installation id itself is
  never sent to another device: the account lock counts wrong codes by it.
- **`ageMs`** is how old the position is by the server's clock, so a device
  whose clock is wrong counts on from the right place.
- **`catalog`** carries the events of `GET /api/v1/events`, so an app needs one
  connection and not two. The older route stays as it is for older apps, which
  would take any other event for a change of the catalog.
- **A title not named.** `title` is null where there is nothing to show of the
  title, whatever the reason; the ids, the code, the position, the length, the
  tracks and the part are null with it, and `state`, `rate`, `volume` and
  `muted` stay. The device is told again once the catalog has answered.
- **Kept open.** The server sends a comment every 20 seconds; an app that hears
  nothing for 45 seconds connects again. A proxy in front that ends long
  requests costs a new connection and nothing else: `hello` brings the whole
  list, and nothing of the old one is kept. The connection ends with the sign-in
  it was opened with; the app opens the next one with its new sign-in before
  that, and the server takes the later one as the device's. Deleting an account
  ends its connections at once; those of a disabled account end with their
  bearer. It is read as a stream by fetch, which the browser of the oldest TV
  the Samsung app supports, of 2018, is expected to do; that is tried on such a
  TV before 14.C17 is built.
- **Cut, or refused.** After a connection that was cut or got no answer, the app
  connects again after 1, 2, 4 and then every 8 seconds; the pauses begin at
  1 second again only after a connection that stood for a minute. Any answer
  that isn't the stream is a refusal, a gateway's 502 while the server starts
  anew among them: the app then waits as long as `Retry-After` says, at most
  5 minutes, and a minute where it says nothing, says 0 or can't be read. A 401
  gets a new bearer and one more try at once, then the minute.
- **Replaced.** A connection that another one of the installation takes the
  place of ends with the comment `: replaced`; after it the app does not connect
  again by itself. It does once it was put away and comes to the front anew, in
  a browser once a page is looked at or loaded anew: two connections opened one
  right after the other can reach the server in the wrong order, and the one
  told `: replaced` is then the one that lives.
- **Several tabs of one browser** are one device, and one tab holds the
  connection for all. An ask goes to the tab whose player opened the browser's
  play session last, while it has a title: the server keeps one session a device
  ([A play session](#a-play-session), one a device), so that title is the one
  the others see. Without such a tab it goes to one that plays.
- **Not there, not known.** A device leaves when its connection has been closed
  for 10 seconds; until then it stays `connected`, and an ask to it is
  `device_gone`. One that plays stays, with `connected` false, until its
  session ends. An older app's device is not in the list. A cast is a device of
  its own, under the screen's name, there by the phone that casts.
- **An app that vanished** without closing its connection is given up within
  about 60 seconds where chino-api has the connection itself; behind a proxy the
  proxy's time counts, at the latest the bearer's end. An app its system holds
  still stays there until then, and an ask to it ends in its time.

**The beat says more.** A player sends a beat at every change, beside the one
every 30 seconds: a start, a pause, a seek, another title, track, speed or
level. It adds `durationSec`, `rate`, `audio`, `subtitle`, `volume`, `muted` and
`part` (`intro`, `recap`, `credits` or null), all of them optional, and the
state `loading`. A drag of the volume sends at most two a second. An older
server refuses `loading`, so an app sends none of this before `/api/config` has
said `features.devices`. A beat with a change of state carries `positionSec`,
as the others draw their bar from it. Another title in a beat drops the
position, the length, the tracks and the part of the one before, so the app
sends them with it.

**An ask** names one thing of a closed list:

| `do` | With |
|---|---|
| `play`, `pause`, `back`, `forward`, `next`, `previous`, `stop` | nothing; back and forward are 10 seconds |
| `seek` | `positionSec` |
| `skip` | `part`, so that a late press skips nothing else |
| `audio`, `subtitles` | `track`, by its name (below); null for no subtitles |
| `volume` | `level` from 0 to 100, or `muted`: one of the two. A level above 0 brings the sound back |
| `start` | `itemId`, `extraId`, `positionSec`, `audio`, `subtitle`, `paused`, and `session`, a session to take over (Moving, below) |

A server without 14.C13 doesn't take `session`: it answers `ask_unknown`.

**A track's name** is the same in a beat and in an ask, whichever app says it:

| Track | Name | As |
|---|---|---|
| audio | the folder of its playlist beside the master playlist, as the master addresses it | `a0`, on the fly `audio/1` |
| subtitles | the `id` in `GET /api/v1/items/{id}/subtitles` | as it is answered |
| subtitles, a stream of the file itself | `emb:` and the `index` in `subtitle_tracks` of `/play/info` | `emb:4` |
| subtitles that are in the master alone | the folder of their playlist | `s0` |

An audio track's name is also `rendition` in `audio_tracks` of `/play/info`, for
every track, asked with the same `caps` and `q` (in no release yet). It is left
out where a title is copied whole (`mode` `passthrough`: one track, nothing to
choose), where a package's record can't be read, and for the stereo tracks of an
extra. For a player that asks with `native`, a track that is played by its 5.1
companion has that one's folder in `surround.rendition`: an ask for that folder
means this track, and what the player says it plays is the track's own
`rendition`.

A name has letters, digits and `.`, `_`, `:`, `/`, `-`, 64 at most: a beat with
another one is refused whole, so an app leaves such a track out; so does one
that can't tell a track's name for certain. An ask for a track the player
doesn't have is refused with `cannot_play`.

```
POST /api/v1/me/devices/d_x81…/ask
{ "by": "d_7Qm…", "do": "seek", "positionSec": 1200 }

200 { "state": "playing", "positionSec": 1200 }
```

`by` is the asker's own `ref`, from `hello`; the asked device is told its name
as `from`. Without it, or with one that is no device of the account's that is
there, the asks of the account are counted together and nobody is named; a
device that is left out is not named either. `by` is not checked against the
connection: a device of the account can name another of the same account.

| Answer | When |
|---|---|
| 200 | the device did it, with its state after it |
| 400 `ask_unknown` | not on the list, or a value it doesn't take |
| 401 `account_deleted` | the account is deleted, or being deleted |
| 404 `devices_off` | the server can't tell devices of each other |
| 404 `device_gone` | no such device of this account, or it is left out or not connected: another account's device answers the same |
| 409 `device_refused`, with `reason` | the device can't: `cannot_play`, `needs_click`, `not_now`, or the code its session was refused with; also where its `can` lacks the ask, so an app offers only what `can` has |
| 429 `too_many_asks` | more than 10 asks a second from one device, counted by each instance; `Retry-After` |
| 503 `devices_not_now` | the server does not hear of the devices just now; `Retry-After` |
| 504 `device_no_answer` | nothing within 3 seconds; for `start` within 20. The device may have done it all the same: its next event says what is so |

The asked device answers `POST /api/v1/me/devices/asks/{id}` with
`{"done": true, "state": "playing", "positionSec": 1200}`, or `done` false and a
reason, and gets 204, also where nobody waits any more. An ask of a cast reaches
the phone that casts, with `cast` true. A device does what it is asked one after
the other.

**Never late.** An ask holds for 3 seconds from the arrival of the asker's
request: the server drops it after that, and the app may read it later than it
was sent, as after its system held it still. `hello` says `arrived`, the
server's time in milliseconds as this connection's request arrived, and an ask
says `until`, by the same clock. As it sends that request, the app notes its own
clock, one that goes on while the device sleeps; `arrived` less that note is how
far the server's clock is ahead of its own, too much by the time the request was
on its way, so an ask counts as older than it is and never as younger, however
late the app reads it. An ask past its `until` is neither carried out nor
answered, and neither is one without `until`, or one that comes while the
difference of the clocks isn't known. Where the app's clock was set meanwhile,
it connects anew.

What a player answers, and shows:

- **A track.** An ask for a track before the player knows its tracks is
  `not_now`; afterwards, one it doesn't have is `cannot_play`.
- **A title that has ended** is `paused`, and `play` there is `not_now`.
- **A download** has no session: every ask is `not_now`. The phone app opens one
  for a download that was moved to it, and that player obeys.
- **seek** while the length isn't known is `not_now`, and so are `next` and
  `previous` while the app can't change its screen.
- **After an ask that leaves the player** (next, previous, stop) it answers
  `not_now` until the next one is there.
- **from …** The name in the line is held with the id of the episode that was
  asked for and the account, for 20 seconds at most. A key of the TV's own
  remote, a tap or a click in the player takes the line away; the controls
  stay. Without a name it reads “from another device”.

A press asks only what its button said as the press began, of the device it
said it of.

Asks sent at the same moment have no order: an app sends the next one when it
has the answer to the one before. A device does only what is on the list, with
titles the account may see: an ask is no way around a right, a cap or the limit
of streams.

**Moving** (14.C13, built in chino-api; the web and the phone app use it
(14.C24, 14.C25); all in no release yet).
An app offers and does it where `/api/config` says `features.device_moves`,
which is true where `features.devices` is. The remote asks the new device for a
`start` with `session`, the session to take over.

1. **The new device opens its session** with `"from": "…"`, the id of the old
   one. Where that is a player of the same account, alive, on another device and
   with the same title, the answer names it in `from` too: the new session waits
   for it, for 20 seconds, and the two count as one for the limit of streams.
   Otherwise `from` is null in the answer, and the session is one like any
   other: there is nothing to take over. A session that waits, and one of zap,
   named in `from` count as none; `from` on an opening of zap or of a download
   is 400. An opening without `from` has none in its answer.
2. **It loads the title**, paused at the place, and calls
   `POST /api/v1/play/sessions/{id}/take` for the old session, with
   `{"session": "…"}`, its own, as soon as it can play: a beat doesn't keep a
   session that waits past its 20 seconds. `take` does, or the end of the old
   session before then. **It saves no place before `take` is answered**: where
   the old device doesn't hand over, a place saved since the take began is read
   as the old one's.
3. **The old device hands over.** chino-api asks it for `handover`, with the
   title. It pauses, saves its place, answers with the state it had and where
   exactly it was, and closes its player without a word; its session it leaves to
   chino-api. It is waited for 2 seconds from the arrival of the take, though
   the ask's `until` is later; a later answer changes nothing. A device that is
   connected and can't, or says nothing, is taken at the place it saved since
   the take began, else at its last beat's position, counted on, at most to the
   title's length. One that isn't connected is taken at the last position it
   said or saved, not counted on.
4. **chino-api ends the old session** and answers
   `{"positionSec": 1043, "state": "playing"}`. The new device goes on from
   there, or stays paused where the state is `paused`, and answers the `start`.
   `positionSec` may be a place that was saved, not what a player said last,
   and `null` where nothing says one: the title's own place then holds, as at
   any opening. A position handed over is not held to the title's length, so
   the new device seeks to its own title's end at most.

| Answer to `take` | When |
|---|---|
| 200 | taken over, also where the same session asks again; `positionSec` is null where nothing says one |
| 400 | the body names no session |
| 404 `devices_off`, 503 `devices_not_now` | as for an ask |
| 409 `not_waiting` | the session in the body doesn't wait for this one |
| 409 `other_title` | the old device plays another title, its session lives and it did not hand over: it plays on, and the new session has ended |
| 410 `session_ended` | the session in the body has ended |

- **Another title meanwhile.** An old device that goes on to another title while
  it is asked, and hands over, is taken over all the same, with the position and
  state it said. One that went on and ended without handing over: 200, with the
  place saved for the title since that session began; it is not marked moved, so
  its late place of the other title is written.
- **Once at a time.** A second `take` isn't sent before the first is answered:
  where the old device has gone on to another title meanwhile, the second one
  ends the new session. After no answer the same body again gives the same
  answer.
- **Once more.** After a 5xx, or a 410 with `by` `timeout`, the app opens once
  more with the same `from` and takes again, once: the old session, whose player
  may have closed already, holds its place for up to 90 seconds otherwise. A
  second failure is `not_now` for the device that asked.
- **Not now.** A plain 404 to `take`, without `devices_off`, comes from an
  instance that is being updated; so does a 409 `too_many_streams` to an opening
  with `from`, which also comes where there was nothing to take over and the
  account is at its limit. The new device answers `not_now`, and the old one
  plays on.

- **Not taken over in time.** When 20 seconds pass and the old session lives,
  the new one ends, `by` `timeout`, and the old one stays as it is. Where the old
  one ended meanwhile, closed at its own device or run out, the new one doesn't
  end for that: it counts from then on like any other, so nobody plays two
  streams for one, and `take` answers from what the old one last said.
- **One waits.** Of two sessions opened with the same `from`, the later ends the
  earlier, `by` `self`, unless that has taken over already. An admin's stop of
  the old session ends the waiting one too; the person's own close of it leaves
  the waiting one.
- **The old player says nothing.** Its session's end is told as `by` `self` with
  `moved` true, at a beat, at a play request and as it saves its place; it stops
  and opens nothing anew. An app from before 14.C13 reads `self` and says that the stream
  was stopped from another device; a word it doesn't know it would take for a
  session that ran out, and would open the next.
- **`handover`** is chino-api's own. An app that does it names it in `can`; the
  other devices are not told, and are answered `ask_unknown` when they ask for
  it. A cast hands over through the phone that casts, with `cast` true.
- **No position after it.** A player that saves its place
  (`POST /api/v1/items/{id}/progress`) names its session in `session`. From one
  that was moved, a late position is refused with 410 `session_ended`, so it
  doesn't undo where the new device is.

**Several instances, without Kafka.** An app's connection ends at one instance
of chino-api, and the other device's perhaps at another. They tell each other
through the database they share, with PostgreSQL's `NOTIFY`, in the same
transaction as the beat. Each instance holds one connection that listens, and
reads what changed. An ask travels in the message itself and is in no table.
Behind a connection pooler that hands a connection out for each transaction,
listening doesn't work ([its own
documentation](https://www.pgbouncer.org/features.html)); chino-api then takes a
second, direct address of the database. At its start it sends itself a message:
when that doesn't arrive, `features.devices` is false, the routes answer 404,
and the apps show none of it. An instance that loses its listening connection
closes the apps' connections, so that they come back with a whole list.

**What it costs.** One open request for each app in front or playing. For 20
people with 3 devices each open at once that is 60, and one database connection
an instance. A beat stays one small write.

**What is kept.** One row for each device while it is there: the account, the
installation id, the name, the kind, `client`, `shown`, `can`, and the
connection it is there by. The instance that holds
the connection refreshes it every 20 seconds; a row nobody has refreshed for 45
seconds counts as gone, and is deleted. Nothing is kept over time: not which
devices a person has, not when they were on, not what was asked. An admin sees
the streams under watching now, and no list of anybody's devices.

A move adds nothing that is kept longer: what a take needs is on the two play
sessions, which go as every session goes. The first start of a chino-api with
14.C13 needs the table of the sessions to itself to add it. Where something
holds the table for more than 5 seconds, as a dump of the database does, the
start ends with `store migrate failed` and is tried again; beats and play
requests wait those 5 seconds at most each time.

### The page watching now

**watching now** is the people console's second view, at
`/portal/people/watching`. It is a table of the streams that are alive, of the
kinds `play` and `zap`, newest first, and it asks again every 10 seconds.

| Column | Shows |
|---|---|
| **person** | the account's name |
| **title** | a movie with its year, “Sintel (2010)”; an episode with its show and code, “Pioneer One · S01E01 · Earthfall”; an extra with its title, “Sintel · trailer”; “zap” |
| **device** | its kind and name, “TV · Living Room TV” |
| **quality** | the name of the quality playing, “High (1080p)”, as chapter 11 names it; “paused” beside it while the player is paused |
| **since** | when it began and for how long, “18:42 · 35 min” |
| | **stop**, a quiet button |

**stop** asks first, in the design system's dialog: whose stream of what on
which device stops. Then the session is ended, with the admin's name. The
person's player stops at its next beat, 30 seconds at most, or sooner when it
asks for its next segment, and says who stopped it (change 17.C16). Stopping
ends that stream. It takes nothing from the person: they can start a title
again, unless their account is switched off or their rights changed.

| Route | What it does |
|---|---|
| `GET /api/v1/admin/play/sessions` of chino-api | for an admin: the sessions that are alive, each with `id`, `sub`, `name`, `kind`, `title` (its name, year, kind and, for an episode, show and code), `device`, `client`, `state`, `height`, `quality` (the name), `startedAt`; and `required`, whether a stream needs a session (P.C12) |
| `DELETE /api/v1/admin/play/sessions/{id}` of chino-api | for an admin: ends the session, with `by` admin and the admin's name |
| `GET /api/portal/streams`, `DELETE /api/portal/streams/{id}` of portal-api | what the page calls: portal-api passes them to chino-api with the admin's own bearer |

While a stream does not yet need a session, a banner above the table says that
an app that has not been updated plays without showing here.

## Streams at once

The limit of streams at once is checked when a play session opens, never while
a title plays.

- chino-api counts the person's sessions that are alive, of the kinds `play`
  and `zap`, on other devices. A paused one counts: its player is open.
- When the count has reached `max_streams`, the opening is refused with 409
  and the streams that count:

  ```json
  {
    "error": "too_many_streams",
    "maxStreams": 2,
    "sessions": [
      {
        "id": "…",
        "device": { "name": "Living Room TV", "kind": "tv" },
        "title": "Sintel (2010)",
        "state": "paused",
        "startedAt": "2026-11-15T18:42:00Z"
      }
    ]
  }
  ```

- The player lists those streams, by device, title and time, and offers
  **stop** on each (change 17.C16). **stop** calls
  `DELETE /api/v1/play/sessions/{id}`, and the player then opens its own
  session again and plays. The stopped device's player says that the stream
  was stopped from another device.
- A stream that ended without saying so, because its app was closed or its
  device lost the network, stops counting 90 seconds after its last beat.
- A download is not counted as a stream; it has its own limit of 5 an account,
  the same for everyone. chino-api counts the account's downloads that are
  alive on other devices. At 5 the opening is refused with 409
  `too_many_downloads`, with `maxDownloads` in place of `maxStreams` and the
  downloads that count in `sessions`. The phone lists them, by device, title
  and time, and offers **stop** on each, as a player does for streams.
- From P.C8 on, chino-api serves the play routes to a person with the right
  only for a session's pass: the pass an app gets without a session is marked
  `;play=session` (section What chino-api does with them). So an app that
  opens no session cannot go around the limit: it plays nothing for that
  person. That mark is not built: today a play request without a session is
  served.

## From a terminal

What an admin does on the people page can be done with `zae` too. portal-api
declares the commands in its capability descriptor, named `portal`, as
[Running the platform](./operations.md#commands-from-a-terminal) sets out
([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md)).
Each calls the route the page calls, with the admin's sign-in, and the four
rules portal-api keeps today hold (section Accounts and the People page): the
last enabled admin stays one, nobody changes their own role, switches
themselves off or deletes themselves, an account that administers the
identity provider is changed there alone, and with an outside identity
provider every change is refused with the page's sentence.

A person is named by their username. portal-api's people routes take, in the
place of an account's id, `username:` and a username,
`/api/portal/people/username:mia`; a value without that start is an id, as
today. So a username shaped like an id is never taken for one. portal-api
serves `GET /api/portal/people/{id}`, one person as the list answers each,
the invite included, which `people set` reads as its plan. P.C2 names the
same route and adds the rights to it; whichever of the two is built first
serves it, so P.C17 doesn't wait for P.C2.

A username can move to another account between a question and the change. So
`people invite`, `people set`, `people remove`, `people clear-code` and
`people remove-second-factor` each read
`GET /api/portal/people/username:{username}` as their plan, and the id it
answers goes with the change as `ifAccount` (section The person's page).
A `zae` from before `bind`
([a question that goes by its plan](../../docs/extending/cli.md#a-question-that-goes-by-its-plan))
sends the change without it.

| Command | Does | Calls |
|---|---|---|
| `zae portal people` | everyone, as the page lists them: name, username, email address, role, rating cap, status and invite; `--role`, `user` or `admin`, and `--status`, `enabled` or `disabled`, narrow the list, which portal-api narrows by its parameters `role` and `status` | `GET /api/portal/people` |
| `zae portal people add <username>` | adds a person with `--name`, `--role`, `user` or `admin`, `--rating-cap`, an age from 0 to 21, and `--email`; `--send` mails the link where mail is set up. Asks first; then prints the first invite link once, with the dialog's sentences and what became of the mail | `POST /api/portal/people`, `--send` as `sendInvite` |
| `zae portal people invite <username>` | makes a new invite link, which stops the older ones, and prints it once, with the dialog's sentences and what became of the mail; `--send` mails it. Asks first, with the person's name | `POST /api/portal/people/username:{username}/invite` |
| `zae portal people set <username>` | changes what it is given: `--name`, `--role`, `--rating-cap`, `none` taking the cap off, `--email`, empty taking the address off, and `--enabled`, `--enabled=false` switching the account off. Asks first, with the person as they are now, which its plan reads, and each value given | `PATCH /api/portal/people/username:{username}`; the plan `GET /api/portal/people/username:{username}` |
| `zae portal people remove <username>` | deletes the person with what the apps keep of them; shows the person's name and asks for the username to be typed | `DELETE /api/portal/people/username:{username}` |

Once P.C2 is built, `people set` takes the rights too: `--libraries`, once
for each library's id and given empty for every library, `--downloads`,
`--max-height` and `--max-streams`, each `none` for no limit; and `people`
shows them in a column limits, as the page does.

What each command prints is the descriptor's `output`, in the words of the
section Words ([how an answer is shown](./operations.md#how-an-answer-is-shown)):
the link and the dialog's sentences as lines on the answer, the link's end
written as a date; what became of the mail as the sentence `mail` picks;
the question of `people set` as the person's fields read by its plan, each
right written as the column limits writes it; above them `zae` lists the values
given, as it does for every declared command.

Who is watching, an account's code and a second factor (P.C18), each once
the change it rests on is built:

| Command | Does | Calls |
|---|---|---|
| `zae portal watching` | once P.C10 is built: the streams that are alive, newest first, as the page watching now has them: the stream's id, person, title, device, quality, since | `GET /api/portal/streams` |
| `zae portal watching stop <id>` | once P.C10 is built: ends a stream, with the admin's name, as **stop** does; asks first | `DELETE /api/portal/streams/{id}` |
| `zae portal people security <username>` | not declared yet: whether a code is set and since when, and whether a second factor is on, as the security tab says them | `GET /api/portal/people/username:{username}`, its `security` |
| `zae portal people clear-code <username>` | clears the person's account code, as **clear code** does; asks first. Where none is set it says so, asks nothing, changes nothing and ends with 0, with `--yes` too; where that isn't known it asks. With an outside identity provider `--sub` and the account's subject in place of the username; `--sub` is not declared yet | `DELETE /api/portal/people/username:{username}/lock`; with `--sub`, `DELETE /api/portal/people/{sub}/lock` |
| `zae portal people remove-second-factor <username>` | removes the person's second factor, as **remove second factor** does; asks first. Where there is none it says so, asks nothing, changes nothing and ends with 0, with `--yes` too | `DELETE /api/portal/people/username:{username}/second-factor` |

## Changes

Every difference between the section As built and the target is one change in
the table. A change names where it is built, what is there today and the
target, with the section that sets it out; it is built as its row says, and
nothing else changes with it. Each change starts as proposed. A target that
starts with “Recommended” holds a choice that is the owner's. The changes in
chino's chapters that belong to this page are 3.C16 and 3.C17
([chapter 3](../chino/start.md)), 16.C21 and 16.C22
([chapter 16](../chino/settings.md)) and 17.C16
([chapter 17](../chino/errors.md)).

| No. | Change | Where | Today | Target | Status |
|---|---|---|---|---|---|
| P.C1 | The rights as values on the account and claims in the token | Operator, Docs | the realm's user profile declares one attribute of the platform's, `max_rating`, and the realm's job keeps one mapper for it, `max-rating`, on five clients; the prerequisites name one claim for an outside identity provider | the section On the account and in the token: the attributes `libraries`, `downloads`, `max_height` and `max_streams` declared for admins alone, and their mappers on the same five clients, kept by the realm's job before the audience, in new realms and at the next upgrade of an old one; the prerequisites name the five claims and their types; the realm's job also puts the time of the sign-in, `auth_time`, into the tokens of the five clients (the client scope `basic`, which the imported realm lacks, or a mapper of the session's own), as a fresh sign-in in place of an account's code needs it (P.C13) | built |
| P.C2 | A person's rights through portal-api | Server | portal-api reads and writes a name, a role, a switch and `maxRating`; there is no route for one person | portal-api, the section The person's page: `libraries`, `downloads`, `maxHeight` and `maxStreams` in the list and in `PATCH`; `GET /api/portal/people/{id}`; a right on an admin refused with 400; a library id the catalog does not name refused with 400 unless the account holds it (amended on 22 December 2026); every value read back after it is written | built |
| P.C3 | The people worklist and the person's page | Portal | one page: a table with four icon buttons in each row, and a dialog with Name, Username, Role and Rating Cap; no page for one person, no search, no filter; labels in capitals, “Add Person”, “Rating Cap” | the section The person's page: the views people and watching now in the console's own navigation; people a worklist with a filter bar and the columns name, username, role, limits, status and invite; a row opens the person's page, a detail page with the tabs account, rights and security, the actions new invite link, switch off or on and delete; the forms of account and rights with the design system's footer, save changes always to press, unsaved changes and cancel, a save asking nothing and a toast after it; a question only before new invite link, switch off and delete; the words of the section Words, labels in lowercase; with an outside identity provider the claims to map (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05). Missing on 22 December 2026: the view watching now (P.C11) and the fields downloads (with P.C8 and P.C9) and streams at once (with P.C8) | approved |
| P.C4 | chino-api reads the rights and says them | Server | chino-api reads `max_rating` from a bearer and nothing else of a person's; `GET /api/v1/me` answers the account's id alone; the stream pass carries the id and the cap | chino-api, the section What chino-api does with them: the five claims read from every bearer, a claim gone wrong counted as the strictest value; `GET /api/v1/me` with `name`, `rights` and `lock`; the stream pass with a mark for the libraries, the height and the cap, the cap's last; the mark of a play session comes with P.C8 | built |
| P.C5 | A person sees their libraries only | Server | the catalog keeps one set of titles, and nothing holds a person to a part of it | once the catalog keeps libraries ([the library](../catalog/library.md), L.C1): katalog-api, katalog-manager and chino-api hold a person to the list in their token, as the section What chino-api does with them sets out: the claim `libraries`, the parameter `libraries` on every catalog request and on `GET /api/v1/visible`, the stream pass's list, a title of another library answered as one that is not there, in every list, count and route that is held to the rating cap today | built |
| P.C6 | The highest quality | Server | chino-stream leaves out what a client's `caps` say it cannot decode; nothing limits a person | chino-api and chino-stream, the section What chino-api does with them: `max_height` put on every play request chino-api proxies for a person with the right, a client's own taken out; chino-stream serves no rendition that is taller, in the master, in `/info` and by its own address | approved |
| P.C7 | Play sessions | Server | no server keeps a session for a stream: chino-api proxies the play routes, saves positions and logs playback events | chino-api, the section A play session: the three routes, the kinds play, zap and download, the checks at the opening, the session's pass, alive for 90 seconds after a beat, one a device, what is kept and for how long; a download refused for a person whose downloads are switched off, whose pass is marked `;play=session`; any other play request without a session is served as today. Missing on 29 December 2026: the mark `;play=session` on the pass of a person whose downloads are switched off, so a download without a session goes through | approved |
| P.C8 | Streams at once | Server | nothing counts a person's streams | chino-api, the section Streams at once: the opening of a session refused with 409 `too_many_streams` and the list of the person's streams once `max_streams` is reached; a person's own session ended from another device; the pass of a person with the right marked `;play=session`, so that the play routes serve them only for a session's pass. Missing on 29 December 2026: the mark `;play=session` and the answer 403 `session_needed`, so a play request without a session is served, neither counted nor refused | approved |
| P.C9 | The players open a play session | Web, Phone app, Android TV, Samsung TV | a player asks for a stream with the account's stream pass; no app keeps an installation id or names its device to the server, and the Samsung TV sends no playback events | every player, zap and the phone's downloads open a session before they ask for a stream, with the app's installation id and the device's name and kind, play with the session's pass, send a beat every 30 seconds, which names the title again when it changes, and close the session as they leave (section A play session); a cast is a session of the person who cast it, for the screen it plays on; what they say when the opening is refused or the session ends is 17.C16. Missing on 29 December 2026: the phone's downloads open no session and ask for their streams with the account's stream pass | approved |
| P.C10 | The streams playing now, and stopping one | Server | no route lists who is watching, and nothing ends another person's stream | chino-api: `GET` and `DELETE /api/v1/admin/play/sessions`, for an admin, each session with its person, title, device, quality and start; portal-api: `GET /api/portal/streams` and `DELETE /api/portal/streams/{id}`, which pass them on with the admin's bearer (section The page watching now). Missing on 29 December 2026: portal-api's two routes; chino-api's two are built | approved |
| P.C11 | The page watching now | Portal | none | the section The page watching now: a table of person, title, device, quality and since, asked again every 10 seconds; stop, after a question; the banner while a stream needs no session; its states and words | approved |
| P.C12 | A stream needs a session | Server | chino-api serves every play route for an account's own stream pass or bearer | Recommended: from the release in which the fourth app is built to P.C9, chino-api serves every play route only for the pass of a session that is alive, so every stream is listed and can be stopped; `required` in the list of P.C10 says so. The other choice is to keep serving an account's own pass for good, which leaves the page incomplete for an app that is not updated | approved |
| P.C13 | The account lock on the server | Server | no code: nothing is kept or checked when an account is chosen | chino-api, the section What chino-api keeps and checks: the code as a salted hash by account; `PUT /api/v1/me/lock`, `POST /api/v1/me/lock/check`, `GET` and `DELETE /api/v1/admin/accounts/{sub}/lock`; 5 wrong tries, then 15 minutes, by account and device; a sign-in at most 5 minutes old in place of the current code; deleted with the account | built |
| P.C14 | The security tab: clearing a code, removing a second factor | Server, Portal | an admin cannot see or change either; a lost second factor needs the identity provider's admin console, which is not on the public host | portal-api: `security` in `GET /api/portal/people/{id}`, `DELETE /api/portal/people/{id}/lock` and `DELETE /api/portal/people/{id}/second-factor`; the portal: the security tab with account lock, second factor and password, each with its question (sections An admin clears a code and Sign-in and security); `security.lock` null where chino-api didn't answer; the second factor's removal takes an authenticator app and a passkey, never the password, and answers 409 for the admin's own account and one that administers the identity provider; with an outside identity provider the clearing of a code is still served, by the account's subject (amended on 12 December 2026, the owner) | built |
| P.C15 | Sign-in and security: one address, one entry | Operator, Server, Portal | the identity provider's account page is on the public host and nothing leads to it; the platform's resource has no field for it; the portal's bar has no user menu | the platform's resource takes `spec.identity.accountUrl` for an outside identity provider; the chart gives chino-api `ACCOUNT_URL`, derived with the bundled one; `GET /api/config` answers `accountUrl`; the portal's user menu, which H.C2 builds, holds sign-in and security while there is an address (section Sign-in and security). chino's entry is 16.C22 | approved |
| P.C16 | A new stream pass when the account changes | Web, Android TV | Android TV keeps one stream pass while the app runs and drops it only when an account is deleted; the web keeps it with the browser tab and not by account, also after a sign-out | both drop the pass when the account changes or signs out, and ask for a new one as the account now active, as the phone app does; so nobody's streams and pictures are served under another person's rights | built |
| P.C17 | People from the CLI | CLI, Server | the people page alone lists people, adds one, makes an invite link, changes a name, a role, a rating cap or the switch, and deletes one; portal-api's routes also take an address and mail a link, which the page doesn't offer; `zae` has no command for any of it | section From a terminal: portal-api declares `zae portal people`, `people add`, `people invite`, `people set` and `people remove` in its capability descriptor of version 2 ([Running the platform](./operations.md), R.C23); its people routes take `username:` and a username in the place of an account's id, and `GET /api/portal/people` takes `role` and `status`; portal-api serves `GET /api/portal/people/{id}`, one person as the list answers each, which `people set` reads as its plan and P.C2 names too, whichever of the two is built first serving it; an invite link printed once, with the dialog's sentences; the rights as flags of `people set` once P.C2 is built (ADR-0025, the owner 2026-12-05) | built |
| P.C18 | Who is watching, a code and a second factor from the CLI | CLI, Server | the page watching now and the security tab will be the portal's alone | section From a terminal: portal-api declares `zae portal watching`, `watching stop`, `people security`, `people clear-code` and `people remove-second-factor` in its capability descriptor of version 2 ([Running the platform](./operations.md), R.C23), each once P.C10 or P.C14 is built, with the questions and words of the page and the tab; `people clear-code --sub` clears a code by the account's subject where the identity provider is an outside one (ADR-0025) (the owner 2026-12-05; amended on 12 December 2026) | approved |
| P.C19 | A wait that grows after wrong codes | Server, Phone app, Android TV, Samsung TV, Web | after 5 wrong codes on a device, or 10 on the account's devices, no try is taken for 15 minutes, every time | the section What chino-api keeps and checks: each stop of an account's tries, on a device or over all of them, lasts longer than the one before within a day: 15 minutes, then 1 hour, then 4 hours, the count starting again a day after the last wrong try; `values.retryAfterSeconds` and `Retry-After` say the wait; the apps write it as they write the 15 minutes, “Try again in 1 hour.”, “Try again in 4 hours.” | proposed |

## States

The people console's states follow the design system's
[empty states](https://nalet.github.io/design-system/patterns/empty-states/)
and [loading and progress](https://nalet.github.io/design-system/patterns/loading-and-progress/).

| State | What shows |
|---|---|
| people: loading | nothing for 0.4 seconds, then grey rows in the shape of the table; a screen reader hears “Loading the people” |
| people: nobody matches the filters | under the filter bar, “no people match” over “Change the search or the filters.” |
| people: couldn't load | the empty state for an error: “couldn't load the people”, the reason by cause, **try again**, and the status under **details** |
| people: an outside identity provider | no table: the sentence, **open identity provider**, and the claims to map |
| people: the people client has no secret | no table: the sentence portal-api gives today, which names the Secret it needs |
| add person: added, and no invite link could be made | the person's page, under the warning banner “The person is added, but no invite link could be made: use new invite link.” |
| The person's page: loading | grey blocks in the shape of the heading and the form |
| The person's page: the account is gone | the empty state: “this person isn't here anymore”, **back** |
| The person's page: the admin's own account | Role, **new invite link**, **switch off** and **delete** are off, each with the reason “own account” |
| The person's page: the last enabled admin, not the admin's own account | **switch off** and **delete** are off, each with the reason “last admin” |
| The person's page: an account that administers the identity provider | the forms are shown and off, under the information banner “This account administers the identity provider itself. Change it in the identity provider's admin console.”; **new invite link**, **switch off** and **delete** are off, each with the reason “administers the identity provider” |
| The rights tab: an admin | the five fields are off, under the information banner “An admin has no limits. Make this account a user to set some.” |
| The rights tab: one library, or none yet | Libraries is not shown, unless the account holds a list |
| The rights tab: an id the catalog does not name | the id as a choice of Libraries, and under the field “not in the catalog” with the id |
| The rights tab: the catalog did not answer | Libraries shows what the account holds and can't be changed, over “the catalog did not answer” and **try again**; the rest of the form saves, and so does every library chosen before the catalog stopped answering; a list chosen before then stays typed, over “not saved: the catalog did not answer” |
| A change the server refused | the form stays as it was typed, under the error banner with portal-api's sentence; libraries typed over a list that has changed meanwhile are let go, and the field shows what the account holds |
| The security tab: chino-api did not answer | the status of account lock is “unknown”, with **try again**; the rest of the tab shows |
| The security tab: the person can't be read | “couldn't load security” with why and **try again**; the status of password is “unknown”, and **new invite link** is there |
| The security tab: an outside identity provider | the tab does not exist: there is no person's page |
| watching now: loading | grey rows in the shape of the table |
| watching now: nobody | the empty state: “nobody is watching”, over “A stream shows here while it plays.” |
| watching now: couldn't load | the empty state for an error: “couldn't load the streams”, the reason by cause, **try again** |
| watching now: asking again failed | the table stays, under the warning banner “Couldn't refresh the streams; this is what played 20 seconds ago.”, with **try again** |
| watching now: a stream ended while its question was open | the question closes, and the toast says “That stream had ended already” |
| watching now: a stream needs no session yet | the information banner above the table |

What the servers answer, and what each answer means to a client:

| Answer | From | Means |
|---|---|---|
| 400 `code_form` | chino-api, the lock | the code is not 4 to 8 digits |
| 403 `wrong_code`, with `values.triesLeft` | chino-api, the lock | a wrong code, tries 1 to 4 |
| 403 `current_needed` | chino-api, the lock | a change without the current code where one is set, and without a fresh sign-in; not a try |
| 429 `locked`, with `values.retryAfterSeconds` | chino-api, the lock | the fifth wrong try on a device, or the tenth on the account's devices within 15 minutes: no try is taken for 15 minutes |
| 409 `no_code` | chino-api, the check | the account has no code: it is chosen without one |
| 503 `account lock busy`, with `Retry-After: 1` | chino-api, the lock | two codes are being checked: the app sends it once more after a second, then takes it as no answer |
| 404 | chino-api, opening a session | the title is not one the person may see |
| 403 `downloads_off` | chino-api, opening a session | downloads are switched off for the account |
| 409 `episode_covered`, with `values.coveredBy` | chino-api, opening a download | the episode is in another episode's file: the phone opens the download for that one |
| 409 `too_many_streams`, with `sessions` | chino-api, opening a session | the person's limit of streams is reached |
| 409 `too_many_downloads`, with `maxDownloads` and `sessions` | chino-api, opening a download | the account has 5 downloads alive on other devices |
| 403 `download_other_title` | chino-api, a request with a download's pass | the pass is for another title: the phone opens a session for each title |
| 410 `session_ended`, with `by` and `name` | chino-api, a beat, a play request or a late opening | the stream was stopped, or ran out; a late opening was overtaken by a later one of the device |
| 403 `session_needed` | chino-api, a play request | the person's streams are limited or their downloads switched off, and the request carries no session's pass |
| 400 | portal-api, a person | a value it does not take, in a sentence for the admin |
| 409 | portal-api, a person | a change the rules do not allow, in a sentence for the admin |
| 409 `libraries_changed` | portal-api, a person | the account's list is not the one the change was made over: nothing is written |
| 409 `account_changed` | portal-api, a person | the account is not the one the change was meant for (`ifAccount`): nothing is changed |
| 502 | portal-api, a person | the identity provider did not keep a value, or did not answer; for a change that names libraries, the catalog did not answer |

## Words

Labels are in the design system's lowercase monospace voice, sentences in
sentence case. A name in a sentence is the person's own; Mia and Alex Urban
stand for any.

| Where | Text |
|---|---|
| The console's navigation | “people” · “watching now” |
| The window's title | “people · zaentrum” · “watching now · zaentrum” · the person's name, “Mia · zaentrum” |
| people: above the table | “people” · “add person” · the search “search people…” · “role”: “all roles”, “admin”, “user” · “status”: “all”, “enabled”, “disabled” |
| people: the columns | “name” · “username” · “role” · “limits” · “status” · “invite” |
| people: the cells | “you” · “admin” · “user” · “identity provider” · “none” · “1 library”, “2 libraries” · “up to 12” · “no downloads” · “High (1080p)” · “1 stream”, “2 streams” · “enabled” · “disabled” · “invited” · “joined” · “link expired” · “link revoked” |
| people: the invite's hints, as today | “The link works for 3 more days.” · “They chose their password with the link.” · “The link stopped working: send a new one.” · “The link expired before it was used: send a new one.” |
| people: an outside identity provider | “People sign in with your identity provider. Add them, change them and give them their roles there.” · “open identity provider” · “What a person may do travels in their token. To limit a person, map these claims in your identity provider:” · “libraries, a list of library ids” · “max_rating, an age” · “downloads, false to switch them off” · “max_height, 480, 720, 1080 or 2160” · “max_streams, a whole number” |
| add person | “add person” · “Name” · “Username” · “What they sign in with, in every app: letters a to z, digits, and . _ - between them. It cannot change later.” · “Role” · “user: watches” · “admin: runs the server and its people” · “Rating cap” · “An age from 0 to 21. Titles rated above it are hidden, in every app. Empty: no cap.” · the buttons “add person” · “cancel” |
| The person's page | the person's name · “mia · user · enabled” · “new invite link” · “switch off” · “switch on” · “delete” · “account” · “rights” · “security” · “cancel” · “save changes” · “unsaved changes” · why an action is off, beside its name: “own account” · “last admin” · “administers the identity provider” · “disabled” (amended on 22 December 2026) |
| The rights tab | “Libraries” · “every library” · a library's name, or “2 chosen” · “clear libraries” · “None chosen: every library, and each one added later.” · “not in the catalog” · “the catalog did not answer” · “not saved: the catalog did not answer” · “try again” · “Rating cap” · “Downloads” · “Off: no app offers this account a download.” · “Highest quality” · “no limit” · “Ultra (2160p)” · “High (1080p)” · “Medium (720p)” · “Low (480p)” · “Nothing sharper plays for this account, on any device.” · “Streams at once” · “no limit” · “1” to “10” · “How many devices this account plays on at the same time.” · “A change applies to what this account starts next, within 5 minutes. A title that is playing plays on; stop it under watching now.”, with the number the page works out (section When a change takes effect) |
| The questions before what can't be undone | the titles “switch Mia off?” · “delete Mia?” · “new invite link for Mia?” · the buttons “switch off” · “delete” · “make link” · “cancel” · the lines of today, each with a capital and a full stop: “They cannot sign in any more; where they are signed in, the apps stop within five minutes.” |
| `zae portal people set`'s question | each value given, as `zae` lists a declared command's inputs, under its name; then “now” and the person's fields: “name”, “role”, “rating cap” (“none”, “up to 12”), “status” (“enabled”, “disabled”), and once P.C2 is built “libraries” (“every library”, “1 library”, “2 libraries”), “downloads” (“on”, “no downloads”), “highest quality” (“no limit”, “High (1080p)”) and “streams at once” (“no limit”, “1 stream”, “2 streams”) · “go on? [y/N]” (amended on 22 December 2026, the owner) |
| The questions of `zae portal people invite` and `people remove` | each value given, as `zae` lists a declared command's inputs, under its name; then “name” and the person's name · for `people invite` “go on? [y/N]”, for `people remove` “type {username} to go on:” (amended on 22 December 2026) |
| `zae portal people add` and `people invite`, after the question | “invite link for {username}:” and the link · “Send {username} this link. With it they choose their own password, then sign in on any app with their username.” · “Works once, until {date}. It is shown only now; a new one replaces it.” · with `--send`, by `mail`, the sentences of the link's dialog in [Running the platform](./operations.md#words-of-the-people-page-and-the-sign-in-page), {address} the address given, or for `people invite` the `email` its route answers, {name} the username (amended on 22 December 2026, the owner) |
| The security tab | “account lock” · “status” · “set” · “not set” · “unknown” · “since” · “3 Nov 2026” · “clear code” · “second factor” · “authenticator app” · “passkey” · “recovery codes” · “on”, for a kind without a word of its own · “off” · “remove second factor” · why it is off: “own account” · “administers the identity provider” · “password” · “new invite link” · “couldn't load security” (amended on 22 December 2026) |
| clear code | “clear code” · “Mia's account opens without a code on a shared device until Mia sets a new one.” · “cancel” · “clear code” · the toast “Mia's code cleared” |
| remove second factor | “remove second factor” · “Mia signs in with the password alone until Mia adds a second factor again.” · “cancel” · “remove second factor” · the toast “Mia's second factor removed” · refused for the admin's own account: “Your own second factor is changed under sign-in and security, not here.” |
| `zae portal people clear-code` and `people remove-second-factor` | the line of the question above, then “{username}'s code cleared” or “{username}'s second factor removed” · where there is nothing to clear, “code: not set” or “second factor: off” once, and no question (`confirm.done`, [Running the platform](./operations.md#how-zae-runs-a-declared-command)); from a `zae` from before `done`, before the question and after it · where chino-api did not say, before the question, “code: unknown” |
| The invite link's dialog | “invite link for Mia” · “Send Mia this link. With it they choose their own password, then sign in on any app with their username.” · “copy invite link” · “copied” · “Works once, for 7 days, until 22 Nov, 18:00. It is shown only now; a new one replaces it.” · “done” · what it says of mail is in [Running the platform](./operations.md#words) |
| The toasts | “Mia added” · “Changes saved” · “No changes to save” · “Mia switched off” · “Mia switched on” · “Mia deleted” |
| watching now | “watching now” · “1 stream”, “3 streams” · the columns “person” · “title” · “device” · “quality” · “since” · “Sintel (2010)” · “Pioneer One · S01E01 · Earthfall” · “Sintel · trailer” · “zap” · “TV · Living Room TV” · “phone”, “tablet”, “computer” · “paused” · “18:42 · 35 min” · “stop” |
| stop | “stop stream” · “Mia's stream of Sintel on Living Room TV stops, and the player says that you stopped it.” · “cancel” · “stop stream” · the toast “Stream stopped” · “That stream had ended already” |
| watching now: its states | “nobody is watching” · “A stream shows here while it plays.” · “couldn't load the streams” · “Couldn't refresh the streams; this is what played 20 seconds ago.” · “An app that hasn't been updated plays without showing here.” |
| The states | for a screen reader “Loading the people” · “no people match” · “Change the search or the filters.” · “couldn't load the people” · “this person isn't here anymore” · “This account administers the identity provider itself. Change it in the identity provider's admin console.” · “An admin has no limits. Make this account a user to set some.” · “The person is added, but no invite link could be made: use new invite link.” · “try again” · “details” · “back” · the reasons a page couldn't load, as [the home page](./home.md#states) has them |
| The portal's user menu | “sign-in and security” |
| portal-api, refusing a value | “An admin has no limits: a limit is for a user.” · “The catalog has no library with that id.” · “The highest quality is 480, 720, 1080 or 2160, or none.” · “Streams at once is a whole number from 1 to 10, or none.” |
| portal-api, when the libraries moved or are not known | “The libraries of {name} have changed. Nothing was saved.” · “The catalog did not say which libraries it has, so nothing was changed. Try again in a moment.” |
| portal-api, when a value was not kept | “The identity provider did not keep the change: the realm does not declare that right yet. The realm's job declares it; then try again.” |
