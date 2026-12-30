# 16 Settings and account

Section 16.2 describes settings and the account as they are deployed today. The
sections after it are the target, the screens as they are meant to be, and
section 16.7 lists every difference between the two as a numbered change. Only
a change the owner has approved is built, one change at a time; anything no
change names stays as it is deployed.

The chapter covers settings and the account: what can be set, who is signed in,
signing out, removing an account from a device, deleting it, and reporting a
bug. The frame around these screens is in [chapter 2](./frame.md); connecting
to a server and signing in are in [chapter 3](./start.md).

## 16.1 Purpose

Settings hold what a person sets once and then forgets: the languages titles
play in, how episodes follow one another, and on a phone how titles download.
The account page says who is signed in, and it is where the person signs out
or deletes the account.

Neither is one of the views. On a computer, settings opens from the gear at
the rail's foot and from the avatar's menu, and the account page from the
avatar's menu ([chapter 2](./frame.md)); on a phone both open from the
avatar's menu, as screens with a back arrow and their name in place of the
bar. On a TV, settings is the last item of the rail, and the account page is
the first row of settings.

A setting applies the moment it changes, as the design system's
[forms and settings](https://nalet.github.io/design-system/patterns/forms-and-settings/)
has it for switches: there is no save button. A setting a person makes is the
account's: it is kept on the server and is the same on every device that
account signs in on. Only what depends on the device itself, such as the
download quality, is kept on the device (section 16.4.9).

## 16.2 As deployed

This section says what the four apps' settings and account pages do as of
6 November 2026: the web as the public demo showed it that day, on the same
build as production, and the apps as their code had them that day. The phone
app, Android TV and the Samsung TV are described from their code until
screenshots of them are taken. The Samsung TV app isn't released yet.

### 16.2.1 The web

Figures 16.1 to 16.6 are screenshots of the web's settings, its account page
and the question before an account is deleted. Figure 16.1 shows settings on a
computer.

![Figure 16.1: The web's settings as deployed on 6 November 2026, on a computer, at 1280 × 800](./img/settings-asis-web-computer.webp)

Figure 16.1: The web's settings as deployed on 6 November 2026, on a computer,
at 1280 × 800.

1. **Bottom left: settings in the side navigation**, its gear blue: settings is
   one of the frame's views ([chapter 2](./frame.md)).
2. **binge watching**, the first group, with a line of its own under its name:
   “When you watch episodes back-to-back, the player can skip the parts that
   repeat. A countdown shows first, so you can cancel.”
3. **Auto-skip intros and Auto-play next episode**, two switches, on, each with
   its line: “Skips the intro on every episode after the first one you watch in
   a row.” and “Starts the next episode when the credits roll. Off, the up next
   card waits until you play it.”
4. **Countdown before auto-skip**: a slider from 1 to 15 seconds with the value
   beside it, “3s”, over “Seconds between the countdown appearing and the
   player skipping.”
5. **audio**, with its text under the group's name, then a card with
   **Preferred language**, the browser's own list: “Original”, then every
   language in alphabetical order. English is set until it is changed.

Figure 16.2 shows the end of the same page.

![Figure 16.2: The web's settings as deployed on 6 November 2026, further down, on a computer, at 1280 × 800](./img/settings-end-asis-web-computer.webp)

Figure 16.2: The web's settings as deployed on 6 November 2026, further down, on
a computer, at 1280 × 800.

1. **subtitles**, with its text, then **Preferred language**: a list of every
   language, because the demo's server names no subtitle languages; on a server
   that names a few, they are a row of buttons, with “off” first. English is
   set until it is changed.
2. **reset to defaults**, at the page's end, sets every setting back at once,
   without asking.

The demo's server takes no reports, so its settings have no feedback group. On a
server that takes them, feedback comes before reset to defaults, with “Reports
go to the people who run this server, with a screenshot of the page if you
attach one.”, a row named “Report a bug” with “Opens a short form. Crashes and
playback failures are also reported automatically, without a screenshot.”, and
**report a bug**. Settings has no version. While the server's subtitle languages
load, their card shows the loader with “Loading the subtitle languages…”; when
they couldn't load, “couldn't load the subtitle languages”, the reason and
**try again**. The settings are kept in the browser.

Figure 16.3 shows settings on a phone.

![Figure 16.3: The web's settings as deployed on 6 November 2026, on a phone held upright, at 360 × 780](./img/settings-asis-web-phone.webp)

Figure 16.3: The web's settings as deployed on 6 November 2026, on a phone held
upright, at 360 × 780.

1. **The tabs**, with settings the sixth, blue.
2. **Countdown before auto-skip**: its name and its line wrap in a narrow
   column beside the slider.

The rest is as in figure 16.1, the groups one under another. Figure 16.4 shows
the account page on a computer, which **account** in the avatar's menu opens.

![Figure 16.4: The web's account page as deployed on 6 November 2026, on a computer, at 1280 × 800](./img/account-asis-web-computer.webp)

Figure 16.4: The web's account page as deployed on 6 November 2026, on a
computer, at 1280 × 800.

1. **Top left: back and the heading**, “Account”, capitalised. The page has no
   frame: no top bar and no side navigation.
2. **Who is signed in**: the avatar, the name and the email address, as the
   sign-in gives them.
3. **Sign out and Delete Account**, capitalised, in the body face; Delete
   Account red, with a red outline. Sign out signs out at once, without asking,
   at the server's sign-in service too.
4. **Watch history**, capitalised: what the person has finished, newest first,
   here four movies, each with its year and its rating; an episode stands under
   its show's name, with its code and its own name. Each row has the day it was
   finished, “Oct 25”, and the watched mark, a dark check on green, which takes
   the title off the list. Since 16.C29 the history is not on the account page:
   it has a page of its own (section 16.5.1).

Figure 16.5 shows the account page on a phone.

![Figure 16.5: The web's account page as deployed on 6 November 2026, on a phone held upright, at 360 × 780](./img/account-asis-web-phone.webp)

Figure 16.5: The web's account page as deployed on 6 November 2026, on a phone
held upright, at 360 × 780.

1. **Sign out and Delete Account** take a row of their own under the name, each
   half the width, their words on two lines.
2. **The email address** is cut short, with an ellipsis.

Before anything is watched, the history is one line without a heading:
“Nothing watched yet. A movie or an episode shows here once you finish it, or
mark it as watched.” A history that couldn't load shows the same line. Figure
16.6 shows the question before an account is deleted.

![Figure 16.6: The web's delete account dialog as deployed on 6 November 2026, on a computer, at 1280 × 800](./img/delete-account-asis-web-computer.webp)

Figure 16.6: The web's delete account dialog as deployed on 6 November 2026, on
a computer, at 1280 × 800.

1. **The title**, “Delete Account”, capitalised, with ✕.
2. **What goes**, the target's list, with the account named by its email
   address “on this server”, without the server's name.
3. **Type DELETE to confirm**: a field, edged in red, for the word.
4. **Cancel**, and **Delete Account** filled red, dimmed until DELETE is typed.

After a deletion the web shows “account deleted”, with “Your account is
deleted, with everything this server kept of you, and you're signed out.” and
**sign in**. A server that refuses shows its reason under “Not Deleted”, one
that deletes no accounts “Deleting your account isn't available on this server
— ask its administrator.” under “Not Available”, and anything else its message
under “Try Again Later”; after the first two, Cancel becomes **Close**.

**report a bug** opens a dialog headed “report a bug”: “What happened?” over a
box, “What were you doing, what did you expect, what happened instead?”, the
player's details under **details** with “Sent with the report.”, then “Attach a
screenshot of the page”, off until it is ticked, which takes the screenshot,
with **retake**, and **cancel** and **send report**. A screenshot that couldn't
be taken says “Couldn't capture a screenshot on this page — the report will be
sent without one.” under the box. Sent, it says “Thanks for
the report.” and “It went to the people who run this server as #482.”, or “The
people who run this server already have this one. Your details were added to
#482.”; not sent, “Couldn't file the report.” and the reason, or “Bug reporting
is switched off on this server, so this report can't be filed.”

### 16.2.2 The phone app

**Settings** is the last tab, headed “Settings”, and its groups come in this
order, headed in mixed case:

- **Account**: “Your account”, with the email address under it, which opens the
  account page; “Switch account”, with “Switch users or add another account”;
  “Sign out”, with the account's name under it; and “Delete Account” in red,
  with “Delete your account and what this server keeps of it”.
- **Binge watching**: three switches without a line under them, on at first:
  “Auto-skip intros & recaps”, “Auto-skip credits” and “Auto-play next
  episode”. There is no countdown; the player counts 5 seconds. The player
  reads only Auto-play next episode, so it skips nothing by itself.
- **Downloads**, in the Android app where the server offers them: “Download
  quality”, the qualities with what an hour takes at each, the chosen one blue
  with a check mark, Medium (720p) at first, and “Download over Wi-Fi only”, on.
- **Server**: a row, “Change server”, with the server's address under it.
- **Support**, only where the server takes reports: a row “Report a bug”, with
  “Tell the people who run this server. The app's and the device's details go
  with your report.”
- **Audio** and **Subtitles**, last, each with the target's text. Audio offers
  “Original” and eight languages, English at first; subtitles “off”, then the
  server's subtitle languages, or every language where it names none, off at
  first. A field opens its menu under it, in the page, the chosen language blue
  with a small square before it.

There is no version and no reset. **The account page** opens from the avatar
and from Your account: the avatar, the name and the email address with **Sign
out** beside them; it has no switch account and no delete account. The watch
history is not on it: it has a page of its own (section 16.5.1).

**Sign out** asks first only where downloads would go or a cast would stop:
“sign out”, “Your 23 downloads, 12.4 GB, are deleted from this phone.”, “Casting
on Living Room TV stops.”, **cancel** and **sign out**; then the app opens
who's watching, or sign in where no account is left. **Remove account**, on
who's watching, always asks: “The 8 downloads of Anna, 2.6 GB, are deleted from
this phone.”, or without downloads “This removes Anna from this phone. You'll
need to sign in again to use the account.” **Change server** asks once the new
server has answered, and only where downloads, anyone's, would go or a cast
would stop, with “Your 31 downloads, 15 GB, are deleted from this phone.”; it
says nothing of the other accounts, and then signs every account out and opens
sign in.

**Delete account**, only in settings, is a dialog headed “delete account”: “This
deletes the account alex@example.com on media.example.com, and with it:”, the
target's list, the downloads' sentence where there are some, and “This can't be
undone.”, with **cancel** and **delete account**, and “Deleting your account…”
while it runs; nothing is typed. Its answers sit under “Not Deleted”, “Not
Available” and “Try Again Later”, with the web's sentences; a deleted account
goes to who's watching or sign in, with the toast “Account deleted”.

**Report a bug**, from Support or from the player's error, takes the screenshot
before the dialog opens. The dialog is headed “Report a bug”; its box has no
label, only “What went wrong? What did you expect to happen?”, and from the
player it starts with “Playback failed while watching this item.” and the
technical details. “Include screenshot”, with “Attached to the report”, is on
until it is switched off. **Cancel** and **Submit** close it; sent, it says
“Filed bug #482” or “Added to existing bug #482”, and “Thanks — the report
reached the people who run this server.” Not sent, it says “Too many reports
right now — try again in a few minutes.”, “Bug reporting isn't set up on this
server.” or “Couldn't send the report. Check your connection and try again.”

### 16.2.3 Android TV

**Settings** opens from the rail's settings, headed “settings”, and each group's
line sits under its controls:

- **binge watching**, with “Skip recurring parts back-to-back without leaving
  the player. A short countdown gives you a chance to cancel before each skip
  fires.”: “Auto-skip intros & recaps”, “Auto-skip credits” and “Auto-play next
  episode”, each with a line of its own and **on** and **off** buttons, on at
  first, and “Countdown before auto-skip”, − and + from 1 to 15, 5 s at first.
- **audio** and **subtitles**, each with the target's text and a row named
  “Language”. Its menu, “audio language” or “subtitle language”, opens over the
  page, the chosen language blue with a small square: for the audio “Original”,
  then every language, the one set and the TV's own first, English at first;
  for the subtitles “off”, then the server's subtitle languages, or every
  language, off at first.
- **account**, with “See your account and its watch history, sign in to another
  account or add one, or delete your account.”: **see your account**, **switch
  account** and **delete account**.
- **server**: “Connected to media.example.com.” and **change server**.
- **feedback**, only where the server takes reports, with the phone app's line
  and **report a problem**.

There is no version. **The account page**, headed “account” and inside the
frame, shows the avatar, the name and the email address. The watch history is
not on it: it has a page of its own, which a row of the account group opens
(section 16.5.4). It says “Loading your account…” while it loads. Nothing
signs out: an account leaves the TV by
its long press on who's watching ([chapter 3](./start.md)), by delete account,
or with a change of server, which asks nothing and signs every account out.

**Delete account** is a screen of its own, without the frame: the phone app's
words, headed “delete account”, the focus on **cancel**, then **delete
account**, and last “Press BACK to keep your account.”; its answers are the phone app's, and a
deleted account goes with the toast “Account deleted”. **report a problem** opens a list under
“What's going wrong? Pick the closest match.”, in sentence case: “Playback won't
start”, “Video stutters or freezes”, “Audio out of sync”, “Subtitles wrong or
missing”, “App is slow” and “Something else”. OK on one sends it at once, with
“Sending the report…”, and then says “Filed bug #482” and “Sent to the people
who run this server.”, with **Close**; not sent, the phone app's sentences.

### 16.2.4 Samsung TV

**Settings** opens from the rail's settings and from the avatar, headed
“Settings”, its groups in mixed case, each with a line of its own:

- **Binge watching**: Android TV's rows and lines, each switch one button that
  reads **ON** or **OFF**, and the countdown, “Seconds the countdown stays on
  screen before the player skips. Shorter feels snappier; longer gives more
  time to cancel.”, − and + from 1 to 15, 10 s at first.
- **Audio**, with “Default audio language. Picks the closest matching track on
  each item. Original keeps whatever the source marks as the default track.”:
  nine buttons, “Original”, “English”, “Deutsch”, “Français”, “Español”,
  “Italiano”, “日本語”, “Português” and “Nederlands”, Original at first.
- **Subtitles**, with “Your subtitle language. Subtitles in it come on by
  default when a title's audio is in another language. Off keeps them off by
  default. Forced subtitles, for the lines a title's audio has in another
  language, come on either way.”: “Off” and the same eight, Off at first.
- **Account**, with “Sign in as a different user on this TV, sign out of the
  current one, or delete your account.”: the name and the email address, and
  **Switch account**, **Sign out** and **Delete Account**.
- **Server**: “Connected to media.example.com.”, “Connecting to a different
  server signs out the accounts on this one.” and **Change server**, which signs
  every account out at once, before an address is typed, and asks nothing.
- **Feedback**, whether or not the server takes reports: “Something not
  working? File a bug straight to the dev backlog — no typing needed, device and
  app details ride along automatically.” and **Report a problem**, which opens
  Android TV's list; sent, it says “Filed bug #482” and “Thanks — the report
  landed on the dev backlog.”

There is no version, no account page and no watch history. **Sign out** asks
nothing and takes the account off the TV only: another account becomes the
active one and settings stays, or, with none left, sign in asks for a new code.
**Delete Account** is a screen of its own, without the frame, with Android TV's
words, headed “Delete Account”, the focus on **Cancel**; after a deletion the
next account's home opens, or sign in.

### 16.2.5 Feature by feature

The table compares the four apps feature by feature. “—” is a feature the app
doesn't have.

| Feature | Web | Phone app | Android TV | Samsung TV |
|---|---|---|---|---|
| Where settings opens | the gear at the foot of the side navigation; on a phone, the sixth tab | the last tab | the rail's settings | the rail's settings, and the avatar |
| Its heading | “settings” | “Settings” | “settings” | “Settings” |
| The groups, in order | binge watching, audio, subtitles, feedback, then reset to defaults | Account, Binge watching, Downloads, Server, Support, Audio, Subtitles | binge watching, audio, subtitles, account, server, feedback | Binge watching, Audio, Subtitles, Account, Server, Feedback |
| A group's own line | under binge watching, audio and subtitles | none | under each group's controls | under each group's heading |
| Auto-skip | “Auto-skip intros”, “Skips the intro on every episode after the first one you watch in a row.” | “Auto-skip intros & recaps”, without a line; the player doesn't read it | “Auto-skip intros & recaps”, “Skips the title sequence and any "Previously on…" recap at the top of an episode.” | as on Android TV |
| Auto-skip credits | — | a switch the player doesn't read | “Auto-skip credits”, on | “Auto-skip credits”, on |
| Auto-play next episode | with the target's line | a switch without a line | “Starts the next episode automatically when credits roll.” | as on Android TV |
| The controls | switches | switches | **on** and **off** buttons | one button, **ON** or **OFF** |
| The countdown | “Countdown before auto-skip”, a slider from 1 to 15, 3 s at first | none: the player counts 5 s | − and +, 1 to 15, 5 s at first | − and +, 1 to 15, 10 s at first |
| The audio language | “Preferred language”, the browser's list: Original, then every language in alphabetical order; English at first | Original and eight languages; English at first | “Language”: Original, then every language, the one set and the TV's own first; English at first | nine buttons, each language in its own words; Original at first |
| The subtitle language | “Preferred language”: off, then the server's languages as buttons, or every language as the browser's list; English at first | off, then the server's languages, or every language; off at first | “Language”: off, then the server's languages, or every language; off at first | Off and eight buttons; Off at first |
| The texts under them | the target's | the target's | the target's | its own |
| A language's menu | the browser's own list | under the field, in the page; the chosen one blue with a small square | over the page; the chosen one blue with a small square | buttons, no menu |
| Downloads | — | Android: the qualities with an hour's size, the chosen one blue with a check mark; Download over Wi-Fi only, on | — | — |
| The server | — | a row, “Change server”, with the address under it | “Connected to media.example.com.”, **change server** | the same, with “Connecting to a different server signs out the accounts on this one.” |
| Report a bug in settings | feedback, only where the server takes reports | “Support”, only where the server takes reports | feedback, only where the server takes reports; **report a problem** | Feedback, always; **Report a problem** |
| The version | none | none | none | none |
| Reset to defaults | **reset to defaults**, without asking | — | — | — |
| The account page | “Account”, without the frame, from the avatar's menu | “Account”, from the avatar and Your account | “account”, in the frame, from **see your account** | none |
| Sign out | on the account page and in the avatar's menu; asks nothing; at the sign-in service too | on the account page and in settings; asks where downloads go or a cast stops | none | in settings; asks nothing; the account off the TV only |
| After a sign-out | the sign-in service sends the browser back to the site | who's watching, or sign in | — | another account, settings staying, or sign in |
| Switch account | — | in settings, to who's watching | in settings, to who's watching | in settings: a list over the page |
| Delete account | on the account page, a dialog | in settings, a dialog | in settings, a screen of its own | in settings, a screen of its own |
| Its question | “Delete Account”, the account “on this server”, “Type DELETE to confirm”, a filled red button | “delete account”, the account on media.example.com, the downloads' sentence | “delete account”, the same, “Press BACK to keep your account.”, the focus on cancel | “Delete Account”, the same, the focus on Cancel |
| Its answers | under “Not Deleted”, “Not Available” and “Try Again Later” | the same | the same | the same |
| After a deletion | “account deleted”, with **sign in** | who's watching or sign in, with the toast “Account deleted” | the same | the next account's home, or sign in |
| The watch history | on a page of its own, by year and month, opened from the avatar's menu | the same | on a page of its own, by year and month, opened from a row of settings' account group | — |
| Nothing watched yet | “Nothing watched yet. A movie or an episode shows here once you finish it, or mark it as watched.”, without a heading | the same | “Nothing watched yet. Watched items appear here once you finish a movie or episode (or mark one watched on a detail page).” | — |
| The history couldn't load | it reads as nothing watched | it reads as nothing watched | “couldn't load your watch history” | — |
| Report a bug: the screenshot | off until ticked, then taken of the page under the dialog | taken before the dialog opens, attached unless switched off | none | none |
| Its words | “What happened?”, **cancel**, **send report** | no label, “What went wrong? What did you expect to happen?”, **Cancel**, **Submit** | six choices in sentence case; OK sends | as on Android TV |
| A report sent | “Thanks for the report.”, “It went to the people who run this server as #482.” | “Filed bug #482”, “Thanks — the report reached the people who run this server.” | “Filed bug #482”, “Sent to the people who run this server.” | “Filed bug #482”, “Thanks — the report landed on the dev backlog.” |
| A report not sent | “Couldn't file the report.” and the reason | “Couldn't send the report. Check your connection and try again.”, and two others | the phone app's sentences | the phone app's sentences |
| Remove account's question | — | always; without downloads “This removes Anna from this phone. You'll need to sign in again to use the account.” | always: “You'll need to sign in again to use this account on this TV.” | — |
| Change server | — | asks once the new server has answered, where downloads go or a cast stops; then every account signed out | asks nothing; a new server signs every account out | signs every account out at once, before an address is typed; asks nothing |
| A crash | an error nobody caught files a report at once, of the kind error; the page goes on | Android: written as the app ends, sent at the next start once signed in, at most 5 kept; iOS: none | written as the app ends, sent at the next start once signed in, at most 5 kept | kept in the app's storage, at most 10, sent at once where it can and else at the next start |
| The app's own language | English alone; no setting | the same | the same | the same |

### 16.2.6 What chino-api answers

- **Reports.** chino-api takes at most 5 reports from one account in 10
  minutes and answers the next with 429 and “too many reports”; only the phone
  app has a sentence for it. A server with nowhere to send reports answers
  503, “feedback not configured”.
- **Deleting the account.** `DELETE /api/v1/me` answers a refusal or a
  failure with a code in `error` and a sentence for the person in `message`:
  `bearer_in_url`, 400, for a bearer in the address instead of its header;
  `account_deletion_unavailable`, 501, on a server that deletes no accounts
  from the apps; `data_not_deleted`, 500, where the database fails before the
  account is touched, so nothing was deleted;
  `refused`, 409, with portal-api's own sentence, such as for the last admin;
  and `account_not_deleted`, 502, where portal-api didn't say that the account
  is deleted, so no data was. An account that is gone is answered 200, also
  where its data couldn't be deleted yet: the answer then has `data`,
  `pending`, and the data follows without the person (section 16.5.6).

## 16.3 Settings

The web, the phone app, Android TV and the Samsung TV app have one settings
page, and the two TV apps the same one. The groups come in this order, with
these names:

| Group | Holds | Where |
|---|---|---|
| account | who is signed in · watch history | the TV apps |
| language | Audio · Subtitles | every app |
| binge watching | Auto-skip intros · Auto-play next episode · Countdown before skip or next episode | every app |
| watchlist | Separate movies and shows | every app (section 16.4.7) |
| home rows | continue watching · next up · recently added movies · recently added shows · top rated | every app (section 16.4.8) |
| downloads | Download quality · Download over Wi-Fi only | the phone app (section 16.4.3) |
| devices | Show on my other devices | every app, where the server tells devices of each other; built on the web, the phone and Android TV (changes 14.C14, 14.C19 and 14.C16 of [chapter 14](./casting.md), section 14.7.1), in no release yet; not yet on the Samsung TV (14.C17) |
| server | Connected to · change server | the phone and TV apps |
| feedback | report a bug | every app, where the server takes reports |
| addons | each addon and what it adds | every app, where an addon adds something ([chapter 19](./addons.md), section 19.10) |
| about | Version · Privacy policy | every app |

A setting that is on or off is a switch, and one that takes one of several
values is a select. A switch stands after its setting's name: the name at the
left and the switch at the right end of the same line. No line explains a
setting or a group: a setting is its name and its value or state.

Only what the platform needs differs:

| Platform | Difference |
|---|---|
| Computer | cards in two columns |
| Phone | one column; the groups downloads and server; back in the bar |
| TV | sections without cards, larger rows, the focus ring, lists opened with OK; the account first; no downloads |

The web has no server group, as it belongs to the server it comes from.

### 16.3.1 On a computer

Figure 16.7 shows the whole of settings on a computer, with the gear at the
rail's foot current: the heading, then the groups in two columns, language in
the left one and the others in the right one, each the design system's
card with the group's name as its title, as its [forms and
settings](https://nalet.github.io/design-system/patterns/forms-and-settings/)
draws a card of settings that apply at once.

![Figure 16.7: Settings on a computer, the whole page, 1280 wide](./img/settings-computer.png)

Figure 16.7: Settings on a computer, the whole page, 1280 wide.

1. **Audio**, the design system's select, in a field with its label: the
   language titles play in, “Original” or a language (section 16.4.1). Its list
   is the browser's own.
2. **Subtitles**, a select too: the language subtitles come on in, “off” or one
   of the server's subtitle languages (section 16.4.1).
3. **A switch**, the design system's, at the right end of the line its
   setting's name starts: it applies at once, with nothing to save.
4. **Countdown before skip or next episode**, a select of the seconds, from
   1 s to 15 s.
5. **report a bug**, a button, only where the server takes reports (section
   16.4.5).
6. **Version**, the app's version (section 16.4.6).
7. **Privacy policy**, a row that opens it (section 16.4.6).

### 16.3.2 On a phone held upright

Figure 16.8 shows settings on a phone, where they open as a screen of their
own. The groups of figure 16.7 come one under the other; the numbers mark what
differs.

![Figure 16.8: Settings on a phone held upright, at 360 × 780 dp](./img/settings-phone.png)

Figure 16.8: Settings on a phone held upright, at 360 × 780 dp.

1. **The back arrow** goes back to the screen settings were opened from. The
   tabs stay, as [chapter 2](./frame.md) describes.
2. **A language field**, the design system's select, 42 dp high on a phone.
   Its list is the phone's own: it opens over the page, with the chosen
   language marked as the phone marks a choice.
3. **The switches**, as on a computer, each at the right end of its name's
   line. A tap on the switch or on the name flips it; the area that takes the
   tap is 48 dp high, more than the switch draws.

Figure 16.9 shows the end of the page, which on a phone holds two groups more.

![Figure 16.9: Settings on a phone held upright, further down](./img/settings-end-phone.png)

Figure 16.9: Settings on a phone held upright, further down.

1. **Download quality**, the design system's select: the quality titles
   download in. The phone's own list shows each quality with what an hour takes
   at it, “Medium (720p) · about 932 MB an hour”, as
   [chapter 13](./downloads.md) specifies; the field shows the picked quality's
   name. The group, **downloads**, shows only where the phone keeps downloads
   and the server offers them.
2. **Download over Wi-Fi only**, a switch, on until it is switched off
   ([chapter 13](./downloads.md)).
3. **server**: **Connected to** with the server's address, and **change
   server**, a button (section 16.4.4).

The groups **feedback**, **addons** and **about** follow, as on a computer. The
web on a phone has the layout of figure 16.8, without downloads and server.

### 16.3.3 On a phone held sideways

Figure 16.10 shows settings on a phone held sideways. The page has room for two
columns, so the groups go in two, as on a computer; the numbers mark what
differs from figure 16.8.

![Figure 16.10: Settings on a phone held sideways, at 780 × 360 dp](./img/settings-sideways-phone.png)

Figure 16.10: Settings on a phone held sideways, at 780 × 360 dp.

1. **language**, alone in the left column, with Audio and Subtitles.
2. **binge watching** heads the right column, and watchlist, home rows,
   downloads, server, feedback, addons and about follow under it, as the
   computer has its groups; the page scrolls.

The tabs are the rail at the left and the bar is slimmer, as on every screen of
a phone held sideways ([chapter 2](./frame.md)). A language field's list is the
phone's own, as upright.

### 16.3.4 On a TV

Figure 16.11 shows settings on a TV, opened from the rail. Right moves the focus
onto the page, and up and down go from setting to setting. On a TV the groups
are sections of the page under the design system's headings, without cards, so
that more of them fits inside the safe area.

![Figure 16.11: Settings on a TV, at 960 × 540 dp](./img/settings-tv.png)

Figure 16.11: Settings on a TV, at 960 × 540 dp.

1. **account**, the first group: who is signed in, the name and the email
   address, in a row that takes the focus, and under it the row **watch
   history**. OK on the first opens the account page (section 16.5.4), OK on
   the second the history's page (section 16.5.1). A TV has no avatar's menu,
   so these rows are its way to both.
2. **A select**, the design system's, shows what is set. Its rows are larger
   than a phone's, and focused it has the design system's TV focus of a row.
   OK opens the TV's own list over the page, in the look of the player's menus,
   headed by the setting's name in lowercase, with the value that is set
   focused; picking one closes it, and so does Back. This was set out while
   the design system had no list for a TV; since 0.5.0 its select opens one
   itself on a TV, over the dimmed page. The countdown opens the same way.
3. **binge watching** and the groups after it follow below. The page scrolls as
   the focus goes down, and OK flips a switch, which is the computer's and the
   phone's, drawn larger. A switch that is busy shows its choice and takes no
   press.

A TV has no downloads: after binge watching come watchlist, home rows, server,
feedback, addons and about.

## 16.4 What settings holds

### 16.4.1 Language

Two settings, one for the audio and one for the subtitles, each the design
system's select.

**Audio** offers “Original”, then every language by name, as no server names
the languages of its audio. A title plays with audio in the language picked,
where it has it, and with “Original” in the language it was made in
([chapter 11](./playback.md), section 11.14).

**Subtitles** offers “off”, then the server's subtitle languages, read from its
configuration; a server that names none offers every language by name. The
subtitles picked come on when a title's audio is in another language; otherwise
only the foreign-language parts get subtitles, where a title has them
([chapter 12](./subtitles.md), section 12.10). A choice in the player, of audio
or of subtitles, applies only to what's playing.

**App language** is not on the page while an app speaks one language. Once it
has more than one (change 16.C23), it is the first field of the group, a select
too. It offers “Same as the phone”, then each language the app has, by its own
name and in alphabetical order: “Deutsch”, “English”. The first option names
the device: “Same as the tablet”, “Same as the TV”, and on the web “Same as the
browser”. With it the app speaks the first of the device's languages it has,
and English where it has none of them. A choice applies at once, on every
screen. It is kept with the account, on the server, as the other settings a
person makes are (section 16.4.9). An app asks for it when it starts and when
it comes back to the front, and until the server has answered it speaks the
language it spoke last for that account. On a TV, each account's language holds
while that account is watching. A server that keeps no language for an account
leaves the choice on the device. Titles keep the language the library has them
in.

Where every language is offered, the person's own come first: the one set, and
the language of the device or the browser. All the others follow in
alphabetical order. Each language has the name the player's menus give it,
“German”, “Chinese (Simplified)”, and a language set before that the list no
longer has stays in it, so the setting always shows what is set.

While the server's subtitle languages load, the Subtitles field keeps its label
and shows the design system's small loader in its box, as its [loading and
progress](https://nalet.github.io/design-system/patterns/loading-and-progress/)
has it for a field. When they couldn't load, the design system's empty state for
an error takes the box's place, with the reason and **try again** (figure
16.21).

chino-api keeps each account's settings in one place: the app's language
(change 16.C24), Separate movies and shows (change 16.C25), the rows of home
(change 16.C28) and, with change 16.C33, the fields of section 16.4.9. A field is
answered from the change that brings it on: until 16.C24 is built the answer
holds `watchlist_by_kind` alone.

| Request | Answer |
|---|---|
| `GET /api/v1/me/settings` | 200 `{"language": "de"}`; `{"language": null}` while the person has chosen nothing |
| `PATCH /api/v1/me/settings` with `{"language": "de"}` | 200 with the settings as kept; `{"language": null}` clears the choice |
| the same with a value that is no language tag, or one longer than 35 characters | 400 `{"error": "language_invalid"}` |
| `PATCH /api/v1/me/settings` with `{"watchlist_by_kind": true}` | 200 with the settings as kept; `null` puts it back to `false`, which it is while nothing is set |
| the same with a value that is neither `true`, `false` nor `null` | 400 `{"error": "watchlist_by_kind_invalid"}` |
| `PATCH /api/v1/me/settings` with a field the store does not keep | 400 `{"error": "setting_unknown", "values": {"name": "…"}}` |

A language tag is a BCP 47 tag: `de`, `de-CH`, `zh-Hans`. chino-api keeps any
tag of that form, also one no app has yet: each app speaks the nearest
language it has. The setting is kept by the account's subject and goes with
the account's data when the account is deleted.

A request that is refused changes nothing, the fields beside the refused one
neither. No app shows these codes to a person, since an app sends only what
its own controls send; one that arrives all the same is a save that failed
(section 16.8).

### 16.4.2 Binge watching

| Setting | What the player does with it | At first |
|---|---|---|
| Auto-skip intros | skips the intro and the recap on every episode after the first one watched in a row | on |
| Auto-play next episode | starts the next episode when the up next card has counted down; off, the card waits until it is played | on |
| Countdown before skip or next episode | counts down these seconds before it skips the intro or the recap, or starts the next episode | 3 seconds, from 1 to 15 |

Auto-skip intros and Auto-play next episode are the design system's switches,
and the countdown is its select, “1 s” to “15 s”. What the player skips, its
countdown and its up next card are specified in [chapter 11](./playback.md). An
episode that starts with its intro and was opened from the one before starts
past it at once, without a countdown, while Auto-skip intros is on. No app has
a setting for the credits: up next takes their place, and Auto-play next
episode says whether the next episode starts by itself.

### 16.4.3 Downloads

On a phone, settings hold the download quality and **Download over Wi-Fi
only**, as [chapter 13](./downloads.md) specifies; figure 16.9 shows them. The
group shows only where the phone keeps downloads and the server offers them.

### 16.4.4 Server

The phone and TV apps say which server they are connected to: **Connected to**
with the server's address, as a name and its value. **change server**, a button
under it, opens the screen of
[chapter 3](./start.md) headed **change server**, with the address of the server
connected now in its field, and **cancel**. Once the new server has answered,
the app asks first where something would be lost (section 16.5.5), then signs
every account on the device out and opens sign in on the new server. The web
has no server group: it belongs to the server it comes from.

### 16.4.5 Report a bug

The group **feedback** shows only when the server takes reports, which its
configuration says. Without it, the group isn't there at all, so the app never
offers a report that goes nowhere. It holds one button and no text: who receives
a report, and what goes with it, is said in the dialog.

**report a bug** opens the design system's dialog of figure 16.12.

![Figure 16.12: Report a bug, on a computer](./img/settings-report-computer.png)

Figure 16.12: Report a bug, on a computer.

1. **What happened?**, the design system's field around its text area, holds
   the person's own words, and the report needs them: sent without any, the
   field's error says “Describe what happened to send the report.” It opens
   empty, with “What were you doing, what did you expect, what happened
   instead?” as its hint, where it stays in view while the person types.
2. **Attach a screenshot of the page**, a checkbox, is off until it is ticked,
   and only the
   tick takes the screenshot: of the screen under the dialog, without the
   dialog. A small preview then shows under the box, with **retake**. On a
   phone it says “Attach a screenshot of the screen”.
3. **Who receives the report**, and what goes with it.
4. **send report**, the dialog's primary button, after **cancel**, the quiet
   one, is busy while the report goes. Then the dialog closes, and the design
   system's toast says it went (figure 16.23).

When the report couldn't be sent, the design system's error banner in the
dialog, over the buttons, says why, by cause, and the words stay: “Couldn't send
the report. Can't reach the server.” A server that has stopped taking reports
since says “Bug reporting is switched off on this server, so this report can't
be sent.”

**Where a report goes** is the server's (16.C26): chino-api files each report
into the issue tracker its Secret `zaentrum-feedback` names, and the apps
never see which. The Secret names one of two kinds:

- `kind` `openproject`, or no `kind`: a work package in an OpenProject project,
  as before 16.C26, with `url`, `token`, `project-id` and `bug-type-id`.
- `kind` `gitlab`: an issue in a GitLab project, with `url`, the GitLab's
  address; `project`, the project's path or id; and `token`, a project access
  token of that project alone, with the narrowest rights GitLab gives for
  creating issues and uploading files: the role Reporter and the scope `api`.
  The issue's title and text are the work package's
  ([self-hosting](../../docs/self-hosting.md#bug-reports-from-the-apps-optional)),
  with what came from the app made inert: the person's words quoted, every
  line of them, and nothing of the app's able to run one of GitLab's quick
  actions, mention anyone or show a picture from elsewhere. The issue is filed
  first; a screenshot is then uploaded to the project and shown in the
  issue's first comment, and where the upload fails the issue stays without
  it and chino-api's log says so. A refused token or project is logged as an
  error. The answer to the app carries an empty address; the labels
  `report`, the face (`web`, `mobile` or `tv`) and the way it came
  (`manual`, `error`, `crash` or `player`) go with it. The project is meant
  to be private, as a report names an account and a device.

Either way the limits on reports, their rate and the window in which a
second report of the same failure is joined to the first, are the same, and
a tracker that doesn't answer leaves the report to be sent again as today.
A Secret with an unknown `kind`, or of the kind `gitlab` without a key it
needs, takes no reports, and chino-api's log says why, once, naming the keys
and never their values; one of the kind `openproject`, or of none, is read as
before 16.C26. A report that recurs is joined to the issue of the tracker it
was first filed in only while that tracker is still the one named; after a
change of tracker it opens a new issue.

The same dialog opens from the player when a title won't play
([chapter 17](./errors.md)). What the player knows of the failure is then under
**details** in the dialog: it goes with the report, but never into the box the
person types in.

On a TV, typing with a remote is slow, so the dialog asks for no words. Under
its heading, “What's going wrong? Pick the closest match.”, it lists **playback
won't start**, **video stutters or freezes**, **audio out of sync**,
**subtitles wrong or missing**, **the app is slow** and **something else**; OK
on one sends the report, with that as its title, and the toast of figure 16.23
says it went. Who receives it stands above the list, so it is read before OK
sends anything: **Goes to:** the people who run this server.

**Crashes.** An app that ends on an error nobody caught files one report by itself, where
the server takes reports. The phone app and Android TV are ending when it happens, so
they write the report into their own storage first and send it the next time they start,
once someone is signed in; a report that couldn't be sent stays for the start after that.
They keep at most 5 such reports, the oldest going first. The Samsung TV app keeps its
report the same way, at most 10, and tries to send it at once as well. The report is of
the kind `crash`. It holds the error and where in the code it happened, the details of the
app and the device that every report carries, and a fingerprint of the error, and it has
no screenshot. The server adds a report with a fingerprint it has seen in the last 14 days
to the earlier one, and names as its reporter the account that is signed in when the
report is sent. The web has no crash of this kind: an error nobody caught files its report
at once, and the page goes on.

The iOS app does this as the Android app does:

- It catches two kinds of error on their way out: a Kotlin error that reaches the edge of
  the shared code, and an Objective-C exception from the system's own frameworks. After the
  report is written, the app ends as it does today.
- The reports are files in the app's own folder, one a crash, named by the time.
- The fingerprint is made from the error's kind, its message without its numbers, and the
  three places in the code nearest to it, each by its function's name alone: without the
  memory address and the counter iOS writes before each, and without the error's own
  constructors, so that the same crash has the same fingerprint at every start.
- The details are the device's model, the system's name and version, the app's version and
  build and the app's name, `chino-mobile-ios`. The device's name isn't among them: it can
  hold a person's name.
- A crash without such an error isn't caught: the system ending the app for memory or for
  not answering, and a fault in native code.

### 16.4.6 About

**about** is the page's last group, in every app, with two rows.

**Version** is the app's version, so the person can tell the people who run the
server which one they have when something goes wrong.

**Privacy policy** opens the apps' [privacy policy](../../docs/privacy.md): the
web in a new tab, the phone app in the phone's browser. A TV has no browser, so
the TV apps show the whole text and the address it is published at on a screen
of their own, which Back closes.

### 16.4.7 Watchlist

| Setting | At first |
|---|---|
| Separate movies and shows | off |

The group **watchlist** comes after binge watching. Separate movies and shows
is the design system's switch; on, every list shows its movies in one row and
its shows in another, as section 8.8.1 of [chapter 8](./watchlist.md)
specifies. The group shows
only where the server keeps the setting and can fill a list by kind; elsewhere
it is left out. While the account's choice is being read, the switch is busy
and shows the choice last known on the device, off where there is none. Where
that read failed, the switch shows that choice and works, and the lists follow
it until the choice is read again. A device forgets that choice when the
account leaves it: at a sign-out, where the account is removed from a TV or
deleted, and at a change of server.

### 16.4.8 Home

| Setting | At first |
|---|---|
| continue watching · next up · recently added movies · recently added shows · top rated | on |

The group **home rows** comes after watchlist. Each row has one switch, the
design system's, named as the row is written in section 4.6.2. The group shows
only where `/api/config` says `features.home_rows`; elsewhere it is
left out, and home shows every row.

A switch changes on the device at once, and home follows without a reload. The
app sends only the rows that changed, in `add` and `remove` (change 16.C28), one
request at a time and in the order of the changes, so a quick second change
waits for the first and neither undoes the other. The server's answer is the
saved choice; the switches and home show it. Another device's change reaches a
device when settings or home opens and when the app comes back to the front,
not sooner. A phone that hid next up and a TV that hid top rated, each from a
copy that lacked the other's change, leave both rows hidden, as each sent only
its own row. While the choice is read the switches are busy and show the choice
last known on the device, on for every row where there is none. A device
forgets that choice when the account leaves it, as for watchlist (section
16.4.7). The states are those of section 16.8.

### 16.4.9 Settings kept with the account

Every setting a person makes is kept with the account, by chino-api, and is
the same on every device the account signs in on. Only what depends on the
device itself is kept on the device. No app has a switch that keeps a setting
on one device alone, and no settings page gains a text for any of this.

| Kept with the account | Field | Values | At first, in every app |
|---|---|---|---|
| App language | `language` | a language tag | the device's (section 16.4.1) |
| Audio | `audio_language` | `original`, or a language tag | `original` |
| Subtitles | `subtitle_language` | `off`, or a language tag | the device's or the browser's language where the server offers it, else `off` |
| Auto-skip intros | `auto_skip_intro` | `true`, `false` | `true` |
| Auto-play next episode | `auto_play_next` | `true`, `false` | `true` |
| Countdown | `countdown_seconds` | a whole number from 1 to 15 | `3` |
| Separate movies and shows | `watchlist_by_kind` | `true`, `false` | `false` |
| The rows of home | `home_rows_hidden` | ids of rows (section 16.4.8) | none, every row shows |

The credits are never skipped by themselves (change 16.C4), so no app has the
setting Auto-skip credits and there is no field for it: no account holds a value
for it. A value an app has kept on a device under that setting stays kept and is
ignored; nothing is deleted.

| Kept on the device, or not kept | Why |
|---|---|
| Download quality, Download over Wi-Fi only | the device's storage and network |
| Show on my other devices, on at first (web, phone and Android TV, in no release yet; [chapter 14](./casting.md)) | it says whether this device is one of them |
| Picture fill ([chapter 11](./playback.md)) | the shape of the device's screen |
| The look of subtitles ([chapter 12](./subtitles.md)) | the device's own caption settings |
| The server, the accounts signed in and the one that is open | the device's sign-ins |
| Volume, mute, speed, quality, and a track picked in the player | they are for what is playing, and no app keeps them |
| A page's filters, order and view | they are for that visit |

#### The requests

A server that keeps the five fields of change 16.C33 says
`features.playback_settings` in `/api/config`. `GET /api/v1/me/settings`
answers each of the five, `null` while the person has chosen nothing, so that
a choice can be told from a first value. `PATCH` sets the fields its body
names and no others, `null` clears one, and it answers the settings as kept.

| A `PATCH` with | Answer |
|---|---|
| `audio_language` that is neither `original`, `null` nor a language tag of at most 35 characters, or is `off` or `orig` | 400 `{"error": "audio_language_invalid"}` |
| `subtitle_language` that is neither `off`, `null` nor a language tag of at most 35 characters, or is `original` or `orig` | 400 `{"error": "subtitle_language_invalid"}` |
| `auto_skip_intro` that is neither `true`, `false` nor `null` | 400 `{"error": "auto_skip_intro_invalid"}` |
| `auto_play_next` that is neither `true`, `false` nor `null` | 400 `{"error": "auto_play_next_invalid"}` |
| `countdown_seconds` that is neither a whole number from 1 to 15 nor `null` | 400 `{"error": "countdown_seconds_invalid"}` |

`original` and `off` are words of these two fields, written so, although each
also has the form of a language tag. A language is sent in one form for audio
and subtitles alike: its shortest tag, `en` and not `eng`, `de` and not `ger`,
with a script or a region only where it says which one is meant, `zh-Hans`.
An app reads any spelling of a language as that language, and shows a language
it doesn't offer as the one set (section 16.4.1).

| App | Kept on the device until now | Sent |
|---|---|---|
| Web, phone app | `eng`, `deu`, another code or tag; `orig`; `off` | `en`, `de`, the shortest tag; `original`; `off` |
| Android TV | `en`, `de`, another code or tag; `orig`; `off` | the shortest tag; `original`; `off` |
| Samsung TV | `en`, `de`; nothing for Original and for Off | the same tag; nothing |

A value that names no language is not sent.

#### Reading and saving

An app reads the settings when it starts, when it comes back to the front,
when an account signs in or another is chosen, and when settings open. Until
the server has answered, it uses what it last knew for that account, and the
first values where it knew nothing. It doesn't wait for the answer to start a
title. The audio and the subtitles of what is playing don't change when an
answer comes, the server's list of subtitle languages among them; the next
title goes by it. While that list is unknown, empty or couldn't be read, no
language counts as offered, and subtitles are `off` at first.

A change applies on the device at once, and the app sends that field alone.
Of two devices that change one field, the one whose change reaches the server
last wins; changes to different fields both stay.

#### Without a connection

A device keeps the last known values of each account. A change of one of the
five fields made while the server can't be reached applies on the device and
is kept there, for that account, until the server answers again. The app then
sends it before it takes up what the server answers. A later change of the
same field replaces the one waiting. Sent late, it wins over a change made
meanwhile on another device. A change the server refuses is dropped: the
setting goes back and says so (section 16.8). App language, Separate movies
and shows and the rows of home are saved as sections 16.4.1, 16.4.7 and
16.4.8 say.

#### Several accounts

Each account has its own settings, and another account chosen brings its own.
While no account is chosen, on who's watching and on sign in, no account's
settings apply. A device forgets an account's values, a change still waiting
among them, when the account leaves it: at a sign-out, where it is removed or
deleted, and at a change of server. A deleted account's settings are deleted
on the server with the rest of its data (section 16.5.6).

#### A choice made before

A choice made on a device before this change is not lost, and it never
replaces one the account already has. After the first read of an account's
settings from a server that keeps them, the app sends the device's earlier
choice for each of the five fields the server answers `null`, and only for
those. It does this once for each account on the device. Each is sent right
after such a read: where the request fails, the app reads again before the
next try, so that a choice the account got meanwhile stays.

- **Which accounts.** Those signed in on the device when the app first finds
  that the server keeps the settings, as the device's settings were everyone's
  there; where none is, the first one that signs in. An account added later
  takes nothing from the device. A sign-out before that uses nothing up. The
  deletion of an account ends that account's part in it alone.
- **What is a choice.** A value that is only the default is not one. Android's
  apps keep a setting once the person sets it, so a value they keep is a
  choice. The web, the iOS app and the Samsung TV app write every setting when
  one changes, so a value there is a choice only where it differs from that
  app's first value before this change: on the web `eng` for both languages
  and 3 seconds; on iOS `eng`, `off` and 5 seconds; on a Samsung TV no
  language and 10 seconds; and the switches on in all three.

#### An older server

A server that doesn't say `features.playback_settings` keeps none of the five
fields. The app sends none of them, and each setting works on the device as
before, one for everyone who watches there, with no error and no other text.
What is set meanwhile is a choice made before, for when the server is updated.

A server can also stop keeping them while an app runs, when it is set back to
an earlier version. The app sees it by an answer without the five fields, or by
`setting_unknown`. It then drops nothing, neither a change that waits nor the
values last known, says nothing, and asks for `features.playback_settings`
again. Only an answer named for the field, such as `countdown_seconds_invalid`,
is a refusal.

## 16.5 The account

The account page says who is signed in and holds what ends a sign-in. On a
computer and a phone, **account** in the
avatar's menu opens it; on a TV, the first row of settings. Settings itself holds
no account actions: switch account, sign out and delete account are on this page.
The Samsung TV app has this page as Android TV has it.

### 16.5.1 On a computer

Figure 16.13 shows the account page on a computer.

![Figure 16.13: The account, on a computer, at 1280 × 800](./img/settings-account-computer.png)

Figure 16.13: The account, on a computer, at 1280 × 800.

1. **Who is signed in**: the avatar ([chapter 3](./start.md)), the name and the
   email address, as the server's sign-in gives them.
2. **sign out**, a button, signs out of this server (section 16.5.5). On the web
   it also ends the sign-in on the server's sign-in page, where the web then
   goes.
3. **delete account** is the design system's amber-outline danger button, as
   it deletes what can't be brought back (section 16.5.6).
4. **The watch history**, drawn here, is not on the account page any more: it
   has a page of its own, opened from an entry of the avatar's menu, in the
   same way as an addon's page (section 19.5.5), on a phone from the same menu. It lists what the
   person has finished, newest first, with a heading for each year and its
   total and inside it a heading for each month and its count, both can be
   collapsed, and a choice above them, all, movies or shows, which the counts
   follow. Each entry has the day it was watched in a boxed square, then the
   poster, then the title with its year; an episode shows its show, its code and
   its name. An entry opens the title page ([chapter 6](./title-actions.md)).
   The list isn't cut: a month's entries load when it is expanded, in pages.
   Each entry also offers **change day** and **delete** (16.C31), as two icon
   buttons at its end on the web, as a menu at its end on a phone, and as two
   buttons the remote reaches with Right from the entry on a TV. **change day**
   asks the question of 16.C30, **When did you watch it?**, **Today** or a day
   up to today, and moves that viewing, whether playback or a mark by hand
   recorded it; a later day is refused. **delete** asks first, **Delete this
   viewing?** with “It is taken off your watch history.”, and the danger
   button **delete** or **cancel**; on a TV **cancel** has the focus. The
   title's mark follows its newest viewing: moving or deleting the newest one
   gives the mark the date of the one that is then newest, and deleting the
   last one takes the mark off, so the title leaves the history. While it is
   saved the entry's actions are busy; when it is done the months and the open
   months' entries are read again, so the entry moves or goes and the counts
   follow, and one the server no longer has is treated as gone. If it fails,
   the entry stays as it was and says “Couldn't change the day.” or “Couldn't
   delete the viewing.” Taking a mark off with the watched control keeps the
   viewings.
   A choice between **by date**, this list, chosen when the page opens, and
   **most watched**, of this account only (16.C32; Samsung TV has no history
   page), stands on the page. **most watched** lists each title once, by its
   number of viewings in the period **this year**, **last year** or **all
   time**, the most first and ties by title, with its poster, its title with its
   year, “3 times” and “last 5 nov 2026”; a show's number is its episodes'
   viewings divided by its number of episodes, the specials left out of both,
   to one decimal. An entry opens the title page.
5. **The watched mark**, drawn here, goes with the history: the page of its own
   has none.

### 16.5.2 On a phone held upright

Figure 16.14 shows the account page on a phone. It has the parts of figure
16.13; the numbers mark what differs.

![Figure 16.14: The account, on a phone held upright, at 360 × 780 dp](./img/settings-account-phone.png)

Figure 16.14: The account, on a phone held upright, at 360 × 780 dp.

1. **switch account**, a button across the width like the two under it, opens
   who's watching ([chapter 3](./start.md)), where the phone's other accounts
   are and another one is added.
2. **sign out**, as on a computer, except that on a phone it asks first when
   downloads would go (section 16.5.5).
3. **delete account**, across the width.

### 16.5.3 On a phone held sideways

Figure 16.15 shows the account page on a phone held sideways. It has the parts
of figure 16.14; the numbers mark what differs.

![Figure 16.15: The account, on a phone held sideways, at 780 × 360 dp](./img/settings-account-sideways-phone.png)

Figure 16.15: The account, on a phone held sideways, at 780 × 360 dp.

1. **Who is signed in and the account's buttons**, switch account, sign out and
   delete account, one under the other in a column of their own at the left.
2. **watch history** takes the rest of the width beside them, and scrolls while
   the account's column stays.

### 16.5.4 On a TV

Figure 16.16 shows the account page on a TV, opened from settings.

![Figure 16.16: The account, on a TV, at 960 × 540 dp](./img/settings-account-tv.png)

Figure 16.16: The account, on a TV, at 960 × 540 dp.

1. **sign out**, a button, has the focus when the page opens.
2. **delete account**, the danger button, right of it.

The watch history is not on this page. The row **watch history** of settings'
account group, under who is signed in, opens it on a page of its own, as
section 16.5.1 says; OK on an entry opens the title page.

On a TV, the avatar in the top bar opens who's watching
([chapter 2](./frame.md)), so the page has no switch account.

### 16.5.5 Sign out, remove account and change server

Three actions take accounts off a device. **sign out** takes the account
signed in now; **remove account**, on who's watching, any account on a phone or
a TV ([chapter 3](./start.md)); **change server** every account. On a phone or
a TV, signing out removes the account from the device just as remove account
does, and signing in again brings it back.

What signing in again doesn't bring back is lost: downloads, a cast that is
running, and the sign-in of another person's account. So each action asks
first when it would lose one of them, in the design system's dialog. Its title
is the action, its sentence says what is lost, and its confirming button
repeats the title as the amber-outline danger button, with **cancel**, the
quiet button, before it, as the design system's
[modal](https://nalet.github.io/design-system/components/modal/) has it. On a
TV the dialog has no ✕ in its header: Back closes it, as it closes every layer
on a TV.

| Action | Asks first when | Its sentence |
|---|---|---|
| sign out | it deletes downloads, or stops a cast | “Your 23 downloads, 12.4 GB, are deleted from this phone.” |
| remove account | always, as the account may be someone else's | “The 8 downloads of Anna, 2.6 GB, are deleted from this phone.”; without downloads, “This removes Anna from this phone. Signing in again brings the account back.” |
| change server | it deletes downloads, stops a cast, or signs out another account than the one signed in now | “All 3 accounts on this phone are signed out, and their 31 downloads, 15 GB, are deleted.”; on a TV, “All 3 accounts on this TV are signed out.” |

The downloads are counted as [chapter 13](./downloads.md) counts them, one
download in the singular: “Your download, 281 MB, is deleted from this phone.”
While a cast is running, the sentence adds “Casting on Living Room TV stops.”
([chapter 14](./casting.md)). On a tablet, the sentences say “tablet”.

Figure 16.17 shows the question before a sign-out on a phone.

![Figure 16.17: Sign out, on a phone](./img/settings-sign-out-phone.png)

Figure 16.17: Sign out, on a phone.

1. **What is lost**: the account's downloads on this phone.
2. **sign out**, the danger button, repeats the title. While it runs it is busy
   and the dialog stays: a cast stops first, with its position written for the
   account.

After a sign-out, the app opens who's watching when other accounts remain on
the device, and sign in when none does ([chapter 3](./start.md)). The web goes
to the server's sign-in page.

Figure 16.18 shows the question before an account is removed on a TV.

![Figure 16.18: Remove account, on a TV](./img/settings-remove-account-tv.png)

Figure 16.18: Remove account, on a TV.

1. **The focus starts on cancel**, so a stray OK keeps the account.
2. **remove account** takes the account off who's watching at once.

Figure 16.19 shows the question before a change of server on a phone.

![Figure 16.19: Change server, on a phone](./img/settings-change-server-phone.png)

Figure 16.19: Change server, on a phone.

1. **It is asked once the new server has answered**, so a mistyped address
   changes nothing. What goes is every account on this phone and their
   downloads.
2. **change server** signs them out, deletes the downloads, and opens sign in on
   the new server.

### 16.5.6 Delete account

**delete account** deletes the account on the server: the person's watch
progress, lists, likes, watch history and settings there, and the sign-in itself. It
can't be undone, so it always asks first, in the dialog of figure 16.20.

The server deletes the account first and its data once the account is gone. A
deletion that is refused, or that gets no answer, leaves the account and its
data as they were, with what a device sent meanwhile. Where the account is
gone and its data couldn't be deleted, or the server stopped in between, the
server deletes the data later by itself, and the person has nothing left to
do. Until then it keeps the id of the account whose deletion was asked for,
and nothing else about the deletion. It deletes data later only where the
sign-in service says that the account is gone, never because it got no answer.
Where the account is still there ten minutes after its deletion was asked for,
the deletion is forgotten: the account and its data stay, and the person can
ask again.

Once the data is deleted, the server keeps nothing more for the account.
What a device that is still signed in sends after it,
a watch position or a title saved to a list, is refused, and that device signs
the account out. To refuse it, the server keeps the deleted account's id for
an hour, longer than a sign-in's token lives, and nothing else of the account.

![Figure 16.20: Delete account, on a computer](./img/settings-delete-account-computer.png)

Figure 16.20: Delete account, on a computer.

1. **The account and the server, by name**, so nobody deletes the wrong one.
2. **What goes**, one line each.
3. **delete account**, the danger button, repeats the title, and is busy while
   the server deletes.

On a phone with downloads, the dialog adds “Your 23 downloads, 12.4 GB, are
deleted from this phone.” before “This can't be undone.” On a TV it is a dialog
too, and the focus starts on cancel. The server's answer decides what follows:

| The server | The dialog |
|---|---|
| Deleted the account | It closes, and the account is signed out. The web says so on a screen of its own, “account deleted”, with **sign in**; the phone and TV apps open who's watching or sign in, with the toast “Account deleted”. |
| Refused, with a code that says why | The code's sentence ([chapter 17](./errors.md)) in the design system's error banner in the dialog. **delete account** goes, and **cancel** becomes **close**. |
| Doesn't delete accounts from the apps | Figure 16.22, with **close**. |
| Didn't answer, or failed | “Couldn't delete the account, so nothing was deleted.” and the reason in the error banner, with **delete account** to try again. |

### 16.5.7 Account lock

The account page has a group **account lock**, the design system's card with that title, under who is
signed in, in every app. A code is the account's, not the device's: set here, it is asked on every phone
and TV that holds several accounts ([chapter 3](./start.md), section 3.5.5).

| The account has | The group shows |
|---|---|
| no code | “No code. On a device with several accounts, anyone can switch to this account.” and **set a code**, a button |
| a code | “A code is asked before this account opens on a device with several accounts.”, and **change code** and **remove code**, buttons |

Each button opens the design system's dialog, its title the action:

| Dialog | Fields | Buttons |
|---|---|---|
| **set a code** | New code · New code again | **cancel** · **set code** |
| **change code** | Current code · New code · New code again | **cancel** · **change code** |
| **remove code** | Current code | **cancel** · **remove code** |

- A code has 4 to 8 digits. The fields take digits only and show each as a dot; New code has the hint
  “4 to 8 digits.” A code of another length is the field's error, “A code has 4 to 8 digits.”, and two
  that differ “The two codes differ.”
- The server keeps the code and checks the current one ([people](../portal/people.md#account-lock)). A
  wrong current code is that field's error, “That isn't the code. 4 tries left.”, and after 5 wrong codes
  the dialog says “Too many wrong codes. Try again in 15 minutes.”, as section 3.5.5 has it.
- When it is done the dialog closes, and the design system's toast says “Code set”, “Code changed” or
  “Code removed”. When it couldn't be done, the error banner in the dialog says so and why, as
  [chapter 17](./errors.md) has it for an action: “Couldn't set the code. Can't reach the server.”
- **forgot code?**, a quiet button in change code and remove code, on the web and in the phone app. It
  says “Sign in again to set a new code.”, with **sign in**. The app signs the person in again, with
  their password, and then opens set a code, which the server takes without the current code for 5
  minutes after a sign-in. A sign-in that comes back as another account is not kept: the app stays in the
  account it was in and says so. A new code sent after the 5 minutes says “Sign in again to set a new
  code.” again, with **sign in**.
- On a TV the dialogs have the pad of section 3.5.5 and no forgot code?; they say “Forgot it? Set a new
  one in chino in a browser, or ask an admin of this server.”
- Where the server keeps no codes, the group isn't shown: a chino-api older than the lock answers its
  routes 404, and one without its database 503.

### 16.5.8 Sign-in and security

A password, a second step at sign-in and the list of one's sign-ins are kept by the server's sign-in
service, which chino doesn't draw ([chapter 3](./start.md)). On the web and in the phone app the account
page has **sign-in and security**, a button, with a line under it: “Change your password, add a second
step to your sign-in, and see where you're signed in. This opens the server's sign-in service.” It opens
the address the server names in its configuration: on the web in a new tab, in the phone app in the
phone's browser. The page there has the sign-in service's look and words, not chino's.

The button is not shown on a server that names no address; in the phone app while the phone holds two
accounts or more, because the browser's sign-in may be another person's; and on a TV, which has no
browser.

## 16.6 Turning the phone

Settings and the account turn with the phone and keep the person's place: the
page scrolled to the same group, a language list that was open still open, a
question still asked. Upright, the groups are one column and the account's
buttons stand under its name; sideways, the groups go in two columns and the
account's buttons stand beside its history (figures 16.10 and 16.15).

## 16.7 Changes

Every difference between section 16.2 and the target is one change in the
table. A change names the apps it is built in, what they do today and the
target, with the figure or the section that sets it out; it is built as its row
says, and nothing else changes with it. Each change starts as proposed; once the
owner approves it, it is built, one change at a time. A target that starts with
“Recommended” was an open decision, or takes away something an app has today.
Where settings and the account open from belongs to [chapter 2](./frame.md)
(2.C1 to 2.C5), and what the player does with the binge watching settings to
[chapter 11](./playback.md).

| No. | Change | Apps | Today | Target | Status |
|---|---|---|---|---|---|
| 16.C1 | The groups, their order and their headings | Web, Phone app, Android TV, Samsung TV | Web: language, binge watching, watchlist, home, feedback, addons, about. Phone app: Account, Binge watching, Watchlist, Home, Downloads, Server, Support, Audio, Subtitles, addons, in mixed case. Android TV: binge watching, watchlist, home, audio, subtitles, account, server, feedback, addons. Samsung TV: Binge watching, Audio, Subtitles, Watchlist, Home, Account, Privacy, Server, Feedback, addons, in mixed case, its focus a blue ring that doesn't grow | the table of section 16.3 and figures 16.7 to 16.11: account (TV), language, binge watching, watchlist, home rows, downloads (phone), server (phone and TV), feedback, addons, about, in this order and in lowercase; each group the design system's card with its name as the title, on a TV a section without a card under the design system's heading, with larger rows and the design system's TV focus; on a computer and on a phone held sideways, two columns, language alone in the left one. The phone app's Account group goes with 16.C12 | built |
| 16.C2 | The language settings: their names, texts and menus | Web, Phone app, Android TV, Samsung TV | Web: the groups audio and subtitles, their texts above the cards, each field named “Preferred language”, the browser's own list; a server's few subtitle languages a row of buttons. Phone app: a field opens its menu under it, in the page, the chosen language blue with a small square before it. Android TV: rows named “Language”, their menus headed “audio language” and “subtitle language”. Samsung TV: buttons, each language in its own words, “Deutsch”, “日本語”, and texts of its own, “Default audio language. …” | figures 16.7, 16.8 and 16.11: one group, language, with Audio and Subtitles, each the design system's select in a field with its label and nothing under it (section 16.4.1), App language before them only once an app has a second language (16.C23); on the web and the phone its list is the browser's or the phone's own; on a TV the TV's own list over the page, in the look of the player's menus, the chosen language blue with the small square, set out while the design system had no list for a TV (since 0.5.0 its select opens one itself on a TV) | built |
| 16.C3 | The languages offered, and their order | Web, Phone app, Samsung TV | Web: Original or off, then every language in alphabetical order. Phone app: Original and eight languages for the audio. Samsung TV: Original or Off and the same eight, for both | section 16.4.1: Original, then the person's own languages, the one set and the device's or the browser's, then every other in alphabetical order, each named as the player's menus name it; for the subtitles off, then the server's subtitle languages, or every language where it names none | built |
| 16.C4 | Binge watching: three settings with their lines | Web, Phone app, Android TV, Samsung TV | Web, since 14 December 2026: Countdown the design system's select, “1 s” to “15 s”, 3 s at first, its line as the hint; the lines of Auto-skip intros and Countdown without the recap (16.C27); Auto-skip intros and Auto-play next episode still switches of the web's own, not yet the design system's. Phone app: “Auto-skip intros & recaps”, “Auto-skip credits” and “Auto-play next episode”, without lines, and no countdown. Android TV: the same three as on and off buttons with lines of their own, and “Countdown before auto-skip”, 5 s at first. Samsung TV: the same as one ON or OFF button each, the countdown 10 s at first | the table in section 16.4.2: Auto-skip intros and Auto-play next episode as the design system's switches, **Countdown before skip or next episode** as its select, 1 s to 15 s, 3 s at first, nothing under any of them; no Auto-skip credits in any app, a value kept under it staying kept and ignored (section 16.4.9). The player's side is chapter 11's (11.C20, 11.C22, 11.C27) | built |
| 16.C5 | Downloads: the picked quality | Phone app | the chosen quality's row blue, with a check mark | the design system's select (figure 16.9): its list the phone's own, each quality with what an hour takes at it, in the words of [chapter 13](./downloads.md); the field shows the picked quality's name, with nothing under it | approved |
| 16.C6 | The server group | Phone app, Android TV, Samsung TV | Phone app: a row, “Change server”, with the server's address under it. Android TV: “Connected to media.example.com.” and **change server**. Samsung TV: “Connected to media.example.com.”, then “Connecting to a different server signs out the accounts on this one.” and **Change server** | **Connected to** with the server's address, as a name and its value, and **change server**, a button (figure 16.9, section 16.4.4). The Samsung TV's sentence about signing out goes together with 16.C14, not before it: until then a press signs every account out at once | built |
| 16.C7 | The feedback group | Web, Phone app, Android TV, Samsung TV | Web: “Reports go to the people who run this server, with a screenshot of the page if you attach one.”, a row “Report a bug” with “Opens a short form. Crashes and playback failures are also reported automatically, without a screenshot.” Phone app: “Support”, a row “Report a bug” with “Tell the people who run this server. The app's and the device's details go with your report.” Android TV: that line, and **report a problem**. Samsung TV: always there, “Something not working? File a bug straight to the dev backlog — …”, **Report a problem** | feedback, only where the server takes reports, holding **report a bug**, a button, and no text (figure 16.7, section 16.4.5) | built |
| 16.C8 | about, with the version and the privacy policy | Web, Phone app, Android TV, Samsung TV | the web shows its Version under about, the other apps no version. Samsung TV alone has a row **Privacy policy**, in a group of its own, Privacy | **about**, the last group, with **Version** and the app's version, then **Privacy policy**, which opens the policy (figure 16.7, section 16.4.6); the Samsung TV's row moves here and its group Privacy goes | built |
| 16.C9 | Web: no reset to defaults | Web | **reset to defaults** at the page's end sets every setting back at once, without asking | Recommended: left out, as no other app has it: a setting is set back by hand, and a stray press loses nothing | built |
| 16.C10 | Report a bug: the dialog | Web, Phone app | Web: the instruction “What were you doing, what did you expect, what happened instead?” the box's placeholder; sent, the dialog says “Thanks for the report.” and “It went to the people who run this server as #482.”; not sent, “Couldn't file the report.” and the reason, or “Bug reporting is switched off on this server, so this report can't be filed.” Phone app: the screenshot taken before the dialog opens and attached until “Include screenshot” is switched off; the box without a label, “What went wrong? What did you expect to happen?”, from the player with its error in it; **Cancel** and **Submit**; sent, “Filed bug #482” or “Added to existing bug #482” and “Thanks — the report reached the people who run this server.” | figures 16.12 and 16.23: the design system's dialog: What happened?, a text area in a field, empty, with “What were you doing, what did you expect, what happened instead?” as its hint, as the design system puts an instruction in the hint and not in the placeholder; Attach a screenshot of the page, a checkbox off until ticked, the screenshot taken then; the player's details under **details** and never in the box; **cancel** and **send report**; sent, the dialog closes and the design system's toast says “Report sent as #482”, or “Already reported as #482, your details added”, as it confirms with a toast and not with a dialog that only says it went; not sent, “Couldn't send the report.” and the reason in an error banner in the dialog (section 16.4.5) | approved |
| 16.C11 | Report a bug on a TV | Android TV, Samsung TV | headed “report a problem” (Samsung TV “Report a problem”), the choices in sentence case, “Playback won't start”, “App is slow”; sent, “Filed bug #482”, then “Sent to the people who run this server.” (Android TV) or “Thanks — the report landed on the dev backlog.” (Samsung TV), and **Close** | **report a bug**, with “What's going wrong? Pick the closest match.” and the choices of section 16.4.5 in lowercase, **playback won't start** to **something else**; above them **Goes to:** the people who run this server; sent, the toast of figure 16.23 | approved |
| 16.C12 | The account page on a computer and a phone | Web, Phone app | Web: “Account”, “Sign out” and “Delete Account” capitalised in the body face, Delete Account in a red outline, “Watch history”, dates such as “Oct 25”. Phone app: **Sign out** beside the name; switch account and delete account only in settings' Account group, with “Your account” and “Sign out” | figures 16.13 and 16.14: **account**, the design system's heading; **sign out**, and on a phone **switch account**, its buttons, across the width on a phone; **delete account** its danger button, amber-outlined; **watch history** its card with that title, dates such as “5 nov”; settings without an account group: the phone app's rows Your account, Switch account, Sign out and Delete Account leave settings for the account page | built |
| 16.C13 | The account on a TV | Android TV, Samsung TV | Android TV has the target. Samsung TV has settings' account group with the rows of who is signed in and **watch history**, and the account page with **sign out** and **delete account**. Missing on the Samsung TV: switching from the avatar, which opens settings, so the account page has **switch account** too; after a sign-out another account opens and settings shows, not who's watching | figures 16.11 and 16.16: the group account first in settings, with the row of who is signed in, which opens the account page, and the row **watch history**, which opens the history's page (16.C29); the account page with **sign out**, a button, focused, and **delete account**, the danger button; switching from the avatar ([chapter 3](./start.md)); after a sign-out, who's watching or sign in (section 16.5.5). The Samsung TV app gets both pages as Android TV has them | approved |
| 16.C14 | The questions before an account leaves a device | Phone app, Android TV, Samsung TV | Phone app: remove account without downloads, “This removes Anna from this phone. You'll need to sign in again to use the account.”; change server asked only where downloads go or a cast stops, with “Your 31 downloads, 15 GB, are deleted from this phone.”, and nothing of the other accounts. Android TV: remove account, “You'll need to sign in again to use this account on this TV.”; change server asks nothing. Samsung TV: change server signs every account out at once, before an address is typed, and asks nothing | the table in section 16.5.5, each question the design system's dialog, its confirming button the danger button and **cancel** the quiet one before it: “This removes Anna from this phone. Signing in again brings the account back.”, on a TV without the ✕ and with the focus on cancel (figure 16.18); change server from the screen of [chapter 3](./start.md), asked once the new server has answered, where downloads, a cast or another account's sign-in would go (figure 16.19). One change with 13.C5 | approved |
| 16.C15 | Delete account: one dialog, by name, with nothing to type | Web, Phone app, Android TV, Samsung TV | Web: headed “Delete Account”, the account by its email address “on this server”, “Type DELETE to confirm”, the button filled red. Phone app: only in settings. Android TV, Samsung TV: a screen of its own without the frame, ending in “Press BACK to keep your account.”, the Samsung TV's headed “Delete Account”. The apps: a deleted account goes without a word | figure 16.20: the design system's dialog **delete account**, the account and the server by name, what goes, its amber-outline danger button, nothing to type; on a TV a dialog without the ✕, with the focus on cancel; after a deletion the toast “Account deleted” in the apps (section 16.5.6) | approved |
| 16.C16 | Delete account's answers | Web, Phone app, Android TV, Samsung TV | each answer under a heading of its own: “Not Deleted” with the server's reason or “This server won't delete your account.”; “Not Available” with “Deleting your account isn't available on this server — ask its administrator.”; “Try Again Later” with the server's message, “Your account couldn't be deleted right now (HTTP 500).”, “The server couldn't be reached.” or “Another account is signed in now. Open Delete Account again.” | the table in section 16.5.6: the code's sentence (17.C17) in the design system's error banner in the dialog; “This server doesn't delete accounts from the apps. Ask the people who run it.” (figure 16.22); “Couldn't delete the account, so nothing was deleted.” and the reason by cause ([chapter 17](./errors.md)) | approved |
| 16.C17 | delete account only where the server deletes accounts | Web, Phone app, Android TV, Samsung TV, the server | delete account is offered on every server; a server says it deletes none only when it is asked to delete one | Recommended: the server says in its configuration whether it deletes accounts, as it says whether it takes reports, and the apps offer delete account only where it does | approved |
| 16.C18 | The settings' first values | Web, Phone app, Android TV, Samsung TV, the server | On a server that keeps the settings with the account (16.C34) every app has the target: audio Original, subtitles in the device's or the browser's language where offered, else off, and Original goes by the title's original language (change 12.C10 of [chapter 12](./subtitles.md)). Missing: on a server without them, where the device's own setting holds, until the person picks: Web: audio English, subtitles English. Phone app, Android TV: audio English, subtitles off. Samsung TV: audio Original, subtitles off | Recommended: audio **Original**, and subtitles in the device's or the browser's language where the server offers it, else **off**, in every app; so a title made in another language comes with subtitles, and one in the person's language without (section 16.4.1, [chapter 12](./subtitles.md)). Original goes by the title's original language, which the server keeps and marks on its audio tracks (change 12.C10 of chapter 12) | approved |
| 16.C19 | Loading and couldn't load | Web, Phone app, Android TV | Web: the subtitle languages load under the loader with “Loading the subtitle languages…”; the watch history loads under the loader, and one that couldn't load reads as nothing watched; nothing watched is a line without a heading. Phone app: the history under a spinner, and one that couldn't load reads as nothing watched. Android TV: “Loading your account…”, and “Nothing watched yet. Watched items appear here once you finish a movie or episode (or mark one watched on a detail page).” | the table in section 16.8: grey blocks in the shape of the history while it loads, the design system's small loader in the Subtitles field while its languages load; the design system's empty states: **nothing watched yet** over “A movie or an episode shows here once you finish it, or mark it as watched.”, and for an error “couldn't load your watch history”, the reason and **try again** | approved |
| 16.C20 | iOS: a crash files a report | Phone app (iOS) | the iOS app files no report when it ends on an error nobody caught: it has no handler for one and nowhere to keep a report; the Android app, Android TV, the Samsung TV and the web each file one | section 16.4.5: the iOS app writes one report of the kind `crash` before it ends, for a Kotlin error and for an Objective-C exception nobody caught, keeps at most 5 in its own storage and sends them at the next start once someone is signed in, as the Android app does; its fingerprint names the three nearest places in the code by their functions, without addresses, and its details leave out the device's name | approved |
| 16.C21 | Account lock: setting, changing and removing one's code | Web, Phone app, Android TV, Samsung TV | no app has a code, and the account page says nothing of one | section 16.5.7: on the account page the group **account lock**: without a code “No code. On a device with several accounts, anyone can switch to this account.” and **set a code**; with one “A code is asked before this account opens on a device with several accounts.”, **change code** and **remove code**; each a dialog of the design system with New code and New code again, 4 to 8 digits, and Current code while a code is set; the server keeps and checks it (P.C13), wrong codes counted as in section 3.5.5; **forgot code?** on the web and in the phone app signs the person in again and then asks for a new code alone; on a TV the pad of section 3.5.5; the toasts “Code set”, “Code changed”, “Code removed” | approved |
| 16.C22 | sign-in and security | Web, Phone app | no app leads to the server's own page for a password, a second factor and one's sign-ins; a password is changed there alone, and nothing says so | section 16.5.8: on the account page **sign-in and security**, a button, over “Change your password, add a second step to your sign-in, and see where you're signed in. This opens the server's sign-in service.”; it opens the address the server names in its configuration, `accountUrl` (P.C15), on the web in a new tab and in the phone app in the phone's browser; not shown on a server that names none, in the phone app while the phone holds two accounts or more, and on a TV | approved |
| 16.C23 | The app's language | Web, Phone app, Android TV, Samsung TV | no setting: every app is in English whatever the device's language; the group language is to hold Audio and Subtitles alone, and every setting is kept on the device | Later, once an app has more than one language; until then no page shows the setting. Section 16.4.1: **App language**, the first field of the group language, the design system's select: “Same as the phone” (the tablet, the TV, on the web the browser), then each language the app has by its own name, “Deutsch”, “English”; the app speaks the choice, else the first of the device's languages it has, else English, and before anyone is signed in the device's; a choice applies at once and is kept with the account (16.C24), so the next device speaks it; the app names its language when it opens the sign-in page (`ui_locales`) and first in `Accept-Language`; on a server that keeps no language the choice stays on the device. Built after 2.C13 and 16.C24 | approved |
| 16.C24 | chino-api keeps the app's language and answers with codes | Server | chino-api keeps nothing of a person's settings, and `GET /api/v1/me` answers the subject alone. `DELETE /api/v1/me` answers a refusal or a failure with a sentence for the person in `message`, portal-api's among them, beside a code of its own in `error`: `bearer_in_url`, `account_deletion_unavailable`, `data_not_deleted`, `refused` and `account_not_deleted` (section 16.2.6). Every other failure is a line of English text, and two are read for a word: `POST /api/v1/me/watchlists` and `PATCH /api/v1/me/watchlists/{listId}` (“name exists” and “too many lists”, both 409), and the sign-in check of every route (“invalid token: …”); `POST /api/v1/feedback` says “feedback not configured” with 503 | chino-api: `GET /api/v1/me/settings` answers `{"language": "de"}`, with `null` while nothing is chosen; `PATCH /api/v1/me/settings` sets it or, with `null`, clears it, and answers the settings; any language tag of at most 35 characters is kept, another value is 400 `language_invalid`; kept by the account's subject, deleted with its data. A failure that is a case of its own answers `{"error": code, "detail": "…"}`, with `values` where the code has any, and no `message` (ADR-0023, part 4): `list_name_taken` with `name`, `list_limit` with `limit`, `account_last_admin`, `account_identity_admin`, `account_deletion_unavailable`, `feedback_off`, `token_audience`. portal-api names why it refuses to delete an account (`DELETE /api/portal/me`: `last_admin`, `identity_admin`), and chino-api passes that on. The codes are listed in chino-api's `openapi.yaml`. Every other failure keeps its status and its line | approved |
| 16.C25 | The watchlist group: Separate movies and shows | Web, Phone app, Android TV, Samsung TV, the server | no app has the setting, and chino-api keeps nothing of a person's settings | Section 16.4.7: the group watchlist after binge watching, with Separate movies and shows, off at first, kept by the account; section 8.8.1 and change 8.C18 say what it does. chino-api keeps it as `watchlist_by_kind` in the store of change 16.C24: `GET /api/v1/me/settings` answers `{"watchlist_by_kind": false}` and `PATCH /api/v1/me/settings` sets it and answers the settings, kept by the account's subject and deleted with its data, a field the store doesn't know refused as `setting_unknown` with its `name`, a value that is no boolean as `watchlist_by_kind_invalid`, both in the form of ADR-0023, part 4, and listed in chino-api's `openapi.yaml`. This change brings the store's server half with this one field; 16.C24 adds `language` to it in its own turn. The apps offer the group where `/api/config` says `features.watchlist_kinds`, which a server with this store says too. Brought forward and approved by the owner on 17 November 2026 | built |
| 16.C26 | Reports into a GitLab project | Server, Operator | chino-api files reports into an OpenProject project alone, named by the Secret `zaentrum-feedback` with `url`, `token`, `project-id` and `bug-type-id` | section 16.4.5, Where a report goes: the Secret's `kind`, `openproject` as before or `gitlab`, with `url`, `project` and `token`; an issue with the work package's title and text, the screenshot uploaded to the project, the labels `report`, the face and the way it came; the same limits; an unknown kind or a missing key takes no reports and is logged; the operator passes the Secret's keys on as it does today; [self-hosting](../../docs/self-hosting.md#bug-reports-from-the-apps-optional) says both; tests in chino-api that fail before (the owner 2026-12-07) | built |
| 16.C27 | Binge watching's lines name what the player skips | Web, Phone app, Android TV, Samsung TV | the lines of section 16.4.2 name the recap, which not every player skips yet (11.C20). Web: its player skips the intro alone, and its lines leave the recap out: “Skips the intro on every episode after the first one you watch in a row.” and “Seconds the player counts down before it skips the intro or starts the next episode.” Phone app: its player skips nothing, and its switches have no lines. Android TV, Samsung TV: their players skip the intro and the recap, and their lines are their own (16.C4) | Recommended: the lines name only what the app on that device skips; an app whose player skips recaps names them, with the lines of section 16.4.2, and one whose player doesn't yet says “Skips the intro on every episode after the first one you watch in a row.” and “Seconds the player counts down before it skips the intro or starts the next episode.”, until 11.C20 is built there. The other choice: the lines stay whole on every app, and 11.C20 comes first, so no app names the recap before its player skips it. Withdrawn: the settings have no lines (16.C36) | withdrawn |
| 16.C28 | The home group: a switch for each row | Web, Phone app, Android TV, Samsung TV, the server | no setting of home; every row of home shows | Recommended: section 16.4.8. The group **home** after watchlist, with one switch for each row of section 4.6.2, named as the row is, in the design system's switch, all on at first, under one line for the whole group. Kept by the account, as 16.C25 keeps Separate movies and shows: chino-api keeps `home_rows_hidden`, the list of the ids of the rows switched off, in the store of 16.C24, `GET /api/v1/me/settings` answering the list, so the choice follows the person to every device. The ids are `continue-watching`, `next-up`, `recently-added-movies`, `recently-added-shows` and `top-rated`. A device changes the list with `PATCH /api/v1/me/settings` and `{"home_rows_hidden": {"add": ["next-up"], "remove": ["top-rated"]}}`, the rows it changed and no others, so a change made on another device from an older copy is kept; the server applies it to the list it holds and answers the settings. An id that is no row, or a value of another shape, is refused as `home_rows_hidden_invalid`, in the form of ADR-0023, part 4. The apps offer the group where `/api/config` says `features.home_rows`, which a server with this store says. Change 4.C26 says what home does with it. The other choice: kept on each device. The group's name is **home rows** since 16.C1, and its line goes with 16.C36 | built |
| 16.C29 | Watch history on its own page, by year and month, with a count and a choice of movies or shows | Web, Phone app, Android TV, the server | the watch history of section 16.5.1 is one list on the account page of what the person has finished, newest first, up to 60 titles: a movie or a single episode is a row, and each row shows the day. Web, Phone app, Android TV: all three cut it at 60. Samsung TV has no account page and no history (16.C13). chino-api's answer has no total and no count for a month. The store keeps one timestamp for each account and item (`watched_history`; marking sets it to now), so a title that is watched again has only its latest mark, and a viewing before it is lost | Recommended: the history leaves the account page and gets a page of its own, **Watch history**, opened from an entry of the avatar's menu in the same way as an addon's page (section 19.5.5); on a phone it is the same menu. A TV has no avatar's menu, so on Android TV the entry is a row of settings' account group (16.C13). The page has a heading for each year with the year's total beside it (“2026 (142)”), and inside it a heading for each month (“November 2026”) with its count. Both can be collapsed. Above them is a choice: all, movies, shows. The counts follow the choice. Each entry has the day it was watched as a number in a boxed square at the left, then the poster, then the title with its year; an episode shows its show, its code and its name. An entry opens the title page. The page opens with the current year and its current month expanded, and everything else collapsed. If the history has nothing in the current month, it opens with the newest year and its newest month. One finished viewing of a movie or an episode counts as one, so a month's count is its number of rows, and a year's total is the sum of its months. A day and a month are those of the viewer's time zone, for the month's boundary and for the day shown on an entry alike: the app sends its zone with the request. A count counts the rows that are visible to that account under the selected choice, across all pages; items that are unavailable to the account are neither listed nor counted. Example: 75 entries in March: the count says 75, the month loads in pages, and all 75 show. Every viewing counts: a movie watched in November and again in December counts twice, once in each month; watched on 11 Nov, 12 Nov and 3 Dec, it is two entries in November and one in December. The list has one row for each viewing, so a title can appear several times, once for each viewing, each with its own day, and a month's count is its number of viewings under the choice. A mark set by hand is one viewing at the time it is set; what taking a mark off does to the viewings is left to issue zaentrum/zaentrum#800. This change depends on that issue, which covers only the store keeping several viewings for one item apart from the watched mark; until it is built the store has one mark for each item. The list is no longer cut at 60: a month's entries load when it is expanded, in pages. Each count comes from chino-api, which gets two new answers that it doesn't give today, so a count is never wrong because of a cut: one request answers the months with their counts, under the choice (all, movies, shows) and the zone; another answers one month's entries in pages, under the same choice and zone. Their exact routes and parameters are left to chino-api's contract. Once this change is built, section 16.5.1 no longer lists the history on the account page (the page of its own does), and the limit of 60 titles is gone; that section is edited when the change is built. Samsung TV is not one of this row's built apps: it follows with the history once its account page lands (16.C13, approved), and then gets the same page. The other choice: a title counts once in a month, or only its latest mark counts (what the store keeps today, without issue #800). The other choice: a show counts once in a month, however many of its episodes were finished. The other choice for the cap: the list stays cut at 60 and a count is only what is listed. The other choice for the place: the history stays on the account page, under its months. Relates to 16.C12, 16.C13 and 16.C19 | built |
| 16.C30 | A manual mark as watched can be given the day it was watched | Web, Phone app, Android TV, Samsung TV, the server | a mark set by hand is one viewing at the time it is set (16.C29), and a play that is marked again as it goes on adds none. A title that is already marked can be marked again by the server, and that adds a viewing too; the mark's date is the time it was last set. No app offers it: the watched control of a marked title only takes the mark off, so a rewatch can't be logged by hand. `POST /api/v1/me/items/{id}/watched` takes no day for a manual mark, only `played_ms_ago` | Recommended: marking a movie or an episode as watched offers **Today** or a chosen day, today or earlier and never later; the viewing is recorded at that day, stored at noon in the viewer's time zone so that it lands on that day in Watch history (16.C29), and a later day is refused. On a title or an episode that is already marked, the page or the episode row also offers **mark again** beside the watched control, which still only takes the mark off, in one press and without a question. **mark again** asks the same question as a first mark, adds another viewing, a rewatch, at the chosen day, and leaves the mark on; the mark's date is the latest viewing. Where: the watched action of the title page and of an episode row (6.C9, 6.C17 to 6.C20); the TV apps use a simple day control that a remote can work. The words are in section 16.9. This replaces the sentence of 16.C29 that a mark set by hand is one viewing at the time it is set. The other choice: a manual mark always has today's date. Relates to 16.C29 and 16.C31 | built |
| 16.C31 | A viewing in Watch history can be moved to another day or deleted | Web, Phone app, Android TV, the server | each row of Watch history (16.C29) only opens the title page; a viewing is not changed or removed once it is kept, and taking a mark off keeps the viewings. Samsung TV has no history page (16.C13) | Recommended: each row has an action to **change day**, to any day up to today under the rules of 16.C30, a viewing recorded by playback too, and an action to **delete** it after a confirm. The mark follows the latest viewing: deleting or moving the newest viewing moves the mark's date to the then newest one, and deleting the last viewing takes the mark off, so the Watched pill goes and the title leaves the history. The counts of the page update. Built after 16.C30, in the same area of the server. The other choice: a viewing stays as it was recorded. Relates to 16.C29 and 16.C30 | built |
| 16.C32 | Watch history: most watched | Web, Phone app, Android TV, the server | the watch history lists viewings by year and month, one row for each (16.C29): a title watched several times is several rows, and nothing ranks them. Samsung TV is left out of this row | Recommended: the page **watch history** (section 16.5.1) gets a choice between **by date**, the list as it is and chosen when the page opens, and **most watched**, of this account only. **most watched** lists each title once, by its number of viewings in the chosen period, the most first and ties by title: its poster, its title with its year, that number, “1 time”, “3 times”, and the day of the last viewing in the period, “last 5 nov 2026”; an entry opens the title page. The period is **this year**, **last year** or **all time**, **all time** at first, its years and days those of the viewer's time zone. The choice all, movies, shows applies as it does by date. A movie counts its viewings; a show is one entry, its number its episodes' viewings in the period divided by its number of episodes, the specials left out of both, to one decimal, as in 5.C23. A title unavailable to the account is neither listed nor counted. The server ranks and counts, and the list loads in pages. A period or choice with nothing in it says “nothing matches this choice”. The other choices for a show: the total of its episodes' viewings, or an entry for each episode | built |
| 16.C33 | chino-api keeps the playback settings with the account | Server | the store keeps `language`, `watchlist_by_kind` and `home_rows_hidden`, and refuses any other field as `setting_unknown`, the whole request with it | section 16.4.9, The requests: `audio_language`, `subtitle_language`, `auto_skip_intro`, `auto_play_next` and `countdown_seconds`, each `null` until chosen, with their values and refusals; kept by the account's subject and deleted with its data; listed in chino-api's `openapi.yaml`; `features.playback_settings` in `/api/config` | built |
| 16.C34 | The settings a person makes go with the account | Web, Phone app, Android TV, Samsung TV | audio, subtitles, the binge watching switches and the countdown are kept on the device, for everyone who watches on it, with first values and language codes that differ by app | section 16.4.9: the five settings read from and saved to the account, one form for a language, one first value in every app (those of 16.C4 and 16.C18), the last known values without a connection with a change sent later, an earlier choice taken over once, and on a server without them the device's own setting as before; nothing new on the settings pages. Built after 16.C33 | built |
| 16.C35 | A switch for every on or off setting, after its name | Web, Phone app, Android TV, Samsung TV | the web and the phone app have switches, not all of them the design system's and not placed alike; Android TV has **on** and **off** buttons, Samsung TV one button that reads **ON** or **OFF** | every on or off setting is the design system's switch, its name at the left and the switch at the right end of the same line, in every group (figures 16.7 to 16.9); a tap or OK on the line flips it; on a TV the same switch, larger (section 16.3.4) | built |
| 16.C36 | No explaining text under a setting or a group | Web, Phone app, Android TV, Samsung TV | Web: a line under audio, subtitles, each binge watching setting, watchlist, home, feedback and addons. Phone app: under watchlist, home, audio, subtitles, Report a bug, addons and the account rows. Android TV, Samsung TV: under nearly every setting and group. An addon's row: its name over “search · a title's page · pages” | no line under a setting or a group: a setting is its name and its value or state (section 16.3). An addon's row is its name and, as its value, what it adds, “search, a title's page” ([chapter 19](./addons.md), section 19.10). The server's line is 16.C6's | built |

## 16.8 States

Settings and the account are drawn in figures 16.7 to 16.20 with everything
loaded. Figures 16.21 to 16.23 show the states that matter most.

![Figure 16.21: The subtitle languages couldn't load, on a phone](./img/settings-languages-couldnt-load-phone.png)

Figure 16.21: The subtitle languages couldn't load, on a phone.

1. **What couldn't load, and why**, the design system's empty state for an
   error, at its small size, in the place of the field's box, by cause
   ([chapter 17](./errors.md)). The rest of settings works, as it is kept on
   the phone.
2. **try again** asks the server again.

![Figure 16.22: The server doesn't delete accounts, on a TV](./img/settings-delete-unavailable-tv.png)

Figure 16.22: The server doesn't delete accounts, on a TV.

1. **Why the account is still there**, in the design system's error banner
   inside the dialog.
2. **close** has the focus. Asking again would change nothing, so delete
   account is gone.

![Figure 16.23: The report was sent, on a computer](./img/settings-report-sent-computer.png)

Figure 16.23: The report was sent, on a computer.

1. **The toast**, the design system's, once the dialog has closed: “Report sent
   as #482”, the report's number as the people who run the server file it.
   When they already have the same report, it says “Already reported as #482,
   your details added”. It leaves after five seconds, as a toast does.
2. **report a bug**, where the focus goes back as the dialog closes.

| State | What the screen shows |
|---|---|
| The subtitle languages load | The Subtitles field's label, and the design system's small loader in its box |
| They couldn't load | Figure 16.21 |
| The watch history loads | Grey rows in the shape of the history |
| Nothing watched yet | The design system's empty state in the history's place: “nothing watched yet”, and “A movie or an episode shows here once you finish it, or mark it as watched.” |
| The watch history couldn't load | The design system's empty state for an error: “couldn't load your watch history”, the reason and **try again** |
| A choice matches nothing | The choice stays shown, and the page says “nothing matches this choice”, not “nothing watched yet” |
| An older month couldn't load | The months already shown stay; the month that failed shows “couldn't load this month” and **try again** for that month only |
| Marking as watched, or marking again, asks for a day (16.C30) | The choice **Today** or **choose a day**, **Today** first; a day later than today can't be picked, and if one is sent the page says “A day can't be later than today.” |
| A viewing's day or its deletion is being saved (16.C31) | The row's action is busy; the counts change when it is done |
| A viewing couldn't be changed or deleted (16.C31) | The row stays as it was, with “Couldn't change the day.” or “Couldn't delete the viewing.” |
| A question's action runs | Its danger button is busy, and the dialog stays until it is done |
| A report is being sent | **send report** is busy |
| The report was sent | Figure 16.23 |
| A report without words | The field's error: “Describe what happened to send the report.” |
| A report couldn't be sent | “Couldn't send the report.” and the reason in an error banner; the words stay |
| The server stopped taking reports | “Bug reporting is switched off on this server, so this report can't be sent.” in an error banner in the dialog |
| The account is deleted | Section 16.5.6: “account deleted” on the web, the toast “Account deleted” in the phone and TV apps |
| The server refused to delete it | The code's sentence in an error banner, and **close** |
| The server doesn't delete accounts | Figure 16.22 |
| Deleting failed | “Couldn't delete the account, so nothing was deleted.” and the reason, with **delete account** |
| The app's language is being saved (16.C23) | The select is busy, and shows the choice |
| It couldn't be saved | The design system's error banner under the field: “Couldn't save the language.” and the cause's sentence ([chapter 17](./errors.md)); the select and the app go back to the language as it was |
| The server keeps no language for an account | The choice is kept on the device |
| Separate movies and shows is being read | The switch is busy, and shows the choice last known on the device, off where there is none |
| It couldn't be read | The switch shows that choice and works; the lists follow it until the choice is read again |
| Separate movies and shows is being saved | The switch is busy, and shows the choice |
| It couldn't be saved | The design system's error banner under the switch: “Couldn't save the setting.” and the cause's sentence ([chapter 17](./errors.md)); the switch goes back, and the banner stays until the switch is used again |
| The home rows are being read | The switches are busy, and show the choice last known on the device, on where there is none |
| They couldn't be read | The switches show that choice and work; home follows it until the choice is read again |
| A home row is being saved | The switches are busy, and show the choice; the next change waits |
| It couldn't be saved | The design system's error banner under the group: “Couldn't save the setting.” and the cause's sentence ([chapter 17](./errors.md)); the switch and home go back to the last saved choice, and the banner stays until a switch is used again |
| The settings of section 16.4.9 are being read | Settings show the values last known, or the first ones, and work |
| A change to one is made without a connection | The setting shows the choice, and works; it is sent when the server answers again |
| The server refused a change to one | The setting goes back, with the design system's error banner under it: “Couldn't save the setting.” and the cause's sentence ([chapter 17](./errors.md)) |

## 16.9 Words

| Where | Text |
|---|---|
| Settings | settings · account (TV) · language · binge watching · watchlist · home rows · downloads · server · feedback · addons · about |
| Account (TV) | the account's name and email address · watch history |
| Language | Audio · Original · Subtitles · off |
| Binge watching | Auto-skip intros · Auto-play next episode · Countdown before skip or next episode · 1 s to 15 s · 3 s |
| Watchlist | watchlist · Separate movies and shows · Couldn't save the setting. |
| Home rows | home rows · continue watching · next up · recently added movies · recently added shows · top rated · Couldn't save the setting. |
| Downloads | Download quality · Medium (720p) · in the phone's list: Medium (720p) · about 932 MB an hour · Download over Wi-Fi only ([chapter 13](./downloads.md)) |
| Server | Connected to · media.example.com · change server |
| Feedback | report a bug |
| About | Version · 0.1.0 · Privacy policy |
| The subtitle languages couldn't load | couldn't load the subtitle languages · Can't reach the server. · try again |
| The account | account · switch account · sign out · delete account · watch history · 5 nov |
| An empty history | nothing watched yet · A movie or an episode shows here once you finish it, or mark it as watched. |
| The history couldn't load | couldn't load your watch history · try again |
| A choice matches nothing (16.C29) | nothing matches this choice |
| A month couldn't load (16.C29) | couldn't load this month · try again |
| Marking a day (16.C30) | When did you watch it? · Today · choose a day · mark as watched · mark again · cancel · A day can't be later than today. |
| Most watched (16.C32) | by date · most watched · this year · last year · all time · 1 time · 3 times · last 5 nov 2026 · nothing matches this choice |
| A viewing in the history (16.C31) | change day · delete · Delete this viewing? · It is taken off your watch history. · delete · cancel · Couldn't change the day. · Couldn't delete the viewing. |
| Report a bug | report a bug · What happened? · What were you doing, what did you expect, what happened instead? · Attach a screenshot of the page · Attach a screenshot of the screen (phone) · retake · The report goes to the people who run this server, with details of the app and the device. · details · cancel · send report · Describe what happened to send the report. |
| A report sent | Report sent as #482 · Already reported as #482, your details added |
| A report not sent | Couldn't send the report. · Bug reporting is switched off on this server, so this report can't be sent. |
| Report a bug on a TV | What's going wrong? Pick the closest match. · Goes to: the people who run this server · playback won't start · video stutters or freezes · audio out of sync · subtitles wrong or missing · the app is slow · something else |
| The questions | sign out · remove account · change server · cancel · the sentences in section 16.5.5 · Casting on Living Room TV stops. |
| Delete account | delete account · This deletes the account alex@example.com on media.example.com, and with it: · your watch progress · your lists · your likes · your watch history · your sign-in: you can't sign in with this account again · This can't be undone. · close |
| Its answers | This server doesn't delete accounts from the apps. Ask the people who run it. · Couldn't delete the account, so nothing was deleted. · Account deleted · account deleted · Your account is deleted, with everything this server kept of you, and you're signed out. · sign in · You are this server's last admin. Make someone else an admin first. · This account also administers the server's sign-in service. Delete it in that service's own console. |
| App language (16.C23) | App language · Same as the phone · Same as the tablet · Same as the TV · Same as the browser · each language by its own name: Deutsch · English · Couldn't save the language. |
| Account lock | account lock · No code. On a device with several accounts, anyone can switch to this account. · A code is asked before this account opens on a device with several accounts. · set a code · change code · remove code |
| Its dialogs | New code · New code again · Current code · 4 to 8 digits. · set code · change code · remove code · cancel · A code has 4 to 8 digits. · The two codes differ. · forgot code? · Sign in again to set a new code. · sign in |
| Its toasts and failures | Code set · Code changed · Code removed · Couldn't set the code. · Couldn't change the code. · Couldn't remove the code. |
| Sign-in and security | sign-in and security · Change your password, add a second step to your sign-in, and see where you're signed in. This opens the server's sign-in service. |
