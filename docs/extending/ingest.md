# Catalog ingest — a file becomes a library item

The catalog has one writer, katalog-manager, and it exposes one neutral seam
for addons: **`POST /api/ingest`**. Name a file that is already on disk, by
[its storage and path](#naming-the-file) or by its full path, and it creates the
item, attaches the file as the primary asset, and emits
`catalog.item.discovered` — from there the standard pipeline runs (enrich →
analyze → transcode → package) and the item becomes playable.

This is what keeps the core honest. The platform never asks *how* a file
arrived; an addon that produces files simply reports them. The seam is the
same one the built-in library scanner uses internally.

An addon hands a title over **by its identity** — the ids it has in the
reference databases, TMDB, TVDB or IMDb — not by a catalog id it would have to
look up and keep ([ADR-0012](../adr/0012-catalog-identity-for-addons.md)). The
catalog finds the series an episode belongs to, or makes it, and answers with
its own ids. To learn what the library holds already, ask the read side by the
same identities: [holdings](./holdings.md).

A hand-over is three steps: [ask where the file goes](#where-the-file-goes-ask-first),
put it there, and [call ingest](#the-call) with [its name](#naming-the-file).

> **What is released.** `takePlace`, more than one storage and files named by
> storage and path are not in v0.7.0; builds of `main` have them. With v0.7.0,
> give the full path, and put the file where this page says without asking.

## Naming the file

A file is given as one of two:

| Given as | Example | The addon mounts the storages |
|---|---|---|
| its name: the volume, `:`, the path from the volume's top | `media:/.work/incoming/Sintel (2010).mkv` | where it likes, and keeps a table of them |
| its full path in katalog-manager's container | `/var/lib/katalog/.work/incoming/Sintel (2010).mkv` | where katalog-manager does: `/var/lib/katalog`, a further storage at `/var/lib/katalog-volumes/<name>` |

Both are taken by `path` here, by `path` and `itemPath` of
[extras](./extras.md), and by GraphQL `replaceSource` and `addExtra`. Full paths
stay: nothing has to move to names.

- A volume is `media`, the first, or a further storage's name: a small letter,
  then up to 29 small letters, digits and `-`.
- The path is exact: it begins with `/` and has no `.`, `..`, empty part or `/`
  at its end (`fast:/` alone is the volume's top). Nothing is trimmed or cleaned
  up, and capitals and accents are told apart. The rule and its examples:
  [how a file is named](../../spec/catalog/library.md#how-a-file-is-named).
- What begins with `/` is a full path; everything else has to be a name. One
  that is none is refused (400 `FILE_NAME`), and so is a volume the catalog does
  not have mounted (400 `VOLUME_UNKNOWN`).

**The table an addon needs** says where each volume is mounted in its own
container, in the platform's form `MEDIA_VOLUMES=media=/media`:

| Volume | In the addon's container | A file there | Its name |
|---|---|---|---|
| `media` | `/media` | `/media/.work/incoming/Sintel (2010).mkv` | `media:/.work/incoming/Sintel (2010).mkv` |

From a name to a path of its own, the addon takes the volume before the first
`:` and puts that volume's place in front of what follows. A volume its table
does not have it does not guess: the file waits.

An addon that sends the header `Zaentrum-File-Names: 1` is answered with names
where a route answers paths otherwise, sentences of refusals included, and the
answer carries the same header. A `200` answer without it is of a catalog
without names: give that one full paths. No other answer says so: a `401` or a
`403` never carries the header.

The refusals of GraphQL, those of `takePlace`, `replaceSource` and `addExtra`
among them, say folders by their names with the header or without it.

## Where the file goes: ask first

With more than one storage a title's files belong on its storage, and the first
storage may be full. So an addon asks before it writes, with GraphQL
`takePlace` at `POST http://katalog-manager-api/query`, with the same token as
ingest. It says which folder the file goes to, and promises the room.

```graphql
mutation {
  takePlace(kind: MOVIE, use: NEW, bytes: 4816928512.0) {
    id storage folder folderName waits
  }
}
```

| Argument | |
|---|---|
| `kind` or `itemId` | a new title's `MOVIE`, `SERIES`, `EPISODE` or `TRACK`; or the id of a title the catalog holds |
| `use` | `NEW`; `REPLACE` or `EXTRA` for another file of a title, named by `itemId` |
| `bytes` | the file's size, written with a point |
| `promise` | `false` asks only, and promises nothing |
| `renew` | the `id` of a place that is still needed |

| Answered | |
|---|---|
| `folderName` | the folder as a name, `media:/.work/incoming`; `null` where it lies on no volume |
| `folder` | the same folder as a full path in katalog-manager's container |
| `storage` | the storage's name; `null` with one storage |
| `id` | the place's id, to renew it with; `null` with one storage, and where nothing was promised |
| `waits` | `null`, or why there is no folder: `NO_ROOM`, no storage the file may go to has room; `STORAGE_AWAY`, the one it goes to does not answer |

A file that waits stays where it is and is asked about again later: nothing is
wrong with it, and nothing was written. Put a file that has a folder into that
folder, or a folder of your own inside it, under a name that begins with a dot
until it is whole: a scan takes no such file.

A place nobody hands a file over to ends 6 hours after it was last renewed.
Renew it by its `id` while the file is still on its way; the same caller asking
again for a file of as many bytes, for the same, has its place renewed without
the id.

### From asking to handing over

For one movie, with the volume `media` at `/media`, the one storage this script
mounts. It stops at the first thing that does not go, copies into the addon's own
folder below the arrivals, and replaces no file that is there. `TOKEN` is the
addon's service account's ([identity](./identity.md)); to try it by hand, get
one as [extras](./extras.md#step-by-step-with-curl) does.

```bash
set -euo pipefail                         # stop at the first error

API=http://katalog-manager-api            # from a pod in the platform's namespace
FILE='/downloads/Sintel (2010).mkv'       # what arrived
NAME='Sintel (2010).mkv'
ADDON=example-addon                       # the addon's own folder below the arrivals

# 1. where does it go?
SIZE=$(stat -c %s "$FILE")
PLACE=$(curl -sS --fail-with-body -X POST "$API/query" -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"query\":\"mutation { takePlace(kind: MOVIE, use: NEW, bytes: $SIZE.0) { id storage folder folderName waits } }\"}")
# {"data":{"takePlace":{"id":null,"storage":null,"folder":"/var/lib/katalog/.work/incoming",
#   "folderName":"media:/.work/incoming","waits":null}}}
FOLDER=$(jq -r '.data.takePlace.folderName // empty' <<<"$PLACE")
case $FOLDER in
  media:/*) ;;                            # the storage mounted here
  "") echo "No folder, ask again later: $PLACE" >&2; exit 1 ;;
  *)  echo "The file goes to $FOLDER, on a storage this script does not mount." >&2; exit 1 ;;
esac

# 2. put it there, through the addon's own mount: whole, and over no other file
DIR="/media/${FOLDER#media:/}/$ADDON"     # /media/.work/incoming/example-addon
PART="$DIR/.$NAME.$$"                     # a name that begins with a dot: no scan takes it
mkdir -p "$DIR"
trap 'rm -f "$PART"' EXIT
cp "$FILE" "$PART"
ln "$PART" "$DIR/$NAME" ||                # ln never replaces: it fails where the name is taken
  { echo "No $DIR/$NAME: a file of that name, or no hard links here. Nothing handed over." >&2; exit 1; }

# 3. hand it over by its name
curl -sS --fail-with-body -X POST "$API/api/ingest" -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"path\": \"$FOLDER/$ADDON/$NAME\", \"type\": \"movie\", \"title\": \"Sintel\", \"year\": 2010}"
# {"itemId":"8c1cee73-…","created":true}
```

A run that ends at step 3 leaves the file in its place: send step 3 again. The
same path handed over twice is one title.

## The call

In-cluster only (it is not published on the public route map — addons run
inside the platform namespace and call the service directly):

```
POST http://katalog-manager-api/api/ingest
Authorization: Bearer <service token>          # see identity.md
Content-Type: application/json
```

A movie, with its identity:

```json
{
  "path": "media:/.work/incoming/Some Film (2024)/some-film.mkv",
  "type": "movie",
  "title": "Some Film",
  "year": 2024,
  "identity": {"tmdb": "4711", "imdb": "tt0004711"},
  "sizeBytes": 4816928512
}
```

Response: `{ "itemId": "<uuid>", "created": true }`.

An episode, by its series' identity:

```json
{
  "path": "media:/.work/incoming/Some Show/Some Show - S02E05.mkv",
  "type": "episode",
  "title": "Some Show",
  "year": 2020,
  "series": {"tmdb": "97546"},
  "seasonNumber": 2,
  "episodeNumber": 5
}
```

Response: `{ "itemId": "<uuid>", "created": true, "seriesId": "<uuid>" }`.

### Rules the endpoint enforces

- `path`, `type`, `title` are required. A disc image is refused (400): it is
  no file the library holds.
- **The file must lie where the catalog takes files in**: with the library's
  [v2 layout](../library/record.md), in the arrivals (`.work/incoming/`) of a
  storage; with the older layout, under the media root, the packages root or in
  a [library's folder](../self-hosting.md#the-default-folder-and-libraries). An
  ingest can never point the catalog at an arbitrary host path. Libraries'
  folders are not in v0.6.9.
- **A library's folder says whose the title is.** A movie or an episode from a
  folder added to a library is that library's, and one of the other kind is
  refused (400). An episode handed over by `parentId` goes where its series
  is.
- **A scan may take the file first.** A library that watches its folders, or
  scans them on a schedule, takes in what lies there once it is unchanged. An
  ingest of such a path answers `created: false`, and the title takes the
  identity given ([below](#a-file-a-scan-took-first)). In v0.6.9 the identity
  is not added to the title.
- **Episodes must arrive linked**: `type: "episode"` requires its series —
  by its catalog id (`parentId`, a series or a season of one) or by its
  identity (`series`), one or the other — and `seasonNumber` and
  `episodeNumber`, or the call is rejected (400): an unlinked episode would
  otherwise be published as a permanent orphan.
- **An identity** is an object of ids by reference database: one or more of
  `tmdb`, `tvdb` and `imdb`, each a string of its form (a TMDB or TVDB id is
  digits, an IMDb id `tt` and digits). Another key, or another form, is 400.
  `series` names an episode's series; `identity` the title's own — a movie's,
  or an episode's (its TMDB id is kept as the catalog keeps an episode's, under
  `tmdb-episode`).
- **Idempotent on `path`.** Re-ingesting the same path returns the existing
  item with `created: false` and does not re-fire the pipeline. Your addon can
  safely retry.
- Optional fields: `year`, `description`, `sortTitle`, `sizeBytes`, and
  `metadataLocked` (true = the enricher must not overwrite your metadata).

On `created: true`, the scan step is seeded as done and
`catalog.item.discovered` is emitted — subscribe to `catalog.item.packaged`
(see [events](./events.md)) to learn when the item is playable.

## By identity

**The series** of an episode is found by its ids: by the first of `tmdb`,
`tvdb` and `imdb` the body names that finds a series. Of a show the library
holds twice, the series made first is the one, as [holdings](./holdings.md)
answer it. When no series holds any of the ids, the catalog makes one, as the
scanner makes a series it finds: from the body's title and year, with the ids
given, its own `discovered` event sent first, so that enrichment matches it by
its id. Many episodes of one new show arriving together make one series.

**One file of several episodes in a row** — `S01E01E02` — names its last
episode in `episodeEnd` (one file covers ten episodes at most). The first episode
holds the file; the others are linked to it as the scanner links the episodes
a file's name numbers: the series' episode of that number, or one made for it
when the series has none. One with a file of its own keeps it (its own file
wins), and so does one another file covers already.

```json
{"path": "media:/.work/incoming/Some Show - S04E07E08.mkv", "type": "episode", "title": "Some Show",
 "series": {"tmdb": "97546"}, "seasonNumber": 4, "episodeNumber": 7, "episodeEnd": 8}
```

The answer then lists the episodes the file covers besides its first, in
episode order:

```json
{"itemId": "8c1cee73-…", "created": true, "seriesId": "f3ab0c45-…", "covered": ["43afc194-…"]}
```

An episode handed over by `parentId` takes `episodeEnd` too, and covers the
episodes of its parent's series.

**A movie** with an `identity` arrives matched: it gets those ids rather than
being found by its title.

### A file a scan took first

A title a scan made is of its file's name, and so is what enrichment matched it
to by that name. An ingest of its path puts the identity given in its place, and
the title keeps its catalog id:

| Of the title | After the ingest |
|---|---|
| Its ids | Those given. The ids its name matched go when the identity names another title, with that one's texts, images and age rating: until the title is rated by its own certifications, it is served to no one held to an age. |
| Its texts | The body's, and then those of its own match. |
| An episode's series | The one the identity names: found, or made. A series the scan made that is empty then is removed. |
| An episode's numbers, and the episodes its file covers | The body's. |
| What a person set, or matched by hand | Stays. |
| An episode recorded in the library | Takes other numbers, and keeps its series. |

The answer is 200 with `created: false`. It says what was taken over, and why
something was not:

```json
{"itemId": "8c1cee73-…", "created": false, "seriesId": "f3ab0c45-…",
 "takenOver": ["series", "numbers", "texts"],
 "notTakenOver": "the series 5e1f…, which is empty now, stays: it is in a collection"}
```

| Field | What it says |
|---|---|
| `takenOver` | Any of `ids`, `series`, `numbers`, `covered` and `texts`. Not there when nothing changed. |
| `notTakenOver` | The reason, in words, why something stayed. Without `takenOver`, nothing of the title changed. |

**A 200 always means that the library has a title for this path**, also when
`notTakenOver` says that it is still another title than the one you named: show
the reason to an admin, and leave the file where it is.

### Refusals

A refusal says why, `{"error": "..."}`, and writes nothing. **Do not delete your
file for a 409 without an `itemId`:** a title of the library plays it, or may. A
409 with an `itemId` names another item, which is in the way:

| Status | `itemId` | When |
|---|---|---|
| 409 | none | The path was handed over before, and the identity given contradicts that: a title of another type, an episode of another series or other numbers, another movie, an episode's own id of another value. The title at the path plays your file. |
| 409 | none | A scan took the file first, and the library holds the title you name already as another item. The scan's title plays your file, and stays as it is. |
| 409 | none | The file changed or went while it was read. If it is there, take it in again. |
| 409 | none | With the v2 layout, the file is the old original of a title that plays another file now, kept at its place. |
| 409 | the item | The library holds the title already as another item: an episode of that series, season and number with a file of its own (or one another file covers), or a movie of that identity with a file; and no title plays the file you sent, else no item is named. Replacing a held title's file is another decision, never an ingest's. |
| 409 | the item | With the v2 layout, the file is a copy of an original the library holds, retired or replaced; and no title plays the file you sent, else no item is named. |
| 409 `STORAGE_OTHER` | none | The title is kept on another storage than the file lies on: the sentence names the storage and the folder, and says the folder's [name](#naming-the-file) after its path. Put the file there, and hand it over from there. |
| 400 | none | The body is malformed, as above, or names an episode's series both ways; `FILE_NAME` and `VOLUME_UNKNOWN` say that the file's [name](#naming-the-file) is not taken. |
| 503 | none | The title at the path is being changed, or was removed, at this moment; or its storage does not answer (`STORAGE_AWAY`). Send the same ingest again a little later. |

An episode of those numbers with no file holds none: the file becomes that
episode's, as a scanned one does.

## The shared filesystem

The file you hand over must be visible to the pipeline workers, which means
your addon writes into the platform's media storage: with the v2 layout into the
arrivals (`.work/incoming/`), with the older one into a folder under the media
root or a library's folder. Mount the same volume the platform uses:
[addon charts](./charts.md#the-media-claim) says how a chart does, and
[installing](./installing.md) where the volume is declared.
