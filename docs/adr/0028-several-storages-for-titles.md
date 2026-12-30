# ADR-0028: Titles are kept on several storages; the catalog chooses one when a title arrives, and a title stays whole on it

**Status:** Accepted · 2026-12-27, by the owner, with the recommendations of points 3, 5 and 7: new episodes go to the storage for new titles, a full storage has new titles wait, and originals are kept · amends [ADR-0021](./0021-libraries-folders-and-scans.md) (with `v2` a further volume can keep titles, with an arrivals folder of its own: decision 3 and “What it rules out”) · amended by [ADR-0029](./0029-finished-titles-move-by-themselves.md) (titles may move by themselves, and how a move runs: decision 8 and “What it rules out”) · As of 30 December 2026, by the rows of [The library](../../spec/catalog/library.md) and [The catalog console](../../spec/catalog/console.md): built are L.C20 to L.C24, L.C27, L.C28 and K.C37; proposed are L.C25, L.C26, L.C29 and L.C30. L.C20 to L.C24, L.C28 and K.C37 are in v0.8.0; L.C27 is in no release yet. What the section To prove first names is shown before a second storage is offered.

## Context

A household's storage fills up or is slow to write, and a second one is at hand, faster and often much smaller. New titles should go there; the old ones should stay where they are and play. The platform can mount the second storage today and cannot keep a title on it.

- **Further volumes are mounted.** The resource's `spec.storage.libraryVolumes` lists up to 8 claims (L.C4, built). Every workload that mounts the media claim mounts them too, read-write in katalog-manager and the pipeline's workers, read-only in chino-stream and the live worker, and each is among the roots those may read.
- **The record has one root.** With `v2` katalog-manager works out every title's folder, its arrivals and its work folder from one library root. It keeps the paths of files as absolute paths in its database, but works a title's own folder out again from that root in some forty-five places.
- **The workers follow the catalog.** The transcoder and the packager are told a title's folders by katalog-manager for each run, as absolute paths. The packager renames the original and the finished package into place and fails where that would cross a file system.
- **What is away is judged by what a folder holds.** A folder that is missing or empty counts as not mounted. This holds one root well. It cannot tell a new, empty volume from the empty folder left where a volume is not mounted, nor one volume from another mounted in its place.
- **A deletion looks at everything.** Before a title's file is deleted, katalog-manager looks at the files of the whole catalog, so that none that is another title's too is lost. A file it cannot look at keeps the one asked about. With two storages, one that is away would hold up every deletion on the other, and one that hangs would hold the look itself.
- **Two services stop as a whole.** The live worker does not start while one of its roots is missing. And a pod that names a claim whose server does not answer does not start at all, on any machine: that is the cluster's doing, not the platform's.
- **Room is noticed when it is gone.** The packager waits once a volume has run full under it. Nothing compares what a title will need with what is free before its file arrives or its encode starts, and nothing counts what other titles under way still need.

The constraints: a package is never copied between storages to be finished; an installation with one storage must not notice; and a storage that is away must never look like deleted files.

## Decision

```mermaid
flowchart LR
  N["a new title"] --> C{"the catalog:<br/>which storage,<br/>is there room?"}
  C -- "room" --> A["arrivals folder<br/>of that storage"]
  C -- "none" --> W["wait, or the storage<br/>named for it"]
  subgraph S["one storage, one file system"]
    A -- "rename" --> R["movies/ · series/"]
    K[".work/: inbox, staging, trash"] -- "rename" --> R
  end
  R --> P["chino-stream,<br/>live worker"]
```

1. **A storage is a mounted volume that keeps titles.** It has a name, the volume's, and at its top `movies/`, `series/` and a hidden `.work/` of its own, on one file system. The first is `media`, as today. Which volumes are mounted stays the resource's; that a volume keeps titles, which one takes the new ones, how much room it leaves free and what happens when it is full are the catalog's, set by an admin without a restart. It asks for the layout `v2`. An installation with one storage has no such setting, gets no new file and works as before.

   *Not chosen:* a new field of the resource for storages. It would name the same claims twice and restart every media workload for each change of mind. *Not chosen:* environment variables, which an admin of an installation run by the operator does not reach.

2. **A storage carries a mark, and only the mark says that it is there.** When a volume becomes a storage, katalog-manager writes one small hidden file at its top with the platform's id, the storage's id and its name; `media` gets one when a second storage is added. From then on a storage is connected when its own mark can be read in time, and away otherwise. An empty mount point, another volume in its place and a server that hangs are then the same: away.

3. **The storage is chosen where the file arrives, once, and the title stays whole on it.** Each storage has its own arrivals folder. Whoever hands files over asks the catalog for the folder first, with what the file is and how large it is; whoever copies files in by hand chooses by choosing the folder. From there every step is a rename on one file system, which is the reason ADR-0021 gave against a second volume, and it no longer applies.

   | What arrives or is made | Is kept on |
   |---|---|
   | a new film, a new series | the storage for new titles |
   | a new episode of a series on another storage | the storage for new titles |
   | an episode covered by another's file | with that file |
   | a further version, a better file, an extra, a new package, an encode again | the title's own storage |
   | a series' texts, pictures and extras | the storage the series began on |
   | people and their pictures | the first storage |

   An episode is a title with a folder of its own, so it can lie apart from its series: on its storage the path is the same, `series/<aa>/<seriesId>/episodes/<episodeId>/`, and that series' folder holds episodes only. Were episodes to follow their series, a running series would keep filling the storage that is full.

4. **The catalog records the storage of each title, and nothing else changes.** A title has one new field, empty for the first storage, so the migration touches no title. The absolute paths in the database stay valid. One function gives a title's folder from its storage; nothing else works one out. The title's own record on disk says nothing of a storage: where the folder lies says it, and a record that is written once must not name what a later move changes.

5. **Room is asked for before anything starts.** A storage has an amount to leave free. A title is let in when what is free, less what is promised to titles under way, less what this one needs, stays above it. A new title needs three times its original's size while it is made (the original, the transcoder's hand-off, the package under construction) and about twice afterwards; an encode again needs twice. The promise is held until the package is whole. A write that fails for want of room counts as full: the step waits and costs no attempt.

   When the storage for new titles is full, new titles **wait** where they are, by default. An admin may name another storage for that case instead. Waiting is the default because the other storage is most often the slow or full one the household wanted to get away from, and a title that went there does not come back by itself.

6. **One storage away stops its titles and nothing else.** One place in katalog-manager asks each storage for its mark and its room at short intervals, with a limit on the answer and one question open at a time, so that a storage that hangs holds one thread. Everything else asks that place first. The rules, job by job, are in the section [A storage that is away](../../spec/catalog/library.md#a-storage-that-is-away); in short:
   - nothing is marked as gone, removed, retired or cleaned up on a storage that is not connected, and it is asked again right before each deletion;
   - a deletion on one storage looks at that storage's files only, as no file can be on two;
   - no job is handed out for a title on it; a worker that already runs reads the mark before it writes, waits a limited time and then takes the next title;
   - playback answers at once that the title is not available, and the live worker starts without it.

7. **What a storage keeps is original and package, counted together.** A small storage fills sooner that way. Three ways out were weighed:

   | Way | Gains | Costs |
   |---|---|---|
   | keep both (recommended while originals are not retired) | nothing is lost, a title can be made anew from its original | about half as many titles fit |
   | retire originals, on named storages only (recommended where an admin wants the room) | about twice as many titles; the deletion gate of ADR-0015 applies unchanged | an original that is deleted does not come back |
   | send the original to another storage | both kept | writes every original to the storage the household wanted to spare; a title lies on two storages, and is away when either is |

   The third is ruled out. For the second, retiring stays off until an admin turns it on, and can then be limited to storages by name.

8. **Moving a title comes later, and the first step leaves it open.** A title is copied into the other storage's work folder, checked by its checksums, renamed into place there, and switched in one transaction; the old folder stays for a time, so that whoever is watching ends undisturbed, and then goes to that storage's trash. What must be right from the start for that: a storage for each title, one function for its folder, a mark on each storage, and no path written into the title's record.

   Replacing a whole storage by a larger one needs no such move: with the platform stopped, everything is copied, the mark included, and the volume's entry in the resource names the new claim under the same name. Every path stays the same.

   A larger storage that joins later is added like any other and takes the new titles from its first day. The old ones stay and play where they are while they are copied over, by either of the two ways above. So the first package serves a small and a large second storage alike.

9. **A storage has to be a file system that all machines mount at once.** Read and write from every machine that runs a media workload (`ReadWriteMany`); a rename inside it in one step; names that tell capitals apart; a write that is on disk once it was confirmed. Locks help where they exist and are not relied on; hard links are not needed. A block volume that one machine attaches does not do: the pods on the other machines would not start.

10. **Backups stay as they are.** A set holds the catalog and with it the storages; the files of every storage are the admin's to copy (ADR-0020). After a restore each storage is found by its name and its mark, and one that is not there is away, not empty.

## In which order

Package 1, K.C37 and package 3 are approved; the rest of package 2 is proposed.

| Package | Holds | Repositories | Size |
|---|---|---|---|
| 1. New titles on another storage | L.C20 to L.C24 and L.C28: storages with marks, the choice, the room, what is away, playback, the commands | `katalog-manager` | large |
| | | the addon that hands files over: asks for the folder, mounts the second storage | medium |
| | | `analyzer`, `transcoder`, `packager`: read the mark, wait with a limit, clean up each work folder | small each |
| | | `chino-stream`, `live-worker`: answer at once, start without a root | small each |
| 2. Storages looked after | L.C25: the operator measures further volumes, refuses a claim for one machine, says which is away | `zaentrum-operator`, `portal-api`, `zaentrum-portal` | medium |
| | L.C26: retiring originals on named storages | `katalog-manager` | medium |
| | K.C37: the console's view | `katalog-manager-ui` | small |
| | L.C29: the format's tools read several storages; the documentation | `schemas`, `zaentrum` | medium |
| | L.C30: giving up a storage that is lost | `katalog-manager`, `katalog-manager-ui` | small |
| 3. Moving titles | L.C27, as [ADR-0029](./0029-finished-titles-move-by-themselves.md) sets it out | `katalog-manager` | large |

Package 1 needs one change of the operator, which mounts further volumes and names them to every service today: `katalog-manager` is updated by stopping the old instance before the new one starts, as neither knows of a deletion the other gave up on and a share still carries out. Within it, what is away (L.C23) and playback (L.C24) are released before a title can be put on a second storage.

## Consequences

- New titles go to the storage that has room and is quick; old ones stay, untouched, and play.
- An addon that does not ask for a folder goes on putting its files where it does today, and its titles are kept on the first storage.
- A storage that is new and empty is no longer taken for one that is not mounted.
- A title's file is looked for among the files of its own storage, which makes a deletion quicker too.

What it costs:

- **Every title depends on one storage, and a series perhaps on two.** With one away, a series may play some of its episodes.
- **A small storage ends.** When it is full, new titles wait until something is removed, retired or moved.
- **Room is promised generously.** Counting three times the original keeps a storage from filling up, and leaves some of it unused while titles are made.
- **A claim whose server is gone keeps new pods from starting**, of every media workload. Running pods go on. The way out is to take the volume's entry out of the resource; the catalog still knows the storage, as away. Each change of that list restarts those workloads.
- **katalog-manager writes a file to a storage** that is no title's: the mark. Deleting it by hand puts the storage away until it is written again.
- **A rebuild from the files alone** needs every storage at hand, and tools that read more than one.

What it rules out:

- **A title on two storages**: its package on one and its original on the other, or a package finished by a copy between two.
- **Going on without the mark.** No job falls back to “the folder holds something” once a storage has one.
- **Spreading titles by free space**, or moving them by themselves. The admin names one storage for new titles.
- **A storage with the layout `legacy`.** There a file stays where it is found, and a library can have a folder on any volume today.
- **One file system stretched over several disks as the platform's work.** Storage systems do that below a claim, and nothing here is in their way.

## To prove first

- **A server that stops answering.** On a network share mounted as households mount it, while a title is packaged, one plays and a removal runs on the other storage: the other storage's titles go on, no thread but the one that asks is left waiting for long, and nothing is marked. If blocked reads pile up in a service, its reads of a storage are limited before a second storage is offered.
- **The room a title takes.** For a sample of real titles, copied and encoded: the largest use of the volume while each is made, against three times its original. If one takes more, the number changes.
- **The mark after a restart of the server.** That it is read again without a restart of the platform, and that a stale handle counts as away and not as gone.
