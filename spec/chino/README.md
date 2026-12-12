# 1 Introduction

chino is how people watch the library: on the web, on a phone or a tablet, on
Android TV and on Samsung TVs. This specification describes every chino screen:
what it shows, how it behaves, what it says in each state, and how it looks on a
computer, a phone and a TV.

> **What is deployed, and what is the target.** Each chapter shows first what
> the apps do today, under “As deployed”, with screenshots of the deployed web;
> then the target, the drawings and rules of how the screens are meant to be, on
> the design system 0.5.0; then, under “Changes”, every difference between the
> two as a numbered change with its status. Only a change the owner approved is
> built, one at a time, and anything no change names stays as it is deployed.

## 1.1 Scope

The specification covers the four chino apps:

| App | Runs on | Sizes |
|---|---|---|
| The web app | any browser | computer, phone |
| The phone app | Android phones and tablets (iOS later) | phone |
| The Android TV app | Android TV and Google TV | TV |
| The Samsung TV app | Samsung TVs (not released yet) | TV |

The web app also installs to a home screen as an app of its own. It keeps its
page, its code and the pictures for a failing network, never the server's
answers or streams, and offers to reload when a new version is out. There is no
chino app for computers, watches or other TV platforms: a computer uses the web
app.

It doesn't cover the server, the portal ([the portal's pages](../portal/README.md))
or the consoles where a server is set up. What every app must show alike is
decided once, on the server, and the apps show it as given: how a title plays
on this device, the order of search results and of a row, which titles a row
holds, and a title's marked parts.

## 1.2 How to read the figures

Every screen is drawn at three sizes, and each drawing is a numbered figure that
the text refers to: figure 4.2 is the second figure of chapter 4.

| Size | Drawn at | Used by |
|---|---|---|
| Computer | 1280 × 800 | the web on a computer, from 1024 wide |
| Phone | 360 dp wide | the phone app, and the web on a phone |
| TV | 960 × 540 dp, the grid Android TV lays out on | both TV apps |

A tablet runs the phone app, in the frame of a computer
([section 2.3](./frame.md#23-the-frame-on-a-computer)); the screens inside it
have the phone's layout until this specification draws one of their own.

Pink marks are notes on a drawing, never part of a screen. A pink number points
at a part of the screen, and the numbered list under the figure's caption says
what that part is and does. On a TV, a dashed pink outline shows the safe area,
the part of the screen that every TV shows in full.

The drawings show how the screens should be, on the
[nalet design system](https://nalet.github.io/design-system/) 0.5.0, and not how
any one app looks today. How the apps look today is in each chapter's section
“As deployed”, in screenshots of the web taken on the demo. The drawings' films
and shows are those the reference demo carries.

## 1.3 How a chapter is built

A chapter specifies one screen, or a few that belong together, in the same
order:

1. **Purpose**: what the screen is for, and how people get to it.
2. **As deployed**: what each app shows and does today, with screenshots of
   the deployed apps, taken on the demo, which runs the same build.
3. **The target**: the screen at each size, a figure for the computer, then the
   phone held upright and sideways, and the TV, with the rules behind what it
   shows and does.
4. **Changes**: every difference between the two, one numbered change per row
   (11.C1, 11.C2 …), with the apps it's built in and its status: proposed,
   approved, built, verified, or withdrawn, with the reason, where the owner
   decided against it. Only an approved change is built, one at a time;
   anything no change names stays as it is deployed.
5. **States**: loading, empty, couldn't load and offline, with figures for the
   ones that matter.
6. **Words**: every text the screen shows, exactly.

Chapters 2 to 17 and chapter 19 have this form; chapter 18 holds the words
they share. A change the owner approves is named by its number, as in
“approve 11.C2”; its status then moves to approved, built once it is in the
apps, and verified once the deployed apps show it.

## 1.4 The chapters

| No. | Chapter | What it covers |
|---|---|---|
| 1 | Introduction | this chapter |
| 2 | [The frame](./frame.md) | the rail and the top bar on a computer, the phone's tabs, the TV's rail, the avatar's menu |
| 3 | [Getting started](./start.md) | adding a server, signing in, who's watching |
| 4 | [Home](./home.md) | the first screen after signing in |
| 5 | [Movies and shows](./browse.md) | the library by kind, with filters |
| 6 | [The title page](./title-actions.md) | a movie or a show, and what can be done with it |
| 7 | [People](./person.md) | a person and what of theirs the library has |
| 8 | [Watchlist and lists](./watchlist.md) | the watchlist and named lists |
| 9 | [Search](./search.md) | the one search, and its results |
| 10 | [Zap](./zap.md) | zapping through scenes of the library |
| 11 | [The player](./playback.md) | watching, and the player's controls and menus |
| 12 | [Subtitles](./subtitles.md) | the audio and subtitles panel, how subtitles look, and what switches on by itself |
| 13 | [Downloads and offline](./downloads.md) | taking titles along on a phone or a tablet |
| 14 | [Casting](./casting.md) | watching on a TV from the phone |
| 15 | [Notifications](./notifications.md) | the bell and what it holds |
| 16 | [Settings and account](./settings.md) | settings, the account, signing out, reporting a bug |
| 17 | [When something goes wrong](./errors.md) | what a screen says when it can't do its job, by cause |
| 18 | [Words](./words.md) | the words chino uses for its own things |
| 19 | [Addons in the apps](./addons.md) | what the addons on a server add to the apps: a group in search, sections on a title's page, pages of their own |

## 1.5 The design system

The apps are built from the nalet design system, the package
`@nalet/design-system` 0.5.0, which the web takes in change 2.C11. The target
drawings use the package's own stylesheet and draw each component of the table
below as the package renders it, so a screen built with the package looks like
its figure. [The guide of this version](https://nalet.github.io/design-system/v/0.5.0/)
keeps its address; the guide's main address shows the newest release.

| A part of a screen | The design system's component |
|---|---|
| The one main action, the others, quiet ones such as cancel, and what deletes | button: emphasized, standard, quiet, danger; icon button |
| A choice of one from a list: a language, the countdown, the download quality, a decade, the sort | select, drawn closed: open, it is the device's own list |
| Actions in a menu: a card's ⋮, the avatar's menu | action menu |
| A choice of several: genres, the lists that hold a title | multi-select |
| The filters over a grid | filter bar, folded behind **filters** on a phone |
| A server's address, a list's name, a report | field, input, text area |
| A setting that applies at once; a choice inside a form | switch; checkbox |
| A group of settings | card |
| A question or a form over the screen | dialog |
| A problem with a page or with a part of it | banner, with its details |
| Good news or progress that leaves by itself | toast |
| Nothing to show, couldn't load, removed, no access | empty state ([chapter 17](./errors.md) says which case uses which) |
| Waiting in a button, a field, a panel or the player | loader |
| A download's state | status |
| A short fact, such as the kind of a title | badge |
| A key on a TV's remote | key |
| A view's heading; the chevron of the product's name in the bar, and of its mark “>c” | heading; the chevron |

The rest is chino's own, drawn on the design system's colours, faces and sizes,
with its components inside where they fit: the frame of [chapter 2](./frame.md)
(the rail of icons on a computer, the phone's tabs, the rail held sideways and
on a TV), posters, cards and rows (chapters 4, 5 and 8), the hero (4), the title
row and episode rows (6), zap's cards (10), the player and its menus (11), the
audio and subtitles panel (12), the download control (13), the notifications
panel (15), and the TV's focus on cards and rows.

Since 0.5.0 the design system has more parts than the table names. The
drawings were made while it had none of them, and where a figure shows one, it
still draws it by hand, as chino draws it: the top bar, its user menu and the
avatar (`TopBar`, `UserMenu`, `Avatar`); a rail of icons for a computer and
for a TV, and a tab bar for a phone (`Rail`, `TabBar`); screens made for
touch, where a control answers in 48 dp, and for a TV (`data-nc-screen`), and
a large size for the switch, the multi select, the action menu and the filter
bar; a menu of one choice with a check (the action menu's `choices`); an on
state for an icon button (`pressed`); a list for a TV in place of a select's
(`Select`); an action under a multi select's options (`action`); details on an
empty state (`details`); a progress bar (`ProgressBar`); a slider (`Slider`);
a sheet at the foot of a phone's screen (the dialog's `sheet`); a stepper
(`Stepper`); and toasts at the top of a screen. The chapters still describe
these parts as chino draws them, and change 2.C11 takes the parts of the
table. A part moves to the design system's component when a change says so,
and its figures are drawn again with it.

What the design system doesn't have, chino draws itself: the TV's keyboard
([chapter 9](./search.md)).

The general rules come from the design system too, and this specification
doesn't repeat them:

- [Meaningful text](https://nalet.github.io/design-system/foundations/meaningful-text/):
  every sentence true, on every installation, in the reader's words.
- [Content and voice](https://nalet.github.io/design-system/foundations/content-voice/):
  the two voices, the monospace face in lowercase for chrome and the body face
  in sentence case for text.
- [Empty states](https://nalet.github.io/design-system/patterns/empty-states/#when-it-couldnt-load-say-why):
  what a screen says when it couldn't load, by cause.
- [Loading and progress](https://nalet.github.io/design-system/patterns/loading-and-progress/):
  what a screen shows while it waits.
- [TV focus](https://nalet.github.io/design-system/patterns/tv-focus/): the one
  focus style on a TV, and its safe area.
- [Colour](https://nalet.github.io/design-system/styles/colour/#contrast): a
  label or an icon on a filled colour is dark.

## 1.6 The drawings' sources

Every screen is drawn in one file per chapter, `img/ch04-home.html` for
chapter 4 and so on. They share one stylesheet,
[img/screens.css](./img/screens.css), which imports the design system's own,
[img/ds/nalet-0.5.0.css](./img/ds/nalet-0.5.0.css), unchanged. A drawing
writes a design system component as a short tag, such as
`<ds-button variant="primary" icon="play">play</ds-button>`, and
[img/ds.js](./img/ds.js) turns it into the markup the package's component
renders; [img/frame.js](./img/frame.js) then draws the frame of chapter 2
around every screen and places the pink marks.
`node scripts/render-mockups.mjs chino` draws every figure again after a
change. ds.js is made from the package itself, by
[scripts/ds-kit](../../scripts/ds-kit/README.md), when the design system has a
new release.
