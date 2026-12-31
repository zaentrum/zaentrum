# The catalog and the pipeline

The capabilities of the catalog, the library and its originals, and the pipeline
that prepares titles to play. Three chapters describe them in part,
[the library](../catalog/library.md),
[the catalog console](../catalog/console.md) and
[preparing titles to play](../catalog/pipeline.md), as do the
[architecture](../../docs/architecture.md) and the decision records, and the
[library format](../../docs/library/README.md) is its own document. The columns are
explained in [how to read it](./README.md#how-to-read-it); every row comes from
[capabilities.csv](./capabilities.csv).

<!-- generated: areas -->
## The catalog

What the library holds, as the catalog knows it: scanning, details, metadata, the rules a title must meet. Specified in [catalog console](../catalog/console.md). Depth: working. For the goal [Keep the library](../goals/README.md#keep-the-library).

| Capability | Who | Portal | Catalog console | CLI | Spec |
|---|---|---|---|---|---|
| Scan the library for new, moved and missing files | admin | built | partial | built | [self hosting](../../docs/self-hosting.md), [extras](../../docs/extending/extras.md), [First run](../portal/settings.md#first-run), [catalog library](../catalog/library.md) |
| Hand a file on disk to the catalog as a title, by its outside identity | addon | — | — | — | [ingest](../../docs/extending/ingest.md), [0012 catalog identity for addons](../../docs/adr/0012-catalog-identity-for-addons.md) |
| Add a trailer or other extra to a title, remove one, or package them again | admin | — | no | no | [extras](../../docs/extending/extras.md), [catalog console](../catalog/console.md) |
| Set the metadata key the catalog looks titles up with | admin | built | built | built | [self hosting](../../docs/self-hosting.md), [First run](../portal/settings.md#first-run) |
| Fill titles' texts, artwork, cast and crew and age ratings from a reference database | system | — | partial | partial | [metadata](../../docs/library/metadata.md), [self hosting](../../docs/self-hosting.md), [From a terminal](../catalog/console.md#from-a-terminal), [The points](../catalog/pipeline.md#the-points) |
| Match a title by hand: search again by a corrected title, or pin its TMDB id | admin | — | built | partial | [From a terminal](../catalog/console.md#from-a-terminal) |
| Edit a title's texts, genres, tags and age rating by hand, kept from enrichment | admin | — | partial | partial | [metadata](../../docs/library/metadata.md), [catalog console](../catalog/console.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Remove a title from the catalog, and its files and package when asked | admin | — | built | built | [record](../../docs/library/record.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Correct the language of a title's audio or subtitle track | admin | — | built | built | [From a terminal](../catalog/console.md#from-a-terminal) |
| Browse every title with its state and files, its episodes, and each person's credits | admin | — | partial | partial | [architecture](../../docs/architecture.md), [catalog console](../catalog/console.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Change the catalog's settings | admin | — | partial | no | [catalog console](../catalog/console.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| See which titles break the master spec's rules, and why | admin | — | built | built | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Read what the library holds, by catalog id or by a title's outside identity | addon | — | — | — | [holdings](../../docs/extending/holdings.md), [0012 catalog identity for addons](../../docs/adr/0012-catalog-identity-for-addons.md), [0003 catalog cqrs sole writer](../../docs/adr/0003-catalog-cqrs-sole-writer.md) |
| Read a title's original or its subtitles straight from the catalog | system | — | — | — | — |
| Add a folder that already holds films or shows to the library, from the console | admin | — | no | no | [Getting content in](../../docs/self-hosting.md#getting-content-in), [catalog library](../catalog/library.md) |
| Keep several libraries, each with its own folders, kind and audience | admin | — | partial | no | [catalog library](../catalog/library.md) |
| Take in new files by themselves, on a schedule or as they arrive | system | — | partial | — | [catalog library](../catalog/library.md) |
| Read a title's details and artwork from the files kept beside it | system | — | no | — | [catalog library](../catalog/library.md) |
| Fill titles' details without a key of the admin's own | system | — | no | — | [First run](../../docs/self-hosting.md#first-run) |
| Choose a title's poster and backdrop, or give it one's own | admin | — | no | no | [catalog console](../catalog/console.md) |
| Put titles into a collection everyone sees | admin | — | no | built | [catalog library](../catalog/library.md) |
| Add a subtitle file to a title from the console | admin | — | no | no | [catalog console](../catalog/console.md) |
| List the titles enrichment could not match, and describe one by hand | admin | — | partial | partial | [catalog console](../catalog/console.md) |
| See which titles may be matched to the wrong movie, and answer: match, file, part or right | admin | — | no | partial | [Matches to check](../catalog/console.md#matches-to-check), [Match by hand and describe by hand](../catalog/console.md#match-by-hand-and-describe-by-hand) |
| See which episodes of a series the library lacks, and list every one of them | admin | — | built | built | [Missing episodes](../catalog/console.md#missing-episodes) |
| Move a title into another library | admin | — | no | no | [catalog library](../catalog/library.md) |

- Scan the library for new, moved and missing files: The console scans one library or every one and lists every scan, not the files passed over; the CLI lists scans and their files
- Hand a file on disk to the catalog as a title, by its outside identity: In-cluster only; idempotent on the path, where a scan's title takes the identity. A title held with another file is refused (409)
- Add a trailer or other extra to a title, remove one, or package them again: API only: the console's trailers tab lists a title's links, not its extras. Addons and Jobs take one in with POST /api/extras
- Set the metadata key the catalog looks titles up with: A TMDB key, write-only, checked with TMDB first: a refused one is not stored. Cleared, the env default (katalog-tmdb Secret) holds
- Fill titles' texts, artwork, cast and crew and age ratings from a reference database: Console: enrich one title again. Pending titles, people, ratings and backdrops API only. A video still fills missing artwork
- Match a title by hand: search again by a corrected title, or pin its TMDB id: For a title the search got wrong, or one scanned before there was a key, which is listed by its file name
- Edit a title's texts, genres, tags and age rating by hand, kept from enrichment: Console: title, year, tagline, description, the lock. The other fields, their sources, emptying or giving back one, a new title: API only
- Remove a title from the catalog, and its files and package when asked: A show takes its episodes; files go only when ticked and the title typed. Each removal is logged; the log is API only
- Correct the language of a title's audio or subtitle track: Wins over the file's tag; the packager labels the track with it the next time it packages the title
- Browse every title with its state and files, its episodes, and each person's credits: Movies, series and other as views of their own, a series on one page; what is left is with K.C5 and K.C25
- Change the catalog's settings: Beyond its four API keys, a table of keys and values: a key is typed by hand; the console names no other setting or its values
- See which titles break the master spec's rules, and why: Against the rules the transcoder and packager report, checked in the background; sorted on the server, saved as CSV
- Read what the library holds, by catalog id or by a title's outside identity: With the addon's service account; holdings are refused to a capped token (403). The apps' reads of this API are chino rows
- Read a title's original or its subtitles straight from the catalog: Kept from an earlier service; nothing calls it: chino-stream serves playback and subtitles
- Add a folder that already holds films or shows to the library, from the console: API only: the catalog takes in further folders, on the media volume or a further one; no page or command adds one
- Keep several libraries, each with its own folders, kind and audience: The console lists the titles and the scans by library and scans one; no page or command makes, changes or deletes a library
- Take in new files by themselves, on a schedule or as they arrive: on arrival, at intervals and nightly; an existing catalog's libraries are manual at first; the scans view shows it, no page sets it
- Read a title's details and artwork from the files kept beside it: details files are read; files of artwork are not; no page shows the files
- Fill titles' details without a key of the admin's own: the published images carry no key; a file scanned without one is listed by its file name
- Choose a title's poster and backdrop, or give it one's own: a title shows the artwork enrichment found
- Put titles into a collection everyone sees: API and CLI only: no page makes or changes a collection, and no app shows one
- Add a subtitle file to a title from the console: a subtitle file beside the video is taken in by a scan; an addon can attach one
- See which titles may be matched to the wrong movie, and answer: match, file, part or right: in no release yet: zae reads the checks and viewers (K.C48, K.C52, K.C53 in part); the server takes answers (K.C50), which no face gives
- See which episodes of a series the library lacks, and list every one of them: Since v0.8.0
- Move a title into another library: API only

| Key | Changes | Next | Served by | Settings |
|---|---|---|---|---|
| `scan-library` | L.C6, K.C21, K.C22 | build | `katalog-manager mutation triggerScan`, `katalog-manager query scanJobs`, `katalog-manager query scanJob` and 8 more | `extras-scan`, `step-timeouts`, `scan-report-limit`, `episodes-per-file`, `catalog-events` |
| `hand-over-file` | — | — | `katalog-manager POST /api/ingest` | `episodes-per-file` |
| `manage-extras` | K.C17, K.C18, K.C31 | build | `katalog-manager mutation addExtra`, `katalog-manager POST /api/extras`, `katalog-manager mutation removeExtra` and 3 more | `removed-extra-grace`, `extras-scan` |
| `set-metadata-key` | — | — | `katalog-manager mutation setSecretSetting`, `katalog-manager mutation clearSecretSetting`, `zaentrum-portal POST /api/portal/setup/metadata` and 1 more | `metadata-key`, `key-check-timeout` |
| `enrich-titles` | 12.C10, K.C28, S.C10, S.C11, S.C16 | build | `katalog-manager mutation enrichOne`, `katalog-manager mutation enrichPending`, `katalog-manager mutation retryNotFound` and 9 more | `ratings-countries`, `credit-roles`, `metadata-language`, `metadata-refresh`, `keyframe-artwork`, `fallback-metadata-key`, `artwork-source-keys`, `credit-caps`, `metadata-key`, `catalog-events` |
| `match-title` | K.C8, K.C9, K.C28, K.C49, L.C46, S.C20 | build | `katalog-manager mutation identify`, `katalog-manager query matchCandidates` | — |
| `edit-title` | K.C6, K.C7, K.C8, K.C9, K.C28 | build | `katalog-manager mutation updateItem`, `katalog-manager mutation createItem`, `katalog-manager mutation setItemGenres` and 3 more | `ratings-countries` |
| `remove-title` | K.C28 | — | `katalog-manager mutation deleteItem`, `katalog-manager query deletedItems`, `katalog-manager mutation removeLeftovers` and 2 more | — |
| `set-track-language` | K.C28 | — | `katalog-manager mutation setTrackLanguage` | — |
| `browse-catalog` | K.C2, K.C3, K.C4, K.C5, K.C25, K.C28, K.C33, K.C34, K.C35, K.C36, K.C39, K.C43 | build | `katalog-manager query items`, `katalog-manager query movies`, `katalog-manager query series` and 17 more | `series-episodes-page` |
| `change-catalog-settings` | K.C23, K.C24, K.C30 | build | `katalog-manager query settings`, `katalog-manager mutation createSetting`, `katalog-manager mutation updateSetting` and 3 more | — |
| `check-compliance` | K.C29 | — | `katalog-manager query pipelineRules`, `katalog-manager query libraryCompliance`, `katalog-manager mutation refreshCompliance` and 3 more | `compliance-pass`, `compliance-readers`, `compliance-nightly`, `compliance-tolerance`, `rules-report-interval`, `compliance-report-page`, `shown-languages`, `video-caps` |
| `read-library-holdings` | — | — | `katalog-api ANY /api/v1`, `katalog-api GET /api/v1/holdings` | `holdings-page-size` |
| `read-originals-directly` | — | — | `katalog-manager GET /api/play/{itemId}`, `katalog-manager GET /api/subtitles/items/{itemId}`, `katalog-manager GET /api/subtitles/{subId}` | — |
| `add-library-folder` | L.C4, L.C5, L.C18, L.C19, K.C20 | build | `katalog-manager mutation addLibraryFolder`, `katalog-manager mutation removeLibraryFolder`, `katalog-manager query folderChoices` and 1 more | — |
| `keep-several-libraries` | L.C1, L.C2, L.C3, K.C3, K.C4, K.C20, K.C21, P.C5, L.C18, K.C32 | build | `katalog-manager mutation createLibrary`, `katalog-manager mutation updateLibrary`, `katalog-manager mutation deleteLibrary` and 3 more | — |
| `scan-by-itself` | L.C7, L.C8, K.C20, K.C21 | build | — | — |
| `read-local-metadata` | L.C9, L.C10, L.C11 | build | — | — |
| `enrich-without-own-key` | — | later | — | — |
| `choose-artwork` | K.C10, K.C11, K.C31 | build | — | — |
| `curate-collections` | L.C12, L.C13, K.C10, K.C19, K.C32 | build | `katalog-manager mutation createCollection`, `katalog-manager mutation updateCollection`, `katalog-manager mutation deleteCollection` and 8 more | — |
| `add-own-subtitle` | K.C15, K.C16, K.C31 | build | — | — |
| `find-unmatched-titles` | K.C3, K.C4, K.C8, K.C9, K.C28, K.C31 | build | `katalog-manager mutation describeByHand` | — |
| `check-matches` | K.C48, K.C50, K.C51, K.C52, K.C53, S.C20 | build | `katalog-manager query matchChecks`, `katalog-manager mutation answerMatch`, `katalog-manager GET /api/library/wrong` and 1 more | — |
| `find-missing-episodes` | K.C40, K.C41, K.C42 | — | `katalog-manager query episodeGaps`, `katalog-manager GET /api/manage/gaps.csv`, `katalog-manager GET /gaps.csv` | `episode-list-refresh` |
| `move-title-library` | L.C3, K.C7, K.C32 | build | `katalog-manager mutation moveTitles`, `katalog-manager query titlesFingerprint` | — |

## The library and its originals

The packages the apps play, and the originals they were made from: verified, then retired. Specified in [catalog library](../catalog/library.md). Depth: working. For the goal [Keep the library](../goals/README.md#keep-the-library).

| Capability | Who | Portal | Catalog console | CLI | Resource | Spec |
|---|---|---|---|---|---|---|
| Retire an original once its package is verified and lacks nothing the spec keeps | system | — | no | — | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [versions](../../docs/library/versions.md), [migrating](../../docs/library/migrating.md), [record](../../docs/library/record.md), [What is never handed over](../catalog/pipeline.md#what-is-never-handed-over) |
| Keep titles on more than one storage, and choose which takes the new ones | admin | — | built | built | — | [Storages](../catalog/library.md#storages) |
| Mount a storage at another place in each service | operator | — | — | no | no | [How a file is named](../catalog/library.md#how-a-file-is-named), [0032 a file is named by its storage and a path](../../docs/adr/0032-a-file-is-named-by-its-storage-and-a-path.md) |
| Have an automation choose the storage of each new title | admin | no | no | no | — | [The storage of a new title](../catalog/pipeline.md#the-storage-of-a-new-title) |
| Move a title from one storage to another while it may be playing | admin | — | built | built | — | [Moving a title](../catalog/library.md#moving-a-title), [0029 finished titles move by themselves](../../docs/adr/0029-finished-titles-move-by-themselves.md) |
| Move finished titles to another storage by itself, and empty a storage that way | admin | — | built | built | — | [Finished titles that move by themselves](../catalog/library.md#finished-titles-that-move-by-themselves), [0029 finished titles move by themselves](../../docs/adr/0029-finished-titles-move-by-themselves.md) |
| Verify each new version against its own checksums, by a reader apart from the packager | system | — | no | — | — | [record](../../docs/library/record.md), [The other facts](../catalog/pipeline.md#the-other-facts), [The titles' files checked again](../catalog/library.md#the-titles-files-checked-again) |
| Retire the originals of chosen titles: a dry run first, then a run of what it found | admin | — | no | — | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md) |
| Hold a title's originals so that none is retired | admin | — | no | no | — | — |
| Decide whether an original another file replaced may go when it gives up more | admin | — | no | — | — | — |
| Give a title another file and keep its id, history, ratings and progress | addon | — | — | — | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md) |
| Encode queued titles again at a set pace and in set hours | system | — | partial | partial | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Queue titles that break a rule to be processed again under the current rules | admin | — | built | built | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Keep a title that gets no package playable from its original in the library | system | — | no | — | — | — |
| Move a platform's store into the library layout, verify it, and undo it | operator | — | — | — | — | [migrating](../../docs/library/migrating.md), [record](../../docs/library/record.md) |
| Check a title's files on disk: its original, its package, and whether they match | admin | — | built | built | — | [From a terminal](../catalog/console.md#from-a-terminal) |
| Fill in what the catalog records of titles' originals: probe, size and tracks | admin | — | no | — | — | — |
| Take a title out of the library again as one ordinary file | admin | — | no | no | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [catalog library](../catalog/library.md) |
| Back up the library's files along with the databases | operator | no | — | no | no | — |
| Rebuild the catalog from the library's files after the database is lost | operator | — | no | no | — | — |
| Find titles whose files and catalog disagree after a restore, and put them in step | admin | — | no | no | — | — |

- Retire an original once its package is verified and lacks nothing the spec keeps: Off until library.originals says delete-after-package; v2 layout. Held titles stay. The console shows no retire state
- Keep titles on more than one storage, and choose which takes the new ones: Since v0.8.0. The console has the view only with a further volume mounted or a second storage made. Not built: L.C25, L.C26, L.C29, L.C30
- Mount a storage at another place in each service: Since v0.8.0; services that ask for no names still get full paths (L.C43); the catalog's own places can't change (L.C44)
- Move a title from one storage to another while it may be playing: In no release. In the console (K.C38) and with zae; L.C45 is proposed
- Move finished titles to another storage by itself, and empty a storage that way: In no release. Set and followed in the console (K.C38) and with zae
- Verify each new version against its own checksums, by a reader apart from the packager: Newest first, every file's hash. One that fails is kept and retried. With library.verify.again, files are read again. Not in the console
- Retire the originals of chosen titles: a dry run first, then a run of what it found: API only; v2 layout. Dry runs alone by default; a run takes what its dry run found, each title checked again
- Hold a title's originals so that none is retired: API only; a show's hold is its episodes'. The retire job then leaves them, whatever library.originals says
- Decide whether an original another file replaced may go when it gives up more: API only. Lists the originals held for an admin with what each gives up against the title's master; accept or keep
- Give a title another file and keep its id, history, ratings and progress: Addons library.replace.clients names; admins too, API only. With v2 the old original stays superseded till the new one verifies
- Encode queued titles again at a set pace and in set hours: The rules view and zae show the queue's counts and pace; clearing it, and its oldest and newest titles, API only
- Queue titles that break a rule to be processed again under the current rules: A selection, or every title the filter matches. One that processing again can't help is not queued, and says why
- Keep a title that gets no package playable from its original in the library: v2 layout: after a refused transcode or a packaging that failed for good, the original gets a version of its own; admins by hand
- Move a platform's store into the library layout, verify it, and undo it: A staging tool, then the catalog's routes with a service token; no zae command. library.layout v2 switches the scan and workers
- Check a title's files on disk: its original, its package, and whether they match: Read-only: ok, no package, original missing, stale, codec mismatch, retired or lost; a show rolls up its episodes
- Fill in what the catalog records of titles' originals: probe, size and tracks: API only, for titles packaged before the catalog kept these; running one again changes nothing
- Take a title out of the library again as one ordinary file: API only: a movie or an episode comes back as one file, from its package or original; no page or command; a whole series is refused
- Back up the library's files along with the databases: the backups are dumps of the bundled databases; the media volume is left to its storage
- Rebuild the catalog from the library's files after the database is lost: a tool outside the platform reads the records of the id-named layout; nothing in the platform starts it

| Key | Changes | Next | Served by | Settings |
|---|---|---|---|---|
| `retire-originals` | K.C13, S.C3 | build | — | `originals-policy`, `retire-delay`, `retire-rate`, `trash-grace`, `verify-mode`, `verify-max-age`, `verify-reads`, `library-layout` |
| `keep-several-storages` | L.C20, L.C21, L.C22, L.C23, L.C24, L.C25, L.C26, L.C28, L.C29, L.C30, K.C37 | — | `katalog-manager mutation addStorage`, `katalog-manager mutation updateStorage`, `katalog-manager mutation removeStorage` and 4 more | — |
| `mount-storage-anywhere` | L.C37, L.C38, L.C39, L.C40, L.C41, L.C42, L.C43, L.C44 | build | — | — |
| `choose-storage-by-automation` | S.C17, S.C18, S.C19 | build | — | — |
| `move-title-storage` | L.C27, L.C45, K.C38 | — | `katalog-manager mutation moveTitle`, `katalog-manager mutation endMove`, `katalog-manager query movePlan` and 1 more | `move-rate`, `move-window` |
| `pass-on-finished-titles` | L.C31, L.C32, K.C38 | — | `katalog-manager mutation updateStorage`, `katalog-manager query storages`, `katalog-manager query storageMoves` | `move-rate`, `move-window` |
| `verify-versions` | K.C12, K.C13, L.C33, S.C3 | build | — | `verify-new`, `verify-mode`, `verify-max-age`, `verify-reads`, `verify-retry`, `verify-again` |
| `retire-list` | — | later | `katalog-manager mutation retireOriginals`, `katalog-manager mutation stopRetireRun`, `katalog-manager query retireRun` | `retire-list-mode`, `retire-list-max-age`, `retire-rate`, `retire-list-size`, `retire-list-tries`, `library-layout` |
| `hold-originals` | K.C13, K.C31 | build | `katalog-manager mutation holdOriginal` | — |
| `decide-superseded` | — | later | `katalog-manager query supersededOriginals`, `katalog-manager mutation decideSupersededOriginal` | `superseded-accept`, `superseded-delay`, `retire-rate` |
| `replace-title-file` | — | — | `katalog-manager mutation replaceSource`, `katalog-manager query replaceSourceDone` | `replace-clients`, `superseded-delay`, `superseded-accept`, `superseded-grace`, `library-layout` |
| `reencode-queue` | K.C29 | build, the rest later | `katalog-manager POST /api/library/reencode`, `katalog-manager GET /api/library/reencode`, `katalog-manager mutation clearReencodeQueue` and 1 more | `reencode-rate`, `reencode-inflight`, `reencode-window`, `retry-interval` |
| `queue-rework` | K.C29 | — | `katalog-manager mutation queueRework`, `katalog-manager mutation queueReworkMatching` | — |
| `take-in-title` | — | later | `katalog-manager POST /api/items/{id}/takein` | `library-layout` |
| `move-to-library` | — | — | `katalog-manager POST /api/library/migrations/{run}/adopt`, `katalog-manager POST /api/library/migrations/{run}/revert`, `katalog-manager POST /api/library/migrations/{run}/names` and 4 more | `library-layout` |
| `check-title-files` | K.C28 | — | `katalog-manager mutation validateItem` | `small-file-threshold` |
| `backfill-source-facts` | — | later | `katalog-manager mutation backfillSourceProbes`, `katalog-manager mutation backfillSourceSizes`, `katalog-manager mutation backfillSourceTracks` | — |
| `export-title` | L.C16, L.C17, L.C18, K.C14 | build | `katalog-manager mutation requestExport`, `katalog-manager query exportOptions` | — |
| `back-up-library` | — | ruled out | — | — |
| `rebuild-catalog-from-library` | — | later | — | — |
| `match-catalog-to-library` | — | later | — | — |

## Preparing titles to play

What happens to a new title: analysed, encoded, packaged, given subtitles; and encoding while it plays. What an admin can set of each step, and what is decided between two. Specified in [catalog pipeline](../catalog/pipeline.md). Depth: working. For the goal [Keep the library](../goals/README.md#keep-the-library).

| Capability | Who | Catalog console | CLI | Resource | Spec |
|---|---|---|---|---|---|
| Find a title's intro, recap and credits | system | built | — | — | [11.8](../chino/playback.md#118-skip-and-up-next), [The steps](../catalog/pipeline.md#the-steps) |
| Read a title's chapters from its original, and of titles that miss them at a set pace | system | partial | — | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [11.3](../chino/playback.md#113-the-player-on-a-computer) |
| Settle titles whose chapters can't be read, or put back chapters a read replaced | admin | no | — | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md) |
| Measure the picture inside a title's frame, and of titles that lack it at a set pace | system | no | — | — | [11.11](../chino/playback.md#1111-the-picture), [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md) |
| Read whether a title's original carries closed captions, at a set pace | system | no | — | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md) |
| Encode a title's video to the master spec, copying a source that already meets it | system | built | — | built | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [0002 prepackaged playback](../../docs/adr/0002-prepackaged-playback.md), [11.9](../chino/playback.md#119-quality-names), [The steps](../catalog/pipeline.md#the-steps) |
| Package a title to play: segments, audio, subtitles, scrub thumbnails and checksums | system | built | — | built | [0002 prepackaged playback](../../docs/adr/0002-prepackaged-playback.md), [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [README](../../docs/library/README.md), [The steps](../catalog/pipeline.md#the-steps) |
| Encode and package a title's extras on a chain of their own | system | no | — | built | [extras](../../docs/extending/extras.md) |
| Package a title now, or encode it again under the pipeline's current settings | admin | built | built | — | [0015 the package is the master](../../docs/adr/0015-the-package-is-the-master.md), [From a terminal](../catalog/console.md#from-a-terminal) |
| Make subtitles in the instance's languages where a title has none | system | no | — | no | [0014 subtitles in every language](../../docs/adr/0014-subtitles-in-every-language.md), [12.7](../chino/subtitles.md#127-the-subtitles-column), [18.1](../chino/words.md#181-the-word-list) |
| Attach a subtitle file to a title, and remove one it attached | addon | — | — | — | [0014 subtitles in every language](../../docs/adr/0014-subtitles-in-every-language.md) |
| Convert a title as it plays where its package doesn't fit the device or the connection | system | — | — | built | [0013 live rungs safety net](../../docs/adr/0013-live-rungs-safety-net.md), [11.13](../chino/playback.md#1113-when-the-quality-changes-by-itself) |
| Retry failed steps by themselves after a backoff, and take silent ones for failed | system | built | — | — | [Decision points](../catalog/pipeline.md#decision-points) |
| See which steps failed and why, and retry one or every one | admin | built | built | — | [From a terminal](../catalog/console.md#from-a-terminal), [In the console](../catalog/pipeline.md#in-the-console) |
| Follow what the pipeline does to each title, as it happens | admin | built | built | — | [From a terminal](../catalog/console.md#from-a-terminal), [Facts](../catalog/pipeline.md#facts) |

- Find a title's intro, recap and credits: An outside database of intro times first, then black frames, silence, subtitle gaps, chapter names, and an episode's siblings
- Read a title's chapters from its original, and of titles that miss them at a set pace: Kept in the catalog, not the package; an original stays until they are read. The chapters tab lists them; progress API only
- Settle titles whose chapters can't be read, or put back chapters a read replaced: API only. Accepting an unreadable title lets its original go without its chapters
- Measure the picture inside a title's frame, and of titles that lack it at a set pace: From the original: the bars baked into the frame, for the players to fit. Not shown in the console
- Read whether a title's original carries closed captions, at a set pace: From the original, in windows across its length; an original stays until its captions are read. Not shown in the console; progress API only
- Encode a title's video to the master spec, copying a source that already meets it: HEVC within the caps. The resource sets the encoder, the ladder and the segment length (spec.pipeline, features.gpu)
- Package a title to play: segments, audio, subtitles, scrub thumbnails and checksums: Every track as stereo AAC, quiet mixes lifted. 5.1, segment length, default language, HLS subtitles: spec.pipeline
- Encode and package a title's extras on a chain of their own: Transcode, then package: no intro or credits pass, no scrub thumbnails. Their ladder: spec.pipeline.extraLadder. Not in the console
- Package a title now, or encode it again under the pipeline's current settings: The current package plays until the new one is in place. Refused once the original is retired. No app calls chino-api's route
- Make subtitles in the instance's languages where a title has none: The subtitler, run by hand as a Job over a list of titles; no pipeline step. It also makes OCR copies, which ADR-0015 rules out
- Attach a subtitle file to a title, and remove one it attached: Kept as WebVTT beside the title's version, labelled by how it was made (AI, OCR); nothing is packaged again
- Convert a title as it plays where its package doesn't fit the device or the connection: By default chino-stream's own encoder; spec.liveWorker, mode on, sends it to the live worker. Rungs beside the package not built
- Retry failed steps by themselves after a backoff, and take silent ones for failed: Three runs in a row, waits of 1 min doubling to 1 h, then failed for an admin. The processing view shows the policy
- See which steps failed and why, and retry one or every one: Each step's titles by state; the failed ones with their last error, the latest first, 100 at most in the console
- Follow what the pipeline does to each title, as it happens: A feed of step changes, in plain words or technical, pushed live by the catalog's stream

| Key | Changes | Next | Served by | Settings |
|---|---|---|---|---|
| `find-intro-credits` | 11.C39, S.C4, S.C7 | — | `katalog-manager PUT /api/segments/items/{itemId}`, `katalog-manager DELETE /api/segments/items/{itemId}`, `katalog-manager PUT /api/segments/items/{itemId}/byhand/{kind}` and 8 more | `intro-times-lookup`, `analyzer-error-wait`, `step-heartbeat`, `intro-search-window`, `credits-search-window`, `intro-sibling-agreement`, `segment-max-share`, `worker-poll-interval` |
| `read-chapters` | — | later | `katalog-manager PUT /api/chapters/items/{itemId}`, `katalog-manager GET /api/chapters/items/{itemId}`, `katalog-manager DELETE /api/chapters/items/{itemId}` and 2 more | `chapters-backfill`, `chapters-backfill-window`, `chapters-backfill-inflight`, `chapters-backfill-rate`, `chapters-backfill-records`, `chapters-backfill-lease`, `chapter-backfill-claims`, `chapter-read-timeout`, `chapter-read-failures` |
| `settle-chapter-reads` | — | later | `katalog-manager mutation acceptChapterReads`, `katalog-manager mutation revertChapterReplacement` | `chapter-read-failures` |
| `measure-picture-area` | — | later | `katalog-manager GET /api/picture/items/{id}`, `katalog-manager PUT /api/picture/items/{id}`, `katalog-manager GET /api/picture/extras/{id}` and 3 more | `picture-backfill`, `picture-backfill-window`, `picture-backfill-inflight`, `picture-backfill-rate`, `picture-backfill-lease`, `picture-on-arrival`, `picture-backfill-claims`, `picture-nice`, `picture-threads`, `picture-pass-deadline`, `picture-measure-again` |
| `read-closed-captions` | — | later | `katalog-manager POST /api/captions/claim`, `katalog-manager PUT /api/captions/sources/{sourceId}`, `katalog-manager query captionReads` and 1 more | `captions-backfill`, `captions-backfill-window`, `captions-backfill-inflight`, `captions-backfill-rate`, `captions-backfill-lease` |
| `transcode-title` | S.C4, S.C6, S.C10, S.C12, S.C13 | — | `katalog-manager GET /api/analyze/items/{id}`, `katalog-manager PUT /api/analyze/items/{id}/steps/{step}` | `video-caps`, `decoder`, `x264-preset`, `x264-crf`, `x265-preset`, `x265-crf`, `encode-stall-timeout`, `worker-poll-interval`, `rules-report-interval` |
| `package-title` | S.C4, S.C7, S.C8 | — | `katalog-manager POST /api/items/{id}/packaging-complete`, `katalog-manager GET /api/analyze/items/{id}`, `katalog-manager PUT /api/analyze/items/{id}/steps/{step}` and 1 more | `shown-languages`, `keep-single-language`, `surround-bitrate`, `old-package-grace`, `packager-error-wait`, `stereo-loudness`, `trickplay-interval`, `trickplay-size`, `superseded-grace`, `worker-poll-interval`, `rules-report-interval` |
| `package-extras` | — | later | `katalog-manager GET /api/analyze/extras/{id}`, `katalog-manager PUT /api/analyze/extras/{id}/steps/{step}`, `katalog-manager POST /api/extras/{id}/packaging-complete` | `extra-step-timeouts` |
| `process-again` | K.C28 | — | `katalog-manager mutation packageItem`, `katalog-manager mutation reencodeItem`, `katalog-manager POST /api/items/{id}/package` and 2 more | `superseded-grace`, `old-package-grace` |
| `make-subtitles` | 12.C3 | build | `katalog-manager POST /api/library/items/{itemId}/subtitles`, `katalog-manager GET /api/library/subtitles/languages` | `subtitle-languages`, `subtitler-languages`, `asr-threads`, `shown-languages`, `subtitle-fullness` |
| `attach-subtitle` | — | — | `katalog-manager GET /api/library/items/{itemId}/subtitles`, `katalog-manager POST /api/library/items/{itemId}/subtitles`, `katalog-manager DELETE /api/library/items/{itemId}/subtitles/{subtitleId}` and 1 more | `subtitle-languages` |
| `encode-while-playing` | — | — | `live-worker POST /v1/segment`, `live-worker POST /v1/init`, `live-worker POST /v1/subtitle` and 3 more | `live-queue`, `live-deadlines`, `live-attempts`, `live-watchdog`, `live-circuit-breaker`, `live-threads`, `live-tonemap`, `live-hw-frames`, `live-process-timeouts`, `live-audio-bitrate`, `live-diagnostics` |
| `heal-failed-steps` | S.C7, S.C14 | — | `katalog-manager query retryPolicy` | `retry-attempts`, `retry-backoff`, `retry-backoff-max`, `retry-interval`, `step-timeouts`, `step-heartbeat` |
| `retry-steps` | K.C29, S.C14, S.C15 | — | `katalog-manager query processingOverview`, `katalog-manager mutation retryStep`, `katalog-manager mutation retryFailed` and 1 more | `failed-steps-shown` |
| `follow-activity` | K.C29, S.C1, S.C2, S.C3, S.C5 | — | `katalog-manager query activity`, `katalog-manager GET /api/manage/stream` | — |

## Moving in

Taking over a library that exists already on a new installation, in place, phase by phase, with a way back. No screen or command offers it, and its chapter doesn't describe it yet. Specified in [catalog library](../catalog/library.md). Depth: stub. For the goal [Run it oneself](../goals/README.md#run-it-oneself).

No capability yet.
<!-- end: areas -->
