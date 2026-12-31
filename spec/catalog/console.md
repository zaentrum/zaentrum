# The catalog console

This page specifies the catalog console: the screens with which an admin looks
after the library. It says what each view shows, what an admin does there and
in which words, and what the catalog's server, katalog-manager, has to offer
for it. What a library, a folder, a scan, a collection and an export are, and
the rules they follow, are set out in [the library](./library.md); this page
specifies their screens.

The section As built describes what the platform does today. The sections
after it are the target, and the section Changes lists every difference
between the two as a numbered change. Only a change the owner has approved is
built, one change at a time; anything no change names stays as it is built.

## Purpose

The catalog console is where the people who run a household's zaentrum look
after its library: find a title, correct what the catalog got wrong, give a
title its pictures, subtitles and extras, see what became of its files, put
titles into collections, say which folders the library is made of and when
they are scanned, and set how the catalog works. It is for admins alone.

It serves the goal [Keep the library](../goals/README.md#keep-the-library),
and of [what people expect of it](../capabilities/expectations.md#keep-the-library):
correcting a title's match, details and artwork by hand; trailers and extras;
a title that lacks subtitles getting them; collections everyone sees; several
libraries; and new files that appear by themselves.

## As built

This section says what the console does as of 15 November 2026, as the code of
`katalog-manager-ui` and of `katalog-manager` has it at their main branches.

### One image, two apps

The repository `katalog-manager-ui` builds one web app, and the platform's
chart runs it twice. Where it is mounted says which app it is:

| App | Mounted at | Its heading, and the line under it | Its views |
|---|---|---|---|
| the catalog | `/katalog/` | “katalog”, “browse the catalog” | the list of titles; from it a title's page and a person's page. No navigation |
| catalog management | `/katalog-manage/` | “catalog management”, “scan, processing & settings” | a row of five tabs: **scan**, **activity**, **Processing**, **rules**, **settings**. It opens on scan |

- **Each is a page of its own.** The portal's home page opens each from a tile
  of its own, “Catalog” and “Catalog Management”. Neither is hosted inside the
  portal's shell, as an addon's console is
  ([hosted consoles](../../docs/extending/console.md)): each draws its own top
  bar, with the product's lockup, which leads back to the portal, “/ katalog”
  or “/ catalog management” after it, the account's name in a blue badge, and
  **sign out**. The window's title is “katalog · zaentrum” in both.
- **It signs in as the portal does**, with the same client, so it usually
  opens signed in. Someone without the admin role sees “This console is for
  administrators” in place of the app; katalog-manager refuses such a person
  every operation, whatever the console shows.
- **It talks to katalog-manager alone**: GraphQL at `/api/manage/query`; a
  stream of notes at `/api/manage/stream`, which tells an open view to read
  again; a title's poster and a person's portrait at `/api/manage/artwork/…`;
  and the rules report as CSV at `/api/manage/compliance.csv`. The platform
  publishes nothing else of katalog-manager: its other routes answer inside
  the cluster only.
- **The design system 0.1.0**, a copy of the package kept in the console's
  code. That version has a simple table, tabs, a dialog, fields, a select, a
  checkbox, a switch, a badge and a loader. It has no data table, filter bar,
  filter tabs, toolbar, action menu, multi-select, status, banner, toast or
  empty state; the rules view draws its own.

### The catalog: the list of titles

| Feature | As built |
|---|---|
| What is listed | the newest 200 items that match, of every type; nothing leads to the rest |
| The count | “200 items”: the rows shown, not the titles that match |
| The order | newest first; no column sorts |
| Filters | **search**, “title…”, which finds the words in a title; **type**: all, movie, series, episode, album; **genre**; **year**; **has original**: all, yes, no. None is part of the address: a reload or a link starts without them |
| Columns | the poster; **title**, a link to the title's page; **type**; **year**; **has original**, “yes”, “no”, or “—” for a series, a season or an album; **original** and **package**, their sizes on disk; **packaged**, “ready” or “—”; **status**, the pipeline's word for the title |
| Staying current | the list reads again by itself when the catalog changes |
| After a delete | a notice above the list says what was deleted and what the delete could not do, until it is dismissed |
| An older katalog-manager | one that refuses the list with the sizes is asked again without them, and the list then has neither the **has original** filter nor the **original** and **package** columns |
| Loading | a loader and “loading catalog…”, at once |
| Empty | “no items match.” |
| Couldn't load | “error:” and the error as it came, in red; nothing offers to try again |

### The catalog: a title's page

The page has a head and a row of tabs. The head shows the poster, the title,
and badges: the type, the year, the rating after a star, “packaged”, “manual”
with a lock on a title that is locked, and the pipeline's status with its
steps done, “complete (9/9)”. Under them stand the tagline and these buttons;
what a button did is said in one line of the server's own words under them.

| Button | Does |
|---|---|
| **enrich** | asks enrichment for the title again |
| **identify** | a dialog with a title and a “tmdb id”: enrichment searches again with the corrected title, or takes the id. It takes the best match itself; the admin sees none of the matches |
| **edit** | the dialog “edit metadata”: title, year, tagline and description. Saving locks the whole title: enrichment then leaves its title, sort title, year, description, tagline, rating, runtime and credits, and still adds genres and replaces its pictures; **unlock** lets it change them again |
| **delete** | removes the title from the catalog, a series with its episodes; its files and its package leave the disk only when ticked, and then the title has to be typed |
| **package** | has the title packaged |
| **Re-encode** | a movie, an episode or a series: encodes it again with today's settings, after a question |
| **validate** | checks the title's files and says what it found |

| Tab | Shows |
|---|---|
| **overview** | the description, the runtime, the genres, the tags and the reference ids; nothing is changed here |
| **Episodes**, a series | its seasons and episodes as a tree, each episode with its state |
| **Steps** | the pipeline's steps of the title, each with its attempts, its error and **Retry** |
| **assets** | the title's files: kind, path, codec, resolution, size in MB, audio |
| **Tracks**, a movie or an episode | the audio and subtitle tracks of its source; **Set Language** sets the language a track plays as |
| **segments** | intro, recap and credits, as the analyzer marked them |
| **chapters** | the title's chapters |
| **trailers** | the title's links to online videos: title, site, **open**, and “local” or “linked” |
| **cast** | the title's credits: role, name, job, character, order, and a series' episodes; a name opens the person's page |
| **diagnostics** | the path and size of the source, and notes |

Loading shows a loader and “loading item…”; a title that is not there, “item
not found.”; a failure, “error:” and the error as it came.

A person's page shows what the catalog keeps of a person, under **overview**,
and every title that credits them, under **credits**. Nothing is changed
there. katalog-manager keeps more for a person than for a title: beside the
one lock, `metadataLocked`, a list of single fields enrichment leaves alone
(`lockedFields`), and where each field's value came from (`fieldOrigins`).
The page's **locked** says “every field”, the locked fields by name, or “no”;
it doesn't show where a value came from.

### Catalog management

| View | As built |
|---|---|
| **scan** | **trigger scan** starts a scan of the one folder the catalog scans, the `media` folder of the platform's media volume. Under it the last 25 scans: **source**, **status**, **started**, **files**, **inserted**, **updated**. A scan's error, and the files it passed over, are not shown. “loading jobs…”, “no scan jobs yet.” |
| **activity** | the last 100 changes of the pipeline's steps, as a list in plain words (“friendly”) or as a table (“technical”); it reads again by itself |
| **Processing** | every step with how many titles are pending, running, done, failed, retrying, stalled, skipped and N/A, and its timeout; above them one line with the automatic retries, by default “automatic retries: 3 attempts in a row, waiting 1m doubling to 1h, checked every 30s”, or “no automatic retries: a failed step is retried by hand”, or “retries unavailable:” and why; the failed steps with their attempts of the most there are, “2 of 3”, their last error, when they failed and their next retry, “retry in 2m”, “retry due”, “no retry left” or “no automatic retry”; **Retry** and **Retry All Failed** |
| **rules** | the report of the titles that break a rule of the transcoder or the packager: a line on the last check, a summary by rule, a filter bar with a search, the kind and the rules, the count “230 of 279”, **download CSV**, a table whose headers sort it on the server, 100 rows at a time with **show more**, a row's details under it, rows ticked and processed again together, toasts and banners. It says why it couldn't load, by cause, with **try again** and **details** |
| **settings** | first **api keys**: the four keys of the reference data services, write-only, each “set” or “not set”, with **set** and **clear**. Under it a table of every setting someone created: **key**, **value**, **type**, **description**, with **edit** and **del**; **new setting** takes a key typed by hand, a value, a type (string, list_csv, bool, int, float) and a description. A setting the catalog reads that nobody created is not listed: the console names no setting but the four keys |

### What katalog-manager offers, and what the console uses of it

| For | katalog-manager offers | The console uses |
|---|---|---|
| The list | `items`: the newest first, filtered by type, genre, year, the title's words and whether it has an original; at most 200 in one answer, from an offset; no count of all that match and no other order. `searchItems` counts its matches and answers only a title's id, type, name, year and rating | 200, once |
| A title's texts | `updateItem`: title, sort title, year, tagline, description, and the lock; it cannot empty a field. `setItemGenres`, `setItemTags`. `setMinAgeOverride`: an age from 0 to 21 years that wins over the age the title's certification means. `createItem`. One lock, `metadataLocked`, keeps a title's texts, its rating, its runtime and its credits from enrichment, and neither its genres nor its pictures; nothing says where a field's value comes from; genres set by hand are added to at the next refresh. The catalog keeps no original title | title, year, tagline, description and the lock |
| A match | `identify`: a corrected title, or a TMDB id. It searches with the title's own year and takes the best match itself | **identify** |
| Pictures | one poster and one backdrop for a title: the match's, else a frame the analyzer took from the file; an episode without one is served its parent's. The one route that takes a picture is the analyzer's, inside the cluster. No other choice is kept, and no logo | the poster |
| Extras | `Item.extras`, each with its kind, its state and its last error; `addExtra`, which takes the path of a file that already lies on the storage the platform mounts; `removeExtra`; `packageExtra`; `packageExtras` | nothing |
| Subtitles | `Item.subtitles`. Routes that list a title's subtitles with how each came to be, attach one from its text, and remove one attached: inside the cluster only, for an admin, the platform's service account and an addon, and only for a title that has a version in the library | nothing |
| Originals and versions | `Item.library`: whether the title's originals are held; its versions, each with its state and when and how far it was verified; its originals, each with its state, when and by whom it was deleted, what its package doesn't carry of it, and why a deletion didn't go through. `holdOriginal`. A check of every file that fails is kept, with what did not hold and when the files are read again (section A failed verification, in no release yet). With the library's layout `legacy`, the default, no version and no original is recorded | nothing |
| Scans | `triggerScan`; `scanJobs`, at most 200, the newest first; each scan with its error and its report: the first 1,000 files it passed over, each `unsupported` or `not-linked`, with a reason. A scan counts the files it saw, the titles it made and those it touched; it keeps no list of them, and nothing says what started it | the last 25, without their error or report |
| Settings | `settings` lists the rows that exist; `createSetting`, `updateSetting` and `deleteSetting` take any key; `setSecretSetting` and `clearSecretSetting`. Nothing lists the settings there are, their values or their defaults. The catalog and the packager read 43 keys | the four keys by name, every other row as it is |
| Libraries, collections, an export | nothing | nothing |

A scan makes a title of every video file it takes in, named after the file:
dots and underscores as spaces, the year taken out. So a file enrichment could
not match is a title already, listed under its file's name; what it lacks is
its match.

## The two apps and their views

The console stays two apps, as the portal's home page has them
([the home page](../portal/home.md), changes H.C7 and H.C8): **catalog**, to
look through every title and its files, and **catalog admin**, for what
needs an admin first, then the library's folders, its scans, its processing,
its rules and its settings.
Each is the design system's
[app layout](https://nalet.github.io/design-system/components/app-layout/),
its views down the left in the
[side navigation](https://nalet.github.io/design-system/components/side-navigation/),
shrunk to their icons on a medium screen and a menu that opens from the app's
name on a phone; every view has an address of its own under the app's
address. Tabs are left for the parts of one thing, a title's page and a scan's
page.

| App | View | Icon | Address | Is |
|---|---|---|---|---|
| catalog | **movies** | `film` | `movies`; the app's own address leads to it | every movie, as the section Movies, series and other sets it out |
| catalog | **series** | `tv` | `series` | every series, as the same section sets it out |
| catalog | **missing** | `circle-dashed` | `missing` | the episodes the library lacks, as the section Missing episodes sets it out |
| catalog | **collections** | `layers` | `collections` | new |
| catalog | **other** | `shapes` | `other` | what is neither a movie nor a series, nor part of one: albums, tracks and episodes without a series. In the navigation only while the catalog holds such a thing |
| catalog admin | **needs attention** | `triangle-alert` | `attention` | new: the failed processing steps, the titles that break a rule and the matches to check, as the section What needs attention sets it out |
| catalog admin | **scans** | `folder-search` | `scans`; `scan` leads to it | today's scan, as the section Scans sets it out |
| catalog admin | **activity** | `activity` | `activity` | as built |
| catalog admin | **processing** | `workflow` | `processing` | as built, its name in lowercase |
| catalog admin | **rules** | `list-checks` | `rules` | as built |
| catalog admin | **leftovers** | `folder-x` | `leftovers` | new: what removals left behind, as the section Leftovers sets it out |
| catalog admin | **libraries** | `folders` | `libraries` | new |
| catalog admin | **storages** | `hard-drive` | `storages` | new: where titles are kept, as the section Storages sets it out; with several storages, or a volume for one |
| catalog admin | **settings** | `settings` | `settings` | the form of the section Settings |

Each view's icon is named as the design system's set of line icons names it;
the side navigation shows it beside the view's name, and alone where the list
is shrunk. The current view is marked as the design system marks it, with a
bar on the navigation's edge toward the content: at full width the view keeps
its tint and its heavier name, and the bar lies on the list's rule; shrunk to
its icons, the view's icon is blue beside the bar, with no tint at rest.

- **The order** is the table's, in the groups of the design system's
  [app navigation](https://nalet.github.io/design-system/patterns/app-navigation/):
  catalog's movies, series, missing, collections and other
  in the group work; catalog admin's needs attention, scans, activity,
  processing, rules and leftovers in work, the exceptions first, and the two an
  admin sets up once, libraries and settings, in setup.
- **other comes and goes.** The console asks how many there are as the
  catalog app opens and when katalog-manager's stream says the catalog
  changed. While the answer is 0, or has not come, the navigation has no
  other; on the view other itself the entry stays. The address `other` opens
  the view either way.
- **The old address.** The app's own address was the list of titles. It leads
  to movies, with its query; with `type=series` it leads to series.
- **The current view** on a page about one title is the title's: movies for a
  movie, series for a series and an episode of one, other for anything else.
  On a person's page it is the view the person was opened from, else movies.
- **Where each app opens.** catalog opens on movies. catalog admin opens on
  what needs attention, as the design system's app navigation has an app
  open on its exceptions and not on its longest list: on **needs attention**
  where a processing step has failed, a title breaks a rule or a match is to
  be checked, and on **scans** where nothing is. It is the app's own address
  that decides so, as the app opens: from its tile on the home page, the top
  bar's search, or the address typed. It decides once every count of section What needs
  attention have come, showing the page's loading state meanwhile; where one
  can't be read, it opens on needs attention, which says why. An address
  that names a view opens that view, whatever needs attention.
- **The names.** The catalog app's heading is “catalog”, with “Every title and
  its files” under it; catalog admin's is “catalog admin”, with “Scans,
  processing and rules” under it: the words of each app's tile on the home
  page. The top bar says “/ catalog” and “/ catalog admin”.
- **The window's title** names the view, the app and the product, “movies ·
  catalog · zaentrum”, “needs attention · catalog admin · zaentrum”, “scans ·
  catalog admin · zaentrum”; on a page about one
  thing, that thing in place of the view: “Big Buck Bunny · catalog ·
  zaentrum”.
- **A page about one thing** has its own address: a title
  `item/` and its id, as today; a person `person/` and their id, as today; a
  collection `collections/` and its id; a library `libraries/` and its id; a
  scan `scans/` and its id. Its first line is a quiet button that leads back
  to its view and is named after it, “movies”, “series” or “other”, with the
  search, the filters and the sort the view had; on a title or a person opened
  from another title it leads back to that title and is named after it, as
  today. An episode's page leads back to its series instead (section An
  episode's page).
- **From one app into the other** a link is an ordinary link, as the rules
  view links a title's page today: a title named in catalog admin opens in
  catalog, a library named in catalog opens in catalog admin.
- **Signing in keeps the address.** An address opened by someone who is
  signed out is the address they see once they have signed in, so a link to a
  view works for whoever follows it. Today signing in ends on the app's first
  view.
- **The top bar** is the design system's, as the portal's shell draws it
  ([the home page](../portal/home.md), change H.C2): zaentrum, which leads to
  the portal's home page, the app's name, the search, the bell and the avatar
  with its user menu. The badge with the account's name, the button sign out
  and the lockup whose cursor blinks go. The console is a page of its own,
  hosted in no shell, so it gives the bar what the shell gives it inside the
  portal, from portal-api, with the admin's own sign-in:
  - **The search**, “search apps…”, finds the tiles the admin may open, in
    `GET /api/portal/launchpad`, read when the console opens: a short list
    under the field, the apps first, as the portal's search does while an app
    is open (H.C11), and a result opens its tile as the registry says. A
    title is found with the search of the views movies, series and other, not
    in the bar.
  - **The bell** counts the admin's unread notices, from
    `GET /api/portal/me/notices`, read when the console opens and every 60
    seconds, as the portal's bell does. Pressing it opens the same panel the
    portal's shell draws, drawn by the console from the same answer, where a
    notice is marked read with `POST /api/portal/me/notices/{id}/read` and
    all of them with `POST /api/portal/me/notices/read-all`; the admin's
    alerts stand above the notices, as in the portal's bell.
  - **The user menu** holds what the portal's holds (H.C2, P.C15), its
    **settings** opening the portal's settings space,
    `/portal/spaces/settings`.
  - Where portal-api doesn't answer, the search says that nothing was found,
    the bell shows no count, and the console works on.

### What needs attention

The view **needs attention** holds what an admin opens catalog admin to fix,
in three parts, each under its heading with its count. It reads the first two
from katalog-manager with the operations the views processing and rules read
today, `processingOverview` and `libraryCompliance`, and the third with
`matchChecks` (K.C51), when it opens and each time it comes back to the front.

1. **failed steps**: the processing steps that failed, the latest first, as
   the view processing lists them: the title, which leads to its page, the
   step, its attempts, its last error, when it failed and its next retry.
   The first 10 stand here, each with **retry**, and under them **all in
   processing**, which opens the view processing.
2. **titles that break a rule**: the count of titles for each rule they break,
   as the summary of the view rules has it, each rule leading to rules with
   that rule's filter set, and under them **all in rules**. The line on the
   last check stands above the counts.
3. **matches to check**: the titles that may be matched to the wrong movie or
   series, as the section Matches to check sets them out.

- **Its count.** In the side navigation the view carries the number of failed
  steps, of titles that break a rule and of matches to check, together, in the
  design system's warning colour, read when the app opens and every 60
  seconds; for none it shows no number. A screen reader hears the view as
  “needs attention, 12”.
- **Nothing to fix.** Where all three parts are empty, the view shows the
  design system's empty state of the kind empty, “nothing needs attention”,
  with **open scans**; the app, opened so, opens on scans (section The two
  apps and their views). A part that is empty beside one that is not is left
  out.
- **One part couldn't load.** The other parts stand; in the place of the one
  that couldn't load, the empty state of the kind error at its small size
  says why, with **try again**.

#### Matches to check

With K.C51, on the list of K.C48. A title is in the list while something says
that its match is wrong and no admin has answered it; a title without a match
isn't listed, whoever reports it. Figure 1 shows it. The
list is built in katalog-manager and in `zae catalog checks`, in no release
yet; the console doesn't show it, and nobody can answer it yet.

![Figure 1: needs attention with matches to check, on a computer, at 1280 wide](./img/matches-to-check-computer.png)

Figure 1: needs attention with matches to check, on a computer, at 1280 wide.

A row has the title's poster, its title and year, which lead to its page, what
speaks against the match, one line for each, and **match by hand**, which opens
the dialog of that name here, over the list. On a phone a row is a card, the
button under the lines.

| Line | Said of | When |
|---|---|---|
| `length 94 min · movie 141 min` | a movie | the file's length and the movie's are more than 5 minutes apart, and more than 10 % of the movie's length |
| `year 1998 · movie 2014` | a movie, a series | the year it was searched by and the match's are more than one apart |
| `name differs` | a movie, a series | the name it was searched by is neither the match's title nor its original title, compared without case, accents, punctuation and a leading article |
| `viewers 3` | a movie, a series, an episode | people said **wrong movie** or **wrong episode** in chino ([the title page](../chino/title-actions.md), section Wrong movie). How many, never who |

For a series the second word is “series”, `year 1998 · series 2014`. An
episode is named by its series, “Pellam Bay · S01E04”; it has the last line
alone, as an episode is found by its number, and a season's episodes differ in
length from what a list says.

- **An admin's match** isn't listed for its name alone: `name differs` stands
  there only where another line speaks too.
- **The order**: the most viewers first, then the most lines, then the match
  made last, one without a time at the end. The first 10 stand here, with
  **show 10 more** under them.
- **The name stays in the database.** The catalog keeps the cleaned name and
  the year a match was searched by, as the section Matches says, and no page,
  answer, record, log or event holds that name: it came from a file. Hence the
  status `name differs`, without the name.
- **Titles from before.** Of a title matched before the catalog kept them, the
  length alone can speak, and the viewers. The name and the year are not made
  up afterwards.
- **No length, no line.** A movie whose match has no length, or whose file has
  not been analysed, has no line for it. A movie in several files, parts or
  copies, has its package's length, never a sum; without a package it has
  none.
- **A length by hand** is not the match's, and is not compared.
- **A row goes** with an answer in the dialog, with a new match that nothing
  speaks against, and with the title.

## Lists

Every list an admin works through is a table, built the same way in every
view. The rules view is built so already, by hand; the lists of this chapter
take the design system's parts. The lists of movies and of series can be shown
as posters too (section Movies, series and other), and everything below holds
for them as well, but for what belongs to a table's headers.

1. **The parts, from the top**: the view's heading; the design system's
   [filter bar](https://nalet.github.io/design-system/components/filter-bar/),
   with the search first, then the filters, the count and **clear all**; a
   toolbar with the view's actions, the one main action emphasized; and the
   design system's data table.
2. **50 rows at a time.** The table shows the first 50 rows that match. Under
   it stand the count of rows shown, “50 of 312”, and **show 50 more**, the
   data table's own control, which reads what is left near the end, “show 12
   more”, and goes once every row is shown. There are no page numbers.
3. **The count** in the filter bar is of everything that matches, as the
   server counts it, never of the rows shown: “2,644” while nothing filters,
   “312 of 2,644” while something does.
4. **A header that sorts, sorts the whole list**, on the server: the first
   press in the column's first direction, the next the other way, one column
   at a time. A change of the sort or of a filter shows the first 50 rows
   again.
5. **The address holds the view.** The search's words, every filter that is
   set and the sort are query parameters of the address, as each view's
   section names them; a value that is the default is left out. So a reload,
   the browser's back and a link bring the same list. A change replaces the
   address in place and adds no step to the browser's history. How many rows
   are shown is not in the address.
6. **Values stand in columns.** A number stands to the right, in figures of
   one width. A size is written as the rules view writes sizes, “1.4 GB”. A
   time is the design system's date cell: the date, and how long ago. Nothing
   is “—”. A kind is a badge. A state is the design system's status, one in a
   row, with why in a line under it; a sentence stands nowhere else in a row.
7. **download CSV**, a quiet button in the toolbar of movies, series, other,
   missing and a scan's page, saves every row the filters match, in the table's
   order, as the server writes it.
8. **The list stays current.** It reads again when katalog-manager's stream
   says the catalog changed, as the list of titles does today; the rows shown
   and the admin's place stay.
9. **On a narrow screen** the filter bar folds behind **filters**, and the
   data table moves columns under the row's name, as the design system has
   both. A column marked “first” in a view's table moves when the table is
   720 px wide or less, one marked “second” at 480 px or less; a column
   without a mark, or marked “never”, stays.

## Movies, series and other

The catalog app's list of titles is three views. **movies** lists the movies and
**series** the series, each as a table or as posters. **other** lists, as a
table alone, what is neither a movie nor a series and belongs to no series:
albums, tracks, and episodes and seasons without a series. A series' seasons
and episodes are on its page (section A series' page), and in no list.

### Table or posters

The toolbar of movies and of series holds a switch of two buttons, **table** and
**posters**, the one in use marked and said so to a screen reader. The browser
remembers the choice for each of the two views; where it remembers none, the
view shows the table. The choice is not part of the address. The search, the
filters, the sort and the count are the same in both.

The toolbar holds the select **sort** (posters only, or a table whose sorting
column has moved), the switch and **download CSV**.

### The columns of movies

| Column | Shows | Sorts | Folds |
|---|---|---|---|
| (no name) | the poster, small, beside the title in its cell | | never; left out in a very narrow table |
| **title** | the title, a link to its page; the row's name | A first, by the sort title | never |
| **year** | the year | newest first | second |
| **library** | the name of the library the title belongs to | | second |
| **match** | “matched”, “not matched” or “by hand” | | second |
| **has original** | “yes” or “no” | | first |
| **original** | the size of its originals | largest first | first |
| **package** | the size of its package | largest first | first |
| **packaged** | “ready” or “—” | | first |
| **status** | the title's status (section A title's status) | | only in a very narrow table |
| **added** | when the catalog first listed it | newest first; the order the view opens in | first |

### The columns of series

| Column | Shows | Sorts | Folds |
|---|---|---|---|
| (no name) | the poster, small, beside the title in its cell | | never; left out in a very narrow table |
| **title** | the title, a link to its page; the row's name | A first, by the sort title | never |
| **year** | the year | newest first | second |
| **seasons** | how many seasons it has, specials not counted | most first | first |
| **episodes** | how many episodes it has, specials counted | most first | first |
| **missing** | how many aired episodes the library lacks, “—” where unknown (section Missing episodes) | most first | first |
| **ready** | how many of its episodes are ready | most first | first |
| **files gone** | how many of its episodes have a file that is gone | most first | first |
| **size** | what its episodes take on disk, originals and packages together | largest first | first |
| **match** | “matched”, “not matched” or “by hand” | | second |
| **status** | the series' status, which follows its episodes | | only in a very narrow table |
| **added** | when the catalog first listed the series; an episode added later does not change it | newest first; the order the view opens in | first |

The series table has no column library; the filter library it has.

### other

other's table has the columns of movies without **match**, and a column
**type** after title, “episode”, “season”, “album” or “track”, a badge, which
moves under the title only in a very narrow table.

The widths at which the three tables' columns move under the title:

- A column marked first moves when the table is 871 px wide or less, not 720:
  with every column the table needs that much. One marked second moves at
  480 px or less.
- With its column **missing** (K.C41) the series' table needs more: its
  columns marked first move at 975 px or less, its header “files gone” may take
  two lines, and a title in it breaks between words and not inside one.
- The table is very narrow where the text would break in the middle of a
  word. Under 320 px (20 times the text size) the poster is left out; under
  256 px (16 times) type and status move under the title too.

### Posters

A grid of the same list, in the same order: six across on a wide screen,
fewer as it narrows, three on a phone. It shows 50 at a time, as the table
does, with the count of those shown and **show 50 more**.

Each entry is one link to the title's page: the **poster**, 2 : 3, under it the
title and the year. A title without a picture has an empty frame.

A poster carries a mark only where something is to be seen to, its status in
the design system's status, on the poster's lower left corner: “failed”,
“partly failed”, “running”, “waiting”, “file gone”, and on a series “files
gone”. A title that is done, or to which the pipeline does not apply, has no
mark, but for a series that is missing episodes (section
Missing episodes). A screen reader hears the title, the year and the mark.

### Search, filters and sort

| Filter | Values | Views | In the address |
|---|---|---|---|
| the search: “search movies”, “search series”, on other “search titles” | one text; a title matches when its title, its sort title or its original title holds it whole. On series a series matches too when one of its episodes does | all three | `q` |
| **type** | all, episode, album, track | other | `type` |
| **genre** | all, then the catalog's genres | all three | `genre` |
| **year** | a year; empty for any | all three | `year` |
| **library** | all, then the libraries by name | all three | `library`, the library's id |
| **match** | all, matched, not matched, by hand | movies, series | `match`: `matched`, `not-matched`, `by-hand` |
| **has original** | all, yes, no | movies, other | `original`: `yes`, `no` |
| **missing** | all, yes, no, unknown: the series with a missing episode, those with none, and those whose number is unknown | series | `gaps`: `some`, `none`, `unknown`; sorted by the column, `sort`: `gaps` |
| **file** | all, gone: the titles whose file the last full scan of their library did not find; on series, the series with such an episode | all three | `file`: `gone` |
| the sort | a column that sorts, and its direction | all three | `sort`: `added`, `title`, `year`; on movies and other also `original`, `package`; on series also `seasons`, `episodes`, `ready`, `gone`, `size`. `dir`: `asc`, `desc` |

The column and the filter library, and the filter file, show once the catalog
has libraries ([the library](./library.md)). A parameter a view does not have,
or a value a filter does not have, is left aside.

A column that moves under the title loses its header, and with it the way to
sort by it, and posters have no headers. So while a column that sorts has
moved, and always in posters, a select **sort** stands in the toolbar with
every sort of the view; choosing one sorts by it in its first direction.
**clear all** leaves the sort. A row has no menu: its title opens its page.

The empty states of the three views hold a title and a step, and no sentence:
“no movies yet” and **open scans**, “no matches” and **clear filters**.

A katalog-manager without the three views (K.C33) does not take the question:
a view then shows that it couldn't load, with the reason “The server didn't
accept the request. Check for an app update.”

### A title's status

A status is one word, and the same word wherever the title stands: in a row, on
a poster and in the head of its page. katalog-manager says it (section A
title's status and a series' numbers). Where more than one holds, the first of
this order is the status:

| Order | Status | A movie or an episode | A series |
|---|---|---|---|
| 1 | failed | its pipeline failed | an episode's did |
| 2 | partly failed | its pipeline failed in part | an episode's did |
| 3 | file gone; a series: files gone | its file is gone | an episode's is |
| 4 | running | a step is under way | an episode has one |
| 5 | waiting | a step waits, or none has started | an episode's does |
| 6 | done | its steps are done | at least one episode is done, and none has a status above |
| 7 | not applicable | no step applies to it | none applies to any episode |

A series without an episode has its own pipeline's status. A series' own steps
stand on its tab steps and, where one failed, in needs attention; they do not
change the status of a series that has episodes.

## A title's page

A movie's page, and the page of anything else but a series and an episode, is
this one; a series' and an episode's are built from it (sections A series' page
and An episode's page).

The page keeps its head. Its status is the title's status (section A title's
status), and the button that leads back is named after its view. Three things
in it change: **identify** is named
**match by hand** and shows the matches (section Match by hand and describe by
hand); **edit**, its dialog and the badge “manual” go, because the fields are
changed on the tab details; and the tabs are these, each named in lowercase:

| Tab | For | Is |
|---|---|---|
| **details** | every type | today's overview, as the section details sets it out |
| **artwork** | every type | new |
| **files** | every type | today's assets, with what the library holds of the title |
| **subtitles** | a movie, an episode | new |
| **extras** | a movie, a series | new |
| **trailers** | every type | as built: the links to online videos |
| **cast** | every type | as built |
| **chapters** | every type | as built |
| **tracks** | a movie, an episode | as built |
| **segments** | every type | as built |
| **steps** | every type | as built |
| **diagnostics** | every type | as built |

The page opens on details. The tab is part of the address, as `tab` and the
tab's name, `item/` the id `?tab=files`, so a link opens a title on one of its
tabs. A tab that counts what it holds keeps its count, “trailers (2)”.

### A title that waits

The head says what the title waits for, as names and values; on the tab steps
the step says it instead.

| Name | Value |
|---|---|
| **waits for** | “storage” or “permission” |
| **subtitle file** | the file's name, where the step names one |
| **record** | the record's file name, where that is what can't be read |

It is read from the `details` of a pending or running step, in two forms:

| Written by | Form |
|---|---|
| katalog-manager, on the package or take-in step it keeps waiting | `waits_for=storage` or `waits_for=permission`, then `subtitle_file=<name>` or `record=<name>` |
| the transcoder, on its own step | `waiting=storage why=<technical text>`; the text is not shown |

Any other text shows nothing, and so does a step that ended or failed. While a
title waits, the page reads it again every 10 seconds, and on the catalog's
stream.

### details

The tab is a form, built as the design system's
[forms](https://nalet.github.io/design-system/patterns/forms-and-settings/)
are: a label, a hint and an error for each field, and at its foot **cancel**,
**save changes** and, while a value differs from the saved one, “unsaved
changes”.

| Field | Control | Rule |
|---|---|---|
| Title | input | 1 to 255 characters |
| Sort title | input | 255 characters at most; the hint “How the title sorts in lists.” |
| Original title | input | 255 characters at most |
| Year | input for a number | a year from 1888 to 2100, or empty |
| Tagline | input | |
| Description | text area of six lines | |
| Genres | multi-select of the catalog's genres; under it the input “New genres”, for genres the catalog doesn't have yet, separated by commas | 20 genres at most, each of 1 to 80 characters |
| Tags | input, the tags separated by commas | |
| Minimum age (years) | input for a number | a whole number from 0 to 21, or empty |

- **Each field says where its value comes from**, in a tag beside its label:
  “by hand”, “files” (the files beside the title), “enrichment” or “file name”
  (the scan's reading of the file's name). An empty field has no tag.
- **A field changed and saved is kept by hand**: that field alone. No other
  field is locked with it, and enrichment, a new match and a scan leave it as
  the admin set it. A field emptied and saved stays empty.
- **use the catalog's value**, a quiet button beside a field that is kept by
  hand, gives the field back: once saved, the field has the value the files
  beside the title or enrichment give, in [the library](./library.md)'s
  order, and its tag says which. Until it is saved the field is closed and
  reads “The catalog's value after saving”.
- **The age rating.** A line over the field says what enrichment found:
  “Rated 12 in DE, which means from 12 years.”, for an episode “Rated as its
  series: from 12 years.”, or “No rating found in CH, DE, US.”, with the
  countries the catalog asks. The field is the age an admin gives the title;
  it wins over that rating, and a series' over its episodes'. People with an
  age limit see a title only when their limit is at least its age.
- **Under the form**, as today's overview has them and not changed here: the
  runtime, the reference ids, and two more: the library, a link to its page,
  with **move** (section Libraries), and when the title was added.
- **Saving** sends the fields that changed. The toast says “Details saved”; a
  save with nothing changed says “No changes to save”. A field that breaks
  its rule shows how to fix it, and the focus goes to the first such field. A
  save that fails leaves the fields as typed, with a banner over the form.
- **A title that is not matched** has a banner over the form: `match not
  matched`, with **match by hand** and **describe by hand**.

### Match by hand and describe by hand

A movie or a series that enrichment could not match, or matched to the wrong
one, is corrected in one of two ways. Both are offered in the banner of the
tab details and in the menu of a file's row on a scan's page; **match by
hand** is also the button in the head of a title's page that identify is
today, for a title that has a match too, and the button of a row of matches to
check (section Matches to check). An episode is matched through its series
(below, An episode).

#### The dialog match by hand

Figure 1 shows the dialog on a computer, figure 2 its other answers on a
phone. On a phone it fills the window.

![Figure 1: the dialog match by hand over needs attention, on a computer, at 1280 × 800](./img/match-by-hand-computer.png)

Figure 1: the dialog match by hand over needs attention, on a computer, at
1280 × 800.

![Figure 2: the dialog on a phone, at 360 × 780: the match is wrong; the file is another movie; the file is a part](./img/match-by-hand-phones.png)

Figure 2: the dialog on a phone, at 360 × 780: the match is wrong; the file is
another movie; the file is a part.

**What a person decides by** stands first, the file beside the match:

| | **file** | **movie** (for a series **series**) |
|---|---|---|
| picture | the frame the analyzer took from the file | the match's poster |
| **name** | `differs`, or — | the match's title |
| **year** | the year it was searched by, — where none is kept | the match's year |
| **length** | the file's, “94 min” | the match's, “141 min” |

A value that speaks against the match is in the design system's warning
colour, with its icon. No page shows a file's name, a folder's or the name it
was searched by. A series has the fact `episodes 24` for the file and no
length. A title without a match has the file alone.

**wrong** is one choice of four, with `match` chosen as the dialog opens:

| `wrong` | Means | The dialog shows | Its button |
|---|---|---|---|
| `match` | the file is the movie that was meant, matched to another one | the search and the matches | **match** |
| `file` | another movie is in the file than the one that was meant | `missing again Harbour Lights (2014)`, the search and the matches | **match**, or **remove file** |
| `part` | the file is only a part of its movie | `missing again Harbour Lights (2014)` | **save** |
| `nothing` | the match is right, as of a longer cut | nothing more | **save** |

A series has `match` and `nothing`. A title without a match has `match` alone,
and so no choice.

1. **search** is one field, **title or id**, and **year**. Left empty it
   searches by what the catalog keeps of the search before and by the title,
   without showing the name, so the right one mostly stands in the list as
   the dialog opens. A number finds the movie with that id, and the movies
   whose title is that number.
2. **The matches**, at most ten, the best first, each with its poster, its
   title and year, “Big Buck Bunny (2008)”, its original title where it is
   another, its length and its id. One within 5 minutes or 10 % of the file's
   length has its length in the success colour. One is chosen by pressing it.
   The match the title has is marked `matched`.
3. **Already in the library.** A match that another title has says `in
   library`, a link to that title in a tab of its own, before it is chosen. It
   can be taken all the same: the two titles stay two, nothing is merged and
   nothing is deleted. Several versions of one movie under one title are a
   later thing of their own.
4. **match** puts the title right, as the section A match put right says. The
   dialog closes and the toast says `matched Big Buck Bunny (2008)`.
5. **remove file** is the danger button of `file`: the dialog **delete** opens
   in its place, with the files ticked, what goes and what stays, and the
   title to type, as delete has them.
6. **save** keeps the answer. The toast says `match right` or `file a part`.
7. **cancel** changes nothing.

- **missing again** says that the movie that was meant is no longer had. The
  catalog says so on the bus ([the pipeline](./pipeline.md), section The other
  facts) and does nothing more: whether it is asked for again, and that the
  same file is not taken twice, is up to whoever fetched it.
- **An answer lasts.** It is kept with the title, its match and its file. No
  scan and no later look at the lengths asks again. A new match, or another
  file, does. Once people report the title after the answer, the row is back
  with their number alone.
- **The dialog opened again** has the last answer chosen, with `answered 30
  Dec 2026`.
- **Meanwhile changed.** Where somebody matched the title or answered, or its
  file became another one, while the dialog was open, nothing is written: the
  banner says `match changed`, with **reload**.
- **A match by hand is moved by nothing but another match by hand**: no scan,
  no refresh, no enrichment, no details file, no hand-over of the same file
  and no addon.

**An episode.** The dialog on an episode has the frame and the length of its
file beside its number and its title, the line `viewers 2`, and
the choice **wrong** with `series`, `file`, `part` and `nothing`. `series`
opens the dialog of its series. `file` has **remove file** alone, with
`missing again Pellam Bay S01E04`. Giving a file another episode's number is
later: it moves a file between two titles, which nothing does today.

#### describe by hand

It opens the tab details with the focus in Title and the fact `kept by hand
after saving` over the form. Saving keeps every field that holds a value by
hand and marks the title described by hand: its match reads `by hand`,
enrichment searches for it no more, and the banner becomes `match by hand`,
with the button **match by hand**, which still matches it. Leaving without
saving changes nothing.

#### A match put right

With K.C49, built in no release yet. What the wrong movie brought goes with it,
and what does not depend on the match stays. A title is wholly the one match or
wholly the other, whenever the service stops.

**First the reference database is asked** for the new match's details and age
ratings. Without an answer nothing is changed, and the match is refused with
`ENRICHMENT_UNAVAILABLE`. A match that finds nothing changes nothing either.
Then one transaction does all of this, the age rating first, and `identify`
answers once it stands:

| What | Came from | Becomes |
|---|---|---|
| the age rating | the match's certification | the new match's; none where it has none, never the old one's |
| every id | the match, or a look-up by it | the new match's ids alone: an id the new one lacks goes |
| description, tagline, original title, year, genres, rating, original language, the match's length | the match | the new match's; empty where it has none |
| the series of films and its collection | the match | the title leaves the old series' collection; it joins the new one's as [the library](./library.md#the-collections-the-catalog-makes) says |
| cast and crew | the match | gone, also of a locked title, unless its credits are locked themselves |
| links to trailers | the match | gone, and so is a copy the catalog holds of one, with no trash to take it back from |
| poster, backdrop, logo | the match | gone; the frame of the file stands in |
| chapters, and marks for intro, recap and credits, that were looked up | a look-up by the match | gone; those found in the file itself stay |
| the episode list, and each episode's texts and picture, of a series | the match | gone, read again |
| the search's name and year, the answer, the viewers' number | the old match | the new match's; no answer; 0 |
| the facts | | written ([the pipeline](./pipeline.md), section The other facts) |

After it, each tried again until it is there, once an hour after the tenth try
at the latest: the new match's pictures, cast, trailers and chapters, and a
series' episodes. Each is written only while the title still has that match. The
collections are settled, the records in the title's folder written whole from
the catalog, and the marks looked up by the analyzer
([the pipeline](./pipeline.md), section The end of a step). Until then the title
has none of these, rather than another movie's; an answer of the interface that
is read across the moment of the change may still mix the two.

- **Marks are looked up again** only where the title has its original and it is
  no disc image; else the step `tidb` ends `skipped`, with the reason.
- **An episode** is called what its file says until the new match's name is
  there, and one in another episode's file is called what that file says. An
  episode without an answer has failed and is retried, once an hour after its
  runs are used up. It stays due until its text and its still are there.
- **A match by the second source alone**, for a movie or a series the reference
  database does not know, has no revision and sends no fact.
- **A file handed over with other ids** changes the title's ids at once. The old
  texts and pictures stay until the title is looked up: seconds as a rule, else
  until the reference database answers.

| Stays | Why |
|---|---|
| a field, a picture, an age, an extra or a subtitle by hand | an admin gave it |
| what a details file, a picture or a subtitle beside the video gives | it came with the video; an id in the file does not move a match by hand |
| the file, its package, its tracks, its own chapters, its frame, a subtitle made from its sound or its pictures | it is the file's |
| watched marks, positions, viewings, likes and places in lists | they are of the file people played, whatever its name was |

**What an addon fetched the addon removes**: a subtitle or a trailer it found
by the old ids. It alone knows whether it found one by the ids or by the file
itself, and one found by the file is right under any name. The fact
`catalog.item.matched` tells it at once. A title whose addon is gone keeps the
file, which an admin removes on the tabs subtitles and extras.

From a scan's page the two are links into the catalog app: the title's page
with `?tab=details&open=match` or `?tab=details&open=describe`.

### artwork

The tab has two parts, **poster** and **backdrop**. Each shows:

1. **The picture in use**, with a tag for where it comes from: “enrichment”,
   “files”, “uploaded” or “a frame of the file”. An episode without a picture
   of its own shows its series', and a line says so.
2. **The other choices**, as a grid of pictures: those enrichment has for the
   title and those that lie beside its files, each with the same tag and its
   size, “1000 × 1500”. **use this**, a quiet button on a choice, makes it the
   title's picture at once; the toast says “Poster changed”.
3. **upload**, a button that takes a picture from the admin's computer: a JPEG
   or a PNG of 25 MB or less. The hint under it: “A JPEG or PNG of 25 MB or
   less. A poster is upright, 2 : 3; a backdrop is wide, 16 : 9.” The button
   shows the loader while the file goes; then the picture is in use, and the
   toast says “Poster uploaded”.
4. **use the catalog's choice**, a quiet button shown while the picture in use
   was chosen or uploaded by hand: the title's picture is again the one its
   sources give.

A picture chosen or uploaded by hand is kept as a field kept by hand is:
enrichment, a new match and the files beside the title leave it. The apps show
a title's poster and its backdrop, and the tab has those two; a logo that lies
beside a title's files is kept by the catalog and shown nowhere
([the library](./library.md)).

### files

The tab says what the library holds of the title. From the top it has:

1. **export as one file**, a button on a movie and on an episode, which takes
   the title out of the library as one file ([the library](./library.md)).
   It opens a dialog that says what can be had, as katalog-manager answers
   it:
   - **From**, a choice of “its package”, a Matroska file joined from the
     package, and “its original”, the file as it arrived, each with its size.
     One that can't be had is closed, with the server's reason under it.
   - Under its package, what goes into the file, “1920 × 800 HEVC HDR10 · 2
     audio tracks · 3 subtitles · 12 chapters”, and, where the library keeps a
     record of the title, what the file lacks against the original: “Not in
     this file: surround, lossless audio.”
   - **cancel**, and **export**, the emphasized button. The console asks
     katalog-manager for the export's link, which is good once and for 60
     seconds, and hands it to the browser, which saves the file itself: the
     file never passes through the page. The dialog closes once the download
     has begun.
2. **Hold the original**, a switch in a card of its own, with the sentence
   “While it is on, the catalog never deletes this title's original by itself,
   whatever the settings say.”; on a series, “While it is on, the catalog never
   deletes the originals of this series' episodes by itself, whatever the
   settings say.” It applies at once; the toast says “Original held” or
   “Original not held”. If it could not be changed, the switch goes back and a
   banner says so. The hold stops the catalog's own deletions alone:
   **delete**, in the title's head, with its files ticked, removes a held
   original too, as today.
3. **originals**, a table of the files the title was given, the oldest first:
   **file**, its name; **size**; **state**.
4. **versions**, a table of the title's versions, the newest first: **made**,
   when; **state**; **id**, the version's id as the design system's identifier
   cell.
5. **files on disk**, a table of the title's files that says what is in each,
   as the section What is in a file sets it out; **kind**, **storage** and
   **path**, its first columns, as the section How a file is named does. A file
   the last full scan did not find says so in its row, in a line under its
   path: “gone since 12 Nov 2026”.
6. **beside the title**, a table of the files beside the title that the
   catalog read: **file**, its path; **gives**, “details”, “poster”,
   “backdrop” or “logo”; **read**, when; and, for one that could not be read,
   why, in a line under its path. A title without such a file has no such
   table.

| An original, as the catalog has it | State | Meaning | The line under it |
|---|---|---|---|
| present, the title not held | kept | neutral | |
| present, the title held | held | neutral | “Not deleted while the hold is on.” |
| present, and its deletion didn't go through | couldn't be deleted | warning | the catalog's reason |
| superseded | replaced | neutral | “Another file took its place on 12 Nov 2026.” |
| superseded, and it waits for an admin | waits for an admin | warning | the catalog's reason |
| retiring | being deleted | information | |
| deleted | deleted | neutral | the date, and what its package doesn't carry of it: “12 Nov 2026 · not in the package: surround, lossless audio” |
| removed | removed | neutral | |

| A version, as the catalog has it | State | Meaning | The line under it |
|---|---|---|---|
| building | being made | information | |
| taken | original only | neutral | “No package. It plays from the original.” |
| complete, never verified | not verified yet | neutral | |
| complete, its last verification failed | verification failed | error | what did not hold, and when it is tried again: “segment-0412.m4s doesn't match its hash · again in 6 h” |
| complete, verified | verified | success | when, and how far: “12 Nov 2026 · every file” or “12 Nov 2026 · the records only” |
| superseded | replaced | neutral | the date |
| removed | removed | neutral | the date |

A title of which the library records no version and no original, as every
title of a library in the layout `legacy`, shows one line in place of those
two tables: “The library keeps no record of this title's versions.” A series
shows the switch and “A series has no file of its own. Its episodes have
theirs.”

Deleting chosen originals, and deciding what becomes of an original that waits
for an admin, have no screen in this chapter
([scope](../capabilities/scope.md)).

### How a file is named

With K.C39. Wherever the console, one of its CSV files or a command of `zae`
shows where a file or a folder lies, it names the storage and the path within
it, never the path inside a service's container.

- **storage** is the storage's name, as the section Storages and a library's
  folders write it. With one storage it is `media`. A storage that is away is
  still named: the name is read off the path, and no disk is asked for it.
- **path** is the path within the storage, without a leading slash:
  `movies/3f/3f0c…/versions/91ab…/original.mkv`, as
  [What files and folders are called](../../docs/library/record.md#what-files-and-folders-are-called)
  lays the library out. On a narrow screen it breaks over several lines; it is
  never cut.
- **Where one text has to do for both**, a list, a sentence or a fact, the two
  are written as a library's folder is:
  `media:/movies/3f/3f0c…/versions/91ab…/original.mkv`.
- **A path that lies on no storage** is shown whole, as the catalog has it, with
  “—” for the storage. It is a fault, and is meant to be seen.

The kind of a title's file is one of these words:

| Kind | Is |
|---|---|
| original | the file the title was given, as the title has it now |
| package | the title's package, a folder without a file name of its own |
| trailer | a trailer's file |
| deleted original | what the catalog keeps of an original that is deleted: its path is that of its record in the library, not of a video file |
| other | a file of a kind the console does not know |

A title has an **original** and a **deleted original** at once where it was
given a new file after its old one was deleted.

The table files on disk, the question before a title is removed, the fact
**source path** on the tab diagnostics, with **source storage** before it, and
the view leftovers, with a column **storage** before **folder**, name files so.
The check of a title (`zae catalog check`) says them as **source storage** and
**source path**, **package storage** and **package path**.

The paths of `zae catalog scans files` and of its CSV stay relative to the
library's folder ([How a file is named](./library.md#how-a-file-is-named) in
the library, what stays as it is).

### What is in a file

With K.C43. The table files on disk says of each file what is in it, from the
title's record in the library and from the catalog. No video or audio file is
read for it. Figure 1 shows a title with its original and its package.

![Figure 1: the table files on disk, with a title's original and its package](./img/files-contents.png)

Figure 1: files on disk. The original has one sound track and no subtitle; its
package has two sound tracks and three subtitles, all added later.

| Column | Shows | From |
|---|---|---|
| **kind** | section How a file is named | the catalog |
| **storage** | section How a file is named | the catalog |
| **path** | section How a file is named; of a package, its folder | the catalog |
| **video** | the codec with its bit depth, the picture's size, its range, and its own bit rate or “copied” | the record |
| **audio** | every sound track, one under another: language, codec, channels, and its purpose where it is not the main one | the record |
| **subtitles** | every subtitle, one under another: language, its kind unless it is a full one, in the words of the section subtitles (“CC”, “foreign-language parts”), and “added” for one added later; “none” where there is none | the record; an added one the catalog |
| **size** | GB, decimal, with one digit; MB below 1 GB | the catalog |
| **checked** | of a package: how it was verified last, in the words of the table versions, “12 Nov 2026 · every file” or “12 Nov 2026 · the records only”; “not verified yet” for one never verified | the catalog |

- **The record** of a package is its `package.json`, of an original its
  `source.json`, also of an original that is deleted: the table still says what
  it had.
- **A subtitle file that came with an original** is one of the original's
  subtitles, behind those inside its file.
- **“—”** stands where nothing says it: a file without a record, a record that
  can't be read, a storage that is away, which is then not asked, and
  **checked** of every file but a package, which the catalog keeps and so says
  while its storage is away, too.
- **A fact the record doesn't have is left out** of its line: a bit rate the
  file never said, the range of a picture, the channels of a track.
- **A subtitle added later** stands with the title's package, and with its
  original while it has no package.
- **Several tracks** stand one under another, four at most; under them “+8”, a
  button that shows the others. It stays under the open list as “−8” and folds
  it again.
- **A value is never broken**: a line breaks only after “ · ” and between a
  language and what follows it.
- **Codecs are named**, never written as the players' codes: HEVC, H.264, AV1,
  VP9, MPEG-2, VC-1, MPEG-4; AAC, E-AC-3, AC-3, DTS, DTS-HD MA, TrueHD, FLAC,
  Opus, MP3, PCM; “Atmos” after one where the record says so; subtitles
  WebVTT, PGS, VobSub, SRT, ASS. A codec the list does not have is written as
  the record has it.
- **Channels** are written as their layout, “2.0”, “5.1”, “7.1”.
- **Ranges** are “SDR”, “HDR10”, “HDR10+”, “HLG” and “Dolby Vision”; “HDR”
  where an older record says no more.
- **A language** is written by its name, with the script or the region its
  code names and the variant its record names, “Chinese (Simplified)”;
  “Unknown” for none.
- **Where the columns don't all fit**, as in a window 1280 pixels wide, kind
  and storage stand above the path in one column, “file”, and video, audio,
  subtitles, size and checked stay beside it.
- **On a narrower screen** video, audio, subtitles, size and checked drop
  under the row first, and on a phone storage and path too.

The table is read after the page: the page opens as fast as without it, and
the columns the record fills follow.

### subtitles

The tab lists the subtitles a viewer can choose for the title: the title's
own first, then those that were added, as katalog-manager lists them.

| Column | Shows |
|---|---|
| **language** | the language's name and its tag: “German (de)” |
| **kind** | “full”, “foreign-language parts” (the lines that come on by themselves) or “CC” (with the sounds described), a badge |
| **format** | the format as the catalog names it |
| **from** | “the file” for the title's own; “by hand” for one an admin added; “an addon” for one an addon attached; “made (AI)”; “made (OCR)” |
| **added** | for one that was added: when |

- **add subtitle file**, the emphasized button, opens a dialog: **File**, a
  `.srt` or `.vtt` file, with the hint “A .srt or .vtt file in UTF-8, 5 MB or
  less.”; **Language**, a select of languages by name, those the tab tracks
  offers, with “another language…”, which opens **Language tag** and the hint
  “As en, de or zh-Hans.”; **Kind**, a select of the three kinds, full first;
  **cancel** and
  **add subtitle**. The subtitle is in the list at once, and every app offers
  it from then on; nothing is packaged again. The toast says “Subtitle added”.
- **remove**, in the menu of a row that was added, asks first: “German, by
  hand, stops showing in every app.”, **cancel**, **remove subtitle**. The
  title's own subtitles have no menu.
- A subtitle can be added to a title that has a version in the library. For
  any other the dialog says why not (section States).

### extras

The tab lists the title's extras, in the order a viewer sees them. A removed
extra is not listed.

| Column | Shows |
|---|---|
| **title** | what the extra is called |
| **kind** | trailer, teaser, featurette, behind the scenes, making of, deleted scene, interview, gag reel, short or other, a badge |
| **language** | the language spoken in it, or “—” |
| **season** | a series' extra: the season it belongs to, “specials” for season 0, “—” for the whole series |
| **length** | how long it plays |
| **state** | the status below |

| An extra, as the catalog has it | State | Meaning | The line under it |
|---|---|---|---|
| pending, queued | waiting | neutral | when it is sent again, where the catalog says so |
| transcoding, transcoded, packaging | being packaged | information | |
| ready | ready | success | |
| failed | failed | error | its last error, under **details** |
| missing | file missing | warning | “Hidden until the file is back.” |

- **add extra**, the emphasized button, opens a dialog: **File**, with
  **choose file**; **Kind**, a select of the ten kinds; **Title**, with the
  hint “Left empty, it is named after its kind.”; **Language**, a select that
  starts on “not set”; on a series **Season**, a select of “the whole series”,
  its seasons and “specials”; **cancel** and **add extra**. The toast says
  “Extra added”, and the extra stands in the list as waiting.
- **choose file** opens the folders an extra can be taken in from, one level
  at a time: the folders of a level and its video files, each file with its
  size; a path of the folders opened so far, each a way back; **choose this
  file** on the file pressed. An extra's file lies on the storage the platform
  mounts already: nothing is uploaded.
- **package again** and **remove**, in a row's menu. Remove asks first: “It
  stops playing at once. Its file stays where it is, and its package is
  deleted a day later.”, **cancel**, **remove extra**.
- **package all again**, a quiet button in the toolbar, packages every extra
  of the title again. The toast says how many: “2 extras queued to be packaged
  again”.

## A series' page

One page: the head with the series' numbers, then every season with its
episodes, then the series' own tabs. It has no tab episodes.

### The head

From the top: “series”, the button that leads back; the poster; the title; the
badges “series”, the year, the rating after a star and the status; then these
facts, each a name and its value:

| Name | Value |
|---|---|
| **seasons** | as in the series table |
| **episodes** | as in the series table |
| **missing** | as in the series table |
| **ready** | as in the series table |
| **files gone** | as in the series table |
| **size** | as in the series table; left out where nothing is recorded |
| **genres** | the series' genres; left out without one |
| **age** | the age from which the series may be seen, “12”; left out where none is known |
| **episode list** | the day the series' list was last read, or why there is no number (section Missing episodes) |

Then the buttons: **details**, a quiet button that moves to the series' tabs
below and puts the focus there, and the buttons a title's page has, as they do
today.

### The seasons

Over them, **expand all** and **collapse all**. Then one season after the
other, each opening and closing: the numbered seasons in order, then “no
season”, the episodes that have no season number, and last “specials”, season 0.
A season's header is a button, reached by the Tab key and pressed with Enter or
Space, and a screen reader hears whether the season is open. The header names
the season, “season 2”, and says of it:

| Name | Value |
|---|---|
| **episodes** | how many the season has; “8 of 10” where it lacks some (section Missing episodes) |
| **ready** | how many of them are ready |
| **failed** | how many have the status failed or partly failed |
| **files gone** | how many have a file that is gone, whatever their status says |

An open season lists its episodes by episode number, those without one last,
each row one link to the episode's page:

1. the episode number;
2. its picture, 16 : 9: the frame or the still the catalog has for the episode,
   else the series' backdrop;
3. its title;
4. its length, “54 min”;
5. its status.

On a phone the length and the status stand under the title.

- **Open at first** is one season: the first, in the order above, that has an
  episode with the status failed or partly failed, or a file that is gone; else
  the newest, the highest season number; else the first. An address that names
  a season, `season` with its number, `0` for the specials or `none`, opens
  that one instead and brings it into view.
- **The page stays.** When it reads again, what the admin opened or closed
  stays as it is.
- A series without an episode shows “no episodes” in place of the seasons.

### The series' own tabs

Under the seasons, the heading “series” and the tabs of a title's page that a
series has, in their order: details, artwork, files, extras, trailers, cast,
chapters, segments, steps, diagnostics, each as soon as it is there (changes
K.C5, K.C11, K.C13 and K.C18); until then today's overview, steps, assets,
segments, chapters, trailers, cast and diagnostics. The genres are in the head
and not said again on details. The tab is part of the address as on any title's
page; an address that names one opens with the tabs in view. `tab=episodes`, of
a link made before, opens the page as it is.

## An episode's page

A title's page, with these differences:

- **The way back** is two buttons: the series' title, which leads to the
  series' page, and the season, “season 2” or “specials”, which leads there
  with that season open.
- **The episode before and after**, at the head's right, two buttons named by
  their places, “S02E02” and “S02E04”; on a phone under the way back. A screen
  reader hears “previous” and “next” before them. The order is the one the
  seasons are listed in: by season and episode number, the episodes without a
  season after the numbered seasons, the specials last. The first episode has
  no button before it, the last none after. An episode whose place has no
  numbers has “previous” and “next” as the buttons' words.
- **The head** has the badges “episode”, its place, “S02E03”, the year, the
  rating, “packaged” where it is, and the status.
- **Its picture** is the one its row on the series' page shows, 16 : 9.
- **After delete**, the console opens the series' page with the episode's
  season open, and says there what was deleted.

An episode without a series has a title's page: it leads back to other and has
no buttons before and after.

## Missing episodes

The catalog says of a series which of its episodes the library lacks. katalog-manager reads the list of the series'
episodes from the reference database the series is matched to, TMDB, and
compares it with the episodes it has. No addon is needed for it. Fetching what
is missing is an addon's, and no view names one.

The figures show the target with made-up titles and numbers, on 28 December
2026.

### Which episode is missing

| An episode is | When | It shows as |
|---|---|---|
| there | the series has an episode of its season and number, with a file of its own or in another episode's file | as today |
| missing | the list has it in a season of number 1 or more, its day is before today, and it is not there | counted; a row with the status “missing” |
| not aired | the list has it in such a season, its day is today or later or the list names none, and it is not there | not counted; a row with the status “not aired” |

- **Today** is the server's day in UTC, so an episode is missing from 00:00 UTC
  after the day the list names. A day has no hour: an episode shown on the
  evening of that day far to the west counts a few hours early.
- **A file that is gone** leaves its episode there. It counts in “files gone”,
  not in “missing”, and so does an episode that lost its file because the
  episode holding it was removed: it stays there, with its own status.
- **Specials**, season 0, are neither counted nor listed. Their rows are as
  today.
- **Nothing is stored as missing.** It is worked out from the list and the
  library as it is asked for, so a new day makes an episode missing without
  anything being read.

### Where the number is unknown

A number that could be wrong isn't shown. Where one of these holds, the series'
number is unknown: it reads “—”, the series has no row for a missing or an
unaired episode, its seasons count no “of”, and the view missing leaves it out.
The fact **episode list** in the head of the series' page says which it is.
Where more than one holds, the first from the top is said.

| episode list | When |
|---|---|
| “not matched” | the series is not matched, or it is described by hand |
| “matched twice” | another series of the catalog has the same match |
| “not read” | it is matched, and no list of that match has been read yet |
| “no list” | the reference database gives no list for it, or one without an episode in a season of number 1 or more |
| “numbers differ” | the series has an episode of season 1 or more that the list doesn't have, or an episode without a season or a number |
| the day, “27 Dec 2026” | none of these: the day the list was last read, and the number is known |

- **One episode that doesn't fit hides the whole series' number**, not its
  season's alone: where the library and the list cut a series into seasons
  differently, the other seasons would show episodes as missing that are there.
  Each episode the list doesn't have carries the badge “not listed” in its row,
  so that it can be found, renumbered, or the series matched again. An episode
  the list doesn't have makes the number unknown, and the list is read once more
  at the next pass, within minutes, so that a new episode is not taken for a
  wrong one for long.
- **What this does not see.** An order of episodes whose numbers all fit the
  list but name other episodes is taken as it is. One long file that the list
  has as two episodes, named as one, shows the second as missing; naming it as
  both, “S01E01-E02”, mends that.

### In the view series

![Figure 1: The view series with the column and the filter missing, on a computer, at 1280 × 800](./img/series-missing-computer.png)

Figure 1: The view series with the column and the filter **missing**, on a
computer, at 1280 × 800.

The column **missing** stands after **episodes**, sorts the series with the
most first and puts “—” last either way. The filter **missing** picks the
series with a missing episode, those with none, or those whose number is
unknown. download CSV has the number in its last column.

![Figure 2: The view series as posters, on a phone held upright, at 360 × 780](./img/series-missing-posters-phone.png)

Figure 2: The view series as posters, on a phone held upright, at 360 × 780.

On a poster a series that is missing episodes is marked “missing 12”, in the
design system's warning colour. A poster has one mark: a status that is to be
seen to, “files gone” among them, comes before it. “missing” is no status of a
title: it changes none and puts nothing into needs attention.

### On the series' page

![Figure 3: A series' page with episodes missing, episodes not aired, and a season the library has nothing of, on a computer, at 1280 wide](./img/series-page-missing-computer.png)

Figure 3: A series' page with episodes missing, episodes not aired, and a
season the library has nothing of, on a computer, at 1280 wide.

![Figure 4: On a phone, the same series with its third season open, and a series whose numbers differ](./img/series-page-missing-phones.png)

Figure 4: On a phone, the same series with its third season open, and a series
whose numbers differ.

- **The head** has **missing** after **episodes**, and **episode list** as its
  last fact. **seasons** and **episodes** count what is there, as today.
- **Every season the list has** stands among the seasons, one the library has
  nothing of too.
- **episodes of a season** reads “8 of 10” where the season lacks some: those
  there, of those there and those missing. Episodes not aired are in neither
  number. A season that lacks none reads “6”, as today.
- **A season the library has nothing of** has **episodes** as its one fact,
  “0 of 8”, and where none of its episodes has aired, “not aired”.
- **A row for an episode that isn't there** stands at its number: the number,
  an empty frame with a dashed line, the title the list has, else “—”, the day
  in the place of the length, left out where the list names none, and the
  status, “missing” in the warning colour or “not aired” in the neutral one.
  It is no link and opens nothing, and the catalog fetches no picture for it.
- **Open at first** is as today, the newest being the highest numbered season
  with an episode there. An address that names a season opens it, one the
  library has nothing of too.
- **A series without an episode** shows the seasons of its list, where it has
  one, and “no episodes” where it has none.

### The view missing

![Figure 5: The view missing, on a computer, at 1280 × 800](./img/missing-computer.png)

Figure 5: The view **missing**, on a computer, at 1280 × 800.

Every missing episode of the library, in one list. It is a view of its own,
**missing** in the catalog's navigation after series, because its rows are
episodes, with columns, filters and a CSV that neither the table nor the
posters of series can hold. It stands in the navigation whether it has rows or
not.

| Column | Shows | Sorts | Folds |
|---|---|---|---|
| **series** | the series' title, a link to its page with the episode's season open; the row's name | by the series' title, A first, then by season and episode | never |
| **episode** | its place, “S03E06” | | never |
| **title** | the title the list has, else “—” | | second |
| **aired** | the day the list names | newest first; the order the view opens in | second |

- **Search and filter.** “search missing episodes” finds a series' or an
  episode's title; the filter **library** picks a library's series. The address
  has `q`, `library`, `sort` (`aired`, `series`) and `dir`.
- **series unknown** stands under the filter bar with the number of series,
  in the library chosen, whose number is unknown, and leads to the view series
  with its filter missing on “unknown”. At 0 it is no link.
- **The rest is a list's** (section Lists): the count of all, 50 rows at a time
  and **download CSV**. With nothing missing it shows “no missing episodes”.

### Keeping the lists

- **Read** when a series is matched, and each time it is read anew: the episodes
  of every season of number 1 or more, each with its season, number, title and
  day, and nothing else of them.
- **Read again** daily for a series that still runs, and every 30 days for one
  the reference database has as ended or cancelled: one series after another,
  no faster than the catalog already reads it. Where the catalog doesn't follow
  the database's changes (`TMDB_REFRESH_INTERVAL` 0), a list is read only as
  its series is.
- **A read that fails** leaves the list and its day as they are, and is tried
  again the next day. A list is replaced as a whole or not at all.
- **A table of its own**: for a series, its list, with the match it was read of
  and when, and the listed episodes. They are never items: nothing that isn't
  there appears in the library, in a viewer's app, in a count, in a collection
  or in an export.

| When | The list | The number |
|---|---|---|
| the series is locked against enrichment | read all the same: it is no field of the title | as before |
| the series is matched by hand, or its match changes | the list of the new match is read with it; one of the earlier match is not used | unknown, “not read”, until then |
| the series is described by hand | not used | unknown, “not matched” |
| an episode is added | read once more where it doesn't have the episode | one fewer at once; where the list doesn't have it, unknown, “numbers differ” |
| an episode is removed | as before | one more |
| the series moves to another library | goes with it | counted in that library |
| the series is removed | removed with it | gone |

### Not specified here

A title's missing episodes as facts that an addon or a flow can take is open.

## Collections

The view **collections** of the catalog app lists the catalog's collections.
What a collection is, and what the catalog does with one by itself, is in
[the library](./library.md).

| Column | Shows | Sorts |
|---|---|---|
| **name** | the collection's name, a link to its page; the row's name | A first; the order the view opens in |
| **titles** | how many it holds | most first |
| **made by** | “the catalog” or “by hand”, a badge | |
| **changed** | when it last changed | newest first |

The search, “search collections”, finds the words in a name (`q`); the filter
**made by** has all, the catalog and by hand (`by`: `catalog`, `hand`); the
sort is `sort` (`name`, `titles`, `changed`) and `dir`. **new collection**,
the emphasized button, opens a dialog with **Name**, of 1 to 120 characters,
**Description**, of 2,000 at most, **cancel** and **create collection**, and
then the new collection's page.

A collection's page shows:

1. **Its name**, the page's heading, the badge of who made it, and its
   description. **edit** opens a dialog with **Name** and **Description**,
   **cancel** and **save changes**. **delete** asks first: “The collection
   goes. Its titles stay in the library.”, **cancel**, **delete collection**.
2. **On a collection the catalog made**, a line under its head: “The catalog
   made this collection and keeps it up to date. A change to its name, its
   description or its titles makes it a collection by hand, which the catalog
   leaves as it is.” After such a change the badge reads “by hand”. A picture
   chosen or uploaded changes nothing of who made it.
3. **hand back to the catalog**, a quiet button on a collection made by hand.
   It asks first: “The catalog sets this collection's name, description and
   titles again. The changes made by hand to them go.”, **cancel**, **hand
   back**. A collection the catalog never made can't be handed back: the
   server refuses, and a banner says its sentence.
4. **artwork**: a poster and a backdrop, each as on a title's tab artwork: the
   picture in use, the choices enrichment has for the collection, **upload**
   and **use the catalog's choice**.
5. **titles**: its titles in its order, as a table: **#**, the place;
   the poster; **title**, a link to the title's page; **type**; **year**. A
   row's menu holds **move up**, **move down** and **remove**; the first row
   has no move up, the last no move down. Each applies at once. The table
   holds every title of the collection, 500 at most, and does not sort.
6. **add titles**, the emphasized button, opens a dialog: a search, “search
   titles”, and under it the movies and series that match, each with a
   checkbox; a title that is in the collection already is ticked, closed and
   marked “in the collection”. **cancel**, and **add 3 titles**, which names
   how many are ticked and puts them at the end of the order. The toast says
   “3 titles added”.

## Libraries

The view **libraries** of catalog admin lists the libraries, by name. It has
no filter bar: a household has a handful. What a library and its folders are,
and their rules, is in [the library](./library.md).

| Column | Shows |
|---|---|
| **name** | the library's name, a link to its page; the row's name |
| **kind** | “movies” or “shows”, a badge |
| **folders** | how many folders it has; in a line under it, how many of them can't be reached: “1 unavailable” |
| **titles** | how many titles it holds |
| **files gone** | how many of its titles have a file that is gone, a link to the view movies or series, by the library's kind, with this library and file gone chosen; “—” for none |
| **audience** | who sees the library: “everyone”, or how many of the household's people, “3 of 5 people” |
| **scans** | “when files change”, “every hour” with the interval it has, or “only by hand”; for a library that can't be watched, “at intervals”, with the server's reason in a line under it |
| **last scan** | when its last scan began; while one runs, “running”, a link to it |

**add library**, the emphasized button, opens a dialog: **Name**, of 1 to 60
characters; **Kind**, a select of movies and shows, which never changes
afterwards; **Folder**, with **choose folder**, which may stay empty;
**Scans**, as on a library's page; **cancel** and **add library**. It then
opens the new library's page; with a folder, the library's first scan has
started.

A library's page shows:

1. **Its name**, the page's heading, the badge of its kind, and its id,
   `kids-movies`, which the catalog gives it and never changes.
2. **scan now**, the emphasized button: a full scan of this library. The toast
   says “Scan started”. While a scan of the library runs, the page says “A
   scan is running.”, with **open it**, a link to that scan's page, and scan
   now is not offered.
3. **A library that can't be watched** has a warning banner with the server's
   reason: “The storage of media:/films doesn't report changes. The library is
   scanned at intervals instead.”
4. **Who sees it**, a line: “Everyone who signs in sees this library's
   titles.”, or “3 of 5 people see this library's titles: Alex, Mia and Sam.”,
   with five names at most and then “and 4 more”; and **change in people**, a
   link to the portal's people view. Who sees a library is a right of each
   person and is changed on that person's page
   ([people](../portal/people.md)), not here.
5. **Its fields**, a form with **cancel** and **save changes**:
   - **Name**.
   - **Scans**, a select of “when files change”, “on a schedule” and “only by
     hand”; with on a schedule, **Every**, a number and its unit, minutes,
     hours or days, from 1 minute to 7 days, which starts at 1 hour. A
     sentence under it says what the choice does: “The library is scanned
     when its files change, and in full every night.”, “The library is
     scanned in full at this interval.” or “The library is scanned only when
     someone starts a scan.”
6. **folders**, a table: **folder**, as the catalog writes it,
   `archive:/films`, with the badge “default folder” on the folder the catalog
   scanned before it had libraries; **titles**, how many of the library's
   titles have their file in it; and, for a folder the last scan could not
   reach, the status “unavailable”, warning, with since when and the server's
   reason in the line under it. A row's menu holds **remove**, except on the
   default folder. **add folder** stands over the table.
7. **last scans**: the library's five last scans, with the columns of the view
   scans, and **every scan of this library**, a link to that view with the
   library chosen.
8. **delete**, in the page's head, which asks first, in one of three ways.
   For a library without titles: “The library goes. Its folders are free
   again, and no file is deleted.”, **cancel**, **delete library**. For one
   that holds titles: **Move its titles to**, a select of the other libraries
   of its kind, and “Its 412 titles move to the library chosen. Its folders
   are free again, and no file is deleted.”, **cancel**, **delete library**.
   For one that holds titles while no other library of its kind exists: “This
   library still holds titles. Move them to another library of its kind
   first.”, and **cancel** alone.

**add folder** and **choose folder** open the same dialog, the folder chooser.

- It opens on the volumes the platform mounts, by name. A volume opens its
  folders, a folder its folders, one level at a time, each by its name; a path
  of the folders opened so far stands over the list, each a way back. A level
  lists 500 folders at most, and says how many more there are: “212 more
  folders are not listed.”
- A folder the catalog would not take says why in a line under its name, in
  the server's sentence, “This folder is already in a library.” It can still
  be opened.
- **Move the titles already taken in from this folder to this library**, a
  checkbox, not ticked: without it a title that was made from a file in the
  folder keeps the library it has.
- Its emphasized button takes the folder that is open: **add this folder** on
  a library's page, where it adds the folder at once and the library's scan
  starts; **choose this folder** in the dialog add library, where the folder
  is added with the library. The button is closed while the folder that is
  open can't be taken.

The audience is not the catalog's to keep. The console works it out from
portal-api's list of people, which says for each person the libraries their
right names: a library is seen by everyone who has no such right and by those
whose right names it. Where the console can't read that list, the column shows
“—” and the page's line is left out.

**remove**, on a folder, asks first: “The catalog stops looking in this
folder. The titles it took in from it stay in the library, and no file is
deleted.”, **cancel**, **remove folder**.

A movie's or a series' library is changed on the title's tab details: beside
the library's name stands **move**, a quiet button, which opens a dialog with
**Library**, a select of the other libraries of the title's kind, **cancel**
and **move title**. The toast says “Moved to Kids”. An episode moves with its
series and has no such button; neither has a title when no other library of
its kind exists.

## Storages

Built with K.C37, but for the column **originals**, which comes with L.C26. The
view **storages** of catalog admin is in the navigation, after libraries, only
while the library's layout is `v2` and either the platform mounts a further
volume or the catalog has more than one storage: a storage whose volume is not
mounted any more is still shown. What a storage is, and its rules, are in
[the library](./library.md#storages).

One table, a row for each storage:

| Column | Shows |
|---|---|
| **name** | the storage's name |
| **state** | “connected”; “nearly full” and “full”, warning; “away”, critical, with since when in the line under it |
| **new titles** | “yes” or “no” |
| **size** | its size; “—” where it never said one |
| **free** | what is free, or was when it was last connected |
| **promised** | what the titles under way still need; “0 MB” for nothing |
| **leaves free** | “5 %” |
| **when full** | “wait”, or a storage's name; “—” for a storage that takes no new titles |
| **originals** | “kept” or “as set”; the column, and its select in the dialog, only where katalog-manager says it of a storage (L.C26) |
| **titles** | how many movies and episodes lie on it |

A row's menu holds **edit** and, for a storage without a title other than the
first one, **remove**, which asks first. **edit** opens a dialog with **new
titles**, a checkbox that is closed where it is ticked, as one storage always
takes them; **leaves free**, a whole number from 1 to 50, in per cent; **when
full**, a select of wait and the other storages; **originals**, a select of kept
and as set; **cancel** and **save changes**. **add storage**, over the table
while a mounted volume is no storage yet, opens a dialog with **volume**, a
select of these volumes, **cancel** and **add storage**. With one storage its row
has no menu.

What a dialog has chosen it never changes to something else: a volume that went
meanwhile leaves nothing chosen, and a storage that went leaves **when full** at
wait.

The table is read again every 30 seconds, when the catalog changes, and when the
window comes back to the front. It does not wait for the volumes, which are asked
apart from it. A read without an answer after 30 seconds has failed: the page says
so, keeps what it shows, and offers **try again**.

A title's tab details has **storage** under the form, beside its library, while
there is more than one. A title that waits for its storage or for room says so
as every title that waits does (section A title that waits): **waits for**
“storage”, which katalog-manager writes as `waits_for=storage-away`; “room”,
written as `waits_for=no-room`; or “fast: not mounted”, with the storage's name,
written as `waits_for=not-mounted:fast`, where the step's worker has no such
volume.

### Moves between storages

Built with K.C38, in no release yet. What a move is, and when a title goes by
itself, is in [the library](./library.md#moving-a-title).

- **The table of storages** gets the columns **finished titles**, “stay” or a storage's
  name; **to go**, how many titles still have to move, “—” with stay; and **not
  moved**, how many can't, in the warning colour above 0. A number above 0 is a link: it
  sets the filters of the table moves to that storage and “to go” or “stays”.
- **The dialog edit** gets **finished titles**, a select of stay and the storages whose
  own titles stay. Where another storage is chosen than before, what would go stands under
  it: **titles**, **size**, **free**, what is free on that storage, and **fits**, “yes”, or
  “no” in the warning colour. A “no” doesn't close **save changes**: what doesn't fit waits
  for room.
- **Under it stands the table moves,** once there is one: a row for each move that runs,
  waits or stays, and for each title whose old folder is still there. Over it are the
  filters **storage** and **state**, each with “all”; “to go” lists the titles still to
  go, which stand in the table only then.

| Column | Shows |
|---|---|
| **title** | the title, a link to its page; “not in catalog”, without a link, for one removed since |
| **from**, **to** | the storages' names |
| **state** | “copying”, “checking”, “waiting”, “moved”; “stays”, warning; “to go”, only where the filter asks for it |
| **waits for** | “work”, “original”, “room”, “storage”, “large: not mounted”, “hours”, “turn”, “another try”; for one that stays, “damaged”, “file gone”, “not a file”, “failed” or “ended”, and under it the file, where it is one |
| **size** | what its folder holds |
| **done** | “40 %” |

A row's menu holds **end move** until the switch. A title's tab details has, beside
**storage**, the quiet button **move**, which opens the dialog “move title” with **storage**, a select
of the other storages, **size**, of a series **episodes**, how many move with it,
**cancel** and **move title**. While the title moves, its head says **moves to** and
the storage's name, and the button is closed.

## Scans

The view **scans** of catalog admin lists the scans, the newest first. What a
scan does and keeps is in [the library](./library.md).

| Column | Shows | Sorts | Folds |
|---|---|---|---|
| **when** | when the scan began, a link to its page; the row's name | newest first; the order the view opens in | never |
| **library** | the library scanned, a link to its page | | never |
| **started by** | what started it, in the server's words: an admin's name, “the schedule”, “a file change”, “the nightly scan”, “the platform”, “the catalog, after it started” or “a new folder” | | second |
| **state** | “running”, information; “done”, neutral; “failed”, error, with the scan's error in the line under it | | never |
| **added** | the files it added | most first | first |
| **changed** | the files it found changed | most first | first |
| **gone** | the files it found gone | most first | first |
| **passed over** | the files it passed over | most first | second |
| **took** | how long it ran: “42 s”, “3 min” | longest first | first |

| Filter | Values | In the address |
|---|---|---|
| **library** | all, then the libraries by name | `library`, the library's id |
| **started by** | all, an admin, the schedule, a file change | `by`: `admin`, `schedule`, `watch` |
| **state** | all, running, done, failed | `state` |
| **changes** | all, with changes: the scans that added, changed, lost or passed over a file | `changes`: `1` |
| the sort | a column that sorts, and its direction | `sort`: `when`, `added`, `changed`, `gone`, `passed`, `took`; `dir` |

**scan now**, the emphasized button of the toolbar, starts a full scan. With
one library it scans that library; with several it opens a menu of “every
library” and each library by name. The toast says “scan started”, or “3 scans
started”. A library that is being scanned is not scanned twice: its running
scan is the answer. Where the libraries can't be had, it starts a scan of
everything.

The view reads again when the catalog's stream says something changed, when
the window comes back to the front, and every 10 seconds while a scan it shows
is running, as a scan that finds nothing new says nothing on the stream. A
window out of sight reads nothing; it reads once when it is back.

Where the view differs from the above:

- “when” is not a link until a scan has its page (K.C22), and “library” not
  until a library has one (K.C20).
- A scan that took in only the files that had changed says “the changed files”
  under what started it.
- For the library the filter names, or the only one, the view says above the
  table when it is scanned by itself (“scans”: “when files change”, “every 6
  hours” or “only by hand”), when next (“next scan”, the date cell) and whether
  its folders are watched (“watching”: “on”, or “unavailable”, warning, with
  katalog-manager's line under it). A fact katalog-manager doesn't say is left
  out.
- A column that moves under “when” loses its header. So while one that sorts
  has moved, a select **sort** stands beside **scan now**. In a table under
  272 px (17 times the text size) “library” and “state” move under “when” too.
- Against a katalog-manager without the list of scans, or a catalog whose
  database is older than that list, the view lists the newest 200 scans with
  “when”, “state”, “files”, “inserted” and “updated”, without filters or a sort,
  and **scan now** scans everything.

### A scan's page

The page is the design system's
[worklist](https://nalet.github.io/design-system/patterns/worklist/). Its
heading names the library, “scan of Movies”. The line under it says when it
began, what started it, whether it walked the library's folders or took the
files that were reported changed, and how long it took: “12 Nov 2026, 14:00 ·
started by the schedule · a full scan · took 42 s”, “… · started by a file
change · the changed files · took 4 s”. A scan that failed says its error
there too.

- **The tabs** count the scan's files by what happened to them and filter the
  table: **everything**, **added**, **changed**, **gone**, **passed over**
  (`show`: `added`, `changed`, `gone`, `passed`).
- **The search**, “search files”, finds the words in a file's path (`q`).
- **download CSV** is in the toolbar: the scan's files as katalog-manager
  writes them, for the tab and the search that are set.
- **A scan that found more files than it lists** says so in a banner: “This
  scan found 12,400 more files than it lists.”

| Column | Shows | Sorts |
|---|---|---|
| **file** | the file's path inside its library's folder; the row's name | A first; the order the page opens in |
| **what happened** | a status: “added”, “changed” or “gone”, neutral; “passed over”, warning. The line under it is the scan's own sentence for the file: “Taken in as “Big Buck Bunny”.”, “The file is still being written. The next scan takes it in.” | |
| **title** | the title the file belongs to, a link to its page; “—” for a file that has none | |
| **match** | that title's match as it is now: “matched”, “not matched”, “by hand”; “—” without a title | |

A row with a title has a menu: **open title**, and, while the title is not
matched, **match by hand** and **describe by hand** (section Match by hand and
describe by hand). A row without a title has no menu; for a file that was
passed over, its sentence says what to do.

While the scan runs, the page says “Scanning…” beside the loader, and reads
again every 10 seconds; it lists what the scan has found by then.

## Leftovers

The view **leftovers** of catalog admin lists the handoff and package folders
of titles and extras the catalog no longer has, as `leftovers` answers them: by
path, 50 at a time.

| Column | Shows | Folds |
|---|---|---|
| **title** | the title, as its removal kept it, or “—” | never |
| **removed on** | a date cell | second |
| **kind** | “handoff” or “package” | first |
| **folder** | the folder's path | second |
| **size** | its size, or “—” where it could not be read whole | first |
| **state** | the status below | second |

A row with more to say of its state has it under **details**, in the server's
words. The folders that could not be read are named below the list, each as
“not read”; where there are only those, they stand in place of the list.

| State, as katalog-manager has it | Shown | Meaning | Can be removed |
|---|---|---|---|
| `REMOVABLE` | removable | information | yes |
| `LINK` | link | warning | no |
| `UNREADABLE` | unreadable | warning | no |
| `UNKNOWN`, and one the console doesn't know | unknown | neutral | no |
| `IN_USE` | in use | neutral | no |
| `ORIGINAL` | original | warning | no |
| `RESTORABLE` | can be taken in again | neutral | no |
| `KEPT` | kept by the removal | neutral | no |
| `WRITTEN` | being written | information | no |

- **remove**, in the menu of a removable row, asks first, in the dialog
  **remove leftovers**: the title and when it was removed; **what goes**, every
  removable folder of the title with its size; **what stays**, its other
  folders with their state; and what was not read. **cancel**, and **remove**,
  a danger button. A removal takes the title's removable folders together
  (`removeLeftovers`).
- **Before it sends**, the console reads the title's folders again. Where what
  goes is no longer what was shown, nothing is sent: the dialog shows the
  folders as they are now, under “folders changed”.
- **After it**, the toast says “removed”. A removal that kept a folder, removed
  fewer than shown or could not read one is a warning banner, “partly removed”
  or “not removed”, with what happened under **details**. A refusal leaves the
  dialog open under “couldn’t remove the leftovers”, with the server's words
  under **details**.
- **It is not read again** on the catalog's stream, as each read walks the
  disks: it reads when it opens, when the window comes back to the front and
  after a removal.
- **Nothing left** shows “no leftovers”. A katalog-manager without the list
  shows “couldn’t load the leftovers”.

## Settings

The view **settings** of catalog admin is one page of every setting the
catalog has. No key is typed, and no setting is made by hand.

1. **keys**, first, a card of its own: the four keys of the reference data
   services. A key is write-only, as today: the card says “set” or “not set”
   for each, and has a field for a new key, **set**, and **clear** on a key
   that is set. It is not part of the form below.
2. **The form**: one card for each group, in the order of the table below,
   with the group's name as its title. A setting is one field: its name as the
   label; under it one sentence that says what it does; its control; and
   “Default:” with its default, “Default: 24 hours.” **reset**, a quiet button
   beside a field whose value is not its default, puts the default into the
   field.
3. **The foot**, in view while the form scrolls: “unsaved changes” while a
   value differs from the saved one, **cancel**, and **save changes**, the one
   emphasized button. Saving checks every field, shows each mistake at its
   field with how to fix it, and names them in a banner over the form; with
   none, it saves, and the toast says “Settings saved”. A setting takes effect
   the next time the catalog reads it; nothing is restarted.
4. **other settings**, last, and only when there are any: the rows of the
   catalog's settings whose key the catalog doesn't know, with the sentence
   “The catalog doesn't know these settings. They have no effect.”, each with
   its **key**, its **value** and **remove**. None can be added.

The controls are the design system's. An on or off setting is a checkbox,
because it is saved with the form; the design system's switch is for a setting
that applies at once. A setting that is one of a few values is a select. A
number is an input with its unit after it. A duration is a number and a
select of its unit, seconds, minutes, hours or days. A time of day is an input
that takes “22:00”. A list is one input, its values separated by commas.

- **A value at its default is not stored**: saving a field that holds its
  default removes the setting, so a default that changes with a release
  reaches it.
- **A stored value the catalog can't read**, as one typed by hand before, is
  shown with the error “The stored value “abc” can't be read, so the default
  is in force.” over the field, which holds the default.
- **Originals**, changed to “deleted once their package is verified”, asks
  before the form is saved: “From now on the catalog deletes a title's
  original once its package is verified and lacks nothing the rules keep. A
  deleted original can't be brought back once its time in the trash is over.”,
  **cancel**, and **delete originals**, a danger button.
- **Library layout** is shown and not changed here: the library's migration
  switches it. While it is `legacy`, the catalog records no versions and
  deletes no original, so Originals is shown and not changed either, with the
  sentence “No original is deleted while the library's layout is legacy.”

### The settings

The catalog and the packager read 43 settings today. “Stored” is the value
the form writes for a choice. [The library](./library.md) adds three to the
group scanning, `scan.settle`, `scan.nightly` and `scan.sidecars`, with their
names, controls and sentences; the form shows them with the others once
katalog-manager lists them. Three more get a group storages in the form (K.C24):
`library.move.rate` and `library.move.window`, which the catalog reads since L.C27, and
`library.verify.again`, since L.C33. Until the form is built the three are
stored as every other setting, with **new setting** or `zae catalog settings add`.

| Key | Name | Group | Control | Values | Default | The sentence under the name |
|---|---|---|---|---|---|---|
| `tmdb.api_key` | TMDB key | keys | write-only field | a TMDB read access token; TMDB is asked whether it is good before it is stored | not set | Titles are looked up at TMDB with it. |
| `omdb.api_key` | OMDb key | keys | write-only field | an API key | not set | A second source of descriptions, ratings and posters, asked where TMDB has nothing. |
| `fanart.api_key` | fanart.tv project key | keys | write-only field | an API key | not set | A source of posters and backdrops, asked where TMDB has no picture. |
| `fanart.client_key` | fanart.tv personal key | keys | write-only field | an API key | not set | Optional. With it, that source answers with its newest pictures. |
| `extras.scan` | Extras from the folders | scanning | checkbox | on, off; stored `on`, `off` | off | A scan takes in the files named or filed as a title's trailers and other extras. It applies from the next scan. |
| `ratings.countries` | Rating countries | age ratings | input | two-letter country codes separated by commas, in the order they are asked, of AU, BR, CA, CH, DE, DK, ES, FI, FR, GB, IE, IT, JP, KR, LU, MX, NL, NO, NZ, PT, RU, SE, SG, US | CH, DE, US | A title takes its age rating from the first of these countries that rates it. |
| `ratings.unrated_for_capped` | Titles without a rating | age ratings | select | “hidden from people with an age limit”, stored `hide`; “shown to everyone”, stored `show` | hidden from people with an age limit | Whether people with an age limit see the titles that nothing rates. |
| `packager.language_whitelist` | Languages shown | languages and sound | input | language codes of two or three letters separated by commas, as `en, de`; empty for every language | empty | The apps list a title's audio and subtitle tracks in these languages; tracks in other languages are packaged hidden. It applies to titles packaged from now on. |
| `packager.keep_original_if_single` | A title in hidden languages only | languages and sound | checkbox | on, off; stored `true`, `false` | on | A title whose every track is in a language not shown lists its tracks all the same. |
| `packager.stereo_loudness` | Stereo loudness | languages and sound | select and a number | “off”, stored `off`; “lifted to” a loudness from −35 to −10 LUFS, stored as the number | lifted to −20 LUFS | A quiet stereo track is lifted to this loudness when a title is packaged. |
| `subtitles.languages` | Subtitle languages | languages and sound | input | language tags separated by commas, as `en, de, zh-Hans`; empty for the languages shown | empty | Every title is to have a subtitle in each of these languages. |
| `library.layout` | Library layout | originals | shown, not changed | `legacy`, `v2` | legacy | How the library lies on storage. The library's migration switches it. |
| `library.originals` | Originals | originals | select | “kept”, stored `keep`; “deleted once their package is verified”, stored `delete-after-package` | kept | What becomes of a title's original once its package is complete and verified and lacks nothing the rules keep. |
| `library.retire.delay` | Wait before deleting | originals | number and unit | a duration of 0 or more | 10 minutes | How long a version has to be complete before the original it was made from is deleted. |
| `library.retire.rate` | Originals deleted a minute | originals | number | 1 or more | 30 | The most originals the catalog deletes in a minute. |
| `library.trash.grace` | Time in the trash | originals | number and unit | a duration of 0 or more; 0 deletes at once | 24 hours | How long a deleted original stays in the trash, where a deletion can be undone. Its space is freed when it leaves the trash. |
| `library.verify` | Check before deleting | originals | select | “every file's hash”, stored `full`; “the records only”, stored `chain` | every file's hash | How a version is checked before its original is deleted. |
| `library.verify.maxAge` | A full check holds for | originals | number and unit | a duration of 0 or more | 30 days | Within this time of a check of every file, the records alone are checked before an original is deleted. |
| `library.verify.new` | Verify new versions | originals | checkbox | on, off; stored `on`, `off` | on | Each new version is checked in full once, soon after it is made. |
| `library.superseded.grace` | A replaced version stays | originals | number and unit | a duration of 0 or more | 24 hours | How long a version stays after a newer one took its place. |
| `library.superseded.delay` | A replaced original stays | originals | number and unit | a duration of 0 or more; 0 for no wait | 7 days | How long the new file's version has to be complete before the original it replaced is deleted, so that a wrong file can be taken back. |
| `library.superseded.accept` | A replaced original may lose | originals | multi-select | the 17 losses of the section Words; none ticked is stored `none` | more audio channels, surround, lossless audio, object audio, 3D | What a replaced original may carry that the new version lacks, and still be deleted without an admin. Any other loss waits for an admin. |
| `library.replace.clients` | Addons that may replace a file | originals | input | client ids separated by commas; empty for none | empty | The addons that may give a title another file and have its old original deleted, each by the client id of its service account. |
| `library.retire.list` | Lists of originals to delete | originals | select | “off”, stored `off`; “dry run only”, stored `dry-run`; “on”, stored `on` | dry run only | What a list of chosen originals, sent through the API, may do. |
| `library.retire.list.maxAge` | A dry run holds for | originals | number and unit | a duration above 0 | 24 hours | How long a dry run's word on its titles holds for the run that deletes them. |
| `library.reencode.rate` | Titles sent each pass | processing again | number | 0 or more; 0 sends none | 4 | How many queued titles the catalog sends to be processed again each time it looks at the queue. |
| `library.reencode.inflight` | Titles processed at once | processing again | number | 1 or more | 4 | How many queued titles may be sent and not done at the same time. |
| `library.reencode.window` | Hours | processing again | select and two times | “any time”, stored empty; “between” two times of day, in the server's local time, stored as `23:00-07:00` | any time | When queued titles are sent to be processed again. |
| `compliance.pass` | Check titles against the rules | rules check | checkbox | on, off; stored `on`, `off` | on | The catalog checks the titles that need it in the background. Off, the rules view keeps what the last check found. |
| `compliance.readers` | Records read at once | rules check | number | 1 to 64 | 4 | How many records the check reads at the same time. |
| `compliance.nightly` | Daily check of every title | rules check | select and a time | “off”, stored `off`; “at” a time of day, in the server's local time, stored as `03:00` | at 03:00 | When every title is checked again each day. |
| `chapters.backfill` | Read missing chapters | chapters | checkbox | on, off; stored `on`, `off` | off | The catalog hands out the titles that miss their chapters, to be read again. |
| `chapters.backfill.window` | Hours | chapters | select and two times | “any time”, stored empty; “between” two times of day, in UTC, stored as `22:00-17:00` | between 22:00 and 17:00 UTC | When titles are handed out. |
| `chapters.backfill.inflight` | Titles out at once | chapters | number | 1 or more | 1 | How many titles may be handed out and not reported back at the same time. |
| `chapters.backfill.rate` | Titles an hour | chapters | number | 0 or more; 0 hands out none | 120 | The most titles handed out in an hour. |
| `chapters.backfill.records` | Records read an hour | chapters | number | 0 or more; 0 reads none, and every title goes to the analyzer | 3,600 | The most source records the catalog reads chapters from in an hour. |
| `chapters.backfill.lease` | A title counts as lost after | chapters | number and unit | a duration of 1 minute or more | 30 minutes | How long a title handed out is its worker's before it is handed out again. |
| `picture.backfill` | Measure missing picture areas | picture areas | checkbox | on, off; stored `on`, `off` | off | The catalog hands out the titles without a picture area, to be measured. |
| `picture.backfill.window` | Hours | picture areas | select and two times | “any time”, stored empty; “between” two times of day, in UTC, stored as `22:00-17:00` | between 22:00 and 17:00 UTC | When titles are handed out. |
| `picture.backfill.inflight` | Titles out at once | picture areas | number | 1 or more | 1 | How many titles may be handed out and not reported back at the same time. |
| `picture.backfill.rate` | Titles an hour | picture areas | number | 0 or more; 0 hands out none | 240 | The most titles handed out in an hour. |
| `picture.backfill.lease` | A title counts as lost after | picture areas | number and unit | a duration of 1 minute or more | 6 hours | How long a title handed out is its worker's before it is handed out again. |
| `validate.small_file_threshold_mb` | Small file (MB) | file check | number | 0 or more | 5 | **validate** reports a file of a title, other than its main file, that is smaller than this. |

A value of `library.superseded.accept` that names a language, as
`subtitleLanguages:de`, is set through the API; the form lists it after the 17
losses, by its name as it is, ticked, and it can be unticked.

## What katalog-manager offers for it

The console needs these of katalog-manager. Each is for admins alone, as every
field and route the console uses today, and each is reached under
`/api/manage`, the one path of katalog-manager the platform publishes. A name
in code face that katalog-manager has today is as it is; a new one is this
chapter's proposal.

### Titles, paged

The query `titles` answers a page of the catalog's items.

| It takes | Meaning |
|---|---|
| `search` | one text; an item matches when its title, its sort title or its original title holds it whole, whatever the case |
| `type`, `genre`, `year`, `hasOriginal` | as `items` takes them today |
| `library` | a library's id: the items of that library |
| `match` | `MATCHED`, `NOT_MATCHED` or `BY_HAND` (section Matches) |
| `missing` | true: the items whose file is gone ([the library](./library.md)) |
| `view` | a `TitleView`, one of the console's views: `MOVIES`, the movies; `SERIES`, the series; `OTHER`, every item that is neither, but for the episodes and seasons of a series. Left out, every item, as before. It narrows together with `type` |
| `sort` | `ADDED`, when the item was first listed, the default; `TITLE`, its sort title, else its title; `YEAR`; `ORIGINAL_SIZE`; `PACKAGE_SIZE`; and with `view: SERIES` alone, the series' numbers: `SEASONS`, `EPISODES`, `READY_EPISODES`, `GONE_EPISODES`, `EPISODES_SIZE` |
| `descending` | the direction. Left out, the newest, the largest and A come first. An item without the value comes last either way, and items that tie keep the order they were added in |
| `first`, `after` | at most `first` rows, 1 to 200, 50 when left out, after the cursor `after`, which is a `nextCursor` of the same filters and order |

It answers `rows`, each an item as `items` answers it today, with the library
it belongs to (`inLibrary`: its id and its name), its match and when it was
first listed;
`total`, the number of items the filters match; and `nextCursor`, none on the
last page. `items` stays as it is.

- **The search** is one text, not a list of words: an item matches where its
  title, its sort title or its original title holds it whole. No character in
  it is a wildcard, and the two lowercase sigmas of Greek are one.
- **With `view: SERIES`** two filters look at the episodes. `search` picks a
  series whose title, sort title or original title holds the text, or that has
  an episode of which one of the three does. `missing: true` picks the series
  with an episode whose file is gone, `missing: false` those with none. A
  series' `genre`, `year`, `library` and `match` are its own.
- **A sort by a series' number** without `view: SERIES` is refused. Series that
  tie keep the order they were added in; a series with no size recorded comes
  last by `EPISODES_SIZE` either way.
- **The other view's count** is `total` of `titles(view: OTHER, first: 1)`,
  which the console asks to know whether to show the view.
- **A file that is gone** is, without `view: SERIES`, an item's own file:
  `missing` picks a movie or an episode whose file is gone, as `items` does. A
  series and a season have no file, so an episode whose file is gone is picked and its series is not,
  though a library counts such a series among its missing titles. Of the
  episodes that share one file only the first holds it, so when that file is
  gone the first is picked and a second is not. An item with a package alone is
  not picked.
- **By title**, the order is ICU's root collation, whatever the database's
  locale.
- **A cursor** names the last row, not a place in the list: what is added or
  removed between two pages neither repeats a row nor skips one. An item whose
  sorted value changes between them, its title, its year or a size, can be
  missing or come twice. A cursor of another form, of other filters or of
  another order is refused with the code `BAD_CURSOR`.
- **No match** is had by a season, an album, a track or an episode of no
  series, and `match` picks none of them.
- **`first`** below 1 or above 200 is 50.

`GET /api/manage/titles.csv` takes the same filters and the same order as
query parameters, `view` among them as `MOVIES`, `SERIES` or `OTHER`, and
answers every item they match, in that order, as CSV in UTF-8 with a header
row. The columns are the view's:

| `view` | Columns | File's name |
|---|---|---|
| left out | `title`, `type`, `year`, `library`, `match`, `has_original`, `original_bytes`, `package_bytes`, `packaged`, `status`, `added`, `id` | `titles-2026-11-15T1343Z.csv` |
| `MOVIES` | `title`, `year`, `library`, `match`, `has_original`, `original_bytes`, `package_bytes`, `packaged`, `status`, `added`, `id` | `movies-…` |
| `SERIES` | `title`, `year`, `library`, `match`, `seasons`, `episodes`, `ready`, `files_gone`, `size_bytes`, `status`, `added`, `id` | `series-…` |
| `OTHER` | as without a view | `other-…` |

It names the file after when it was made, in UTC, as `compliance.csv` names its
own. With a view, `status` is the title's status as `catalogStatus` answers it,
`FAILED` to `NOT_APPLICABLE`; without one it stays the pipeline's stored code,
as before.

A fact an item doesn't have is empty; `match` is the stored code, `has_original` and `packaged` are `true` or `false`, and `added` is RFC
3339 in UTC. A text a spreadsheet would take for a formula, one that begins
with `=`, its full-width form, `+`, `-`, `@`, a tab, a carriage return or a
line feed, has a `'` before it. A parameter the route does not know is
refused, so that a filter named wrongly never answers every item.

### A title's status and a series' numbers

An item answers these, each read for a page of items at once, as its sizes on
disk are.

| Field | Answers | On |
|---|---|---|
| `catalogStatus: CatalogStatus` | `FAILED`, `PARTLY_FAILED`, `FILE_GONE`, `RUNNING`, `WAITING`, `DONE` or `NOT_APPLICABLE`: the title's status as the section A title's status sets it out, from the pipeline's `failed`, `partial_failure`, `processing`, `queued` or `pending`, `complete` and `not_applicable`, and from its file | every item |
| `fileGone: Boolean` | whether its file is gone; an episode another's file covers, whether that one is | a movie, an episode; else null |
| `ready: Boolean` | whether it is packaged, as `isPackaged` says it; an episode another's file covers, whether that one is | a movie, an episode; else null |
| `seasonCount: Int` | how many season numbers of 1 or more its episodes have | a series; else null |
| `episodeCount: Int` | as today: its episodes, specials and those without a season included | a series, a season; else null |
| `readyEpisodeCount: Int` | its episodes that are `ready` | a series; else null |
| `goneEpisodeCount: Int` | its episodes whose `fileGone` is true | a series; else null |
| `episodeBytes: Float` | the sum of `originalBytes` and `packageBytes` over its episodes; a file that several episodes share counts once, as both fields count it; extras are not in it; null where nothing is recorded | a series; else null |
| `series: Item` | the series it is an episode of, directly or through a season | an episode of a series; else null |
| `previousEpisode: Item`, `nextEpisode: Item` | the episode of the same series before and after it, in the order of the section An episode's page; null at an end | an episode of a series; else null |

A count of nothing is 0. A page that could not be read answers null with an
error, as the other counts do. `overallStatus`, `isPackaged`, `items`,
`episodes` and the rules report stay as they are.

**How fast.** For a library of 60,000 episodes in 2,000 series and 8,000
movies, a page of 50 of each view with its count, its numbers and its
statuses, sorted by any of its sorts and filtered by any of its filters, is
answered in under a second, and so is the count of other.

- The numbers and the status of a page's series are read for all of them
  together, in one query, which reads those series' episodes and no other.
- The database's view of the overall status is asked for those items by their
  ids. Joined to the list as it is, it adds up every title's steps.
- A sort by a series' number reads every series' episodes, and an episode's
  title in the search reads every episode's title; both stay within the second.
- The indexes the catalog has are enough: of the items by their parent and by
  the list's two orders, of the steps by item, of the files and sources by
  item. No index is added.
- katalog-manager's tests hold this with a catalog of that size.

### The episode lists

The new names say “gap”, because `missing` of `titles`
means a file that is gone.

| It takes or answers | Meaning |
|---|---|
| `Item.gapCount: Int` | how many of a series' episodes are missing; null where the number is unknown, and on any other item |
| `Item.episodeList: EpisodeList` | a series' list: `state`, `readAt`, `absent` and `unlisted`; on any other item null |
| `EpisodeList.state` | `READ`, `NOT_MATCHED`, `MATCHED_TWICE`, `NOT_READ`, `NO_LIST` or `NUMBERS_DIFFER`, as the section Missing episodes sets them out; `gapCount` is a number where it is `READ` alone |
| `EpisodeList.absent` | the listed episodes of season 1 or more that are not there, by season and number: `seasonNumber`, `episodeNumber`, `title`, `airDate`, a day as `2026-12-27`, null where the list names none, and `aired`. Empty unless `READ` |
| `EpisodeList.unlisted` | the ids of the series' episodes that the list doesn't have, or that have no season or number. Empty unless `NUMBERS_DIFFER` |
| `titles(gaps: …)` | with `view: SERIES`: `SOME`, `NONE` or `UNKNOWN` |
| `titles(sort: GAPS)` | with `view: SERIES`, most first; a series whose number is unknown comes last either way |
| `episodeGaps(search, library, series, sort, descending, first, after)` | every missing episode: `rows`, each with `series`, `seasonNumber`, `episodeNumber`, `title` and `airDate`; `total`; `unknownSeries`, how many series of the library or series asked for have no number; `nextCursor`. `sort` is `AIRED`, the default, newest first, or `SERIES`; `first` and `after` are those of `titles` |

`gaps` and `sort: GAPS` without `view: SERIES` are refused.

```graphql
query {
  episodeGaps(first: 2) {
    total
    unknownSeries
    nextCursor
    rows { series { id title } seasonNumber episodeNumber title airDate }
  }
}
```

```json
{ "data": { "episodeGaps": {
  "total": 31, "unknownSeries": 2, "nextCursor": "eyJ2IjoxfQ",
  "rows": [
    { "series": { "id": "6c1f0c52-0000-4000-8000-000000000001", "title": "Pellam Bay" },
      "seasonNumber": 3, "episodeNumber": 6, "title": "The Sluice Gate", "airDate": "2026-12-27" },
    { "series": { "id": "6c1f0c52-0000-4000-8000-000000000002", "title": "Ostrow Harbour" },
      "seasonNumber": 5, "episodeNumber": 12, "title": "Lantern Tide", "airDate": "2026-12-20" }
  ] } } }
```

```graphql
query {
  item(id: "6c1f0c52-0000-4000-8000-000000000001") {
    gapCount
    episodeList { state readAt absent { seasonNumber episodeNumber title airDate aired } }
  }
}
```

`GET /api/manage/gaps.csv` takes `search`, `library`, `series`, `sort` and
`descending`, and answers every missing episode they match as `titles.csv`
answers titles, with the columns `series`, `season`, `episode`, `title`,
`aired`, `library` and `series_id`, in a file named
`missing-episodes-2026-12-28T1343Z.csv`. `titles.csv` with `view=SERIES` takes
`gaps` and `sort=GAPS`, and has the column `missing_episodes` after `id`, so
that no column moves; it is empty where the number is unknown.

A page of `episodeGaps` with its count, and the series sorted or filtered by
their gaps, are answered in under a second for 60,000 episodes in 2,000
series.

### A title's fields

1. **Each field says its source.** An item answers, for its title, sort title,
   original title, year, tagline, description, genres, tags and minimum age,
   where the value comes from: `MANUAL`, `FILES`, `ENRICHMENT` or `FILE_NAME`;
   nothing for a field that is empty and that nobody emptied by hand.
2. **By hand, field by field.** A write names the fields it changes. Each is
   stored and is `MANUAL` from then on; nothing else of the item changes. A
   field written empty is empty by hand. Nothing changes a `MANUAL` field but
   an admin: not enrichment, a new match, the refresh from the reference
   data's change lists, a scan, or the files beside the title.
3. **Giving a field back.** A write may name fields to give back. Each stops
   being `MANUAL` and takes the value of the next source in
   [the library](./library.md)'s order. katalog-manager finds that value
   before it answers, from the files beside the title, else from enrichment,
   which it asks then; so its answer holds the new values and their sources.
   Where it has to ask enrichment and can't, it refuses the whole write with
   the code `ENRICHMENT_UNAVAILABLE`, and nothing changes.
4. **An original title**, a text of its own. Enrichment fills it with the
   title the metadata service gives as the original one, where that is not the
   title itself, and the library's record carries it as `titles.original`.
5. **The minimum age** is what `setMinAgeOverride` sets today.
6. **A title locked today.** An item whose `metadataLocked` is set reads its
   title, sort title, year, tagline and description as `MANUAL`, and the lock
   goes on keeping what else it keeps today: the rating, the runtime and the
   credits. The console sets `metadataLocked` no more.

As built:

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `Item.fieldSources` | | the source of each of the nine fields | |
| `Item.originalTitle` | | the original title, or none | |
| `updateItemFields` | `id`; `set`, the fields by hand, one given `null`, `""` or `[]` empty; `giveBack`, the fields given back | the item as it is then | `ENRICHMENT_UNAVAILABLE`; `ITEM_FIELD`, with the field, for a value the field does not take, for an empty title, for more than 100 tags, and for a field in both; `VARIABLE_NOT_SENT`, for a variable that was not sent and that the operation uses outside `set` too; `CATALOG_BUSY`; `NOT_FOUND`; `CATALOG_FAILED`, for a failure of the catalog itself, whose log says why |

- **A field of `set` given by a variable that was not sent** is left out, and
  stays as it is.
- **What enrichment gives is asked by the title's match**, never by a search.
  A title without a match has nothing of enrichment, and giving a field of it
  back is not refused. A title that is given another match meanwhile is asked
  for again.
- **After enrichment comes the file's name**, for the title, the sort title and
  the year. A title no source names keeps the one it has. Tags and a minimum
  age given back are none.
- **A sort title that is not by hand** goes with a title given back, and stays
  as it is while the title is by hand.
- **A minimum age emptied by hand** leaves the certification's age in force.
- **A field given back of a locked title** is the next source's from then on,
  a changed details file's too, though the lock stands. A lock and `updateItem`
  keep fields by hand as this write does, and unlocking gives back all but the
  tags and the minimum age.
- **A title from before this change** has no source noted. Until its next
  refresh, scan or edit, a value its details file gives reads `FILES`; any
  other reads `ENRICHMENT` where the title is matched and `FILE_NAME` where it
  is not. `FILE_NAME` is also said of a value nothing else says the source of,
  as one the title was handed over with. An unlocked title whose details file
  gives an original title has it at once with the update, a locked one once it
  is unlocked or the field is given back; a title whose files give none gets
  its own at its next refresh.

### Matches

- `matchCandidates` takes an item's id, and words and a year. The words are a
  title or an id; left out, the catalog searches by what it keeps of the search
  before and by the item's title and year, and puts the two answers together.
  It answers at most ten titles of the metadata service, movies for a movie and
  shows for a series, the best first, as `identify` ranks them: each with its
  TMDB id, its title, its original title, its year, its length, the first 200
  characters of its description, a poster the console can show, and `inLibrary`,
  the other titles of the catalog with that id. It answers none when nothing is
  found. It refuses with `NO_KEY` when the catalog has no key for the metadata
  service, and with `ENRICHMENT_UNAVAILABLE` when the service gives no answer.
  One limit of 20 seconds holds for all that is asked for one list: one search
  without an answer refuses them all, and a length that didn't come in time is
  null, not known. No answer and no refusal holds the kept name.
- An item answers its **match**: `MATCHED` when it has the metadata service's
  id, `BY_HAND` when an admin described it by hand, else `NOT_MATCHED`. An
  episode's is its series'.
- `describeByHand` takes a movie's or a series' id and on or off. Turned on,
  it removes the title's match with all the match gave; what an admin set, what
  a file beside the title gives and what the video holds stay. While it is on,
  only `identify` matches the item, and a match ends it: no sweep, retry,
  hand-over or id of a details file does.
- Built, in no release yet: the three. The console shows nothing of them yet
  (K.C9).

**What the catalog keeps of a match** (K.C48), of a movie or a series: a
`revision`, which rises by one with each new match; who made it, `ADMIN`,
`AUTOMATION` or `ENRICHMENT`; when; the match's own length; and the name and
the year it was searched by. A new match is the first id, another id, and
every `identify` by an admin that lands, on the same id too; a refresh, or an
automation's `identify` on the same id, is none. The revision never starts
again. A title matched before this was kept has revision 1, nobody and no
time. The name is the cleaned one the search used, never the file's, the
folder's or the release's: one that still holds a word of a release's
description after the cleaning is not kept. A match by an id keeps what the
catalog would have searched by. The name is written to no log, no answer, no
record in a title's folder and no fact: it leaves the database nowhere. It
goes with the title, and a replaced file empties the kept name and year.

`Item.matchCheck` answers the match with what speaks against it, and
`matchChecks` lists the titles to check:

```graphql
query {
  matchChecks(first: 10) {
    total
    nextCursor
    rows {
      item { id type title year }
      matchCheck {
        seen revision by at
        signs { kind file match }
        viewers
        fileMinutes matchMinutes searchedYear
        answer { answer at }
      }
    }
  }
}
```

```json
{ "data": { "matchChecks": { "total": 2, "nextCursor": null, "rows": [
  { "item": { "id": "3f0c…", "type": "MOVIE", "title": "Harbour Lights", "year": 2014 },
    "matchCheck": {
      "seen": "9f2c…", "revision": 1, "by": "ENRICHMENT", "at": "2026-12-28T19:04:11Z",
      "signs": [
        { "kind": "LENGTH", "file": 94, "match": 141 },
        { "kind": "YEAR", "file": 1998, "match": 2014 },
        { "kind": "NAME", "file": null, "match": null } ],
      "viewers": 3, "fileMinutes": 94, "matchMinutes": 141, "searchedYear": 1998,
      "answer": null } } ] } } }
```

`matchChecks` takes `first`, 1 to 200, else 50, and `after`, a cursor.
`matchCheck` is null for a title without a match, reported or not. It also
answers `nameDiffers`, true exactly where `NAME` stands in `signs`; an admin's
match isn't listed for its name alone, with `signs` empty and `nameDiffers`
false. An episode's `matchCheck` is its series' match, with the episode's own
answer and no signs. An automation may read both. Built, in no release yet.

**`seen`** is one digest of all an admin decides by, which says nothing itself
and is sent back as it is. It is another one once the match, the answer or its
time, described by hand, an episode's numbers or the title's files (their row,
source, size or time) are another; a file that only moved is the same. An
episode's covers its own files and answer and its series' match. A scan that
fills in a file's missing time or source changes it too. `revision` can still be
read, and no operation takes it.

**Putting it right** (K.C49, K.C50), built, in no release yet:

| Operation | Takes | Does |
|---|---|---|
| `identify` | as today, and new: `seen`; `fileWrong`, off by default | matches the title as the section A match put right says. With `fileWrong` the movie matched before is missing |
| `answerMatch` | `id`, `seen`, `answer`: `RIGHT` or `PART` | keeps the answer and answers the `matchCheck` with the next `seen`. With `PART` the movie is missing |
| `describeByHand` | `id`, `on`, and `seen` | as above |
| `deleteItem` | as today, and new: `fileWrong` and `seen` | removes the title as today; with `fileWrong` the movie it was matched to is missing |

```graphql
mutation {
  identify(id: "3f0c…", tmdbId: 990211, seen: "9f2c…", fileWrong: true) { status message }
}
```

- **When `seen` is compared:** under the locks, right before the first write.
  `answerMatch` must have it, and so must `fileWrong`. Elsewhere it may be left
  out, and then nothing is compared, as for today's callers. The same answer
  sent again with the fresh `seen` changes nothing, unless people say since
  that the title is the wrong one: then it is a new answer, with a new time.
- **A title without a match** has no `matchCheck` and so no `seen`: it takes
  `identify`, `describeByHand` and `deleteItem`, without `seen` or `fileWrong`.
- **A refusal** changes nothing.

| Code | When |
|---|---|
| `NOT_FOR_SERIES` | `fileWrong` or `PART` for a series or a season |
| `SEEN_NEEDED` | `fileWrong` without `seen` |
| `MATCH_CHANGED` | `seen` is another one by now; the caller reads the title again |
| `NOT_MATCHED` | no match; for `PART` or `fileWrong` also an episode without its numbers, which takes `RIGHT` |
| `NO_FILE` | `fileWrong` or `PART` for a title without a file |
| `SAME_MATCH` | `identify` with `fileWrong` finds the match the title has |
| `ADMIN_ONLY` | an automation calls `answerMatch` or sends `fileWrong` |
| `MOVIE_OR_SERIES_ONLY` | `describeByHand`, or `identify` with `seen` or `fileWrong`, on anything else |
| `NOT_FOUND` | no such title |
| `CATALOG_BUSY` | others held the title; the same call can be sent again |

  Where several of the first five hold, the first in the table is answered. So
  a title that lost its match answers an old `seen` with `MATCH_CHANGED`.
- **Admins alone.** The four ask for an admin's rights. A run of an automation
  is refused `answerMatch` and `fileWrong` with `ADMIN_ONLY`: an automation may
  read the list and start with the facts, and answers for nobody.
- **The number of viewers** comes from chino-api (K.C52), built, in no release
  yet: `PUT /api/library/items/{itemId}/wrong`, the whole number each time, so
  that one sent twice counts once. No person is in it.

```json
{ "count": 3, "of": "3f0c…", "revision": 1, "at": null, "seq": 7 }
```

  `of` is whose match it is: the title, an episode's series. `at` is when the
  title was last answered or described by hand, or null. `seq` is the title's
  own order of its numbers, so that an earlier one never replaces a later one.
  The number counts for a day after it was last told, and only while `of`,
  `revision` and `at` are the title's: an answer, a new match or another series
  ends it, and nobody puts it to 0.

| Answer | When |
|---|---|
| 204 | it is the title's number |
| 400 `BAD_REQUEST` | the body can't be read, or a value is out of range |
| 401 `NOT_SIGNED` | the signature is missing, wrong, or more than five minutes off |
| 404 `NOT_FOUND` | no movie, series or episode of this id |
| 409 `MATCH_CHANGED` | the match or its answer is another one: `of`, `revision` and `at` as they are now |
| 409 `NUMBER_OLDER` | the title has a number with a higher `seq`, which the answer names |
| 503 `CATALOG_BUSY` | others held the title; sent again later |
| 503 `OFF` | the catalog takes no numbers |

- **Signed, not signed in.** The route, and `GET /api/library/wrong`, which
  says whether the catalog takes numbers, open to chino-api's signature alone,
  no bearer. The key is derived from `STREAM_SIGNING_KEY` for this use alone;
  the signature covers method, path, body and time, five minutes either way.
  chino-api has no account at the catalog: the services' account opens far more
  than this one number.
- **What chino needs of it** katalog-api answers with a title's details, under
  the title's own rights: `match`: `{"of": "3f0c…", "revision": 1, "answered":
  null, "at": null}`. After an answer `answered` is `checked`, or `corrected`
  once the title is described by hand, with its time in `at`. `revision` says
  which match the title has, higher with each new one; an answer does not
  raise it. Nothing else of the check leaves the console.

### Pictures

- An item answers the **choices** for its poster and for its backdrop: the
  metadata service's pictures of that kind for the item's match, at most 30,
  in the service's order, asked when the choices are read and kept for an
  hour; the pictures beside the title's files, as
  [the library](./library.md) reads them; the picture an admin uploaded; and
  the frame the analyzer took from the file. Each has its source,
  `ENRICHMENT`, `FILES`, `UPLOAD` or `FRAME`, its width and height, an address
  the console can read it at with its token, and whether it is the one in use.
  When the metadata service can't be asked, the answer holds the others and
  says so.
- `setPicture` takes an item, a kind and a choice: the choice is the item's
  picture of that kind, kept by hand, so that no source replaces it.
- `POST /api/manage/artwork/{itemId}/{kind}` takes a picture as its body: a
  JPEG or a PNG of at most 25,000,000 bytes. It becomes the item's picture of
  that kind, kept by hand, in place of an earlier upload. It answers 415 for a
  file that is neither, 413 for a larger one, 422 for one that can't be read
  as a picture, and 404 for an item there is not.
- `clearPicture` takes an item and a kind: the item's picture is again the one
  its sources give, and an upload of that kind is deleted.
- The kinds stay `poster` and `backdrop`, and an episode without a picture of
  a kind is served its parent's, as today.
- A collection's poster and backdrop are offered the same way.

### A failed verification

A version answers, beside when and how far it was verified, when its last
verification failed, what did not hold, as the verifier says it in its log
today, and when it is tried again. katalog-manager keeps the three in the
catalog, so that a restart keeps them, and clears them once a check of every
file, begun after the failed one, finds the version whole. Built, in no release
yet: `item.library` says `failedAt`, `failure`, `retryAt` and `lastWholeAt`.
What a failed check holds back: [the library](./library.md), section The titles'
files checked again.

### Subtitles from an admin

The three routes that list a title's subtitles, attach one and remove one
attached are offered to admins under `/api/manage` too, as
`/api/manage/library/items/{itemId}/subtitles`, with what they take and answer
today; the list's answer also names the title's ids, as an item event does (in
no release yet). An attach names one more way a subtitle came to be, `manual`: an
admin's own file. The limits and the refusals stay: a body of at most 8 MiB;
a text in UTF-8, SubRip or WebVTT, with a cue; a title with a version in the
library. The console takes a file of 5 MB at most, so that the file, wrapped
as the route takes it, stays under the body's limit.

### An extra's file

`extraSources` answers one level of the folders an extra can be taken in from
on this installation. Without a path it answers those folders, each by the
name it is known under. With a path it answers that folder's folders and its
video files, each file with its size, by name, at most 500, and how many more
there are. It never answers the package store, a hidden folder or a link that
leads out of those folders, and it refuses a path outside them. `addExtra`
stays as it is.

### A file's storage and path

With K.C39 an answer that names a file's path says the storage and the path
within it beside it: `storage` and `storagePath` on a title's file
(`PlaybackAsset`) and on a leftover, `sourceStorage` and `sourceStoragePath`
on a title's diagnostics, the same two and `packageStorage` and
`packageStoragePath` on a title's check, and `unreadFolders` on the leftovers,
each as a library's folder is written. `storage` is null for a path on no
storage, and the path then whole. The fields that hold the path inside the
service's container (`path`, `sourcePath`, `packagePath`, `unread`) stay, as
others read them, and are marked deprecated; `kind` stays as it is. A sentence
the catalog answers that names such a path writes it as a library's folder is
written.

### What a title's files hold

With K.C43 `item`, asked for one title by its id, answers on each of the
title's files (`PlaybackAsset`) what is in it: `video` (codec by its name, bit
depth, width, height, range, bit rate, copied), `audio` (language, variant,
codec by its name, channels, default, purpose), `subtitles` (language,
variant, kind, format, `from`: “file” or “added”) and, of a package,
`checked`, how it was verified last in the words of the table versions.
`video`, `audio` and `subtitles` are null where no record says them, and every
one of the four is null in a list. `Item.fileTracks` answers the same tracks
as lines of words, for a terminal. `storagePath` of a package is its folder.

The records are read as the question is answered, and kept nowhere else: one
record a file, at most 1 MiB each, a title's records at the same time and
within 3 seconds together, and none of a storage that is away. The subtitle
files that came with an original are read from its record, and are `from`
“file” too.

### Settings, named

- `knownSettings` answers every setting of the table in the section Settings,
  and every setting another chapter adds to the catalog's settings:
  its key, its group, its kind (on or off, a choice, a number, a duration, a
  time of day, a daily span, a list, a secret, or shown only), the values a
  choice has, the least and the most a number or a duration may be, its unit,
  its default, the value stored or none, when it was last written, and, where
  the stored value can't be read, why.
- `setSetting` takes a key and a value. It refuses a key that is not in the
  list, and a value its kind or its limits don't take, with the code
  `SETTING_REFUSED` and the limits; else it stores the value in the form its
  reader takes. `library.layout` is refused.
- `resetSetting` takes a key and removes what is stored, so that the default
  holds.
- `settings`, `createSetting`, `updateSetting` and `deleteSetting` stay, for
  the library's migration and for tools; the console uses `settings` to find
  the rows whose key is not in the list, and `deleteSetting` to remove one.
  The secrets stay as they are.

## From a terminal

What an admin does in catalog and catalog admin can be done with `zae` too.
katalog-manager declares the commands in its capability descriptor, named
`catalog`, as [Running the platform](../portal/operations.md#commands-from-a-terminal)
sets out ([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md)).
Each is a GraphQL operation the console calls, fixed in the descriptor and
sent to `/api/manage/query` with the admin's sign-in; the report as CSV is
`/api/manage/compliance.csv`, the titles as CSV `/api/manage/titles.csv`, and
the activity's stream `/api/manage/stream`.
A title and a person are named by their ids, a stored setting by its id, as
the lists show them. Each command makes one call, so where the console
chooses an operation by what is ticked, the CLI has a command for each. What
a command did is said in the server's own words, as the console says it under
its buttons. A value the operation takes as a GraphQL enum is typed as a word
of the CLI, in lowercase with hyphens, `--kind movie`, `--rule not-packaged`,
`--sort package-size`, which the descriptor's `values` map to the
operation's own, `MOVIE`, `NOT_PACKAGED`, `PACKAGE_SIZE`; a value the answer
gives as one is written the same way, through `values`
([how an answer is shown](../portal/operations.md#how-an-answer-is-shown)). The descriptor is the service's own, so a command calls the
operation of the version that runs: once a change below is built, its
operation.

The titles:

| Command | Does | Calls |
|---|---|---|
| `zae catalog titles` | the list as the console has it, the newest first: id, title, type, year, original, package, packaged, status; every title that matches, 50 at a time after a cursor, with the count of all; `--search`, `--type`, `--genre`, `--year`, `--has-original`, `--missing`, `--library`, `--match` and `--check failed` as its filters, `--sort` and `--descending` as its order; `--view movies` or `--view other` as the views of that name. The status is the title's status; a series among the titles says “file gone” too | `titles` |
| `zae catalog series` | the series as the view series has them: id, title, year, seasons, episodes, ready, files gone, size, match, status; `--search`, `--genre`, `--year`, `--library`, `--match` and `--missing` as its filters, `--sort`, with `seasons`, `episodes`, `ready-episodes`, `gone-episodes` and `episodes-size` beside `added`, `title` and `year`, and `--descending` | `titles`, its `view` `SERIES` |
| `zae catalog series csv` | writes every series that matches as CSV, with the filters and the order of `series`, to `--output` | `GET /api/manage/titles.csv`, its `view` `SERIES` |
| `zae catalog episodes <series>` | a series' episodes: id, season, episode, title, length, status; 200 at a time, from `--offset` | `episodes` |
| `zae catalog titles csv` | writes every title that matches as CSV, with the filters and the order of `titles`, `--view` among them, to `--output`, as download CSV does | `GET /api/manage/titles.csv` |
| `zae catalog series`, `series csv` | also how many episodes each series is missing, `--gaps some`, `none` or `unknown`, and `--sort gaps`. `--missing` stays what it is, the series with a file that is gone | `titles`, its `gaps` |
| `zae catalog missing` | the missing episodes as the view missing has them: series id, series, season, episode, title, aired; 50 at a time after a cursor, with the count of all and of the series unknown; `--search`, `--library`, `--series`, `--sort`, `aired` or `series`, and `--descending` | `episodeGaps` |
| `zae catalog missing csv` | writes every missing episode that matches as CSV, with the filters and the order of `missing`, to `--output` | `GET /api/manage/gaps.csv` |
| `zae catalog title <id>` | a title: its type, year, rating, whether it is packaged and locked, the pipeline's status with its steps done, its tagline, and what the tab details shows; the title's status; of a series its seasons, episodes, ready, files gone and size, and how many episodes are missing and its episode list; of an episode its series and the episodes before and after | `item` |
| `zae catalog person <id>` | a person: what the catalog keeps of them, and the titles that credit them | `person` |
| `zae catalog match <id>` | matches the title again, by `--title` or by `--tmdb-id`, as identify does; without either nothing is asked or sent, as the title would lose its match | `identify` |
| `zae catalog edit <id>` | changes what it is given of `--title`, `--year`, `--tagline` and `--description`, and locks the title as edit does in the console; asks first; without any of them nothing is asked or sent, as the title would only be locked | `updateItem`, with `metadataLocked` true |
| `zae catalog unlock <id>` | lets enrichment change the title's texts again; asks first | `updateItem`, with `metadataLocked` false |
| `zae catalog remove <id>` | removes the title from the catalog, a series with its episodes; asks first, after showing the title's files, how many of them and of its packages `--files` takes and what stays, and of a series its seasons and episodes. With `--files` its files and package leave the disk too, and the title's name, which the plan reads, has to be typed. Where another number of episodes would go than the question showed, nothing is removed | `deleteItem`, with `deleteFiles` and `deletePackages` from `--files` and the number of episodes the plan showed as `expectedEpisodes`; the plan `removalPreview` and `item` |
| `zae catalog track-language <id> <kind> <ordinal> <language>` | sets the language a track of the title plays as: `<kind>` `audio` or `subtitle`, `<ordinal>` the track's place among those of its kind, from 0, and `none` as the language for none | `setTrackLanguage` |
| `zae catalog enrich <id>` | asks enrichment for the title again | `enrichOne` |
| `zae catalog check <id>` | checks the title's files and prints what it found | `validateItem` |
| `zae catalog package <id>` | has the title packaged | `packageItem` |
| `zae catalog reencode <id>` | encodes a movie, an episode or a series again with today's settings; asks first, as the console does | `reencodeItem` |

Rules, processing and activity:

| Command | Does | Calls |
|---|---|---|
| `zae catalog rules` | the titles that break a rule of the transcoder or the packager, as the view rules has them: the last check, the count by rule, and the titles, 100 at a time after a cursor, with the count of all; `--search`, `--kind`, `--rule`, once for each rule, `--sort` and `--descending` | `libraryCompliance` |
| `zae catalog rules check` | checks every title again; `--kind` checks those of one kind | `refreshCompliance` |
| `zae catalog rules csv` | writes the report as CSV, with the filters of `rules`, to `--output` | `GET /api/manage/compliance.csv` |
| `zae catalog rework <id>…` | queues the titles named to be processed again; asks first; then prints the server's sentence, `message`, and the titles it didn't queue as a table, id, title and why, from `skippedTitles` | `queueRework` |
| `zae catalog rework matching` | queues every title that the filters of `rules` match and that a request queues; asks first, with the count the plan reads, and sends that count and its fingerprint back, so that nothing is queued where the titles changed meanwhile | `queueReworkMatching`; the plan `libraryCompliance` |
| `zae catalog reencode-queue` | the re-encode queue's counts and pace, as the view rules shows them | `processingOverview` |
| `zae catalog processing` | every step with how many titles are pending, running, done, failed, retrying, stalled, skipped and N/A, its timeout, and the line on automatic retries | `processingOverview` |
| `zae catalog failed` | the failed steps, the latest first, 50 at a time with the count of all: the title's id, title, step, attempts, last error, when it failed, its next retry; `--step` names one step | `processingOverview` |
| `zae catalog retry <id> <step>` | retries a title's failed step and answers `step`, `retried` and `state`; a title that isn't there is refused | `retryStep` |
| `zae catalog retry all` | retries every failed step, or with `--step` every one of that step; asks first; answers `retried`, `titles` and, where something wasn't sent, `not sent` | `retryFailed` |
| `zae catalog activity` | the last 100 changes of the pipeline's steps, as the view's technical table has them: when, title, type, step, state, attempts, error; `--follow` goes on: at each note of the catalog's stream it reads again and prints the changes it hasn't printed, keyed by the step's id, its state and when it changed (`id`, `status` and `updatedAt`), so a step is printed again each time it changes, as each row is the step's last state and its id stays | `activity`, `/api/manage/stream` |

The settings:

| Command | Does | Calls |
|---|---|---|
| `zae catalog settings` | the four keys of the reference data services, each set or not set, and every stored setting with its id, key, value, type and description. Once K.C23 is built, every setting the catalog knows, with its group, its default and its value, and the rows it doesn't know | `settings`; `knownSettings` and `settings` once K.C23 is built |
| `zae catalog settings add <key> <value>` | stores a new setting, with `--type` and `--description`; asks first. Goes once K.C23 is built, as no setting is made by hand | `createSetting` |
| `zae catalog settings set <id> <value>` | changes a stored setting, named by its id, and `--type` and `--description`; asks first. Once K.C23 is built, `settings set <key> <value>` sets a setting the catalog knows, within its limits | `updateSetting`; `setSetting` once K.C23 is built |
| `zae catalog settings remove <id>` | removes a stored setting, named by its id; asks first | `deleteSetting` |
| `zae catalog settings reset <key>` | once K.C23 is built: gives a setting its default; asks first | `resetSetting` |
| `zae catalog keys set <key>` | sets one of the four keys, `tmdb.api_key`, `omdb.api_key`, `fanart.api_key` or `fanart.client_key`, its value a secret input, never shown again; asks first | `setSecretSetting` |
| `zae catalog keys clear <key>` | clears a key; asks first | `clearSecretSetting` |

A title's pages, from its matches to its extras (K.C31), each where a change
of this chapter is built, or today where the operation is there already:

| Command | Does | Calls |
|---|---|---|
| `zae catalog matches <id>` | built, in no release yet: the matches for the title, at most ten, the best first: TMDB id, title, original title, year, length, in library, the start of the description; `--title` and `--year` search for others. `zae catalog match <id> --tmdb-id` takes one | `matchCandidates` |
| `zae catalog checks` | the matches to check, as needs attention has them: id, title, year, length and movie length, year searched, name, “differs” or none, and viewers; 50 at a time after a cursor, with the count of all | `matchChecks` |
| `zae catalog check-match <id>` | built, in no release yet: one title's check, its match and its last answer. Once K.C53 is built whole: with `--right` or `--part` it gives that answer, and asks first | `item`, its `matchCheck`; `answerMatch`, with the `seen` its plan read |
| `zae catalog match <id> --file-wrong`, `zae catalog remove <id> --file-wrong` | once K.C53 is built whole: as `match` and `remove`, for a file that is another movie than the one that was meant; asks first, with the movie that will be missing | `identify`; `deleteItem`, each with `fileWrong` and the `seen` |
| `zae catalog describe <id>` | built, in no release yet: marks a movie or a series described by hand, which removes its match and which enrichment leaves; `--on=false` gives it back; asks first | `describeByHand`, with the `seen` its plan read |
| `zae catalog edit <id>` | once K.C31 is built: keeps by hand each field it is given, and no other: `--title`, `--sort-title`, `--original-title`, `--year`, `--tagline`, `--description`, `--genre` and `--tag`, once for each, and `--min-age`, `none` for none; a field given empty is empty by hand; `--give-back`, once for each field, gives a field back to the files and enrichment. `zae catalog unlock` goes; asks first, with the title's fields as they are now, which its plan `item` reads, and each value given | the write of the section A title's fields, and `setMinAgeOverride` |
| `zae catalog artwork <id>` | once K.C10 is built: for the poster and the backdrop, the picture in use and the other choices, each with its id, its source and its size | the choices of the section Pictures |
| `zae catalog artwork use <id> <kind> <choice>` | once K.C10 is built: makes a choice the title's poster or backdrop, kept by hand | `setPicture` |
| `zae catalog artwork upload <id> <kind> <file>` | once K.C10 is built: a JPEG or a PNG of 25 MB or less becomes the title's poster or backdrop, kept by hand | `POST /api/manage/artwork/{itemId}/{kind}` |
| `zae catalog artwork reset <id> <kind>` | once K.C10 is built: the picture is again the one the title's sources give; asks first | `clearPicture` |
| `zae catalog files <id>` | what the library holds of the title, as the tab files has it: whether it is held, its originals and its versions with their states, and once K.C12 is built a verification that failed; with K.C43 also the table files on disk, kind, storage, path, size and how a package was checked, then every track of every file, one a line: file, track, language, format and a note, its purpose or kind (“commentary”, “CC”, “foreign-language parts”) and “added” for one added later | `item`, its `library`, `assets` and `fileTracks` |
| `zae catalog hold <id>` | holds the title's originals, so that the catalog never deletes them by itself | `holdOriginal`, `hold` true |
| `zae catalog unhold <id>` | lets the title's originals go as the settings say; asks first | `holdOriginal`, `hold` false |
| `zae catalog subtitles <id>` | once K.C15 is built: the title's subtitles, its own first: id, language, kind, format, from, added | `GET /api/manage/library/items/{itemId}/subtitles` |
| `zae catalog subtitles add <id> <file>` | once K.C15 is built: adds a `.srt` or `.vtt` file of 5 MB or less, in UTF-8, as the tab subtitles does: `--language`, a language tag, `--format`, `srt` or `vtt`, and `--forced` or `--sdh` for the two other kinds | the attach route, its `content` the file's text and its origin `manual` |
| `zae catalog subtitles remove <id> <subtitle>` | once K.C15 is built: removes a subtitle that was added; asks first | the route that removes one attached |
| `zae catalog extras <id>` | the title's extras that are not removed: id, title, kind, language, season, state, its last error | `item`, its `extras` |
| `zae catalog extras add <id> <path>` | takes a file that lies on the storage the platform mounts in as an extra of the title: `--kind`, `--title`, `--language`, `--season`. Once K.C17 is built, `zae catalog extras sources [<path>]` lists one level of the folders an extra can be taken in from | `addExtra`; `extraSources` |
| `zae catalog extras remove <extra>` | removes an extra; asks first | `removeExtra` |
| `zae catalog extras package <extra>`, `extras package-all <id>` | packages an extra, or every extra of the title, again | `packageExtra`, `packageExtras` |

`matches`, `describe` and `check-match` are not offered to automations.

Collections, libraries and scans (K.C32), each once the change of
[the library](./library.md) it rests on is built. Listing the libraries,
finding a title, adding a folder and exporting a title are
`zae catalog libraries`, `zae catalog find`, `zae catalog libraries add-folder`
and `zae catalog export`, as L.C18 has them in
[the library](./library.md#the-cli):

| Command | Does | Calls |
|---|---|---|
| `zae catalog collections` | once L.C12 is built: the collections, 50 at a time with the count of all: id, name, titles, made by, changed; `--search`, `--by`, `--sort` and `--descending` | `collections` |
| `zae catalog collection <id>` | once L.C12 is built: a collection, its description, who made it, and its titles in order | `collection` |
| `zae catalog collections add <name>`, `collections set <id>` | once L.C12 is built: a collection with `--name` and `--description`; `set` asks first | `createCollection`, `updateCollection` |
| `zae catalog collections remove <id>` | once L.C12 is built: deletes the collection, its titles staying; asks first | `deleteCollection` |
| `zae catalog collections add-titles <id> <title>…`, `collections remove-title <id> <title>`, `collections move <id> <title> <position>` | once L.C12 is built: puts titles at the end of its order, takes one out, or moves one to a place, 1 for the first | `addToCollection`, `removeFromCollection`, `moveInCollection` |
| `zae catalog collections hand-back <id>` | once L.C12 is built: the catalog sets the collection's name, description and titles again; asks first | `releaseCollection` |
| `zae catalog collections artwork <id>` | once K.C10 and L.C12 are built: for the collection's poster and backdrop, the picture in use and the other choices, each with its id, its source and its size, as for a title | the choices of the section Pictures, for a collection |
| `zae catalog collections artwork use <id> <kind> <choice>` | once K.C10 and L.C12 are built: makes a choice the collection's poster or backdrop, kept by hand; who made the collection stays as it is | `setPicture`, for a collection |
| `zae catalog collections artwork upload <id> <kind> <file>` | once K.C10 and L.C12 are built: a JPEG or a PNG of 25 MB or less becomes the collection's poster or backdrop, kept by hand | the upload of the section Pictures, for a collection |
| `zae catalog collections artwork reset <id> <kind>` | once K.C10 and L.C12 are built: the picture is again the one the collection's sources give; asks first | `clearPicture`, for a collection |
| `zae catalog libraries add <name>` | once L.C3 is built: a library with `--kind`, `movies` or `shows`, `--id`, `--scans`, `watch`, `schedule` or `manual`, and `--every`, its interval; asks first | `createLibrary` |
| `zae catalog libraries set <id>` | once L.C3 is built: changes what it is given of `--name`, `--scans` and `--every`; asks first, with the library as it is now | `updateLibrary`; the plan `library` |
| `zae catalog libraries remove <id>` | once L.C3 is built: deletes the library, its titles moved with `--move-titles-to` to another of its kind; asks for the library's id to be typed, after showing its titles, its folders and what follows; where it can't be deleted so, it says why and asks for nothing. Where the library, the one its titles go to or the number of its titles is another than was shown, nothing changes | `deleteLibrary`; the plan `library`, its `deletion` |
| `zae catalog libraries remove-folder <id> <folder>` | once L.C5 is built: the catalog stops looking in the folder, or, inside the default folder, scans it for the first libraries again; its titles stay; asks first. The folder is named as `zae catalog libraries` lists it, `archive:/films` | `removeLibraryFolder`; the plan `library`, its `folder` |
| `zae catalog folders [<volume> [<path>]]` | once L.C5 is built: one level of the folders the platform mounts, each with whether a library given with `--for-library` would take it, and why not | `folderChoices` |
| `zae catalog move <title>… --library <id>` | once L.C3 is built: moves movies and series into another library of their kind; asks first, with each title and the library it is in. Where one of them was moved after the plan was read, nothing changes | `moveTitles`; the plan `library`, `titlesFingerprint` and `items` |
| `zae catalog scan [<library>…]` | once L.C6 is built: a full scan of the libraries named, or of every library; a library being scanned answers with its running scan. It asks nothing, and prints how many scans it is answered and each: id, when, library, started by, state | `scanLibraries` |
| `zae catalog scans` | once L.C6 is built: how many scans match, then the scans, the newest first, 50 at a time: id, when, library, started by, state, added, changed, gone, passed over, took; `--library`, `--by`, `--state`, `--changes`, `--sort` and `--descending` | `scans` |
| `zae catalog scans files <scan>` | once L.C6 is built: the scan (library, when, started by, state, took, its error, how many files match and how many it did not list), then its files by path, 50 at a time: file, as the CSV writes it, what happened, the scan's sentence for it, title; `--show` and `--search` | `scanJob`, `scanFiles` |
| `zae catalog scans csv <scan>` | once L.C6 is built: writes the scan's files as CSV, with `--show` and `--search`, to `--output` | `GET /api/manage/scans/{id}/files.csv` |

## The design system's parts, and the console's own

The lists, forms, dialogs, banners, toasts, empty states and statuses of this
chapter are the design system's, in its version 0.7.0, and so is whatever
this chapter does not say of them, the keyboard and screen readers included.
Nothing the package has is drawn by hand: the rules view's own banner, toasts,
empty states, selection toolbar and sortable table give way to the package's.

- **Buttons.** A view, a tab and a dialog have one emphasized button at most,
  for their main action. **cancel** and the lesser actions are quiet buttons.
  An action on one row is in the row's menu, the design system's action menu.
- **Removing asks first.** Whatever removes or deletes opens a dialog with
  what goes and what stays, **cancel**, and the action's own words on a
  danger button: **remove subtitle**, **remove extra**, **remove folder**,
  **delete collection**, **delete library**, **delete originals**. Handing a
  collection back asks first in the same way.
- **What happened.** A toast says what an action did and leaves by itself. A
  banner says what could not be done and stays until it is dismissed (section
  States).

Eight parts are the console's own, drawn with the design system's parts and
on its colours, faces and sizes, until the design system has them:

- **A page about one thing**: the head and the row of tabs of a title's page,
  as built. The design system plans a detail page.
- **The folder and file chooser** of add folder and of choose file: a dialog
  with a path and a list.
- **The grid of pictures** of the tab artwork: cards, each with a picture, a
  tag and one quiet button.
- **The seasons of a series' page**: each season opens and closes over its
  episodes.
- **The grid of posters** of movies and series: each a link with its poster,
  title, year and mark.
- **The timeline of a title's steps** of the tab steps: each step with its
  mark, its facts, its status and its menu.
- **The disclosure** of the rules view: the technical part of a worker's
  setting, under **details**.
- **The rule's link-like button** of the rules view's summary by rule: drawn as
  a link and pressed like a toggle, where the design system's link is an
  address.

## Language and accessibility

The console speaks the person's language
([ADR-0023](../../docs/adr/0023-languages-and-accessibility.md)). Hosted in
the portal it takes the language the shell hands it; opened on its own page it
follows the browser's languages, and English where it has none of them. Every
text comes from the message catalogue, and none is typed into a view's code.

- **What katalog-manager says.** A finding of the compliance check, the reason
  a title waits or can't be processed again, and the result of an action reach
  the console as a code with its values, and the console has the sentence.
  The sentence katalog-manager writes stays in its answer as the detail; the
  console shows it under **details**, and only for a code it doesn't know.
- **The report as a file** is written by katalog-manager in the language the
  request names, from the same message catalogue.
- **Numbers and dates** follow the language.
- **Names from the library.** A language has the name the browser gives it in
  the console's language; a genre the message catalogue knows has its name
  from there. A title's own texts show as the library has them.
- **Every view meets the design system's accessibility baseline**, WCAG 2.2 at
  level AA: every control has a name; the Tab key reaches everything in the
  order of reading, with **skip to content** as its first stop; Esc closes the
  layer on top and gives the focus back; every text is whole at a zoom of
  200 % and in a window 320 px wide; nothing moves on its way where the
  browser asks for less motion. A test in the repository opens every view in
  each of its states, in English and in German, and fails on any finding.

## Changes

Every difference between the section As built and the target is one change in
the table. A change names where it is built, the catalog console or the
server, what they do today and the target, with the section that sets it out;
it is built as its row says, and nothing else changes with it. Each change
starts as proposed. A target that starts with “Recommended” holds a choice
that is the owner's, or takes away something the console has today.

| No. | Change | Where | Today | Target | Status |
|---|---|---|---|---|---|
| K.C1 | The design system 0.7.0 | Catalog console | the package 0.1.0, a copy kept in the console's code, without a data table, filter bar, status, banner, toast or empty state; the rules view draws its own | 0.7.0, the version the portal and the consoles it hosts take ([the home page](../portal/home.md), change H.C21), with the app layout and the side navigation an app's views are in; every part this chapter calls the design system's is that version's component, in every view: the rules view's own banner, toasts, empty states, selection toolbar and sortable table give way to the package's (section The design system's parts, and the console's own) (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05; rewritten 2026-12-14 for design system 0.7.0, before it was built) | built |
| K.C2 | Two apps, each with its views | Catalog console | “katalog”, with “browse the catalog” under it and no navigation; catalog management with the tabs scan, activity, Processing, rules, settings, opening on scan; the window's title “katalog · zaentrum” in both; a view's filters and a title's tab in no address; an address opened signed out ends on the app's first view after signing in | Recommended: the two apps stay, named catalog and catalog admin (H.C8), with the views, order, addresses, names and window titles of the section The two apps and their views: each app in the design system's app layout with its views in the side navigation, not a row of tabs: catalog titles and collections, in the group work; catalog admin needs attention, new, scans, activity, processing and rules in work, libraries and settings in setup; each view with its icon; catalog admin opens on what needs attention, as the design system's app navigation asks: on needs attention, the failed processing steps and the titles that break a rule with their count (section What needs attention), where a step has failed or a title breaks a rule, and on scans where nothing does (the owner, 2026-12-05); the design system's top bar and user menu in place of the bar the console draws, as the portal's shell has them (H.C2), the search, the bell and the user menu filled from portal-api as the section says; signing in keeps the address; the other choice is one app with all nine views in one navigation (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05; on 2026-12-14 “the design system 0.6.0's app navigation” became “the design system's app navigation”, for 0.7.0 (K.C1)). The catalog's view titles gives way to movies, series and other (K.C34) | approved |
| K.C3 | A page of titles, counted and sorted | Server | `items` answers the newest first, at most 200 from an offset, without the count of all that match, without another order and without a filter by library or match; nothing answers the list as CSV | katalog-manager answers `titles` and `titles.csv` as the section Titles, paged sets them out: the filters of today and by library, by match and for a file that is gone, a search that also reads the sort title, five orders, 1 to 200 rows after a cursor, and the count of all that match. Extended by K.C33 | built |
| K.C4 | titles: every title, 50 at a time | Catalog console | the newest 200 that match and no way to the rest; “200 items” counts the rows shown; no column sorts; the filters are lost with a reload; no library, match or added | the sections Lists and Titles: every title 50 rows at a time with show 50 more, the count of all that match, the columns library, match and added, the filters library, match and file, five columns that sort on the server, the search, the filters and the sort in the address, and download CSV; the column and the filter library, and the filter file, show once the catalog has libraries ([the library](./library.md)). The one list is replaced by the three views of K.C34 | built |
| K.C5 | A title's page: its tabs | Catalog console | ten tabs, overview, Episodes, Steps, assets, Tracks, segments, chapters, trailers, cast, diagnostics; the tab is in no address | today's tabs in the order of the section A title's page and in lowercase, overview named details and assets named files; the tab in the address as `tab`; each new tab takes its place in that order with its own change. A series has no tab episodes: its seasons stand on its page, above its tabs (K.C35) | approved |
| K.C6 | A title's fields: a source each, kept by hand one by one | Server | one lock for the whole title, which keeps its texts, rating, runtime and credits from enrichment and neither its genres nor its pictures; no field says where its value comes from; `updateItem` can't empty a field; genres set by hand are added to at the next refresh; no original title | katalog-manager does what the section A title's fields sets out: each of nine fields answers its source; a write keeps the fields it names by hand and no others; a field can be emptied, and given back to the files and enrichment; an original title is kept, and the search of `titles` reads it; a title locked today reads its texts as by hand; the order of the sources is [the library](./library.md)'s | built |
| K.C7 | details: every field, by hand | Catalog console | overview shows the description, runtime, genres, tags and ids and changes nothing; the dialog “edit metadata” changes title, year, tagline and description and locks the whole title; the sort title, genres, tags and an age by hand through the API alone | the form of the section details: nine fields, each with the tag of its source; a field saved is kept by hand, alone; use the catalog's value gives it back; the age rating enrichment found over the field Minimum age (years); save changes, cancel and unsaved changes as the design system's forms have them; the button edit, its dialog and the badge “manual” go. On a series the tab stands under its seasons, and its head says the genres and the age (K.C35) | approved |
| K.C8 | Matches to choose from, and a title described by hand | Server | `identify` takes a corrected title or an id and takes the best match itself; nothing answers the matches; an item is matched when it has the metadata service's id, and nothing else is kept | katalog-manager answers `matchCandidates`, an item's match and `describeByHand` as the section Matches sets them out: at most ten matches for a title or an id and a year, the best first, each with its length and the titles of the library that have it; without words, by what the catalog keeps of the search; matched, not matched or by hand; a title described by hand is left by enrichment and can still be matched (rewritten 2026-12-30, before it was built) | built |
| K.C9 | match by hand, and describe by hand | Catalog console | identify: a dialog with a title and a “tmdb id”; the match is taken unseen, and what happened is a line of the server's words; a title that is not matched is told by its missing ids alone | the section Match by hand and describe by hand: identify is named match by hand, and its dialog has the file beside the match, picture, title, year and length, one search by title or id and year, the matches to choose from with their length and whether the library has them, and the toast; describe by hand on the tab details; the banner of a title that is not matched; both reached from a scan's page. Names and values, no sentence (rewritten 2026-12-30, before it was built). The other answers of the dialog are K.C51 | approved |
| K.C10 | A title's pictures: the choices, one by hand, an upload | Server | one poster and one backdrop for a title, the match's, else a frame of its file; no other choice is kept; the one route that takes a picture is the analyzer's, inside the cluster | katalog-manager offers what the section Pictures sets out: the choices for a poster and a backdrop with their source and size, `setPicture`, `clearPicture`, and an upload under `/api/manage` of a JPEG or PNG of at most 25,000,000 bytes; a picture chosen or uploaded is kept by hand; a collection's pictures the same way | approved |
| K.C11 | artwork | Catalog console | the poster in the page's head, and no way to change it | the tab artwork of the section artwork: for the poster and the backdrop the picture in use with its source, the choices as a grid with use this, upload, and use the catalog's choice | approved |
| K.C12 | A failed verification is kept | Server | the verifier keeps a version it could not verify in its own memory, says why in its log, and tries again 6 hours later, then longer; a version answers when and how far it was verified, and nothing of a failure | katalog-manager keeps, for a version, when its last verification failed, what did not hold and when it is tried again, across a restart, and answers them with the version (section A failed verification) | built |
| K.C13 | files: the originals, the versions and the hold | Catalog console | assets lists the title's files; what the library holds of a title and `holdOriginal` have no screen | the tab files of the section files: the switch Hold the original with what it means; the table originals with the states kept, held, couldn't be deleted, replaced, waits for an admin, being deleted, deleted and removed; the table versions with being made, original only, not verified yet, verified, replaced and removed, and verification failed once katalog-manager keeps it (K.C12); today's table as files on disk; and, once the catalog reads them ([the library](./library.md)), a file that is gone marked in its row and the table beside the title. On a series the tab stands under its seasons (K.C35) | approved |
| K.C14 | export as one file | Catalog console | nothing takes a title out of the library as a file | export as one file on the tab files of a movie and an episode (section files): a dialog with what can be had, its package or its original, each with its size, what goes into the file and what it lacks against the original; export asks katalog-manager for the link, good once and for 60 seconds, which the browser follows by itself, so the file is saved without passing through the page; the export is [the library](./library.md)'s | approved |
| K.C15 | A subtitle file from an admin | Server | the routes that list, attach and remove a title's subtitles answer inside the cluster only; a subtitle came to be as `source`, `provider`, `transcribed`, `translated`, `converted` or `recognized` | katalog-manager offers the three routes to admins under `/api/manage/library/items/{itemId}/subtitles` and takes `manual` for an admin's own file (section Subtitles from an admin) | approved |
| K.C16 | subtitles | Catalog console | Tracks lists the tracks of the source; the title's subtitles are listed nowhere, and none can be added | the tab subtitles of the section subtitles: the title's subtitles with language, kind, format, from and added; add subtitle file with a file, a language and a kind; remove for one that was added | approved |
| K.C17 | The files an extra can be taken in from | Server | `addExtra` takes a path the caller has to know; nothing lists what lies on the storage | katalog-manager answers `extraSources`: one level at a time, the folders an extra can be taken in from and their video files with their sizes (section An extra's file) | approved |
| K.C18 | extras | Catalog console | trailers lists links to online videos; a title's extras have no screen | Recommended: the tab extras of the section extras: the extras with kind, language, season, length and state; add extra with a file chosen on the storage the platform mounts, package again, package all again and remove; the other choice is an upload from the admin's computer, which needs a route that takes files of several gigabytes. On a series the tab stands under its seasons (K.C35) | approved |
| K.C19 | collections | Catalog console | none | the view collections and a collection's page of the section Collections: the table with name, titles, made by and changed; new collection; on the page edit, delete, artwork, the titles in order with move up, move down and remove, and add titles; a collection the catalog made says what a change does to it, and one made by hand can be handed back; what katalog-manager offers for collections is [the library](./library.md)'s | approved |
| K.C20 | libraries | Catalog console | none; the catalog scans one folder, the `media` folder of the platform's media volume | the view libraries and a library's page of the section Libraries: the table with name, kind, folders, titles, files gone, audience, scans and last scan; add library; on the page scan now, who sees it, read from portal-api's list of people, the fields name and scans, the folders with add folder and remove, the folder chooser of the mounted volumes one level at a time, which says why a folder can't be taken, the last scans, and delete with the titles moved; move on a title's tab details; what katalog-manager offers for libraries and their folders is [the library](./library.md)'s. Open from K.C21: “library” in the view scans is not a link until a library has a page | approved |
| K.C21 | scans: every scan, by library | Catalog console | scan: trigger scan, and the last 25 scans with source, status, started, files, inserted and updated; a scan's error is not shown | the view scans of the section Scans: when, library, started by, state, added, changed, gone, passed over and took; the filters library, started by, state and changes; 50 rows at a time; scan now for one library or every library; the scans are [the library](./library.md)'s | built |
| K.C22 | A scan's page | Catalog console | none; what a scan passed over is in the API alone | the page of the section A scan's page: the scan's files with what happened to each and the scan's own sentence for it; the tabs everything, added, changed, gone and passed over with their counts; the search; download CSV; a banner for files the scan did not list; open title, match by hand and describe by hand in a row's menu; the files are [the library](./library.md)'s. Open from K.C21: “when” in the view scans is not a link until a scan has a page | approved |
| K.C23 | The catalog's settings, named | Server | `settings` lists the rows someone created; `createSetting` takes any key and any value; nothing says which settings there are, what they take or their defaults | katalog-manager answers `knownSettings`, and takes `setSetting` and `resetSetting`, as the section Settings, named sets them out: the 43 settings with group, kind, limits, default and the value stored; a value outside the limits and an unknown key refused | approved |
| K.C24 | settings: one form | Catalog console, Docs | the four keys, then a table of the rows that exist, with new setting: a key typed by hand, a value, a type and a description; a setting nobody created is not shown | Recommended: the page of the section Settings: the keys as today; one form with a card for each group, each setting with its name, its sentence, its control, its default and reset; one save changes; the rows the catalog doesn't know listed with remove; no key is typed and none is made, where today any key can be; [extras](../../docs/extending/extras.md) then says to tick Extras from the folders; the other choice keeps the table of rows beside the form | approved |
| K.C25 | Loading and couldn't load, said by cause | Catalog console | every view but rules: a loader and “loading catalog…” at once; “error:” and the error as it came, in red, with no way to try again; “no items match.”, “item not found.” | the section States, in every view of this chapter: nothing for 0.4 seconds, then the data table's own line; the design system's empty states for nothing yet, no matches and couldn't load, the last with the reason by cause, try again and details, as the rules view has it; a list that couldn't be read again keeps its rows under a banner. The views and pages of K.C34 and K.C35 are built with these states | approved |
| K.C26 | The catalog console in the person's language, and to WCAG 2.2 AA | Catalog console, Server | about 290 texts typed into its code, in English; numbers fixed to US English; katalog-manager writes each finding of the compliance check, each reason and each result of an action as an English sentence, 853 lines of wording, and the console shows those and the messages of its GraphQL errors as they come; no test draws a page: a harness started by hand | the section Language and accessibility, and ADR-0023: every text of the console from the message catalogue; the language the portal's shell hands it, on its own page the browser's, else English; katalog-manager gives each finding, reason and result a code and its values (`code`, `values`; in a GraphQL error `extensions.code` and `extensions.values`) and keeps its sentence as the detail, which the console shows under **details** and only for a code it doesn't know; the report as a CSV file is written in the language of the request (`Accept-Language`), from the same message catalogue; every view meets WCAG 2.2 AA, with the portal's test (H.C18) over every view and state | approved |
| K.C27 | A key for every genre | Server | a genre is a name in the one language the catalog reads its reference database in; a title's `genres` and `GET /api/v1/genres` are lists of names | katalog-manager keeps a key beside each genre's name, the reference database's own genre as lowercase words joined by hyphens (`science-fiction`); katalog-api and chino-api give the keys beside the names, in the same order (`genre_keys` on a title, `keys` in `GET /api/v1/genres`), and take a key as the filter (`genre_key`); an app names a key it knows from the message catalogue and shows the stored name for any other (ADR-0023, part 4) | approved |
| K.C28 | A title from the CLI | CLI, Server | the console alone lists titles, shows a title and a person, matches, edits, removes, enriches, checks, packages and re-encodes a title and sets a track's language; katalog-manager declares no command, and `zae` has none of it | section From a terminal, The titles: katalog-manager declares `zae catalog titles`, `title`, `person`, `match`, `edit`, `unlock`, `remove`, `track-language`, `enrich`, `check`, `package` and `reencode`, each a GraphQL operation the console calls, and once K.C3 is built `titles csv`, the list as download CSV writes it, in its capability descriptor of version 2 ([Running the platform](../portal/operations.md), R.C23) (ADR-0025, the owner 2026-12-05). Series and episodes follow with K.C36 | built |
| K.C29 | Rules, processing and activity from the CLI | CLI, Server | the views rules, processing and activity alone show the titles that break a rule, check again, save the report, queue titles to be processed again, show the re-encode queue, the steps and the failed ones, retry them, and follow the pipeline; `zae` has none of it | section From a terminal, Rules, processing and activity: katalog-manager declares `zae catalog rules`, `rules check`, `rules csv`, `rework`, `rework matching`, `reencode-queue`, `processing`, `failed`, `retry`, `retry all` and `activity` in its capability descriptor of version 2 (R.C23), the report written whole to a file and the activity followed on the catalog's stream, a step printed again each time it changes (ADR-0025, the owner 2026-12-05) | built |
| K.C30 | The catalog's settings from the CLI | CLI, Server | the view settings alone sets the four keys and the stored settings; `zae setup metadata` sets one key, the reference database's | section From a terminal, The settings: katalog-manager declares `zae catalog settings`, `settings add`, `settings set`, `settings remove`, `keys set` and `keys clear` in its capability descriptor of version 2 (R.C23), a key a secret input; once K.C23 is built the settings by name, `settings reset`, and no `settings add` (ADR-0025, the owner 2026-12-05) | approved |
| K.C31 | A title's pages from the CLI | CLI, Server | the console's tabs alone will show a title's matches, fields, pictures, files, subtitles and extras, and change them; katalog-manager's `holdOriginal`, `addExtra`, `removeExtra`, `packageExtra` and `packageExtras` are reached through the API alone | section From a terminal, A title's pages: katalog-manager declares `zae catalog matches`, `describe`, `artwork`, `artwork use`, `artwork upload`, `artwork reset`, `files`, `hold`, `unhold`, `subtitles`, `subtitles add`, `subtitles remove`, `extras`, `extras add`, `extras remove`, `extras package` and `extras package-all` in its capability descriptor of version 2 (R.C23), and `edit` keeps fields by hand one by one; each once the change of this chapter it rests on is built, `files`, `hold`, `unhold` and the extras' today (ADR-0025) (the owner 2026-12-05) | approved |
| K.C32 | Collections, libraries and scans from the CLI | CLI, Server | the views collections, libraries and scans will be the console's alone; L.C18 lists the libraries and adds a folder from the CLI | section From a terminal, Collections, libraries and scans: katalog-manager declares `zae catalog collections`, `collection`, `collections add`, `set`, `remove`, `add-titles`, `remove-title`, `move` and `hand-back`, `collections artwork`, `collections artwork use`, `upload` and `reset` once K.C10 is built too, `libraries add`, `set`, `remove` and `remove-folder`, `folders`, `move`, `scan`, `scans`, `scans files` and `scans csv` in its capability descriptor of version 2 (R.C23), each once the change of [the library](./library.md) it rests on is built (ADR-0025) (the owner 2026-12-05) | approved |
| K.C33 | Views of the list, a title's status and a series' numbers | Server | `titles` lists every item together and picks by one type; a series answers `episodeCount` and its own steps' status, and nothing of its seasons, ready episodes, gone files or size; no filter or search of `titles` looks at a series' episodes; nothing answers an episode's series or the episodes beside it | the sections Titles, paged and A title's status and a series' numbers: `titles` and `titles.csv` take `view`; with `SERIES`, a search that also finds a series by an episode's title, `missing` over its episodes and five sorts by its numbers; the columns of each view in the CSV; `catalogStatus`, `fileGone`, `ready`, `seasonCount`, `readyEpisodeCount`, `goneEpisodeCount`, `episodeBytes`, `series`, `previousEpisode` and `nextEpisode`; a page in under a second for 60,000 episodes, on the indexes there are | built |
| K.C34 | movies, series and other, as a table or as posters | Catalog console | one view, titles, with every type in one table; a status of the pipeline's steps alone, which for a series is its own steps'; no posters | the views of the section Movies, series and other and their place in the navigation: movies and series as a table or as posters, the choice remembered for each in the browser; other as a table, in the navigation only while it holds something; search, filters, sort and count the same in table and posters and in the address; the marks on posters; the status of the section A title's status; the app's own address leads to movies. The list of the newest 200, for a katalog-manager without `titles`, goes. Replaces the list of K.C4 | built |
| K.C35 | A series on one page, and an episode with its way back and on | Catalog console | a series' page has ten tabs, its episodes in a tree on the second, each season with episodes, done, failed, in progress and other; an episode's page leads back to the series or to titles, and to no other episode | the sections A series' page and An episode's page: the head with seasons, episodes, ready, files gone, size, genres and age; every season, which opens and closes, with its episodes, each with number, picture, title, length and status; expand all and collapse all; one season open at first; the series' own tabs below; on an episode the way back to series and season and the episodes before and after; the tab episodes and its button refresh go | built |
| K.C36 | Series and episodes from the CLI | CLI, Server | `zae catalog titles` lists every item with the pipeline's status, and `title` shows a series as any other title | section From a terminal, The titles: katalog-manager declares `zae catalog series`, `series csv` and `episodes`, `titles` takes `--view`, and `titles` and `title` say the title's status, `title` a series' numbers and an episode's neighbours, in its capability descriptor (ADR-0025) | built |
| K.C37 | storages | Catalog console | none | the view storages, the storage on a title's tab details, and room or a volume that is not mounted as what a title waits for, as the section Storages sets them out, on the operations of L.C20 to L.C22 ([the library](./library.md)); the column originals comes with L.C26 (ADR-0028) | built |
| K.C38 | Moves between storages | Catalog console | none | where finished titles go and how many are still to go in the view storages, the table moves, and the button move on a title's tab details, as the section Moves between storages sets them out, on the operations of L.C27, L.C31 and L.C32 ([the library](./library.md)); after K.C37 and L.C32 (ADR-0029) | built |
| K.C39 | A title's files: original, storage and the path within it | Catalog console, CLI, Server | the console and `zae` show the path inside the catalog's container, and as a file's kind the catalog's own word, `primary` | section How a file is named: kind, storage and path everywhere the console, its CSV files and `zae` show where a file lies, on the fields of the section A file's storage and path | built |
| K.C40 | The episodes a series lacks | Server | a series is read without the lists of its seasons, and nothing says which episodes the library lacks | katalog-manager reads each matched series' episode list, keeps it in a table of its own and reads it again as the section Missing episodes sets out; it answers `gapCount`, `episodeList`, `episodeGaps`, `titles` by gaps, `gaps.csv` and the column in `titles.csv` (section The episode lists) | built |
| K.C41 | Missing episodes in the catalog | Catalog console | a series shows the episodes the library has and no others | the column, the filter, the sort and the poster's mark in the view series, on a series' page “8 of 10”, the rows of episodes missing and not aired and the fact episode list, and the view missing with its CSV (section Missing episodes) | built |
| K.C42 | Missing episodes from the CLI | CLI, Server | `zae catalog series --missing` picks the series with a file that is gone; nothing lists the episodes a series lacks | section From a terminal, The titles: `zae catalog missing` and `missing csv`, and `series`, `series csv` and `title` with the number, in the capability descriptor (ADR-0025) | built |
| K.C43 | files: what is in each file | Catalog console, CLI, Server | the table files on disk shows the first sound track of a package and none of an original, no subtitle, the codec as the players' code and whether a version was checked nowhere; a subtitle added later is on no tab | section What is in a file, on the answers of the section What a title's files hold: every sound track and subtitle of the original and of the package, codecs by name, how a package was checked, and `zae catalog files` | built |
| K.C48 | What a match was made by, and what speaks against it | Server | a title keeps the metadata service's id and nothing of how it was found; an equal title is taken whatever the year; the match's length stands in the title and is never compared with the file's | katalog-manager keeps of each match its revision, by whom, when, its length and the cleaned name and year it was searched by, the name in its database alone; it compares them as the section Matches to check says, and answers `Item.matchCheck` and `matchChecks`. Which match is taken stays as it is. For titles from before, the length alone | built |
| K.C49 | A match put right, whole | Server | a new match writes its texts, the age rating, the credits, the links and the pictures one after another: one that fails leaves the old one's, the age rating too; a description, a rating, a year or an id the new match lacks stays the old one's, and so do chapters and marks looked up | section A match put right: the reference database asked first, then the age rating, the ids, the texts, the film series and all that goes in one transaction, the new pictures and people after it; what is by hand, beside the file or of the file stays. A test for each row of its two tables. The same for a match moved by a details file's id | built |
| K.C50 | The answers to a match | Server | a match can be replaced and nothing else be said of it | after K.C48, K.C49 and S.C20: `answerMatch`, and `fileWrong` and `seen` on `identify` and `deleteItem`, as the section Matches sets them out: an answer kept with the match and the file; the movie that is missing said on the bus; refused to an automation | built |
| K.C51 | matches to check, and the four answers | Catalog console | nothing shows a title that may be matched to the wrong movie | after K.C8, K.C9, K.C48 and K.C50: the third part of needs attention (section Matches to check), and the choice **wrong** with `match`, `file`, `part` and `nothing` in the dialog match by hand (section The dialog match by hand) | approved |
| K.C52 | How many viewers say it | Server, Operator | nothing takes it | katalog-manager takes the number of a title from chino-api by its signature, counts it for a day and only of the match and answer the title has, and katalog-api answers a title's `match` (section Matches); the chart gives both the key. With 6.C32 ([the title page](../chino/title-actions.md)) | built |
| K.C53 | The matches to check from the CLI | CLI, Server | none | section From a terminal, A title's pages: `zae catalog checks`, `check-match`, and `--file-wrong` on `match` and `remove`, in the capability descriptor (ADR-0025); after K.C50. Built in part: `checks`, `check-match`, and `matches` and `describe` of K.C8; not built: `check-match --right` and `--part`, `match --file-wrong` and `remove --file-wrong`, as `zae` can't ask only with an option | approved |

## States

Every view of this chapter says where it stands in the same way, with the
design system's
[empty states](https://nalet.github.io/design-system/patterns/empty-states/)
and its
[loading and progress](https://nalet.github.io/design-system/patterns/loading-and-progress/),
as the rules view does today.

| State | What the view shows |
|---|---|
| Loading a list | nothing for the first 0.4 seconds; then the data table with its running line over an empty body, the heading and the filter bar in place; posters, the design system's loader in place of the grid. A screen reader hears once what loads: “Loading the movies” |
| Loading a page about one thing | nothing for 0.4 seconds; then the loader in the middle of the page with one line, “Loading the title” |
| Reading again | the rows stay, with the data table's line along its top |
| Reading again failed | the rows stay, under a warning banner: “Couldn't refresh the list; it shows what was loaded 5 minutes ago.”, with **try again** and the error under **details** |
| Nothing yet | the empty state of the kind empty, with the view's title, sentence and step of the section Words |
| No matches | the empty state of the kind no match: “no matches”, “Nothing in this list fits the search and filters.”, **clear filters** |
| Couldn't load | the empty state of the kind error: the view's title, “couldn't load the titles”; the reason by cause; **try again**; under **details** the status, “HTTP 502 Bad Gateway” |
| Couldn't load, the reasons | no answer: “Can't reach the server.” · the server ran into a problem: “The server ran into a problem.” · the server is busy: “The server is busy.” · the server didn't accept the request: “The server didn't accept the request. Check for an app update.” |
| Not there any more | on a page about one thing whose thing is gone: “this title isn't in the catalog anymore”, with **back**, which leads to its view |
| Not allowed | “you don't have access to this”, with **back** |
| Signed out | no state: the console sends the person to sign in and comes back to the same address (section The two apps and their views) |

| When | What happens |
|---|---|
| A form is saved with a mistake in it | each mistake stands at its field, with how to fix it; a banner over the form counts and names them, “2 settings need a fix: Originals deleted a minute and Rating countries.”; the focus goes to the first |
| A save fails | the fields keep what was typed, and an error banner over the form says what couldn't be saved, “Couldn't save the settings.”, “Couldn't save the details.”, “Couldn't save the library.”, “Couldn't save the collection.”, with the reason by cause, **try again** and **details** |
| A field can't be given back | enrichment could not be asked: the banner says “Couldn't save the details. Enrichment can't be asked now, so nothing was changed.” |
| An action of a row or a button fails | an error banner over the list or the tab: “Couldn't” and what was asked, as the section Words has it for each, with **details** and **dismiss** |
| The server refuses with a sentence of its own | a library's or a collection's name that is taken or too long, an interval out of its range, a collection that is full, a collection that can't be handed back, a library that can't be deleted: the console shows the server's sentence, at the field it is about, else in the dialog or in a banner ([the library](./library.md), section Words) |
| A picture is refused | the banner stands over the part it was uploaded to, and the picture in use stays: not a JPEG or PNG, “This file is not a JPEG or PNG picture.”; too large, “The picture is larger than 25 MB.”; not readable, “The picture can't be read. Save it again as JPEG or PNG.” |
| A subtitle file is refused | the dialog stays open, with the reason over its buttons: too large, “The file is larger than 5 MB.”, which the console checks before it sends the file; not UTF-8, “The file is not UTF-8 text. Save it as UTF-8.”; no cue, “The file holds no subtitle.”; a cue that ends before it starts, “A subtitle in the file ends before it starts.”; no version in the library, “This title has no version in the library yet. A subtitle can be added once it has one.”; there already, the dialog closes and the toast says “This subtitle is there already” |
| An extra is refused | the dialog stays open: the file is an extra already, “This file is an extra of Big Buck Bunny already.”; anything else, “Couldn't add the extra.”, with the server's reason under **details** |
| A folder can't be taken | in the folder chooser, the reason stands under the folder's name, in the server's sentence, “This folder is already in a library.”, and the chooser's button is closed while that folder is open. A refusal that comes only when the folder is added shows the server's sentence in a banner in the chooser, which stays open |
| The matches can't be asked | in the dialog match by hand, in the list's place: no key, `key not set`, with **open settings**; no answer, `matches not loaded`, with **try again**; nothing found, `matches 0`. The file and the match stand; `part`, `nothing` and **remove file** work on |
| A match can't be written | the dialog stays open under a banner: the reference database did not answer, `not matched`, with **try again**; the title was matched or answered meanwhile, `match changed`, with **reload**; anything else, `not matched` or `not saved`, with **details** |
| A match just put right | the title's page shows the new texts at once, the frame of the file for its poster, and no people until they are there |
| The choices of a picture can't be asked | the picture in use and the pictures beside the files show, under a warning banner: “Couldn't ask TMDB for pictures.”, with **try again** |
| An export is refused | the dialog stays open, with the server's sentence over its buttons: “Two exports are running. Try again in a minute.” Where no answer comes at all, “Couldn't export the title.”, with the reason by cause and **details** |
| An export breaks off while it downloads | the browser says so in its own list of downloads, because the connection breaks and the file is never ended as if it were whole; the tab shows nothing, and **export as one file** starts a new one |
| The hold can't be changed | the switch goes back, under the banner “Couldn't change the hold.” |

## Words

Every text of the views this chapter changes. A name in the monospace face is
lowercase; a sentence has its full stop. An apostrophe in a text is the
typographic one, as the rules view writes it. A view this chapter leaves as
built keeps its words.

| Where | Text |
|---|---|
| The apps | the headings “catalog” · “catalog admin” · under them “Every title and its files” · “Scans, processing and rules” · in the top bar “/ catalog” · “/ catalog admin” |
| The side navigation of catalog | the group “work”: “movies” · “series” · “collections” · “other” |
| The side navigation of catalog admin | the group “work”: “needs attention” · “scans” · “activity” · “processing” · “rules” · “leftovers” · the group “setup”: “libraries” · “settings” |
| needs attention | the headings “failed steps” · “titles that break a rule” · their counts “12” · the columns “title” · “step” · “attempts” · “last error” · “failed” · “next retry”, its values as the view processing writes them · “retry” · “all in processing” · the rules by the names the view rules gives them, each with its count · “all in rules” · a screen reader's “needs attention, 12” |
| needs attention, matches to check | the heading “matches to check” · “length” · “94 min” · “movie” · “series” · “year” · “name” · “differs” · “viewers” · “match by hand” · “show 10 more” · “couldn't load the matches to check” |
| needs attention, nothing to fix | “nothing needs attention” · “open scans” |
| The top bar | the search “search apps…”, its results and the bell's words as [the home page](../portal/home.md#words) and the portal's bell have them · where portal-api doesn't answer, under the search “Can't reach the portal.” |
| The window's title | “movies · catalog · zaentrum” · “series · catalog · zaentrum” · “Big Buck Bunny · catalog · zaentrum” · “needs attention · catalog admin · zaentrum” · “scans · catalog admin · zaentrum” |
| Every list | “clear all” · the count “2,644” · “312 of 2,644” · under the table “50 of 312” · “show 50 more” · “show 12 more” · “download CSV” · “Couldn't download the CSV.” · “filters” · “filters · 2” |
| movies, series, other: headings | “movies” · “series” · “other” |
| movies, series, other: the filter bar | “search movies” · “search series” · “search titles” · “type” · “all” · “episode” · “album” · “track” · “genre” · “year” · “any” · “library” · “match” · “matched” · “not matched” · “by hand” · “has original” · “yes” · “no” · “file” · “gone” |
| movies, series, other: the columns | “title” · “type” · “year” · “library” · “match” · “has original” · “original” · “package” · “packaged” · “ready” · “status” · “added” · “seasons” · “episodes” · “files gone” · “size” |
| movies, series, other: the toolbar | “table” · “posters” · “sort” · “added” · “title” · “year” · “original” · “package” · “seasons” · “episodes” · “ready” · “files gone” · “size” · “download CSV” |
| A title's status | “failed” · “partly failed” · “file gone” · “files gone” · “running” · “waiting” · “done” · “not applicable” · “unknown”, for a status the console doesn't know |
| movies, series, other: nothing yet | “no movies yet” · “no series yet” · “no other titles” · “open scans” |
| A series' page | “series” · “details” · “seasons” · “episodes” · “ready” · “files gone” · “size” · “genres” · “age” · “expand all” · “collapse all” · “season 1” · “no season” · “specials” · “failed” · “54 min” · “no episodes” · “loading episodes…” · “couldn’t load the episodes” |
| An episode's page | “season 2” · “specials” · “S02E02” · “previous” · “next” |
| Missing episodes | “missing” (the view, its navigation entry, the column, the filter, the fact and the status) · “yes” · “no” · “unknown” · “missing 12” · “8 of 10” · “not aired” · “not listed” · “episode list” · “not matched” · “matched twice” · “not read” · “no list” · “numbers differ” · “search missing episodes” · “series unknown” · the columns “series” · “episode” · “title” · “aired” · “no missing episodes” · “couldn’t load the missing episodes” · “Loading the missing episodes” · the window's title “missing · catalog · zaentrum” |
| A title's page, the head | “enrich” · “match by hand” · “package” · “Re-encode” · “validate” · “delete” |
| A title's page, the tabs | “details” · “episodes” · “artwork” · “files” · “subtitles” · “extras” · “trailers (2)” · “cast (14)” · “chapters (12)” · “tracks” · “segments (3)” · “steps (9)” · “diagnostics” |
| A title that waits | “waits for” · “storage” · “permission” · “subtitle file” · “record” |
| details, the fields | “Title” · “Sort title” · “How the title sorts in lists.” · “Original title” · “Year” · “Tagline” · “Description” · “Genres” · “New genres” · “Genres the catalog doesn't have yet, separated by commas.” · “Tags” · “Separated by commas.” · “Minimum age (years)” · “From 0 to 21. People with an age limit see the title only when their limit is at least this.” |
| details, a field's source | “by hand” · “files” · “enrichment” · “file name” · “use the catalog's value” · “The catalog's value after saving” |
| details, the age rating | “Rated 12 in DE, which means from 12 years.” · “Rated as its series: from 12 years.” · “No rating found in CH, DE, US.” |
| details, under the form | “runtime” · “external ids” · “library” · “added” · “move” · the dialog “move title” · “Library” · “cancel” · “move title” · “Moved to Kids” · “Couldn't move the title.” |
| details, the foot | “unsaved changes” · “cancel” · “save changes” · “Details saved” · “No changes to save” |
| details, the mistakes | “Give the title a name of 1 to 255 characters.” · “Use 255 characters at most.” · “Use a year from 1888 to 2100.” · “Use 20 genres at most, each of 80 characters at most.” · “Use a whole number from 0 to 21.” · “2 fields need a fix: Year and Minimum age (years).” |
| details, the banners | “match” · “not matched” · “by hand” · “match by hand” · “describe by hand” · “kept by hand” · “after saving” · “Couldn't save the details.” · “Couldn't save the details. Enrichment can't be asked now, so nothing was changed.” |
| match by hand | the dialog's title “match by hand” · “file” · “movie” · “series” · “picture” · “name” · “differs” · “year” · “length” · “94 min” · “episodes” · “viewers” · “wrong” with “match” · “series” · “file” · “part” · “nothing” · “answered” · “title or id” · “search” · “Big Buck Bunny (2008)” · “id 10378” · “matched” · “in library” · “missing again” · “cancel” · “match” · “remove file” · “save” |
| match by hand, the toasts and banners | “matched” · “match right” · “file a part” · “file removed” · “key not set” · “open settings” · “matches not loaded” · “matches 0” · “not matched” · “not saved” · “match changed” · “reload” · “try again” · “details” |
| artwork | “poster” · “backdrop” · “in use” · “enrichment” · “files” · “uploaded” · “a frame of the file” · “1000 × 1500” · “use this” · “upload” · “A JPEG or PNG of 25 MB or less. A poster is upright, 2 : 3; a backdrop is wide, 16 : 9.” · “use the catalog's choice” · “This episode has no poster of its own and shows its series'.” · “This episode has no backdrop of its own and shows its series'.” |
| artwork, the toasts and banners | “Poster changed” · “Backdrop changed” · “Poster uploaded” · “Backdrop uploaded” · “Couldn't change the picture.” · “Couldn't ask TMDB for pictures.” · “This file is not a JPEG or PNG picture.” · “The picture is larger than 25 MB.” · “The picture can't be read. Save it again as JPEG or PNG.” |
| artwork, no other choice | “no other pictures” · “Enrichment and the title's folder have no other picture of this kind.” |
| files | “export as one file” · “Hold the original” · “While it is on, the catalog never deletes this title's original by itself, whatever the settings say.” · “While it is on, the catalog never deletes the originals of this series' episodes by itself, whatever the settings say.” · “Original held” · “Original not held” · “Couldn't change the hold.” · “originals” · “versions” · “files on disk” · “gone since 12 Nov 2026” · “beside the title” · the columns “file” · “gives” · “read” · “details” · “poster” · “backdrop” · “logo” · “The library keeps no record of this title's versions.” · “A series has no file of its own. Its episodes have theirs.” |
| A file's storage and path (K.C39) | the columns “kind” · “storage” · “path” · the kinds “original” · “package” · “trailer” · “deleted original” · “other” · on diagnostics “source storage” · “source path” · on a title's check also “package storage” · “package path” · on leftovers “storage” · “folder” · on no storage “—” |
| What is in a file (K.C43) | the columns “video” · “audio” · “subtitles” · “size” · “checked” · where they don't all fit, “file” for kind, storage and path · “copied” · “added” · the purposes “commentary” · “audio description” · the kinds of a subtitle “CC” · “foreign-language parts” · “signs and songs” · “lyrics” · “commentary” · “none” · “—” · “+8” · “−8” · checked “29 Oct 2026 · every file” · “29 Oct 2026 · the records only” · “not verified yet” |
| files, the export | the dialog's title “export as one file” · “From” · “its package” · “its original” · “about 5.3 GB” · “1920 × 800 HEVC HDR10 · 2 audio tracks · 3 subtitles · 12 chapters” · “Not in this file: surround, lossless audio.” · “cancel” · “export” · “Couldn't export the title.” |
| files, the originals | the columns “file” · “size” · “state” · the states “kept” · “held” · “couldn't be deleted” · “replaced” · “waits for an admin” · “being deleted” · “deleted” · “removed” · the lines “Not deleted while the hold is on.” · “Another file took its place on 12 Nov 2026.” · “12 Nov 2026 · not in the package: surround, lossless audio” |
| files, the versions | the columns “made” · “state” · “id” · the states “being made” · “original only” · “not verified yet” · “verification failed” · “verified” · “replaced” · “removed” · the lines “No package. It plays from the original.” · “again in 6 h” · “12 Nov 2026 · every file” · “12 Nov 2026 · the records only” |
| What a package doesn't carry, and what a replaced original may lose | “more audio channels” (`maxAudioChannels`) · “surround” (`surround`) · “lossless audio” (`losslessAudio`) · “object audio” (`objectAudio`) · “HDR10 metadata” (`hdr10Metadata`) · “Dolby Vision” (`dolbyVision`) · “3D” (`stereo3d`) · “picture subtitles” (`imageSubtitles`) · “styled subtitles” (`styledSubtitles`) · “fonts” (`fonts`) · “closed captions” (`closedCaptions`) · “picture height” (`maxVideoHeight`) · “bit depth” (`videoBitDepth`) · “subtitle tracks” (`subtitleTracks`) · “commentary tracks” (`commentaryTracks`) · “commentary subtitles” (`commentarySubtitles`) · “audio description tracks” (`audioDescriptionTracks`) |
| subtitles | the columns “language” · “kind” · “format” · “from” · “added” · the kinds “full” · “foreign-language parts” · “CC” · from “the file” · “by hand” · “an addon” · “made (AI)” · “made (OCR)” · “German (de)” · “add subtitle file” · “remove” |
| subtitles, the dialogs | “add subtitle file” · “File” · “A .srt or .vtt file in UTF-8, 5 MB or less.” · “Language” · “another language…” · “Language tag” · “As en, de or zh-Hans.” · “Kind” · “cancel” · “add subtitle” · “Subtitle added” · “remove subtitle” · “German, by hand, stops showing in every app.” · “Subtitle removed” · “Couldn't remove the subtitle.” |
| subtitles, refused | “The file is larger than 5 MB.” · “The file is not UTF-8 text. Save it as UTF-8.” · “The file holds no subtitle.” · “A subtitle in the file ends before it starts.” · “This title has no version in the library yet. A subtitle can be added once it has one.” · “This subtitle is there already” · “Couldn't add the subtitle.” |
| subtitles, nothing yet | “no subtitles yet” · “Subtitles that come with the title's file, or that are added, are listed here.” · “add subtitle file” |
| extras | the columns “title” · “kind” · “language” · “season” · “length” · “state” · the kinds “trailer” · “teaser” · “featurette” · “behind the scenes” · “making of” · “deleted scene” · “interview” · “gag reel” · “short” · “other” · “specials” · the states “waiting” · “being packaged” · “ready” · “failed” · “file missing” · “Hidden until the file is back.” · “details” |
| extras, the actions | “add extra” · “package all again” · “package again” · “remove” · “Extra added” · “Extra queued to be packaged again” · “2 extras queued to be packaged again” · “Extra removed” · “Couldn't package the extra again.” · “Couldn't remove the extra.” |
| extras, the dialogs | “add extra” · “File” · “choose file” · “choose this file” · “Kind” · “Title” · “Left empty, it is named after its kind.” · “Language” · “not set” · “Season” · “the whole series” · “season 1” · “specials” · “cancel” · “add extra” · “remove extra” · “It stops playing at once. Its file stays where it is, and its package is deleted a day later.” · “This file is an extra of Big Buck Bunny already.” · “Couldn't add the extra.” |
| extras, nothing yet | “no extras yet” · “A title's trailers and other extras are listed here.” · “add extra” |
| collections, the view | “collections” · “search collections” · “made by” · “all” · “the catalog” · “by hand” · the columns “name” · “titles” · “made by” · “changed” · “new collection” |
| collections, the dialogs | “new collection” · “Name” · “Description” · “cancel” · “create collection” · “Collection created” · “edit” · “save changes” · “Collection saved” · “delete” · “delete collection” · “The collection goes. Its titles stay in the library.” · “Collection deleted” · “Couldn't create the collection.” · “Couldn't save the collection.” · “Couldn't delete the collection.” |
| A collection's page | “The catalog made this collection and keeps it up to date. A change to its name, its description or its titles makes it a collection by hand, which the catalog leaves as it is.” · “hand back to the catalog” · “The catalog sets this collection's name, description and titles again. The changes made by hand to them go.” · “hand back” · “Collection handed back” · “artwork” · “titles” · the columns “#” · “title” · “type” · “year” · “move up” · “move down” · “remove” · “add titles” · “search titles” · “in the collection” · “add 3 titles” · “add 1 title” · “3 titles added” · “1 title added” · “1 title removed” · “Couldn't change the collection.” |
| collections, the mistakes | the server's sentences ([the library](./library.md), section Words): “Give the collection a name of 1 to 120 characters.” · “A collection with this name already exists. Choose another name.” · “A description has 2,000 characters at most.” · “A collection holds 500 titles at most.” · “Only a collection the catalog made from a series of films can be handed back.” |
| collections, nothing yet | the view: “no collections yet” · “The catalog makes a collection where movies belong to one series of movies. Make one by hand for anything else.” · “new collection” · a page: “no titles yet” · “Add the titles that belong together.” · “add titles” |
| libraries, the view | “libraries” · the columns “name” · “kind” · “folders” · “titles” · “files gone” · “audience” · “scans” · “last scan” · “movies” · “shows” · “1 unavailable” · “everyone” · “3 of 5 people” · “1 of 5 people” · “when files change” · “every hour” · “every 6 hours” · “every 30 minutes” · “every 2 days” · “only by hand” · “at intervals” · “running” · “add library” |
| A library's page and add library | “scan now” · “Scan started” · “A scan is running.” · “open it” · “Name” · “Kind” · “Folder” · “choose folder” · “Everyone who signs in sees this library's titles.” · “3 of 5 people see this library's titles: Alex, Mia and Sam.” · “1 of 5 people sees this library's titles: Mia.” · “and 4 more” · “change in people” · “Scans” · “when files change” · “on a schedule” · “only by hand” · “Every” · “minutes” · “hours” · “days” · “The library is scanned when its files change, and in full every night.” · “The library is scanned in full at this interval.” · “The library is scanned only when someone starts a scan.” · “cancel” · “save changes” · “add library” · “Library added” · “Library saved” · “Couldn't add the library.” · “Couldn't save the library.” |
| A library's page, the folders | “folders” · the columns “folder” · “titles” · “default folder” · “unavailable” · “add folder” · “remove” · the chooser “add folder” · “choose folder” · “212 more folders are not listed.” · “Move the titles already taken in from this folder to this library” · “add this folder” · “choose this folder” · “cancel” · “Folder added” · “Couldn't add the folder.” · “remove folder” · “The catalog stops looking in this folder. The titles it took in from it stay in the library, and no file is deleted.” · “Folder removed” · “Couldn't remove the folder.” · “last scans” · “every scan of this library” |
| A library's page, delete | “delete” · “delete library” · “The library goes. Its folders are free again, and no file is deleted.” · “Move its titles to” · “Its 412 titles move to the library chosen. Its folders are free again, and no file is deleted.” · “Its 1 title moves to the library chosen. Its folders are free again, and no file is deleted.” · “cancel” · “Library deleted” · “Couldn't delete the library.” |
| libraries, the mistakes | the server's sentences for a name and an interval ([the library](./library.md), section Words): “Give the library a name of 1 to 60 characters.” · “A library with this name already exists. Choose another name.” · “Use an interval from 1 minute to 7 days.” |
| libraries, nothing yet | “no libraries yet” · “A library is a set of folders that hold movies or shows. Add one to take its files in.” · “add library” |
| storages | “storages” · the columns “name” · “state” · “new titles” · “size” · “free” · “promised” · “leaves free” · “when full” · “originals” · “titles” · the states “connected” · “nearly full” · “full” · “away” · “yes” · “no” · “wait” · “none” · with L.C26 “kept” · “as set” · “edit” · “remove” · “remove storage” · “add storage” · “volume” · “a whole number from 1 to 50” · “cancel” · “save changes” · the toasts “Storage added” · “Storage saved” · “Storage removed” · “no changes” · in a dialog “couldn't add the storage” · “couldn't save the storage” · “couldn't remove the storage” · over the table “couldn't refresh the storages” · on a title “storage” · “waits for” · “room” · “{storage}: not mounted” |
| moves between storages | “finished titles” · “stay” · “to go” · “not moved” · in the dialog “titles” · “size” · “free” · “fits” · “yes” · “no” · “moves” · the filters “storage” · “state” · “all” · the columns “title” · “from” · “to” · “state” · “waits for” · “size” · “done” · the states “copying” · “checking” · “waiting” · “moved” · “stays” · “work” · “original” · “room” · “storage” · “{storage}: not mounted” · “hours” · “turn” · “another try” · “damaged” · “file gone” · “not a file” · “failed” · “ended” · “end move” · on a title “move” · “move title” · “moves to” · “episodes” · “cancel” · the toasts “Move added” · “Move ended” · “not in catalog” · the dialog's title “move title” · where something fails “couldn't load the storages” · “couldn't load the size” · “couldn't load the finished titles” · “couldn't load the moves” · “couldn't refresh the moves” · “couldn't end the move” · “couldn't move the title” |
| scans, the view | “scans” · the filters “library” · “started by” · “all” · “an admin” · “the schedule” · “a file change” · “state” · “running” · “done” · “failed” · “changes” · “with changes” · the columns “when” · “library” · “started by” · “state” · “added” · “changed” · “gone” · “passed over” · “took” · what started a scan, in the server's words · “42 s” · “3 min” · “scan now” · “every library” · “scan started” · “3 scans started” · “couldn’t start the scan” |
| scans, a library by itself | “scans” · “next scan” · “watching” · “on” · “unavailable” · “when files change” · “every 30 minutes” · “every hour” · “every 6 hours” · “every day” · “every 2 days” · “only by hand” · under what started a scan, “the changed files” |
| scans, the toolbar on a narrow screen | “sort” · “when” · “added” · “changed” · “gone” · “passed over” · “took” |
| scans, against a katalog-manager without them | “when” · “state” · “files” · “inserted” · “updated” · “newest 200” |
| scans, nothing yet | “no scans yet” · “scan now” |
| A scan's page | “scan of Movies” · “12 Nov 2026, 14:00 · started by the schedule · a full scan · took 42 s” · “started by Alex Urban” · “started by a file change” · “a full scan” · “the changed files” · “Scanning…” · “This scan found 12,400 more files than it lists.” · the tabs “everything” · “added” · “changed” · “gone” · “passed over” · “search files” · the columns “file” · “what happened” · “title” · “match” · the sentence under what happened, in the server's words · “open title” · “match by hand” · “describe by hand” |
| A scan's page, nothing to list | “nothing changed” · “This scan found every file as the last scan left it.” · on a tab: “nothing added” · “nothing changed” · “nothing gone” · “nothing passed over” |
| leftovers | “leftovers” · the columns “title” · “removed on” · “kind” · “folder” · “size” · “state” · “handoff” · “package” · the states “removable” · “link” · “unreadable” · “unknown” · “in use” · “original” · “can be taken in again” · “kept by the removal” · “being written” · “details” · “not read” · “no leftovers” |
| leftovers, removing | “remove” · “remove leftovers” · “title” · “removed on” · “what goes” · “what stays” · “nothing to remove” · “folders changed” · “cancel” · “removed” · “partly removed” · “not removed” · “folders removed” · “size” · “kept” · “state” · “loading” · “couldn’t remove the leftovers” · “couldn’t load the leftovers” · “Loading the leftovers” |
| settings, the page | “settings” · the groups “keys” · “scanning” · “age ratings” · “languages and sound” · “originals” · “processing again” · “rules check” · “chapters” · “picture areas” · “file check” · “other settings” · “Default: 24 hours.” · “Default: off.” · “reset” · “unsaved changes” · “cancel” · “save changes” · “Settings saved” · “No changes to save” · “Couldn't save the settings.” |
| settings, the keys | “set” · “not set” · “clear” · “A key is never shown again once it is set.” · “Not set. The key this installation was given is used, where it has one.” · “TMDB key set” · “TMDB key cleared” · “TMDB doesn't take this key. It was not stored.” |
| settings, the controls | “any time” · “between” · “and” · “off” · “at” · “lifted to” · “LUFS” · “seconds” · “minutes” · “hours” · “days” · the names, the values and the sentences of the table in the section Settings |
| settings, the mistakes | “Use a whole number of 1 or more.” · “Use a whole number of 0 or more.” · “Use a whole number from 1 to 64.” · “Use a number from −35 to −10.” · “Use a time such as 22:00.” · “Use two-letter country codes from the list, separated by commas.” · “Use language codes of two or three letters, separated by commas.” · “Use language tags such as en, de or zh-Hans, separated by commas.” · “2 settings need a fix: Originals deleted a minute and Rating countries.” · “The stored value “abc” can't be read, so the default is in force.” |
| settings, deleting originals | “delete originals after packaging” · “From now on the catalog deletes a title's original once its package is verified and lacks nothing the rules keep. A deleted original can't be brought back once its time in the trash is over.” · “cancel” · “delete originals” · “No original is deleted while the library's layout is legacy.” |
| settings, the rows the catalog doesn't know | “The catalog doesn't know these settings. They have no effect.” · the columns “key” · “value” · “remove” · “Setting removed” |
| Couldn't load, in every view | the titles “couldn't load the failed steps” · “couldn't load the rules' report” · “couldn't load the movies” · “couldn't load the series” · “couldn't load the titles” · “couldn't load the title” · “couldn't load the collections” · “couldn't load the collection” · “couldn't load the libraries” · “couldn't load the library” · “couldn't load the scans” · “couldn't load the scan” · “couldn't load the settings” · “couldn't load the storages” · the reasons “Can't reach the server.” · “The server ran into a problem.” · “The server is busy.” · “The server didn't accept the request. Check for an app update.” · “try again” · “details” · “HTTP 502 Bad Gateway” · “you don't have access to this” · “back” · “Couldn't refresh the list; it shows what was loaded 5 minutes ago.” · “dismiss” |
| Not there any more | “this title isn't in the catalog anymore” · “this collection isn't in the catalog anymore” · “this library isn't in the catalog anymore” · “this scan isn't kept anymore” · “back” |
| No matches, in every list | “no matches” · “Nothing in this list fits the search and filters.” · “clear filters” |
| Loading: the line under a page's loader, and what a screen reader hears | “Loading what needs attention” · “Loading the movies” · “Loading the series” · “Loading the titles” · “Loading the title” · “Loading the collections” · “Loading the collection” · “Loading the libraries” · “Loading the library” · “Loading the scans” · “Loading the scan” · “Loading the settings” · “Loading the storages” |
| The Tab key's first stop | “skip to content” |
