# ADR-0032: Between services a file is named by its storage and a path within it, and each service knows for itself where that storage is mounted

**Status:** Accepted · 2026-12-28, by the owner: built before a second storage is added to an installation. Point 5 as recommended; names in the catalog's records can follow later and undo nothing of it · builds on [ADR-0028](./0028-several-storages-for-titles.md) and leaves its decision 4 as it is: the catalog's own records keep full paths · As of 29 December 2026, by the rows of [The library](../../spec/catalog/library.md): built are L.C37 and L.C39 to L.C41; approved and built in part are L.C38 (katalog-api still gives full paths for a file that has no name) and L.C42 (the test at different mount places is not in); approved and not built are L.C43 and L.C44. None of it is in a release yet. The rules and the changes are L.C37 to L.C44 of [The library](../../spec/catalog/library.md#how-a-file-is-named).

## Context

katalog-manager tells the other services where a file is by the full path in its own container: `/var/lib/katalog-volumes/fast/movies/…`. That path is right in another container only if the same storage is mounted at the same place there. The platform's chart sees to that. Nothing checks it, and nothing says it where it is not so.

- **What goes wrong is silent.** A service that has the storage at another place reads “not there”, or, where another volume lies at that place, another file. A worker looks for the storage's mark at the place the catalog named, not at its own.
- **It matters with the second storage.** With one, every workload mounts one claim at one place that has never changed. Each further storage is one more mount in each workload, and an addon, which has a chart of its own, mounts it itself.
- **Where full paths cross from one service to another:**

  | From | To | What |
  |---|---|---|
  | katalog-manager | analyzer, transcoder, packager | the file, and the folders to write to |
  | the same workers | katalog-manager | where the package and the original lie now |
  | katalog-api | chino-stream | the package's folder, the original, subtitles, fonts, extras |
  | chino-stream | live worker | the file to encode |
  | an addon, or a person at a terminal | katalog-manager | the file that is handed over |
  | katalog-manager | an addon | the folder a file goes to |

- **Where they do not:** no message on the event bus names a file; each carries ids. A title's record on disk names its files relative to itself. The folders of libraries are kept as a volume and a path already, written `archive:/films`.
- **katalog-api has no storage mounted.** It reads the catalog's database, where 17 columns of 12 tables hold full paths, all of them as katalog-manager sees them, and hands them on.
- **A deletion rests on comparing paths.** Before a file goes, the catalog compares its path with those of every other title on the storage, in SQL and in code. More than 400 statements touch the tables that hold paths.

## Decision

1. **A file's name is one text: the volume's name, a colon, and the path from the volume's top.** `media:/movies/3f/3f0c…/versions/…`. It is how a library's folder is written today. A full path begins with `/` and a name never does, so whoever reads one can tell which it has.

   *Not chosen:* the storage's id in place of its name. There is no id while there is one storage, a volume that holds only a library's folder never has one, and nobody can type one. The name does not change while a title lies there, and the mark ties it to the id. *Not chosen:* two fields, storage and path. Every field that names a file would become two, in each answer and each report, and one of the two could be left out.

2. **The first storage is named `media`**, its volume's name. It needs no row and no id for that, so an installation with one storage has names too and gets nothing new in its database but one line.

3. **Each service has a mount table of its own**: `MEDIA_VOLUMES`, each volume with the folder it is mounted at in this container. The chart sets it beside the mounts it describes. A service opens a file by its own table and by nothing it was told.

   *Not chosen:* sending the catalog's table along, so that a service swaps one beginning for another. A field somebody forgot to swap would go on working wherever the mounts are the same, which is everywhere it is tested, and open the wrong file elsewhere. A name that was not turned into a path opens nothing, anywhere.

4. **One rule turns a name into a path, written once in Go and once in Python, and both are held to one list of examples** in the schemas repository. It refuses what is not exactly a name, and tells four cases apart that are one today: the name is malformed, the volume is not mounted here, the storage is away, the file is not there. Only the last says anything about the file.

5. **Names are used at the borders between services; katalog-manager's records keep its own full paths** (recommended). One small table says where katalog-manager has each volume. katalog-api reads it with the path and answers the name.

   | | Names at the borders (recommended) | Names in the records too |
   |---|---|---|
   | removes the pitfall | yes: no service is told another one's path | yes |
   | database | one new table with a line for each volume; no line of a title is touched | 17 columns of 12 tables rewritten in one transaction, while titles play |
   | code | where an answer is written and a report is read | the same, and every query that compares paths, those that guard a deletion among them |
   | way back | the older release starts again and does not see the table | the older release must not start before the rewrite is undone |
   | katalog-manager's own mounts | stay where they are until L.C44 | can change at any time |

   A place missed among the queries that guard a deletion can cost a file, and what the change would gain, that katalog-manager itself may mount a storage elsewhere, nobody needs yet. L.C44 gives that without changing a query. The price: the ticket's wish that no record names a container's folder is not met to the letter. The records of one service name that service's own folders, and nobody else is shown them.

6. **A service asks for names, and gets full paths while it does not.** A request with the header `Zaentrum-File-Names: 1` is answered with names in the same fields. A report may hold either form. So the services of one release start in any order, and each can go back by itself.

   *Not chosen:* both forms side by side in every answer. Each service would have to choose, and a wrong choice would not show. *Not chosen:* a new version of every route.

7. **What an addon or a person gives may have either form.** An older addon's full path is read as one in katalog-manager's own container, as today, without an end date.

## In which order

| Package | Holds | When |
|---|---|---|
| Files named by storage and path | L.C37 to L.C42: the rule and its examples, the catalog and the read side, the workers, playback, the hand-over, the chart with the test at different mount places | before a second storage is added to an installation |
| Full paths between services end | L.C43: a service that does not ask is refused; L.C44: katalog-manager's own mount places can change | later; nothing waits for it |

In the first package L.C37 is first. L.C38 to L.C41 can be built side by side and released in any order. L.C42 closes it, as its test needs them all.

## Consequences

- A storage may be mounted anywhere, in each service at another place. A service that lacks one says which, by name, and no file is taken for missing.
- An installation with one storage behaves as before.
- Nothing on the disk is renamed or moved: an original stays `original.<ext>` in its version's folder, and a package that folder, without a file name of its own. What a viewer's app is answered names no file, no path and no storage, as before.
- When a title is moved, or lies on two storages for a time, its path within each is the same and its two names differ. What a service keeps by file, a cache or a lock, is kept by the name with the volume.
- A storage that no service can mount, as an object storage would be (proposed separately), can be named the same way: `cold:/movies/…`. What it needs besides is another way to open a file in the one place of each service that turns a name into one. A service without it answers that the volume is not mounted there.

What it costs:

- **Two forms for at least one release**, and every reader has to take both.
- **One more list to keep right**: the mount table. The chart writes both the mounts and the table from the same values; who mounts by hand writes both.
- **Changes in nine repositories, and in an addon that hands files over**: `schemas`, `katalog-manager`, `katalog-api`, `analyzer`, `transcoder`, `packager`, `chino-stream`, `live-worker` and `zaentrum-operator`. katalog-manager's is the largest; the others are small.

What it rules out:

- **Guessing.** No service tries a full path at another place, or a name on another volume, because the first try found nothing.
- **A full path in an answer to a service that asked for names.** One that lies on no volume is an error of the answer, not a path sent all the same.
- **Mount places in the resource.** They are the chart's.

## To prove first

- **That no field was missed.** The platform is started with every service mounting the same two storages at places of its own, none of them the catalog's, and a title goes from arrival to playing on each. A field that still holds a full path fails there.
