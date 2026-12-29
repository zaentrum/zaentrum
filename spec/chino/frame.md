# 2 The frame

Section 2.2 describes the frame as it is deployed today. The sections after it
are the target, the frame as it is meant to be, and section 2.7 lists every
difference between the two as a numbered change. Only a change the owner has
approved is built, one change at a time; anything no change names stays as it
is deployed.

The chapter covers the frame around every chino screen: the rail and the top
bar on a computer and on a TV, the top bar and the tabs on a phone, and the
avatar's menu. The screens in the chapters after this one are drawn inside it.
A few screens leave it out to give the picture the whole screen: the player
([chapter 11](./playback.md)), and zap on a TV ([chapter 10](./zap.md)); zap on
a computer and on a phone keeps the frame, so the way out is never covered.

## 2.1 Purpose

The frame answers the same questions on every screen: which product this is,
where the person is, how to get to the other views, how to search, what's new
for them, and who is signed in. It looks and works the same everywhere, so
people learn it once. Its top bar follows the design system's
[top bar](https://nalet.github.io/design-system/patterns/top-bar/). Its views
are chino's own, and icons on every screen, as the apps have them today: a rail
down the left edge on a computer and on a TV, tabs at the foot of a phone held
upright and a rail when it's held sideways.

The product has one design of its own on every device, and one frame wherever
the screen has room for it: a computer, a tablet and a TV have the same frame,
and only a phone, which has no room for the rail and the full bar beside the
page, has a frame of its own. A change to the frame is measured against this:
it changes the frame on every device that has it, or it says why one device
needs something the others don't. The frame's views are the same on every
device; what only one app has goes into a menu, not among the views, as the
phone app's downloads go into the avatar's menu (section 2.4.1). The frame the
portal's apps have is another matter and no model for chino's.

What a device needs is the only reason a screen differs between the apps, and
this list holds every such difference; anything else that differs between two
apps is a fault of one of them, or a question for a change. Everything not on
the list is the same in every app: the views, their names and headings, the
words, the capitals, the parts of a page and their order.

- **The frame follows the screen's room.** A phone has the phone's frame
  (section 2.4): the bar with the search as an icon, the views as tabs at the
  foot or a slim rail, and settings in the avatar's menu; a computer, a tablet
  and a TV have the rail with settings at its foot and the bar with the search
  field (sections 2.3, 2.5). A phone has no room for the field and the rail
  beside its page.
- **On a phone, a screen opened from a view has a back arrow and its name in
  place of the bar**, and the tabs stay: settings, the account page, the
  notifications, the downloads, a title's page (2.C5). The phone's bar has no
  room for a heading beside the way back.
- **Sizes follow the device.** Every size is in the device's own unit, and a
  TV's type is set for reading from across the room: the same parts at the
  same places, larger on a TV, and as many posters to a line as the width
  holds, three on a phone held upright, seven at 1280 wide, six on a TV
  ([chapter 5](./browse.md)). A layout for a wide screen, such as home's hero
  with its artwork at the right, is the computer's on a TV as well.
- **A TV is used with a remote.** It has the focus, drawn as the design
  system's TV focus, and no pointer, so nothing has a tooltip; holding OK opens
  a card's menu where a pointer or a finger presses its menu button; the
  search and a list's name are typed on the TV's keyboard in the page
  ([chapter 9](./search.md)); everything that matters keeps to the safe area
  (2.C8).
- **A phone is used by touch.** Everything that can be touched answers on 48 dp
  at least, and a long press on a card opens its menu as its menu button does
  ([chapter 5](./browse.md)).
- **A TV is shared.** Its avatar opens who's watching, to change the account
  on that TV, rather than the avatar's menu, and settings is reached from the
  rail's foot ([chapter 3](./start.md)). A person signs in on a TV with a code
  shown there and a phone or a computer, as a TV has no browser to sign in
  with (section 3.4.3).
- **A TV is a screen for the picture.** Zap fills a TV's screen without the
  frame, as the player does on every device: on a 16:9 TV the scene is the
  whole card, and the remote's keys, said at the foot, are its controls
  ([chapter 10](./zap.md)).
- **Only the phone app keeps titles on the device.** Downloads are an item of
  its avatar's menu (figure 2.9); a browser and a TV keep none
  ([chapter 13](./downloads.md)).
- **An app asks for its server first.** The phone app and the TV apps work with
  any server, so before sign-in they ask for its address
  ([chapter 3](./start.md)); the web comes from its own server and goes
  straight to that server's sign-in.

Since 0.5.0 the design system has these parts as components of its own: the
top bar with its user menu and its avatar, the rail and the tab bar
([consumer navigation](https://nalet.github.io/design-system/patterns/consumer-navigation/)).
The figures of this chapter were drawn before that and still draw the frame by
hand, and the frame stays chino's own until a change says otherwise (2.C11).

## 2.2 As deployed

This section says what the four apps' frames do as of 6 November 2026: the web
as the public demo showed it that day, on the same build as production, and the
apps as their code had them that day. The phone app, Android TV and the Samsung
TV are described from their code until screenshots of them are taken. The
Samsung TV app isn't released yet. The avatar, and where the Samsung TV puts it,
are described as they are built since 12 December 2026, with 3.C12, 3.C13 and
2.C16. So are the web's rail and its addresses (2.C2, 2.C6), the web's frame
on a phone held upright (2.C3), and the avatar's menu on the web and in the
phone app and the avatar's name for a screen reader there (2.C1, 2.C9). Zap in
the phone app is described as the app released today has it: the entry under
home's hero that the app's code had from 12 December 2026, with 4.C16 and
10.C1, was never released and is taken back on 13 December 2026. The figures
are older.

All four have the same frame today, the one the web has on a computer: the
views as icons alone in a rail down the left edge, with settings at its foot,
and a top bar with a search field, the bell and the avatar. Only a narrow phone
puts the views in tabs at the bottom instead.

### 2.2.1 The web

Figures 2.1 to 2.3 are screenshots of the web's home, which shows the frame
around the page. Figure 2.1 shows it on a computer.

![Figure 2.1: The web's frame as deployed on 6 November 2026, on a computer, at 1280 × 800](./img/home-asis-web-computer.webp)

Figure 2.1: The web's frame as deployed on 6 November 2026, on a computer, at
1280 × 800.

1. **Top left: the mark**, “>c”, the design system's chevron and the c of
   chino, in a square the height of the bar, without the product's name. It
   leads to home; its tooltip, and its name for screen readers, is “chino,
   home”.
2. **The side navigation** down the left edge, 80 px wide: home, movies, shows,
   watchlist and zap as icons alone, a house, a film strip, a television, a
   bookmark and a lightning bolt, each in a 48 px square. The current view,
   home, has its icon in blue and a blue bar on the line between the rail and
   the page; the lighter square shows only under the pointer. The views' names
   are their tooltips and what a screen reader says, lowercase: “home”,
   “movies”, “shows”, “watchlist”, “zap”, and the column is a navigation named
   “views”. The figure, taken before 2.C2 was built, shows the current view's
   icon on the lighter square, and no bar.
3. **Bottom left: settings**, a gear, pinned at the foot of the side
   navigation, named “settings”. Settings is a view like the others: while it
   is open, its gear is the current one.
4. **The search field** at the left of the top bar, up to 576 px wide and
   square, with the placeholder “Search movies, shows…”.
5. **Top right: the bell and the avatar.** The bell shows no count here; it
   has one only while something is unread. The avatar is a square with the
   account's initials, lowercase in the monospace face, dark on one of twelve
   colours ([chapter 3](./start.md)); the figure, taken before that was built,
   shows “DU”, blue on a grey square. It opens the menu of figure 2.4, and a
   screen reader names it “Alex Urban, user menu”.

Each view, and settings, has an address of its own, and the rail's items are
links to them, so a reload, a link or back brings the person to it. A title's
page, a person's page and the account page are shown
without the frame, with no top bar and no side navigation; their own back
arrow leads back.

Figure 2.2 shows the frame on a phone held upright.

![Figure 2.2: The web's frame as deployed on 6 November 2026, on a phone held upright, at 360 × 780](./img/home-asis-web-phone.webp)

Figure 2.2: The web's frame as deployed on 6 November 2026, on a phone held
upright, at 360 × 780.

1. **Top: chino**, led by the design system's chevron, which leads home, and
   the search icon, which opens the search field across the bar with a back
   arrow that closes it. Narrower than 768 px the bar is 56 px high. The
   figure, taken before 2.C3 was built, shows the field open in the bar, its
   placeholder cut off, “Search movies, sho”.
2. **Top right: the bell and the avatar**, as on a computer, the avatar
   28 px.
3. **The tabs** along the bottom, 56 px high: five icons alone, home, movies,
   shows, watchlist and zap, each an equal share of the width. The current
   one, home, is blue, with a blue bar on its top edge. Their names, lowercase,
   are only what a screen reader says. Settings is in the avatar's menu; the
   figure still shows it as a sixth tab.

Figure 2.3 shows the frame on a phone held sideways.

![Figure 2.3: The web's frame as deployed on 6 November 2026, on a phone held sideways, at 780 × 360](./img/home-asis-web-phone-landscape.webp)

Figure 2.3: The web's frame as deployed on 6 November 2026, on a phone held
sideways, at 780 × 360.

1. **Top: the logo and the search field**, as on a computer: from 768 px wide
   the web has the frame of figure 2.1, and a phone held sideways is 780 px
   wide.
2. **Left: home, movies, shows and watchlist**, with zap out of view below
   them. Where the views don't fit the side navigation's height, their column
   scrolls, and the current view is scrolled into view.
3. **Bottom left: settings**, pinned at the foot, where zap would be.

Figure 2.4 shows the avatar's menu open on a computer.

![Figure 2.4: The web's avatar menu as deployed on 6 November 2026, on a computer, at 1280 × 800](./img/avatar-menu-asis-web-computer.webp)

Figure 2.4: The web's avatar menu as deployed on 6 November 2026, on a
computer, at 1280 × 800.

1. **Top right: the avatar**, ringed in blue while the pointer is on it.
2. **The menu** under it, the design system's user menu, as figure 2.7 has
   it: who is signed in, the name and, quieter, the email address; then
   **account** and **settings**, each with its icon, in the monospace face;
   an addon's pages in a group of their own, where the server offers any
   ([chapter 19](./addons.md)); and **sign out** last, under a rule. account
   opens the account page ([chapter 16](./settings.md)) and settings the same
   view as the gear; sign out signs out at once, without asking, at the
   server's sign-in service too, which then sends the browser back to the
   site. The figure, taken before 2.C1 was built, shows account and sign out
   alone.

The menu closes with Esc, a click outside it or on the avatar, and Tab, and the
focus goes back to the avatar; a click outside only closes it. The arrow keys
move round its items, and Home and End go to the first and the last. Figure 2.5
shows it on a phone.

![Figure 2.5: The web's avatar menu as deployed on 6 November 2026, on a phone held upright, at 360 × 780](./img/avatar-menu-asis-web-phone.webp)

Figure 2.5: The web's avatar menu as deployed on 6 November 2026, on a phone
held upright, at 360 × 780.

1. **The menu** drops down under the avatar, as on a computer, with the same
   items, over the page and within the screen's width.

### 2.2.2 The phone app

The phone app has the web's frame, with downloads among the views. Upright,
narrower than 600 dp, its top bar holds an open search field, “Search movies,
shows…”, 42 dp high, then the bell and the avatar; there is no logo and no
product's name. Along the bottom, the tabs are icons alone, in the web's order:
home, movies, shows, watchlist, zap, downloads and settings. Downloads is there
only in the Android app, and only while the server offers downloads or
something is on the phone, so the iOS app has six tabs. The current tab's icon
is blue, and the tabs' names, “Home” to “Settings”, are only what a screen
reader says.

From 600 dp wide, measured on the window, the app has the web's computer frame:
an 80 dp rail at the left, the logo at its top, the tabs' icons in 48 dp
squares, settings pinned at its foot, and the same top bar, its search field
at most 576 dp wide; there are no tabs at the bottom. A phone held sideways,
some 780 × 360 dp, is wider than 600 dp, so it gets the rail; where the tabs
don't fit the rail's height, they scroll, and the open one is scrolled into
view.

The bell shows only while the server's notifications answer, and opens a screen
of its own; a screen reader calls it “Notices”, or “Notices, 2 unread”. The
avatar opens the web's menu under it, 4 dp under the bar, its right edge on
the avatar's: who is signed in, account and settings, an addon's pages, and
sign out under a rule. It closes with a tap outside it or on the avatar, with
Back and with Esc, and a screen reader names the avatar “Alex Urban, user
menu”. A screen opened from a tab, such as a title's
page, the account page or the notifications, covers the whole frame, tabs
included, and has its own top: a back arrow and its name, or on a title's page
back, home and cast. Settings and zap are tabs, so they keep the frame; the
player covers it. Without a connection the app opens on downloads, and the zap
tab stays and says “Nothing to zap right now” ([chapter 10](./zap.md)).

### 2.2.3 Android TV

Android TV has the web's computer frame, and nothing in it opens: a rail at the
left, 80 dp wide and always as narrow, with the logo at its top, then home,
movies, shows, watchlist and zap as icons alone, and settings at its foot; and a
top bar right of the rail with a search field, “Search movies, shows…”, that
opens the search screen, then the bell with its count and the avatar, a square.
A screen reader names the rail's items “Home”, “Movies”, “Series”, “Watchlist”,
“Zap” and “Settings”: shows is “Series” there, though its screen is headed
“shows”. The bell is “Notices”, or “Notices, 2 unread”.

Left from a screen's first column moves the focus into the rail, onto the
current view's item, and right moves it back. A focused item has the focus ring
outside it and grows by 5 %; the current view's icon is blue on a lighter
square. The avatar opens who's watching ([chapter 3](./start.md)). A title's
page, the player, zap and delete account have no rail and no top bar; a
person's page has both. The frame keeps no safe area: the rail starts at the
screen's left edge and the bar at its top, and only the player and zap keep to
the safe area.

### 2.2.4 Samsung TV

The Samsung TV app has the same frame: a narrow rail at the left with the logo,
home, movies, shows, watchlist and zap as icons alone, and settings at its foot,
named for a screen reader “Home”, “Movies”, “Series”, “Watchlist”, “Zap” and
“Settings”; and a top bar with a search field, “Search movies, shows…”, that
opens the search screen, and at the bar's right end the bell with its count and
the avatar alone, a square with the initials, without the account's name beside
it; the name is what a screen reader says of it. The rail
never opens. The arrow keys move the focus to the nearest item in their
direction, into the rail and out of it, and nothing remembers where the focus
was; a focused item has the blue ring outside it and doesn't grow. The avatar
opens settings. A title's page, the player, zap and delete account have no
frame, and the frame keeps no safe area.

### 2.2.5 Feature by feature

The table compares the four frames feature by feature. “—” is a feature the app
doesn't have.

| Feature | Web | Phone app | Android TV | Samsung TV |
|---|---|---|---|---|
| The views | a side navigation down the left edge, 80 px wide; narrower than 768 px, tabs at the bottom | tabs at the bottom; from 600 dp wide, a rail down the left edge, 80 dp wide | a rail down the left edge, 80 dp wide, always as narrow | a rail down the left edge, always as narrow |
| Their order | home, movies, shows, watchlist, zap, then settings; on a phone the five tabs, without settings | home, movies, shows, watchlist, zap, downloads, then settings | home, movies, shows, watchlist, zap, then settings | as on Android TV |
| A view in the navigation | its icon alone; its name a tooltip and what a screen reader says, “home”; on a phone, “home” for a screen reader alone | its icon alone; its name only for a screen reader | its icon alone; for a screen reader “Home”, and “Series” for shows | as on Android TV |
| The current view | its icon blue, with a blue bar on the line between the rail and the page, and the lighter square only under the pointer; on a phone, its icon blue with a blue bar on its top edge | its icon blue on a lighter square; on a phone, its icon blue | the same | the same |
| Settings | a gear at the foot of the side navigation, and in the avatar's menu; on a phone, in the avatar's menu alone | the last tab, or the foot of the rail, and in the avatar's menu | at the foot of the rail | at the foot of the rail, and behind the avatar |
| Zap | a view; on a phone, the fifth tab | a tab, between watchlist and downloads; without a connection it stays and says “Nothing to zap right now” | a view | a view |
| Downloads | — | Android only: a tab while the server offers downloads or something is on the phone | — | — |
| The product's name | the mark, “>c”, at the top of the side navigation; on a phone, chino led by the chevron, in the bar | none; the logo at the top of the rail | the logo at the top of the rail | the logo at the top of the rail |
| The top bar | the search field, the bell and the avatar, 64 px high; on a phone, chino, the search icon, the bell and the avatar, 56 px high | the same, 64 dp high, its field 42 dp | the search field, the bell and the avatar, right of the rail | the same |
| The search | a square field, “Search movies, shows…”, with suggestions under it as the person types; on a phone, an icon that opens it across the bar | a field, “Search movies, shows…”; the results take the page while it holds words | a field, “Search movies, shows…”, that opens the search screen | as on Android TV |
| The bell | its count, “99+” past 99; a panel under it; for a screen reader “Notices”, “Notices, 2 unread” | there only while the server's notifications answer; a screen of its own; “Notices, 2 unread” | there once the notifications answer; a screen of its own; “Notices, 2 unread” | there only while the notifications answer; a screen of its own; “Notices, 2 unread” |
| What the avatar opens | a menu with who is signed in, account, settings, an addon's pages and sign out | the same menu | who's watching | settings |
| The avatar for a screen reader | “Alex Urban, user menu” | the same | no name of its own | the account's name |
| The avatar's menu | the name and the email address, account and settings, an addon's pages, sign out under a rule; Esc, a click outside, the avatar or Tab closes it, the focus back on the avatar; the arrow keys go round it | the same; a tap outside or on the avatar, Back or Esc closes it | — | — |
| A phone held sideways | from 768 px wide, the computer's frame; the views scroll in their column, zap out of view | from 600 dp wide, the rail; the tabs scroll in it | — | — |
| A screen opened from a view | a title's page, a person's page and the account page without the frame, each with its own back arrow | covers the frame, tabs included, with its own top | a title's page without the frame; a person's page and the account page in it | a title's page without the frame |
| Screens without the frame | the player, and the screens above | the player, and every screen opened from a tab | the player, zap, a title's page, delete account | the player, zap, a title's page, delete account |
| Zap and the frame | in the frame | in the frame: the top bar and the tabs stay | without the frame | without the frame |
| The rail opening | — | — | never; it has no names | never; it has no names |
| The focus into the rail | — | — | left from a screen's first column, onto the current view; right goes back | the arrow keys, to the nearest item |
| A focused item in the rail | — | — | the focus ring outside it, 5 % larger | the blue ring outside it; nothing grows |
| The safe area | — | — | none for the frame; the player and zap keep 48 × 27 dp | none |
| A view's address | each view, settings and the search. A title's page, a person's page, the account, the player and a trailer each have one of their own | — | — | — |
| The app's language | English alone; the page says so | English alone; on Android only English resources are built in | English alone | English alone; the page says so |
| A card for the keyboard | a click on the card opens the title; the card's menu button is its only stop for the Tab key | — | — | — |
| The window's title | “chino” on every screen | — | — | — |
| Where the focus is, for a screen reader | on the control, as the browser has it | on the control, as the phone has it | on the control, as the TV has it | nowhere: the app marks its focused control itself and gives none the browser's focus |
| Less motion | honoured by the hero, the picture's layers, the subtitle line and one menu | no setting read by the app | no setting read by the app | no setting read |

## 2.3 The frame on a computer

Figure 2.6 shows the frame on a computer, with movies as the current view. It
is the web's frame as it is built today (figure 2.1): the views as icons alone
in a rail down the left edge, and a top bar with the search, the bell and the
avatar. The target keeps it and changes two things, how the current view is
marked and how the rail and its items are named (2.C2), both built; each view
also gets an address of its own (2.C6).

![Figure 2.6: The frame on a computer, at 1280 × 800](./img/frame-computer.png)

Figure 2.6: The frame on a computer, at 1280 × 800.

1. **The mark**, “>c”: the design system's chevron and the c of chino, in the
   bar's first cell, over the rail. It leads to home; its tooltip, and its name
   for screen readers, is “chino, home”.
2. **The rail**, 80 px wide, down the left edge: the five views, home, movies,
   shows, watchlist and zap, as icons alone, each in a 48 px square: a house, a
   film strip, a television, a bookmark and a lightning bolt. A view's name,
   lowercase, is its tooltip and what a screen reader says: “home”, “movies”,
   “shows”, “watchlist”, “zap”.
3. **The current view**: its icon blue, and a blue bar, 2 px wide and as high
   as the item, on the line between the rail and the page, over the last 2 px
   of the rail's rule, so it never shows by colour alone. No square lies under
   it at rest: the lighter square is the pointer's, over any item, the current
   one too, which stays blue. A screen reader says it is the current page.
4. **settings**, a gear, pinned at the rail's foot, apart from the views, and
   named “settings” in the same way. While settings is open, the gear is the
   current one. The avatar's menu has settings as well (figure 2.7).
5. **The search**, the design system's search field, up to 576 px wide, at
   the start of the bar, right after the mark, as built, and the only search
   in the product. The design system places a search by the frame around it:
   where a rail says where people are, the start of the bar is free and the
   search leads it; in the portal, where the start of the bar holds the
   product's and the app's name, the search sits just before the bell
   ([the portal's home page](../portal/home.md)). On a phone both are the same,
   an icon before the bell. Its placeholder says
   what it finds: “search movies, shows and people…”. Typing in it shows the
   results ([chapter 9](./search.md)).
6. **The bell.** Its number counts the notifications the person hasn't read;
   with none unread, the number goes. The bell opens the notifications
   ([chapter 15](./notifications.md)).
7. **The avatar**: a square with the person's initials, dark on one of twelve
   colours ([chapter 3](./start.md)). It opens the menu of figure 2.7.

The page takes the rest, beside the rail and under the bar. The rail is
chino's own, drawn on the design system's colours and sizes. It looks like the
side navigation of the design system's
[app navigation](https://nalet.github.io/design-system/patterns/app-navigation/)
shrunk to its icons, and marks the current view the way that one does, with a
blue bar on its edge toward the page. The mark's chevron and the search field
are the design system's. For screen readers the rail is a navigation named
“views”, and each of its items is a link named after its view, its icon left
unread.

On every screen, the current view's bar lies on the edge of the navigation
that faces the content it opens: on the rail's edge toward the page, on a
computer, on a phone held sideways (section 2.4.2) and on a TV (section 2.5),
and on the top edge of the phone's tabs, which faces the page above them
(section 2.4.1). With the keyboard, the focused item of the rail has the focus
ring, 2 px of cyan with a 2 px gap around the item's square, and the bar stays
where it is. A rail too low for its views scrolls, and keeps 4 px of room at
its ends, so a ring is never cut off. In forced colours the rail's rule is a
border, and the bar takes the colour the system gives what is selected.

Every screen but the player keeps the frame: a title's page, a person's page,
settings and the account page open beside the rail and under the bar. A screen
that isn't one of the views, such as a title's page or the account page, marks
none of them as current. Each view, and settings, has an address of its own,
so a reload, a link or the browser's back brings the person back to it, as the
design system's app navigation has it.

This frame is for a computer and a tablet, a screen or a window 600 dp or more
on its short side, and for a TV, at a TV's size (section 2.5). A screen
smaller than that, a phone held either way, has the phone's frame of section
2.4. In a narrower window the search field gets
narrower, and in a wide one it grows to 576 px at most; in a window too low for
the whole rail, the views scroll in their column, with the current one
scrolled into view, and settings stays at the foot. All three are as the web
has them today.

Figure 2.7 shows the avatar's menu open, as the design system's top bar draws
its user menu.

![Figure 2.7: The avatar's menu, on a computer](./img/frame-menu-computer.png)

Figure 2.7: The avatar's menu, on a computer.

1. **Who is signed in**: the person's name and, quieter, their email address,
   at the top of the menu.
2. **account** and **settings**, items of the design system's menu, each with
   its icon. They open the screens of [chapter 16](./settings.md). settings
   opens the same screen as the gear at the rail's foot: the design system's
   user menu is the same in every product, and has settings in it.
3. **sign out**, last and set apart under a rule, so nobody presses it by
   accident. It signs out of this server, as chapter 16 describes.

The menu opens under the avatar, its right edge on the avatar's. It closes with
Esc, a click outside it, or a second click on the avatar, and the focus goes
back to the avatar. The arrow keys move between its items. In the phone app
the menu has **downloads** as well, right under account, because only the
phone keeps titles to watch offline (figure 2.9). **help** joins it between
settings and sign out once there is a guide for the people watching (2.C10).

## 2.4 The frame on a phone

The phone has a frame of its own, held upright and held sideways. Figure 2.8
shows it upright and figure 2.10 sideways; section 2.4.3 says what happens when
the phone is turned.

### 2.4.1 Held upright

The bar keeps what every screen needs, and the views move to tabs at the
bottom, in reach of a thumb.

![Figure 2.8: The frame on a phone held upright, at 360 × 780 dp](./img/frame-phone.png)

Figure 2.8: The frame on a phone held upright, at 360 × 780 dp.

1. **The product's name**, chino, led by the design system's chevron. It leads
   to home, as the mark “>c” does on a computer.
2. **The search** is an icon. It opens the design system's search field across
   the whole width of the bar, with the keyboard ([chapter 9](./search.md)).
3. **The bell**, as on a computer. On a phone it opens a screen of its own.
4. **The avatar**, as on a computer. Its menu is the one of figure 2.7 and
   opens under it in the same way, within the screen's width; in the phone app
   it has downloads as well (figure 2.9).
5. **The tabs**: home, movies, shows, watchlist and zap, the computer's five
   views in the same order, in the app as on the web. Each is its icon alone,
   as the apps have them today; a tab's name is what a screen reader says. The
   current tab is blue, with a blue bar on its top edge, the edge toward the
   page (section 2.3), so it doesn't show by colour alone. Zap is a tab like the others and opens inside the bar and the
   tabs ([chapter 10](./zap.md)).

The bar and the tabs are 56 dp high each and the avatar is 28 dp, as the figure
draws them; everything in them that can be touched answers on 48 dp at least.

A screen opened from a view, such as settings or a title's page, shows a back
arrow and its name in place of the bar. The tabs stay. Without a connection the
phone app leaves zap's tab out, and has four ([chapter 10](./zap.md)).

The frame's views are the same on every device, so downloads, which only the
phone app has, are no tab: they are an item in the avatar's menu, as figure 2.9
shows.

![Figure 2.9: The avatar's menu in the phone app, on a phone held upright, at 360 × 780 dp](./img/frame-menu-phone.png)

Figure 2.9: The avatar's menu in the phone app, on a phone held upright, at
360 × 780 dp.

1. **The avatar**, with its menu open under it, the menu's right edge on the
   avatar's, within the screen's width.
2. **downloads**, an item of the design system's menu with its icon, right
   under account: it opens the downloads screen, with a back arrow and its
   name, “downloads”, in place of the bar ([chapter 13](./downloads.md)). The
   item is there while the server offers downloads or something is on the
   phone; the web has none, and the iOS app none until it keeps downloads
   (13.C6).
3. **sign out**, last and set apart under a rule, as in figure 2.7. The menu
   reads account, downloads, settings, and sign out under its rule.

### 2.4.2 Held sideways

A phone held sideways is wide but low. Its frame keeps the phone's parts where
the person knows them and gives the page the height, as figure 2.10 shows. The
numbers mark what differs from figure 2.8.

![Figure 2.10: The frame on a phone held sideways, at 780 × 360 dp](./img/frame-sideways-phone.png)

Figure 2.10: The frame on a phone held sideways, at 780 × 360 dp.

1. **The tabs**, as a rail down the left edge, 80 dp wide, each tab 48 dp, as the
   computer's rail: the same five tabs in the
   same order, each its icon alone.
2. **The current tab** is blue, with a blue bar on the rail's edge toward
   the page, as on a computer (section 2.3).
3. **The bar**, 48 dp high instead of 56, with the product's name, the search
   icon, the bell and the avatar, as upright.
4. **The page** takes the rest: the whole height under the bar.

This is the target for a phone held sideways: turned, a phone keeps the phone's
frame, however wide it is, because the frame follows the screen's short side,
not its width (section 2.3). Its rail looks like the computer's (figure 2.6),
but it is the phone's tabs moved to the side, and nothing else: no mark at its
top and no settings at its foot, because the product's name stays in the bar
and settings, and the phone app's downloads, in the avatar's menu, as
upright. The web held sideways has the
same rail. The rail and the bar keep clear of
the camera's cutout and of the phone's navigation bar, on whichever side they
are. A screen opened from a view shows its back arrow and its name in the
slimmer bar, and the rail stays.

Today's apps go by the width instead: the phone app from 600 dp and the web
from 768 px take the computer's frame, so a phone held sideways gets the
computer's rail, with the logo at its top and settings at its foot, beside the
full bar, and the views scroll in it where they don't fit (figure 2.3 and
section 2.2.2).

### 2.4.3 Turning the phone

The frame turns with the phone, and turning it never loses the person's place:
the current tab stays current, a screen opened from a view keeps its back arrow
and its name, and the page stays as it was, scrolled where it was, its filters
set, a menu that was open still open. Turned sideways, the tabs move from the
foot of the screen to the rail at the left and the bar becomes slimmer; turned
upright again, they go back.

## 2.5 The frame on a TV

A TV has the computer's frame (section 2.3): the rail of views down the left
edge, with settings at its foot, and the top bar with the search field, the
bell and the avatar. Figure 2.11 shows it at a TV's size, with movies as the
current view and the focus moved into the rail. The numbers 1 to 7 are those of
figure 2.6; what a TV adds is the focus, the safe area and what the avatar
opens.

![Figure 2.11: The frame on a TV, at 960 × 540 dp](./img/frame-tv.png)

Figure 2.11: The frame on a TV, at 960 × 540 dp.

1. **The mark**, “>c”, in the bar's first cell, over the rail, as on a
   computer. It takes no focus on a TV: home is the first item under it.
2. **The rail**, 80 dp wide: home, movies, shows, watchlist and zap, as icons
   alone, each in a 48 dp square, as on a computer. It never opens and shows
   no names; a view's name, lowercase, is what a screen reader says.
3. **The current view and the focus.** The current view is marked as on a
   computer: its icon blue, and a blue bar, 4 dp wide at a TV's size, on the
   rail's edge toward the page, with no lighter square, so the person knows
   where they are while the focus is on the page. Left from the page's first column moves the focus into the
   rail, onto the current view; up and down move between the items, OK opens
   one, and right, or back, puts the focus back on the page where it was. The
   focused item has the design system's
   [TV focus](https://nalet.github.io/design-system/patterns/tv-focus/): the
   ring outside it, and 5 % growth. The current view, focused, looks like any
   focused item and stays blue, and its bar stays where it is.
4. **settings**, a gear, at the rail's foot, as on a computer. On a TV it is
   the way to settings, because the avatar opens who's watching there.
5. **The search field**, at the start of the bar, with the placeholder
   “search movies, shows and people…”. Up from the page's first row moves the
   focus into the bar. OK on the field opens search, with the TV's keyboard
   in the page ([chapter 9](./search.md)); while it shows, no view in the rail
   is current.
6. **The bell**, with its count as on a computer. On a TV it opens a screen of
   its own ([chapter 15](./notifications.md)). Not built yet: while something plays
   on another of the person's devices, a button before the bell says what and
   where ([chapter 14](./casting.md), section 14.7.5).
7. **The avatar**, a square with the person's initials, as on a computer
   ([chapter 3](./start.md)). On a TV it opens who's watching, to switch to
   another account on this TV, and a screen reader names it by the account's
   name, “Alex Urban” (2.C9).
8. **The page**, right of the rail and under the bar. Everything that matters
   stays inside the TV's safe area, the dashed outline: 48 dp from the left and
   right edges and 27 dp from the top and bottom, as the design system's TV
   focus sets out. The items of the rail and of the bar keep inside it too: the
   bar, 64 dp high, starts at the safe area's top edge and the rail at its left
   edge, and only their backgrounds run to the screen's edges. Artwork may run
   to the edge as well.

The TV has no pointer, so nothing in the frame has a tooltip, and left and
right move between the bar's search field, the bell and the avatar. Every
screen but the player and zap keeps the frame (2.C5). Both TV apps have this
frame today (sections 2.2.3 and 2.2.4). Where they differ from this section,
it is a change: the safe area is 2.C8, the rest 2.C17. The TV figures of the
chapters after this one were drawn for 2.C7, before it was withdrawn, and still
draw its one rail, with the avatar, the search and the bell in it and no top
bar; around their pages, the frame is the one of this section.

## 2.6 Words, screen readers and text size

What this section sets out holds for every screen of chino, in every chapter.
[ADR-0023](../../docs/adr/0023-languages-and-accessibility.md) has the reasons.

### 2.6.1 Words

Every text an app shows, and every name a screen reader says, comes from the
message catalogue by its key: one file a language, the same keys in all four
apps. No text is typed into a screen's code. The catalogue's English is this
specification's: each chapter's Words section, and [chapter 18](./words.md).
English and German ship, complete, and a further language is one more file.

- **The app speaks the person's language**: the language chosen in settings
  ([chapter 16](./settings.md)), else the first of the device's languages the
  app has, else English. Before anyone is signed in it is the device's. On the
  web and on a Samsung TV the page says which language it is in.
- **A text is whole.** A sentence is never put together from parts, and one
  that counts has a form for each number the language tells apart: “1 title”,
  “4 titles”. Where a sentence names the device, each device has its own
  sentence: “from this phone”, “from this tablet”, “from this TV”.
- **Numbers and dates follow the language.** “2,500” in English is “2.500” in
  German, and “12.4 GB” is “12,4 GB”. A date is written as the language writes
  it, in lowercase where it stands in the monospace voice.
- **Names from the library.** A language, a script and a country have the name
  the device gives them in the app's language, the language first and its
  region or script in brackets ([chapter 18](./words.md)). A genre the
  message catalogue knows has its name from there; any other shows as the
  library has it. A title's name and description, a person's name and a list's
  name are the library's, and are not translated.
- **Two voices in every language**, as the design system's
  [content and voice](https://nalet.github.io/design-system/foundations/content-voice/)
  has them: the monospace voice in lowercase, a name inside it with its
  capitals; sentences by the language's own rules, in German with a capital
  for every noun.

### 2.6.2 Screen readers and the keyboard

Every screen, in every state, can be used with the device's screen reader:
TalkBack on an Android phone and on Android TV, VoiceOver on an iPhone and an
iPad, the voice guide on a Samsung TV, and a screen reader in the browser on
the web. The level is the design system's
[accessibility](https://nalet.github.io/design-system/foundations/accessibility/)
baseline, WCAG 2.2 at level AA; the phone and TV apps meet its criteria as far
as they apply to an app.

- **Every control has a name, a kind and a state.** A control with words is
  named by its words. One that is an icon alone has the name its chapter's
  Words give it, and the name says what it acts on: “actions for Sintel”. The
  screen reader also says what kind of control it is, and whether it is on,
  open, current or busy. A poster is named by its title; a picture that only
  decorates is passed over.
- **The order of focus is the order of reading**: the frame first, then the
  page from its heading down. A layer that opens, a menu, a dialog or a panel,
  takes the focus and keeps it until it closes; then the focus is back on what
  opened it.
- **What changes away from the focus is said**: that a screen is loading, how
  many results a search has ([chapter 9](./search.md)), a toast, a banner that
  appears.
- **On the web, a keyboard alone does everything.** Tab reaches every control
  in the order of reading, and nothing holds it. Its first stop on every
  screen is **skip to content**, which shows while it has the focus and moves
  the focus past the bar and the rail. Whatever opens something is a link or a
  button: a card is a link to its title. Enter and Space press, the arrow keys
  move inside a group, and Esc closes the layer on top. The focus always
  shows, in the design system's outline, and is never hidden under the bar.
  The window's title names the screen and then the product: “movies · chino”,
  “Sintel · chino”.
- **On a TV, the remote does everything**, as each chapter's TV section sets
  out. The control with the focus is the one the screen reader says: its name,
  its kind and its state.

Each repository checks this by program with every change, and a person walks a
changed chapter's screens with the screen reader before the change is verified
([ADR-0023](../../docs/adr/0023-languages-and-accessibility.md), part 7).

### 2.6.3 Text size and motion

- **Text follows the device's text size**, up to 200 %: on a phone and on
  Android TV the size set in the device's settings, on the web the browser's
  zoom, down to a window 320 px wide. Every text stays whole and every control
  can still be used: a line wraps and its row grows, and nothing overlaps or
  is cut off. A Samsung TV gives an app no text size to follow.
- **Motion follows the device.** Where the device asks for less motion,
  nothing moves on its way: a change shows its end state at once. That holds
  for the hero's change of title ([chapter 4](./home.md)), a menu, a panel,
  the growth of a focused card, and zap's change of card
  ([chapter 10](./zap.md)). A film that plays is not motion in this
  sense.
- **Subtitles take the look set on the device**, as
  [chapter 12](./subtitles.md) sets out.

## 2.7 Changes

Every difference between section 2.2 and the target is one change in the
table. A change names the apps it is built in, what they do today and the
target, with the figure or the section that sets it out; it is built as its row
says, and nothing else changes with it. Each change starts as proposed; once the
owner approves it, it is built, one change at a time. A target that starts with
“Recommended” was an open decision. The bell's count, its name and what it
opens belong to [chapter 15](./notifications.md), what the search finds and its
words to [chapter 9](./search.md), the avatar's look to
[chapter 3](./start.md), and what settings and the account page hold to
[chapter 16](./settings.md).

| No. | Change | Apps | Today | Target | Status |
|---|---|---|---|---|---|
| 2.C1 | The avatar's menu, with settings in it | Web, Phone app | Web: **account** and **sign out**, without the name or the email address and without settings; it closes only with a click outside it or on the avatar, and on a phone it drops down under the avatar. Phone app: no menu; the avatar opens the account page | figure 2.7: one sheet under the avatar, its right edge on the avatar's: the name and, quieter, the email address, then account and settings, items of the design system's menu, and sign out set apart under a rule; the header and the rule are built on the design system's tokens around its menu's items, as figure 2.7 draws them by hand (since 0.5.0 the design system has a user menu of its own, `UserMenu`, with both; the frame stays chino's own, 2.C11); Esc, a click outside it or on the avatar closes it, the focus back on the avatar; the arrow keys move between its items; on a phone the same menu opens under the avatar (section 2.4.1); on a computer settings stays at the rail's foot as well (2.C2). Built before 2.C3, which takes settings out of the phone's tabs | built |
| 2.C2 | The computer's rail: the current view's bar, and the names lowercase | Web | the views as icons alone in a side navigation down the left edge, 80 px wide, with the logo at its top, “>c” in the monospace face with the “>” in blue, and settings, a gear, at its foot (figure 2.1); the current view's icon blue on a lighter square, so it shows by colour alone; the names capitalised as tooltips and for screen readers, “Home” to “Settings”; the logo's tooltip “Chino — Home” and its name for screen readers “Chino”; the views' column a navigation without a name | figure 2.6: the rail as it is built, with these changes: the current view keeps its blue icon and gets a blue bar, 2 px wide and as high as the item, on the line between the rail and the page, over the rail's rule, and no lighter square at rest, the lighter square the pointer's alone, over the current view too; the focused item the focus ring, 2 px of cyan with a 2 px gap around its square, the bar staying where it is; a rail too low for its views keeps 4 px of room at its ends, so a ring is never cut off; in forced colours the rail's rule a border and the bar in the colour of what is selected (section 2.3); the names lowercase as tooltips and for screen readers, “home”, “movies”, “shows”, “watchlist”, “zap” and “settings”, the rail a navigation named “views”; the mark “>c”, drawn with the design system's chevron, leads home as today, its tooltip and its name for screen readers “chino, home”. Stays as deployed: the rail's 80 px, its 48 px squares, the icons and their order, settings pinned at the foot and current while it is open, the current view told to screen readers as the current page, the column scrolling where the views don't fit its height, the mark in the cell over the rail, and the top bar beside it, with the search field at its start, up to 576 px wide, the bell and the avatar. Rewritten on 14 December 2026 and approved by the owner the same day: the target was the blue icon on the lighter square with the bar on the square's left edge, as first built; the bar now lies on the rail's edge toward the page, as on every screen (section 2.3) | built |
| 2.C3 | The phone's frame held upright: the bar and five tabs | Web, Phone app | Web: the bar a search field, the bell and the avatar, without the product's name; six tabs, icons alone, zap fifth and settings sixth. Phone app: the same bar; seven tabs on Android and six on iOS, icons alone, zap and settings among them; on Android downloads is left out where the server offers none and nothing is on the phone | figures 2.8 and 2.9: chino led by the design system's chevron, the search icon, the bell and the avatar in the bar; five tabs, in the app as on the web: home, movies, shows, watchlist and zap, each its icon alone, as today, and named for a screen reader, the current one blue with a blue bar on its top edge; zap a tab, opening inside the bar and the tabs ([chapter 10](./zap.md), 10.C1); no downloads tab: in the phone app downloads is an item of the avatar's menu, right under account, with its icon, there while the server offers downloads or something is on the phone, none on iOS until 13.C6, opening the downloads screen with a back arrow and its name in place of the bar ([chapter 13](./downloads.md)); settings in the avatar's menu (2.C1); without a connection the phone app leaves zap's tab out (10.C21). Rewritten 13 December 2026: the tabs were home, movies, shows, watchlist and downloads, with zap from home in the phone app (4.C16, withdrawn) | approved |
| 2.C4 | The phone's frame held sideways | Web, Phone app | by the width: the web from 768 px wide has the computer's frame, its views scrolling in their column on a phone held sideways (figure 2.3); the phone app from 600 dp wide, measured on the window, has an 80 dp rail with the logo, the tabs' icons and settings at its foot, under the upright bar | by the short side: a screen or a window less than 600 dp on its short side has the phone's frame held either way, sideways the tabs as a 80 dp rail at the left, icons alone, the same five views as upright, and the bar 48 dp high (figure 2.10); 600 dp and more, the computer's frame (section 2.3) | approved |
| 2.C5 | Every screen in the frame, but the player and zap | Web, Phone app, Android TV, Samsung TV | Web: a title's page, a person's page and the account page without the frame; since 14 December 2026 settings, an addon's page and the notifications show on a phone the back arrow and their name in place of the bar, the tabs staying, as the target has it. Phone app: every screen opened from a tab covers the frame, tabs included, with its own top; zap keeps the top bar and the tabs. Android TV, Samsung TV: a title's page has no rail and no bar | every screen inside the frame except the player, and except zap on a TV; on a phone, a screen opened from a view has a back arrow and its name in place of the bar, and the tabs stay (section 2.4.1). This change builds the frame's part and the account page; the screens with a change of their own follow it: a title's page 6.C1, a person's page 7.C1 and the phone app's notifications 15.C5 | approved |
| 2.C6 | Web: an address for every view | Web | only the watchlist and the search have an address of their own; a reload on movies, shows, zap or settings opens home | each view and settings with its own address, the rail's items links to them, so a reload, a link or back brings the person to it (section 2.3) | built |
| 2.C7 | The TV's rail holds the frame, and opens | Android TV, Samsung TV | a rail of icons alone, with the logo at its top, the five views and settings at its foot, which never opens, and a top bar with the search field, the bell and the avatar; shows named “Series” for a screen reader. Android TV: a focused item has the ring outside it, 5 % larger. Samsung TV: the arrow keys move to the nearest item, and the avatar opens settings | withdrawn on 13 December 2026: a TV has the computer's frame (section 2.5, figure 2.11), the rail of views with settings at its foot, icons alone, which never opens, and the top bar with the search field, the bell and the avatar. The product has one design of its own on every device, and one frame wherever the screen has room for it (section 2.1). Built on Android TV, this change made the product look different on a TV than on the web and the phone; that build is taken back. The Samsung TV app never had it. What the TV apps still do otherwise is 2.C8 and 2.C17 | withdrawn |
| 2.C8 | The TV keeps to the safe area | Android TV, Samsung TV | the rail starts at the screen's left edge and the bar at its top; Android TV keeps the safe area only in the player and zap, the Samsung TV nowhere | everything that matters inside the safe area, 48 dp from the left and right edges and 27 dp from the top and bottom, the items of the rail and of the bar too: the bar starts at the safe area's top edge and the rail at its left edge, and only their backgrounds, and artwork, run to the screen's edges (figure 2.11, part 8) | approved |
| 2.C9 | The avatar's name for a screen reader | Web, Phone app, Android TV, Samsung TV | Web: the button “Account”, the initials inside it named by the account's name. Phone app, Android TV: no name of its own. Samsung TV: the account's name | “Alex Urban, user menu” on a computer and a phone; on a TV the account's name, “Alex Urban” (section 2.8) | approved |
| 2.C10 | help in the avatar's menu | Web, Phone app | no help | Recommended: help between settings and sign out, as the design system's top bar has it, once there is a guide for the people watching; until then none, so the menu never offers something with nothing behind it | approved |
| 2.C11 | The apps take the design system's components | Web, Phone app, Android TV, Samsung TV | Web: its own controls, built by hand on Tailwind, with the design system's colours and faces copied into its Tailwind setup. Phone app, Android TV, Samsung TV: their own controls in the design system's colours | Web: the package `@nalet/design-system` 0.5.0, its stylesheet and its components for every part the table in [section 1.5](./README.md) lists: the version its figures are drawn on. The web is a page of its own, opened in a tab of its own and hosted in no shell, so it shares no copy with the portal and need not be on the portal's version ([the home page](../portal/home.md), H.C21); it takes a newer one with a change of its own, its figures drawn again. Phone app, Android TV, Samsung TV: those parts drawn as the package draws them, in its sizes and states. The frame of this chapter stays chino's own; the top bar, the rail and the tab bar the package has since 0.5.0 are not taken with this change (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05) | approved |
| 2.C12 | The search just before the bell | Web | the search field at the left of the top bar, right after the mark, up to 576 px wide | withdrawn on 14 November 2026: the search stays at the start of the bar, as built (figure 2.6). The design system places a search by its frame: it leads the bar where a rail says where people are, and sits just before the bell in the portal | withdrawn |
| 2.C13 | Every text from the message catalogue | Web, Phone app, Android TV, Samsung TV | no app has a message catalogue, and each is in English whatever the device's language: Web about 350 texts typed into its screens and its library's constants; Phone app about 370 typed into its code and one string resource, its Android build keeping English resources alone; Android TV 24 string resources and about 275 texts typed; Samsung TV about 240 typed; each app makes its plurals by hand and has its own English lists of months and of language names | section 2.6.1 and [ADR-0023](../../docs/adr/0023-languages-and-accessibility.md), parts 1, 2 and 5: every text the app shows or a screen reader says comes from the message catalogue by its key, in the generated file `scripts/words.py export` writes into the repository (Web, Samsung TV: `src/words/`, compiled by the build; Android TV: `res/values/strings.xml` and one for each language; Phone app: `composeResources/values/strings.xml` and one for each language, for Android and iOS, the languages named in the iOS app's property list, and the Android build's resource filter naming the shipped languages instead of English alone); plurals by the language's rule, numbers and dates by the platform's formats in the app's language, a language and a country by the device's name for it; the web's and the Samsung TV's page says its language in `lang`; a test in the repository fails on a text typed into a screen's code. The texts move as they are: a chapter's change brings its new words. Built once the message catalogue and its check are in this repository | approved |
| 2.C14 | Every screen works with the device's screen reader, and on the web with a keyboard | Web, Phone app, Android TV, Samsung TV | no app was tried with a screen reader. Web: a poster card opens its title by pointer alone, as it is neither a link nor a button; the search field has no name but its placeholder; the window's title is “chino” on every screen; the report dialog is no dialog to a screen reader and keeps no focus. Phone app: the avatar has no name; nothing was looked at on iOS. Android TV: the avatar has no name. Samsung TV: the app keeps its own focus as a mark on the page, gives no control the browser's focus and draws its controls as plain blocks, so the TV's voice guide has nothing to follow | section 2.6.2 and ADR-0023, parts 6 and 7: on every screen and in every state each control has a name, a kind and a state, the order of focus is the order of reading, what changes away from the focus is said, and every action can be done with TalkBack (Phone app, Android TV), VoiceOver (Phone app on iOS), the voice guide (Samsung TV) and, on the Web, a screen reader in the browser and a keyboard alone: **skip to content** as the Tab key's first stop, a link or a button for whatever opens something, Esc closing the layer on top with the focus back where it was, and a window's title that names the screen, “movies · chino”. Samsung TV: the control with the app's focus also has the browser's focus, a kind and its name. Each repository gets the program's check: Web, Samsung TV the accessibility checker and the keys on every page and state; Phone app, Android TV a test of every screen's names, kinds and states. A changed chapter's screens are walked with the screen reader before the change is verified. The single names stay with their changes (2.C2, 2.C9, 9.C14, 11.C18) | approved |
| 2.C15 | Text follows the device's text size, and motion the device's setting | Web, Phone app, Android TV, Samsung TV | no app was tried at a larger text size. Web: its sizes follow the browser's text size and zoom; less motion is honoured by the hero, the picture's layers, the subtitle line and one menu, and by nothing else. Phone app: its sizes follow the phone's text size, in boxes of a fixed height in places; its code reads no setting for less motion. Android TV: its sizes follow the TV's text scale; its code reads no setting for less motion. Samsung TV: a fixed size, and no setting read | section 2.6.3 and ADR-0023, part 6: at a text size of 200 % (Web: the browser's zoom, down to a window 320 px wide; Phone app, Android TV: the device's setting) every text is whole and every control can be used: a line wraps, its row grows, nothing overlaps or is cut off; where the device asks for less motion nothing moves on its way, and a change shows its end state at once (Web, Samsung TV: the browser engine's setting, where it has one; Phone app, Android TV: the system's). A Samsung TV has no text size to follow | approved |
| 2.C16 | Samsung TV: the avatar alone, at the bar's right end | Samsung TV | the account's name written beside the avatar in the top bar, in no other app; the bell and the avatar right after the search field, in the middle of the bar | the avatar alone, the bell before it, at the bar's right end, as on the web and on Android TV; the account's name is what a screen reader says of it (section 2.8); it stays there, as section 2.5 has it | built |
| 2.C17 | The TV's rail and bar as the computer's | Android TV, Samsung TV | the computer's frame, with the logo at the top of the rail; the current view's icon blue on a lighter square, so it shows by colour alone; a screen reader names the rail's items “Home”, “Movies”, “Series” for shows, “Watchlist”, “Zap” and “Settings”. Android TV: a focused item has the ring outside it, 5 % larger. Samsung TV: the arrow keys move the focus to the nearest item in their direction, and nothing remembers where it was; a focused item has the blue ring outside it and doesn't grow | section 2.5 and figure 2.11: the mark “>c”, drawn with the design system's chevron, in the bar's first cell over the rail, as on a computer, taking no focus; the current view marked as on a computer, its icon blue and a blue bar, 4 dp wide, on the rail's edge toward the page, with no lighter square, and focused it looks like any focused item and stays blue, its bar where it is; the rail's items named “home”, “movies”, “shows”, “watchlist”, “zap” and “settings”, as on a computer; left from the page's first column onto the current view, up and down between the items, OK opens one, right or back to the page where the focus was, up from the page's first row into the bar; the focused item with the design system's TV focus, the ring outside it and 5 % growth. Stays as deployed: the rail of icons alone, which never opens, settings at its foot, and the top bar with the search field, the bell and the avatar. The safe area is 2.C8, who's watching from the avatar on the Samsung TV 3.C11, the avatar's name 2.C9 | proposed |
| 2.C18 | One heading and one edge on every view | Web, Phone app, Android TV, Samsung TV | compared on 14 December 2026, the same account on the same server. Web: movies and shows headed in the monospace face, 36 px and bold; watchlist and settings lighter, semibold, and 30 px at a phone's width; search's heading, the count of results and the words searched for, 24 px. Phone app: movies, shows and the watchlist in the monospace face, 36 dp and bold, at the page's edge; the product's name in the bar about 20 dp further in than the web's. Android TV: every view's heading bold in the monospace face at the TV's size, a list's name on the watchlist 8 dp in from the page's edge. Samsung TV: not compared yet | Recommended: every view's name in the design system's page heading, the monospace voice in bold, as movies and shows have it in all three apps today, at the device's size (section 2.1): movies, shows, watchlist, settings, notifications and search alike; the heading, the names of the page's rows and the product's name in the bar start at the page's edge. The other choice: each view's heading as its chapter draws it, which keeps the watchlist and settings lighter than movies on the web | proposed |

## 2.8 Words

| Where | Text |
|---|---|
| The product's name | chino |
| The mark on a computer, “>c”: its tooltip and its name for screen readers | chino, home |
| The computer's rail: each item's tooltip and its name for screen readers (on screen, icons alone) | home · movies · shows · watchlist · zap · settings |
| The computer's rail, for screen readers | views |
| The phone's tabs, in the app and on the web, as a screen reader names them (on screen, icons alone) | home · movies · shows · watchlist · zap |
| The search's placeholder on a computer and a TV | search movies, shows and people… ([chapter 9](./search.md), as the design system's top bar words a search) |
| The search on a phone | the icon, named “search” for screen readers; the field it opens says “search…” ([chapter 9](./search.md)) |
| The bell, for screen readers | notifications, 2 unread |
| The avatar, for screen readers | Alex Urban, user menu |
| The avatar on a TV, for screen readers | Alex Urban |
| The back arrow, on every screen, the player included: its tooltip and its name for screen readers | back |
| The avatar's menu | account · settings · sign out |
| The avatar's menu in the phone app | account · downloads · settings · sign out |
| The TV's rail: each item's name for screen readers (on screen, icons alone) | home · movies · shows · watchlist · zap · settings |
| The Tab key's first stop on the web | skip to content |
| The window's title on the web | the screen's name, then the product's: “home · chino”, “movies · chino”, “Sintel · chino” |
