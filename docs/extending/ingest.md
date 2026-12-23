# Catalog ingest — a file becomes a library item

The catalog has one writer, katalog-manager, and it exposes one neutral seam
for addons: **`POST /api/ingest`**. Hand it an absolute path to a file that is
already on disk and it creates the item, attaches the file as the primary
asset, and emits `catalog.item.discovered` — from there the standard pipeline
runs (enrich → analyze → transcode → package) and the item becomes playable.

This is what keeps the core honest. The platform never asks *how* a file
arrived; an addon that produces files simply reports them. The seam is the
same one the built-in library scanner uses internally.

An addon hands a title over **by its identity** — the ids it has in the
reference databases, TMDB, TVDB or IMDb — not by a catalog id it would have to
look up and keep ([ADR-0012](../adr/0012-catalog-identity-for-addons.md)). The
catalog finds the series an episode belongs to, or makes it, and answers with
its own ids. To learn what the library holds already, ask the read side by the
same identities: [holdings](./holdings.md).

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
  "path": "/var/lib/katalog/media/inbox/Some Film (2024)/some-film.mkv",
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
  "path": "/var/lib/katalog/media/inbox/Some Show/Some Show - S02E05.mkv",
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
- **`path` must live under the media root, the packages root or in a
  [library's folder](../self-hosting.md#the-default-folder-and-libraries)** — or,
  with the library's [v2 layout](../library/record.md), under its arrivals
  (`.work/incoming/`). An ingest can never point the catalog at an arbitrary
  host path. Libraries' folders are not in v0.6.9.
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
{"path": "…/Some Show - S04E07E08.mkv", "type": "episode", "title": "Some Show",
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
| 400 | none | The body is malformed, as above, or names an episode's series both ways. |
| 503 | none | The title at the path is being changed, or was removed, at this moment. Send the same ingest again a little later. |

An episode of those numbers with no file holds none: the file becomes that
episode's, as a scanned one does.

## The shared filesystem

The path you send must be visible to the pipeline workers, which means your
addon writes into the platform's media storage (typically a subdirectory of the
media root such as `media/inbox/`, a library's folder, or with the v2 layout a
subdirectory of the arrivals). Mount the same volume the platform uses; the
[installing](./installing.md) page shows where that is declared.
