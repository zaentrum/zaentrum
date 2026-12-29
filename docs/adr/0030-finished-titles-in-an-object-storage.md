# ADR-0030: An object storage can keep finished titles, whole and under the same names, and chino-stream serves them; it is built when an installation needs it

**Status:** Proposed · 2026-12-28 · amends [ADR-0028](./0028-several-storages-for-titles.md) (a storage may be an object storage, for finished titles alone: decision 9) · rests on ADR-0029 (zaentrum/zaentrum#939), whose moves bring the titles there · Nothing of it is built, and decision 1 recommends to build nothing yet. Its changes are L.C34, L.C35 and L.C36 of [The library](../../spec/catalog/library.md).

## Context

Large storages are often reached as objects over HTTP, by the interface called S3, and not mounted as a folder. Such a storage has no folders, no rename and no locks. An object is there whole or not at all, and is replaced whole.

What the services do with a title's folder today:

| Who | What it does there | Could it be an object |
|---|---|---|
| packager, transcoder | write, rename, link and lock while a title is made | no |
| katalog-manager, while a title is made or its original retired | renames, moves to the trash, looks again before each deletion | no |
| katalog-manager, afterwards | rewrites the title's description, adds events and pictures, puts an attached subtitle into the version, reads every file to check it | yes: each is a whole small file, or a read |
| chino-stream, a packaged title | reads whole segment files into its memory and serves them from there; writes the playlists anew for each player | yes |
| chino-stream, an original without a package; an export; the captions' and pictures' passes | hand a path to a media tool | only over a copy or an address |
| live worker | reads a playlist and a few segments; may open files alone, never a network address | over a copy of those segments |

So the line lies between a title that is made and one that is finished. A finished title is written to seldom, in whole small files, and read in whole segments.

One more fact weighs on the decision: **an object storage can be a volume already.** There are file systems that keep their data in an object storage and offer it as a shared folder with a rename in one step, and storage systems that offer the same disks as objects and as a shared file system. Below a claim either is a storage of ADR-0028, with no change of the platform. Tools that only show a bucket as a folder, without a rename, are not.

## Decision

1. **Nothing of this is built before an installation asks for it.** A large storage that is mounted does the same work, and the object storage's one gain, no mounted folder, is bought with a second way to do every read, write and check of a title. For an installation that has objects alone, a file system over them is the way today. Decisions 2 to 9 settle how it would be, so that what is built until then does not stand in its way. Three things have to stay true for that, and all three hold: a title's record names no storage and no path; a move is copy, read back and switch, and never a rename between storages; each service reads titles' files through one part of its code.

   *Not chosen:* building it with the moves of ADR-0029. It would double their size, and nobody could say yet whether it is right. *Not chosen:* ruling it out. The interface is common, and the cut between making and keeping is clean.

2. **An object storage takes finished titles and nothing else.** It is named in another storage's `finishedTo`, and titles come to it by a move. It never takes new titles, and has no arrivals folder and no work folder. It can pass its titles on like any other storage, so it can be emptied again.

3. **A title lies there whole, under the same names as on a volume:** `<prefix>/movies/<aa>/<id>/…`, with its record, its events, its pictures, its versions with their checksums, and its original where that is kept. So the library can be rebuilt from the objects alone, by the same rules as from folders, and moving a title back is the same copy the other way.

   *Not chosen:* the package alone, with the record on a volume. A title would lie on two storages, which ADR-0028 rules out. *Not chosen:* one packed file for each title: a segment could be read by its range, but an attached subtitle would write everything anew.

4. **Whole or not at all is the catalog's to say.** Without a rename, a title is there when the catalog's transaction says so, as on a volume. Before it:
   - each object is put with its hash known, read back whole and compared. The storage's own tag of an object is not used: of an object sent in parts it is no hash of its content;
   - `package.json` and then `.complete` are put last, so that a rebuild without the catalog takes no half version for a whole one;
   - the move's row says what was begun. What a broken-off move left is found by listing the title's prefix, and uploads in parts that never ended are listed and ended.

   A version's key is never used for another content. What does change, the title's description and pictures, is replaced by a whole put.

5. **No original is deleted there.** The deletion gate of [ADR-0015](./0015-the-package-is-the-master.md) rests on a rename into the trash and a second look, which objects do not have. Originals that are to go do so before the title moves. One that is kept goes along and stays. Before the old copy on the volume is deleted, the objects are listed anew and compared with what was moved, by name and size.

6. **chino-stream serves the titles, as it does today.** The players see no difference.

   | | Through chino-stream | Signed addresses, straight from the storage |
   |---|---|---|
   | Rights | asked of every session | whoever has the address may read, until it ends |
   | Taking a right away | at once | when the address ends, or the key it was signed with |
   | Browsers | nothing new | the storage has to allow the app's origin, and the header for ranges; a public page that asks an address in the home network needs the person's permission in some browsers |
   | Phones, TVs | nothing new | each has to reach the storage by name and trust its certificate; the TV player's documentation does not say how it treats an address with a long query |
   | Playlists | written for each player: tracks, height limit, subtitles | the same, with every segment's address signed in it, and written anew before the addresses end |
   | Caching | in chino-stream's memory, as today | by the player alone: each session's addresses differ |
   | Load | each byte passes chino-stream once | none |

   *Not chosen for the start:* signed addresses. They spare chino-stream the bytes, which matters to an installation with very many people watching at once. They could be added for the segments of pictures and sound alone, with everything else as it is.

7. **What needs a file gets one.**

   | What | How |
   |---|---|
   | live worker, live rungs | the segments a job needs are fetched into its temporary folder first; it still opens no address |
   | encode again, a new package, a better file, a further version | the title is moved to the storage for new titles first, worked on there, and moves back when it is finished |
   | an original without a package | is not moved to an object storage: it could not be played |
   | captions and pictures read later | the segments they look at, over a temporary copy |
   | a check of a version | reads each object once, as it reads each file |
   | an export | reads the segments in order, over a temporary copy |

8. **Little is asked of the storage,** so that many fit:

   | It has to offer | What for |
   |---|---|
   | put, get, get of a range, head, delete, list by prefix | everything |
   | uploads in parts, with listing and ending those not finished | large files, broken-off moves |
   | what was put is read, and listed, by the next request | reading back, switching |
   | HTTPS, with a certificate the platform is told to trust | the keys, and what is watched |

   Not asked for and not relied on: puts that depend on a condition, versions of objects, checksums the storage computes, rules by which it deletes, allowed origins. Free implementations differ in what they document of these. The catalog is the only writer and holds the title's lock, so it needs no condition. The catalog tries the storage when it is added: it puts, reads, lists, reads a range, sends in parts, ends an upload and deletes. One that keeps older versions of objects does not give room back when a title is removed, which the documentation says.

9. **It is configured in the platform's resource, by a Secret, and used like a storage.** `spec.storage.objectStorages[]` has a name, the endpoint, the bucket, a prefix, the region, whether the bucket is part of the path, the name of a Secret with the two keys, and the name of a Secret with the certificate authority where it is a private one. The operator hands it to katalog-manager, which may write, and to chino-stream and the live worker, whose keys may only read where the admin gives them their own.
   - **The mark** is the object `.storage.json` under the prefix. Connected and away are told by it, as on a volume.
   - **Full** is often not known, as such a storage does not say what is free. An admin may state its size; then the catalog counts what it keeps there against it. Without one it is full when it refuses a write for want of room, and is asked again after 10 minutes.
   - **What was given up on** is the same as on a share: a put or a delete that got no answer may still be carried out. As no key is used for two contents, a late put does no harm; before a title is moved back to the same storage the listing is asked again.

## In which order, once it is wanted

| Step | Change | Brings | Repositories | Size |
|---|---|---|---|---|
| 1 | L.C34 | finished titles are kept in objects: the resource, the mark, the check when it is added, moves to it and back, checks and removals there | `katalog-manager` | large |
| | | | `zaentrum-operator` | medium |
| | L.C35 | and are played from there | `chino-stream` | medium |
| | | | `live-worker` | small |
| 2 | L.C36 | a title there that is worked on again is fetched back by itself | `katalog-manager` | medium |
| | | captions and pictures are read from there | `analyzer` | small |

The two changes of step 1 are released together, as a title must not lie where nobody can play it. After step 1 a title to be worked on again is moved back by hand. The transcoder and the packager need no change.

## Consequences

- The platform stays without a second way to keep titles until one is needed, and nothing built until then has to be undone.
- Whoever has an object storage alone can use it today, through a file system over it, which is one more part that they run.

What it costs, once built:

- Every rule on a title's files holds in two forms, and each is tested in both.
- chino-stream carries every byte twice, in and out.
- An encode again of a kept title copies it twice.

What it rules out:

- Making titles on an object storage.
- A title partly in objects.
- An object storage as the only storage of an installation.

## To prove first

- **That a title starts as quickly** as from a mounted folder: the first segments and a jump, over one real object storage at home and one far away.
- **The whole life of a title** against at least two free implementations: moved there, read back, played, given a subtitle, moved back, removed, and a move broken off at every step.
- **The room given back** after a removal, on each of them.
