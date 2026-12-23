# 3 Getting started

Section 3.2 describes getting started as it is deployed today. The sections
after it are the target, the screens as they are meant to be, and section 3.7
lists every difference between the two as a numbered change. Only a change the
owner has approved is built, one change at a time; anything no change names
stays as it is deployed.

The chapter covers the screens before the first title: connecting to a server,
signing in, and choosing who's watching. They come before the frame of
[chapter 2](./frame.md), so they have no top bar, no tabs and no rail.

## 3.1 Purpose

The phone and TV apps work with any chino server, so a newly installed app
knows none. It asks for the server's address, checks it, and signs in there. On
a phone or a TV that several people share, each of them signs in once, and the
app asks who's watching when it starts.

The web needs no “add a server”: it comes from its own server, the one at its
address. It signs in on that server's own sign-in page, which chino doesn't
draw, and opens on home. A computer therefore has none of the screens in this
chapter, and the figures show the phone app and the TV apps.

Where an app opens depends on what the device has:

| The device has | The app opens on |
|---|---|
| No server | connect to a server (section 3.3) |
| A server, and no account | sign in (section 3.4) |
| One account | home ([chapter 4](./home.md)) while it is open; who's watching (section 3.5) where no account is open, as after a sign-out |
| Two accounts or more | who's watching (section 3.5) |
| A server that doesn't answer (phone app) | downloads ([chapter 13](./downloads.md)), after who's watching when the phone has several accounts |

### 3.1.1 Getting the app

The web needs no installing. The phone and TV apps come from the store of their device,
each under the name chino.

| Store | Holds | Its id |
|---|---|---|
| Google Play | the phone app for Android phones and tablets and the Android TV app, in one listing: the store gives each device the build that fits it | `io.github.zaentrum.chino` |
| Apple's App Store | the phone app for iPhone and iPad | `io.github.zaentrum.chino` |
| Samsung's TV store | the Samsung TV app | `zaentrumio.Chino` |

A listing says what chino is: an app for a server of the person's own. It names no server
and no other media product, and its screenshots show only the reference demo's openly
licensed titles ([releases](../../docs/releases.md#publishing-the-apps)). The App Store's
listing names no other platform either. What a listing needs:

| Needed | Google Play | App Store | Samsung's TV store |
|---|---|---|---|
| The store's graphics | an icon of 512 × 512 px, a feature graphic of 1024 × 500 px, and for Android TV a banner of 1280 × 720 px | the app's icon, in the build | a logo on a transparent ground and a background picture |
| Screenshots | two or more, one or more of them of Android TV | one or more of an iPhone, and one or more of an iPad's 13-inch display, as the app runs on an iPad, at the sizes the store lists | four, JPEG, under 500 kB each, 1280 × 720 or 1920 × 1080 px |
| The texts | the name, a short and a full description | the name, a description, keywords and a support address | the title and a description in each language offered, and a contact address |
| A privacy statement at a public address, and a page that says how to delete an account | a link in the listing, and the store's form on what the app collects | a link in the listing and one inside the app, the store's answers on what the app collects, and a privacy manifest in the build | a link in the listing |
| A way in for the store's reviewers | the address of a demo server and an account on it | the same, in the notes for the review, on a server that answers while the review runs | the same, and Samsung's description of the app's screens, flows and remote keys, renewed with every update |
| Signing | one upload key for both Android apps | Apple's distribution signing | an author certificate that stays the same for every update |
| The build's own facts | version codes that never meet between the two apps | a build number that rises with every upload, and the answer that the app brings no encryption of its own | the version in the package |

The stores are done one at a time, in the order Google Play, App Store, Samsung's TV
store. The store accounts, the signing keys and the reviewers' account belong to the owner
and are in no repository.

## 3.2 As deployed

This section says what the four apps do before the first title as of
6 November 2026: the web as the public demo showed it that day, on the same
build as production, and the apps as their code had them that day. The phone
app, Android TV and the Samsung TV are described from their code until
screenshots of them are taken. The Samsung TV app isn't released yet. No app
is in a public store: the phone and TV apps are built from their repositories.
The avatar is described as it is built since 12 December 2026, with 3.C12 and
3.C13.

### 3.2.1 The web

The web has none of this chapter's screens. When nobody is signed in, it shows
the chino icon over “Signing you in…” for a moment and goes to the server's
sign-in page, which the server draws, not chino. Figure 3.1 shows the demo's.

![Figure 3.1: The server's sign-in page, as the web opened it on the demo on 6 November 2026, on a computer, at 1280 × 800](./img/sign-in-asis-web-computer.webp)

Figure 3.1: The server's sign-in page, as the web opened it on the demo on
6 November 2026, on a computer, at 1280 × 800.

1. **The middle: the server's own page**, in the look of the platform the demo
   runs on, with its mark, “>z”, and its words, “sign in” and “to continue to
   zaentrum”. Each installation has a sign-in page of its own.
2. **Username or email and Password**, the fields this sign-in service asks
   for, with “Remember me”, then **sign in** and “Forgot password?”.
3. **The foot**: “zaentrum · demo”, the installation's name.

After the sign-in, the browser comes back to the web, which opens home,
whatever page its address named, a title's page from a link too; only a sign-in
the server refused later goes back to the page the person was on. A sign-in
that fails shows the chino icon over “couldn't sign you in”,
the reason by its kind, “Can't reach the sign-in service.”, “The sign-in
service didn't accept the request.” or “The sign-in didn't finish.”, then
**sign in again** and **home**, and the error's own text under **details**. A
sign-in renews itself before it runs out and when the tab is shown again,
without a screen. A tab stays with the account it was loaded for: when another
tab of the same browser signs in as another account, it forgets what it kept
for its own, the stream pass and the hero's titles, and loads anew at home,
and meanwhile it writes nothing, no watch position and no watched mark, under
an account other than the one it was loaded for. The avatar is a square with
the initials, the first letters of the first two words of the name, lowercase
in the monospace face, dark on one of twelve colours picked by the email
address, or by the name where there is none. It shows no picture, not even the
one the sign-in gives the account.

### 3.2.2 The phone app

**Where it opens.** Without a server, on connect to a server; with a server and
no account signed in, on sign in; with one account, on home; with two or more,
on who's watching. The Android app checks the server as it starts: where it
doesn't answer, it opens on downloads, after who's watching where there are
several accounts. The iOS app doesn't check.

**Connect to a server** is headed “Connect to your server”, with “Enter the
address of your Chino server.” under it. The field has no label and no hint,
only the placeholder “https://media.example.com”. **Connect** turns into
**Connecting…**, greyed, with a spinner under it, while the address is checked,
and under it “Recent” lists up to five servers the phone was connected to. From
settings the screen is headed “Change server”, with **Cancel** as a link under
the button. A build with a server built in would offer “Use …”; no released
build has one. The screen is one column in the middle, at most 480 dp wide,
held either way.

**The check** tries https and then http, and asks three questions: whether the
server says it is chino, whether it says where its sign-in is, and whether that
sign-in answers. It says: “Couldn't reach that server. Check the address and
that it's online.”, “That address responded, but it doesn't look like a Chino
server.”, “Server reachable, but it didn't return its configuration
(/api/config).”, “Couldn't read the login provider's configuration (OIDC
discovery failed).” or “This app connects over HTTPS only; plain http works
just for localhost. Use the server's https:// address.” An untrusted
certificate reads as no answer.

**Sign in** is headed “Chino” in blue, with “Movies and series — sign in to
media.example.com.”, then **Sign in** and the link **Change server**. Before it
offers sign in, the app checks the server again, for 4 seconds at most, with a
spinner in place of the button. Signing in opens the server's sign-in page in
the browser; meanwhile a spinner takes the place of the buttons. A failure shows
in red the sign-in service's own description of it, or the app's own words,
“authorization failed”, “token exchange failed”, with **Try again** and
**Change server**.

**Who's watching** is headed “Who's watching?”, over “Tap to switch. Tap ✕ to
remove an account from this phone.” The avatars are squares of 88 dp, the
account used last first, with a blue frame round the current one, in a grid of
tiles at least 110 dp wide, and from 600 dp wide at least 160 dp. The ✕ is a
28 dp square. **Add account** turns into **Signing in…** with a spinner. A
switch asks nothing; when the account switched from was casting, the cast
stops, with the toast “Stopped casting on Living Room TV.” Removing an account
always asks first ([chapter 16](./settings.md)).

**The avatar** is the web's: a square with the initials lowercase in the
monospace face, dark on one of twelve colours, picked the same way. It shows
no picture, and the app asks no outside service for one.

### 3.2.3 Android TV

**Where it opens.** Without a server, on connect to a server; without an
account, on sign in; with two accounts or more, on who's watching, every time it
starts; with one, on home. It asks the server nothing as it starts. Brought
back after 30 minutes or more in the background, it opens on home with nothing
to go back to, unless it was on connect to a server, sign in or who's
watching; after less, it is where it was.

**Connect to a server** has the phone app's words in lowercase headings and
buttons: “connect to your server”, “Enter the address of your Chino server.”,
the placeholder “https://media.example.com”, **connect** and **connecting…**,
and **recent** with up to five addresses without their https://. The field has
the focus, and OK opens the TV's keyboard, whose go key connects. From settings
the screen is headed “change server” and adds **cancel**. **The check** asks the
phone app's questions, and on a TV also whether the sign-in offers signing in
with a code; it says the phone app's first three sentences, “Secure connection
failed — the server's certificate isn't trusted.”, and “This server's login
provider doesn't support TV sign-in (device flow).”, which it also says when the
sign-in doesn't answer.

**Sign in** is headed “Connect your Chino account”. A picture code on white,
220 dp, stands on the left; on the right “Scan with your phone — or visit:”,
the address as the server sends it, with its https://, “and enter this code:”,
and the code, one letter to a box; under them “Waiting for confirmation…”.
Nothing takes the focus while it waits, and there is no change server. A
failure says “The code expired.”, “Sign-in was cancelled.”, “The server ran into
a problem.”, “The server didn't accept the sign-in.”, “Can't reach the server.”,
“The server's answer couldn't be read.” or “Sign-in failed.”, with **try
again**, which asks for a new code, and under all but the first two the error's
code under **details**.

**Who's watching** is headed “who's watching?”, over “Long-press an account to
remove it.” The avatars are squares of 120 dp, the one used last first and
focused; **add account**, a plus on a square, opens sign in. Holding OK on an
account asks “remove account”, with “You'll need to sign in again to use this
account on this TV.” and **cancel** and **remove account**. The avatar is the
web's and the phone app's, a square, with no picture.

### 3.2.4 Samsung TV

**Where it opens.** Without a server, on connect to a server; without an active
account, on sign in, which asks for a code at once; with one account or more, on
the home of the active one. It asks the server nothing as it starts.

**Connect to a server** has the phone app's heading, sentence and placeholder.
The field has no focus as the screen opens; OK on it opens a keyboard of the
app's own, titled “Server address”, which covers the screen and types lowercase
only, and its done key connects. **Connect** turns into **Connecting…** with a
spinner, and is dimmed while the field is empty. A list of recent servers and a
change server variant are in the code, but neither shows: the app keeps no
list, and settings' change server signs out without opening the screen
([chapter 16](./settings.md)). **The check** asks Android TV's questions, with
time limits of 6 and 8 seconds, and says its sentences but the certificate's;
anything else reads as no answer.

**Sign in** is headed “Sign in”, without a picture code: “On your phone or
computer, open”, the address as the server sends it, “and enter this code:”,
the code one letter to a box, and “Waiting for you to sign in…”. There is no
change server. A failure says “The code expired. Please try again.”, “Sign-in
was cancelled.”, “Sign-in failed:” with the sign-in service's error code, or the
error's own text, in red, with **Try again**, which has the focus.

**Who's watching** is in the code, but nothing opens it. Settings' **Switch
account** lists the accounts over the page instead, the current one marked
“current”; OK on one switches to it, and its **Add account** goes to home
without signing in. **The avatar** is the other apps': a square with the
initials lowercase in the monospace face, dark on one of twelve colours.

### 3.2.5 Feature by feature

The table compares the four apps feature by feature. “—” is a feature the app
doesn't have.

| Feature | Web | Phone app | Android TV | Samsung TV |
|---|---|---|---|---|
| Without a server | — | connect to a server | connect to a server | connect to a server |
| With two accounts or more | — | who's watching | who's watching, at every start | the active account's home |
| A server that doesn't answer at the start | — | Android: downloads; iOS: not checked | not checked | not checked |
| Connect's heading | — | “Connect to your server”; from settings “Change server” | “connect to your server”; “change server” | “Connect to your server” |
| The sentence under it | — | “Enter the address of your Chino server.” | the same | the same |
| The field | — | no label, no hint; the placeholder “https://media.example.com” | the same, with the focus | the same, without the focus |
| The keyboard | — | the phone's | the TV's; its go key connects | the app's own, lowercase only; done connects |
| The button | — | **Connect**, **Connecting…**, a spinner under it | **connect**, **connecting…** | **Connect**, **Connecting…** with a spinner |
| Recent servers | — | “Recent”, up to five | **recent**, up to five, without https:// | never shown |
| The check | — | is it chino, where is its sign-in, does the sign-in answer | the same, and does it sign in with a code | the same as Android TV, with time limits |
| Its sentences | — | five, from “Couldn't reach that server. Check the address and that it's online.” | five, with the certificate's and “This server's login provider doesn't support TV sign-in (device flow).” | four: Android TV's but the certificate's |
| An untrusted certificate | — | reads as no answer | “Secure connection failed — the server's certificate isn't trusted.” | reads as no answer |
| Signing in | the server's page in the same tab | the server's page in the browser | a code, on another device | a code, on another device |
| Sign in's heading | — | “Chino” in blue, over “Movies and series — sign in to media.example.com.” | “Connect your Chino account” | “Sign in” |
| Before sign in | — | the server checked again, 4 s at most, with a spinner | — | — |
| While it runs | “Signing you in…” under the chino icon | a spinner in place of the buttons | a spinner, then the code | a spinner, then the code |
| The picture code | — | — | on white, 220 dp | none |
| The address | — | — | as the server sends it, with https:// | as the server sends it |
| Waiting | — | — | “Waiting for confirmation…” | “Waiting for you to sign in…” |
| change server on sign in | — | **Change server**, a link | none | none |
| A failed sign-in | “couldn't sign you in”, the reason by kind, sign in again · home, details | the service's description in red, Try again · Change server | seven sentences by cause, try again, details | “The code expired. Please try again.”, “Sign-in failed:” and the error's code, Try again |
| Who's watching's heading | — | “Who's watching?”, over “Tap to switch. Tap ✕ to remove an account from this phone.” | “who's watching?”, over “Long-press an account to remove it.” | not shown |
| The accounts | — | squares, 88 dp, the current one in a blue frame | squares, 120 dp, the last used focused | a list over settings |
| Removing an account | — | the ✕, a 28 dp square; it always asks | holding OK; it always asks | — |
| add account | — | **Add account**, then **Signing in…** | **add account**, to sign in | **Add account** goes to home without signing in |
| The avatar | a square: the initials lowercase in the monospace face, dark on one of twelve colours; no picture | the same | the same | the same |
| Servers found on the network | — | none: the address is typed | none | none |

## 3.3 Connect to a server

### 3.3.1 On a phone held upright

Figure 3.2 shows the first screen of a newly installed phone app: the
product's mark, the design system's chevron before chino, a heading, one field
and one button.

![Figure 3.2: Connect to a server, on a phone held upright, at 360 × 780 dp](./img/start-server-phone.png)

Figure 3.2: Connect to a server, on a phone held upright, at 360 × 780 dp.

1. **Server address**, the design system's field around its text input, 42 dp
   high: the address of the server, as the people who run it gave it out,
   “media.example.com”. https:// can be left out, and the hint under the field
   says so. The field has the focus when the screen opens, its border blue, so
   the keyboard comes up at once (the figure leaves it out), and the keyboard's
   go key works like connect.
2. **connect**, the screen's one primary button, across the width, checks the
   address (section 3.3.4). When a chino server answers there, the app keeps it
   and goes on to sign in (section 3.4).

Under **connect**, a list headed **recent** offers the servers this device was
connected to before, one press each; a newly installed app has none. Changing
the server later, from settings ([chapter 16](./settings.md)), opens this
screen headed **change server**, with the server connected now in the field and
**cancel**, a quiet button, under connect.

### 3.3.2 On a phone held sideways

Figure 3.3 shows the same screen on a phone held sideways. It has the parts of
figure 3.2; the numbers mark what differs.

![Figure 3.3: Connect to a server, on a phone held sideways, at 780 × 360 dp](./img/start-server-sideways-phone.png)

Figure 3.3: Connect to a server, on a phone held sideways, at 780 × 360 dp.

1. **The product's mark and the heading** take the left half, so the screen
   keeps its height for the field.
2. **The field, its hint and connect** take the right half, with **recent**
   under connect where the phone has one; the half scrolls where it is taller
   than the screen.

With the keyboard up, the field stays in view above it, and the keyboard's go
key works like connect.

### 3.3.3 On a TV

Figure 3.4 shows the same screen on a TV. It has the parts of figure 3.2; the
numbers mark what differs.

![Figure 3.4: Connect to a server, on a TV, at 960 × 540 dp](./img/start-server-tv.png)

Figure 3.4: Connect to a server, on a TV, at 960 × 540 dp.

1. **The field has the focus** when the screen opens, shown as the design
   system's TV focus shows it on a row: the ring inside its edge, the lighter
   surface, 2 % larger. OK opens the TV's keyboard, and its enter key works
   like connect. Until something is typed, the field shows “media.example.com”
   in the dim colour of a placeholder, as an example.
2. **connect**, the primary button, 42 dp high, down from the field. The column
   keeps to the middle of the screen, well inside the safe area.

### 3.3.4 The check

**connect** asks the address three questions, in order: does a chino server answer
there; does it say how to sign in; and does its sign-in answer. On a TV the
last question is whether its sign-in offers signing in with a code (section
3.4.3). While the check runs, connect is busy and the field waits, as figure
3.11 shows. Until the check passes, nothing changes: on a change of server, the
old one stays.

When the check fails, the field says why, as the design system's field shows
an error: in red, in place of its hint, with a red border. It keeps the
address, so a typing mistake is fixed in place, and connect tries again (figure
3.12). On a TV the focus goes back to the field. The reasons:

| What the check finds | The field says |
|---|---|
| Nothing answers at the address | No server answers at this address. |
| Something answers, but it isn't a chino server | This address answers, but it isn't a chino server. |
| The server's certificate isn't trusted, where the app can tell | The server's certificate isn't trusted, so the app won't connect to it. |
| The server doesn't say how to sign in | The server answered, but didn't say how to sign in. |
| The server's sign-in doesn't answer | The server's sign-in can't be reached. |
| On a TV, the server's sign-in offers no code | This server's sign-in doesn't offer signing in on a TV. |

When the check passes, the app keeps the server, adds it to recent, and opens
sign in: figure 3.5 on a phone, figure 3.7 on a TV. A change of server first
asks what [chapter 16](./settings.md) describes, where accounts or downloads
would go.

### 3.3.5 Servers on this network

A server installed on one machine at home announces itself on the home network
([reaching it at home](../platform/home.md#finding-the-server),
[ADR-0016](../../docs/adr/0016-reaching-it-at-home.md)): as a service of the type
`_zaentrum._tcp`, under the name `zaentrum`, with its origin and its path in the service's
text record. While connect to a server is open, the phone app and the Android TV app look
for these announcements and list the servers they find above **Server address**, under the
heading **on this network**.

- **A row** is a standard button across the width, like a row of **recent**: the server's
  name, then the host of its origin in the quieter colour, “zaentrum” and “192.168.1.50”,
  with the path after the host where it isn't `/`. A name too long for the row is cut
  with “…”. A press puts the origin, followed by the path, in the field and checks it as
  **connect** does (section 3.3.4). From there nothing differs from an address that was
  typed, a check that fails included.
- **The address** is the text record's `origin`, followed by its `path`, never the host
  and the port the service itself is announced at. The rule of home addresses holds for
  it as for a typed address ([reaching it at home](../platform/home.md#home-addresses)):
  an origin over plain http that is no home address isn't listed, nor is a record without
  an origin.
- **An announcement proves nothing**: anyone on the network can send one. So a row shows
  where it leads, the person chooses, and the check and the sign-in are those of any
  address.
- **One row a server.** Two announcements of one origin are one row. The rows stand in
  the alphabetical order of their names, then of their addresses, five at most. A server
  in the list is left out of **recent** while it is found.
- **The list follows the network** while the screen is open: a row comes when its server is
  found and goes when its announcement does. The app stops looking when the screen closes.
- **Nothing found** shows nothing: no heading, no loader and no sentence, and the screen is
  figure 3.2 as it is. While a check runs, the rows are dimmed with the field (figure 3.11).
- **change server**, the same screen opened from settings, has the list as well, without
  the server the app is connected to.
- **On a phone** the field keeps the focus as the screen opens, with the keyboard up. The
  list stands above the field, clear of the keyboard, and the column scrolls where the list
  makes it taller than the room. Held sideways the list is in the right half, above the
  field (figure 3.3, part 2). A tablet has the phone's screen.
- **On a TV** the list stands above the field in the column of figure 3.4, each row with
  the design system's TV focus for a row. The focus starts on the field. When the first
  server is found before a key was pressed on this screen, the focus moves to its row, once,
  so that one press of OK connects. After a key press the focus is the person's, and a row
  that comes later never takes it. Up from the field reaches the list.

**Asking first.** Whether an app may look at the network is the person's to say wherever
the device's system asks.

- **Android**, on a phone and on a TV, asks nothing as the apps are built today: at the
  Android level they target (36 for the phone app, 35 for Android TV) an app may look for
  services on the network without a question. Both apps look as the screen opens. A build
  that targets level 37 or later needs Android's permission for the local network before
  it connects to a home address ([reaching it at home](../platform/home.md#what-each-system-needs));
  such a build asks for it before it looks, in the way the iOS app does.
- **iOS** asks once for each app, in a question of its own, whether the app may find and
  connect to devices on the local network, and shows the app's reason in it, the sentence
  the home chapter sets: “chino uses the local network to find your server and to play
  from it.” So that the question never opens over a screen nobody has read, the iOS app
  doesn't look by itself the first time. In the list's place it shows “chino can look for
  servers on this network.” with **look for servers**, a standard button. A press starts
  looking, and iOS asks.
  - After a yes, the design system's small loader with “Looking for servers” takes the
    line's place until the first server is found, for 5 seconds at most. With nothing found
    by then it reads “No server found on this network. Type the server's address.” until
    the screen closes; the app goes on looking, and a server found later brings the list.
  - From then on the app looks by itself whenever the screen opens, and shows nothing while
    nothing is found, as the Android app does.
  - After a no, the line reads “chino may not use this network, so it can't find a server
    on it or connect to one. To allow it, switch on Local Network for chino in Settings.”,
    without a button: iOS doesn't ask twice, and it holds back the app's connections to a
    server on the same network as well. The app keeps that it has asked. iOS gives an app
    no way to read the answer, so the app learns it each time it looks: looking is refused,
    or it isn't.

The iOS build names the service type it looks for in its Info.plist, `NSBonjourServices`
with `_zaentrum._tcp`; the reason, `NSLocalNetworkUsageDescription`, is the home chapter's.
The Android apps use Android's network service discovery and need no new permission.

**The web and the Samsung TV** have no such list. A browser is already at its server. The
Samsung TV app is a web app, and a web app on a Samsung TV can't ask for the services
announced on the network, nor open the connections their announcements travel on. Its
connect to a server keeps the field, and **recent** (3.C5) saves the typing from the second
time on.

## 3.4 Sign in

### 3.4.1 On a phone held upright

Figure 3.5 shows sign in on a phone. The app doesn't ask for a password itself:
it hands over to the server's own sign-in page in the browser, so the person
signs in the way that server is set up for.

![Figure 3.5: Sign in, on a phone held upright, at 360 × 780 dp](./img/start-sign-in-phone.png)

Figure 3.5: Sign in, on a phone held upright, at 360 × 780 dp.

1. **The server's name** is in the heading, so the person sees where they sign
   in before a page opens. The sentence under it says what happens next. The
   name is the host of the server's address, with its port where that isn't
   the default one, “media.example.com” or “media.example.com:8443”; a server
   has no name of its own to show in its place (3.C24).
2. **sign in**, the primary button, opens the server's sign-in page in the
   browser, and is busy while the page is open. When the person has signed in,
   the browser hands back to the app, which opens home ([chapter 4](./home.md))
   as the new account. When they close the page without signing in, the screen
   is as it was.
3. **change server**, a quiet button, opens figure 3.2 again, for an address
   that turned out to be the wrong one. It asks nothing, as nobody is signed in
   yet. Where sign in opens for an account that must sign in again (section
   3.4.4), there are accounts on the device: change server then asks first,
   and removes the accounts of the server being left, as settings' change
   server does ([chapter 16](./settings.md), section 16.5.5; 3.C23).

Before it offers **sign in**, the app asks the server for its sign-in once
more, so that a server whose sign-in changed since it was added is followed.
Meanwhile the button is busy, for 4 seconds at most; a server that doesn't
answer in that time doesn't hold the sign-in up.

### 3.4.2 On a phone held sideways

Figure 3.6 shows sign in on a phone held sideways. It has the parts of figure
3.5; the numbers mark what differs.

![Figure 3.6: Sign in, on a phone held sideways, at 780 × 360 dp](./img/start-sign-in-sideways-phone.png)

Figure 3.6: Sign in, on a phone held sideways, at 780 × 360 dp.

1. **The heading and its sentence** take the left half, under the product's
   mark.
2. **sign in and change server** take the right half, level with the heading.

### 3.4.3 On a TV

A TV has no browser to sign in with, and typing a password with a remote is
slow. So the TV shows a code, and the person signs in on their phone or a
computer. Figure 3.7 shows it.

![Figure 3.7: Sign in with a code, on a TV, at 960 × 540 dp](./img/start-sign-in-tv.png)

Figure 3.7: Sign in with a code, on a TV, at 960 × 540 dp.

1. **The picture code.** A phone's camera reads it and opens the server's
   sign-in page with the code already filled in. It is dark on white, as
   cameras read it best, with a white margin round it.
2. **The address**, for typing on another device: the page of the server's
   sign-in that takes codes, without its https://.
3. **The code**, each letter in a box of its own, large enough to read from
   across the room.
4. **Waiting**, with the design system's loader before the line. The screen
   moves on by itself once the sign-in is done, to home as the new account.
   Nothing needs pressing on the TV.
5. **change server**, a button, is the only thing to focus, so it has the
   focus: the ring outside it, the lighter surface, 5 % larger. When the
   screen opens from who's watching to add an account (section 3.5), it has no
   change server, and Back goes back to who's watching. When it opens for an
   account that must sign in again, change server asks first, as on a phone
   (3.C23).

A code holds as long as the server's sign-in allows. When it runs out, the
screen says “The code expired.”, with **try again**, which asks for a new one.
After a code that failed, for any reason of section 3.8, **try again** has the
focus, and change server, where the screen has it, stays under it (3.C8,
3.C25).

### 3.4.4 On the web

The web signs in on the server's own sign-in page, which chino doesn't draw;
figure 3.1 shows the demo's. When nobody is signed in, the web goes there by
itself, showing only “Signing you in…” on the way, and comes back to the page
it left. When the sign-in fails, the web says so on a page of its own, in the
design system's empty state for an error: “couldn't sign you in”, the reason
from section 3.8, and **sign in**.

A sign-in that has expired renews itself on every device, without a screen.
Only when the server refuses it does the app open sign in again, for the same
account, and return to where the person was afterwards
([chapter 17](./errors.md)).

### 3.4.5 The way back to the phone app

When the person has signed in, the browser hands back to the app through an
address only the app answers. The sign-in service sends nobody to an address it
doesn't have on its list, and it compares the two letter by letter.

**The address is the app's own id**, then `:/oauth/callback`. The published
app's is `io.github.zaentrum.chino:/oauth/callback`, on Android and on iOS. A
build under another id has that id in front, taken from the one setting that
gives the build its id, so nothing else is set. It is in small letters, with a
hyphen for an underscore, and without the `.debug` of a debug build, which
shares the release's address. Until 3.C21 every build returns to one address,
`cloud.nalet.chino:/oauth/callback`, the earlier address below; only the part
before the colon differs.

**The server says which addresses are on the list.** Its answer to the check
(section 3.3.4) holds them in `oidcRedirectUris.mobile`, beside the client's
name in `oidcClientId.mobile`:

| The server's list | The app signs in with |
|---|---|
| holds the app's own address | its own address |
| holds others only, or is empty | the earlier address |
| is missing, as on an older server | the earlier address |

The app only looks for its own address in the list. It never takes an address
from a server. It answers both of them. An account that is signed in stays so:
the address matters only while the browser is open.

**Who fills the list:**

| The people of the server sign in through | The list |
|---|---|
| the bundled identity provider | the published app's address and the earlier one, and those of `identity.mobileRedirectUris`; the operator registers them all, in a new realm and in one that exists, and the server names one only once the realm has it |
| one's own, or a client of one's own in the bundled one (`identity.mobileClientId`) | what `identity.mobileRedirectUris` names: the admin registers an address there first, and then names it. With nothing named there is no list |

`identity.mobileRedirectUris` takes up to 8 addresses, each an app's id and
`:/oauth/callback`. The operator refuses any other: a web address, a wildcard, a
name without a dot.

**On Android, one link has one app screen.** The app's id is also how a link
opens one of its pages. The address of the sign-in has one slash after the
colon, as [RFC 8252](https://www.rfc-editor.org/rfc/rfc8252#section-7.1) asks of
an app's own address; a link to a page has two and a name. The app takes each in
its own place by that difference, so Android never asks which of the two to use.

**The order.** The server and the operator come first, in a release of the
platform; the phone app uses its own address from the next build after it. The
earlier address stays on the list until a change of its own takes it off.

## 3.5 Who's watching

A phone or a TV that several people share keeps an account for each of them, so
each signs in once. The app asks who's watching when it starts with two
accounts or more. On a phone, the account page's **switch account** opens it
too ([chapter 16](./settings.md)); on a TV, the avatar in the top bar
([chapter 2](./frame.md)). What an account sees is its own: its continue
watching, its watchlist, and on a phone its downloads
([chapter 13](./downloads.md)).

### 3.5.1 On a phone held upright

Figure 3.8 shows who's watching on a phone with three accounts.

![Figure 3.8: Who's watching, on a phone held upright, at 360 × 780 dp](./img/start-whos-watching-phone.png)

Figure 3.8: Who's watching, on a phone held upright, at 360 × 780 dp.

1. **An account**: its avatar and its name. A tap opens home as that account.
   The accounts come in the order they were last used, and the one used last
   has a blue frame round its avatar.
2. **✕**, the design system's icon button, 42 dp, removes the account from
   this phone, after asking, as [chapter 16](./settings.md) describes. It
   reacts to a touch anywhere in the 48 dp square round it.
3. **add account** opens the server's sign-in page, as sign in does in figure
   3.5. Once the person has signed in, the new account opens home.

A switch asks nothing, unless the account has a code (section 3.5.5). When the account switched from is casting, the cast
stops and a toast says so ([chapter 14](./casting.md)).

### 3.5.2 On a phone held sideways

Figure 3.9 shows who's watching on a phone held sideways. It has the parts of
figure 3.8; the numbers mark what differs.

![Figure 3.9: Who's watching, on a phone held sideways, at 780 × 360 dp](./img/start-whos-watching-sideways-phone.png)

Figure 3.9: Who's watching, on a phone held sideways, at 780 × 360 dp.

1. **The accounts in one row**, as many as fit, six on a phone held sideways;
   more go onto a row under it, and the page scrolls.
2. **add account**, at the end of the accounts, as upright.

### 3.5.3 On a TV

Figure 3.10 shows who's watching on a TV. It has the parts of figure 3.8; the
numbers mark what differs.

![Figure 3.10: Who's watching, on a TV, at 960 × 540 dp](./img/start-whos-watching-tv.png)

Figure 3.10: Who's watching, on a TV, at 960 × 540 dp.

1. **The focus starts on the account used last**, so the most common choice is
   one press of OK. Left and right move between the accounts.
2. **add account** opens sign in with a code, as in figure 3.7.
3. **The line under the heading** says how to remove an account, because
   holding OK can't be seen; the key in it is the design system's key. Holding
   OK opens the same question as the phone's ✕.

### 3.5.4 The avatar

An account is shown by its avatar everywhere: in the top bar, in the avatar's
menu and on who's watching. It is a square with the account's
initials, the first letters of the first two words of its name, lowercase in
the monospace face, dark on one of twelve colours: “Alex Urban” is **au**,
“Anna” is **a**. The colour comes from the account's email address, or from its
name when it has none, the same way in every app, so an account keeps its
colour on every device. The avatar shows no picture: no app asks an outside
service for one (3.C13).

### 3.5.5 An account with a code

A person may guard their account with a code of 4 to 8 digits, which they set on the account page
([chapter 16](./settings.md), section 16.5.7). A code is asked whenever an account that has one is chosen,
also when it is the only account on the device and no account is open, and before the account opens: on
who's watching, and in the Samsung TV's list of accounts over settings. The Samsung TV gets who's watching
(3.C11) before it asks for a code.

The question is the design system's dialog, over who's watching:

1. **enter code**, its title, with the account's avatar and name under it, so that it is plain whose code
   is asked.
2. **Code**, the design system's field around its text input: digits only, each shown as a dot, with the
   hint “4 to 8 digits.” On a phone the number keyboard comes up with the dialog.
3. **unlock**, the emphasized button, busy while the server checks. **cancel**, the quiet one, goes back
   to who's watching.
4. **On a TV** the dialog holds a pad in four rows: 1 2 3, 4 5 6, 7 8 9, and **delete**, 0 and
   **unlock**, with the focus on 1. A remote's own digit keys type as well. The dialog has no ✕: Back
   closes it, as **cancel** does.

The dialog, the pad and the request of section 3.5.6 have no figures yet; they are drawn before 3.C16 is
built.

The server checks the code, never the app ([people](../portal/people.md#account-lock)). The app keeps no
code and no copy of one.

| The server's answer | The dialog |
|---|---|
| The code is right | closes, and the account opens on home |
| The code is wrong | the field is emptied and says, as its error, “That isn't the code. 4 tries left.”, down to “1 try left.” A first wrong try may leave fewer than 4, as the account's wrong tries on its other devices count too |
| 5 wrong codes on this device, or 10 on the account's devices | the field and **unlock** go: “Too many wrong codes. Try again in 15 minutes.”, the seconds the server says rounded up to minutes and counted down each second, “in 1 minute” at 60 seconds and “in less than a minute” under them; **cancel** reads **close**; at 0 the field and **unlock** come back |
| Busy | the code is sent once more after a second; then as no answer |
| No answer | the error banner “The server checks this code, and it can't be reached.”, with **try again**, which sends the code still in the field |

The dialog opens with its field even while the account's tries are stopped: that shows with the answer to
the first try.

Under the field a quieter line says what to do without the code: “Forgot it? Set a new one in chino in a
browser, or ask an admin of this server.”

- An account without a code opens as today. A code is asked whenever an account that has one is chosen,
  also when it is the only account on the device and no account is open. An app start on a device whose one
  account is still open asks nothing.
- Without the server an account with a code can't be chosen. Who's watching then shows such an account
  dimmed, with “needs the server” under its name; the phone app stays in the account that was open and
  shows its downloads ([chapter 13](./downloads.md)). An account whose last answer said it has no code
  opens then as with the server.
- Where a device holds two accounts or more and one of them has a code, the app opens on who's watching
  every time it starts, and every time it comes back to the front after 15 minutes or more away, with the
  account that was open first. A cast and a download that run are not stopped by it.
- Whether an account has a code, the app asks the server as each account when who's watching opens, and
  keeps the last answer with the account.
- When the account that is open goes — it signs out, is removed, or its sign-in is refused — the app opens on
  who's watching, whether an account on the device has a code or not, and on sign in where no account is
  left; it makes no other account the active one by itself. Every app has one place where an account becomes
  the active one, and the question is asked there (change 3.C20).
- **add account** on the phone, and on the web once 3.C19 is built, asks for the password: the sign-in opens
  with `prompt=login`, so that a browser still signed in, perhaps as another person, never opens an account
  without its code. A TV signs in with a code on another device, as today.
- The web holds several accounts as the phone app does once change 3.C19 is built, and asks for the code the same
  way; until then it keeps one account in a browser, has no who's watching and asks for no code. ADR-0018 rules a
  code on the web out; 3.C19 brings it.

### 3.5.6 A code where a child shares the device

A rating cap holds only as long as a child can't open somebody else's account. So when an account that
has neither a cap nor a code is opened on a device that also holds an account with a cap, the app asks
its person once, before home, in the design system's dialog:

1. **set a code**, its title.
2. “Mia's account on this TV has an age limit. Without a code on your account, anyone using this TV can
   switch to it.” On a phone it says “this phone”, on a tablet “this tablet”. With several capped
   accounts it starts “2 accounts on this TV have an age limit.”
3. **not now**, the quiet button, and **set a code**, the emphasized one, which opens the dialog of
   section 16.5.7 for a new code. On a TV the focus starts on set a code.

The app asks once for each account on each device, whatever the answer. After that the account page is
where a code is set. The app learns which accounts have a cap from the server, never from a token.

## 3.6 Turning the phone

The three screens turn with the phone, and turning it loses nothing: the
address typed stays in the field, with the focus and the keyboard; a check that
runs goes on; and the browser's sign-in page, while it is open, turns on its own
and hands back to the app as upright. Upright, each screen is one column in the
middle. Sideways, connect to a server and sign in put the product's mark and the
heading in the left half and the rest in the right (figures 3.3 and 3.6), and
who's watching puts its accounts in one row (figure 3.9).

## 3.7 Changes

Every difference between section 3.2 and the target is one change in the
table. A change names the apps it is built in, what they do today and the
target, with the figure or the section that sets it out; it is built as its row
says, and nothing else changes with it. Each change starts as proposed; once the
owner approves it, it is built, one change at a time. A target that starts with
“Recommended” was an open decision, or takes away something an app has today.
The questions before an account is removed or the server changed, and the
account page's **switch account**, belong to [chapter 16](./settings.md), and
what happens when the server refuses a sign-in later, to
[chapter 17](./errors.md).

| No. | Change | Apps | Today | Target | Status |
|---|---|---|---|---|---|
| 3.C1 | Connect to a server: its words and the field | Phone app, Android TV, Samsung TV | headed “Connect to your server” (Android TV “connect to your server”), with “Enter the address of your Chino server.” under it; the field without a label and without a hint, the placeholder “https://media.example.com”; on the Samsung TV the field without the focus as the screen opens | figure 3.2: headed connect to a server, with no sentence; the design system's field labelled Server address around its text input, 42 dp high, with the hint “The app adds https:// when you leave it out.”, focused as the screen opens; **connect** its primary button, across the width; on a TV the placeholder “media.example.com” (figure 3.4) | built |
| 3.C2 | connect busy while the check runs | Phone app, Android TV, Samsung TV | the button greyed with **Connecting…** (Android TV **connecting…**); the phone app's spinner under the buttons, the Samsung TV's in the button | figure 3.11: the field dimmed, as the design system dims a field that can't be changed; connect the design system's busy button, its square loader before its name, which stays; nothing for the first 0.4 seconds; a second press does nothing | approved |
| 3.C3 | The check's reasons | Phone app, Android TV, Samsung TV | other sentences, from “Couldn't reach that server. Check the address and that it's online.” to “This server's login provider doesn't support TV sign-in (device flow).” (section 3.2.5); in the phone app and on the Samsung TV an untrusted certificate reads as no answer | the six sentences of the table in section 3.3.4, the certificate's wherever the app can tell, each as the field's error, in place of its hint, with the field's red border (figure 3.12) | approved |
| 3.C4 | The phone held sideways | Phone app | connect to a server and sign in one column in the middle, at most 480 dp wide, held either way; who's watching's tiles at least 160 dp wide from 600 dp wide | figures 3.3, 3.6 and 3.9: the product's mark and the heading in the left half, the rest in the right; the accounts in one row, as upright, as many as fit (section 3.6) | approved |
| 3.C5 | Samsung TV: recent servers | Samsung TV | the list is in the code, but the app keeps no servers, so it never shows | **recent**, the servers this TV was connected to before, under connect (section 3.3.1) | approved |
| 3.C6 | Sign in on a phone | Phone app | headed “Chino” in blue, with “Movies and series — sign in to media.example.com.”; a spinner takes the buttons' place while the server is checked again and while the page is open; **Change server** a link | figure 3.5: headed sign in to media.example.com, with “The server's sign-in page opens in your browser.”; **sign in** the design system's primary button, busy for 4 seconds at most while the server is asked again, and while the page is open; **change server** its quiet button | built |
| 3.C7 | Sign in on a TV | Android TV, Samsung TV | Android TV: “Connect your Chino account”, “Scan with your phone — or visit:”, the address with its https://, “and enter this code:”, “Waiting for confirmation…”; nothing to focus. Samsung TV: “Sign in”, no picture code, “On your phone or computer, open”, “and enter this code:”. Neither has change server | figure 3.7: sign in to media.example.com, the picture code, “Scan this with your phone's camera, or open”, the address without https://, “on a phone or a computer and enter”, the code a letter to a box, the design system's loader with “Waiting for you to sign in…”; **change server**, a button, with the focus, except where the screen opened from who's watching | built |
| 3.C8 | A failed sign-in says why, by cause | Web, Phone app, Android TV, Samsung TV | Web: “couldn't sign you in”, the reason, **sign in again** and **home**. Phone app: the sign-in service's own description in red, or “authorization failed”, with **Try again** and **Change server**. Android TV: seven sentences, **try again** and details. Samsung TV: “The code expired. Please try again.”, “Sign-in failed:” with the error's code, or the error's own text, with **Try again** | the reasons of the table in section 3.8: on a phone the design system's error banner of figure 3.13, “Couldn't sign you in.” and the reason, with **details** holding the service's own error, and **sign in** to try again; on a TV “couldn't sign you in”, the reason and **try again** in place of the codes, with the focus; on the web a page of its own with the design system's empty state for an error, “couldn't sign you in”, the reason and **sign in** | approved |
| 3.C9 | Web: back to the page the address named | Web | after the first sign-in the web opens home, whatever page its address named, a title's page from a link too; only a sign-in the server refused later goes back to its page | back to the page it left, on every sign-in (section 3.4.4) | approved |
| 3.C10 | Who's watching: its words and the ✕ | Phone app, Android TV | Phone app: “Who's watching?” over “Tap to switch. Tap ✕ to remove an account from this phone.”, **Add account**; the ✕ answers a touch only in its 28 dp square. Android TV: “Long-press an account to remove it.” | figures 3.8 and 3.10: **who's watching?** alone on a phone, and on a TV over “Hold OK on an account to remove it from this TV.”, OK the design system's key; **add account**; the ✕ the design system's icon button, 42 dp, answering a touch anywhere in the 48 dp square round it | approved |
| 3.C11 | Samsung TV: who's watching | Samsung TV | nothing opens it: with two accounts or more the app opens on the active one's home, and settings' **Switch account** lists the accounts over the page, its **Add account** going to home without signing in | figure 3.10, at the start with two accounts or more and from the avatar in the top bar ([chapter 2](./frame.md)); **add account** opens sign in with a code (figure 3.7) | approved |
| 3.C12 | The avatar's look | Web, Phone app, Android TV, Samsung TV | Web: the initials in capitals, blue on grey. Phone app: the initials in capitals on one of twelve colours. Android TV: the same in a circle. Samsung TV: the name's first letter in capitals, dark on blue for every account | section 3.5.4: a square, the initials lowercase in the monospace face, dark on one of twelve colours from the email address, the same way in every app | built |
| 3.C13 | No picture in the avatar | Web, Phone app, Android TV | Web: the picture the sign-in gives the account. Phone app, Android TV: a picture looked up from an outside service by a hash of the email address, over the initials | Recommended: initials only, so that no app tells an outside service which accounts it has (section 3.5.4) | built |
| 3.C14 | Servers found on the network | Phone app | connect to a server offers the address field, **Connect** and “Recent” alone; no code looks for a server on the network, and the iOS build names no service to look for | section 3.3.5: above **Server address** the list **on this network**, a row for each server that announces itself as `_zaentrum._tcp`, showing its name and the host of the origin in its text record; a press checks the origin, with its path, as a typed address (section 3.3.4); an origin over plain http that is no home address isn't listed; nothing found, no list; the Android app looks as the screen opens and asks nothing; the iOS app first shows “chino can look for servers on this network.” with **look for servers**, then iOS asks, showing the reason the home chapter sets (N.C8), and after a no the screen says where to allow it; the iOS build names `_zaentrum._tcp` in `NSBonjourServices` | approved |
| 3.C15 | Android TV: servers found on the network | Android TV | the same screen with the field, **connect** and **recent** alone; no code looks for a server | section 3.3.5 on a TV: the list **on this network** above the field in the column of figure 3.4, looked for as the screen opens, with nothing asked; the focus starts on the field and moves once to the first server found, unless a key was pressed before; OK on a row checks its origin | approved |
| 3.C16 | A code before an account opens | Phone app, Android TV, Samsung TV | choosing an account, on who's watching and in the Samsung TV's list over settings, makes it the active one at once; nothing is asked and no server is asked; an app that was not closed comes back in the account it was in | section 3.5.5: choosing an account that has a code opens the design system's dialog **enter code** over who's watching, with the account's avatar and name, the field Code, digits shown as dots, **cancel** and **unlock**; the server checks the code (P.C13) and the account opens only then; a wrong code is the field's error, “That isn't the code. 4 tries left.”; after 5 wrong codes “Too many wrong codes. Try again in 15 minutes.” and no field; without the server an account with a code can't be chosen; on a TV a pad of the ten digits; where a device holds two accounts or more and one of them has a code, the app opens on who's watching at every start and whenever it comes back to the front after 15 minutes or more away; an account without a code, as today; a code is asked whenever an account that has one is chosen, also when it is the only account on the device and no account is open; an app start on a device whose one account is still open asks nothing; the web keeps one account and asks for no code; on the phone **add account** signs in with `prompt=login`, so the password is asked; on a TV the pad 1 2 3, 4 5 6, 7 8 9, delete 0 unlock, the focus on 1; the Samsung TV after 3.C11 (amended on 12 December 2026, the owner) | approved |
| 3.C17 | A request to set a code where a capped account shares the device | Phone app, Android TV, Samsung TV | no app knows whether an account has a rating cap, and none asks anything when accounts share a device | section 3.5.6: when an account that has neither a rating cap nor a code is opened on a device that also holds an account with a rating cap, the app asks once, before home, in the design system's dialog **set a code**: “Mia's account on this TV has an age limit. Without a code on your account, anyone using this TV can switch to it.”, **not now** and **set a code**, which opens the dialog of section 16.5.7; asked once for each account on each device, whatever the answer; the app learns the caps and the codes from the server (P.C4) | approved |
| 3.C18 | The apps in their devices' stores (needs the owner) | Phone app, Android TV, Samsung TV | no app is in a public store: each is built from its repository, the Android apps signed for release only where the key's secrets are set, the iOS app by hand on a Mac, the Samsung package with Tizen Studio's own distributor certificate; no listing's graphics, texts, privacy statement or reviewers' account exist | Recommended: section 3.1.1: each app is had from its device's own store under the name chino: Google Play, in one listing for the phone app and Android TV, Apple's App Store, and Samsung's TV store, one store at a time, each once what the section's table lists is there: the store's graphics, screenshots of the demo's titles, the texts, a privacy statement at a public address with a page on deleting an account, an account on a demo server for the store's reviewers, and release signing; the store accounts, the signing keys and the reviewers' account are the owner's, so every step needs the owner; the other choice is to go on handing out builds from the repositories, which only people who build an app can install | approved |
| 3.C19 | Web: several accounts, after the code | Web | the web keeps one account in a browser and has no who's watching: another person signs out and in again with a password | as the phone app: several accounts signed in at once in a browser, who's watching where two or more are (section 3.5), **add account** through the browser's sign-in while another stays signed in, switching from settings and the avatar, and the code of section 3.5.5 before an account that has one opens; **add account** with `prompt=login`, so the password is asked; built after 3.C16 and 3.C17, so a second account never opens a way around a rating cap (the owner, 2026-12-05; amended on 12 December 2026) | approved |
| 3.C20 | No account opens by itself when the open one goes | Phone app, Android TV, Samsung TV, Web | when the account that is open signs out, is removed, or its sign-in is refused, the app makes the next account on the device the active one without a question (the phone app's account store, the Samsung TV's session, the Android TV's account store): a person whose account is capped signs out and is in another person's account | section 3.5.5: the app opens on who's watching instead, whether an account on the device has a code or not, and on sign in where none is left, and makes no other account the active one by itself (amended on 12 December 2026, the owner); the check sits in each app's one place where an account becomes the active one, so 3.C11, 2.C7, 16.C13 and 3.C19 have it too; built with 3.C16 (the owner, 2026-12-06) | approved |
| 3.C21 | The phone app's sign-in returns to the app's own id | Phone app, Server, Operator, Docs | every build returns to `cloud.nalet.chino:/oauth/callback`, fixed in the code, whatever its app id is; a fork shares it with every other build; `/api/config` names the app's client and not the addresses registered for it, so no build can tell what a server accepts | section 3.4.5: the address is the app's own id and `:/oauth/callback`; `/api/config` names the registered ones in `oidcRedirectUris.mobile`, and the app uses its own where it is named, the earlier one everywhere else; the operator registers both in the bundled realm, and `identity.mobileRedirectUris` adds a fork's, or names what one's own provider has; the server and the operator a release before the app | approved |
| 3.C22 | The server's sign-in page names the app | Web, Phone app, Operator | the bundled sign-in page has the platform's look and mark, “>z”, “sign in” and “to continue to zaentrum”, whichever app sent the person there; the web goes there at once, showing chino's icon over “Signing you in…” on the way, and the phone app after its own screens of sections 3.3 and 3.4; a TV shows a code, and the page that takes it is the same; compared on 14 December 2026 | Recommended: the bundled sign-in page keeps the platform's mark and the design system's look, the same for every app and for the portal, and names the app that sent the person there, “to continue to chino”, so a person who opened chino sees chino named before the first field; chino draws no sign-in page of its own; an installation with an identity provider of its own keeps that provider's page. The other choice: the page as today, naming the platform for every app | proposed |
| 3.C23 | Sign in again: change server asks first | Phone app, Android TV, Samsung TV | Phone app: **Change server** on sign in, a link that asks nothing. Android TV, Samsung TV: sign in has no change server (section 3.2.5). The spec said nothing of sign in for an account that must sign in again: section 3.4.1 has change server ask nothing, as nobody is signed in yet | sections 3.4.1 and 3.4.3: where sign in opens for an account that must sign in again, change server shows, asks first and then removes the accounts of the server being left, as settings' change server does (section 16.5.5). Proposed on 14 December 2026 | proposed |
| 3.C24 | The server's name is its host | Phone app, Android TV, Samsung TV | the spec's examples name the host, “sign in to media.example.com”, but nothing says what the name is, whether the port belongs to it, or whether a name the server gives itself takes its place | section 3.4.1: the server's name is the host of its address, with its port where that isn't the default one, “media.example.com:8443”; a server has no name of its own to show in its place. Proposed on 14 December 2026 | proposed |
| 3.C25 | A TV: change server after a failed code | Android TV, Samsung TV | Android TV: sign in has no change server, and a failure shows **try again**. Samsung TV: the same, “The code expired. Please try again.” with **Try again** | section 3.4.3: after a code that failed, **try again** has the focus, as 3.C8 has it, and change server, where the screen has it, stays under it. Proposed on 14 December 2026 | proposed |

## 3.8 States

Figures 3.2 to 3.10 show the screens at rest. Figures 3.11 to 3.13 show the
states in between that matter most.

![Figure 3.11: Checking the address, on a phone](./img/start-checking-phone.png)

Figure 3.11: Checking the address, on a phone.

1. **The field waits** while the check runs, dimmed as the design system dims
   a field that can't be changed.
2. **connect is busy**, as the design system's button is: its square loader
   before its name, which stays, as [loading and
   progress](https://nalet.github.io/design-system/patterns/loading-and-progress/)
   has it. For the first 0.4 seconds nothing changes; a second press does
   nothing.

![Figure 3.12: No server answers at the address, on a TV](./img/start-no-answer-tv.png)

Figure 3.12: No server answers at the address, on a TV.

1. **The field keeps the address**, with the red border of a field that needs
   a fix, and has the focus again, so the typing mistake, here “exmaple”, is
   fixed in place.
2. **The reason**, the field's error in place of its hint, from the table in
   section 3.3.4. connect tries again.

![Figure 3.13: The sign-in was refused, on a phone](./img/start-refused-phone.png)

Figure 3.13: The sign-in was refused, on a phone.

1. **What went wrong**, in the design system's error banner over the buttons:
   “Couldn't sign you in.” and the reason. **details** opens the sign-in
   service's own error, for the people who run the server.
2. **sign in** tries again. Nothing else on the screen changes.

A sign-in that fails says why, by cause, in every app:

| Why the sign-in failed | The reason |
|---|---|
| The sign-in service doesn't answer | Can't reach the sign-in service. |
| The sign-in service refused the sign-in | The sign-in service didn't accept the request. |
| The sign-in didn't come back whole | The sign-in didn't finish. |
| The server refused the sign-in just made | The server didn't accept your sign-in. |
| The server ran into a problem (TV) | The server ran into a problem. |
| The code ran out (TV) | The code expired. |
| The sign-in was turned down on the other device (TV) | Sign-in was cancelled. |

| State | What the screen shows |
|---|---|
| Checking the address | Figure 3.11 |
| The check fails | Figure 3.12, with the reason from section 3.3.4 |
| Asking the server for its sign-in, before sign in | sign in is busy, for 4 seconds at most |
| The browser's sign-in page is open (phone) | sign in is busy |
| Asking for a code (TV) | Grey blocks in the shape of the picture code and the code |
| Waiting for the other device (TV) | Figure 3.7: the design system's loader and “Waiting for you to sign in…” |
| The sign-in failed | Figure 3.13 on a phone. On a TV, “couldn't sign you in”, the reason and **try again** in place of the codes, with the focus on try again. On the web, “couldn't sign you in”, the reason and **sign in** |
| Switching to another account | The account's tile shows the design system's loader until the switch is done |
| The phone app can't reach the server | Who's watching works without it, and opens the account's downloads ([chapter 13](./downloads.md)) |
| Looking, nothing found yet | Nothing: the heading and the list come with the first server found |
| Servers found | The list **on this network** above **Server address** |
| A found server pressed | Its origin in the field, and figure 3.11, the rows dimmed |
| iOS hasn't asked yet | “chino can look for servers on this network.” and **look for servers**, in the list's place |
| iOS, after the press | The small loader with “Looking for servers”, 5 seconds at most; then the list, or “No server found on this network. Type the server's address.” |
| iOS: not allowed | “chino may not use this network, so it can't find a server on it or connect to one. To allow it, switch on Local Network for chino in Settings.” |
| The code is being checked | **unlock** is busy; the field waits |
| A wrong code | the field's error, with the tries left |
| 5 wrong codes | the sentence with the minutes, and **close** |
| The server can't be reached, and the account has a code | the error banner in the dialog; on who's watching the account dimmed, “needs the server” |
| The server is busy checking codes | the code is sent once more after a second; then as the row above |

## 3.9 Words

| Where | Text |
|---|---|
| Connect to a server | connect to a server · Server address · The app adds https:// when you leave it out. · connect · recent |
| The same screen, from settings | change server · cancel |
| The check | the six reasons in section 3.3.4 |
| Sign in on a phone | sign in to media.example.com · The server's sign-in page opens in your browser. · sign in · change server |
| Sign in on a TV | sign in to media.example.com · Scan this with your phone's camera, or open · auth.example.com/device · on a phone or a computer and enter · Waiting for you to sign in… · change server · try again |
| A failed sign-in | Couldn't sign you in. · couldn't sign you in (TV and web) · the seven reasons in section 3.8 · details · sign in · try again (TV) |
| The web on its way to sign in | Signing you in… |
| Who's watching | who's watching? · add account · Hold OK on an account to remove it from this TV. |
| The ✕ on a phone, for screen readers | remove account |
| An account's tile, for screen readers | its name: Alex Urban |
| Servers found on the network | on this network · a row: zaentrum · 192.168.1.50 |
| A row, for screen readers | its name and its address: zaentrum, 192.168.1.50 |
| Before iOS asks | chino can look for servers on this network. · look for servers |
| The app's reason inside iOS's question | the home chapter's: chino uses the local network to find your server and to play from it. |
| After the press (iOS) | Looking for servers · No server found on this network. Type the server's address. |
| Not allowed (iOS) | chino may not use this network, so it can't find a server on it or connect to one. To allow it, switch on Local Network for chino in Settings. |
| The code's dialog | enter code · Code · 4 to 8 digits. · unlock · cancel · close · delete (the TV's pad) |
| A wrong code | That isn't the code. 4 tries left. · That isn't the code. 1 try left. · Too many wrong codes. Try again in 15 minutes. · Too many wrong codes. Try again in 1 minute. · Too many wrong codes. Try again in less than a minute. |
| Without the server | The server checks this code, and it can't be reached. · try again · needs the server |
| Without the code | Forgot it? Set a new one in chino in a browser, or ask an admin of this server. |
| The dialog, for screen readers | Enter the code for Alex Urban |
| The request to set a code | set a code · Mia's account on this TV has an age limit. Without a code on your account, anyone using this TV can switch to it. · 2 accounts on this TV have an age limit. Without a code on your account, anyone using this TV can switch to it. · not now |
