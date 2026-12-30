# The library

This page specifies how the catalog keeps what a household owns: several
libraries, each with its folders and the people who see it; scans that start by
themselves; the details and pictures kept in files beside a title;
collections; and a title given back as one ordinary file. It is the server's
side of all five: the data, the rules, and every operation the catalog console
and the apps call. The screens an admin does this with are in
[the catalog console](./console.md), which points here for what a library, a
folder, a scan, a collection and an export are.

The section As built describes what the platform does today. The sections
after it are the target, and the section Changes lists every difference
between the two as a numbered change. Only a change the owner has approved is
built, one change at a time; anything no change names stays as it is built.

## Purpose

To watch a film, the platform has to know the film. This chapter is about how
it comes to know what a household owns, and how the household gets it back.
“The library” is everything the catalog holds. “A library” is one named part
of it: a set of folders that hold movies or shows, with the people who may see
it.

It is for three kinds of reader:

- **Whoever runs the household's zaentrum.** They say which folders the
  library is made of and who sees which part. New files appear without a scan
  started by hand, the details and pictures they already keep beside their
  files are used, and a title can be had back as a file once its original is
  gone.
- **The people who watch.** They see the libraries they may see, and
  collections: the films of a series of films, or a theme an admin put
  together.
- **Whoever builds it.** Every rule and every interface is named here, so
  that the console, the apps and the command line can be built against them.

It serves the goal [Keep the library](../goals/README.md#keep-the-library),
and two of its qualities: a new file is ready to watch without work
(`ready-without-work`), and a title is recognised for what it is
(`known-rightly`). Of [what people expect of it](../capabilities/expectations.md#keep-the-library)
it meets six: the folders that already hold the library are used; several
libraries, each with its folders and its audience; new files appear by
themselves; details and artwork kept beside the files are used; collections
everyone sees; and a title comes back as an ordinary file once its original is
gone. The capabilities are `keep-several-libraries`, `add-library-folder`,
`scan-by-itself`, `scan-library`, `read-local-metadata`, `curate-collections`,
`see-collections` and `export-title`.

The decisions behind it are in
[ADR-0021](../../docs/adr/0021-libraries-folders-and-scans.md). Who the people
of a household are, and what each may do, is decided by
[ADR-0018](../../docs/adr/0018-people-rights-and-safety.md) and set out in
[people](../portal/people.md); this chapter says only what the catalog has to
carry for the right that names a person's libraries. That titles may lie on
more than one storage is decided by
[ADR-0028](../../docs/adr/0028-several-storages-for-titles.md) (section
Storages).

## As built

This section says what the platform does as of 15 November 2026, as the code
of `katalog-manager`, `katalog-manager-ui`, `katalog-api`, `chino-api`,
`chino-stream`, `packager`, `zaentrum-portal`, `zae` and the operator's chart
has it at their main branches.

### One folder, one library

- **The catalog scans one folder.** katalog-manager walks the scan root its
  environment names (`SCANNER_NFS_ROOT`, else `NFS_ROOT`; `/var/lib/katalog/media`
  when neither is set). The operator's chart sets `NFS_ROOT` to
  `/var/lib/katalog/media` and mounts one claim, `media`, at `/var/lib/katalog`
  in katalog-manager, in the pipeline's workers, and read-only in chino-stream
  and the live worker.
- **The resource names one volume.** `spec.storage` sizes that claim
  (`mediaSize`, `mediaAccessMode`, `className`) or leaves it to a volume the
  admin brings (`provisionMedia: false`). It has no field for a second volume
  and none for a folder.
- **Every other path is held to that root.** A file an addon hands over
  (`POST /api/ingest`) has to lie under the media root or the package store; a
  title's new file (`replaceSource`) under the media root; a removal deletes a
  title's files only under the media root. With the layout `v2` these are held
  to the arrivals folder instead. chino-stream opens an original only under
  its one `MEDIA_ROOT`.
- **There is one library.** No table and no field says that a title belongs to
  a part of the catalog. katalog-api serves every signed-in person every
  title; the one thing it leaves out for a person is a title above their
  rating cap.

### Where a file ends up

What becomes of a file after a scan depends on the catalog's setting
`library.layout`:

| `library.layout` | The scan root | A title's file |
|---|---|---|
| `legacy`, the default | the media root | stays where it is. The catalog knows a title by its file's path, puts nothing into the scan root, and writes the package into the package store beside it. The job that deletes originals does nothing in this layout, whatever `library.originals` says |
| `v2` | the arrivals folder (`ARRIVALS_ROOT`, by default `.work/incoming` on the same volume) | leaves the arrivals: with its first package the packager renames the original into its version's folder in the library's record, which fails when the two are not on one file system. `library.originals` then decides: `keep`, the default, keeps it there; `delete-after-package` deletes it once its package is verified |

### A scan

- **A scan starts only when someone asks.** GraphQL `triggerScan` starts one,
  for an admin or the platform's service account. Three things call it: the
  console's button **trigger scan**, the portal's first-run checklist
  (`POST /api/portal/setup/library/scan`) and `zae setup scan`. Nothing in
  katalog-manager starts a scan by itself, and nothing watches the folder.
- **It runs in the process that started it**, as a scan job that is `running`,
  then `done` or `failed`. A job a restart cut short is failed when the service
  starts again, and one whose scanner has said nothing for 15 minutes is
  failed by the sweep. katalog-manager starts a second scan beside a running
  one when asked.
- **A scan job keeps** its source (`nfs`), its status, when it started and
  ended, its error, and three counts: the files seen (`filesSeen`), the titles
  made (`itemsInserted`) and the known files met again (`itemsUpdated`). Its
  report names at most 1000 files of two kinds: `unsupported`, a disc image,
  and `not-linked`, an episode that a file of several episodes covers by its
  name and that the scan left alone. The log names every one. A job does not
  say who or what started it, and keeps no list of the files it added.
- **A known file.** The scan refreshes the size it recorded for the file. With
  the layout `legacy` it also marks the title of every known file as changed
  (`modifiedat`), at every scan; with `v2` it leaves that mark alone.
- **A file that is gone** is not noticed: no title is marked, and none is
  removed. With `v2`, a file found in another place with the size and the
  quick hash of a known original is followed there.
- **The console** lists the last 25 scans with the three counts. It shows
  neither a scan's error nor its report.

### What a scan takes in

- **Video files** with the extensions `.mkv`, `.mp4`, `.avi`, `.mov`, `.m4v`
  and `.webm`. A subtitle file beside a video and named like it (`.srt`,
  `.vtt`, `.ass`, `.ssa`, with a language before the extension or without) is
  taken in as that title's subtitle. An audio file becomes an item of the type
  `track`, which nothing plays.
- **A movie or an episode.** A file under a folder named `series`, `tv`,
  `shows` or `tvshows`, or whose name numbers an episode (`S01E02`), is an
  episode; any other video is a movie. A show is named by the folder after
  such a folder, else by the file's name before the episode's number, and the
  catalog keeps one series for a name.
- **The name.** The title is the file's name with dots and underscores as
  spaces and the year taken out; the year is the one in brackets, else the
  first from 1900 to 2099.
- **Nothing else beside a title is read**: no file of details and no picture.
  With the setting `extras.scan` on, files named or filed as a title's
  trailers and other extras are taken in as its extras.

### Details, and who may change them

- **Enrichment fills a title** from the reference database the admin gave a
  key for (TMDB): its title, plot, tagline, year, runtime, rating, genres,
  credits, trailers, age rating, a poster and a backdrop. It searches by the
  title's cleaned name and its year, unless the title already has that
  database's id. Two more sources fill gaps where their keys are set, and a
  frame of the video fills a missing poster or backdrop.
- **Where it is kept.** The texts and the rating (a score from 0 to 10) are
  columns of the item. The catalog keeps no original title. Genres are a list
  of names every title shares, with a row for each title and genre; tags are
  rows of a title, set by hand alone; the age rating has columns of its own;
  the ids are rows of a source and an id (`tmdb`, `imdb`, `tvdb`, an episode's
  `tmdb-episode`). A title has one picture of each kind, `poster` and
  `backdrop`.
- **One lock keeps a hand's edit.** The console sets `metadataLocked` when an
  admin saves an edit. Enrichment then leaves the title, the year, the plot,
  the tagline, the rating, the runtime and the credits. It still adds genres
  and still replaces the poster and the backdrop. A second column,
  `lockedfields`, names single fields to keep, and is honoured for the
  credits alone.

### No collection

The catalog has no table for a collection. Enrichment reads a film's details
from the reference database and takes nothing from them about the series of
films it belongs to; the library's record writes a movie's `collection` as
empty. katalog-api and chino-api have no route for one. The lists a person
keeps in chino are that person's own.

### A title as a file

- **A package is not a file.** The packager writes each rendition as an init
  section and segments: the picture (`hls/v0`, more rungs where a ladder is
  on), a stereo AAC rendition for every audio track of the original
  (`hls/a0`, `a1` …), and a 5.1 companion where the instance turns them on.
  Subtitles lie beside them as files (`subs/`): text as WebVTT, pictures as
  PGS or VobSub files, a styled subtitle's script with the original's fonts.
  A package carries none of the original's own title, tags or chapters; the
  chapters are in the catalog.
- **The original can be read whole only while it exists.** katalog-manager
  serves a title's original by byte range at `/api/play/{itemId}`, a route no
  app calls and the platform does not publish. Once the original is retired,
  nothing gives the title as one file (L.C17).
- **katalog-manager's image** holds its one program, on a base without a media
  tool.

## Libraries

A library has an id, a name, a kind, folders, an audience, and a setting that
says when it is scanned.

| Field | Values | Default |
|---|---|---|
| `id` | 1 to 32 lowercase letters, digits and hyphens, starting with a letter: `kids-movies`. It is given when the library is made and never changes, also when the library is renamed. The catalog never gives a deleted library's id to another | made from the name: “Kids movies” gives `kids-movies`; a number is added when that is taken, `kids-movies-2` |
| `name` | 1 to 60 characters. No two libraries have the same name, whatever the case of its letters | none |
| `kind` | `movies` or `shows`. It is chosen when the library is made and never changes | none |
| folders | none, or up to 20 (section Folders) | none |
| the audience | everyone, or the people an admin names. It is not a field of the catalog: it follows from each person's right `libraries` (below, Who sees a library) | everyone |
| `scanMode` | `watch`, `schedule` or `manual` (section Scans) | `watch` |
| `scanInterval` | a whole number of minutes from 1 to 10,080, which is 7 days; used with `schedule` | 60 |

The catalog keeps at most 50 libraries. Kinds other than movies and shows are
not specified here.

These are the rules:

1. **A title belongs to one library.** A movie belongs to a movies library. A
   series, its seasons and its episodes belong to one shows library: an
   episode is always in its series' library. An item of another type (a
   `track`, an `album`) belongs to none and stays as it is.
2. **A title gets its library when it is made**: the library whose folder
   holds its file. A title an addon hands over or an admin makes by hand, whose
   file lies in no library's folder, goes into the first library of its kind
   (below), which the catalog makes if there is none.
3. **A scan never moves a title to another library.** Only an admin does, with
   `moveTitles`: a movie into a movies library, a series with its seasons and
   episodes into a shows library. An episode cannot be moved alone.
4. **A series is found by its name within its library.** Two shows libraries
   may each hold a show of the same name; they are two series. A new episode
   in the default folder also finds a series an admin moved (below).
5. **A library is deleted only when it is empty**, or with the library its
   titles move to. Deleting it frees its folders and deletes no file.

### The default folder and the first libraries

Every install has a default folder: the folder the catalog scans today. It is
the scan root the environment names; with the layout `v2` it is the arrivals
folder. It keeps today's installs and today's first run as they are, by three
rules that hold for it alone:

1. **In the default folder a file's name and path say what it is**, as today:
   an episode when a folder on its path is named `series`, `tv`, `shows` or
   `tvshows` or its name numbers an episode, a movie otherwise.
2. **Two libraries may have the default folder at once**, one of each kind.
   They are the first libraries: the first movies library takes the default
   folder's movies, the first shows library its episodes.
3. **The catalog makes a first library by itself.** When a scan meets a file
   of a kind in the default folder, or a title of a kind is handed over or
   made by hand without a library's folder around its file, and no library of
   that kind has the default folder, the catalog makes one and scans it:
   “Movies”, with the id `movies`, or “Shows”, with the id `shows`, and with
   the scan mode and interval of the other first library, if there is one. If
   the name or the id is taken, it adds the next free number: “Movies 2”,
   `movies-2`.

The first library of a kind is whichever library of that kind has the default
folder. An admin may give the default folder to a library of a kind that has
none; that library is then the first of its kind. When a first library is
deleted with the library its titles move to, that library gets the default
folder and keeps its own scan mode and interval.

A series of the default folder stays one series when an admin moves it. A new
episode in the default folder goes to the series of its name in the first shows
library. If there is none, it goes to the series of its name in another shows
library that already has an episode from the default folder. Of several, one the
catalog made under that name comes before one that was given the name later, and
then the oldest comes first. A series in another library whose year is known and
more than one year from the year the show's folder names is another show, and is
not taken; one year apart counts as the same year. If that is so of the series
in the first shows library, a moved one that fits comes before it. With `v2`,
an episode whose original has left its folder counts by the folder the catalog
kept with the original, also when that folder has been taken out since: it never
becomes one from the default folder by itself. One whose file is in no library's
folder any more, and whose folder the catalog does not know, counts as one from
the default folder, unless its library has a folder an admin added.
Only if no such series is found does the catalog make one, in the first shows
library.

This is how today's one folder becomes the first libraries. At its first start
with this change, on a catalog that has no library, katalog-manager does this
in one transaction:

1. If the catalog holds an item of the type `movie`, it makes “Movies”, of the
   kind `movies`, with the default folder, and puts every movie into it.
2. If the catalog holds an item of the type `series`, `season` or `episode`,
   it makes “Shows”, of the kind `shows`, with the default folder, and puts
   every series, season and episode into it.
3. A library made this way has the scan mode `manual`: until now this install
   was scanned only when asked, and an addon may hand its files over itself.
4. Nothing else of a title changes: not its id, its file, its package, nor
   anyone's progress, lists or ratings of it.

A catalog that holds no movie and no episode gets no library at that start. On a
new install the default folder is then looked after by the catalog itself: it is
watched, and scanned at the first start, every night and whenever `triggerScan`
is called. Such a scan belongs to no library and takes nothing in; for each kind
it finds a file of, it makes the first library of that kind, with the scan mode
`watch`, and starts that library's scan. So the first run stays what the
documentation says: copy files into the default folder, and they appear.

An install is new when its catalog holds no title of any kind and no version
before the libraries scanned it. Any other was there before: one that holds
songs alone, or that was scanned and holds nothing, is scanned only when asked,
as an update starts no scan. A new install the catalog has already scanned by
itself stays one.

Once the last library is deleted, the catalog looks after the default folder the
same way, and starts nothing at once: the files that lie there wait for the next
nightly scan. When every deleted library had the scan mode `manual`, the default
folder is scanned only when asked too, and the first library such a scan makes
has `manual`.

### Who sees a library

Who sees a library is decided by a right of the person, not by a field of the
library. ADR-0018 gives each person the right `libraries`, and
[people](../portal/people.md) sets it out (section Rights, and change P.C5):

- **A person without the right sees every library**, and each one added
  later.
- **A person with the right sees the libraries it names**, by their ids, and
  no other.
- **The rating cap applies in every library**, as today.

So a library's audience is everyone while no person's right leaves it out, and
otherwise the people who have no such right and those whose right names it.
To a person who may not see a library, its titles are titles there are not, as
a title above their rating cap is today.

The right is kept on the person's account and travels in their token; the
people chapter says how katalog-api, katalog-manager and chino-api hold a
person to it. For that the catalog carries three things, and nothing about the
people themselves:

1. **An id for each library that a token can name**: short, readable, and
   never changed or given again, because with an outside identity provider an
   admin types it there.
2. **Each title's library**, in the catalog's own tables, so that one
   condition in each query of the read side leaves a library out.
3. **The list of libraries**, with their ids, names and kinds, for whoever
   sets a person's right (`libraries`, section What the server offers). It
   also lets portal-api refuse an id the catalog does not name.

The catalog keeps no list of the people of a library. A screen that shows or
sets them reads and writes the people's rights. A title moved to another
library is seen by that library's people from the next request.

## Folders

A library's folders are where the catalog looks for its files.

### Volumes

- **The resource says which volumes the catalog sees.** The first is the media
  claim, as today, mounted at `/var/lib/katalog`; its name is `media`.
  `spec.storage.libraryVolumes` lists further ones, up to 8, each with a `name` and
  the `claimName` of a claim that exists in the platform's namespace. The chart
  makes no claim for them.
- **A volume's name** is 1 to 30 lowercase letters, digits and hyphens, starts
  with a letter, and is not `media`.
- **Each further volume is mounted at `/var/lib/katalog-volumes/<name>`**, in
  every workload that mounts the media claim, and read-only where the media
  claim is read-only. katalog-manager is told the volumes and their paths in
  `LIBRARY_VOLUMES`. chino-stream and the live worker are told every mount as
  a root they may read an original under.
- **A claim that is not there is left out.** The operator mounts the others,
  and the condition `LibraryVolumes` on the resource names the missing claim.
  A library's folder on a volume that is not mounted is unavailable (section
  States).

### The rules of a folder

A folder is a volume's name and a path inside that volume. It is written
`media:/media` or `archive:/films`.

1. **It is a folder that exists inside a mounted volume.** A path that leads
   out of its volume, through a link or `..`, is refused. A link that stays
   inside is followed, and the folder it leads to is the one kept. A folder that
   cannot be read counts as not there, and so does a hidden one: its name, or
   one above it, begins with a dot. The arrivals folder and what holds it are
   not hidden.
2. **It is not one of the platform's own places**, and holds none: the
   package store, the folder of the extras the API took in, the library's
   record and its work folder. By default these are `packages`, `extras`,
   `library` (with `v2`: `movies`, `series` and `people`) and `.work`, at the
   top of the first volume, so the top of the first volume cannot be a folder.
   The arrivals folder is the one exception: it lies inside the work folder,
   and with `v2` it is the default folder.
3. **A folder an admin adds belongs to one library.** The default folder alone
   may belong to two, one of each kind.
4. **Two added folders never contain one another.** A folder that is, holds or
   lies inside another added folder is refused, and so is one that holds the
   default folder. In rules 2 to 5 a folder is the one on the disk, however its
   path is written: through a link, or in other capitals where the volume makes
   no difference between them.
5. **An added folder may lie inside the default folder.** The files under it
   are then that folder's, not the default folder's: a scan of a first library
   passes over them.
6. **With the layout `v2`, a folder lies inside the arrivals folder**, on the
   library's own volume: there a file leaves its folder for the record, and
   the packager moves it by a rename, which does not cross volumes. Once L.C20
   is built, that is the arrivals folder of any storage (section Storages).
7. **Adding a folder changes no title.** A title already made from a file
   under it keeps its library, unless the admin asks for those titles to move
   with it (`addLibraryFolder` with `moveTitles`). Then the movies with their
   file under it move into a movies library, and the series with an episode's
   file under it, whole, into a shows library; a title of the other kind stays.
   A title whose original has left the folder for the library's record is not
   among them.
8. **Taking a folder out changes no title either.** The titles the catalog took
   in from it stay in their library. The catalog stops looking there, unless the
   folder lies inside the default folder (rule 5): then its files are the default
   folder's again, and a new one becomes a title of a first library. The folder
   says beforehand that this is so (`insideDefault`). The default folder is not
   taken out of a first library; the library is deleted instead, once it is
   empty.

### What a file is

| Where the file lies | A video file is |
|---|---|
| in the default folder | as today: an episode by a folder named `series`, `tv`, `shows` or `tvshows` on its path or by an episode's number in its name, else a movie |
| in another folder of a movies library | a movie, whatever its name |
| in another folder of a shows library | an episode. Its show is named by the folder after a folder named `series`, `tv`, `shows` or `tvshows` on its path, as today; else by the first folder under the library's folder; else, for a file directly in the library's folder, by its name before the episode's number. Its season and number are the `S01E02` in its name; a file whose name numbers no episode is passed over, with the reason `no-episode-number` |

Everything else a scan does with a file stays as it is built: the title and
the year read from the name, a file of several episodes, the subtitle files
beside a video, the extras, disc images, and audio files.

### Where files stay

| `library.layout` | A file in a library's folder |
|---|---|
| `legacy` | stays where it is, as today. The catalog writes nothing into a library's folder |
| `v2` | arrives there and leaves, as today: with its first package it is moved into the library's record, and `library.originals` says whether it is kept there or deleted once its package is verified. Files beside it other than subtitle files stay behind |

Wherever the catalog today takes a path only under the media root, it takes
one in any library's folder: a file handed over with `POST /api/ingest`, a
title's new file with `replaceSource`, an extra's file with `addExtra`, and
the files a removal deletes. With `v2` these stay held to the arrivals folder,
as today.

A movie or an episode handed over from a folder an admin added becomes a title
of that library. There are two exceptions: an episode handed over with its
series' id in the catalog (`parentId`) goes to that series' library, and an
audio file is a `track`, which belongs to no library, wherever it lies. One
handed over as a title of the other kind is refused. A path that leads through a
link is of the folder that holds the file. A link to a file, met by a scan, counts
for the library whose folder the link lies in, and the file it points to stays
when that title is removed. A removal leaves a file that lies in
no library's folder where it is, and says so; it is refused, and nothing is
removed, while the file may lie in a library's folder on a volume that is not
mounted.

A change of `library.layout` to `v2` is refused while a library has a folder
outside the default folder (`LAYOUT_FOLDERS`). At the change, the libraries
that had the old default folder have the arrivals folder, and a folder inside
the old default folder becomes the folder of the same path inside the arrivals
folder, where the library's migration puts its files. A change back to `legacy`
does the same the other way round.

## Storages

What of this section is built
([ADR-0028](../../docs/adr/0028-several-storages-for-titles.md)):

- **Built, since v0.8.0:** what a storage is (L.C20), where a new title is kept
  (L.C21), the room (L.C22), a storage that is away (L.C23), playback with a
  storage away (L.C24), the commands (L.C28), the rule for a file's name
  (L.C37), the catalog's answers by name (L.C38), the workers and playback with
  mounts of their own (L.C39, L.C40), the hand-over by name (L.C41), the
  chart's mount tables with their test (L.C42) and the console's view (K.C37).
- **Built, in no release yet:** moving a title (L.C27), finished titles that
  move by themselves (L.C31), a storage that is emptied (L.C32) and the same in
  the console (K.C38), and the titles' files checked again (L.C33), the last
  step of
  [ADR-0029](../../docs/adr/0029-finished-titles-move-by-themselves.md).
- **Approved and not built:** the
  end of full paths between services (L.C43) and a change of the catalog's own
  mount places (L.C44). L.C37 to L.C42 come before a second storage is added to
  an installation.
- **Proposed and not built:** what is checked (L.C25), the field `originals`
  (L.C26), the format's tools and the documentation (L.C29), giving up a storage
  that is lost (L.C30), and titles found by their storage (L.C45).

Until a second storage is made, every title of the layout `v2` lies on the first
volume. The section holds for `v2` alone: with `legacy` a file stays where it is
found, on any volume a library has a folder on.

A storage is a mounted volume that keeps titles. A storage is not a library: a
library says who sees a title, a storage where its files lie, and a library's
titles may lie on several.

### What a storage is

At the top of a storage lie `movies/`, `series/`, and `.work/` with the
arrivals, the transcoder's hand-off, the packager's folders under construction,
the replacements that wait, the extras taken in and the trash, all on one file
system. The first storage is the volume `media`; it also has `people/`.

| Field | Values | Default |
|---|---|---|
| `name` | the volume's name (section Volumes); it never changes while a title lies there | none |
| `newTitles` | whether it takes the new titles: exactly one storage does | `media` does |
| `leaveFree` | how much of it stays free, in per cent of its size, 1 to 50 | 5; 1 for `media`, which may be nearly full already |
| `whenFull` | of the storage for new titles: `wait`, or the name of another storage | `wait` |
| `originals`, once L.C26 is built | `as-set`, what `library.originals` says, or `keep` | `keep` for every storage but the first |
| `finishedTo` | where its finished titles go: `stay`, or the name of another storage, whose own is `stay` | `stay` |

1. **An installation with one storage has none of this**: no field, no mark, no
   amount to leave free. It behaves as before.
2. **An admin makes a mounted volume a storage**, and may do so without a
   restart. The catalog first tries it: it makes the folders, writes a file in
   `.work/`, renames it into `movies/`, reads it back and removes it, and finds
   that `A` and `a` are two names. Then it writes the mark.
3. **The mark** is the file `.storage.json` at the storage's top: as `platform`
   the platform's id, as `storage` the storage's id and as `name` the volume's
   name, written once. `media` gets its
   mark when a second storage is made, after the catalog has met its titles'
   folders there.
4. **A volume is refused** while it is not mounted, while a library has a folder
   on it, while the catalog knows a file on it, and where it bears the mark of
   another platform. A volume that bears a mark of this platform under its own
   name is taken up as the storage it was.
5. **A storage is taken out only when no title lies on it,** no move leads there
   and none left a folder there. Its mark goes with it. The first storage stays.
6. **With `v2`, a folder of a library lies inside the arrivals folder of a
   storage** (Folders, rule 6), and every storage's arrivals folder is part of
   the default folder: a scan goes through all of them.
7. **With several storages the layout stays `v2`.** A change back to `legacy` is
   not begun, and no migration of the library runs.

### How a file is named

Approved, with L.C37 to L.C44
([ADR-0032](../../docs/adr/0032-a-file-is-named-by-its-storage-and-a-path.md)).
A service that doesn't ask for names is given a file's full path in
katalog-manager's container, which is right elsewhere only where the volume is
mounted at the same place.

A file is named by its volume and the path from the volume's top:

| Name | Is |
|---|---|
| `media:/movies/3f/3f0c…/versions/91ab…/original.mkv` | a title's original |
| `media:/movies/3f/3f0c…/versions/91ab…` | its package: a folder, which has no file name |
| `fast:/.work/incoming/Sintel (2010).mkv` | a file that arrived and is not taken in yet |

It holds for every mounted volume, a storage or not, with both layouts and with
one storage. The first is `media`. On the disk nothing changes: files and folders
are called what [the record](../../docs/library/record.md#what-files-and-folders-are-called)
calls them, and none is renamed or moved.

**The mount table.** Each service that opens files has its own:

`MEDIA_VOLUMES=media=/var/lib/katalog,fast=/var/lib/katalog-volumes/fast`

- Without it a service has today's places: `media` at `/var/lib/katalog`, and
  what `LIBRARY_VOLUMES` names in katalog-manager; in every other service each
  further volume at `/var/lib/katalog-volumes/<name>`.
- A service does not start with a volume named twice, a place that is not a full
  path, or one place inside another.
- The roots a service may read stay as they are: by default the places of its
  table.
- Where katalog-manager's environment sets a root outside every place of its
  table, its files have no name. It says so at its start, keeps to full paths
  with everybody, and writes no places for katalog-api, until the table is set.

**From a name to a path**, the same in every service:

| Step | Refused as |
|---|---|
| The text up to the first `:` is a volume's name by its rule (section Volumes), or `media`. What follows begins with `/` | `malformed` |
| The path has no `.`, no `..`, no empty part, no zero byte and no `/` at its end. `fast:/` alone is the volume's top. Nothing is cleaned up: what is not exact is refused | `malformed` |
| Names are compared byte by byte: capitals and accents are not made equal. `Fast:/a` is malformed; `fast:/A` and `fast:/a` are two files | |
| The volume is in this service's table | `not-mounted`, with the volume's name |
| The storage's own mark can be read at this service's own place (section A storage that is away), where the volume is a storage and there are several | `storage-away` |
| Links are followed as today, and what they lead to lies in a root this service may read. A link that holds a full path is followed in this container, so it may lead out here and not elsewhere | `outside` |
| The file is there | “not there”, the one answer that says something about the file |

**From a path to a name**: the volume is the one with the longest place that
holds the path, compared by whole parts, so that `/var/lib/katalog-volumes/fast`
is never taken for a folder of `/var/lib/katalog`. A path on no volume has no
name.

**The examples** both implementations are held to lie in the schemas repository
as `files/v1/names.json`: each with a mount table, a name or a path, and what
comes of it. A service's own tests read that file.

**Who asks for names gets them.** A request with the header
`Zaentrum-File-Names: 1` is answered with names in the fields that hold full
paths otherwise, and with the same header. A path on no volume is then answered
as an error, `NO_VOLUME`, never as a path. The header of an answer alone says
which form it has, as two kinds of answer have full paths for who asks for
names too, and no header: one of katalog-api in which a file has no name, as it
mounts nothing and what plays without names goes on playing; and one to a call
with an `Idempotency-Key`, as a further call with the key is given the first
answer as it was. In a report either form is taken.

A worker's record, `GET /api/analyze/items/{id}`, in part:

```json
{
  "path": "fast:/.work/incoming/Sintel (2010).mkv",
  "library": {
    "root": "fast:/",
    "storage": {"id": "5d2e…", "name": "fast", "platform": "b71c…", "root": "fast:/"},
    "itemDir": "fast:/movies/3f/3f0c…",
    "build": {
      "stagingDir": "fast:/.work/staging/91ab…",
      "versionDir": "fast:/movies/3f/3f0c…/versions/91ab…"
    }
  }
}
```

The worker looks for the mark at its own place for `fast`, writes there, and
reports in the form it was given:

```json
{"versionDir": "fast:/movies/3f/3f0c…/versions/91ab…",
 "original": {"path": "fast:/movies/3f/3f0c…/versions/91ab…/original.mkv", "name": "original.mkv"}}
```

| Between | How names are agreed on |
|---|---|
| a worker, or chino-stream, and the catalog | the header. A service that asks an older catalog gets a text that begins with `/`, and uses it as today |
| chino-stream and the live worker | the live worker says `"fileNames": 1` in `GET /v1/status`, which chino-stream reads already. It is sent names from then on, and full paths while it says nothing |
| an addon, and the catalog | `takePlace` answers `folderName` beside `folder`. `POST /api/ingest`, `POST /api/extras`, `replaceSource` and `addExtra` take a name or a full path. A full path is one in katalog-manager's container, as today, and that has no end |
| a person, and the catalog | the same. What a command or the console showed can be typed again |

**A volume a service does not have.** The worker reports the step as `pending`
with the details `waits_for=not-mounted:<name>`; no attempt is counted, and it is
sent again as one that waits for room is. chino-stream answers 503 with the
reason `storage-away`, as an app has nothing else to say, and its log names the
volume. A hand-over is refused with `VOLUME_UNKNOWN`. Nothing is marked as gone.

**What the catalog keeps** stays the full path in katalog-manager's container.
The table `com_nalet_katalog_volumes` says where that is for each volume;
katalog-manager writes it at its start, from its own mount table. katalog-api,
which mounts nothing, reads the place and the path in one statement and answers
the name. A volume that is no longer mounted keeps its line, as titles may lie
there. Where a line contradicts the places katalog-manager has now and records
lie under the line's place, katalog-manager does not start and names both, until
L.C44 is built: its records would lead nowhere. Where no record lies there, the
line is put right, and the log says so.

**With L.C44** katalog-manager's own places can change. `zae catalog volumes
relocate <name> <place>` says how many records name the old place, asks first,
and notes the new one. The next start that finds the volume there rewrites the
beginning of each path and the line, in one transaction:

- all 17 columns that hold a full path, in the 12 tables. A test reads the
  catalog's schema and fails where a column that holds paths is not on the list;
- a file's `filemodifiedat` and `missingsince` stay as they were. Today a trigger
  empties both whenever a file's path is set. The same holds for moving a title;
- titles play meanwhile: a read sees all of the old paths or all of the new. What
  writes waits;
- the way back is the same step with the two places exchanged.

**What stays as it is:** the messages of the event bus, which name no file; a
title's record on disk; the fields of the resource; the places the chart mounts
at; the paths of the scans' lists, which are relative to their folder; what a
viewer sees. How the console shows a file's storage and path is
zaentrum/zaentrum#945.

### Where a title is kept

The storage is chosen when a title's file arrives, by the folder it is put
into. From there on every step is a rename on that storage.

| What arrives or is made | Its storage |
|---|---|
| a new film | the one for new titles |
| a new series | the one for new titles; its texts, pictures and extras stay there |
| a new episode, whatever its series' storage | the one for new titles |
| an episode another one's file covers | that file's |
| a file for a title the catalog holds, a further version, an extra | the title's own |
| a new package, an encode again | the title's own |
| a person | the first |
| a file someone copied into a storage's arrivals folder | that storage |

- **An addon asks first.** `takePlace` says which folder a file goes to, and
  promises the room (section Room). An addon that does not ask puts its files
  where it does today, on the first storage.
- **An automation can choose for a new title**, once S.C18 is built:
  [The storage of a new title](./pipeline.md#the-storage-of-a-new-title). With
  none, or without its answer, the table above holds.
- **A file for a title on another storage is refused** with `STORAGE_OTHER`,
  which names the folder it has to be in. The catalog copies no title's file
  from one storage to another.
- **A link in an arrivals folder that leads to another storage** is passed over
  by a scan, with the reason `other-storage`.
- **The original of a title that is kept on another storage**, where it is gone
  or can't be asked after, is passed over with the reason `wrong-storage`, which
  names the folder it belongs in. It may be the only one, so it is never called a
  copy.
- **An episode on another storage than its series** lies at the same path there,
  `series/<aa>/<seriesId>/episodes/<episodeId>/`; that series' folder holds
  nothing else. Removing the series removes both, and is refused while one of
  them is away.
- **The catalog keeps the storage with the title**, empty for the first one. The
  title's record on disk does not name it.

### Room

A title is let in when

> free − promised − needed ≥ what the storage leaves free

- **Needed** is worked out from the original's size, which is known before
  anything starts:

  | For | Needed |
  |---|---|
  | a new title, a further version, a better file | 3 × the original: the original, the hand-off and the package under construction |
  | an encode again | 2 × the original |
  | a new package of an encode that is kept | 1 × the original |
  | an extra | 3 × its file |

- **Promised** is what the titles under way still need: from the place given
  until the package is whole. The promise for a place nobody hands a file over
  to ends 6 hours after it was last renewed. Renewing asks for the room again, as
  the storage may be full since: then the promise ends, and the file waits. One
  caller asking for a file of the same size for the same again has one promise,
  not two.
- **Asked twice:** when a place is asked for, and again before the catalog gives
  a worker its folders, as a file may have come by hand and an encode again asks
  for no place.
- **What waits for room** waits where it is: a download with the addon, a file in
  its arrivals folder, a step of the pipeline. It costs no attempt, goes on by
  itself, and says `no-room`.
- **The oldest step goes first**, on each storage by itself: while it has no room,
  no younger one gets any, however little that needs, and a step that asks for the
  first time waits behind those that wait. Else a large title would never get its
  room. A step that waits is pending with the details `waits_for=no-room`, and is
  sent again 10 minutes after its worker asked last, at the earliest.
- **When the storage for new titles is full**, `whenFull` decides: `wait`, or the
  storage named, asked by the same rule. A title that has a storage never goes to
  another for want of room.
- **A write that fails for want of room** counts as full where the storage's own
  figures show it: what was written of it is taken away, and the step waits.
  Where they show room, as with a full temporary folder or a quota they leave
  out, the step fails.
- **Two storages on one disk** share its free space, which the catalog cannot
  always tell. They are not for that.

What stays free here is the catalog's own rule and holds for every storage once
there are two. The free-space floor of
[the pipeline](./pipeline.md#the-free-space-floor-on-the-first-encode) is an
automation, looks at the first volume, and stays as it is.

### What a storage keeps

The original and the package, counted together, as today. Until L.C26 is built,
no original on a further storage is retired. Then `originals` limits retiring: a storage with `keep` keeps its originals whatever
`library.originals` says, so an admin can turn retiring on for the storages it
is wanted on. The deletion gate is the same everywhere. An original is never
put on another storage than its package.

### A storage that is away

One place in katalog-manager reads each storage's mark and its free space every
15 seconds, with 10 seconds for the answer. While an answer is out, it asks that
storage nothing more.

| State | When |
|---|---|
| `connected` | its own mark was read in time |
| `nearly-full` | connected, and less than twice what it leaves free is free |
| `full` | connected, and no more is free than it leaves free |
| `away` | its mark is missing, another's, or not read in time; its volume is not mounted |

These are the rules for every job that deletes or marks something:

1. **It asks for the state before it touches a storage, and again right before
   each deletion.** Away: it leaves the storage alone and goes on with the
   others.
2. **Only “not there”, on a connected storage, means gone.** An error of any
   other kind, a stale handle too, says nothing about a file.
3. **A deletion looks at the files of its own storage alone.** Whether another
   title needs the file too is asked of the titles on that storage: no link leads
   from one storage to another.
4. **What it owes a storage that is away stays owed.** No place in a queue, no
   cursor and no date passes over it.
5. **What was given up on is still open.** An access is waited for 10 seconds. A
   share whose server is off carries it out all the same, once the server is back,
   whatever was done there since. So a storage with a deletion, a move, a link, a
   new folder or a write that was given up on is away until that has come back,
   also when it answers before.
6. **One instance changes files.** An instance knows of the changes it gave up on
   itself, and of no other's. With more than one storage katalog-manager runs as
   one instance, and an update stops the old one before the new one starts. The
   update that takes the last further volume out runs the two side by side: the
   new one has no access to that storage, and an old one that hangs on it would
   never end.

| Job | Today | With a storage away |
|---|---|---|
| a scan, and what a watch reports | marks a title's file as gone, after asking the folders above it | walks the arrivals of the connected storages; marks nothing on the other, lists it as `folder-unavailable` |
| replacing a title's file | refused while its folder can't be reached | refused with `STORAGE_AWAY`. Where the storage goes away in the middle, the title keeps its file, and the answer names the path the new file may lie at too: a scan lists it there as `replacing` and makes no title of it, a hand-over of it is refused, and the replacement asked for again takes it |
| taking in a file that is handed over, attaching or removing a subtitle | fails | refused with `STORAGE_AWAY`; nothing is dropped |
| removing a title, a version, an extra | refused while a folder with its files is missing or empty | refused with `STORAGE_AWAY` where one of its own files lies there; the titles of other storages can be removed |
| retiring an original, by itself or by a list | keeps the original of a title it cannot be sure of | passes over the storage's titles, without an attempt |
| the removal of a replaced version and a replaced original | after its time, where the folder holds something | waits; the time is not counted anew |
| emptying the trash and the folder of old packages | deletes the days that are over; a folder that is missing holds none | each storage has its own; one that is away is not emptied |
| leftovers of removals, and deleting them | looks at the one record and work folder | lists those of the connected storages, and which one it did not look at |
| checking a version | a file that is not there fails it | is not begun, and one under way ends without a result |
| writing the records on disk, and removing a deleted person's folder | in order, up to where one fails | what is for that storage stays owed; the rest goes on |
| the packager's clean-up of its folders and of old packages | at its start, on the first storage | each connected storage's |
| the transcoder's clean-up of a title's hand-off | before and after a run | only after it read the mark |
| the passes that fill in chapters, picture areas and captions | hand out the titles that miss them; a record that is not there counts as absent | hand out none on that storage, and note none as failed |
| the check of titles against the rules | writes down that a record is not there | keeps what it found last |
| an addon's clean-up of broken copies | the arrivals folder | that storage's is left alone |

**Workers.** katalog-manager hands a worker no title on a storage that is away or
has no room for the step: it answers 503 with `error` and `reason`, which is
`storage-away` or `no-room`, and the step waits. With the folders it gives, as
`library.storage`, the storage's `id`, `name`, `platform` and `root`; with one
storage there is none. The worker reads the mark itself before its first write, as
its own mount may be another. A storage that goes away under a run: the worker
waits 2 minutes, counted from the last right answer of the mark, reports the step
as `pending` with the details `waits_for=storage-away`, without an attempt, and
takes the next title. It keeps no more than one blocked run for each storage. A
step reported as failed while its storage is away, or within an hour after it was,
costs no attempt either.

**Slow is not away.** A right answer of the mark counts, however late it comes,
and no run is ended for its pace. What could not be read is never taken for what
is not there: a title gets no lesser package, and no “no subtitles”, because its
storage did not answer.

**The episodes of a season are compared whatever storage they lie on**, to find
its intro. One on a storage that is away is left out. Where fewer than two others
are left for that reason, the step fails and is tried again.

**Playback with one media root** is as it was: the same calls on the storage, and
no limit on any of them. With several, chino-stream asks the root a file lies
under, and no other:

| Case | Answer |
|---|---|
| a read takes longer than 10 seconds | 503 with the reason `storage-away`; the read goes on |
| the same is asked for meanwhile | waits for that read, and makes none of its own |
| the read comes back late | what it brought is kept for a minute, so the player's next try gets it |
| 16 reads of one root are over the 10 seconds | 503 at once, for that root's titles |
| a file is missing, and so is the mark of its further root | 503, never “not found” |
| a file is missing on a storage that is there | “not found” |

- **A late answer never chooses a lesser way**: no older version, no other package,
  no encode in place of a package.
- **A running encode is ended** when three looks in a row at its root got no answer,
  about 30 seconds, and never for being slow.
- **No storage takes all the places.** Every limit of runs at the same time gets one
  place more for each further root, and the titles of one root hold at most as many
  as an installation with one root has.
- **The app** says that the title can't be played now.
- **The live worker** starts with the roots that are there, and looks for the others
  every minute and when one is asked for. It asks a root whether it is there only
  after a run failed, and answers `storage-away` then.

**A volume's claim whose server does not answer** keeps every new pod that
mounts it from starting, those of the other storage's work too. That is the
cluster's rule. Until the server is back, the volume's entry is taken out of
`spec.storage.libraryVolumes`; its titles stay in the catalog, on a storage that
is away.

### A storage that is lost

Proposed, with L.C30. A storage whose disks are gone does not come back, and its
titles wait for it: none of them can be played, replaced or removed. An admin gives
it up:

1. It has to be away. One that is connected is taken out as any other.
2. The admin is told how many titles lose their files, and confirms it with the
   storage's name.
3. In one transaction its titles lose their files and their packages and get the
   storage for new titles. They stay in the catalog as titles whose file is gone,
   with what people watched and their lists. Nothing is deleted on any storage.
4. A file handed over for such a title is its file anew.
5. A volume that turns up later with the mark of a storage that was given up is not
   taken up as the storage it was: its titles have moved on.

### Moving a title

Built with L.C27
([ADR-0029](../../docs/adr/0029-finished-titles-move-by-themselves.md)), and in no
release yet. An admin moves a movie, an episode or a series to another storage while
it may be playing. A series moves with its episodes, one after the other; episodes
that one file covers go together. A title that is not finished (the next section)
waits until it is.

The catalog keeps an order until the title's old folder is gone, and carries it out
across restarts. Given again it is the same order. One to another storage takes its
place, and one to where the title lies ends it.

A move changes the storage's name and nothing after the colon:
`fast:/movies/3f/3f0c…/versions/91ab…` becomes
`large:/movies/3f/3f0c…/versions/91ab…`. No file and no folder gets another name,
and every id stays.

1. **Room** is asked for on the target: what the title's folder holds. A move gets
   it only when no step waits for room there. A title that fits goes before one that
   doesn't.
2. **Copied:** the folder goes into the target's `.work/moving/<itemId>/`, with the
   files' times, and is written to the disk in portions of what the disk takes in about
   a second, 8 MiB at most. Each file's hash is worked out while it is read, and
   compared with the one on record. Where it differs twice, the title stays, as
   `damaged`; where none does, the version counts as checked in full. Every file of a
   package has a hash on record, but for a package whose checksums are pending. An
   original has one only where its record holds a `sha256`; elsewhere its size and its
   quick hash, over its first and last 64 KiB, are compared.
3. **Read back:** every file is read again from the target, past the machine's own
   memory of it, and compared with what was read in step 2. This finds a bad copy
   of any file, with a hash on record or without. Such a file is copied again, three
   times in all, before the move waits for another try.
4. **Switched:** under the title's lock the old folder is compared with what was
   copied. What is new beside the package, a description, a picture, an event, an
   attached subtitle, is copied and read back too; where a file of the package or the
   original is another, the move begins again. One transaction gives the title its new
   storage and its paths their new beginning (What the switch writes, below), and before
   it ends the copy is renamed into its place: broken off earlier, the title lies where
   it lay, whole. What lies at that place already, left by the restore of an older
   backup, goes to the trash of its storage first.
5. **The old folder stays 24 hours,** so that whoever is watching goes on, and goes
   then in the hours titles move in. Where a step waits for room on its storage it goes
   sooner, at any hour, four hours after the switch at the least. It goes only while
   both storages are connected, while no export reads it, and once every file of it is
   at its new place with its size, but for those the catalog wrote anew or removed
   since. Else all of it stays, the log names a file, and it is looked at again after an
   hour. It leaves its place in one step, into the trash of its storage, and is deleted
   there at once: `library.trash.grace` doesn't hold its room.

**A series' own folder** is its texts, pictures and extras. `episodes/` in it is
never copied, renamed or deleted with it: each episode there is a title of its own.
On the target that folder may be there before the series is, as an episode went
first. The series' files are then renamed into it one by one, `item.json` last. On
the old storage the series' files go, and the folder itself once it is empty.

| Meanwhile | What becomes of the move |
|---|---|
| a step of the title is asked for, a file for it is handed over or its place asked for, it is to be encoded or packaged again | before the switch its copy is deleted, and it waits as `work` until the title is finished again; that work waits for nothing but a switch under way |
| the title is removed | it ends; the copy goes, and after the switch the old folder too, owed where its storage is away |
| either storage goes away | it waits as `storage-away`, and goes on |
| the target has no room | its copy is deleted; it waits as `no-room` |
| the target refuses what is written although it says that it has room, as a share with a limit may | the same. For 1, 5, 15 and then 60 minutes only titles that need no more than it took go there; after that one title is tried, 27 times a day at most |
| the hours are over | it waits as `hours` with what is copied, and goes on there |
| a file can't be read, or its copy doesn't read back as it was written | it waits as `retry`, and is tried again after 1, 5, 15 and 60 minutes; then the title stays, as `failed` |
| an admin ends it | before the switch its copy is deleted. What a switch that broke off has put at the title's new place goes to the trash there, once the title is whole on the storage the catalog names |
| katalog-manager starts again | it goes on. A file that was copied is read again there and kept where its hash is the one on record; every other one is copied anew |

A move is listed with its state, and with why it waits or stays:

| State | With |
|---|---|
| `waiting` | what it waits for: `work`, `original`, `no-room`, `storage-away`, `not-mounted` with the storage's name, `hours`, `turn`, `retry` |
| `copying`, `checking` | how much is done |
| `moved` | until when the old folder is still there |
| `stays`, until it is ordered again; where `finishedTo` has it go, also until it gets a new version or the field is set again | `damaged`, `file-gone`, `not-a-file`, `failed`, and which file it is, where it is one; `ended`, where somebody ended a move `finishedTo` had ordered |

**What the switch writes.** The catalog keeps full paths (What the catalog keeps,
above), so the switch rewrites them, in one transaction with the title's storage.
The list is `RecordPaths` of `internal/store/recordpaths.go`, 17 columns in 12
tables, which a test holds against the schema:

| Table, `com_nalet_katalog_…` | Columns | At the switch |
|---|---|---|
| `items` | `storage_id` | the target; empty for the first storage. The same for each episode the file covers |
| `playbackassets` | `path` | the new beginning, and `filemodifiedat` and `missingsince` written back |
| `itemversions` | `dir` | the new beginning |
| `itemsources` | `arrivalpath`, `recorddir` | the new beginning |
| `itemextras` | `sourcepath`, `recordpath`, `packagepath` | the new beginning |
| `subtitleassets` | `path`, `styledpath` | the new beginning |
| `fontassets`, `sidecarfiles`, `chapterreads`, `pictureareas` | `path` | the new beginning |
| `itemdiagnostics` | `sourcepath` | the new beginning |
| `itemtrailerlinks` | `localpath` | the new beginning |
| `itemsources` | `trashpath` | nothing: it names the old storage's trash, which is empty of the title by then (Finished titles that move by themselves, rule 4) |
| `filelinks` | `path` | the line goes: it says which file on which disk it is, and the copy is another |

- **Only a path below the title's folder gets the new beginning,** in whichever
  title's row it stands. One beside it, in the arrivals or in the work folder, stays
  as it is.
- **`filemodifiedat` and `missingsince` have to be written back.** The trigger
  `file_given` (migration 066) empties both whenever a file's path is set, also
  where the same statement sets them to what they were. A second statement in the
  same transaction puts them back; else the next scan takes the file for a new one.
- **The place of a volume** (`com_nalet_katalog_volumes`) doesn't change.
- **What the catalog still has to write on disk for the title** is written to the new
  place from then on.

**Who is told of a move: nobody.** Who asks the catalog is answered with the new
name.

| Who | What it does |
|---|---|
| chino-stream | keeps the catalog's answer for 15 seconds, and for 10 minutes at most while the catalog doesn't answer. A player's session names the version, which stays. A subtitle job may read the old file for up to 30 minutes, an index kept by the file's name is made anew. A film sent as one file is read from the old place as long as the player holds that one answer; 24 hours are enough for any film and four for nearly any; where one is longer, the player asks for the rest again |
| the live worker | is sent the file's name with each job |
| the analyzer, the transcoder, the packager | have no title in hand that is switched: what was handed out holds the title up |
| the event bus | no message. The title was neither removed nor added |
| an addon | goes on with the title's id. What it keeps by name is what it handed over, in the arrivals, and that name was over before the title was finished. An addon that kept a name inside the library asks the catalog again. A name that leads nowhere is never a title that is gone: that is said by `catalog.item.removed` alone |

**A service that hasn't mounted the target** can't work on the title or play it. The
chart mounts every volume in every workload that opens files (L.C42), so this is an
installation that was changed by hand, or a pod that is older than the volume.

- No move begins to a storage that a step waits for as `not-mounted`. It waits, as
  `not-mounted` with the storage's name.
- A title whose own step waits as `not-mounted` is not finished, and doesn't move.
- katalog-manager can't see what chino-stream has mounted. After the switch it
  answers 503 with `storage-away` for the title, and its log names the volume, until
  the volume is mounted there. The title can be moved back.

- **One title moves at a time,** in the hours and at the rate two settings give. The
  third says after how many days files are read again (section The titles' files
  checked again).

  | Key | Name | Values | Default | The sentence under the name |
  |---|---|---|---|---|
  | `library.move.rate` | Move at most (MiB a second) | 0 or more; 0 for no limit | 40 | The most that is read or written in a second while a title moves to another storage. |
  | `library.move.window` | Hours | “any time”, stored empty; “between” two times of day, in the server's local time, stored as `23:00-07:00` | any time | When titles move to another storage. |
  | `library.verify.again` | Check again after (days) | 0 or more; 0 for never | 0 | Each title's files are read again and compared with their record when the last check is older than this. |
- **A title whose file lies outside its folder,** or is gone, stays, as `file-gone`; one
  whose folder holds a link, or another thing that is no file, as `not-a-file`. The file
  is named by its path in the title's folder: `versions/91ab…/original.mkv`.
- **A move to a storage that passes its finished titles on** is refused with
  `STORAGE_PASSES_ON`: the title would go back.
- **After an older backup of the catalog is restored,** a title may have moved since. So
  the catalog looks for its titles when katalog-manager starts, when a storage is there
  that wasn't, and once a day in the hours titles move in. It lists the folders titles
  lie in on each connected storage, 256 of movies, 256 of series and one of each series'
  episodes, however many titles there are. A title that lies on another storage than its
  own, and is not on its own while that is connected, gets the storage where it is whole:
  the record is the title's, each package has its files with the sizes on record, each
  original that is there has the size and the quick hash on record, and a title without a
  package has its original. Where it is whole on several, the one whose record was
  written last counts. What the catalog still names and is not there, an attached
  subtitle, a trailer, an original that was retired since, is named in the log and holds
  nothing up. No file is touched. A title that changed meanwhile is looked at again after
  an hour. Its moves to that storage end, and so does one it stayed for as `file-gone`; a
  move to a third storage goes on. No scan calls such a title gone, as a scan goes
  through the arrivals alone (Folders, rule 6).
- **A rebuild from the files,** once L.C29 is built, that meets a title on two storages
  takes the one the catalog names, and without a catalog the one whose record was written
  last.

**From a flow.** `moveTitle` is open to automations ([Running the
platform](../portal/operations.md#automations)): `automation` and `key` are `true`,
`data` is `title`. `letsGo` is `true`, because on the target an original may be
retired that its own storage kept (What a storage keeps); so no flow with a question
to a model holds it. An automation can't set a storage's fields.

- **Its plan** is `movePlan`: the title, from, to, the size, and of a series how many
  episodes.
- **Its `wait`** reads `storageMoves` for the title and the storage every 5 seconds,
  until the page's `state` is `MOVED`: all of the title lies there, of a series each
  episode. `STAYS` is a failure: a title stays, the move was ended (`ended`), or the
  title was removed (`removed`). It lasts 60 minutes at most, which is the longest a wait
  can be. A title is read twice, once to copy it and once to check it. At 40 MiB a
  second 25 GB take about 20 minutes, and 75 GB about an hour. A move that still waits
  then, for other work, for room or for the hours, leaves by `late` and stays ordered.
- **A flow need not wait.** The order is kept by the catalog and carried out in turn,
  across restarts. A flow that orders several titles, a series, or one that may wait
  for room or for the hours goes on without `until-done`.

What a flow gives beyond `finishedTo`: it chooses, by age, size, kind or library, and
says when and how many. `finishedTo` passes on every finished title and needs no
flow.

To find what it moves, a flow asks `titles`, which knows the kind, the library and
the size order today, and neither the storage nor the age. That is L.C45, proposed:
the inputs `storage`, `addedDaysAgo` and `leastBytes`. When a title was last played
is not kept by the catalog, so no list can be asked for it.

Movies that were added to `fast` more than 30 days ago go to `media`, ten a night,
once L.C45 is built:

```yaml
# Movies leave the fast storage after a month.
flow: 1
title: older movies to media

starts:
  - id: night
    kind: schedule
    cron: 0 1 * * *
    next: older

steps:
  - id: older
    kind: action
    command: catalog titles
    with:
      storage: fast
      type: movie
      addedDaysAgo: 30
      sort: added
      descending: false
      first: 10
    next: move-each

  - id: move-each
    kind: each
    in: "{older.rows}"
    most: 10
    on-failure: go-on
    first: move
    steps:
      - id: move
        kind: action
        command: catalog storages move
        with:
          id: "{item.id}"
          storage: media

layout:
  night: [0, 60]
  older: [200, 60]
  move-each: [410, 0, 200, 150]
  move: [16, 48]
```

It holds only while `fast` has `finishedTo` at `stay`: else its titles are gone
before they are a month old. A title that stays, as damaged, is ordered again each
night until an admin has settled it.

### Finished titles that move by themselves

Built with L.C31, and in no release yet
([ADR-0029](../../docs/adr/0029-finished-titles-move-by-themselves.md)). A storage
whose `finishedTo` names another one passes each title on to it once the title is
finished: the one whose whole version was finished longest ago goes first. With
`stay`, and with one storage, nothing of this runs.

**A title is finished** when all of this holds. The question is built with L.C27, as a
move an admin orders waits for it too:

1. No step of it waits, runs or will be tried again; a step that failed for good
   holds nothing up. A read of its chapters, its picture area or its captions that
   was handed out has reported, or was handed out more than a day ago: a late report
   would write the old path anew.
2. It has a whole version. A title with an original alone is taken in.
3. No version of it is under construction, but for one whose step failed for good; none
   that was replaced has time left, no encode again is queued, no extra is being made,
   no place is promised for it.
4. Its original is deleted, or is kept: by the settings, by a hold, or because the
   deletion gate does not let it go. One that is due to be deleted holds the title up,
   and so does one that still lies in the trash (`library.trash.grace`, 24 hours by
   default): so nothing is owed for the title on the storage it leaves.

Until L.C26 is built, every original on a further storage is kept, and moves with its
title. On the first storage `library.originals` holds for it.

Each episode is a title of its own here, together with those its file covers. A
series' own folder goes right before the first of its episodes that does, and by
itself where none is to go.

**Which goes when.**

- After a start nothing is ordered until the search for titles (Moving a title) is
  through on both storages.
- The titles are not all ordered at once: the next one is ordered when no ordered
  one can go. At most 20 of these moves wait, at most 10 of them for room; then
  smaller titles go past those that don't fit.
- An admin's order goes first, then a flow's, then these. These have no `askedBy`.
- A title that isn't finished is asked again after 1 hour, then 2, 4 and each 6.
  One that doesn't fit while 10 wait for room is asked again the same way, up to
  24 hours. A restart forgets this.
- A title that has had no whole version for a day is listed as one that stays, as
  `file-gone`.

**A title that stays** although it should go is listed with why, in the states a
move an admin ordered has (Moving a title). It is not ordered again by itself until
it gets a new version, an admin moves it, or `finishedTo` is set again. `endMove`
of a move `finishedTo` had ordered has the title stay so, as `ended`. A title that
is only still to go has no move yet, and `endMove` answers `NOT_FOUND` for it.
Where an admin ends a move they ordered themselves, `finishedTo` may order the
title again.

**Setting `finishedTo`.** It is refused with `STORAGE_PASSES_ON` where the storage
it names passes its own on, and where another storage already names this one. When
the storage it names is taken out, it becomes `stay`.

- A change ends the moves it had ordered that are not switched, the one that runs
  too. Those an admin or a flow ordered from this storage go on.
- Where it names a storage, every move that waits to go to the storage it is set
  on ends, whoever ordered it: its title would go on from there. A move that runs
  is finished.
- Where it names a storage, also the same one again, the titles that stay are
  tried anew, also those that stayed on an order to another storage.

**Before the change** `passPlan` says how many titles lie on the storage, how much
is on record of them, what is free on the other one, and whether they fit. Where
they don't, it can be done all the same.

**Room on the quick storage.** Beside what it leaves free it needs three times the
originals being made at once, and what arrives in about 30 hours: a title may go
up to 6 hours after it is finished, and its old folder stays for a day after that.
It needs more where titles wait longer: outside the hours of
`library.move.window`, and on the first storage with `library.originals` set to
delete, as a title is not finished until its original has left the trash.

### A storage that is emptied

Built with L.C32, and in no release yet
([ADR-0029](../../docs/adr/0029-finished-titles-move-by-themselves.md)). To take a
storage out, or to put another device in its place, while titles play:

1. The new volume is made a storage.
2. The new titles go to another storage than the old one, and every storage whose
   `finishedTo` names the old one is given the new. Until then the next step is
   refused with `STORAGE_PASSES_ON`.
3. The old one's `finishedTo` names the new one.
4. `storages` says how many titles are still to go and how many are not moved, and
   `storageMoves` with the state `STAYS` why each of those stays. A damaged title is
   made anew from its original, gets another file or is removed.
5. Once no title and no old folder lies on it, `removeStorage` takes it out, and the
   volume's entry can leave the resource.

The first storage can be emptied, and is never taken out: people and the platform's
own folders stay there.

**A whole storage is replaced without this too.** The platform is stopped,
everything on the volume is copied with any tool, hidden files, the mark and the
times included, and the volume's entry in the resource gets the new claim under
the same name. No path changes. A name that says what the storage is for, not
which device it is, stays true.

### What a storage has to offer

| It has to | Because |
|---|---|
| be mounted by every machine that runs a media workload at once, read and write (`ReadWriteMany`) | the catalog, the workers and playback run on any of them |
| rename a file or a folder in one step | a package is there whole or not at all |
| have its folders on one file system | no step copies |
| keep what it confirmed as written | an original is deleted once its package is safe |
| tell `A` from `a`, and take names of 255 bytes | files keep their names |
| read as fast as its titles are watched, with several at once | playback goes on while a title is made |

Locks are used where the file system has them and not relied on. Links that give
one file two names are not needed. A shared file system fits. A block volume,
which one machine attaches at a time (`ReadWriteOnce`), does not, but on an
installation of one machine.

### The titles' files checked again

Built, in no release yet (L.C33). Each new version is checked in full once, while
`library.verify.new` is on. After that nothing reads all of a title's files but a
move and a retirement. With `library.verify.again` set to a number of days, each
complete version, and each original that is kept, is read again and compared with its
record when its last check is older: one file at a time, at the rate of the moves and
within their hours, and a move goes first. A version nobody checked goes first, then
a failed one whose wait is over, then the longest unchecked. For an original whose
record holds no hash of the whole file, the catalog keeps one at the first check and
compares from the second on. It is `0` by default, which is never, and set to `0` it
ends a reading under way, but not one of a failed version while `library.verify.new`
is on. It writes nothing in the library. Extras aren't read again.

- **A failure** is a file missing, changed, unlisted or unreadable while the storage
  is there, a folder outside the library, or another package's `package.json`. It is
  kept: when, what did not hold, and when it is read again. Pending checksums, a row
  that changed meanwhile, or something else lying where a file belongs only make it
  wait. A storage that is away leaves nothing.
- **While a title has a failed check** of a version or a kept original that no later
  check has cleared, nothing of it is deleted for good. An admin's removal goes as
  before.
- **A retirement** reads a failed version or original in full, whatever
  `library.verify` says; if it doesn't hold, the step fails.
- **Moving.** A failing title isn't moved by itself while something reads the failed
  thing again by itself: the reading of old checks, or the check of new versions.
  Where nothing does, a move's retry reads it and moves it only once it is whole. An
  admin's move reads every file.

`titles(check: FAILED)`, `titles.csv` with `check=FAILED` and
`zae catalog titles --check failed` list the titles with a failed check.

### Backup and restore of storages

A backup's set holds the catalog, and with it the storages and each title's.
The files are copied with the tools of each storage
([ADR-0020](../../docs/adr/0020-backup-restore-and-moving.md)); the mark is
copied with them. After a restore a storage is found by its volume's name and
its mark. One that is not there is away, and its titles wait for it.

### What is checked

Proposed, with L.C25.

| Check | Where | Fails when |
|---|---|---|
| `storage-mark` | `zae doctor --sign-in`, declared by katalog-manager | a storage is away; it names it |
| `storage-room` | the same | a storage is full; a warning when nearly full |
| `storage-write` | the same | a file cannot be written, renamed and removed in a connected storage's work folder |
| the condition `LibraryVolumes` | the resource | a claim is not there, cannot be written, or is for one machine while there are several |

## Scans

A scan reads a library's folders and takes in what changed. Each library is
scanned on its own; a scan someone asks for never waits for another library's.
The full scans the catalog starts by itself run one after the other.

### When a library is scanned

| `scanMode` | The library is scanned |
|---|---|
| `watch`, the default | when the file system reports that a file arrived, changed or went; in full every night at the hour `scan.nightly` says; in full once whenever the service starts, because nothing was watching while it was down; and in full at intervals where its storage reports nothing, as a network share (section Watching) |
| `schedule` | in full, `scanInterval` after its last full scan ended |
| `manual` | only when someone starts a scan |

A scan can always be started by hand, whatever the mode. One scan of a library
runs at a time: a scan asked for while the library is being scanned answers
the running one. When that one looks at reported files alone (`changes`), a full
scan by whoever asked first follows as it ends, one however many asked; if
katalog-manager stops in between, it is to be asked for again. A library given
a folder while it is scanned is scanned again afterwards.

An install where no library has the default folder has one more scan, of no
library. It makes the first library of each kind it meets a file of, and each
library made on the way gets a scan of its own.

For the full scans the catalog starts by itself:

- **They run one after the other**, over all libraries and all instances of
  katalog-manager, the one due longest first, so that a night's scans do not
  read the disks at once.
- **One instance starts them.** When it stops, or loses its connection to the
  database, another goes on and repeats nothing. A scan whose host crashed is
  waited for until it is ended (section What a scan keeps).
- **The interval** counts from the end of the library's last full scan,
  whoever started that one. A library with the mode `schedule` that was never
  scanned is due at once.
- **A missed night is caught up once**, when katalog-manager runs again,
  however many went by. None is caught up from before the library's scan mode,
  interval or folders or `scan.nightly` were changed, nor when a full scan ended
  after the hour. A library that is renamed keeps the night that waits.
- **Each night has one scan**, also where the clocks go forward at that hour.
- **A scan that failed counts as one that ended**: the next is at its time.
- **The server's local time** is that of the zone `TZ` names, UTC without one.
  Scans are counted by the database's clock; a time more than a minute ahead
  of it, from before a clock was set back, counts for nothing.
- **A library without a folder** is not scanned.

Three settings of the catalog apply to every library. They are settings of the
catalog's table, as `extras.scan` is. `knownSettings`
([the catalog console](./console.md), change K.C23) answers them in its group
scanning, so the console's form shows them:

| Key | Name | Control | Values | Default | The sentence under the name |
|---|---|---|---|---|---|
| `scan.settle` | Wait before taking a file in | number and unit | a duration from 0 to 1 hour; 0 takes a file in at once | 60 seconds | A file is taken in once it has not changed for this long, so that a file still being copied is left alone. |
| `scan.nightly` | Nightly scan | a time of day | a time such as 03:00, in the server's local time | 03:00 | When a library that is scanned as its files change is scanned in full each night. |
| `scan.sidecars` | Details and pictures beside the files | checkbox | on, off; stored `on`, `off` | on; off in an install that held titles when it got the setting | A scan reads a title's details file and the pictures that lie beside it. |

### Watching

- With `watch`, katalog-manager asks the file system to report what happens in
  every folder under the library's folders: a file written and closed, a file
  or a folder moved in, moved out, made or deleted.
- It waits until a reported file has been quiet for `scan.settle`, then scans
  the reported paths together, as one scan with the scope `changes`. A new
  folder is watched as soon as it is reported, and what lies in it is scanned
  after the same wait. While another scan of the library runs, the reported
  paths wait for its end.
- Such a scan looks at the reported paths alone. A title whose file went is
  marked by the rules of a full scan. An extra that went, and a trailer that
  came before its film, are left to the next full scan.
- A file such a scan could not read or take in is tried again with the next one,
  and starts none itself; when nothing else arrives, it waits for the night.
- If the file system loses reports, the folders are watched anew and the library
  is scanned in full, as a new folder may be among what was lost. So it is
  after a scan of reported paths failed, and after its folders or their disks
  became others: nothing says what happened before the new watch began.
- After lost reports, and after such a failed scan, the folders are watched
  anew a minute later, and twice as long each time it happens again, at most as
  long as a library that cannot be watched rests between two full scans: a new
  watch reads the name of every folder. An hour without a loss after that wait
  makes it a minute again. Meanwhile the library says `watching: unavailable`
  with the reason, and is scanned at intervals as below.
- The full scan after a watch began, that at the start of the service too,
  comes no sooner than 10 minutes after the library's last full scan ended, and
  an hour after one that failed, so that a service that starts again and again
  does not read the disks each time.
- Where a folder cannot be watched or reached, or the system's limit of watches
  is reached, the library says so (`watching: unavailable`, with the reason) and
  is scanned in full at intervals instead, until it can be watched again or its
  mode is changed. One such folder is enough. A folder that is away is looked
  for all the time, any other is tried again every hour.
- **That interval** counts from the end of the library's last full scan, and is
  1 hour, or ten times as long as that scan took when that is more, so that a
  slow share is not read all day: 1 hour after a scan of 5 minutes, 5 hours
  after one of 30 minutes, 20 hours after one of 2 hours. The nightly scan
  always stays. It is the only one after a longer scan, after one that failed,
  and until a first one is finished.
- **Which storage reports** is told by its file system, not by a trial: a
  network share reports what is written through it on the same machine, and
  nothing its server or another machine writes. A file system counts as
  reporting only when it is known as one of a machine's own (ext4, XFS, Btrfs,
  ZFS and the like); a network share, a folder a virtual machine shares, a file
  system in user space and any the catalog does not know do not.
- A folder or file whose name begins with a dot is not watched, nor is a folder
  that katalog-manager may not read; the others are.
- The watch runs in one instance of katalog-manager at a time. While none
  watches, as in the first moments after a start, `watching` is empty.

### What a scan does

```mermaid
flowchart TD
  A["an admin, the command line,<br/>the portal's checklist"] --> S
  W["the file system reports a file<br/>(watch)"] --> S
  T["the interval is over, or the night's hour came<br/>(schedule, watch)"] --> S
  S["a scan of one library"] --> K{"does the catalog know<br/>the file by its path?"}
  K -->|"yes"| U["compare its size and time:<br/>nothing written, or changed"]
  K -->|"no"| Q{"unchanged for<br/>scan.settle?"}
  Q -->|"no"| P["passed over: still-changing"]
  Q -->|"yes"| N["a new title, in the library<br/>of the folder it lies in"]
  N --> D["read the details file and<br/>the pictures beside it"]
  D --> E["enrichment and the pipeline,<br/>as today"]
  S --> G["after a full walk: a title's file<br/>that was not met is marked gone"]
```

1. **A folder that cannot be reached is left alone.** A folder that is not
   there, cannot be read, or holds no file at all while the catalog knows files
   in it, is listed as passed over (`folder-unavailable`), and nothing in it is
   marked gone. The other folders are scanned. A hidden file counts as none, and
   a folder of a library that lies inside the default folder is asked for itself.
   For a title's file that is not there, the nearest folder above it that is
   still there is asked too: when that one holds no file, it is listed the same
   way, and the title is not marked. While the volume of one of the library's
   folders is not mounted, a file that may have been on it is not marked either;
   where that folder is the volume's root, that is every title in a folder of its
   own that went with its file. A disk mounted below a library's folder that
   takes its folder with it cannot be told from a folder someone deleted: its
   titles are marked until it is back.
2. **A file the catalog knows by its path** is compared with what it recorded:
   its size and when it was last modified. The same, and the scan writes
   nothing for it. Different, and it is listed as changed; the catalog records
   the new size and time, and does not process the title again by itself. A
   title's file stays its title's, even when it is named like an extra. A link
   that leads nowhere is unreadable, not gone.
3. **A new file is taken in once it is settled**: its last modification is at
   least `scan.settle` old. A younger file is looked at once more at the end
   of the walk, after a wait of 2 minutes at most; still young, it is passed
   over (`still-changing`), and the next scan takes it. A file dated in the
   future is taken in once that second look finds it unchanged.
4. **A new title** is made as today, in the library the section Folders
   names. In the default folder a scan takes in the files of its own
   library's kind and leaves the others to the other first library. The audio
   files there, which belong to no library, are taken in by the scan of the first
   movies library, else by that of the first shows library, else by the scan of no
   library. The scan reads the files beside a new title (section Details beside
   the files) before enrichment is asked.
5. **After a full walk, a file that was not met is gone**: a file of one of
   the library's titles that the catalog holds at a path in a folder the scan
   walked. It is marked with the time (`missingSince`) and listed as gone. The
   title stays, with its package and everything people did with it. When the
   file is met again the mark goes, and it is listed as changed. It goes at once
   when the file is handed over again at its place. A scan of
   reported changes does the same for a path reported as gone. A title whose
   file lies in another library's folder is marked by neither library's scan. An
   original the library retired is never missing. An extra is marked missing only
   while the folder walked is there, and its file is asked by point 1 as a
   title's is; one that is left as it is is not listed. An emptied folder of
   extras is no sign of a disk: the folder around it is asked.
6. **With `v2`** a file found with the size and quick hash of a known original
   is handled as today: followed when it moved (listed as changed), passed
   over when it is a copy, or an original the library retired or replaced.

A scan never removes a title and never deletes, moves or writes a file in a
library's folder.

### What a scan keeps

A scan job keeps what it keeps today, and this:

| Field | Holds |
|---|---|
| its library | the library scanned; none for the scan that makes the first libraries |
| `scope` | `full`: the library's folders were walked; `changes`: the paths the file system reported |
| `trigger` | what started it: `admin`, `schedule`, `watch`, `nightly`, `service` (the platform's service account), `startup` (the scan after the service started) or `folder` (the scan after a folder was added) |
| `startedBy` | for `admin`, the person's name as their sign-in gives it, for admins alone: any other caller is answered none; else the words of the section Words |
| the counts | `added`, `changed`, `gone` and `passedOver`, beside today's `filesSeen` |
| its files | one entry for each file it added, found changed, found gone or passed over: the folder of the library, none for the default folder, and the path inside it, what happened, for a file passed over the kind and the reason, and the title it belongs to, if any |

- **The files are written while the scan runs**, at least every 10 seconds, so
  a page that shows a running scan can list what it has found so far.
- **A scan lists up to 100,000 files.** Beyond that it counts them and says
  how many it did not list.
- **A name that is not UTF-8** is listed with the replacement character in the
  place of what cannot be read.
- **Scans are kept for 90 days**, and the last 20 of each library for as long
  as the library is there. The last 20 of no library are kept too; those of a
  deleted library go after 90 days.
- **A scan whose host crashed** is ended by another instance of
  katalog-manager after 15 minutes without a word from it.
- `itemsInserted`, `itemsUpdated` and `report` stay as they are today, for
  what reads them.

The kinds of a file passed over, and the sentence for each, are in the section
Words.

## Details beside the files

A household that kept its library with another media server often has, beside
each title, a small file of details and a few pictures, in the common sidecar
format. The catalog reads them. It never writes one.

### Which files

For a movie whose file is `Big Buck Bunny (2008).mkv`:

| What | The files, the first found wins |
|---|---|
| details | `Big Buck Bunny (2008).nfo`; else `movie.nfo`, when the folder holds no other title's video |
| poster | `Big Buck Bunny (2008)-poster`; else, when the folder holds no other title's video, `poster`, then `folder` |
| backdrop | `Big Buck Bunny (2008)-fanart`, then `-backdrop`; else, in such a folder, `fanart`, then `backdrop` |
| logo | `Big Buck Bunny (2008)-logo`; else, in such a folder, `logo` |

A picture has the extension `.jpg`, `.jpeg` or `.png`, looked for in that
order. Names are compared whatever the case of their letters.

- **A show** takes `tvshow.nfo`, `poster` or `folder`, `fanart` or `backdrop`,
  and `logo` from the folder that names it. A show without a folder of its own
  takes none.
- **An episode** takes its details file alone, named like its video. Its
  picture stays the one enrichment or the pipeline gives it.
- **A picture** has to be a JPEG or a PNG by its content, of at most 25 MiB.
- **A details file** is XML of at most 1 MiB, well formed, with at most 64
  levels of elements. Its first element has to be `<movie>` for a movie,
  `<tvshow>` for a show or `<episodedetails>` for an episode; what follows that
  element is ignored. It is read in UTF-8, UTF-16 or the encoding its first
  line names, also where it is UTF-8 and names UTF-16. No entity beyond XML's
  five is expanded, and none is fetched.
- **A show that lies in several folders** takes each folder's `tvshow.nfo`;
  of two that give the same field, the first by path wins.
- **A link** is followed, as a video's is.

A file that breaks these rules is passed over, with the reason
`details-unreadable` or `picture-unreadable`. It gives nothing new: what a
details file gave before it broke stays with the title. Plain text under a
details file's name, as a release's note is, or an empty file, is listed once
for each change of it; any other file that can't be read is listed at every
scan.

### What a details file gives

| The title's field | Read from | Rule |
|---|---|---|
| title | `<title>` | 1 to 255 characters |
| original title | `<originaltitle>` | 1 to 255 characters |
| year | `<year>`; else the first four digits of `<premiered>`, for an episode of `<aired>` | 1888 to 2100 |
| description | `<plot>` | its first 10,000 characters |
| genres | each `<genre>` | up to 20, each 1 to 80 characters; they are the title's genres, in place of any others |
| rating | `<rating>`, when it holds a number; else under `<ratings>` the `<rating>` marked `default="true"`, else the first, its `<value>` brought to a scale of 10 by its `max` | 0 to 10, one decimal; 0 says nothing |
| ids | each `<uniqueid>` whose `type` is `tmdb`, `imdb` or `tvdb`; else `<tmdbid>`, `<imdbid>`, `<tvdbid>`, and `<id>` when it holds `tt` and digits | digits; for `imdb`, `tt` and digits |

A value that breaks its rule is left out; the others are taken. Nothing else
of the file is read. In particular the catalog does not take from a file: the
age rating, which decides what a child sees and comes from enrichment or an
admin alone; the cast; the name of a film's series; an episode's season and
number, which its file's name gives; and addresses of pictures.

### Who wins

Each of a title's fields has a source, as the console shows it
([the catalog console](./console.md), section A title's fields). The order is,
highest first:

| Source | Is | Wins over |
|---|---|---|
| `MANUAL` | an admin's edit by hand | everything |
| `FILES` | the files beside the title | enrichment, the file's name |
| `ENRICHMENT` | the reference database | the file's name |
| `FILE_NAME` | what the scan read from the file's name | nothing |

- **A source writes a field only when no higher source holds it.** A file
  never changes a field kept by hand; enrichment never changes a field a file
  gave or one kept by hand. A locked title takes nothing from a file.
- **A file's title chooses no match.** Enrichment never searches by a title or
  year a details file gave, so that a wrong file cannot give a title another
  one's details or age rating. While a title holds a file's, it searches by
  what the title is called apart from its files: its name and year before the
  first file, and of a series the reference database's since its latest match.
  A match by hand that sends the title a file gave, with or without its year,
  and no id, is taken as sent without a title; an id, or other words, are used
  as typed. The dialog of [the catalog console](./console.md), section Match by
  hand and describe by hand, is filled with the title's own and matches the one
  chosen there by its id. An id in a file is what settles a match (Ids).
- **A file's title makes no two shows one, and no show two.** A show is found
  again by the name the scan made it under, by its sort title unless a file
  wrote that one, and by the name it is called apart from its files. A name
  that only a `tvshow.nfo` gave finds no show.
- **A sort title by hand keeps two shows apart** (L.C46). A show whose sort
  title an admin set is found by that sort title and by the name the scan made
  it under, and no longer by the name of its match, which may be the show it
  was mistaken for. That show's folder then makes a show of its own. A new
  match by hand has the same effect without a sort title, as the name kept is
  then the right one's. Episodes that are under the wrong show already stay
  there; nothing moves them.
- **The pictures follow the same order**: a picture chosen or uploaded by
  hand, then the file's, then enrichment's, then a frame of the video.
- **The rating and the ids** have sources too. A rating is a file's or
  enrichment's. A title's ids are kept by hand once an admin matched it by
  hand.
- **The catalog keeps what each file gave**, so that a field an admin gives
  back takes the file's value again, also where the file has since left its
  folder.

### When they are read

- **At a scan**, for a new title before enrichment is asked, and for a known
  title when a file beside it appeared, changed or went. A file's size and its
  last modification say whether it changed; a changed details file is not
  counted among the scan's changed files. A title an ingest makes takes its
  file's values at the next scan.
- **Only while the title's video lies in a library's folder.** With `v2` the
  video leaves the arrivals; from then on the title keeps what its files gave.
- **When a file that gave something is gone** while the video is still there,
  the title and year are at once what they are apart from the files, and the
  other fields it gave are enrichment's again: the catalog asks enrichment for
  the title after the scan. Genres a file gives no more are replaced by the
  match's at the next refresh that reaches the reference database, also after a
  restart. What enrichment has nothing for, as of a title it did not match,
  keeps the file's description, rating and genres. A file that went while its
  title was locked is taken back at the first scan after the title is unlocked.
- **`scan.sidecars`** is on in a new install. In one that holds titles when it
  gets the setting it is off, so that an update changes nobody's titles, until
  an admin turns it on.
- **With `scan.sidecars` off** no file is read. A field a file gave keeps its
  value, and enrichment may replace it at its next refresh of the title: a
  matched title's genres by the match's.

### Ids

An id in a details file makes the match certain.

- The catalog writes the file's ids as the title's ids, with the source
  `FILES`. A number of zeros alone, or what is no number, is no id.
- Enrichment takes a `tmdb` id as the match. With an `imdb` or a `tvdb` id it
  asks the reference database which title has that id, and takes the answer as
  the match. It never searches by name for a title whose file gave an id.
- Where the reference database knows no title for the ids of a title without a
  match, the title keeps the file's details and counts as not found.
- **A file's id replaces a match only once the reference database has answered
  for it.** The title's ids, texts, age rating and film series then change
  together, and it is matched again. Until then nothing of the old match goes;
  without an answer the database is asked again.
- **Ids of one file that disagree**: where one of them names the title's match,
  the match stays. Else the `imdb` and `tvdb` ids count for more than the
  `tmdb` id.
- **An id changes nothing** of a match when the reference database does not
  know it, when an `imdb` or a `tvdb` id names a title of the other kind, or
  when another title of the same type has it; such an id is never given to a
  second title. A `tmdb` id is read as one of the title's own kind. The
  title's step says which id of which file.
- **Left out** are the file's ids of a title an admin matched by hand, and of a
  movie or a show matched before the catalog noted who made a match. Such a
  match held by an `imdb` or a `tvdb` id alone takes a file's id once somebody
  has changed the title. A file that is removed or broken leaves the title the
  ids it gave.
- **The way back** for an admin is a match by hand, which no file's id moves,
  and no scan, refresh, enrichment or addon either.

### Never written

The catalog never makes, changes, renames, moves or deletes a details file or
a picture in a library's folder.

## Collections

A collection is a set of titles that belong together, in an order: the films
of a series of films, or a theme an admin put together. It is the catalog's,
and everyone sees it; it is not a person's list.

| Field | Values |
|---|---|
| name | 1 to 120 characters; no two collections have the same name, whatever the case of its letters |
| description | up to 2,000 characters, or none |
| a poster and a backdrop | a picture each, or none |
| made by | `catalog` or `hand` |
| titles | up to 500 movies and series, in an order. An episode is not put into a collection |

A title may be in several collections. A title that is deleted leaves them,
and so does one that is given another type than movie or series; the
collections stay.

### The collections the catalog makes

- Enrichment keeps, for a film, the id of the series of films the reference
  database says it belongs to, with the film's other ids, as `tmdb-collection`.
- **When two or more films of the catalog share one**, the catalog makes the
  collection, made by `catalog`: its name, its description and its pictures
  are the reference database's for that series; its films stand in the order
  of their release, a film without a year last, by title. Films of one year
  stand by the day of their release, as far as the reference database gives it.
- **A film that joins later is added** at its place in that order.
- **When fewer than two of its films are left**, the collection is deleted. That
  is no admin's deletion: it is made again once there are two.
- Films count across every library. Two copies of one film count as one, and
  both are in the collection. Of more than 500 films the first 500 are in it.
- **An enriched film is counted at once.** A film that was deleted or given
  another type, and a collection handed back, are counted within a minute.
- **A film matched to another film** changes its series once the reference
  database has answered for the new match: at once where it answers the
  enrichment, else when it is asked again, about five minutes later, or an hour
  after an answer that did not come. Until then the film stays in the collection
  it is in, as the new match can be of the same series. Without a key for the
  reference database, or matched by another source while it does not answer, the
  film stays until it is enriched or matched again and the reference database
  answers. A new match that finds nothing anywhere leaves the film in its series.
  With K.C49 a match by hand is taken only once the reference database has
  answered, and the film then changes its series together with its match
  ([the catalog console](./console.md), section A match put right).
- **The films matched before** the catalog kept their series are asked for in
  the background, 30 a minute at most, one request a film: 10,000 films take
  about 5.6 hours. What was asked is kept over a restart.
- **The name, the description and the pictures are read again** when a film of
  the series is enriched, at most once a day. What the reference database does
  not say stays as it is.
- **While the reference database does not answer**, nothing the catalog has is
  changed or deleted for it; what did not come is asked for again after an hour.
- **A name another collection has** is not taken: none is made for the series,
  which is tried again every hour, and one that is there keeps the name it has.
- A locked title keeps the id of its series and is in the collection like any
  other.
- **The film's record** names the series in its `collection` field
  (`tmdbCollection`) and, while the film is in the collection of that series,
  the collection's name and the film's place in it. A collection of no series of
  films is in no record.

### The collections an admin makes or changes

- An admin makes a collection, names and describes it, gives it pictures,
  adds movies and series, takes them out, puts them in an order, and deletes
  it.
- **A collection made by hand is never changed by enrichment.**
- **A collection the catalog made becomes one made by hand at an admin's first
  change of it**: its name, its description, its titles or their order. From
  then on enrichment leaves it as it is and adds no film to it, and makes no
  second collection for the same series of films.
- A change that changes nothing is no change: a collection the catalog made
  stays made by `catalog`, and its date stays.
- **An admin can hand such a collection back** (`releaseCollection`): it is
  made by `catalog` again, and enrichment sets its name, its description and
  its films anew. One that has no series of films is refused with
  `COLLECTION_NO_SERIES`.
- When an admin deletes a collection that has a series of films, the catalog
  keeps the id of that series, when and by whom.
- A picture chosen or uploaded by hand is kept by hand like a title's
  ([the catalog console](./console.md), section Pictures); it does not make
  the collection one made by hand.

### What the apps are given

The read side gives the apps three things:

1. **The collections**: for each its id, its name, how many titles it holds,
   and whether it has a poster and a backdrop; by name, 50 at a time, 200 at
   most.
2. **A collection's titles**, in its order, with its description.
3. **On a title, the collections it is in**: for each its id, its name, how
   many titles it holds and the title's place in it.

A person is given a collection only when they may see two or more of its
titles, by their libraries and their rating cap. The count and the titles are
those they may see.

## Getting a title back as a file

An admin takes any movie, or one episode, out of the library as one ordinary
file, and a whole show, or one of its seasons, as one archive of its
episodes' files. It works whether or not the original is still there.

### The file made from the package

The file is a Matroska file (`.mkv`), joined from the package the title
plays. Nothing is encoded again: picture and sound are copied as the package
holds them.

| In the file | Taken from | As |
|---|---|---|
| the picture | the package's first video rendition, its best | copied; with the HDR10 metadata the package carries |
| every audio track | each stereo rendition, in the package's order, also one in a language the apps hide; then each 5.1 companion the package has | copied; named and flagged as the package names and flags them |
| every subtitle | each subtitle of the package, in its order, and each one attached to the title since | text as SubRip text; a styled subtitle as its script, with the package's fonts attached; a picture subtitle (PGS, VobSub) as it is; language, name, and the forced and hearing-impaired flags as the package has them; a subtitle the platform made is named as made |
| the chapters | the catalog's chapters of the title | Matroska chapters |
| the cover | the title's poster | an attachment named `cover.jpg` or `cover.png` |
| its title | the catalog | “Big Buck Bunny (2008)”; for an episode “Pioneer One S01E01 Earthfall” |

- **Not in the file**: the scrub thumbnails; the WebVTT copy of a styled
  subtitle; the lower rungs of a ladder; the title's extras.
- **The file is sent as it is joined.** Its header says how long it runs. It
  has no index of its own, so a player finds a place in it by reading through
  it. The answer has no length and cannot be resumed.
- **An episode whose file holds several episodes** gives that whole file,
  whichever of its episodes was asked for.
- **A series or a season** is not one file. It comes as one archive that
  holds each episode's file (section A show as one archive), joined on the
  server one after another; until L.C18 is built, it is refused.

### The file's name

A movie is named `Big Buck Bunny (2008).mkv`; without a year, `Big Buck
Bunny.mkv`. An episode is named `Pioneer One - S01E01 - Earthfall.mkv`; a file
of several, `Pioneer One - S01E01-E02.mkv`. The characters `/ \ : * ? " < > |`
and control characters become a space, runs of spaces one space, and the name
is cut to 200 bytes before the extension.

### What is lost against the original

The file holds the master of
[ADR-0015](../../docs/adr/0015-the-package-is-the-master.md), not the
original. Against the original it lacks what that record drops by design:

| Of the original | In the file |
|---|---|
| surround sound | stereo; a 5.1 only where the instance makes 5.1 companions |
| lossless and object-based sound | AAC |
| Dolby Vision | the HDR10 or HLG picture it carried |
| 3D | the 2D picture |
| a picture above the cap | the encoded master; a source within the cap was copied and is the original's picture bit for bit |
| text subtitles as they were written | the same lines as SubRip text, without the position of a line |
| a subtitle track the packager could not take, such as a DVB one | missing |
| the original's own tags, its attachments other than fonts, its name | missing |

Where the library keeps a record of the title, `exportOptions` names what the
package lacks, in the deletion gate's words.

### The original instead

While a title's original is still there, an admin may take it instead
(`source=original`): the file as it is, with byte ranges, under the name the
export gives the title and the original's own extension.

### A show as one archive

A series, or one of its seasons, is exported in one call, and katalog-manager
walks its episodes itself (L.C18): the caller asks once and gets one file.

- **The file is a ZIP archive** whose entries are stored as they are, not
  compressed: a picture and sound compress no further. Each entry's length
  and checksum follow its bytes, in the entry's data descriptor, with the
  ZIP64 fields, as a join knows its file's length only at its end; the
  archive's directory comes last. A tar archive would need each file's
  length before its bytes.
- **Its name** is the show's, `Pioneer One.zip`; a season's is
  `Pioneer One - Season 01.zip`. The characters a file's name may not hold
  are replaced as for a title's file.
- **It holds each episode** that can be had from the source asked for, in the
  order of the seasons and of the episodes in each, as
  `Pioneer One/Season 01/Pioneer One - S01E01 - Earthfall.mkv`: under a folder
  of the show and one of its season, numbered in two digits, the file an
  episode's own export gives, joined from its package or, with
  `source=original`, its original. A file that holds several episodes is
  written once, under its first episode's season.
- **An episode that can't be had** from that source, as one episode's export
  would be refused (no package yet, a package not whole, an original no
  longer kept), is left out. Where any is, the archive's last entry is
  `Pioneer One/not exported.txt`: one line for each, its number, its title and
  the refusal's sentence, “S01E03 Alone in the Night: This title has no
  package yet. Take its original instead.” Where no episode can be had, the export is
  refused before its first byte, with `EXPORT_NO_EPISODE`.
- **One join at a time.** The episodes are joined one after another, and the
  archive counts as one of the two joins that may run (section Limits); an
  episode is checked as its turn comes, so one made whole meanwhile goes in.
- **It ends whole or breaks off.** A join that fails after the archive's first
  byte breaks the connection, as for one title: the archive never gets its
  directory, so no tool takes a part of it for the whole.

### Limits

- Two joins run at a time in one instance. A third is refused
  (`EXPORT_BUSY`).
- A join whose reader takes nothing for 5 minutes is ended.
- **A join that fails after its first byte breaks the connection.** The answer
  is never ended as if it were whole, so no client takes a part for the file.
- Exports are for admins. Each is written to the service's log: who, which
  title, from what, how many bytes, and how it ended.

## What the server offers

The operations of katalog-manager named here are for admins alone, unless a
row says otherwise, and are reached under `/api/manage`, the one path of
katalog-manager the platform publishes: GraphQL at `/api/manage/query`. A name
that katalog-manager has today is as it is; a new one is this chapter's
proposal.

- **Values** are written here in lowercase, as the database and the routes
  hold them; GraphQL names them in capitals, as an enum (`WATCH`).
- **A list that is paged** is paged as the console's list of titles is
  ([the catalog console](./console.md), section Titles, paged): `first`, 1 to
  200 rows and 50 when left out, after the cursor `after`; it answers `rows`,
  the `total` that match, and `nextCursor`, none on the last page.
- **A refusal** is a GraphQL error whose `extensions.code` is the code named;
  its message is the sentence of the section Words.

### What the catalog keeps

| Table | Holds |
|---|---|
| `com_nalet_katalog_libraries` | a library: `id`, `name`, `kind`, `scanmode`, `scaninterval`, who made it and when, who changed it last, since when its folders and its scans are as they are (`modifiedat`), and when it was deleted, so that its id is not given again |
| `com_nalet_katalog_libraryfolders` | a folder of a library: `id`, `library_id`, `volume`, `path`, whether it is the default folder, whether it could be reached at the last scan, since when and why not, who added it and when |
| `com_nalet_katalog_items` | for a movie, a series, a season and an episode: `library_id` |
| `com_nalet_katalog_playbackassets` | for a title's file: `filemodifiedat`, when the file was last modified as the scan read it, and `missingsince` |
| `com_nalet_katalog_itemsources` | for an original: `folder_id`, the folder it was taken in from: an added folder's id, kept when that folder is taken out, or `default`; empty when it is not known |
| `com_nalet_katalog_scanjobs` | for a scan: `library_id`, `scope`, `trigger`, `startedby`, `added`, `changed`, `gone`, `passedover`, `unlisted` |
| `com_nalet_katalog_librarywatches` | whether a library with the mode `watch` is watched: `library_id`, `state` (`on`, `unavailable`), `note`, `since`; of the instance that watches, and of no meaning while none does |
| `com_nalet_katalog_scanfiles` | a file of a scan: `scanjob_id`, `folder`, `path`, `outcome`, `kind`, `reason`, `item_id` |
| `com_nalet_katalog_sidecarfiles` | a file beside a title: `item_id`, its role (`details`, `poster`, `backdrop`, `logo`), `path`, its size and last modification, whether it could be read, and what it gave |
| `com_nalet_katalog_collections` | a collection: `id`, `name`, `description`, `madeby`, the id of its series of films, who made and changed it and when |
| `com_nalet_katalog_collectionitems` | a title of a collection: `collection_id`, `item_id`, `position` |
| `com_nalet_katalog_collectionartwork` | a picture of a collection: `collection_id`, `kind` (`poster`, `backdrop`), `contenttype`, `bytes`, `url` it came from, `fetchedat` |
| `com_nalet_katalog_collectionsdeleted` | a series of films whose collection an admin deleted: `filmseries`, `deletedat`, `deletedby` |
| `com_nalet_katalog_filmseriesreads` | a film the reference database was asked for its series of films: `item_id`, `tmdbid`, the id it was asked by, `readat`, `triedat`, `releasedate`, and `otherfilm`, that it was matched to another film while the database did not answer |
| `com_nalet_katalog_filmseries` | a series of films whose name, description and pictures were asked for: `id`, `readat`, `triedat` |
| `com_nalet_katalog_itemexternalids` | as today, with one more source: `tmdb-collection`, a film's series of films |
| `com_nalet_katalog_storages` | empty while there is one storage: `id`, `name`, `newtitles`, `leavefree`, `whenfull`, once L.C26 is built `originals`, who made it and when, its last known state, size and free space, and since when |
| `com_nalet_katalog_items` | `storage_id`, for a movie, a series and an episode; empty for the first storage |
| `com_nalet_katalog_storageplaces` | the room promised: `id`, `storage_id`, `item_id` or what was asked for, `bytes`, `askedby`, `renewedat` |
| `com_nalet_katalog_volumes` | where katalog-manager has each volume: `name`, `place`, and since when. With one volume, one line |
| `com_nalet_katalog_storages` | with L.C31: `finishedto` |
| `com_nalet_katalog_storagemoves` | a move, kept until its old folder is gone: `id`, `item_id`, which outlives the title, the storages `from` and `to`, `state`, `reason`, `file`, `askedby`, empty for one that began by itself, `bytes`, `copied`, `readback`, `since`, `switchedat`, `createdat`, `folders`, the title's folders below the top of either storage, `placed`, that its copy was to get the title's place, and with L.C31 `orderedby`, whose order it is: an admin's, a flow's or `finishedTo`'s |

katalog-api reads the new tables; where an install gives it a database role of
its own, that role is granted them.

### Libraries and folders

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `libraries` | nothing | every library, by name: its id, name, kind, folders, the number of its titles, its scan mode and interval, whether it is a first library; the number of its titles whose file is gone, the scan that runs and its last scan; when its next scan is due (`nextScan`): now for one that waits for another library's, none with `manual`, without a folder, and with `schedule` while it is being scanned; whether it is watched (`watching`: on, unavailable or off; empty while it is not known) and, if it can't be, why (`watchingNote`) | |
| `library` | `id` | that library, or none | |
| `libraryCount`, `defaultFolder` | nothing | how many libraries there are; the default folder's name, also while no library has it | |
| `titlesFingerprint` | `itemIds` | one value over the library each of these titles is in: another once one of them is in another library, or gone | |
| `items` with `ids` | up to 500 ids | the titles of these ids alone | |
| `createLibrary` | `name`, `kind`; optional `id`, `scanMode`, `scanInterval`, and a first folder as `volume` and `path` | the library; with a folder, its first scan has started | `LIBRARY_NAME`, `LIBRARY_NAME_TAKEN`, `LIBRARY_ID`, `LIBRARY_ID_TAKEN`, `LIBRARY_LIMIT`, `SCAN_INTERVAL`, `UNAVAILABLE`, `CATALOG_BUSY`, and a folder's refusals |
| `updateLibrary` | `id`, and any of `name`, `scanMode`, `scanInterval`; optional `fingerprint` | the library | `NOT_FOUND`, `LIBRARY_CHANGED`, `LIBRARY_NAME`, `LIBRARY_NAME_TAKEN`, `SCAN_INTERVAL`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `deleteLibrary` | `id`; optional `moveTitlesTo`, another library's id, `fingerprint`, `toFingerprint`, that library's, and `expectedTitles` | true | `NOT_FOUND`, `LIBRARY_CHANGED`, `LIBRARY_NOT_EMPTY`, `LIBRARY_ITSELF`, `LIBRARY_KIND`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `moveTitles` | `itemIds`, up to 500, and `library`; optional `fingerprint` and `titlesFingerprint` | how many titles moved, a series with its seasons and episodes counted once | `NOT_FOUND`, `LIBRARY_CHANGED`, `TITLES_CHANGED`, `LIBRARY_KIND`, `TITLE_NOT_MOVABLE`, `TOO_MANY`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `folderChoices` | optional `volume`, `path` and `forLibrary` | without a volume, the volumes by name. With one, that folder's folders by name, at most 500, how many more there are, and the way back as the folders above it. Each folder says whether `addLibraryFolder` would take it for that library, or without one for a new library, and if not, the code and the sentence. A hidden folder and a link that leads out of the volume are never answered | `NOT_FOUND`, `VOLUME_UNKNOWN`, `FOLDER_NOT_FOUND` |
| `addLibraryFolder` | `library`, `volume`, `path`; optional `moveTitles` and `fingerprint` | the library, and as `addedFolder` the folder it was given; a scan of it is started, with the trigger `folder`; where none can start, the folder is added all the same | `NOT_FOUND`, `LIBRARY_CHANGED`, `VOLUME_UNKNOWN`, `FOLDER_NOT_FOUND`, `FOLDER_TAKEN`, `FOLDER_NESTED`, `FOLDER_RESERVED`, `FOLDER_OUTSIDE`, `FOLDER_ARRIVALS`, `FOLDER_LIMIT`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `removeLibraryFolder` | `library`, `folder`; optional `fingerprint` | the library | `NOT_FOUND`, `LIBRARY_CHANGED`, `FOLDER_DEFAULT`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `Item.inLibrary` | | the library a title belongs to: its id and its name; none for an item of another type | |

`UNAVAILABLE` says that the catalog's database does not have the changes
libraries need yet; nothing is changed. `CATALOG_BUSY` says that other changes
held the same titles three times in a row; nothing is changed, and the call can
be made again. `updateItem` and `deleteItem` answer it too.

A folder answers its id, its name as the catalog writes it (`archive:/films`),
its volume and path, whether it is the default folder, whether it lies inside
the default folder (`insideDefault`: once taken out, a scan of the first
libraries looks there again), how many of the library's titles have their file
in it, and whether it could be reached at the last scan.

A library also answers, for a caller that asks before it changes something:

- `fingerprint`: another once its name, its kind, its scan mode, its interval
  or one of its folders changes, the same while titles come and go and scans
  run; and `unchangedSince`, whether it still has the one given;
- `folderNames`, its folders by their names, and `folder`, the one of an id or
  of a name, the letters' case included;
- `deletion`, with an optional `moveTitlesTo`: whether `deleteLibrary` would
  delete it so (`canDelete`), if not the refusal's sentence (`reason`), else
  the library its titles go to (`to`), and whether the default folder is no
  library's then (`freesDefaultFolder`).

A change that is given a `fingerprint`, a `toFingerprint`, `expectedTitles` or
a `titlesFingerprint` is made only while each still fits: else it is refused,
with `TITLES_CHANGED` for the last and `LIBRARY_CHANGED` for the others, and
nothing changes. Without them it is made to the library as it is; an empty one
fits nothing. `LIBRARY_ITSELF` says that a library that holds nothing was to
give its titles to itself; one that holds any answers `LIBRARY_NOT_EMPTY`
then.

### Storages for titles

Built with L.C20 to L.C22, since v0.8.0, and with L.C27 and L.C31, in no release
yet. Proposed are
`giveUpStorage` (L.C30) and the field `originals` (L.C26).

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `storages` | nothing | every storage: its fields, its state and since when, its size, what is free and what is promised, and how many movies, series and episodes lie on it; where `finishedTo` names a storage, as `toGo` how many are still to go, and as `notMoved` how many stay. With one storage, that one, without fields | |
| `addStorage` | `volume`; optional `leaveFree` | the storage, made and marked; it takes no new titles yet | `VOLUME_UNKNOWN`, `LAYOUT_LEGACY`, `STORAGE_IN_USE`, `STORAGE_MARKED`, `STORAGE_UNFIT`, `STORAGE_AWAY` where the first storage is away, `UNAVAILABLE` |
| `updateStorage` | `name`, and any of `newTitles` (true), `leaveFree`, `whenFull`, `finishedTo`, and once L.C26 is built `originals` | the storage | `NOT_FOUND`, `STORAGE_AWAY`, `STORAGE_PASSES_ON`, `CATALOG_BUSY`, `UNAVAILABLE` |
| `Storage.passPlan` | `to` | what `updateStorage` with this `finishedTo` would have go, and it changes nothing: `to`, the titles, the size on record, what is free there, and `fits`. None without `to`, with `stay` and with one storage | `NOT_FOUND`, `STORAGE_PASSES_ON` |
| `removeStorage` | `name` | true | `NOT_FOUND`, `STORAGE_HOLDS_TITLES`, `STORAGE_AWAY`, `UNAVAILABLE` |
| `takePlace` | what the file is: `kind` (`MOVIE`, `SERIES`, `EPISODE`, `TRACK`), or `itemId` for a file of a title the catalog holds; `use` (`NEW`, `REPLACE`, `EXTRA`) and `bytes`; optional `promise`, false to ask alone, and `renew`, a place's id | the place: its `id`, its `storage`, and `folder`, where the file goes, and `folderName`, the same as a name; or `waits`, `NO_ROOM` or `STORAGE_AWAY`, and no folder. Without a promise it has no id. With one storage, `folder` and `folderName` alone | `NOT_FOUND`, `BAD_INPUT` |
| `giveUpStorage` | `name`, and `titles`, how many lose their files, as `storages` said it | how many titles lost their files, once L.C30 is built | `NOT_FOUND`, `STORAGE_CONNECTED`, `TITLES_CHANGED`, `UNAVAILABLE` |
| `moveTitle` | `itemId`, `storage` | the moves, of a series with its episodes'; a title that is on its way there already has the move it had, and one that lies there has none | `NOT_FOUND`, `STORAGE_AWAY`, `CATALOG_BUSY`, `UNAVAILABLE`, `STORAGE_FULL` where the title could not lie there were the storage empty, `STORAGE_PASSES_ON` |
| `movePlan` | `itemId`, `storage` | what `moveTitle` would do, and it changes nothing: the title, `from`, none where what would move lies on more than one storage, `to`, the size on record, and how many episodes would move | as `moveTitle` |
| `endMove` | `itemId` | true: the title's moves that were not switched yet end, a series' with its episodes', and their copies are deleted | `NOT_FOUND` where there is none, `CATALOG_BUSY`, `UNAVAILABLE` |
| `storageMoves` | optional `itemId`, `storage`, `state`; `first`, 50 and at most 200, and `after` | the moves, the one ordered first first, with their `total`: title, `from`, `to`, `state`, `reason` and the same in words as `waitsFor`, `file`, since when, size, how much is copied and read back and in words as `done`, who ordered it, and until when the old folder stays. Asked with `itemId` and `storage` also `state`, where the title's way to that storage stands, of a series with its episodes, and `over`, why none goes on: `ended`, `removed`. A move `finishedTo` ordered has nobody who ordered it. With the state `TO_GO`, the titles still to go, which have no move | `NOT_FOUND`, `BAD_CURSOR` |
| `relocateVolume` | `name`, `place` | how many records will be rewritten at the next start, once L.C44 is built | `VOLUME_UNKNOWN`, `BAD_INPUT` |
| `Item.storage` | | the name of the title's storage; none with one storage | |

`takePlace` is for admins and for the service accounts that may hand files
over; the others are for admins alone. `POST /api/ingest`, `replaceSource` and
`addExtra` take a path in the folder of its kind on any storage, and refuse one
on another storage than the title's with `STORAGE_OTHER`. What changes or checks a
title's files, `attachSubtitle`, `removeSubtitle` and `validateItem` too, answers
`STORAGE_AWAY` while its storage is away.

### Scans

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `scanLibrary` | `id` | the scan of that library that has started, with the scope `full`; or the one that was running | `NOT_FOUND` |
| `scanLibraries` | optional `ids`; without them every library | the scans, one for each library, as `scanLibrary` answers them | `NOT_FOUND` |
| `triggerScan` | as today | as today, one scan job: it starts a scan of every library and answers the first by the libraries' names; on an install without a library, the scan that makes the first libraries | as today |
| `scans` | optional `library`; `by`: `admin`, `schedule`, `watch`; `state`: `running`, `done`, `failed`; `changes`, true for the scans that added, changed, lost or passed over a file; `sort`: `when`, `added`, `changed`, `gone`, `passed`, `took`; `descending`; `first`, `after` | a page of scans, the newest first when no sort is given; `by: admin` has the scans after a folder was added too, `schedule` the nightly ones, `watch` those after the service started; one the platform started is in none of the three | `BAD_CURSOR`, `UNAVAILABLE` |
| `scanJob` | `id` | as today, with the scan's library, scope, trigger, `startedBy`, the four counts, how many files it did not list, and as `took` how long it ran, “42 s”, from a minute on “3 min”, in whole units, none while it runs | |
| `scanFiles` | `scan`; optional `show`: `added`, `changed`, `gone`, `passed`; `search`, words in a file's path; `first`, `after` | a page of the scan's files by path: the folder of the library, none for the default folder, the path inside it, as `file` that path as the CSV writes it, what happened, the kind and the reason, and the title it belongs to. A folder passed over is an entry whose path is the folder's name | `NOT_FOUND`, `BAD_CURSOR` |
| `GET /api/manage/scans/{id}/files.csv` | `show` and `search`, as `scanFiles` | every file they match, as CSV in UTF-8 with a header row: `file`, `what_happened`, `kind`, `reason`, `title`, `id`; `file` is the path, after the folder's name for a file of an added folder (`archive:/films/Big Buck Bunny (2008).mkv`); named after when it was made, `scan-2026-11-15T1343Z.csv` | 404 |
| `scanJobs` | as today | as today | |

A title's file answers `missingSince`. `items`, and the console's paged list
of titles, take `missing`, true for the titles whose file is gone.

### Details beside the files

| Operation | Answers |
|---|---|
| `Item.sidecarFiles` | the files beside a title that the catalog read: for each its role, its path, when it was read, and, for one that could not be read, why |
| a field's source | `FILES` for a field a file gave, among the sources the console's chapter sets out |
| a picture's source | `FILES` for a picture a file gave, among the choices the console's chapter sets out |

### Collections

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `collections` | optional `search`, words in a name; `by`: `catalog`, `hand`; `sort`: `name`, `titles`, `changed`; `descending`; `first`, `after` | a page of collections, by name when no sort is given: id, name, description, made by, the number of its titles, when it last changed | `BAD_CURSOR` |
| `collection` | `id` | the collection with its titles in order, or none | |
| `createCollection` | `name`; optional `description` | the collection, made by `hand` | `COLLECTION_NAME`, `COLLECTION_NAME_TAKEN`, `COLLECTION_DESCRIPTION`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `updateCollection` | `id`, and `name` or `description`, an empty one for none; optional `fingerprint` | the collection | `NOT_FOUND`, `COLLECTION_CHANGED`, `COLLECTION_NAME`, `COLLECTION_NAME_TAKEN`, `COLLECTION_DESCRIPTION`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `addToCollection` | `id`, `itemIds`; optional `fingerprint` | the collection, the titles at the end of its order, one that is in it already staying where it is; as `added`, how many it added | `NOT_FOUND`, `COLLECTION_CHANGED`, `COLLECTION_TITLE_KIND`, `COLLECTION_LIMIT`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `removeFromCollection` | `id`, `itemId`; optional `fingerprint` | the collection | `NOT_FOUND`, also for a title that is not in it, `COLLECTION_CHANGED`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `moveInCollection` | `id`, `itemId`, `position`, 1 for the first; optional `fingerprint` | the collection, the title at that place; a place past an end is that end | `NOT_FOUND`, also for a title that is not in it, `COLLECTION_CHANGED`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `releaseCollection` | `id`; optional `fingerprint` | the collection, made by `catalog` again | `NOT_FOUND`, `COLLECTION_CHANGED`, `COLLECTION_NO_SERIES`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `deleteCollection` | `id`; optional `fingerprint` | true; its titles stay | `NOT_FOUND`, `COLLECTION_CHANGED`, `UNAVAILABLE`, `CATALOG_BUSY` |
| `Item.collections` | | the collections a title is in, by name | |
| `GET /api/artwork/collection/{collectionId}/{kind}` | `kind`: `poster` or `backdrop`; a bearer or a stream token, as a title's artwork | the picture, cached as a title's is; 404 without one, and to a person who may see fewer than two of the collection's titles. An admin without a rating cap or a library limit is given it whatever the collection holds | |

A collection also answers `fingerprint`, another once its name, its
description, who made it, or its titles or their order change, and
`unchangedSince`, whether it still has the one given. The number of titles an
answer gives, the titles in their order and the fingerprint are of one read of
the collection; a title that is deleted from the catalog while the answer is
made can be missing from the list. A change that is given a `fingerprint` is
made only while it still fits: else it is refused with
`COLLECTION_CHANGED`, and nothing changes. On a catalog whose database does not
have the changes collections need yet, `collections` answers none and every
change is refused with `UNAVAILABLE`. `CATALOG_BUSY` says that other changes
held the collection or its titles three times in a row; nothing is changed, and
the call can be made again.

A collection's pictures are chosen, uploaded and given back as a title's are
([the catalog console](./console.md), section Pictures).

### A title as one file

| Operation | Takes | Answers | Refuses with |
|---|---|---|---|
| `exportOptions` | `itemId`, a movie's or an episode's; once L.C18 is built, a season's or a series' too | the title the file is of (for an episode another's file covers, that file's first episode); the file's name without its extension; for the package and for the original, whether it can be had, if not why, and its size; for the package also its picture, as “1920 × 800 HEVC HDR10”, and how many audio tracks, subtitles and chapters go into the file; and what the package lacks against the original, in the deletion gate's names, or none where the library keeps no record of the title. For a season or a series: the archive's name without its extension; for the package and for the original, how many episodes go in and their size in all; and `episodes`, in the archive's order, each its season and number, its title, its path in the archive, and for the package and for the original whether it can be had, if not why, and its size | `NOT_FOUND`; `EXPORT_NOT_ONE_FILE` for a season or a series until L.C18 is built |
| `requestExport` | `itemId`; optional `source`: `package`, the default, or `original` | a link to the route below with a ticket, and when the ticket ends: it starts one download, within 60 seconds | as the route |
| `GET /api/manage/export/{itemId}` | an admin's bearer, or `ticket`; optional `source` | for `package`: 200, `Content-Type: video/x-matroska`, `Content-Disposition: attachment` with the file's name, no length, no ranges, `Cache-Control: no-store`. For `original`: the file with its length and byte ranges. Once L.C18 is built, for a season's or a series' id, from either source: 200, `Content-Type: application/zip`, `Content-Disposition: attachment` with the archive's name, no length, no ranges, `Cache-Control: no-store`, the archive of section A show as one archive | 401 without a bearer or a good ticket; 403 for someone who is no admin; 404 `NOT_FOUND`; 400 `EXPORT_NOT_ONE_FILE`, for a season or a series until L.C18 is built; 409 `EXPORT_NO_PACKAGE`, `EXPORT_NO_ORIGINAL`, `EXPORT_PACKAGE_INCOMPLETE`, and for a season or a series `EXPORT_NO_EPISODE`; 429 `EXPORT_BUSY`, with `Retry-After: 60`; 503 `EXPORT_UNAVAILABLE` |

A refusal of the route is JSON: `{"error": "…", "code": "…"}`, the sentence
and the code. A season's or a series' export is one call: katalog-manager,
not its caller, walks the episodes, so that `zae`, or a script, takes a whole
show with the one call it takes a movie with.

### The read side

katalog-api, behind the bearer, under `/api/v1`:

| Route | Takes | Answers |
|---|---|---|
| `GET /api/v1/collections` | `limit`, 50 when left out and 200 at most; `offset` | `collections`, by name, each with `id`, `name`, `count`, `has_poster`, `has_backdrop`; `total`, `limit`, `offset` |
| `GET /api/v1/collections/{id}` | | `id`, `name`, `description`, `count`, `has_poster`, `has_backdrop`, and `items`, its titles in order, each as a list answers a title; 404 for a collection the person may not see two titles of |
| `GET /api/v1/items/{id}` with `include=collections` | | `collections`: for each `id`, `name`, `count`, `position` |

Each answers for the person who asks: what their libraries and their rating
cap leave out is left out, and counted out. How the read side learns a
person's libraries, the claim `libraries` and the parameter of the same name,
and how every route there is today is held to them, is the people chapter's
([people](../portal/people.md), change P.C5); it rests on each title's library,
which this chapter gives the catalog.

chino-api, for the apps:

| Route | Answers |
|---|---|
| `GET /api/v1/collections` | as katalog-api answers it for the signed-in person, each collection with `poster_url` and `backdrop_url` where it has the picture |
| `GET /api/v1/collections/{id}` | as katalog-api answers it; its titles carry what a list's titles carry today, the poster's address and when the person watched them |
| `GET /api/v1/collections/{id}/poster`, `/backdrop` | the picture, beside a title's artwork routes and with the same sign-in |
| `GET /api/v1/items/{id}` | as today, with `collections` |

### The resource

| Field | Type | Default | Meaning |
|---|---|---|---|
| `spec.storage.libraryVolumes` | a list, 8 at most | empty | further volumes the catalog may keep folders on |
| `spec.storage.libraryVolumes[].name` | string | none | the volume's name, as a folder is written with it: `archive:/films` |
| `spec.storage.libraryVolumes[].claimName` | string | none | a claim in the platform's namespace; the chart makes none |

The chart's value is `storage.libraryVolumes`. The status condition
`LibraryVolumes` is true with the reason `Mounted` when every volume named is
mounted, and false with the reason `ClaimNotFound`, naming the claims, when
one is not there.

### The CLI

What an admin does with the libraries can be done with `zae` too
([ADR-0025](../../docs/adr/0025-every-face-offers-what-it-is-meant-to.md)).
katalog-manager declares the commands in its capability descriptor, named
`catalog`, as [Running the platform](../portal/operations.md#commands-from-a-terminal)
sets out, beside those of [the catalog console](./console.md#from-a-terminal),
each once the change it rests on is built. Each calls `/api/manage/query`,
or the export's route, with the admin's bearer, and prints what its `output`
declares, in the words of the section Words.

| Command | Does | Calls |
|---|---|---|
| `zae catalog libraries` | once L.C3 is built: lists the libraries: name, id, kind, the number of titles, how it is scanned, its last scan, and its folders | `libraries` |
| `zae catalog find <words>` | lists the titles whose name holds the words, 50 at a time: id, type, year, title, and once L.C3 is built their library | `items` with `search`; `titles` once K.C3 is built |
| `zae catalog libraries add-folder <library> <volume> <path>` | once L.C5 is built: adds the folder to the library, named by its id; `--move-titles` moves the titles already taken in from it, out of the library each is in. Asks first, with the library its plan reads, and sends that library's `fingerprint` back | `addLibraryFolder`; the plan `library` |
| `zae catalog export options <id>` | once L.C17 is built: what can be had of a movie or an episode, as the console's dialog says it: from its package and from its original, whether each can be had, why not, and its size; the file's name; what goes into the file, and what the package lacks against the original. Of a season or a series: the archive's name, how many episodes go in from each and their size in all, and each episode with its path in the archive, and why one is left out | `exportOptions` |
| `zae catalog export <id>` | once L.C17 is built: writes a movie or an episode as one file, and a season or a series as one archive of its episodes' files (section A show as one archive); `--source original` takes the originals, `package` being the default. The file goes to `--output`: a file, or a folder where it takes the name the catalog gives it; on a terminal without `--output`, into the current folder under that name. It is written to a name ending `.part`, renamed once the answer ended whole, and never over a file that is there unless `--force` says so, as every file a declared command writes is ([how zae runs a declared command](../portal/operations.md#how-zae-runs-a-declared-command)) | `GET /api/manage/export/{itemId}`, with the admin's bearer |
| `zae catalog storages` | lists the storages: name, new titles, state, size, free, promised, leaves free, when full, finished titles, to go, not moved, once L.C26 is built originals, titles | `storages` |
| `zae catalog storages add <volume>` | makes a mounted volume a storage; asks first | `addStorage` |
| `zae catalog storages set <name>` | changes what it is given of `--new-titles`, `--leave-free`, `--when-full`, `--finished-to` and, once L.C26 is built, `--originals`; asks first, with the storage as it is, and with `--finished-to` what would go | `updateStorage`; the plan `storage` with `passPlan` |
| `zae catalog storages remove <name>` | takes a storage out that no title lies on; asks first | `removeStorage` |
| `zae catalog storages move <id> <storage>` | moves a movie, an episode or a series; asks first, with the title, its size and where it lies; `--wait` follows it until all of it lies there, and ends with exit code 1 where it stays, was ended or was removed. Open to automations | `moveTitle`; the plan `movePlan`; `--wait` reads `storageMoves` |
| `zae catalog storages end-move <id>` | ends a move that was not switched yet, of a series its episodes' with it; asks first | `endMove` |
| `zae catalog storages moves` | lists the moves: title, id, from, to, state, waits for, size, done, file; `--item`, `--storage`, `--state`, which with `to-go` lists the titles still to go. Open to automations | `storageMoves` |
| `zae catalog volumes relocate <name> <place>` | once L.C44 is built: notes that katalog-manager will have the volume at another place from its next start; asks first, with the number of records | `relocateVolume` |

`zae catalog export` is declared, as every other command, and not compiled
in: one call takes a whole show, as katalog-manager walks its episodes
itself, so `zae` writes one file of any title, as a declared command does. It
declares its call's `timeout` as 10 minutes, which for a file is how long the
answer may go without a byte, as a join's first bytes can take a while to
come.

`zae setup scan` stays as it is and scans every library. The exit codes are
the CLI's contract: 0 done; 1 the catalog refused, or a download broke off; 2
usage; 3 this instance's catalog has no such operation; 4 the instance could
not be reached; 5 the bearer is missing or is no admin's.

## Changes

Every difference between the section As built and the target is one change in
the table. A change names where it is built, what is there today and the
target, with the section that sets it out; it is built as its row says, and
nothing else changes with it. Each change starts as proposed. A target that
starts with “Recommended” holds a choice that is the owner's, and names the
other choice last.

| No. | Change | Where | Today | Target | Status |
|---|---|---|---|---|---|
| L.C1 | Libraries in the catalog | Server | the catalog keeps one set of titles: nothing says that a title belongs to a part of it | katalog-manager keeps libraries and their folders, and each movie, series, season and episode its library (sections Libraries and What the catalog keeps). A library has an id a token can name, which never changes. At its first start on a catalog that holds titles it makes the first libraries, “Movies” (`movies`) and “Shows” (`shows`), on the default folder, each only if the catalog holds a title of its kind, with the scan mode `manual`, and puts every title into the one of its kind; nothing else of a title changes. From then on it makes the first library of a kind when a scan meets a file of that kind in the default folder and no library of that kind has it. katalog-api's database role may read the new tables | built |
| L.C2 | A library's kind says what a file is | Server | everywhere under the one scan root, a file under a folder named `series`, `tv`, `shows` or `tvshows`, or whose name numbers an episode, is an episode, and any other video a movie; a series is found by its name in the whole catalog | in the default folder as today; in any other folder the library's kind decides (section Folders, What a file is): every video in a movies library's folder is a movie; every video in a shows library's folder is an episode of the show its path names, and one whose name numbers no episode is passed over with `no-episode-number`. A series is found by its name within its library | built |
| L.C3 | Operations on libraries | Server | GraphQL has nothing for a library | katalog-manager offers admins `libraries`, `library`, `createLibrary`, `updateLibrary`, `deleteLibrary`, `moveTitles` and `Item.inLibrary`, as the section What the server offers sets them out, with the refusals of the section Words | built |
| L.C4 | Further volumes | Operator, Server | the chart mounts one claim, `media`, at `/var/lib/katalog`; the resource has no field for another; chino-stream opens an original only under one root | the resource's `spec.storage.libraryVolumes` lists up to 8 further volumes, each a `name` and the `claimName` of a claim that exists. The chart mounts each at `/var/lib/katalog-volumes/<name>` in every workload that mounts the media claim, read-only where that is read-only, and tells katalog-manager their names and paths in `LIBRARY_VOLUMES`. A claim that is not there is left out and named by the condition `LibraryVolumes`. chino-stream's `MEDIA_ROOT` takes several roots, separated as the live worker's are, and the chart gives both every mount (sections Folders, Volumes, and The resource) | built |
| L.C5 | Folders of a library | Server | the catalog scans the one folder its environment names; a file handed over, a title's new file, an extra's file and a removal's files are held to that media root | Recommended: katalog-manager offers `folderChoices`, `addLibraryFolder` and `removeLibraryFolder` (section What the server offers) under the rules of the section Folders. Wherever a path has to lie under the media root today, it has to lie in a library's folder. With the layout `v2` a folder lies inside the arrivals folder; a change of `library.layout` to `v2` is refused with `LAYOUT_FOLDERS` while a library has a folder outside the default folder, and at the change the folders inside the old default folder become the folders of the same paths inside the arrivals folder. The other choice is a folder on any volume with `v2` too, the packager copying an original across volumes, which needs room for it twice | built |
| L.C6 | A scan of a library, and the files it lists | Server | `triggerScan` walks the one root; a scan job keeps its status, when it ran and three counts, and names up to 1000 disc images and unlinked episodes once it has ended; nothing says what started it; two scans can run side by side; with the layout `legacy` every known file's title is marked changed at every scan; a file that is gone is not noticed | the sections Scans and What the server offers: `scanLibrary` and `scanLibraries` scan libraries, one scan of a library at a time, and `triggerScan` scans every library. A file is taken in once it has not changed for `scan.settle`. A scan job says its library, its scope, what started it and who, and counts and lists, while it runs, each file it added, found changed, found gone or passed over, with the kind and the sentence of the section Words, up to 100,000. A title whose file is gone is marked `missingSince` and never removed; nothing is marked in a folder that cannot be reached; a file met as it was recorded writes nothing. `scans`, `scanFiles` and the CSV answer them; scans are kept 90 days | built |
| L.C7 | Scans on a schedule | Server | a scan starts only when someone asks | Recommended: katalog-manager starts scans by itself, in one instance at a time: of a library with the scan mode `schedule`, `scanInterval` after its last full scan ended, and of one with `watch` every night at `scan.nightly`. A library made from an existing catalog starts with `manual`, any other with `watch`; on a new install, without a library, the catalog scans the default folder itself and makes the first libraries (sections Libraries and Scans). The other choice is `watch` for the libraries of an existing catalog too, which starts scanning an install that nobody asked to | built |
| L.C8 | Scans as files arrive | Server | nothing watches a folder | with the scan mode `watch`, katalog-manager has the file system report what arrives, changes and goes under the library's folders, waits until a reported file has been quiet for `scan.settle`, and scans the reported paths together, with the scope `changes`. It scans the library in full once when the service starts, and when reports were lost. Where a folder cannot be watched, or the limit of watches is reached, the library says `watching: unavailable` with the reason and is scanned in full at intervals instead, 1 hour or ten times as long as its last full scan took (section Scans, Watching; ADR-0021, To prove first) | built |
| L.C9 | Details read from the files beside a title | Server | the scanner takes in subtitle files beside a video and reads no other file; enrichment overwrites every field of a title that is not locked | Recommended: at a scan katalog-manager reads the details file of a movie, a show and an episode, as the section Details beside the files names them: title, original title, year, description, genres, rating and ids. A field a file gave has the source `FILES`; a file never changes a field kept by hand, and enrichment never changes a field a file gave. The catalog keeps what each file gave and lists the files in `Item.sidecarFiles`. `scan.sidecars` turns the reading off; it is on in a new install, and off in one that holds titles when it gets it, so that no title changes until an admin turns it on. No file beside a title is ever written, moved or deleted. It is built on the sources of a title's fields ([the catalog console](./console.md), change K.C6) | built |
| L.C10 | Pictures read from beside a title | Server | a title's poster and backdrop come from enrichment, or from a frame of the video; the catalog keeps no logo | katalog-manager takes a movie's and a show's poster and backdrop from the picture files the section Details beside the files names, a JPEG or a PNG of at most 25 MiB. The file's picture is the title's unless one is kept by hand, and enrichment and the pipeline's frame leave it; it has the source `FILES` among the title's choices. A file named `logo` is kept as a third kind, `logo`, read at the artwork route like the others; no app and no console view shows it | approved |
| L.C11 | An id in a details file settles the match | Server | enrichment searches the reference database by the title's cleaned name and year, unless the title already has its id | a `tmdb`, `imdb` or `tvdb` id a details file gives becomes the title's id. Enrichment takes the `tmdb` id as the match, or asks the reference database which title has the `imdb` or `tvdb` id, and never searches by name for such a title. Where the reference database knows none, the title keeps the file's details and counts as not found. An id that differs from the title's match replaces it and the title is matched again, unless an admin matched it by hand (section Details beside the files, Ids) | built |
| L.C12 | Collections kept by the catalog | Server | the catalog keeps no collection | katalog-manager keeps collections (sections Collections and What the catalog keeps): a name, a description, a poster and a backdrop, who made it, and up to 500 movies and series in an order. It offers admins `collections`, `collection`, `createCollection`, `updateCollection`, `addToCollection`, `removeFromCollection`, `moveInCollection`, `releaseCollection`, `deleteCollection` and `Item.collections`, and serves a collection's pictures at `/api/artwork/collection/{collectionId}/{kind}` | built |
| L.C13 | Collections made from enrichment | Server | enrichment reads a film's details from the reference database and takes nothing from them about the series of films it belongs to | enrichment keeps the id of a film's series of films with the film's ids, as `tmdb-collection`. When two or more films of the catalog share one, katalog-manager makes the collection, made by `catalog`, with the name, the description and the pictures the reference database gives the series, its films in the order of their release. It adds a film that joins later and deletes the collection when fewer than two of its films are left. One an admin changed is made by `hand` from then on, is never changed by enrichment, and gets no twin (section Collections). One an admin deleted does not come back: the catalog keeps the id of its series of films and makes no collection for it again. It fills the `collection` field of a title's record | built |
| L.C14 | Collections on the read side | Server | katalog-api has no route for a collection, and a title says nothing of one | katalog-api serves `GET /api/v1/collections` and `GET /api/v1/collections/{id}`, and with `include=collections` a title's `collections`, as the section What the server offers sets them out. A person is given a collection only when they may see two or more of its titles; its count and its titles are those they may see | built |
| L.C15 | Collections for the apps | Server | chino-api has no route for a collection | chino-api serves `GET /api/v1/collections`, `GET /api/v1/collections/{id}`, and a collection's `poster` and `backdrop` beside a title's artwork routes; a title's detail carries its `collections` (section What the server offers, The read side) | built |
| L.C16 | The media tool in the catalog's image | Images | katalog-manager's image holds its one program, on a base without a media tool | katalog-manager's image carries `ffmpeg`, the release the transcoder's and chino-stream's images pin. The service starts without it, and then refuses an export from a package with `EXPORT_UNAVAILABLE` | built |
| L.C17 | A title as one file | Server | a title's original can be read whole only while it exists, at a route no app calls and the platform does not publish; once it is retired, the title is its package's segments alone | Recommended: katalog-manager serves `GET /api/manage/export/{itemId}` to admins, by their bearer or by a ticket from `requestExport`. For `source=package` it joins the package into a Matroska file as it sends it, nothing encoded again, holding what the section Getting a title back as a file lists; for `source=original` it sends the original with byte ranges. `exportOptions` says what can be had and what the package lacks. Two joins run at a time, and a join that fails breaks the connection. The other choice is to join into the work folder first and serve the finished file: the file then has an index and the download a length and a resume, and it needs free room of the title's size and a wait before the first byte (ADR-0021, To prove first) | built |
| L.C18 | The library from the CLI | CLI, Server | the CLI starts a scan, `zae setup scan`, and does nothing else with the library | as the section What the server offers, The CLI sets them out: katalog-manager declares `zae catalog libraries`, `find` and `libraries add-folder` in its capability descriptor of version 2 ([Running the platform](../portal/operations.md), R.C23), each once the change it rests on is built; once L.C17 is built, katalog-manager exports a season or a series in one call, `GET /api/manage/export/{itemId}` answering the archive of section A show as one archive, walking the episodes itself, and `exportOptions` and `requestExport` take a season's or a series' id, with the refusal `EXPORT_NO_EPISODE`; it declares `zae catalog export` and `export options`, as every other command, none compiled in; with the texts of the section Words and the states of the section States (ADR-0025) (rewritten 2026-12-05 for ADR-0025 / design system 0.6.0; approved by the owner 2026-12-05) | approved |
| L.C19 | The documentation | Docs | there: `docs/self-hosting.md` describes the default folder, libraries and their folders, scans that start by themselves and the files read beside a title; `docs/operator.md` lists `storage.libraryVolumes` and the condition `LibraryVolumes`; `docs/extending/ingest.md` says a path lies in a library's folder. Missing: a title had back as a file | `docs/self-hosting.md` (First run, Getting content in) describes the default folder, libraries and their folders, scans that start by themselves, the files read beside a title and a title had back as a file; `docs/operator.md` lists `storage.libraryVolumes` and the condition `LibraryVolumes`; `docs/extending/ingest.md` says a path lies in a library's folder. Each says only what is built by then | approved |
| L.C20 | Storages for titles | Server | with `v2` every title's folder, the arrivals and the work folder are worked out from one root; a further volume can hold a library's folder with `legacy` alone; what is away is judged by whether a folder holds anything | section Storages, What a storage is: a mounted volume can be made a storage, with a mark, folders and an arrivals folder of its own; a title has its storage, empty for the first; one function gives a title's folders from it, and nothing else works one out; `storages`, `addStorage`, `updateStorage`, `removeStorage` and `Item.storage`. The migration adds, and rewrites no path. A test holds an installation with one storage to what it does today, file for file (ADR-0028) | built |
| L.C21 | Where a new title is kept | Server, Docs | every new title goes to the one place there is; an addon knows the arrivals folder by its path and asks nobody | Recommended: section Where a title is kept: `takePlace` names the folder; a new film, a new series and every new episode go to the storage for new titles, what belongs to a title to the title's own; an episode's folder may lie on another storage than its series'. Hand-overs and scans take files from every storage's arrivals. `docs/extending/ingest.md` says how an addon asks. The other choice is that an episode always follows its series, so that a running series goes on filling its storage | built |
| L.C22 | Room before a job starts | Server | nothing in the catalog or its workers compares what a title will need with what is free before it starts; the packager waits once a volume has run full under it | Recommended: section Room: each storage leaves some of it free; a place, a new title's first step and an encode again are given only where the room is there with what is promised counted; else they wait with `no-room`, and no attempt is counted; `whenFull` is `wait` until an admin names another storage. The other choice is that new titles go to the next storage by default | built |
| L.C23 | A storage that is away | Server, Operator | a mount that is empty or missing is told by its folder; one that hangs can hold what asks it; a deletion asks after the files of the whole catalog; the workers' clean-ups know one work folder | section A storage that is away: one place asks each storage; every row of its table holds, each with a test in which a storage is missing, empty, another one's, or does not answer; in katalog-manager, the analyzer, the transcoder and the packager; the operator updates katalog-manager by stopping the old instance before the new one starts. Released before a second storage can be made | built |
| L.C24 | Playback with a storage away | Server | chino-stream answers 502 for a read that fails and has no limit for one that hangs; the live worker does not start while one of its roots is missing | section A storage that is away, Playback: a limit on the reads that hang for each root, 503 with `storage-away`; the live worker starts with the roots that are there and looks for the others. Released before a second storage can be made | built |
| L.C25 | Further volumes measured and checked | Operator, Portal, Server | the hourly measuring knows the claims of the media, the databases, the backups and the event broker, and no further volume; a claim that one machine attaches is mounted like any other, and pods on other machines then do not start | section What is checked: the operator measures each volume of `spec.storage.libraryVolumes` into `status.storage.volumes[]`, by its name; the storage page and the alert A volume is almost full have each of them; the condition `LibraryVolumes` leaves out, with the reason `NotShared`, a claim that is `ReadWriteOnce` alone where the cluster has more than one machine for these workloads, and names a mounted claim that keeps a pod from starting; katalog-manager declares the three checks | proposed |
| L.C26 | Retiring originals on named storages | Server | `library.originals` holds for every title; the retire job knows the folders of one root | Recommended: section What a storage keeps: the field `originals` of a storage, `keep` for a further one until an admin says `as-set`; the job, the list, the replaced originals and the trash work on each storage by itself. Until this is built no original on a further storage is retired. The other choice is one setting for all, by which a small storage has its room back only if every storage's originals go | proposed |
| L.C27 | A title moved to another storage | Server, CLI | none | section Moving a title: `moveTitle`, `movePlan`, `endMove`, `storageMoves` and their commands, `storages move` and `storages moves` open to automations; copied, read back, switched in one transaction, the old folder deleted later; a title found on another storage after a restore. Tests hold a move broken off at each step and with either storage away; a title that plays through one; a title changed under one; a series whose episodes went first; and the switch against the catalog's schema: each column with a path is on the list, a path outside the title's folder stays, `filemodifiedat` and `missingsince` stay. First of the moves; the button is K.C38 (ADR-0029) | built |
| L.C28 | Storages from the CLI | CLI, Server | none | section The CLI: katalog-manager declares `zae catalog storages`, `storages add`, `storages set` and `storages remove`, after L.C20 to L.C24 (ADR-0025) | built |
| L.C29 | The format and the documentation with several storages | Docs, Server | the record's documentation and the tools that check and rebuild a library take one root, and an episode's folder for a part of its series' | `docs/library/record.md` and `docs/self-hosting.md` describe the mark, several roots, and a series' folder that holds episodes only; the tools of the schemas repository take several roots; `docs/operator.md` says what a claim has to offer, how a storage is replaced, and what to do while its server does not answer | proposed |
| L.C30 | A storage that is lost for good | Server, Catalog console, CLI | a title on a storage that is away can't be removed, not from the catalog alone either; a storage is taken out only when no title lies on it | Recommended: section A storage that is lost: `giveUpStorage`, `zae catalog storages give-up <name>` and a button on the view storages while it is away; its titles stay in the catalog as titles whose file is gone, with what people watched, and a new file is theirs anew. The other choice is that they are removed from the catalog, and with them what people watched of them | proposed |
| L.C31 | Finished titles that move by themselves | Server, CLI | none | section Finished titles that move by themselves, after L.C27: the field `finishedTo` of a storage, `stay` until an admin names another; when a title is finished; moves in turn, last in line for room; `--finished-to` and the titles still to go in `zae`. A test holds an installation with one storage to what it does today (ADR-0029) | built |
| L.C32 | A storage emptied and replaced while titles play | Server, CLI, Docs | the platform is stopped and the volume is copied by hand | section A storage that is emptied, after L.C31: `storages` says how many are still to go and how many stay, `storageMoves` why; `docs/operator.md` says the steps, for the first storage too (ADR-0029) | built |
| L.C33 | The titles' files checked again | Server | a new version is checked in full once; after that nothing reads all of a title's files but a retirement | section The titles' files checked again, after K.C38: `library.verify.again`, a number of days, 0 until an admin sets it; a title that fails is listed and nothing of it is deleted (ADR-0029) | built |
| L.C37 | One rule for a file's name | Server, Docs | a file is named between services by a full path in katalog-manager's container; the longest root that holds a path is worked out in each service by itself | section How a file is named: the form, the mount table `MEDIA_VOLUMES`, from a name to a path and back. zaentrum/schemas: `files/v1/names.json`, the examples, with `..`, a link that leads out, a volume that isn't mounted, a storage that is away, a file that is not there, other capitals, and a place that begins as another does. One small part in Go and one in Python, each held to every example. First of its package | built |
| L.C38 | The catalog names files by volume and path | Server | the workers' routes answer full paths and take them in reports; katalog-api reads full paths from the database and has no volume mounted | Recommended: the same section, after L.C37: katalog-manager and katalog-api answer names to who sends `Zaentrum-File-Names: 1`, and full paths otherwise; every report and every field that takes a path takes either form; the table `com_nalet_katalog_volumes`. Tests: each route with and without the header; with one storage and no header every answer is as before, byte for byte; a start with another place in the table is refused while records lie under the old one, and puts the line right where none does. The other choice is names in the catalog's records too: 17 columns are rewritten, and every query that compares paths with them, those that guard a deletion among them (ADR-0032) | built |
| L.C39 | The workers open files by their own mounts | Server | the analyzer, the transcoder and the packager use the path they are given, and look for the mark at the place katalog-manager named | the same section, after L.C37: each asks for names, turns them into paths by its own table, reads the mark at its own place, and reports in the form it was given. A volume it lacks: `waits_for=not-mounted:<name>`, without an attempt. Tests: each worker with the storage at another place than the catalog's; with an older catalog; with a volume left out | built |
| L.C40 | Playback opens files by its own mounts | Server | chino-stream opens the path katalog-api answers and passes it to the live worker, which refuses a request with a field it does not know | the same section, after L.C37: chino-stream asks for names, for packages, originals, subtitles, fonts and extras, and keeps what it keeps by file by the name with the volume; the live worker says `fileNames` in its status and is then sent names. Tests: both at places of their own; each with an older other side; two storages with the same path in them | built |
| L.C41 | A file is handed over by its name | Server, Docs | an addon and a person give the file's full path in katalog-manager's container, and `takePlace` answers the folder as one | the same section, after L.C38: `folderName` of `takePlace`; ingest, extras, `replaceSource` and `addExtra` take names, and full paths as today without an end. `docs/extending/ingest.md` and `extras.md` say how, with the table an addon needs; `ingest.md` has an example from asking to handing over. Tests: an addon with the storage at another place; one that knows full paths alone | built |
| L.C42 | The chart sets each mount table, and a test mounts at different places | Operator | the chart mounts every volume at the same place in every workload; an addon's chart is given the first claim alone | the same section, after L.C38 to L.C41: the chart sets `MEDIA_VOLUMES` in each workload from the values it mounts by; an addon's chart is given the further claims with their names. One test starts the platform with two storages, each service with both at places of its own, and takes a title on each from its arrival, by a hand-over, a scan and a replacement, to its first played segment, live and packaged, and to its removal. A second storage is not added to an installation before this has passed | built |
| L.C43 | Full paths between services end | Server | none | after L.C42 has been in a release, and no service of the platform has asked without the header for one release: a worker or chino-stream that does is answered 426 with the reason. Addons and people keep both forms | approved |
| L.C44 | The catalog's own mount places can change | Server, CLI | the database holds full paths in katalog-manager's container, so its mounts can't change, nor a backup be restored where they differ | the same section, With L.C44, after L.C38: `zae catalog volumes relocate`, and the paths and the place rewritten in one transaction. Tests: the list of columns against the schema; the times of the files kept; a start broken off; there and back | approved |
| L.C45 | Titles found by storage, age and size | Server, CLI | `titles` can't be asked for the titles of one storage, for those added so long ago or for those of a size, so a flow can't find what it would move | section Moving a title, From a flow: three more inputs of `titles` and of `zae catalog titles`: `storage`, a storage's name; `addedDaysAgo`, the titles added at least so many days ago; `leastBytes`, those whose original and package hold at least so much together. After L.C27 (ADR-0029) | proposed |
| L.C46 | A sort title by hand keeps two shows apart | Server | a show is also found by the name of its latest match; after a wrong match corrected by title and sort title alone, the folder of the show it was mistaken for is filed under it | section Who wins: a show whose sort title is by hand is found by that and by the name the scan made it under, not by its match's. Tests: a show so corrected and the other's folder, in the default folder and in an added one; a sort title by hand equal to the file's still finds the show | approved |

## States

No screen is specified here; the console's states are in
[the catalog console](./console.md). These are the states of the things this
chapter adds, as the server answers them, and of the commands.

### A library, a folder, a file

| Of | State | When | What the server answers |
|---|---|---|---|
| a library | not scanned yet | no scan of it has ended | no last scan |
| a library | being scanned | a scan of it runs | the scan that runs; a scan asked for answers it |
| a library | watched | its mode is `watch` and every folder can be watched | `watching` |
| a library | not watched | its mode is `watch` and a folder cannot be watched, or reports were lost a moment ago | `watching: unavailable` and the reason; it is scanned at intervals |
| a library | not watched, by its mode | its mode is `schedule` or `manual` | `watching: off` |
| a folder | reachable | the last scan walked it | |
| a folder | unavailable | the last scan could not reach it, or its volume is not mounted | since when, and why; nothing in it is marked gone |
| a title's file | there | the last full scan met it | |
| a title's file | gone | a full scan did not meet it | `missingSince`; the title stays |
| a storage | connected, nearly full, full, away | as the section A storage that is away says | `connected`, `nearly-full`, `full`, `away`, and since when |
| a title's step or a place | waiting | its storage has no room, or is away | `no-room`, `storage-away`; no attempt is counted |
| a title's step | waiting | its worker does not have the volume mounted | `not-mounted` and the volume's name; no attempt is counted |
| a title's move | waiting, copying, checking, moved, stays | as the section Moving a title says | `waiting`, `copying`, `checking`, `moved`, `stays`, with what for or why, and since when |
| a title still to go | to go | its storage's `finishedTo` has it go, once it is finished and its turn comes | with the state `TO_GO` asked for: `to go`; no move |

### A scan

| State | When | What the scan job says |
|---|---|---|
| `running` | from its start | its counts and its files so far |
| `done` | the walk ended | its counts and its files; a folder it could not reach is among the files passed over |
| `failed` | the service restarted while it ran; its scanner said nothing for 15 minutes; or the walk itself failed | the error, in today's words |
| not kept any more | 90 days after it ended, unless it is among its library's last 20 | `scanJob` answers none |

### A collection

| State | When | What follows |
|---|---|---|
| made by the catalog | two or more films of one series of films are in the catalog | enrichment keeps its name, description, pictures and films |
| made by hand | an admin made it, or changed one the catalog made | enrichment leaves it |
| not given to a person | they may see fewer than two of its titles | the read side leaves it out, and answers 404 for its id |
| gone | made by the catalog, and fewer than two of its films are left; or an admin deleted it | its titles stay; one of a series of films that an admin deleted is not made again |

### An export

| State | When | What the caller gets |
|---|---|---|
| refused | before the first byte | the status, the code and the sentence of the section Words |
| sending | the join runs | the file's bytes, as they are joined |
| ended whole | the join ended | the answer ends |
| broken off | the join failed, the reader took nothing for 5 minutes, or the service stopped | the connection breaks; the answer does not end |
| given up | the caller went away | the join is stopped at once |
| an episode left out | a season's or a series' archive: the episode can't be had from the source asked for, as its turn comes | nothing of it; its line in `not exported.txt`, the archive's last entry; the archive goes on |

### The commands

| Command | State | What it prints | Exit |
|---|---|---|---|
| `zae catalog libraries` | no library yet | the line for an install without a library | 0 |
| `zae catalog find` | nothing matches | the line for no match | 0 |
| `zae catalog libraries add-folder` | the catalog refuses the folder | the catalog's sentence, as for every declared command | 1 |
| `zae catalog libraries add-folder` | no library has that id | the catalog's sentence for a library that is not there; nothing is asked or sent | 1 |
| `zae catalog libraries set`, `remove`, `remove-folder`, `zae catalog move` | no library has that id, or it has no such folder | the same, or the line for a folder it does not have; nothing is asked or sent | 1 |
| `zae catalog libraries remove` | the library can't be deleted so | what its plan read, and “refused:” with the catalog's sentence; no id is asked for and nothing is sent | 1 |
| `zae catalog libraries set`, `remove`, `add-folder`, `remove-folder`, `zae catalog move` | the library was changed after the plan was read | the catalog's sentence; nothing changed | 1 |
| `zae catalog libraries remove` | the number of its titles, or the library they move to, was changed after the plan was read | the same | 1 |
| `zae catalog move` | one of the titles was moved, or is gone, after the plan was read | the catalog's sentence for titles that were moved; nothing changed | 1 |
| `zae catalog libraries set`, `zae catalog move` | it is so already | “nothing to change” | 0 |
| `zae catalog libraries add-folder` | no terminal and no `--yes` | the line that asks for `--yes`; nothing is written | 2 |
| `zae catalog scan` | a library named is being scanned | that library's running scan; no other is started for it | 0 |
| `zae catalog scan` | no library has an id named | the catalog's sentence for a library that is not there; no scan is started | 1 |
| `zae catalog scan` | no library yet | the line for no scan; the scan that makes the first libraries is `zae setup scan`'s | 0 |
| `zae catalog scans` | nothing matches | the line for no scan | 0 |
| `zae catalog scans files`, `scans csv` | no scan has that id | the catalog's sentence for a scan that is not there; nothing is written | 1 |
| `zae catalog export` | the catalog refuses | the catalog's sentence, as for every declared command | 1 |
| `zae catalog export` | the file is there already | the line that names `--force`; nothing is written | 2 |
| `zae catalog export` | the download broke off | the line for a download that broke off; the `.part` file is deleted | 1 |
| `zae catalog export` | a season or a series, some episodes left out | the archive is written, `not exported.txt` in it naming them | 0 |
| `zae catalog export` | a season or a series, no episode can be had | the catalog's sentence for it; nothing is written | 1 |
| `zae catalog export options` | a season or a series | the archive's line, then a row for each episode, one left out with why | 0 |
| every command | the instance can't be reached | zae's line for an instance it could not reach, as its other commands print it | 4 |
| every command | the bearer is missing or no admin's | zae's line for a refused bearer | 5 |
| every command | the instance's catalog is older than this chapter | `zae`'s line for a command the instance doesn't declare | 3 |

## Words

Every text this chapter adds. The console's words are in
[the catalog console](./console.md). A sentence the server answers is a
sentence with a full stop, true on every installation; what stands in “…”
inside one is filled in.

### Names the catalog gives

| Where | Text |
|---|---|
| The first libraries | “Movies”, with the id `movies` · “Shows”, with the id `shows` · with a number when the name or the id is taken: “Movies 2”, `movies-2` |
| A folder, as the catalog writes it | `media:/media` · `archive:/films` |
| What started a scan, `startedBy` | for `admin` the person's name, “Alex Urban” · `schedule`: “the schedule” · `watch`: “a file change” · `nightly`: “the nightly scan” · `service`: “the platform” · `startup`: “the catalog, after it started” · `folder`: “a new folder” |

### A scan's files

| What happened | Kind | The reason |
|---|---|---|
| added | `added` | “Taken in as “Big Buck Bunny”.” |
| changed | `changed` | “The file changed since it was taken in.” |
| changed | `back` | “The file is back.” |
| changed | `moved` | “The file moved here from “/media/old/Big Buck Bunny (2008).mkv”.” |
| gone | `gone` | “The file is no longer in its folder. The title stays in the catalog.” |
| passed over | `still-changing` | “The file is still being written. The next scan takes it in.” |
| passed over | `unsupported` | “This is a disc image. Convert it to a single video file.” |
| passed over | `not-linked` | “Episode 4 has a file of its own, so this file was not linked to it.” · “Another file covers episode 4 already.” |
| passed over | `no-episode-number` | “The file's name numbers no episode. Name it like “Pioneer One S01E02”.” |
| passed over | `unreadable` | “The file can't be read. Check who may read it.” |
| passed over | `copy` | “This is a copy of a file the library already has.” |
| passed over | `already-held` | “The library already holds this title and no longer keeps this file. To give the title a better file, replace its file.” |
| passed over | `superseded` | “Another file took this one's place as its title's file.” |
| passed over | `extra-unplaced` | “This looks like an extra, but its folder holds more than one title.” |
| passed over | `details-unreadable` | “The details file can't be read. It has to be XML that starts with movie, tvshow or episodedetails.” |
| passed over | `picture-unreadable` | “The picture is not a JPEG or a PNG of 25 MiB or less.” |
| passed over | `folder-unavailable` | “The folder can't be reached. Nothing in it was marked as gone.” |
| passed over | `other-storage` | “The link leads to another storage.” |
| passed over | `wrong-storage` | “This title is kept on the storage “fast”. Put the file into its folder “{folder}”.” · “The storage “fast” is away. Nothing was changed.” |
| passed over | `replacing` | “This file waits to replace the file of a title.” |

### Why a library is not watched

| When | `watchingNote` |
|---|---|
| the file system does not report changes | “The storage of media:/films doesn't report changes. The library is scanned at intervals instead.”, with the folder as the library's page writes it, or “the default folder” |
| the limit of watches is reached | “The system can't watch this many folders. The library is scanned at intervals instead.” |
| reports were lost, until the folders are watched anew | “Reports of changes were lost. The library is scanned at intervals instead.” |
| a folder is not there, or its volume is not mounted | “A folder can't be reached. The library is scanned at intervals instead.” |

### Why a folder is unavailable

| When | The note |
|---|---|
| its volume is not mounted | “The volume “archive” is not mounted.” |
| it is not there or cannot be read | “The folder can't be reached.” |
| it holds no file but hidden ones, and the catalog knows files in it | “The folder is empty, but the catalog knows files in it.” |

### Refusals

| Code | The sentence |
|---|---|
| `NOT_FOUND` | as today |
| `LIBRARY_NAME` | “Give the library a name of 1 to 60 characters.” |
| `LIBRARY_NAME_TAKEN` | “A library with this name already exists. Choose another name.” |
| `LIBRARY_ID` | “A library's id has 1 to 32 lowercase letters, digits and hyphens, and starts with a letter.” |
| `LIBRARY_ID_TAKEN` | “This id is in use, or was a deleted library's. Choose another id.” |
| `LIBRARY_LIMIT` | “The catalog keeps 50 libraries at most.” |
| `LIBRARY_NOT_EMPTY` | “This library still holds titles. Move them to another library of its kind first.” · where it counts no title, but holds episodes whose series is not there: “This library still holds seasons or episodes without their series. Name another library of its kind that they move to.” |
| `LIBRARY_ITSELF` | “A library's titles can't move to the library itself. Choose another one of its kind.” |
| `LIBRARY_KIND` | “Movies go into a movies library, and shows into a shows library.” |
| `LIBRARY_CHANGED` | “This library was changed meanwhile. Nothing was changed now. Look at it again.” |
| `TITLES_CHANGED` | “These titles were moved meanwhile. Nothing was changed now. Look at them again.” |
| `TITLE_NOT_MOVABLE` | “An episode moves with its series. Move the series.” |
| `TOO_MANY` | “Move 500 titles at most at a time.” |
| `UNAVAILABLE` | “The catalog's libraries can't be changed until its database is updated.” · of a collection: “The catalog's collections can't be changed until its database is updated.” |
| `CATALOG_BUSY` | “The catalog is busy. Nothing was changed. Try again.” |
| `SCAN_INTERVAL` | “Use an interval from 1 minute to 7 days.” |
| `VOLUME_UNKNOWN` | “No volume with this name is mounted.” |
| `FOLDER_NOT_FOUND` | “This folder isn't there. Choose another one.” |
| `FOLDER_TAKEN` | “This folder is already in a library.” |
| `FOLDER_NESTED` | “This folder holds, or lies inside, a folder of the library “Kids”. Choose a folder beside it.” |
| `FOLDER_RESERVED` | “The platform keeps its own files here. Choose a folder that holds only movies or shows.” |
| `FOLDER_OUTSIDE` | “This folder leads out of its volume. Choose a folder inside the volume.” |
| `FOLDER_ARRIVALS` | “With the library layout, files arrive in one folder. Choose a folder inside it.” |
| `FOLDER_LIMIT` | “A library has 20 folders at most.” |
| `FOLDER_DEFAULT` | “A first library keeps the default folder. Delete the library instead, once it is empty.” |
| `LAYOUT_FOLDERS` | “The library layout takes files from the arrivals folder alone. Take these folders out of their libraries first: “archive:/films”.” |
| `LAYOUT_LEGACY` | “Storages need the library layout v2.” |
| `STORAGE_IN_USE` | “The volume holds a library's folder or files of titles.” |
| `STORAGE_MARKED` | “The volume is a storage of another platform.” |
| `STORAGE_UNFIT` | “The volume can't be a storage: it can't be written to.” · “The volume can't be a storage: a file can't be renamed on it.” · “The volume can't be a storage: it doesn't tell capitals from small letters.” |
| `STORAGE_HOLDS_TITLES` | “12 titles lie on this storage.” · “1 title lies on this storage.” |
| `STORAGE_AWAY` | “The storage “fast” is away. Nothing was changed.” · “The storage “fast” is away. The title keeps its file. The new file may lie at “{path}” too.” · “The storage of this title is away.” |
| `FILE_NAME` | “A file is named by its volume and a path: “media:/.work/incoming/film.mkv”.” |
| `NO_VOLUME` | “This file lies on no volume the catalog has mounted.” |
| `STORAGE_FULL` | “The storage “fast” has no room for this title.” |
| `STORAGE_OTHER` | “This title is kept on the storage “fast”. Put the file into its folder “{folder}”.” |
| `STORAGE_PASSES_ON` | “The storage “fast” passes its finished titles on to “large”.” |
| `COLLECTION_NAME` | “Give the collection a name of 1 to 120 characters.” |
| `COLLECTION_NAME_TAKEN` | “A collection with this name already exists. Choose another name.” |
| `COLLECTION_DESCRIPTION` | “A description has 2,000 characters at most.” |
| `COLLECTION_TITLE_KIND` | “A collection holds movies and shows, not single episodes.” |
| `COLLECTION_LIMIT` | “A collection holds 500 titles at most.” |
| `COLLECTION_NO_SERIES` | “Only a collection the catalog made from a series of films can be handed back.” |
| `COLLECTION_CHANGED` | “This collection was changed meanwhile. Nothing was changed now. Look at it again.” |
| `EXPORT_NOT_ONE_FILE` | “A show is not one file. Export its episodes one by one.”, until L.C18 is built |
| `EXPORT_NO_EPISODE` | from its packages: “No episode of this show has a whole package yet. Take their originals instead.” · from its originals: “No episode of this show still has its original. Take the files made from their packages.” |
| `EXPORT_NO_PACKAGE` | “This title has no package yet. Take its original instead.” |
| `EXPORT_NO_ORIGINAL` | “This title's original is no longer kept. Take the file made from its package.” |
| `EXPORT_PACKAGE_INCOMPLETE` | “This title's package is being made or is not whole. Try again once it is ready.” |
| `EXPORT_BUSY` | “Two exports are running. Try again in a minute.” |
| `EXPORT_UNAVAILABLE` | “This installation's catalog can't join a package into a file.” |

### The commands

The commands write in the voice of zae's other commands. A declared command
prints what its `output` declares
([how an answer is shown](../portal/operations.md#how-an-answer-is-shown)):
a table, lines of a label and its value, sentences; a date in the format
`date`, a size in the format `bytes`. A file it writes is written and named
as every declared command's is, with the lines
[Running the platform](../portal/operations.md#words-of-the-cli) gives a file.

| Command | Text |
|---|---|
| `zae catalog libraries` | “3 libraries” · “1 library” · “no library yet; files put into the default folder, media:/media, make the first ones” · the columns “NAME”, “ID”, “KIND”, “TITLES”, “SCANS”, “LAST SCAN”, “FOLDERS” · the kinds “movies” · “shows” · the scans “when files change” · “on a schedule” · “only by hand” · the last scan the date the last scan that ended began, or “never scanned” · the folders by their names, “media:/media, archive:/films” |
| `zae catalog find` | the columns “ID”, “TYPE”, “YEAR”, “TITLE”, “LIBRARY” · the types “movie” · “series” · “episode” · “no title matches “pioneer”” · after a page, as every paged list prints it, how many match in all, or that there are more |
| `zae catalog libraries add-folder` | the question's line for what it does: “adds the folder to the library; the catalog scans it, and the titles it finds join the library” · the plan's fields “library” and “kind” · “With --move-titles, titles already taken in from this folder leave their library for this one.” · then “added archive:/kids to Kids”, the folder by its name, as `remove-folder` takes it |
| `zae catalog libraries add` | “Library added” · the fields “name”, “id”, “kind”, “scans” and, on a schedule, “every, in minutes” |
| `zae catalog libraries set` | under “now” the fields “name”, “scans” and “every, in minutes” · then “Library saved” or “nothing to change”, and the fields as they are then |
| `zae catalog libraries remove` | the plan's fields “library”, “kind”, “titles”, “folders”, and with `--move-titles-to` “titles move to” and “its kind” · “The library goes. Its folders are free again, and no file is deleted.” · of a first library “The default folder goes to “Films”, with its titles.”, or “It has the default folder: the catalog makes another first library when it meets a file of this kind there.” · where titles move “People limited to the old library no longer see these titles; people with the new one do.” · where it can't be deleted so “refused: This library still holds titles. Move them to another library of its kind first.” · then “Library deleted” |
| `zae catalog libraries remove-folder` | the plan's fields “library”, “folder” and “titles” · “The catalog stops looking in this folder.”, or “The folder lies inside the default folder: the next scan takes the new files in it into the first libraries.” · “The titles it took in from it stay in the library, and no file is deleted.” · “unknown folder of the library kids: archive:/other” · then “Folder removed” |
| `zae catalog move` | the plan's fields “move to” and “kind” · the columns “ID”, “TITLE”, “TYPE”, “YEAR”, “LIBRARY” · “People limited to the old library no longer see these titles; people with the new one do.” · then “1 title moved to kids” · “12 titles moved to kids” · “nothing to change” |
| `zae catalog folders` | the columns “VOLUME”, “PATH”, “CAN BE ADDED”, “WHY NOT” · “yes” · “no” and the refusal's sentence · “folders: 0” · “1 more folder is not listed.” · “12 more folders are not listed.” |
| `zae catalog scan` | the line “scans” with their number, “scans 0” where there is no library · the columns “ID”, “WHEN”, “LIBRARY”, “STARTED BY”, “STATE” · the states “running” · “done” · “failed” |
| `zae catalog scans` | “scans” with how many match, “scans 0” where none does · the columns “ID”, “WHEN”, “LIBRARY”, “STARTED BY”, “STATE”, “ADDED”, “CHANGED”, “GONE”, “PASSED OVER”, “TOOK” · “42 s” · “3 min” · “—” for a running scan's “TOOK”, for the library of the scan that makes the first ones and for what a scan from before this chapter did not keep |
| `zae catalog scans files` | the fields “library”, “when”, “started by”, “state”, “took”, “error” and “files”, one without a value left out · “This scan found 12,400 more files than it lists.” · “This scan found 1 more file than it lists.” · the columns “FILE”, “WHAT HAPPENED”, “REASON”, “TITLE” · “added” · “changed” · “gone” · “passed over” |
| `zae catalog scans csv` | the lines of a file a declared command writes; the CSV's header is the server's |
| `zae catalog export options` | the fields “file”, “Big Buck Bunny (2008).mkv” · “from its package”, its size, “about 3.4 GB”, or the refusal's sentence · “from its original”, the same · “holds”, “1920 × 1080 HEVC · 2 audio tracks · 3 subtitles · 8 chapters · the cover” · “lacks”, “surround, lossless audio”, or “—” where the library keeps no record of the title · for a season or a series “Pioneer One.zip” · “from their packages: 6 episodes, about 21.4 GB” · “from their originals: 4 episodes, about 30.2 GB” · then the columns “EPISODE”, “TITLE”, “IN THE ARCHIVE”, “PACKAGE”, “ORIGINAL”, a source its size, or “no” and the refusal's sentence |
| `zae catalog export` | the lines of a file a declared command writes: while it writes, on a terminal, “written 3.1 GB” · “wrote ./Big Buck Bunny (2008).mkv, 3.4 GB” · “wrote ./Pioneer One.zip, 21.4 GB” · “zae: ./Big Buck Bunny (2008).mkv is there already; --force writes over it” · “zae: the download broke off after 1.2 GB; nothing was kept. Run the command again.” · in the archive, `not exported.txt`: a line for each episode left out, “S01E03 Alone in the Night: This title has no package yet. Take its original instead.” |
| `zae catalog storages` | the columns “NAME”, “NEW TITLES”, “STATE”, “SIZE”, “FREE”, “PROMISED”, “LEAVES FREE”, “WHEN FULL”, “FINISHED TITLES”, “TO GO”, “NOT MOVED”, once L.C26 is built “ORIGINALS”, “TITLES” · “yes” · “no” · “connected” · “nearly full” · “full” · “away” · “wait” or a storage's name · “kept” · “as set” · “stay” or a storage's name |
| `zae catalog storages moves` | “moves” with how many match · the columns “TITLE”, “ID”, “FROM”, “TO”, “STATE”, “WAITS FOR”, “SIZE”, “DONE”, “FILE” · “waiting” · “copying” · “checking” · “moved” · “stays” · “to go” · “work” · “original” · “room” · “storage” · “large: not mounted” · “hours” · “turn” · “another try” · “damaged” · “file gone” · “not a file” · “failed” · “ended” · “40 %” |
| `zae catalog storages move`, `end-move` | the plan's fields “title”, “size”, “from”, “to”, and of a series “episodes” · then “Move added” · “Move ended” · “nothing to change” · with `--wait` the moves in the columns above, and where none goes on “state” with “ended” or “removed” |
| `zae catalog storages add`, `set`, `remove` | the plan's fields as those columns, in lowercase · of `set` with `--finished-to` a storage, under “finished titles” the fields “to”, “titles”, “size”, “free” and “fits”, with “yes” or “no” · then “Storage added” · “Storage saved” · “Storage removed” · “nothing to change” |
| every command | the catalog's sentence where it refuses, as every declared command prints a service's refusal · where the instance doesn't declare the command, `zae`'s line for a command not offered |
