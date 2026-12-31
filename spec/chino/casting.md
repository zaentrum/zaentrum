# 14 Casting

Section 14.2 describes casting as it is deployed today. The sections after it
are the target, casting as it is meant to be, and section 14.8 lists every
difference between the two as a numbered change. Only a change the owner has
approved is built, one change at a time; anything no change names stays as it
is deployed.

The chapter covers sending a title from the phone app to a TV or a speaker on
the same network: the cast button, the bar and the full controls while casting,
handing a title over, and what the phone says when the TV can't play it.
Section 14.7 is about the devices on which chino is open already: what plays on
one of them shows on all, and is controlled and moved from there. The title page and the player, where casting starts, are specified in
[chapter 6](./title-actions.md) and [chapter 11](./playback.md).

## 14.1 Purpose

Casting sends a title from the phone to a TV or a speaker on the same network.
The TV plays it, and the phone becomes the remote. People cast from many apps,
so they expect the same button and the same controls everywhere: chino uses
Google Cast's own widgets, in chino's colours.

Casting exists only in the phone app, on phones and tablets. The web and the TV
apps don't cast, so the screens of this chapter are drawn at the phone's size
only, held upright and sideways. Section 14.6 adds the TV that chino itself
runs on, and the other senders. Google Cast is the Android app's; the iOS app
sends a title to a screen with AirPlay, from the player
([chapter 11](./playback.md)), and has no cast button. This chapter calls the
device that plays “the TV”, whatever it is.

Google's Cast library draws the cast button, the device chooser, the bar, the
full controls and the notification, themed with the app's colours: the full
controls on the background colour, the bar on the surface colour, the seek bar
and the active controls in the accent blue. Labels and icons on blue are dark.
The layouts are Google's; the figures show their parts in chino's colours. What
chino draws itself around them is the design system's: the buttons of a
title's page, the error banner when the TV can't play a title (section 14.5)
and the toasts. The bar and the full controls become chino's own, one design
for casts and for the person's own devices (section 14.7): the phone app's are
built (14.C19, 14.C21), in no release yet. The cast button, its chooser and the
notification stay Google's.

## 14.2 As deployed

Casting exists only in the phone app, so this section describes it from the
phone app's code on GitHub main as of 6 November 2026, without screenshots
until screenshots of the phone app are taken; how Google's widgets draw the
button, the bar, the full controls and the notifications hasn't been seen on a
real Cast device yet. The web, Android TV and the Samsung TV don't cast.

What is built since and in no release yet is not in this section: the phone app
has chino's own full controls, which work this phone's cast in place of Google's
on every server (14.C21); and on a server that tells a person's devices of each
other, the phone app has chino's own bar and list, which show this phone's cast
in place of Google's bar (14.C19), the web has a bar and a list too (14.C18),
the web, the phone app and both TV apps do what another device of the person's
asks (14.C14 to 14.C17), the phone app also for what it casts, the web, the
phone app and Android TV have the full controls of another device (14.C20 to
14.C22), and the web and the phone app move a title between devices and start
one elsewhere (14.C24, 14.C25). Section 14.7 describes them.

### 14.2.1 The phone app

Only the Android app casts, with Google Cast. The iOS app has no cast button;
its player has AirPlay in its row of buttons ([chapter 11](./playback.md)).

**The cast button** is Google's, its icon and its states, in the foreground
colour. It shows only while a device that can play is on the network, while it
connects and while it casts. On a title's page it sits at the right of the
page's own bar, in a 40 dp square on the surface, like back and home beside
it; in the player, in a 36 dp circle at the right of the top
([chapter 11](./playback.md)); and in the toolbar of the full controls. A
screen reader hears Google's names, “Cast” and “Cast. Connected”. It opens
Google's device chooser, on the surface, square, in Inter.

**Starting.** While a TV is connected, **play**, **resume** and an episode's
play start the title on the TV, where the phone would have started it: at the
resume point, or from the start for a finished title. Where the TV already
plays that title for this phone and account, it plays on. A cast started while
the phone plays continues on the TV where the phone was, playing or paused, with
its audio and its subtitles, and the phone's player closes once the TV plays.

**The bar** is Google's mini controller, on the surface with a 1 dp line along
its top: the title's poster, 43 × 64 dp, the title in Inter, “playing on Living
Room TV” under it, quieter, and play or pause. Tapping it opens the full
controls. In the tabs' screens it sits above the tabs at the bottom, or, from
600 dp wide, at the foot of the content beside the rail; on a title's page, a
person's page and the notifications, at their foot. The player has none.

**The full controls** are Google's expanded controller on the background
colour: the title's artwork behind them, fading into the background under the
toolbar and under the controls; the toolbar with Google's arrow to close them,
the title and the cast button; “playing on Living Room TV”; the seek bar in
blue; and the row: subtitles and audio, one button of Google's, there when the
TV offers a choice; back 10 seconds; play or pause; forward 10 seconds; and stop
casting, a cross. A long press shows their names, “back 10 seconds”, “forward
10 seconds” and “stop casting”. The subtitles and audio button opens Google's
chooser, which names the subtitles as the phone's player does and the audio
tracks by the names the stream gives them.

**Subtitles on the TV.** The phone casts to Google's default receiver, which
draws only WebVTT, and sends it the text subtitles alone. A subtitle made as
pictures, PGS or VobSub, is left out, so a title whose only subtitles are
pictures has none on the TV. A styled subtitle, ASS, goes as the plain copy the
package keeps beside it, without its styles.

**Outside the app**, Google's media notification and the lock screen show the
title, the device, play or pause and stop. While the TV plays, a quiet
notification of the app's own says “Keeping your place while Living Room TV
plays”. Both are in one channel of the phone's settings, “Casting”.

**Stopping.** When casting stops, the TV's last position is written back, so
playing again continues from there, and the phone's player doesn't start by
itself.

**Changing accounts.** Signing out, removing the account and changing the
server stop casting first, with the position written for the account, and
their questions add “Casting on Living Room TV stops.” A switch to another
account asks nothing and says afterwards, in a toast, “Stopped casting on
Living Room TV.”; so does **Sign in again** on a sign-in the server refuses.

**Without the server.** While the server can't be reached, a downloaded title
plays on the phone, a TV connected or not, with the toast “Playing on this
phone: the server can't be reached.”

**When the TV can't play a title**, the phone sends it once more where the TV
failed at something a second try can mend, such as a part of the stream it
couldn't load, but not for a format the TV can't decode or a device without a
screen. Then the warning takes the bar's place: “Living Room TV can't play this
title.”, or “The device can't play this title.” for a device without a name,
with **details** and a caret after it on the same line where it fits, and a
28 dp close button. **details** opens the reason in the monospace face: “the
server no longer accepts this phone's sign-in (HTTP 401)”, “the server doesn't
let this account play it (HTTP 403)”, “the server ran into a problem (HTTP
503)”, “no answer from media.example.com”, “the device plays sound only, not
video”, “Living Room TV reported: unsupported media (error 104)”. Casting stops,
and the title stays where it was on the phone, paused.

### 14.2.2 Feature by feature

The table compares the apps feature by feature. “—” is a feature the app
doesn't have; only the phone app casts.

| Feature | Web | Phone app | Android TV | Samsung TV |
|---|---|---|---|---|
| Casting | — | the Android app, with Google Cast; the iOS app has no cast button, and AirPlay in the player | — | — |
| The cast button | — | Google's, while a device that can play is on the network; on a title's page a 40 dp square at the right of its bar, in the player a 36 dp circle | — | — |
| The button's names | — | Google's: “Cast”, “Cast. Connected” | — | — |
| The device chooser | — | Google's, on the surface, square, in Inter | — | — |
| Play while a TV is connected | — | starts the title on the TV at the resume point, from the start for a finished title; plays on where the TV plays it already | — | — |
| A cast started in the player | — | the TV continues where the phone was, playing or paused, with its audio and subtitles; the phone's player closes | — | — |
| The bar | — | Google's mini controller on the surface: the poster, 43 × 64 dp, the title, “playing on Living Room TV”, play or pause | — | — |
| Where the bar is | — | above the tabs; from 600 dp wide at the foot of the content; at the foot of a title's page, a person's page and the notifications; none in the player | — | — |
| The full controls | — | Google's expanded controller on the background colour: the artwork, the toolbar with the title and the cast button, the seek bar in blue | — | — |
| Their buttons | — | subtitles and audio in one button, back 10 seconds, play or pause, forward 10 seconds, stop casting as a cross | — | — |
| The TV's tracks | — | Google's chooser: the subtitles named as the phone's player names them, the audio tracks by the stream's names | — | — |
| Subtitles on the TV | — | Google's default receiver, WebVTT only: the text subtitles alone; pictures (PGS, VobSub) left out; a styled subtitle (ASS) as its plain copy | — | — |
| Outside the app | — | Google's media notification and the lock screen; the quiet “Keeping your place while Living Room TV plays”; one channel, “Casting” | — | — |
| Stopping | — | the TV's last position written back; the phone's player doesn't start | — | — |
| Changing accounts | — | sign out, remove account and change server stop casting, their questions say so; a switch: the toast “Stopped casting on Living Room TV.” | — | — |
| A download without the server | — | plays on the phone: “Playing on this phone: the server can't be reached.” | — | — |
| A second try | — | once, where a second try can mend what the TV failed at | — | — |
| When the TV can't play | — | the warning in the bar's place, **details** after the line, a 28 dp close button; casting stops | — | — |
| The device's name | — | its name on the network, else its model, else “the device” | — | — |
| A TV with Google Cast built in | — | — | plays what the phone casts with Google's own receiver, not with this app | — |
| Starting chino on a TV from the phone | — | — | no: the TV app takes nothing from another device; it has no cast library and no media session, and it is signed in to with a code typed on another device | no: the same |
| Checked on a real Cast device | — | not yet | — | — |

## 14.3 The cast button

The cast button appears only when a device that can play is on the network. It
sits in the bar of a title's page and of the player, on the right: Google's
button, without a surface of its own, with a 48 dp touch area. Figure 14.1
shows it on a title's page, on a phone held upright.

![Figure 14.1: The cast button on a title's page, on a phone held upright, at 360 × 780 dp](./img/casting-button-phone.png)

Figure 14.1: The cast button on a title's page, on a phone held upright, at
360 × 780 dp.

1. **The cast button**, Google's icon: outlined while nothing is connected,
   moving while it connects, filled while casting (figure 14.5). It opens
   Google's device chooser, which lists the devices by their own names.
2. **play**, the design system's emphasized button: while a TV is connected,
   play, resume and an episode's play start the title on the TV, where they
   would have started it on the phone: at the resume point, or from the start
   for a finished title. When the TV already plays that title for this phone,
   it plays on.

Figure 14.2 shows the same page on a phone held sideways. The bar is slimmer
and the tabs are a rail on the left ([chapter 2](./frame.md)); the cast button
keeps its place at the bar's right end.

![Figure 14.2: The cast button on a title's page, on a phone held sideways, at 780 × 360 dp](./img/casting-button-side-phone.png)

Figure 14.2: The cast button on a title's page, on a phone held sideways, at
780 × 360 dp.

1. **The cast button**, at the right of the bar, as upright.
2. **The title row**, the design system's buttons at the large size, 42 dp,
   **play** first, beside the poster and in view without scrolling.

## 14.4 While casting

Sections 14.4.1 and 14.4.2 describe Google's bar and full controls. Changes
14.C19 and 14.C21 put chino's own in their place (sections 14.7.2 and 14.7.4),
built in no release yet; Google's bar stays on a server that can't tell a
person's devices of each other.

### 14.4.1 The bar

The bar sits above the bottom navigation, never over it. It is part of the
screen's layout, so nothing scrolls under it unseen. It shows the title's
poster, the title, “playing on Living Room TV” with the device's own name, and
play or pause. Tapping it opens the full controls. Figure 14.3 shows the bar on
home, on a phone held upright.

![Figure 14.3: The casting bar above the tabs, on a phone held upright, at 360 × 780 dp](./img/casting-bar-phone.png)

Figure 14.3: The casting bar above the tabs, on a phone held upright, at
360 × 780 dp.

1. **The title**, with its poster and, under it, “playing on Living Room TV”.
2. **play or pause** works the TV without opening the full controls.
3. **The tabs** stay under the bar.

Held sideways, as figure 14.4 shows, the tabs are a rail on the left, and the
bar is the last row of the content beside it. A title's page, a person's page
and the notifications have the bar at their foot as well; the player has none:
once the TV plays, the phone's player closes (section 14.4.4).

![Figure 14.4: The casting bar on a phone held sideways, at 780 × 360 dp](./img/casting-bar-side-phone.png)

Figure 14.4: The casting bar on a phone held sideways, at 780 × 360 dp.

1. **The bar**, at the foot of the content, as wide as it.

### 14.4.2 The full controls

Figure 14.5 shows the full controls, which the bar opens, on a phone held
upright.

![Figure 14.5: The full controls while casting, on a phone held upright, at 360 × 780 dp](./img/casting-controls-phone.png)

Figure 14.5: The full controls while casting, on a phone held upright, at
360 × 780 dp.

1. **The cast button**, filled while casting. It opens Google's dialog for the
   TV that is connected.
2. **“playing on Living Room TV”**, under the title and its artwork.
3. **The position**, with a seek bar.
4. **Subtitles and audio**, there when the TV offers a choice. The choice names
   the tracks as the player does: the subtitles as
   [chapter 12](./subtitles.md) names them, the audio as
   [chapter 11](./playback.md) does, “English (5.1)”. The TV draws every
   subtitle the phone's player lists, as the apps draw them: pictures, PGS
   and VobSub, on the picture, and a styled subtitle, ASS, as it was made.
5. **Back and forward 10 seconds**, with play or pause between them.
6. **stop casting**: casting stops, and the phone keeps the TV's position.

Figure 14.6 shows the full controls on a phone held sideways: the same parts,
the artwork at the left and the controls beside it.

![Figure 14.6: The full controls while casting, on a phone held sideways, at 780 × 360 dp](./img/casting-controls-side-phone.png)

Figure 14.6: The full controls while casting, on a phone held sideways, at
780 × 360 dp.

1. **The title and the device**, beside the artwork.
2. **The controls**, in the order of figure 14.5.

### 14.4.3 Outside the app

Google's media notification and the lock screen show the title, the device,
play or pause, and stop. While a TV plays, the phone keeps a quiet
notification of its own, “Keeping your place while Living Room TV plays”, so
that it can save the position. Both are in one channel of the phone's
settings, **Casting**.

### 14.4.4 Handing over

- When casting starts while the phone plays, the TV continues where the phone
  was, playing or paused as it was, with its audio and subtitles, and the
  phone's player closes once the TV plays. While the TV loads, its default
  receiver shows Google's own screen.
- When casting starts from a title's page, the TV starts where the phone would
  have started (section 14.3).
- When people stop casting, the TV's last position is written back, so playing
  again continues from there. The phone's player doesn't start by itself.

### 14.4.5 Changing accounts

Signing out, removing the account, changing the server or switching to another
account saves the position and stops casting, so a title never keeps playing
under the next person. The question before signing out, removing the account or
changing the server says “Casting on Living Room TV stops.”, as figure 13.7
shows in [chapter 13](./downloads.md). A switch asks nothing; after it, the
design system's toast says “Stopped casting on Living Room TV.”

### 14.4.6 Downloads without the server

While the server can't be reached, a downloaded title plays on the phone, even
while a TV is connected, and the design system's toast says why: “Playing on
this phone: the server can't be reached.”

### 14.4.7 Turning the phone

Turning the phone never touches the cast: the TV plays on, the bar keeps its
state, and the full controls stay open, with Google's chooser where it was
open.

## 14.5 When the TV can't play a title

The app sends a version the TV can play whenever there is one. When the TV
fails at something a second try can mend, such as a part of the stream it
couldn't load, the phone sends the title once more before it says anything.
When there is no version the TV can play, the design system's error banner
takes the bar's place, as figure 14.7 shows: casting the title failed, and an
action that failed is an error banner that can be dismissed, with its details
([chapter 17](./errors.md)). Casting stops, and the title stays where it was on
the phone.

![Figure 14.7: When the TV can't play a title, on a phone held upright, at 360 × 780 dp](./img/casting-failed-phone.png)

Figure 14.7: When the TV can't play a title, on a phone held upright, at
360 × 780 dp.

1. **resume 3:12**: the title stays where it was on the phone, ready to play
   there.
2. **“Living Room TV can't play this title.”**, with the device's own name. A
   device without a name reads “The device can't play this title.”
3. **details**, the banner's own, gives the reason in the monospace face, for
   example “the server no longer accepts this phone's sign-in (HTTP 401)” or
   “the server doesn't let this account play it (HTTP 403)”.
4. **dismiss**, the banner's small square with a cross, puts the banner away.
   It has a 48 dp touch area around it.

Figure 14.8 shows the warning on a phone held sideways, at the foot of the
content, where the bar was. With the width it has there, **details** follows the
line on the same row.

![Figure 14.8: When the TV can't play a title, on a phone held sideways, at 780 × 360 dp](./img/casting-failed-side-phone.png)

Figure 14.8: When the TV can't play a title, on a phone held sideways, at
780 × 360 dp.

1. **The line and details**, on one row.
2. **dismiss**, at the banner's right end.

## 14.6 Starting chino on a TV

A TV that is on, and on the same network as the phone, is in the cast button's
chooser like any other device. Choosing it starts chino on the TV by itself:
the app need not be open there, and nobody need be signed in on it. The TV then
plays the title with the TV app's own player, so the picture is fitted as
[chapter 11](./playback.md) says, every subtitle is drawn as
[chapter 12](./subtitles.md) says, and the TV's remote works as in the app. The
phone shows the bar and the full controls of section 14.4, or chino's own
(section 14.7), and is the remote as well. [ADR-0022](../../docs/adr/0022-casting-starts-the-tv-app.md) says why it is
built on the TV's own system and not on a list the server keeps.

**Which TVs.** A TV or a box with Android TV or Google TV on which chino is
installed. The TV app is a receiver of Google Cast for the product's own Cast
application: the phone asks the TV for that application, with Google's launch
option that says the sender can talk to an Android TV app (“Android receiver
compatible”), and the TV's system starts the app. A TV without the app, and
any other Google Cast device, loads the product's receiver page instead
(changes 14.C4 and 14.C10) and plays there. A Samsung TV is not started from
the phone in this step; it plays what an AirPlay sender or a cast device
plugged into it gives it.

**As the person who sent it.** The TV plays as the person who is signed in on
the phone, whoever is signed in on the TV, and also when nobody is:

1. Before it asks the TV, the phone asks the server for a **cast pass** for the
   title: a value that can be used once, within 60 seconds.
2. The phone loads the title on the TV with the request of section 14.6.1: the
   title, the pass, the server's address and the phone's own name.
3. The TV app gives the pass to the server the request names (section 14.6.2)
   and gets back a session of the sender's: the title's details and tracks, its
   streams, the sender's resume point, and the right to write the sender's
   position back. It can open nothing else of the sender's, and it lasts until
   casting stops, 6 hours at most.
4. The sender's rights hold on the TV as on the phone: a title above the
   sender's age-rating cap is refused by the server.
5. When casting stops, the TV app forgets the session and shows what it showed
   before: the screen of whoever is signed in on the TV, or its sign-in screen.
   The sender was never signed in on the TV: no account is added to the TV's
   accounts, and nothing of the sender's is kept on it.

A cast pass is for one title, so every title the phone loads on the TV gets a
pass of its own and a request of its own.

**What the TV shows.** The player of chapter 11, with one line added over the
controls while it is cast to: “from Alex's phone”, the name the sending device
gives itself in the request. Google Cast tells a receiver only an id for each
sender, not a name, so the name is the sender's own: on Android the name set in
the phone's settings, on an iPhone the name the system gives the app, often
only “iPhone”, and on the web none, as a browser has no name to give. The TV
shows the name as plain text and nothing more, and a name longer than 32
characters is cut there and ends in “…”. Without a name the line reads “from
another device”. Back on the TV's remote stops casting, after the question
“Stop playing from Alex's phone?”, or “Stop playing from another device?”, with
**stop** and **keep playing**. Someone using the TV app when a cast arrives
sees the title start; what they were doing is where the app returns to.

**Where the pass is refused.** If the server refuses the pass (it was used, it
is older than 60 seconds, or the sender may not play the title), the TV app
plays nothing and returns to what it showed. It answers the phone's load with
an error that carries the server's reason, and the phone shows the banner of
section 14.5 with the reason under **details**.

**The next episode.** A session is for one title, so the TV never goes on to
the next episode by itself. Where the phone's own player would go on
([chapter 11](./playback.md), section 11.8.4), the phone asks the server for a
new pass and loads the next episode with a new request, and the TV plays it as
the cast's next title. When the phone has left the cast, closed or off the
network, nothing asks: the TV plays the episode to its end, the cast ends there
as with **stop casting**, and the TV shows what it showed before.

**The other senders.** The iOS app and the web get the same cast button, where
the system offers Google Cast: in the iOS app beside AirPlay, on the web in the
browsers that have Google Cast built in. They send the same request.

### 14.6.1 The request

Every sender, the Android app, the iOS app and the web, sends one request, and
both receivers, the TV app and the receiver page, read the same one. It travels
in Google Cast's load request, the one that loads a title, not in the launch
that starts the receiver, so each title loaded brings its own pass. It holds
four values and its version:

- **the title**, by the id the server gives it. No stream's address travels:
  the receiver gets the streams from the server, with the session.
- **the cast pass** for that title.
- **the server's address**, the one the sending app itself talks to.
- **the sending device's name**, as the device names itself, or empty where it
  has none.
- **the version** of the request, so that a receiver can tell a request it
  understands.

The title's name and its artwork, which the phone's bar, its full controls and
its notifications show, stay in the load request's metadata as today. Nothing
in the request carries the person's stream pass any more: today the stream's
and the artwork's addresses carry it, the fault change 14.C5 names.

A receiver refuses a request of a version it doesn't know, and a request that
lacks one of the four values, and answers the load with an error and a reason;
the phone shows the banner of section 14.5, the reason under **details**: “the
cast request was incomplete” for a missing value. The
apps are updated at different times, so a phone may send a version the TV app
doesn't know yet: the TV plays nothing, and the phone reads “Living Room TV
can't play this title.”, with “the chino app on Living Room TV needs an update
(cast request version 2)” under **details**. The phone doesn't send the title
again in an older version. A receiver keeps reading every version it has known.

The table names each value's place in the load request; every app tests
against it.

| Value | In Google Cast's load request | Form |
|---|---|---|
| The title | the media's content id, `media.contentId` | the title's id as the server gives it |
| The cast pass | `credentials`, with `credentialsType` `chino-cast-pass` | the pass as the server gave it |
| The server's address | `customData.server` | the address the sender talks to, with its https:// |
| The sending device's name | `customData.device` | text; empty where the device has none |
| The request's version | `customData.v` | the number `1` |
| A refusal | the load's error, `customData.reason` | the server's reason code and its HTTP status, as the server answered; or the receiver's own: `version`, a version it doesn't know; `incomplete`, a value missing; `server`, an address it doesn't accept |

### 14.6.2 Which server the TV asks

The request names the server. The TV app uses it for this cast alone: its own
setup, the server it is set up for and whoever is signed in on it stay as they
were, and a TV set up for another server, or for none, plays the cast all the
same. It accepts an address its own setup would accept
([chapter 3](./start.md)): https, with a certificate the TV trusts; any other
it refuses with the reason `server`, and the phone reads “Living Room TV can't
use this server's address” under **details**. It sends that server the cast pass, then
the cast session, and nothing else: never the sign-in or the stream pass of
whoever is signed in on the TV, also where it is the same server. The session
stays in memory and is forgotten when casting stops.

A device on the home network can ask the TV to play from any server, as with
every cast: the TV then plays what that server sends, and reaches nothing of
whoever is signed in on it.

### 14.6.3 Where the receiver page is served

One Cast application has one receiver address, registered with Google by
whoever publishes the apps, and the product runs on many servers, each at an
address of its own. So the receiver page can't be served by each server under
the one application. Recommended (change 14.C10): one static page, published
with the project, which takes the server's address from the request as the TV
app does. What follows from it:

- Every server answers the cast routes across origins for that page; the rule
  for which origin may ask, and on which routes, is change 14.C9's.
- A cast to a device without the TV app runs code served from the project's
  page, not from the person's own server.
- A server that the cast device can't reach, or that the page can't reach from
  a page served over TLS, such as a server reached over plain http, can't be
  played on such a device.
- Whoever publishes the apps under a name of their own registers their own Cast
  application and serves their own page.

The other choice: no receiver page. A cast then starts only the TV app, and
every other Google Cast device keeps Google's default receiver as today, with
its subtitles as section 14.2 describes.

## 14.7 The person's own devices

The server's part, 14.C11 to 14.C13, is built, and so are 14.C14 to 14.C22,
14.C24 and 14.C25, all in no release yet; 14.C23 and 14.C26 to 14.C29 are
approved, not built. What plays on one of a person's devices
shows on all of them, and is controlled and moved from there: a title begun on
the TV with its own remote is in a bar on the phone, which pauses it, goes on
with the next episode, or takes it along. It works with every device on which
chino is open for the same account, a TV, a phone, a tablet or a browser, in
the same home or not, because the server carries it and not the home network.
[ADR-0033](../../docs/adr/0033-a-persons-devices-know-each-other.md) says why
the server may do that here, while a TV on which chino is closed is still
started the way of section 14.6.

There is one bar, one list of devices and one set of full controls. They are
chino's own, the same in the four apps, and show a cast as well: once they are
built in an app, they take the place of Google's bar and Google's full
controls of section 14.4. Google's cast button and its chooser stay Google's
(section 14.7.9).

Not in it: zap, a download that plays without the server, and music. Letting
somebody else of the household hold the remote is for later.

### 14.7.1 Which devices

- **A device is there** while chino is in front on it, or plays on it. An app
  that is closed or put away leaves the lists within 10 seconds, a browser tab
  in the background after a minute, unless it plays. An app whose place
  another connection of the installation took comes back once it was put away
  and comes to the front anew, in a browser once a page is looked at or loaded
  anew.
- **A phone that is put away** stays for a while after a pause, so that it can
  be told to go on: one minute on Android; an iPhone, after a pause from
  another device, about 25 seconds. Then it closes its connection.
- **Several tabs of one browser** are one device. What another device asks is
  done by the tab whose player opened the browser's play session last, as its
  title is the one the others see ([People](../portal/people.md), section A
  person's own devices).
- **Only the same account.** A device belongs to the account that is open on
  it. When another account is chosen, it leaves the first one's lists and
  joins the other's. Nobody sees another account's devices, an admin neither.
- **Its name** is the one its play sessions have
  ([People](../portal/people.md), section A play session): the name its owner
  gave it, else its model; in a browser, the browser and the system. Two
  devices of one name stay two rows, told apart by their icons and by what
  plays on them.
- **Leaving a device out.** Settings has the group **devices** with one switch,
  **Show on my other devices**, on at first and kept on the device
  ([chapter 16](./settings.md)). Off, the others neither list the device nor
  show what it plays, and nobody controls it; it still sees and controls the
  others. Its stream counts toward the limit of streams, and is on the page
  watching now, as before.
- **Two devices may play at once.** Starting on a second one stops nothing on
  the first. The bar shows the one that began last, or the one the person
  chose; the list shows each.

### 14.7.2 The bar

While a title plays or is paused on another of the person's devices, every page
of the web and of the phone app has the bar at its foot: on a phone above the
tabs, held sideways and on a computer as the last row of the content beside the
rail. The player and zap have none. It comes within 2 seconds of the title's
start. Figure 14.9 shows it on a phone held upright.

![Figure 14.9: The bar while the TV plays, on a phone held upright, at 360 × 780 dp](./img/devices-bar-phone.png)

Figure 14.9: The bar while the TV plays, on a phone held upright, at
360 × 780 dp.

1. **The title**, with its poster, and what it does under it: “playing on
   Living Room TV”, “paused on”, “loading on”, “no connection to”. A name that
   is too long ends in “…”. A title without a poster has its initials, as large
   as fits the small poster, an episode those of its show. A tap anywhere but on
   the two buttons opens the full controls.
2. **devices** opens the list; its icon is blue while something plays on
   another device. Beside it, at the bar's end, **play or pause**.

A thin line along the bar's upper edge says how far the title is, clear of the
mark over the tab that is on. Figure 14.10 shows the bar on a phone held
sideways, and figure 14.11 on a computer.

![Figure 14.10: The bar on a phone held sideways, at 780 × 360 dp](./img/devices-bar-side-phone.png)

Figure 14.10: The bar on a phone held sideways, at 780 × 360 dp.

1. **The bar**, the last row of the content, with the same parts.

![Figure 14.11: The bar on a computer, at 1280 × 800](./img/devices-bar-computer.png)

Figure 14.11: The bar on a computer, at 1280 × 800.

1. **devices**, then **play or pause**, at the right end. The bar is 72 px high
   and stays while the page scrolls; the page's last row ends above it.

### 14.7.3 The list of devices

**devices** opens the list: a sheet at the foot of a phone, as figures 14.12
and 14.13 show, a panel over the bar on a computer (figure 14.14), a panel at the right
on a TV. A device that comes or leaves does so while the list is open.

![Figure 14.12: The list of devices, on a phone held upright, at 360 × 780 dp](./img/devices-list-phone.png)

Figure 14.12: The list of devices, on a phone held upright, at 360 × 780 dp.

1. **This device** is first: “this phone”, “this tablet”, “this browser”, “this
   TV”. The device the bar is about is the second. The others follow by name.
   Each has the icon of its kind: a TV, a phone, a tablet, a computer.
2. **The device the bar is about**, in blue, with the mark at its edge: its
   name, its title, and at the right what it does.
3. **Another device that plays** has its own title and state. A device that
   plays nothing has its name alone.
4. **Google's cast button**, where the system offers Google Cast: it opens
   Google's chooser with the TVs on which chino is not open (section 14.7.9).

![Figure 14.13: The list of devices, on a phone held sideways, at 780 × 360 dp](./img/devices-list-side-phone.png)

Figure 14.13: The list of devices, on a phone held sideways, at 780 × 360 dp.

1. **The rows**, lower than upright. A list that is longer than the screen
   scrolls under its heading.

![Figure 14.14: The list of devices, on a computer, at 1280 × 800](./img/devices-list-computer.png)

Figure 14.14: The list of devices, on a computer, at 1280 × 800.

1. **The panel** stands over the bar, above its button. Escape, or a click
   beside it, closes it.

What choosing a row does:

| The row | What happens |
|---|---|
| A device that plays nothing, while a title plays | the title of the bar moves there (section 14.7.7) |
| A device that plays nothing, while nothing plays | the device is chosen: the bar says “ready on Living Room TV”, and nothing starts |
| A device that plays another title | the bar and the full controls turn to it; nothing is interrupted |
| This device | the title of the bar moves here |

In a player, the row of a device that plays something else is no button and
shows what plays there. A row does what it meant as it was pressed, and nothing
where that changed.

While another device is chosen, or the bar is about it because the person chose
or moved a title there, **play** and **resume** on a title's page start on that
device, with the audio and the subtitles this device would have taken. If it
plays something else, the new title takes its place at once, without a
question, and the other title keeps its place. A title somebody began with the
TV's own remote chooses nothing: **play** on the phone then plays on the phone.
Choosing **this phone** ends the choice; so do the device's leaving and the
app's closing. A choice that ended with the device's leaving does not come back
with the device.

- **A title that is on the chosen device already.** **play** and **resume** ask
  `play` there; **start over** asks for a `start` at 0.
- **One `start` at a time.** It goes in the device's one queue (section 14.7.4)
  and is waited for 20 seconds, by a browser and the phone app 21. Until it is
  answered, a second press on any row does nothing.
- **A connected TV that plays nothing** and that this phone casts to is a row
  only on this phone: the server knows a cast once it plays.

### 14.7.4 The full controls

Figure 14.15 shows the full controls, which the bar opens, on a phone held
upright. They are the same for a device of the person's and for a cast.

![Figure 14.15: The full controls, on a phone held upright, at 360 × 780 dp](./img/devices-controls-phone.png)

Figure 14.15: The full controls, on a phone held upright, at 360 × 780 dp.

1. **devices** opens the list, and Google's cast button stands beside it, where
   the system offers Google Cast. The arrow at the left closes the controls.
2. **What it does and where**, under the title and the episode.
3. **The seek bar**, with the intro, the recap and the credits marked as in the
   player ([chapter 11](./playback.md)). This device counts the position on
   between two reports. A drag is sent once, when it ends.
4. **The row to steer**: previous episode, back 10 seconds, play or pause,
   forward 10 seconds, next episode. Previous and next show only for an
   episode that has one. While the intro or the recap plays, **skip intro** or
   **skip recap** stands above the seek bar.
5. **audio and subtitles** opens the player's own panel
   ([chapter 12](./subtitles.md)) with the tracks of that title. Beside it the
   volume, the level of the chino player on that device, not of the TV itself;
   it is missing where a player has none.
6. **stop** ends it: the player on the other device closes, and the title keeps
   its place. For a cast this phone holds it reads **stop casting**.

**This phone's cast** has the same full controls, whether or not the server can
tell a person's devices of each other. What they ask goes to the TV directly,
for 3 seconds. A notification, the lock screen or Google's bar open the app with
them, and they wait 10 seconds for the cast to be found again.

On the phone, the seek bar, the row to steer and the level's bar run from left
to right in every language.

Figure 14.16 shows them on a phone held sideways, and figure 14.17 on a
computer.

![Figure 14.16: The full controls, on a phone held sideways, at 780 × 360 dp](./img/devices-controls-side-phone.png)

Figure 14.16: The full controls, on a phone held sideways, at 780 × 360 dp.

1. **The controls**, beside the artwork, in the order of figure 14.15.

![Figure 14.17: The full controls, on a computer, at 1280 × 800](./img/devices-controls-computer.png)

Figure 14.17: The full controls, on a computer, at 1280 × 800.

1. **devices and Google's cast button**, at the top right. The player's keys
   work here: space, the arrows, M.

**Several remotes.** The last one wins, and all of them show the same: each
shows what the playing device reports, never what it asked for. A button that
was pressed shows its loader until the device has answered. The TV's own remote
counts like any other.

The rules below hold for every app that is a remote.

**One device.** The controls are about the device the bar was about at the
press. They turn to another only when the person chooses it in the list opened
from them. They close when that device has nothing playing any more or leaves,
also where the bar goes on with another, and with another account and with the
player or zap of this app. The subtitles' timing isn't in their panel: no device
can be asked that.

**Presses and drags.**

- A drag's handle stays where it was let go until the device has answered, 3
  seconds at most; then it is where the device says. A drag that ends where it
  began asks nothing.
- Presses on back and forward made while one is out wait their turn, ten at
  most, and are dropped when one is refused or not answered. A second press on
  any other button does nothing until then.
- A key held down presses once. Only back, forward and the level go on, each
  time once the answer is there. The key that closes the controls doesn't open
  them again by its repeats.
- While the device is muted, a step up in level asks one over the level it has,
  which brings the sound back. A step down asks nothing: an ask has a level or
  `muted`, never both, and any level above 0 unmutes.

**One ask at a time.** For each device one ask is out, over everything the app
has that asks: the bar, the controls, and controls that were closed and opened
again meanwhile. What waits, waits in one queue, and what an ask is tied to is
looked at as its turn comes. It is tied to `extraId` where there is one, else to
`itemId`, as an extra has the `itemId` of its film.

| Waiting | Goes |
|---|---|
| stop, next, previous | drop everything that waits but the level, and go out next |
| play, pause | next, before what waits |
| mute | next, unless a level waits |
| a drag's place, **skip** | drop the steps and the place that wait |
| the rest | in its order: nothing but steps and tracks waits longer than one answer |

**The sound is one thing:** the last level, and a mute or unmute pressed after
it. They go out in the order pressed, the level first and without the rest of
its half second as soon as a mute waits behind it: a level above 0 brings the
sound back, so a mute that overtook the level would be undone. A new level takes
the place of a level and of a mute that wait. Where a rule keeps the level, it
keeps the mute behind it.

| Then | Dropped from what waits |
|---|---|
| no answer | everything but the level |
| a refusal | the steps |
| the device plays another title | what is tied to the old one |
| the device says already what a waiting play, pause or mute asks | that one, so that it doesn't undo what somebody did at the device meanwhile |
| the controls close | everything but the last level |
| the device or the server has no connection | everything |

**What an answer says** counts until the device is next heard of, from the
moment the ask was sent: where a word of the device came between the ask and its
answer, that word shows, and the answer's place, state and level are left. After
next, previous and stop the answer's place says nothing.

**The tracks.** A remote reads them from `/play/info` with its own `caps`,
`eac3` added and `native` left out, and never opens the master playlist, which
can start a transcode ([People](../portal/people.md), section A person's own
devices, A track's name). Then the 5.1 tracks are in the list as the TV has
them, each just before its stereo twin. A track without `rendition` is no row. A
5.1 track refused with `cannot_play` is asked once more as its twin, unless the
controls have closed, the connection went or the title changed. A track has a
twin only where both have a `group` and it is the same one. A refused track says
nothing: the mark stays with what plays.

### 14.7.5 A TV as the remote

A TV plays, and is a remote for the others too. It has no bar, which would cost
a row of posters: its frame gains one button, as figure 14.18 shows, and only
while something plays on another device. Up from the first row of a page
reaches it and OK opens the full controls: two presses. It is the same in both
TV apps.

![Figure 14.18: A TV while another device plays, at 960 × 540 dp](./img/devices-remote-tv.png)

Figure 14.18: A TV while another device plays, at 960 × 540 dp.

1. **What plays elsewhere**, before the bell: the devices icon, the title, and
   what it does and where. The search field gives it the room.

![Figure 14.19: The full controls on a TV, at 960 × 540 dp](./img/devices-controls-tv.png)

Figure 14.19: The full controls on a TV, at 960 × 540 dp.

1. **devices** opens the list at the right of the screen. A TV has no cast
   button, as it sends nothing by Google Cast.

As figure 14.19 shows, the focus is on play or pause when the controls open.
While they are open, the remote's keys work as in the player, for the other
device: play, pause, fast forward, rewind, next and previous; left and right
on the seek bar are 10 seconds; back closes the controls. The remote's volume
keys stay the TV's own. Until a TV moves a title (14.C26), this TV and a device
that plays nothing are rows to read, without the focus.

### 14.7.6 A TV that is controlled

When another device pauses, moves or changes what a TV plays, the TV shows its
controls for as long as after a press on its own remote, longer while it is
paused, so that whoever sits in front of it sees what happened. Figure 14.20
shows it.

![Figure 14.20: A TV that was paused from a phone, at 960 × 540 dp](./img/devices-controlled-tv.png)

Figure 14.20: A TV that was paused from a phone, at 960 × 540 dp.

1. **“from Alex's phone”**, the device that asked, in the place of the line a
   cast has (section 14.6), for as long as the controls show.
2. **play**, with the focus: the TV's own remote goes on from here.

The player of every app has the button **devices** as well, before playback
info, and on a phone at the top right, while another device of the person's is
there: it is how a title leaves the device it plays on. A phone, a tablet and a
browser that are controlled do the same as the TV. A browser may refuse to
start a title with sound before anybody has clicked on its page; it answers so,
and the remote says “Firefox on Linux needs a click first.”

- **A `start` with a track the player doesn't have** is not refused. Audio, in
  this order: the track of that name; its stereo twin, the one in the same
  `group`; a track of the same language; the device's own choice. Subtitles:
  that track, else the device's own choice. `subtitle` null is none; left out,
  it is the device's own choice, and `audio` alike.
- **Another title that plays** gives way at once: its place is saved first. Zap
  ends as when its page is left.
- **A `start` that can't be done** leaves the device as it was, with no dialog
  standing on it: whoever asked is told. While one is being done, every other
  ask but `stop` is `not_now`; `stop`, or a press of the person in front of the
  device, ends it. Once the take is sent (section 14.7.7), a press or a key no
  longer ends it; `stop` does. While a move to this device loads, nothing plays
  the title here.
- **On the phone**, a failed `start` puts back what was there: the page, or the
  player at its exact place, playing or paused. After a `stop`, or where the
  player's stream had been stopped, it stays closed. A move to this phone that
  the person ends says nothing.
- **A phone that casts** plays a `start` for the phone on the phone, and that
  title's next episodes too; the cast stays. A title the person starts there
  goes to the TV as before.
- **A phone that isn't in front** answers a `start` with `not_now`.
- **`handover`** is answered also by a device with a dialog over its player.
  Before its saved place is read it is `not_now`; before the source has loaded
  it answers the saved place. A `stop` sent to the old device during a move
  doesn't cancel the move.
- **`needs_click`** is answered before anything is opened, closed or paused, and
  only by a browser in which a click on the page then helps. Where it wouldn't,
  the browser leaves `start` out of `can`: on WebKit `start` is offered only
  where silence plays by itself as the page loads.
- **A `start` in several tabs of one browser** goes to the tab whose player
  opened the browser's play session last, while it has a title; without one to
  the tab that was in front last; without one to the tab that holds the
  connection.
- **The line “from …”** is for the person in front of the device. Below 480 dp
  or px of width it stands on a line of its own under the title, so that neither
  is cut to a few letters. A key of the
  TV's own remote, a tap or a click in the player takes it away, and the
  controls stay: from then on that person steers. A sender without a name reads
  “from another device”. After next or previous the name goes along to the
  player of that episode, for the same account, for 20 seconds at most; a player
  of any other title does not show it.
- **What the player can't do just now** it answers so: an ask for a track before
  it knows its tracks is `not_now`, afterwards one it doesn't have is
  `cannot_play`; a title that has ended is paused, and **play** there is
  `not_now`; after next, previous or stop it answers `not_now` until the next
  player is there. `seek` while the length isn't known is `not_now`, and so are
  next and previous while the app can't change its screen, as one that is put
  away can't.
- **A download** plays without a session: every ask is `not_now`. One that was
  moved to the phone has a session for as long as its player is open and the
  server can be reached, and obeys.

The Samsung TV differs from the other apps (not yet tried on a TV):

- **No `previous`**: its player has no way to the episode before.
- **No `volume`**, as on Android TV: that is its own remote's.
- **No `start` and no `handover`** yet (14.C27).
- **A TV without `AbortController`** can't end a connect request that has no
  answer yet, and sends no further one until that one ends or answers.

### 14.7.7 Moving a title

1. The remote asks the new device for the title, from the old device's session
   ([People](../portal/people.md), section A person's own devices, Moving).
2. The new device opens its own session, loads the title and holds it ready,
   paused, at the place, with the same audio and subtitles.
3. Then it takes over: the old device pauses, saves its place, says exactly
   where it was, and closes its player. It writes no position after that.
4. The new device goes on from there, playing or paused as the title was.

A track the new device doesn't have is no reason to stop a move: section 14.7.6
says which it takes.

Until step 3 the old device plays on. If the new one can't play the title, or
isn't ready within 20 seconds, nothing has changed on the old one, and the
remote says why: “Bedroom TV can't play this title.” or “Bedroom TV doesn't
answer.” While it lasts, the bar says “loading on Bedroom TV”.

A take with no answer is sent once more, and so is the one of a session opened
anew. After the server failed it twice, the old player may be closed already;
the title stands at its saved place.

A move is one stream for the limit of streams, one viewing in the watch history
and one place to resume from. A device that has the title downloaded plays its
download, and a download that plays is moved away like a stream. A title that is
cast is moved the same way: once the new device is ready, the phone that casts
stops the cast. A TV out of reach at that moment plays only what it has already
loaded: its next request is refused.

### 14.7.8 When nothing plays

**The bar stays** on the phone and on the web, with the title watched last, as
figure 14.21 shows (change 14.C28). On a TV nothing stands in the bar then.

![Figure 14.21: Nothing plays: the bar with the title watched last, on a phone held upright, at 360 × 780 dp](./img/devices-last-phone.png)

Figure 14.21: Nothing plays: the bar with the title watched last, on a phone
held upright, at 360 × 780 dp.

1. **The title watched last**, on whatever device, with what is left of it. A
   tap opens the title's page.
2. **devices**, to choose where it goes on, and **play**, which goes on here, or
   on the chosen device.

“Last” is the first card of continue watching ([chapter 4](./home.md)), and no
second record: an episode that is finished gives way to the next one, as in
next up. So it is on home twice, in the row and in the bar, and on every other
page once. The bar goes when that card goes: the title is finished and nothing
follows, it is marked watched or removed from continue watching, or the
account's history is deleted. An account that has watched nothing has no bar.

### 14.7.9 Google Cast beside it

Google's terms for Cast ask that its own button starts a cast, on the top level
of a page and not inside a menu, and its design rules that the devices it finds
stand in its dialog and never under another list
([terms](https://developers.google.com/cast/docs/terms),
[cast button](https://developers.google.com/cast/docs/design_checklist/cast-button)).
So:

- **Not in chino's list:** the TVs and speakers Google Cast finds. Google's
  button stands in the list's heading and beside **devices** in the full
  controls, and opens Google's chooser. The cast button on a title's page and
  in the player stays where section 14.3 has it.
- **In chino's list:** a cast that runs. It is a stream of the person's, with a
  play session of its own, so it is a row with its title and its state, and the
  bar and the full controls are about it like about any device.
- **What Google asks of an app that casts** and draws its controls itself, the
  bar on every page, the full controls, a volume control, the notification with
  a way to stop ([sender rules](https://developers.google.com/cast/docs/design_checklist/sender)),
  the parts of this section have. While a cast this phone holds is what they
  show, **stop** reads **stop casting**.
- **What a cast can be asked.** The phone and the cast it runs have one `can`,
  so the cast takes a `start` only while the phone's app is in front. Where the
  TV's media lacks the app's tag, this phone's controls have play, pause and
  stop only. Of a cast of another account, nothing the phone keeps of the title
  is used, so it has no previous, next or skip.
- **Control from a third device.** A TV on which the cast started chino obeys
  by itself. Where Google's receiver or the receiver page plays, the phone that
  casts passes on what the others ask, for as long as it is connected.
  - A cast's level is the one Google Cast has for the TV, not a level of a
    player. A level above 0 brings a muted TV's sound back. A TV whose level
    doesn't move says nothing.
  - An ask is answered once the TV has done it; `not_now` where the TV says no,
    or says nothing before the ask's end, 2.5 seconds at most.
  - next and previous are answered `loading` once the load is on its way, and
    `not_now` until the title's neighbours are known.
  - A title that was asked for never overtakes the person: another title cast,
    a stop, or another account on the phone ends it.
- **A TV on which chino is open** is in both lists when it also has Google
  Cast: in chino's, where a tap goes over the server, and in Google's. Both
  end with the title in chino's own player.

### 14.7.10 Outside the app

| Phone | While another device plays |
|---|---|
| Android, chino put away | the media notification and the lock screen show the title, the device, play or pause and stop, and the volume keys set that device's level, once the person has started, moved or controlled something from this phone (change 14.C29). They go when it stops, and 10 minutes after it was paused |
| Android, otherwise | nothing: a title somebody began at the TV puts nothing on a phone in a pocket |
| iPhone, chino put away | nothing. iOS gives its lock screen's controls to an app that plays sound itself, and ends the connection of one that doesn't. A Live Activity can show it for up to 8 hours, updated by push messages a server sends through Apple; that is for later |
| Casting | as section 14.4.3 |

### 14.7.11 When a device or the server doesn't answer

![Figure 14.22: A device that doesn't answer, on a phone held upright, at 360 × 780 dp](./img/devices-no-answer-phone.png)

Figure 14.22: A device that doesn't answer, on a phone held upright, at
360 × 780 dp.

1. **“Living Room TV doesn't answer.”**, the design system's error banner over
   the bar, 3 seconds after the press. It leaves by itself with anything heard of
   the device that is newer than the press, also where that came before the
   answer did, and when the device leaves.
2. **The bar** keeps saying what the device last reported. The press is not
   kept: nothing happens on the TV minutes later.

A press asks only what its button said as the press began, of the device it
said it of: where the bar turned to another device meanwhile, or the button
came to say the other thing, nothing is asked.

A device that can't do what is asked says so in the same place (section 14.10).
One that can't just now, as its player is covered, and a press the server takes
as one too many say nothing: the bar shows what is so.

A `start` that is refused or not answered always says something:

| The reason | The sentence |
|---|---|
| `needs_click` | “… needs a click first.” |
| `cannot_play`, `title_not_found` | “… can't play this title.” |
| `too_many_streams` | “This account already plays on as many devices as it may.” |
| anything else | “… doesn't answer.” |

A device that vanishes while it plays, as when the TV is switched off at the
wall, reads “no connection to Living Room TV”, its buttons off but **devices**
and its line where it stood, until its session ends, 90 seconds after its last report; then the title counts
as stopped there, at its last place, and can be played on elsewhere at once.
Figure 14.22 is the case before that. While the server can't be reached, the
bar goes after 10 seconds, full controls that are open stay with the banner of
[chapter 17](./errors.md), and both come back by themselves. A title that plays
on, plays on: no player waits for this connection.

### 14.7.12 How fast

- What begins on one device is on the others within 2 seconds, and a change,
  such as a pause, within 1 second.
- What is asked reaches the device within 1 second. It is dropped when it
  doesn't within 3 seconds of the server's receipt, and an app that reads it
  later carries it out no more.
- Each app holds one connection to the server while it is in front or plays.
  The routes, their messages and what the server keeps are in
  [People](../portal/people.md), section A person's own devices. A server that
  can't do it says so, and the apps then show nothing of this section.

## 14.8 Changes

Every difference between section 14.2 and the target is one change in the
table. A change names the apps it is built in, what they do today and the
target, with the figure or the section that sets it out; it is built as its row
says, and nothing else changes with it. Each change starts as proposed; once the
owner approves it, it is built, one change at a time. The title page's bar,
which holds the cast button, belongs to [chapter 6](./title-actions.md), the
cast button in the player to [chapter 11](./playback.md), and AirPlay on iOS to
chapter 11 as well.

| No. | Change | Apps | Today | Target | Status |
|---|---|---|---|---|---|
| 14.C1 | The cast button with a 48 dp touch area on a title's page | Phone app (Android) | a 40 dp square on the surface, the size of back and home beside it | Google's button at the right of the title page's bar, without a surface of its own, with a 48 dp touch area (figure 14.1); in the player, chapter 11's change of its buttons | approved |
| 14.C2 | The audio tracks named as the player names them on the TV | Phone app (Android) | Google's chooser of the TV's tracks names the subtitles as the phone's player does, and the audio tracks by the names the stream gives them | the audio tracks too as the player names them, “English (5.1)” (figure 14.5, part 4) | approved |
| 14.C3 | When the TV can't play: the design system's error banner | Phone app (Android) | a warning banner drawn like the design system's: the warning's glyph and its edge, **details** with its caret, and a 28 dp square with a cross to put it away, whose touch area is no larger | the design system's error banner, as every action that failed has it ([chapter 17](./errors.md)): the line, **details** and dismiss, the dismiss drawn 28 dp as the banner draws it, with a 48 dp touch area around it (figures 14.7 and 14.8) | approved |
| 14.C4 | Subtitles on the TV as the apps draw them | Phone app (Android) | the phone casts to Google's default receiver, which draws only WebVTT, and sends it the text subtitles alone: a title whose subtitles are only pictures, PGS or VobSub, shows none of them on the TV, and a styled subtitle, ASS, shows as its plain copy, without its styles | the receiver draws every subtitle the phone's player lists as the apps draw them ([chapter 12](./subtitles.md)): PGS and VobSub on the picture, ASS as it was made, as [ADR-0015](../../docs/adr/0015-the-package-is-the-master.md) decides (figure 14.5, part 4): on a TV with the app, the TV app (14.C6); on every other Google Cast device, the receiver page, where it is served being change 14.C10 | approved |
| 14.C5 | A cast pass, used once | Server | chino-api gives a signed-in app a stream pass for the person's media, good for 6 hours, which the phone hands to Google's receiver inside the stream's address; nothing lets another device play as the person | chino-api gives the sender a cast pass for one title, good once and for 60 seconds, and gives the TV app that brings it a session of the sender's for that title alone: its details and tracks, its streams, the resume point, writing the position back, the playback events; the sender's age-rating cap holds; the session ends when the TV says casting stopped, and after 6 hours at most (section 14.6) | built |
| 14.C6 | The Android TV app is started by a cast, and plays as the sender | Android TV | the app takes nothing from another device: no cast library, no media session; it plays for whoever signed in to it with a code | the app is a Google Cast receiver for the product's Cast application: the TV's system starts it when a sender asks; it reads the request of section 14.6.1 and refuses one of a version it doesn't know, or that lacks a value, with its reason; it brings the cast pass to the server the request names, an address its own setup would accept, for that cast alone, its own setup and whoever is signed in on it untouched, and sends that server the pass and the session and nothing else (section 14.6.2); it plays the title in its own player with the line “from Alex's phone”, the name the sender gives, cut after 32 characters, or “from another device” without one; obeys the sender's play, pause, seek, audio and subtitle choices and reports its state back; answers a refused pass with the server's reason; goes on to no next episode by itself; back asks “Stop playing from Alex's phone?”; when casting stops it forgets the session and shows what it showed before; nobody is signed in by a cast (section 14.6). Built first, with 14.C7: the request, behind a build value that is empty by default, which keeps today's casting ([ADR-0022](../../docs/adr/0022-casting-starts-the-tv-app.md), To prove first). Needs the owner: the product's Cast application, registered once with Google. Back to proposed on 14 December 2026: the TV app now asks the server the request names, whatever server it is set up for, and the line takes the name from the request, not from the network | proposed |
| 14.C7 | The phone asks for chino on the TV | Phone app (Android) | the phone casts to Google's default receiver | the phone asks the TV for the product's Cast application, saying it can talk to an Android TV app, and loads each title with the request of section 14.6.1: the title's id, a cast pass of its own, the address of the server the phone talks to and the phone's own name, and no stream pass in any address it hands over; a TV with the app starts it (14.C6); every other device loads the product's receiver page (14.C4, 14.C10); a refusal shows the banner of section 14.5 with the receiver's reason under **details**; while it is connected and its own player would go on to the next episode, it asks for a new pass and loads that episode; the chooser, the bar and the full controls stay as they are (section 14.6). Built first, with 14.C6: the request, behind a build value that is empty by default, which keeps today's casting ([ADR-0022](../../docs/adr/0022-casting-starts-the-tv-app.md), To prove first) | approved |
| 14.C8 | The cast button in the iOS app | Phone app (iOS) | the iOS app has no cast button; its player sends a title to a screen with AirPlay | Recommended: the cast button of section 14.3 in the iOS app too, beside AirPlay in the player, with the bar and the full controls of section 14.4, handing over a cast pass as the Android app does; the other choice is AirPlay alone, as today, and then a person with an iPhone can't start chino on a TV | approved |
| 14.C9 | The cast button on the web | Web, Server | the web doesn't cast | Recommended: in a browser that has Google Cast built in, on a server reached over https, the cast button in the player's bar and on a title's page, starting chino on the TV with a cast pass as the phone does, the player showing “playing on Living Room TV” with play, pause, seek and **stop casting**; in any other browser no button; the server lets the receiver page and the TV app fetch from the web's origin as it does for the phone; the other choice is no casting from the web | approved |
| 14.C10 | Where the receiver page is served | Receiver page, Server | there is no receiver page: the phone casts to Google's default receiver | Recommended: one static page, published with the project under the product's one Cast application, which takes the server's address from the request as the TV app does (section 14.6.3); every server answers the cast routes across origins for it, by 14.C9's rule; a cast to a device without the TV app runs code served from the project's page; a server the cast device can't reach, or the page can't reach from a page served over TLS, can't be played on such a device; whoever publishes the apps under a name of their own registers their own Cast application and page. The other choice: no receiver page; a cast starts only the TV app, and every other Google Cast device keeps Google's default receiver, with 14.C4 left to the TV app | proposed |
| 14.C11 | A person's devices, and what each plays | Server | the server knows the play sessions; no app hears of another device's, and a beat comes every 30 seconds with the title, the state and the position alone | chino-api: `POST /api/v1/me/devices/connect` with its events, the devices that are there, a session's beat with the new fields and at every change, told to the person's other devices within a second, over several instances without Kafka; `features.devices` ([People](../portal/people.md), section A person's own devices) | built |
| 14.C12 | Asking another device | Server | nothing carries a wish from one device to another; a person can only end a session | chino-api: `POST /api/v1/me/devices/{ref}/ask` and the answer's route, the closed list of asks, the same account alone, dropped after 3 seconds, kept nowhere (the same section) | built |
| 14.C13 | Moving a stream | Server | a second device opens a stream of its own, which counts beside the first | chino-api: `from` when a session opens, and `POST /api/v1/play/sessions/{id}/take` (the same section, Moving): one stream for the limit, the old place saved before the new device goes on | built |
| 14.C14 | The web's player reports and obeys | Web | with change P.C9 the player opens a session and sends a beat every 30 seconds | it holds the connection, sends a beat at every change, does what it is asked and answers, shows its controls with “from Alex's phone” (section 14.7.6); the switch Show on my other devices. The connection carries the catalog's events too and takes the place of the one the web has for them | built |
| 14.C15 | The phone's player reports and obeys | Phone app (Android and iOS) | as 14.C14 | as 14.C14, on both systems; a cast's session reports and passes on what is asked (section 14.7.9) | built |
| 14.C16 | Android TV's player reports and obeys | Android TV | as 14.C14 | as 14.C14 (figure 14.20) | built |
| 14.C17 | The Samsung TV's player reports and obeys | Samsung TV | as 14.C14 | as 14.C14 (figure 14.20), on the oldest TV the app supports as well | built |
| 14.C18 | The bar and the list on the web | Web | nothing shows what plays elsewhere | figures 14.11 and 14.14, sections 14.7.2 and 14.7.3: the bar with play and pause; the list, where a row that plays turns the bar to it | built |
| 14.C19 | The bar and the list on a phone | Phone app (Android and iOS) | Google's bar while this phone casts; nothing else | figures 14.9, 14.10, 14.12 and 14.13, the same parts; for this phone's cast too, in place of Google's bar | built |
| 14.C20 | The full controls on the web | Web | none | figure 14.17, section 14.7.4 | built |
| 14.C21 | The full controls on a phone | Phone app (Android and iOS) | Google's full controls while this phone casts | figures 14.15 and 14.16, section 14.7.4; for this phone's cast too, in place of Google's | built |
| 14.C22 | Android TV as the remote | Android TV | none | figures 14.18 and 14.19, section 14.7.5: the button before the bell, the full controls, the list | built |
| 14.C23 | The Samsung TV as the remote | Samsung TV | none | as 14.C22 | approved |
| 14.C24 | Moving and starting elsewhere, on the web | Web | none | sections 14.7.3 and 14.7.7: a row moves the title or is chosen, play on a title's page starts on the chosen device; the web takes a title over and hands it over; **devices** in the player | built |
| 14.C25 | Moving and starting elsewhere, on a phone | Phone app (Android and iOS) | a cast alone | as 14.C24 | built |
| 14.C26 | Moving and starting elsewhere, on Android TV | Android TV | none | as 14.C24 | approved |
| 14.C27 | Moving and starting elsewhere, on the Samsung TV | Samsung TV | none | as 14.C24 | approved |
| 14.C28 | The bar stays with the title watched last | Web, Phone app | no bar while nothing plays | figure 14.21, section 14.7.8 | approved |
| 14.C29 | The lock screen for another device | Phone app (Android) | Google's notification, for a cast alone | section 14.7.10: the media notification, the lock screen and the volume keys, once this phone has started, moved or controlled something; nothing on an iPhone | approved |

The server's part comes first: 14.C11 and 14.C12, then an app's own player
(14.C14 to 14.C17), which rests on that app's part of change P.C9. An app can
show and control from then on (14.C18 to 14.C23) whatever the others are at: a
device whose app is older is missing in the lists. Moving needs 14.C13 and both
apps that take part.

## 14.9 States

| State | What the phone shows |
|---|---|
| No TV on the network | No cast button |
| A TV on the network | The cast button, outlined (figures 14.1 and 14.2) |
| Connecting | The cast button, moving |
| Casting | The cast button, filled; the bar (figures 14.3 and 14.4); the full controls (figures 14.5 and 14.6); the notifications |
| The TV can't play the title | Figures 14.7 and 14.8; casting stops |
| An account change while casting | The question says “Casting on Living Room TV stops.”; after a switch, the toast |
| The server can't be reached while a TV is connected | A downloaded title plays on the phone, with the toast |
| The TV app refuses the cast pass | The banner of section 14.5; the TV shows what it showed before |
| The TV app or the receiver page refuses the request | The banner of section 14.5, the receiver's reason under **details**; the TV shows what it showed before |

The states of the person's own devices (section 14.7), the same in every app:

| State | What the app shows |
|---|---|
| Nothing plays, no other device is there | the bar with the title watched last (figure 14.21), none where nothing was watched yet; the list has this device alone |
| Another device plays | the bar (figures 14.9 to 14.11); on a TV the button (figure 14.18) |
| It is paused | “paused on Living Room TV”, and play in place of pause |
| It loads, or a title is on its way there | “loading on Living Room TV” |
| A device is chosen and nothing plays | “ready on Living Room TV” |
| Two devices play | the bar for the one that began last or was chosen; both in the list |
| Asked, no answer yet | the loader in the button that was pressed |
| No answer after 3 seconds | figure 14.22 |
| The device refuses | the banner with what it says: “Living Room TV can't play this title.” |
| A `start` is refused for the limit of streams | “This account already plays on as many devices as it may.” |
| The device vanished while it played | “no connection to Living Room TV”, for 90 seconds at most |
| The new device can't take a title over | the old one plays on; the banner says why |
| The device is left out | it is in no list; what it plays shows nowhere else |
| The account changes on this device | the lists and the bar are the new account's |
| The server can't be reached | the bar goes after 10 seconds and comes back by itself; what plays here plays on |
| The server is older, or can't do it | nothing of section 14.7; a cast shows the bar and the full controls all the same |
| This device is controlled | its controls, for as long as after a press on its own remote, with “from Alex's phone” (figure 14.20) |

## 14.10 Words

- The device's name comes from the network, as people named it, or else the
  model the device says it is. A device with neither is “the device”, and
  “The device” at the start of a sentence. Never “the TV” as a name, and never a
  product name the device didn't give itself.
- Our words are **playing on …** and **stop casting**; the device chooser's
  words are Google's.
- In the casting messages, the phone is “this phone” or “this tablet”, never
  “this device”: “the device” is the TV.
- On the TV, the sender is named by the name it sends itself, as plain text,
  cut after 32 characters with “…”; a sender without a name is “another
  device”.

| Where | Text |
|---|---|
| The bar | the title · playing on Living Room TV |
| The full controls | playing on Living Room TV · back 10 seconds · forward 10 seconds · stop casting |
| Outside the app | Keeping your place while Living Room TV plays · its channel: Casting |
| The questions before signing out, removing an account or changing the server | Casting on Living Room TV stops. |
| After switching accounts | Stopped casting on Living Room TV. |
| A download without the server | Playing on this phone: the server can't be reached. |
| On the TV, while it is cast to | from Alex's phone · from another device · Stop playing from Alex's phone? · Stop playing from another device? · stop · keep playing |
| When the TV can't play a title | Living Room TV can't play this title. · The device can't play this title. · details · the server no longer accepts this phone's sign-in (HTTP 401) · the server doesn't let this account play it (HTTP 403) · the TV's pass was used or is too old (HTTP 401) · the chino app on Living Room TV needs an update (cast request version 2) · the cast request was incomplete · Living Room TV can't use this server's address |
| The bar and the full controls, for a device of the person's | playing on Living Room TV · paused on Living Room TV · loading on Living Room TV · ready on Living Room TV · no connection to Living Room TV |
| The bar with the title watched last | 24 min left |
| The list | devices · this phone · this tablet · this browser · this TV · playing · paused · loading · no connection |
| The full controls' buttons, for a screen reader | close · devices · previous episode · back 10 seconds · play · pause · forward 10 seconds · next episode · skip intro · skip recap · seek · audio and subtitles · volume · mute · unmute · stop · on the web, the seek bar is “position” and the mute button “volume, 40%” |
| When a device doesn't do it | Living Room TV doesn't answer. · Living Room TV can't play this title. · Firefox on Linux needs a click first. · This account already plays on as many devices as it may. |
| On the device that is controlled | from Alex's phone · from another device |
| Settings | devices · Show on my other devices |

In section 14.7 this device is named by its kind, “this phone”, and every other
one by its own name.
