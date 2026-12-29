# ADR-0029: A storage can pass its finished titles on to another one; the catalog moves them by itself, one at a time, and deletes the old copy only after the new one was read back

**Status:** Accepted · 2026-12-29 · amends [ADR-0028](./0028-several-storages-for-titles.md) (titles may move by themselves, which it rules out; how a move runs: decision 8) · Its first three steps, L.C27, L.C31 and L.C32, are built and in no release yet. It rests on the first package of ADR-0028, which is built and in no release yet either, and on the names of [ADR-0032](./0032-a-file-is-named-by-its-storage-and-a-path.md). Its changes are L.C27, L.C31, L.C32 and L.C33 of [The library](../../spec/catalog/library.md) and K.C38 of [The catalog console](../../spec/catalog/console.md): L.C33 and K.C38 are approved and not built. L.C45, a list for the flows that move titles, is proposed.

## Context

With [ADR-0028](./0028-several-storages-for-titles.md) new titles go to a storage that is quick to write, and stay there. Such a storage is often small. When it is full, new titles wait until an admin removes something. The household wants its titles made on the quick storage and kept on the large one, without doing it by hand.

What the code does today decides how a title can move:

- **A finished title's folder is not quite still.** The files of a finished package stay as they are. Beside them the catalog rewrites the title's description and pictures whenever they change, adds a folder for each event, and puts a subtitle someone attaches into the finished version. A copy made over minutes can be out of date when it ends.
- **A file's name says its storage first** ([ADR-0032](./0032-a-file-is-named-by-its-storage-and-a-path.md)): `media:/movies/…`. A move changes what stands before the colon and nothing after it, and whoever asks the catalog is answered with the new name.
- **The database holds full paths.** The title's folder is worked out from its storage in one place, but 17 columns in 12 tables hold the path of a file as it is. The code has them as one list, which a test holds against the schema.
- **Setting a file's path makes the catalog forget two dates of it.** A trigger empties when the file was last changed and since when it is missing. A move has to put both back, or the next scan takes the file for a new one.
- **Playback asks again.** chino-stream asks the catalog where a title's package is, and keeps the answer for 15 seconds, for 10 minutes at most while the catalog doesn't answer. A player's session names the version, not the folder. So a title that is at a new place under the same version goes on playing, as long as the old files stay for a time.
- **An access that takes too long counts against a storage.** An access is waited for 10 seconds. One that changes something and was given up on puts its storage away until it has come back.
- **Every package has the hash of each of its files on record,** but for one that was taken over with its checksums pending. An original has its size and a quick hash of its two ends there, and a hash of the whole file only in some records. So a copy of a package can be checked against what was made, and a copy of an original against what was read.
- **A folder of a series holds its episodes' folders,** and those of other storages' series nothing else. The series' own files and its episodes move apart.

The constraints: an installation with one storage must not notice; no original is deleted because of a move before its copy was read back and compared; nothing is deleted on a storage that is away.

## Decision

```mermaid
flowchart LR
  F["a finished title<br/>on “fast”"] --> C["copied into the work<br/>folder of “large”"]
  C --> R["read back<br/>and compared"]
  R --> S["renamed, and switched<br/>in one transaction"]
  S --> O["old copy stays<br/>24 hours"]
  O --> D["deleted, once the new<br/>one was looked at again"]
```

1. **One field of a storage says where its finished titles go: `finishedTo`.** It is `stay`, the default, or the name of another storage. An admin sets it where the other fields of a storage are set, without a restart. That is the whole setting. It serves both cases, the quick storage in front of the large one and the old storage that is emptied onto the new one.

   The storage named has to be one whose own titles stay. So a title moves once and never in a circle.

   *Not chosen:* a mark on the large storage, “keeps finished titles”. With three storages it does not say whose. *Not chosen:* a field of the platform's resource: it would restart every media workload. *Not chosen:* moving by age, by free space or by how often a title is watched. Each needs figures an admin has to find, and the simple rule already keeps the quick storage free. *Not chosen:* an automation ([ADR-0027](./0027-automations-between-the-steps.md)). What a move must hold to, the room and what a storage that is away is owed are the catalog's own. A flow can call the command that moves one title (decision 9).

2. **A title is finished when nothing is under way or due for it.** That is asked of the catalog, not of a clock:

   | It is finished when | It is not while |
   |---|---|
   | its newest version is whole, or it has an original alone and is taken in | a step of it waits, runs or will be tried again, or a read of it that was handed out has not reported |
   | what is to become of its original is decided: deleted, or kept, for whatever reason | its original is due to be deleted or lies in the trash, or a replaced version or original has time left |
   | | an encode again is queued, an extra is being made, a place for a file of it is promised |

   A step that has failed for good holds nothing up. A title whose version is damaged, or whose file is gone, stays where it is and is listed.

   Each episode moves by itself, together with the episodes its file covers. The series' own folder, with its texts, pictures and extras, moves with the first of its episodes that does.

   *Not chosen:* a waiting time after the package. It would be a second setting, and it would guess at what the catalog knows.

3. **A move copies, reads back, switches, and deletes last.** One move is one row in a table of the catalog, so a restart goes on where it was and nothing it owes is forgotten.

   1. **Copy.** The title's whole folder goes into `.work/moving/` of the target, a series' without its episodes. Each file is hashed while it is read and compared with the hash on record; an original without one by its size and its quick hash. A file that differs already on the old storage is damage: the title is not moved, and is listed. Where nothing differs, this reading counts as the full check every new version gets once, so nothing is read twice for it.
   2. **Read back.** Every file is read again from the target, not from memory, and compared.
   3. **Switch.** Under the lock every change of a title takes, the old folder is compared with what was copied. A description, a picture, an event or a subtitle that is new is copied too; a package or an original that is new begins the move again. The copy is renamed into its place, and one transaction gives the title its storage and its paths their new beginning: every path below the title's folder, in the 17 columns, and none beside it. It puts back when the file was last changed and since when it is missing. What people see changes in that transaction, all at once. Nobody is told: no message goes out, as the title was neither removed nor added, and who keeps a name asks the catalog again.
   4. **Delete.** The old folder stays 24 hours for whoever is watching. Where a step waits for room on that storage it goes sooner, after four hours at the least, longer than nearly any film lasts. chino-stream reads an old place for 10 minutes at most after the switch, and for as long as a job or an answer that began before lasts: minutes for a segment, half an hour for a subtitle, the length of a film for one sent as a single file. Before it goes both storages have to be connected, and every file of it has to be at its new place with its size, but for those the catalog itself removed since.

   The old copy is deleted, not put into the trash. The trash would keep the room for another day and holds nothing the new place does not. This changes ADR-0028, decision 8.

   *Not chosen:* deleting file by file while copying. *Not chosen:* links from the old place to the new: none leads from one storage to another.

4. **Everything else goes before a move.**

   | While a title moves | Then |
   |---|---|
   | it is being watched | it goes on, before the switch from the old folder, after it from the new one |
   | it is to be encoded or packaged again, or gets a better file | the move ends, its copy is deleted, the work begins at once; the title moves when it is finished again |
   | it gets a subtitle, a new text or a picture | the change is made; the switch takes it along |
   | it is removed | the move ends; both copies go |
   | either storage goes away | the move waits, and goes on when it is back; before the switch the title is where it was, after it the old copy stays owed |
   | a step waits because its worker hasn't mounted the target | no move begins there; the title stays, the move waits |
   | the target fills up | the copy is deleted, the title stays, the move waits for room |
   | an older backup of the catalog is restored | a title that is not on its storage, which is connected, is looked for at the same path on the others, and taken up there once its folder is whole |

   The last row is part of the first step. Without it a restored catalog would call every title moved since then gone.

5. **One title moves at a time,** at most as fast as `library.move.rate` says, 40 MiB a second by default, and in the hours `library.move.window` names, any time by default. Both are settings of the catalog like those of its other passes. At the default a terabyte takes about 13 hours, the reading back included. The copy is written to the disk in small portions, so that no single access comes near the 10 seconds after which a storage counts as away.

6. **Room is counted as for any other job, and moves come last.** The target is asked for what the folder holds; a move gets room only when no step waits for it there. When the target is full or away, moves wait and nothing is deleted. The quick storage then fills up, and new titles do what its `whenFull` says.

   So the quick storage needs room for: what it leaves free, three times the originals being made at once, and what arrives in about 30 hours, since a title may go up to 6 hours after it is finished and its old copy stays a day.

7. **A storage is emptied by the same field.** An admin gives the new titles to another storage, sets `finishedTo` of the old one, and waits. Titles play meanwhile. When no title lies on it any more it is taken out like any other. Where another storage passes its titles on to the old one, that one is pointed at the new storage first, as a chain is refused. What does not move is listed with the reason.

   The first storage can be emptied and not taken out: people and the platform's own folders stay on it. What is left is small, and is copied with the platform stopped, as ADR-0028 says of a whole storage.

8. **An admin sees attributes and values.** Of a storage: where its finished titles go, and how many are still to go. Of a move: the title, from, to, the state (waiting, copying, checking, moved, stays), what it waits for, the size and how much is done. `zae` and the console show the same.

9. **A flow can move a title too.** The command that moves one is open to automations, with a key, a plan (which title, from where, where to, how much) and a wait until it is switched. It counts as one that lets something go, because an original its own storage kept may be retired on the other. A flow chooses what goes, when and how many, by age, size, kind or library; `finishedTo` passes on every finished title and needs no flow. How a title moves is the catalog's either way. What a flow lacks today is a list of titles by storage and age: L.C45, a change of its own.

   A wait ends after 60 minutes at most. At the default rate that is enough for about 75 GB, copied and read back. For a series, or a title that may wait for room, a flow orders the move and goes on.

10. **The titles' files are checked again after a time an admin sets.** Moves read every file once and find damage there; a title that never moves is read by nobody. The setting is a number of days, never by default.

## In which order

Each step is of use when it is released, and none needs the next. All of them need the first package of ADR-0028 and the names of ADR-0032 released.

| Step | Change | Brings | Repositories | Size | Stands |
|---|---|---|---|---|---|
| 1 | L.C27 | an admin moves one title and has the room back | `katalog-manager` | large | built |
| 2 | L.C31 | finished titles move by themselves | `katalog-manager` | medium | built |
| 3 | L.C32 | a storage is emptied and replaced while titles play | `katalog-manager`, `zaentrum` | small | built |
| 4 | K.C38 | the same in the console, after K.C37 | `katalog-manager-ui` | small | approved |
| 5 | L.C33 | damage is found before somebody watches | `katalog-manager` | small | approved |

chino-stream, the live worker, the pipeline's workers and the operator need no change: each opens a file by its name and its own mounts.

## Consequences

- The quick storage stays free for new titles, and hardware can be replaced without stopping the platform.
- An installation with one storage has no field, no table row and no file more.

What it costs:

- **Every title is written once more and read once more** where a storage passes its titles on.
- **For a day both storages hold it.** The quick storage has to be large enough for that.
- **A title encoded again is made on the storage it is kept on,** the large one, and at that one's pace.
- **A title is away when the storage it moved to is.** A large storage that is away takes nearly the whole library with it, as with one storage today.
- **katalog-manager can't see what chino-stream has mounted.** Where that lacks the target, a title that moved there can't be played until the volume is mounted. The chart mounts every volume in both.
- **The kept originals move too,** and take the room of the large storage. Until originals can be retired on a further storage by its name (L.C26), those of a further storage are kept and move along; on the storage they come to, that one's rule holds, and they may be retired there. With L.C26 they can go on the quick storage first, and are not copied.

What it rules out:

- A chain of storages, and moving titles back because they are watched often.
- Two moves at a time, until one is shown to be too slow.
- A copy kept on both storages as a safeguard. That is a backup's work.

## To prove first

- **That the reading back reads the storage.** On a network share the files just written may be answered from the machine's own memory. A file changed on the server behind the mount has to be found.
- **A title that plays through a move,** on a network share, in each app: at the switch, and when the old copy goes.
- **The portions of the copy:** that none comes near 10 seconds on a slow share while others write to it.
- **The rate:** that playback from both storages goes on undisturbed at the default.
