# Work packages

The order of the work. The chapters say what is built, as numbered changes;
[scope](./scope.md) says what is left out. This page puts the changes into
packages that are built together, and says which package has to be built
before which.

> **Written by hand, counted by a program.** The packages are
> [packages.csv](./packages.csv): each names its changes, one by one or as a
> whole chapter, and the packages it comes after. A check fails when a change
> that is not withdrawn is in no package or in two, or when a package waits
> for itself.

## How to read it

A **package** is a set of changes that belong together: one chapter's screens,
or one thing that crosses chapters, such as an account's code, which is asked
when an account is chosen (chapter 3) and set in the settings (chapter 16).
A package with no numbered change is work that has to be there before the
changes are built.

**After** names the packages that have to be built first. Inside a package the
changes are built in the order of their numbers, the server's part of a change
before the apps'. A package can be started once every package it comes after
is built; packages that do not wait for each other can be built side by side.

Being in a package does not approve a change. Only a change the owner has
approved is built; a package is done when each of its approved changes is
verified.

## The order

<!-- generated: order -->
```mermaid
flowchart LR
  p_groundwork["Groundwork in every repository"]
  p_design_system["The design system's missing parts"]
  p_frame["The frame, and the design system in the apps"]
  p_words["Every text from the message catalogue, in the person's language"]
  p_settings_with_account["Settings that go with the account"]
  p_access["Screen readers, the keyboard, text size and motion"]
  p_errors["When something goes wrong"]
  p_start["Getting started"]
  p_home["Home"]
  p_browse["Movies and shows"]
  p_title_page["The title page"]
  p_people_pages["People"]
  p_lists["Watchlist and lists"]
  p_lists_by_kind["Movies and shows apart in the lists"]
  p_search["Search"]
  p_zap["Zap"]
  p_player["The player"]
  p_subtitles["Subtitles"]
  p_downloads["Downloads and offline"]
  p_casting["Casting"]
  p_notifications["Notifications"]
  p_settings["Settings and account"]
  p_app_language["The apps in a second language"]
  p_stores["The apps in their devices' stores"]
  p_portal_home["The portal's home page"]
  p_home_network["Reaching it at home"]
  p_household_machine["The household's machine: installing and updating"]
  p_running["Running the platform: mail, alerts, backups, storage"]
  p_restore_at_first_run["A restore at the first run, and backups off one machine"]
  p_library["The library"]
  p_catalog_console["The catalog console"]
  p_details_beside_files["Details and artwork beside the files"]
  p_collections["Collections in the apps"]
  p_people_and_rights["People and what they may do"]
  p_own_devices["A person's own devices"]
  p_consoles_words["The portal and the consoles in the person's language"]
  p_open_product["What an open product owes"]
  p_descriptor_v2["The capability descriptor's version 2"]
  p_missing_episodes["Missing episodes"]
  p_several_storages["New titles on another storage"]
  p_files_by_name["Files named by storage and path"]
  p_full_paths_end["Full paths between services end"]
  p_storages_in_console["Storages in the console"]
  p_storages_looked_after["Storages looked after"]
  p_move_titles["Titles moved between storages"]
  p_moves_in_console["Moves between storages in the console"]
  p_titles_checked_again["The titles' files checked again"]
  p_titles_by_storage["Titles found by storage, age and size"]
  p_admin_commands["Everything an admin does, also from a terminal"]
  p_running_commands["Backups, storage and alerts, also from a terminal"]
  p_step_facts["The pipeline's facts and triggers"]
  p_wrong_movie["A wrong movie noticed, reported and put right"]
  p_pipeline_profile["The pipeline's profile"]
  p_decision_points["The pipeline's decision points"]
  p_parity["What a face lacks"]
  p_app_addons["Addons in the apps: the server and the web"]
  p_app_addons_ports["Addons in the apps: the phone and the TVs"]
  p_app_addons_later["Addons in the apps: a row on home, and suggestions"]
  p_automation_runner["Automations: the definition, its code, the runner and its switch"]
  p_automation_pages["Automations drawn and as code, in the portal"]
  p_automation_engine["Automations: the whole engine"]
  p_automation_points["Decisions handed to an automation"]
  p_storage_by_automation["A new title's storage chosen by an automation"]
  p_automation_models["Automations: steps that ask a model, and the adapters"]
  p_automation_commands["Automations, also from a terminal"]
  p_free_space_floor["The free-space floor"]
  p_bug_report_fact["A viewer's bug report is a fact"]
  p_groundwork --> p_frame
  p_design_system --> p_frame
  p_frame --> p_words
  p_groundwork --> p_settings_with_account
  p_frame --> p_access
  p_frame --> p_errors
  p_frame --> p_start
  p_errors --> p_start
  p_words --> p_start
  p_frame --> p_home
  p_errors --> p_home
  p_words --> p_home
  p_frame --> p_browse
  p_errors --> p_browse
  p_words --> p_browse
  p_frame --> p_title_page
  p_errors --> p_title_page
  p_words --> p_title_page
  p_frame --> p_people_pages
  p_errors --> p_people_pages
  p_words --> p_people_pages
  p_frame --> p_lists
  p_errors --> p_lists
  p_words --> p_lists
  p_groundwork --> p_lists_by_kind
  p_frame --> p_search
  p_errors --> p_search
  p_words --> p_search
  p_frame --> p_zap
  p_errors --> p_zap
  p_words --> p_zap
  p_frame --> p_player
  p_errors --> p_player
  p_words --> p_player
  p_player --> p_subtitles
  p_title_page --> p_downloads
  p_player --> p_casting
  p_subtitles --> p_casting
  p_frame --> p_notifications
  p_errors --> p_notifications
  p_words --> p_notifications
  p_frame --> p_settings
  p_errors --> p_settings
  p_words --> p_settings
  p_words --> p_app_language
  p_settings --> p_app_language
  p_frame --> p_stores
  p_groundwork --> p_portal_home
  p_design_system --> p_portal_home
  p_groundwork --> p_home_network
  p_groundwork --> p_household_machine
  p_groundwork --> p_running
  p_running --> p_restore_at_first_run
  p_household_machine --> p_restore_at_first_run
  p_groundwork --> p_library
  p_library --> p_catalog_console
  p_design_system --> p_catalog_console
  p_catalog_console --> p_details_beside_files
  p_library --> p_collections
  p_browse --> p_collections
  p_title_page --> p_collections
  p_running --> p_people_and_rights
  p_library --> p_people_and_rights
  p_portal_home --> p_people_and_rights
  p_start --> p_people_and_rights
  p_settings --> p_people_and_rights
  p_people_and_rights --> p_own_devices
  p_words --> p_consoles_words
  p_portal_home --> p_consoles_words
  p_catalog_console --> p_consoles_words
  p_groundwork --> p_open_product
  p_groundwork --> p_descriptor_v2
  p_catalog_console --> p_missing_episodes
  p_descriptor_v2 --> p_missing_episodes
  p_library --> p_several_storages
  p_descriptor_v2 --> p_several_storages
  p_several_storages --> p_files_by_name
  p_files_by_name --> p_full_paths_end
  p_several_storages --> p_storages_in_console
  p_catalog_console --> p_storages_in_console
  p_storages_in_console --> p_storages_looked_after
  p_files_by_name --> p_move_titles
  p_move_titles --> p_moves_in_console
  p_storages_in_console --> p_moves_in_console
  p_moves_in_console --> p_titles_checked_again
  p_move_titles --> p_titles_by_storage
  p_descriptor_v2 --> p_admin_commands
  p_running --> p_running_commands
  p_descriptor_v2 --> p_running_commands
  p_groundwork --> p_step_facts
  p_catalog_console --> p_wrong_movie
  p_descriptor_v2 --> p_wrong_movie
  p_step_facts --> p_wrong_movie
  p_groundwork --> p_pipeline_profile
  p_descriptor_v2 --> p_pipeline_profile
  p_step_facts --> p_decision_points
  p_descriptor_v2 --> p_decision_points
  p_groundwork --> p_parity
  p_descriptor_v2 --> p_app_addons
  p_app_addons --> p_app_addons_ports
  p_app_addons_ports --> p_app_addons_later
  p_descriptor_v2 --> p_automation_runner
  p_app_addons --> p_automation_runner
  p_admin_commands --> p_automation_runner
  p_automation_runner --> p_automation_pages
  p_running --> p_automation_pages
  p_design_system --> p_automation_pages
  p_automation_pages --> p_automation_engine
  p_step_facts --> p_automation_engine
  p_automation_engine --> p_automation_points
  p_decision_points --> p_automation_points
  p_several_storages --> p_storage_by_automation
  p_automation_points --> p_storage_by_automation
  p_automation_engine --> p_automation_models
  p_automation_pages --> p_automation_commands
  p_automation_commands --> p_free_space_floor
  p_running_commands --> p_free_space_floor
  p_automation_points --> p_free_space_floor
  p_automation_engine --> p_bug_report_fact
```
<!-- end: order -->

<!-- generated: packages -->
|  | Package | After | Changes | proposed | approved | built | verified |
|---|---|---|---|---|---|---|---|
| 1 | [Groundwork in every repository](#groundwork-in-every-repository) | — | 5 | 0 | 0 | 5 | 0 |
| 2 | [The design system's missing parts](#the-design-systems-missing-parts) | — | — | — | — | — | — |
| 3 | [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps) | Groundwork in every repository, The design system's missing parts | 13 | 2 | 7 | 4 | 0 |
| 4 | [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language) | The frame, and the design system in the apps | 4 | 0 | 4 | 0 | 0 |
| 5 | [Settings that go with the account](#settings-that-go-with-the-account) | Groundwork in every repository | 2 | 0 | 0 | 2 | 0 |
| 6 | [Screen readers, the keyboard, text size and motion](#screen-readers-the-keyboard-text-size-and-motion) | The frame, and the design system in the apps | 2 | 0 | 2 | 0 | 0 |
| 7 | [When something goes wrong](#when-something-goes-wrong) | The frame, and the design system in the apps | 15 | 0 | 13 | 2 | 0 |
| 8 | [Getting started](#getting-started) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 20 | 4 | 11 | 5 | 0 |
| 9 | [Home](#home) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 25 | 1 | 21 | 3 | 0 |
| 10 | [Movies and shows](#movies-and-shows) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 21 | 0 | 20 | 1 | 0 |
| 11 | [The title page](#the-title-page) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 29 | 0 | 24 | 5 | 0 |
| 12 | [People](#people) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 11 | 0 | 11 | 0 | 0 |
| 13 | [Watchlist and lists](#watchlist-and-lists) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 17 | 0 | 15 | 2 | 0 |
| 14 | [Movies and shows apart in the lists](#movies-and-shows-apart-in-the-lists) | Groundwork in every repository | 2 | 0 | 1 | 1 | 0 |
| 15 | [Search](#search) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 16 | 0 | 14 | 2 | 0 |
| 16 | [Zap](#zap) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 21 | 0 | 19 | 2 | 0 |
| 17 | [The player](#the-player) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 56 | 1 | 53 | 2 | 0 |
| 18 | [Subtitles](#subtitles) | The player | 11 | 0 | 9 | 2 | 0 |
| 19 | [Downloads and offline](#downloads-and-offline) | The title page | 7 | 1 | 6 | 0 | 0 |
| 20 | [Casting](#casting) | The player, Subtitles | 10 | 2 | 7 | 1 | 0 |
| 21 | [Notifications](#notifications) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 14 | 3 | 9 | 2 | 0 |
| 22 | [Settings and account](#settings-and-account) | The frame, and the design system in the apps, When something goes wrong, Every text from the message catalogue, in the person's language | 28 | 0 | 11 | 17 | 0 |
| 23 | [The apps in a second language](#the-apps-in-a-second-language) | Every text from the message catalogue, in the person's language, Settings and account | 1 | 0 | 1 | 0 | 0 |
| 24 | [The apps in their devices' stores](#the-apps-in-their-devices-stores) | The frame, and the design system in the apps | 1 | 0 | 1 | 0 | 0 |
| 25 | [The portal's home page](#the-portals-home-page) | Groundwork in every repository, The design system's missing parts | 19 | 0 | 2 | 17 | 0 |
| 26 | [Reaching it at home](#reaching-it-at-home) | Groundwork in every repository | 16 | 0 | 13 | 3 | 0 |
| 27 | [The household's machine: installing and updating](#the-households-machine-installing-and-updating) | Groundwork in every repository | 23 | 0 | 22 | 1 | 0 |
| 28 | [Running the platform: mail, alerts, backups, storage](#running-the-platform-mail-alerts-backups-storage) | Groundwork in every repository | 24 | 0 | 2 | 22 | 0 |
| 29 | [A restore at the first run, and backups off one machine](#a-restore-at-the-first-run-and-backups-off-one-machine) | Running the platform: mail, alerts, backups, storage, The household's machine: installing and updating | 2 | 0 | 2 | 0 | 0 |
| 30 | [The library](#the-library) | Groundwork in every repository | 13 | 0 | 1 | 12 | 0 |
| 31 | [The catalog console](#the-catalog-console) | The library, The design system's missing parts | 30 | 0 | 18 | 12 | 0 |
| 32 | [Details and artwork beside the files](#details-and-artwork-beside-the-files) | The catalog console | 3 | 0 | 1 | 2 | 0 |
| 33 | [Collections in the apps](#collections-in-the-apps) | The library, Movies and shows, The title page | 5 | 0 | 3 | 2 | 0 |
| 34 | [People and what they may do](#people-and-what-they-may-do) | Running the platform: mail, alerts, backups, storage, The library, The portal's home page, Getting started, Settings and account | 22 | 1 | 14 | 7 | 0 |
| 35 | [A person's own devices](#a-persons-own-devices) | People and what they may do | 19 | 0 | 5 | 14 | 0 |
| 36 | [The portal and the consoles in the person's language](#the-portal-and-the-consoles-in-the-persons-language) | Every text from the message catalogue, in the person's language, The portal's home page, The catalog console | 3 | 0 | 3 | 0 | 0 |
| 37 | [What an open product owes](#what-an-open-product-owes) | Groundwork in every repository | 2 | 0 | 1 | 1 | 0 |
| 38 | [The capability descriptor's version 2](#the-capability-descriptors-version-2) | Groundwork in every repository | 1 | 0 | 0 | 1 | 0 |
| 39 | [Missing episodes](#missing-episodes) | The catalog console, The capability descriptor's version 2 | 3 | 0 | 0 | 3 | 0 |
| 40 | [New titles on another storage](#new-titles-on-another-storage) | The library, The capability descriptor's version 2 | 6 | 0 | 0 | 6 | 0 |
| 41 | [Files named by storage and path](#files-named-by-storage-and-path) | New titles on another storage | 6 | 0 | 0 | 6 | 0 |
| 42 | [Full paths between services end](#full-paths-between-services-end) | Files named by storage and path | 2 | 0 | 2 | 0 | 0 |
| 43 | [Storages in the console](#storages-in-the-console) | New titles on another storage, The catalog console | 1 | 0 | 0 | 1 | 0 |
| 44 | [Storages looked after](#storages-looked-after) | Storages in the console | 4 | 4 | 0 | 0 | 0 |
| 45 | [Titles moved between storages](#titles-moved-between-storages) | Files named by storage and path | 3 | 0 | 0 | 3 | 0 |
| 46 | [Moves between storages in the console](#moves-between-storages-in-the-console) | Titles moved between storages, Storages in the console | 1 | 0 | 0 | 1 | 0 |
| 47 | [The titles' files checked again](#the-titles-files-checked-again) | Moves between storages in the console | 1 | 0 | 0 | 1 | 0 |
| 48 | [Titles found by storage, age and size](#titles-found-by-storage-age-and-size) | Titles moved between storages | 1 | 1 | 0 | 0 | 0 |
| 49 | [Everything an admin does, also from a terminal](#everything-an-admin-does-also-from-a-terminal) | The capability descriptor's version 2 | 11 | 0 | 5 | 6 | 0 |
| 50 | [Backups, storage and alerts, also from a terminal](#backups-storage-and-alerts-also-from-a-terminal) | Running the platform: mail, alerts, backups, storage, The capability descriptor's version 2 | 2 | 0 | 1 | 1 | 0 |
| 51 | [The pipeline's facts and triggers](#the-pipelines-facts-and-triggers) | Groundwork in every repository | 5 | 0 | 3 | 2 | 0 |
| 52 | [A wrong movie noticed, reported and put right](#a-wrong-movie-noticed-reported-and-put-right) | The catalog console, The capability descriptor's version 2, The pipeline's facts and triggers | 10 | 0 | 4 | 6 | 0 |
| 53 | [The pipeline's profile](#the-pipelines-profile) | Groundwork in every repository, The capability descriptor's version 2 | 4 | 4 | 0 | 0 | 0 |
| 54 | [The pipeline's decision points](#the-pipelines-decision-points) | The pipeline's facts and triggers, The capability descriptor's version 2 | 6 | 1 | 5 | 0 | 0 |
| 55 | [What a face lacks](#what-a-face-lacks) | Groundwork in every repository | 1 | 0 | 0 | 1 | 0 |
| 56 | [Addons in the apps: the server and the web](#addons-in-the-apps-the-server-and-the-web) | The capability descriptor's version 2 | 14 | 0 | 0 | 14 | 0 |
| 57 | [Addons in the apps: the phone and the TVs](#addons-in-the-apps-the-phone-and-the-tvs) | Addons in the apps: the server and the web | 6 | 0 | 3 | 3 | 0 |
| 58 | [Addons in the apps: a row on home, and suggestions](#addons-in-the-apps-a-row-on-home-and-suggestions) | Addons in the apps: the phone and the TVs | 2 | 2 | 0 | 0 | 0 |
| 59 | [Automations: the definition, its code, the runner and its switch](#automations-the-definition-its-code-the-runner-and-its-switch) | The capability descriptor's version 2, Addons in the apps: the server and the web, Everything an admin does, also from a terminal | 7 | 0 | 5 | 2 | 0 |
| 60 | [Automations drawn and as code, in the portal](#automations-drawn-and-as-code-in-the-portal) | Automations: the definition, its code, the runner and its switch, Running the platform: mail, alerts, backups, storage, The design system's missing parts | 5 | 0 | 0 | 5 | 0 |
| 61 | [Automations: the whole engine](#automations-the-whole-engine) | Automations drawn and as code, in the portal, The pipeline's facts and triggers | 7 | 0 | 3 | 4 | 0 |
| 62 | [Decisions handed to an automation](#decisions-handed-to-an-automation) | Automations: the whole engine, The pipeline's decision points | 1 | 0 | 1 | 0 | 0 |
| 63 | [A new title's storage chosen by an automation](#a-new-titles-storage-chosen-by-an-automation) | New titles on another storage, Decisions handed to an automation | 3 | 0 | 3 | 0 | 0 |
| 64 | [Automations: steps that ask a model, and the adapters](#automations-steps-that-ask-a-model-and-the-adapters) | Automations: the whole engine | 2 | 0 | 2 | 0 | 0 |
| 65 | [Automations, also from a terminal](#automations-also-from-a-terminal) | Automations drawn and as code, in the portal | 1 | 0 | 1 | 0 | 0 |
| 66 | [The free-space floor](#the-free-space-floor) | Automations, also from a terminal, Backups, storage and alerts, also from a terminal, Decisions handed to an automation | 2 | 0 | 2 | 0 | 0 |
| 67 | [A viewer's bug report is a fact](#a-viewers-bug-report-is-a-fact) | Automations: the whole engine | 1 | 1 | 0 | 0 | 0 |
<!-- end: packages -->

<!-- generated: by-package -->
## Groundwork in every repository

Each repository says how it is built, tested and changed, runs its tests and the neutrality check on every change, and signs its releases; the message catalogue with its check and a browser in each web repository's tests come too. Nothing is built before it.

| No. | Change | Where | Status |
|---|---|---|---|
| [T.C1](../platform/trust.md#changes) | A security policy in every repository | Docs | built |
| [T.C2](../platform/trust.md#changes) | A guide to contributing, and each repository's own | Docs | built |
| [T.C3](../platform/trust.md#changes) | Every repository's tests on every change | Images | built |
| [T.C4](../platform/trust.md#changes) | Images signed, with the record of their build and a list of what they hold | Images, Docs | built |
| [T.C7](../platform/trust.md#changes) | The neutrality check in every repository | Images | built |

## The design system's missing parts

The parts the target screens draw and the design system lacked (chino, chapter 1, section 1.5), and a count and a date that follow the page's language, were added to it and released as its version 0.5.0, so that every app takes them from one place.

No numbered change: work that comes before the changes.

## The frame, and the design system in the apps

The rail, the bar, the tabs and the avatar's menu at every size, and the apps taking the design system's components. Every screen sits in it. After: [Groundwork in every repository](#groundwork-in-every-repository), [The design system's missing parts](#the-design-systems-missing-parts).

| No. | Change | Where | Status |
|---|---|---|---|
| [2.C1](../chino/frame.md#27-changes) | The avatar's menu, with settings in it | Web, Phone app | built |
| [2.C2](../chino/frame.md#27-changes) | The computer's rail: the current view's bar, and the names lowercase | Web | built |
| [2.C3](../chino/frame.md#27-changes) | The phone's frame held upright: the bar and five tabs | Web, Phone app | approved |
| [2.C4](../chino/frame.md#27-changes) | The phone's frame held sideways | Web, Phone app | approved |
| [2.C5](../chino/frame.md#27-changes) | Every screen in the frame, but the player and zap | Web, Phone app, Android TV, Samsung TV | approved |
| [2.C6](../chino/frame.md#27-changes) | Web: an address for every view | Web | built |
| [2.C8](../chino/frame.md#27-changes) | The TV keeps to the safe area | Android TV, Samsung TV | approved |
| [2.C9](../chino/frame.md#27-changes) | The avatar's name for a screen reader | Web, Phone app, Android TV, Samsung TV | approved |
| [2.C10](../chino/frame.md#27-changes) | help in the avatar's menu | Web, Phone app | approved |
| [2.C11](../chino/frame.md#27-changes) | The apps take the design system's components | Web, Phone app, Android TV, Samsung TV | approved |
| [2.C16](../chino/frame.md#27-changes) | Samsung TV: the avatar alone, at the bar's right end | Samsung TV | built |
| [2.C17](../chino/frame.md#27-changes) | The TV's rail and bar as the computer's | Android TV, Samsung TV | proposed |
| [2.C18](../chino/frame.md#27-changes) | One heading and one edge on every view | Web, Phone app, Android TV, Samsung TV | proposed |

## Every text from the message catalogue, in the person's language

The message catalogue in chino's apps, the app's language kept with the account, the server answering with codes, and the sign-in pages in the person's language. It comes before the pages, so their new words go straight into the catalogue. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps).

| No. | Change | Where | Status |
|---|---|---|---|
| [2.C13](../chino/frame.md#27-changes) | Every text from the message catalogue | Web, Phone app, Android TV, Samsung TV | approved |
| [16.C24](../chino/settings.md#167-changes) | chino-api keeps the app's language and answers with codes | Server | approved |
| [17.C17](../chino/errors.md#1715-changes) | A failure's sentence by the server's code | Web, Phone app, Android TV, Samsung TV | approved |
| [N.C15](../platform/home.md#changes) | The sign-in pages and the mails in the person's language | Operator | approved |

## Settings that go with the account

Every setting a person makes is kept with the account and is the same on every device; chino-api keeps the five playback fields first, and the four apps follow. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [16.C33](../chino/settings.md#167-changes) | chino-api keeps the playback settings with the account | Server | built |
| [16.C34](../chino/settings.md#167-changes) | The settings a person makes go with the account | Web, Phone app, Android TV, Samsung TV | built |

## Screen readers, the keyboard, text size and motion

Every screen of chino works with the device's screen reader and, on the web, a keyboard; text follows the device's size and motion its setting. Each repository gets the check that keeps it so. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps).

| No. | Change | Where | Status |
|---|---|---|---|
| [2.C14](../chino/frame.md#27-changes) | Every screen works with the device's screen reader, and on the web with a keyboard | Web, Phone app, Android TV, Samsung TV | approved |
| [2.C15](../chino/frame.md#27-changes) | Text follows the device's text size, and motion the device's setting | Web, Phone app, Android TV, Samsung TV | approved |

## When something goes wrong

What a screen says when it can't do its job, by cause. Every page uses it. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps).

| No. | Change | Where | Status |
|---|---|---|---|
| [17.C1](../chino/errors.md#1715-changes) | The causes, by the server's answer | Phone app, Samsung TV | approved |
| [17.C2](../chino/errors.md#1715-changes) | The Samsung TV's requests give up | Samsung TV | approved |
| [17.C3](../chino/errors.md#1715-changes) | The way on: one standard button | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C4](../chino/errors.md#1715-changes) | The design system's empty state, with its drawing | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C5](../chino/errors.md#1715-changes) | The message in the page's place, centred | Web, Android TV, Samsung TV | approved |
| [17.C6](../chino/errors.md#1715-changes) | Details: the status and its reason phrase | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C7](../chino/errors.md#1715-changes) | The headings, in the screen's own words | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C8](../chino/errors.md#1715-changes) | A part of a page in the error banner | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C9](../chino/errors.md#1715-changes) | A failure never reads as empty | Android TV, Samsung TV | approved |
| [17.C10](../chino/errors.md#1715-changes) | No access, in one sentence | Web, Phone app, Android TV | approved |
| [17.C11](../chino/errors.md#1715-changes) | A sign-in that no longer holds | Phone app, Android TV, Samsung TV | approved |
| [17.C12](../chino/errors.md#1715-changes) | Android TV: movies and shows say why instead of closing | Android TV | built |
| [17.C13](../chino/errors.md#1715-changes) | A refresh that fails keeps the screen, under a warning | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C14](../chino/errors.md#1715-changes) | A failed action in an error banner, by cause | Web, Phone app, Android TV, Samsung TV | approved |
| [17.C15](../chino/errors.md#1715-changes) | The web's not-accepted sentence | Web | built |

## Getting started

Adding a server, signing in, who's watching. 3.C19 and 3.C20 wait for the account lock of People and what they may do: 3.C20 is built with 3.C16, 3.C19 after 3.C16 and 3.C17. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [3.C1](../chino/start.md#37-changes) | Connect to a server: its words and the field | Phone app, Android TV, Samsung TV | built |
| [3.C2](../chino/start.md#37-changes) | connect busy while the check runs | Phone app, Android TV, Samsung TV | approved |
| [3.C3](../chino/start.md#37-changes) | The check's reasons | Phone app, Android TV, Samsung TV | approved |
| [3.C4](../chino/start.md#37-changes) | The phone held sideways | Phone app | approved |
| [3.C5](../chino/start.md#37-changes) | Samsung TV: recent servers | Samsung TV | approved |
| [3.C6](../chino/start.md#37-changes) | Sign in on a phone | Phone app | built |
| [3.C7](../chino/start.md#37-changes) | Sign in on a TV | Android TV, Samsung TV | built |
| [3.C8](../chino/start.md#37-changes) | A failed sign-in says why, by cause | Web, Phone app, Android TV, Samsung TV | approved |
| [3.C9](../chino/start.md#37-changes) | Web: back to the page the address named | Web | approved |
| [3.C10](../chino/start.md#37-changes) | Who's watching: its words and the ✕ | Phone app, Android TV | approved |
| [3.C11](../chino/start.md#37-changes) | Samsung TV: who's watching | Samsung TV | approved |
| [3.C12](../chino/start.md#37-changes) | The avatar's look | Web, Phone app, Android TV, Samsung TV | built |
| [3.C13](../chino/start.md#37-changes) | No picture in the avatar | Web, Phone app, Android TV | built |
| [3.C19](../chino/start.md#37-changes) | Web: several accounts, after the code | Web | approved |
| [3.C20](../chino/start.md#37-changes) | No account opens by itself when the open one goes | Phone app, Android TV, Samsung TV, Web | approved |
| [3.C21](../chino/start.md#37-changes) | The phone app's sign-in returns to the app's own id | Phone app, Server, Operator, Docs | approved |
| [3.C22](../chino/start.md#37-changes) | The server's sign-in page names the app | Web, Phone app, Operator | proposed |
| [3.C23](../chino/start.md#37-changes) | Sign in again: change server asks first | Phone app, Android TV, Samsung TV | proposed |
| [3.C24](../chino/start.md#37-changes) | The server's name is its host | Phone app, Android TV, Samsung TV | proposed |
| [3.C25](../chino/start.md#37-changes) | A TV: change server after a failed code | Android TV, Samsung TV | proposed |

## Home

The first screen after signing in. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [4.C1](../chino/home.md#47-changes) | The hero leaves out what was watched | Web, Phone app | approved |
| [4.C2](../chino/home.md#47-changes) | The TVs' hero: the newest titles with a trailer | Android TV, Samsung TV | approved |
| [4.C3](../chino/home.md#47-changes) | 20 seconds a title, held while in use | Phone app, Android TV, Samsung TV | approved |
| [4.C4](../chino/home.md#47-changes) | The hero's line: year, length and genre | Web, Phone app, Android TV, Samsung TV | approved |
| [4.C5](../chino/home.md#47-changes) | The current square in blue | Web, Phone app, Android TV, Samsung TV | approved |
| [4.C6](../chino/home.md#47-changes) | Web: the hero's buttons, one trailer icon, no empty description | Web | approved |
| [4.C7](../chino/home.md#47-changes) | The TVs' hero buttons | Android TV, Samsung TV | approved |
| [4.C8](../chino/home.md#47-changes) | Phone app: play alone on the hero | Phone app | approved |
| [4.C9](../chino/home.md#47-changes) | Phone app: a hero without a trailer | Phone app | approved |
| [4.C10](../chino/home.md#47-changes) | The rows' names | Web, Phone app, Samsung TV | built |
| [4.C11](../chino/home.md#47-changes) | continue watching and next up: stills with the time left | Web, Phone app, Android TV, Samsung TV | approved |
| [4.C12](../chino/home.md#47-changes) | Samsung TV: no genre rows | Samsung TV | approved |
| [4.C13](../chino/home.md#47-changes) | Samsung TV: see all, the card's menu and the Watchlist mark | Samsung TV | approved |
| [4.C14](../chino/home.md#47-changes) | see all opens the row's order | Web, Phone app, Android TV | approved |
| [4.C15](../chino/home.md#47-changes) | Web: see all as the row's last card alone | Web | built |
| [4.C17](../chino/home.md#47-changes) | A phone held sideways: the hero keeps to the screen | Web, Phone app | approved |
| [4.C18](../chino/home.md#47-changes) | Samsung TV: back on home keeps it | Samsung TV | approved |
| [4.C19](../chino/home.md#47-changes) | Loading: grey blocks | Web, Phone app, Android TV, Samsung TV | approved |
| [4.C20](../chino/home.md#47-changes) | Couldn't load the library | Web, Samsung TV | approved |
| [4.C21](../chino/home.md#47-changes) | A row that couldn't load says so | Web, Phone app, Android TV, Samsung TV | approved |
| [4.C22](../chino/home.md#47-changes) | An empty library says so | Web, Phone app, Android TV, Samsung TV | approved |
| [4.C23](../chino/home.md#47-changes) | Phone app: what the library holds now, without a reload | Phone app | approved |
| [4.C24](../chino/home.md#47-changes) | The TVs: what the library holds now, without a reload | Android TV, Samsung TV | approved |
| [4.C25](../chino/home.md#47-changes) | continue watching and next up: a title with no still | Web, Phone app, Android TV, Samsung TV | proposed |
| [4.C26](../chino/home.md#47-changes) | A row the person switched off is left out | Web, Phone app, Android TV, Samsung TV | built |

## Movies and shows

The library by kind, with its filters. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [5.C1](../chino/browse.md#59-changes) | The filter bar | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C2](../chino/browse.md#59-changes) | all in decade; before 1980 | Web, Phone app, Android TV | approved |
| [5.C3](../chino/browse.md#59-changes) | The genres of the view's own titles | Web, Phone app, Android TV, Samsung TV, the server | approved |
| [5.C4](../chino/browse.md#59-changes) | clear all leaves the sort | Web, Phone app, Android TV | approved |
| [5.C5](../chino/browse.md#59-changes) | Samsung TV: decade, clear all and the sorts | Samsung TV | approved |
| [5.C6](../chino/browse.md#59-changes) | The views' names | Web, Samsung TV | approved |
| [5.C7](../chino/browse.md#59-changes) | The card: the name and the year | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C8](../chino/browse.md#59-changes) | The bar on the grid's cards | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C9](../chino/browse.md#59-changes) | The card's menu: its button and resume | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C10](../chino/browse.md#59-changes) | The grid's posters | Web, Phone app | approved |
| [5.C11](../chino/browse.md#59-changes) | A phone held sideways | Web | approved |
| [5.C12](../chino/browse.md#59-changes) | Back from a title's page | Web, Samsung TV | approved |
| [5.C13](../chino/browse.md#59-changes) | The search, the filters and the sort kept while the app runs | Web, Android TV, Samsung TV | approved |
| [5.C14](../chino/browse.md#59-changes) | Loading: grey blocks | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C15](../chino/browse.md#59-changes) | Samsung TV: no load more button | Samsung TV | approved |
| [5.C16](../chino/browse.md#59-changes) | No match | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C17](../chino/browse.md#59-changes) | No movies in the library | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C18](../chino/browse.md#59-changes) | Couldn't load, under the view's name | Android TV, Samsung TV | approved |
| [5.C19](../chino/browse.md#59-changes) | More couldn't load | Phone app, Android TV, Samsung TV | approved |
| [5.C20](../chino/browse.md#59-changes) | The count in the filter bar | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C23](../chino/browse.md#59-changes) | The sorts most watched by me and most watched here | Web, Phone app, Android TV, the server | built |

## The title page

A film or a show, and what can be done with it. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [6.C1](../chino/title-actions.md#69-changes) | The frame on the title page | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C2](../chino/title-actions.md#69-changes) | Loading: grey blocks | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C3](../chino/title-actions.md#69-changes) | No words on the still | Web, Phone app, Samsung TV | approved |
| [6.C4](../chino/title-actions.md#69-changes) | Upright: the poster beside the name | Web, Phone app | approved |
| [6.C5](../chino/title-actions.md#69-changes) | Sideways: the computer's layout at the phone's size | Web, Phone app | approved |
| [6.C6](../chino/title-actions.md#69-changes) | The facts line | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C7](../chino/title-actions.md#69-changes) | trailer with the clapperboard | Web, Android TV, Samsung TV | approved |
| [6.C8](../chino/title-actions.md#69-changes) | Android TV: the row at 42 dp | Android TV | approved |
| [6.C9](../chino/title-actions.md#69-changes) | Samsung TV: the title row | Samsung TV | approved |
| [6.C10](../chino/title-actions.md#69-changes) | The list picker: the design system's multi select, and its way to a new list | Web, Phone app, Android TV | approved |
| [6.C11](../chino/title-actions.md#69-changes) | The description | Web, Samsung TV | approved |
| [6.C12](../chino/title-actions.md#69-changes) | starring, the crew and the subtitles | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C13](../chino/title-actions.md#69-changes) | TV: the starring cards with photos | Android TV, Samsung TV | built |
| [6.C14](../chino/title-actions.md#69-changes) | No Analyzed fact | Web, Phone app, Samsung TV | approved |
| [6.C15](../chino/title-actions.md#69-changes) | The headings and the season's words | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C16](../chino/title-actions.md#69-changes) | The seasons: specials last, the first numbered season open | Web, Phone app, Android TV | approved |
| [6.C17](../chino/title-actions.md#69-changes) | More like this with the status marks | Phone app, Samsung TV | approved |
| [6.C18](../chino/title-actions.md#69-changes) | The episode row's words and look | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C19](../chino/title-actions.md#69-changes) | The actions line in the title row's order | Web, Android TV | approved |
| [6.C20](../chino/title-actions.md#69-changes) | Samsung TV: the episode row's actions and files | Samsung TV | approved |
| [6.C21](../chino/title-actions.md#69-changes) | Opened on an episode, the first button names it | Web, Phone app | approved |
| [6.C22](../chino/title-actions.md#69-changes) | Samsung TV: an episode opens its show's page | Samsung TV | approved |
| [6.C23](../chino/title-actions.md#69-changes) | TV: where the focus starts and where it comes back | Android TV, Samsung TV | approved |
| [6.C24](../chino/title-actions.md#69-changes) | Couldn't load, removed and no access, by cause | Web, Android TV, Samsung TV | approved |
| [6.C25](../chino/title-actions.md#69-changes) | The episodes that couldn't load say so | Phone app, Android TV, Samsung TV | approved |
| [6.C27](../chino/title-actions.md#69-changes) | How many times a title was watched, and when | Web, Phone app, Android TV, the server | built |
| [6.C28](../chino/title-actions.md#69-changes) | Marking a whole show marks its episodes | Web, Phone app, Android TV, Samsung TV, the server | built |
| [6.C29](../chino/title-actions.md#69-changes) | The total of every account on a title's page | Web, Phone app, Android TV, the server | built |
| [6.C30](../chino/title-actions.md#69-changes) | A long list of viewing days | Web, Phone app, Android TV | built |

## People

A person and what of theirs the library has. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [7.C1](../chino/person.md#77-changes) | The frame on the person page | Web, Phone app | approved |
| [7.C2](../chino/person.md#77-changes) | Loading: grey blocks | Web, Phone app, Android TV, Samsung TV | approved |
| [7.C3](../chino/person.md#77-changes) | The initials in a square | Web | approved |
| [7.C4](../chino/person.md#77-changes) | read more and show less | Web, Phone app, Samsung TV | approved |
| [7.C5](../chino/person.md#77-changes) | The TV's open biography | Android TV, Samsung TV | approved |
| [7.C6](../chino/person.md#77-changes) | in the library | Web, Phone app, Android TV, Samsung TV | approved |
| [7.C7](../chino/person.md#77-changes) | A title's line: the year and the roles | Web, Phone app, Android TV, Samsung TV | approved |
| [7.C8](../chino/person.md#77-changes) | The posters' size | Web, Phone app | approved |
| [7.C9](../chino/person.md#77-changes) | Nothing of theirs in the library | Web, Phone app, Android TV, Samsung TV | approved |
| [7.C10](../chino/person.md#77-changes) | Couldn't load, removed and no access, by cause | Web, Android TV, Samsung TV | approved |
| [7.C11](../chino/person.md#77-changes) | Android TV: the focus on the first title | Android TV | approved |

## Watchlist and lists

The watchlist and named lists. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [8.C1](../chino/watchlist.md#89-changes) | The view's heading | Phone app, Android TV, Samsung TV | built |
| [8.C2](../chino/watchlist.md#89-changes) | The row's name | Web, Samsung TV | approved |
| [8.C3](../chino/watchlist.md#89-changes) | see all, the row's last card | Web, Phone app, Samsung TV | built |
| [8.C4](../chino/watchlist.md#89-changes) | create list, and its dialog | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C5](../chino/watchlist.md#89-changes) | A name the dialog can't take | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C6](../chino/watchlist.md#89-changes) | Renaming in the same dialog | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C7](../chino/watchlist.md#89-changes) | The Watchlist keeps its name | Web, Android TV, Samsung TV, the server | approved |
| [8.C8](../chino/watchlist.md#89-changes) | Deleting asks in plain words | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C9](../chino/watchlist.md#89-changes) | An opened list: its count and its buttons | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C10](../chino/watchlist.md#89-changes) | Where titles come from | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C11](../chino/watchlist.md#89-changes) | An empty watchlist | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C12](../chino/watchlist.md#89-changes) | A saved episode: its show's card | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C13](../chino/watchlist.md#89-changes) | The card's menu in the lists | Phone app, Android TV, Samsung TV | approved |
| [8.C14](../chino/watchlist.md#89-changes) | An opened list's own address | Web, Samsung TV | approved |
| [8.C15](../chino/watchlist.md#89-changes) | Loading: grey blocks | Web, Phone app, Android TV, Samsung TV | approved |
| [8.C16](../chino/watchlist.md#89-changes) | Couldn't load: the lists, or one row | Phone app, Android TV, Samsung TV | approved |
| [8.C17](../chino/watchlist.md#89-changes) | The server counts characters | the server | approved |

## Movies and shows apart in the lists

A setting of the account splits every list into its movies and its shows. Brought forward by the owner on 17 November 2026: it builds on the phone and TV apps and the server as they are, with no web screen yet. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [8.C18](../chino/watchlist.md#89-changes) | Movies and shows apart in every list | Web, Phone app, Android TV, Samsung TV, the server | approved |
| [16.C25](../chino/settings.md#167-changes) | The watchlist group: Separate movies and shows | Web, Phone app, Android TV, Samsung TV, the server | built |

## Search

The one search and its results. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [9.C1](../chino/search.md#97-changes) | The results in the page, as people type | Web | approved |
| [9.C2](../chino/search.md#97-changes) | Two groups, titles and cast & crew | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C3](../chino/search.md#97-changes) | The people in one line | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C4](../chino/search.md#97-changes) | The titles' size and number | Web, Phone app | approved |
| [9.C5](../chino/search.md#97-changes) | Episodes in search | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C6](../chino/search.md#97-changes) | Loading | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C7](../chino/search.md#97-changes) | No matches, and only one group | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C8](../chino/search.md#97-changes) | Couldn't search | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C9](../chino/search.md#97-changes) | Nothing typed | Web, Android TV, Samsung TV | approved |
| [9.C10](../chino/search.md#97-changes) | Web: Esc and the / key | Web | approved |
| [9.C11](../chino/search.md#97-changes) | Phone app: a tab closes the search | Phone app | built |
| [9.C12](../chino/search.md#97-changes) | Back from a result | Phone app, Android TV, Samsung TV | approved |
| [9.C13](../chino/search.md#97-changes) | The TV's own keyboard beside the results | Android TV, Samsung TV | approved |
| [9.C14](../chino/search.md#97-changes) | A screen reader hears the count | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C15](../chino/search.md#97-changes) | The field's placeholder | Web, Phone app, Android TV, Samsung TV | approved |
| [9.C16](../chino/search.md#97-changes) | The titles before cast & crew | Web, Phone app, Android TV, Samsung TV | built |

## Zap

Zapping through scenes of the library. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [10.C1](../chino/zap.md#108-changes) | The phone app: zap the fifth tab, inside the frame | Phone app | built |
| [10.C2](../chino/zap.md#108-changes) | Zap turns with the phone | Phone app (Android) | approved |
| [10.C3](../chino/zap.md#108-changes) | iOS: the cards play | Phone app (iOS) | approved |
| [10.C4](../chino/zap.md#108-changes) | Web: a short card leaves out the overview | Web | approved |
| [10.C5](../chino/zap.md#108-changes) | Going back brings the card before | Web, Phone app | approved |
| [10.C6](../chino/zap.md#108-changes) | Save and watch, and the rating | Web, Phone app, Android TV | approved |
| [10.C7](../chino/zap.md#108-changes) | Web: every card has its backdrop and its rating | Web | approved |
| [10.C8](../chino/zap.md#108-changes) | Web: only titles the person hasn't watched | Web | approved |
| [10.C9](../chino/zap.md#108-changes) | Movies and episodes | Phone app, Android TV, Samsung TV | approved |
| [10.C10](../chino/zap.md#108-changes) | Short titles left out | Web, Android TV, Samsung TV | approved |
| [10.C11](../chino/zap.md#108-changes) | The scene between the intro and the credits | Phone app, Android TV, Samsung TV | approved |
| [10.C12](../chino/zap.md#108-changes) | The first card at random | Web, Phone app, Android TV | approved |
| [10.C13](../chino/zap.md#108-changes) | The pick follows what zap learned | Web, Phone app, Android TV, Samsung TV | approved |
| [10.C14](../chino/zap.md#108-changes) | Back from the player returns to the session | Web, Phone app, Samsung TV | approved |
| [10.C15](../chino/zap.md#108-changes) | Phone app: no subtitles on a card | Phone app (Android) | approved |
| [10.C16](../chino/zap.md#108-changes) | A starting card: the backdrop, without a word | Web, Samsung TV | approved |
| [10.C17](../chino/zap.md#108-changes) | The TV's info and keys | Android TV, Samsung TV | approved |
| [10.C18](../chino/zap.md#108-changes) | Samsung TV: back, the mute, and a channel that can't be played | Samsung TV | approved |
| [10.C19](../chino/zap.md#108-changes) | Loading: grey blocks | Web, Phone app, Android TV, Samsung TV | approved |
| [10.C20](../chino/zap.md#108-changes) | Couldn't load, apart from nothing to zap | Phone app, Android TV, Samsung TV | approved |
| [10.C21](../chino/zap.md#108-changes) | Phone app without a connection | Phone app | built |

## The player

Watching, and the player's controls and menus; what the player tells the server; a title's 5.1 track. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [11.C1](../chino/playback.md#1116-changes) | The buttons' look and names | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C2](../chino/playback.md#1116-changes) | One audio and subtitles button | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C3](../chino/playback.md#1116-changes) | settings in place of quality, with the subtitles' timing | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C4](../chino/playback.md#1116-changes) | audio and subtitles only where there is something to pick | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C5](../chino/playback.md#1116-changes) | Android TV: previous and next only where there is one | Android TV | approved |
| [11.C6](../chino/playback.md#1116-changes) | Web on a phone: no volume slider | Web | approved |
| [11.C7](../chino/playback.md#1116-changes) | Upright: two rows and the title on a line of its own | Web, Phone app (Android) | approved |
| [11.C8](../chino/playback.md#1116-changes) | The phone app's fullscreen turns the player | Phone app | approved |
| [11.C9](../chino/playback.md#1116-changes) | Web: turning a phone back upright leaves full screen | Web | approved |
| [11.C10](../chino/playback.md#1116-changes) | iOS: AirPlay at the top | Phone app (iOS) | approved |
| [11.C11](../chino/playback.md#1116-changes) | Samsung TV: the top and the row | Samsung TV | approved |
| [11.C12](../chino/playback.md#1116-changes) | Samsung TV: no buttons for 10 seconds back and forward | Samsung TV | approved |
| [11.C13](../chino/playback.md#1116-changes) | Samsung TV: the remote's keys | Samsung TV | approved |
| [11.C14](../chino/playback.md#1116-changes) | Showing and hiding the controls | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C15](../chino/playback.md#1116-changes) | The seek bar's look | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C16](../chino/playback.md#1116-changes) | The still over the seek bar | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C17](../chino/playback.md#1116-changes) | Web on a phone: seeking by touch | Web | approved |
| [11.C18](../chino/playback.md#1116-changes) | The seek bar for a screen reader | Web, Android TV, Samsung TV | approved |
| [11.C19](../chino/playback.md#1116-changes) | The skip buttons | Web, Phone app, Samsung TV | approved |
| [11.C20](../chino/playback.md#1116-changes) | Auto-skip counts down, on the episodes in a row | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C21](../chino/playback.md#1116-changes) | An episode that starts with its intro | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C22](../chino/playback.md#1116-changes) | Up next: one card | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C23](../chino/playback.md#1116-changes) | Up next without credits | Web, Android TV, Samsung TV | approved |
| [11.C24](../chino/playback.md#1116-changes) | The teaser after the credits | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C25](../chino/playback.md#1116-changes) | Going on only after a picture and 10 seconds | Web, Phone app, Samsung TV | approved |
| [11.C26](../chino/playback.md#1116-changes) | The next episode warmed 30 seconds ahead | Web, Samsung TV | approved |
| [11.C27](../chino/playback.md#1116-changes) | No auto-skip of the credits | Android TV, Samsung TV | approved |
| [11.C28](../chino/playback.md#1116-changes) | Nothing starts after a movie | Android TV | approved |
| [11.C29](../chino/playback.md#1116-changes) | Where the menus open, and their look | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C30](../chino/playback.md#1116-changes) | The audio rows | Web, Phone app, Android TV, Samsung TV, the server | approved |
| [11.C31](../chino/playback.md#1116-changes) | The quality menu's Auto | Phone app, Samsung TV | approved |
| [11.C32](../chino/playback.md#1116-changes) | A quality picked keeps the picture and the speed | Phone app, Android TV, Samsung TV | approved |
| [11.C33](../chino/playback.md#1116-changes) | The subtitle line keeps clear of an open menu | Web, Phone app, Samsung TV | approved |
| [11.C34](../chino/playback.md#1116-changes) | The quality notices: a toast at the top | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C35](../chino/playback.md#1116-changes) | Getting the stream going again, by one rule | Phone app, Android TV, Samsung TV | approved |
| [11.C36](../chino/playback.md#1116-changes) | Back after a long pause | Android TV, Samsung TV | approved |
| [11.C37](../chino/playback.md#1116-changes) | Android: picture in picture and the lock screen | Phone app (Android) | approved |
| [11.C38](../chino/playback.md#1116-changes) | Samsung TV: no screen saver while the player shows | Samsung TV | built |
| [11.C39](../chino/playback.md#1116-changes) | Finished by the server alone, from the credits | Web, Phone app, Android TV, Samsung TV, the server | approved |
| [11.C40](../chino/playback.md#1116-changes) | Saving the place | Web, Android TV, Samsung TV | approved |
| [11.C41](../chino/playback.md#1116-changes) | Phone app: a trailer without subtitles | Phone app | approved |
| [11.C42](../chino/playback.md#1116-changes) | A title starting: the loader with its line | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C43](../chino/playback.md#1116-changes) | Waiting while it plays | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C44](../chino/playback.md#1116-changes) | A start that hangs gives up after 20 seconds | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C45](../chino/playback.md#1116-changes) | Couldn't play: one screen, report a bug under details | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C46](../chino/playback.md#1116-changes) | The automatic report, with its number | Phone app, Android TV, Samsung TV | approved |
| [11.C47](../chino/playback.md#1116-changes) | A title that isn't there anymore | Phone app, Android TV, Samsung TV | approved |
| [11.C48](../chino/playback.md#1116-changes) | Playback info | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C49](../chino/playback.md#1116-changes) | Samsung TV: how playback went, to the server | Samsung TV | approved |
| [11.C50](../chino/playback.md#1116-changes) | A 5.1 track: where it is listed and where it starts | Phone app (Android), Android TV | approved |
| [11.C51](../chino/playback.md#1116-changes) | A 5.1 track checked on real devices | Web, Phone app, Android TV, Samsung TV | approved |
| [11.C52](../chino/playback.md#1116-changes) | Phone app: how playback went, to the server | Phone app | approved |
| [11.C53](../chino/playback.md#1116-changes) | A phone's player opens sideways | Phone app | approved |
| [11.C54](../chino/playback.md#1116-changes) | A double tap skips 10 seconds | Web, Phone app | approved |
| [11.C55](../chino/playback.md#1116-changes) | Web: fullscreen where the browser has none for a page | Web | built |
| [11.C56](../chino/playback.md#1116-changes) | Resume plays the audio and subtitles picked | Web, Phone app, Android TV, Samsung TV, the server | proposed |

## Subtitles

The audio and subtitles panel, how subtitles look, and what switches on by itself. After: [The player](#the-player).

| No. | Change | Where | Status |
|---|---|---|---|
| [12.C1](../chino/subtitles.md#1212-changes) | One panel for the audio and the subtitles | Web, Phone app, Android TV, Samsung TV | approved |
| [12.C2](../chino/subtitles.md#1212-changes) | The subtitles column: one list, the person's languages first | Web, Phone app, Android TV, Samsung TV | approved |
| [12.C3](../chino/subtitles.md#1212-changes) | Short tags for the subtitles' kinds | Web, Phone app, Android TV, Samsung TV | approved |
| [12.C4](../chino/subtitles.md#1212-changes) | The foreign-language parts: not listed, and on with off | Web, Phone app, Android TV, Samsung TV | built |
| [12.C5](../chino/subtitles.md#1212-changes) | iOS: a subtitle it can't draw is left out | Phone app (iOS) | approved |
| [12.C6](../chino/subtitles.md#1212-changes) | Samsung TV: the one look | Samsung TV | approved |
| [12.C7](../chino/subtitles.md#1212-changes) | PGS drawn on iOS and Samsung TV | Phone app (iOS), Samsung TV | approved |
| [12.C8](../chino/subtitles.md#1212-changes) | Styled subtitles drawn as they were made | Web, Phone app, Android TV, Samsung TV | approved |
| [12.C9](../chino/subtitles.md#1212-changes) | VobSub drawn on every app | Web, Phone app, Android TV, Samsung TV | approved |
| [12.C10](../chino/subtitles.md#1212-changes) | An original language for every title | the server | built |
| [12.C11](../chino/subtitles.md#1212-changes) | The phone app on iOS follows the phone's caption style | Phone app | approved |

## Downloads and offline

Taking titles along on a phone or a tablet. After: [The title page](#the-title-page).

| No. | Change | Where | Status |
|---|---|---|---|
| [13.C1](../chino/downloads.md#138-changes) | The control and its actions as the design system's buttons | Phone app | approved |
| [13.C2](../chino/downloads.md#138-changes) | The status as the design system's status | Phone app | approved |
| [13.C3](../chino/downloads.md#138-changes) | The downloads screen's layout | Phone app | approved |
| [13.C4](../chino/downloads.md#138-changes) | The banner on every screen that needs the server | Phone app | approved |
| [13.C5](../chino/downloads.md#138-changes) | The questions before removing an account and changing the server | Phone app | approved |
| [13.C6](../chino/downloads.md#138-changes) | Downloads in the iOS app | Phone app (iOS) | approved |
| [13.C7](../chino/downloads.md#138-changes) | Noticing a running or failed download without a tab | Phone app | proposed |

## Casting

Watching on a TV from the phone: the receiver page, the TV app started by a cast, the other senders. After: [The player](#the-player), [Subtitles](#subtitles).

| No. | Change | Where | Status |
|---|---|---|---|
| [14.C1](../chino/casting.md#148-changes) | The cast button with a 48 dp touch area on a title's page | Phone app (Android) | approved |
| [14.C2](../chino/casting.md#148-changes) | The audio tracks named as the player names them on the TV | Phone app (Android) | approved |
| [14.C3](../chino/casting.md#148-changes) | When the TV can't play: the design system's error banner | Phone app (Android) | approved |
| [14.C4](../chino/casting.md#148-changes) | Subtitles on the TV as the apps draw them | Phone app (Android) | approved |
| [14.C5](../chino/casting.md#148-changes) | A cast pass, used once | Server | built |
| [14.C6](../chino/casting.md#148-changes) | The Android TV app is started by a cast, and plays as the sender | Android TV | proposed |
| [14.C7](../chino/casting.md#148-changes) | The phone asks for chino on the TV | Phone app (Android) | approved |
| [14.C8](../chino/casting.md#148-changes) | The cast button in the iOS app | Phone app (iOS) | approved |
| [14.C9](../chino/casting.md#148-changes) | The cast button on the web | Web, Server | approved |
| [14.C10](../chino/casting.md#148-changes) | Where the receiver page is served | Receiver page, Server | proposed |

## Notifications

The bell and what it holds. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [15.C1](../chino/notifications.md#157-changes) | The words | Web, Phone app, Android TV, Samsung TV | built |
| [15.C2](../chino/notifications.md#157-changes) | No notifications yet | Web, Phone app, Android TV, Samsung TV | built |
| [15.C3](../chino/notifications.md#157-changes) | A notification's row | Web, Phone app, Android TV, Samsung TV | approved |
| [15.C4](../chino/notifications.md#157-changes) | One place per notification | Phone app | approved |
| [15.C5](../chino/notifications.md#157-changes) | Phone app: the screen inside the frame | Phone app | approved |
| [15.C6](../chino/notifications.md#157-changes) | The web: the notifications follow the frame | Web | proposed |
| [15.C7](../chino/notifications.md#157-changes) | The TV: the bell in the bar, and no view current | Android TV, Samsung TV | proposed |
| [15.C8](../chino/notifications.md#157-changes) | Android TV: changes at once, and the screen asks as it opens | Android TV | approved |
| [15.C9](../chino/notifications.md#157-changes) | The ages from a week on | Web, Phone app, Android TV | approved |
| [15.C10](../chino/notifications.md#157-changes) | Couldn't refresh: the banner | Web, Phone app, Android TV, Samsung TV | approved |
| [15.C11](../chino/notifications.md#157-changes) | Samsung TV: the focus | Samsung TV | approved |
| [15.C12](../chino/notifications.md#157-changes) | Samsung TV: an episode opens its show | Samsung TV | approved |
| [15.C13](../chino/notifications.md#157-changes) | Samsung TV: no loading state | Samsung TV | approved |
| [15.C14](../chino/notifications.md#157-changes) | A TV: the web's word where it can open the target, none where it can't | Android TV, Samsung TV | proposed |

## Settings and account

Settings, the account, signing out, reporting a bug. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps), [When something goes wrong](#when-something-goes-wrong), [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language).

| No. | Change | Where | Status |
|---|---|---|---|
| [16.C1](../chino/settings.md#167-changes) | The groups, their order and their headings | Web, Phone app, Android TV, Samsung TV | built |
| [16.C2](../chino/settings.md#167-changes) | The language settings: their names, texts and menus | Web, Phone app, Android TV, Samsung TV | built |
| [16.C3](../chino/settings.md#167-changes) | The languages offered, and their order | Web, Phone app, Samsung TV | built |
| [16.C4](../chino/settings.md#167-changes) | Binge watching: three settings with their lines | Web, Phone app, Android TV, Samsung TV | built |
| [16.C5](../chino/settings.md#167-changes) | Downloads: the picked quality | Phone app | approved |
| [16.C6](../chino/settings.md#167-changes) | The server group | Phone app, Android TV, Samsung TV | built |
| [16.C7](../chino/settings.md#167-changes) | The feedback group | Web, Phone app, Android TV, Samsung TV | built |
| [16.C8](../chino/settings.md#167-changes) | about, with the version and the privacy policy | Web, Phone app, Android TV, Samsung TV | built |
| [16.C9](../chino/settings.md#167-changes) | Web: no reset to defaults | Web | built |
| [16.C10](../chino/settings.md#167-changes) | Report a bug: the dialog | Web, Phone app | approved |
| [16.C11](../chino/settings.md#167-changes) | Report a bug on a TV | Android TV, Samsung TV | approved |
| [16.C12](../chino/settings.md#167-changes) | The account page on a computer and a phone | Web, Phone app | built |
| [16.C13](../chino/settings.md#167-changes) | The account on a TV | Android TV, Samsung TV | approved |
| [16.C14](../chino/settings.md#167-changes) | The questions before an account leaves a device | Phone app, Android TV, Samsung TV | approved |
| [16.C15](../chino/settings.md#167-changes) | Delete account: one dialog, by name, with nothing to type | Web, Phone app, Android TV, Samsung TV | approved |
| [16.C16](../chino/settings.md#167-changes) | Delete account's answers | Web, Phone app, Android TV, Samsung TV | approved |
| [16.C17](../chino/settings.md#167-changes) | delete account only where the server deletes accounts | Web, Phone app, Android TV, Samsung TV, the server | approved |
| [16.C18](../chino/settings.md#167-changes) | The settings' first values | Web, Phone app, Android TV, Samsung TV, the server | approved |
| [16.C19](../chino/settings.md#167-changes) | Loading and couldn't load | Web, Phone app, Android TV | approved |
| [16.C20](../chino/settings.md#167-changes) | iOS: a crash files a report | Phone app (iOS) | approved |
| [16.C26](../chino/settings.md#167-changes) | Reports into a GitLab project | Server, Operator | built |
| [16.C28](../chino/settings.md#167-changes) | The home group: a switch for each row | Web, Phone app, Android TV, Samsung TV, the server | built |
| [16.C29](../chino/settings.md#167-changes) | Watch history on its own page, by year and month, with a count and a choice of movies or shows | Web, Phone app, Android TV, the server | built |
| [16.C30](../chino/settings.md#167-changes) | A manual mark as watched can be given the day it was watched | Web, Phone app, Android TV, Samsung TV, the server | built |
| [16.C31](../chino/settings.md#167-changes) | A viewing in Watch history can be moved to another day or deleted | Web, Phone app, Android TV, the server | built |
| [16.C32](../chino/settings.md#167-changes) | Watch history: most watched | Web, Phone app, Android TV, the server | built |
| [16.C35](../chino/settings.md#167-changes) | A switch for every on or off setting, after its name | Web, Phone app, Android TV, Samsung TV | built |
| [16.C36](../chino/settings.md#167-changes) | No explaining text under a setting or a group | Web, Phone app, Android TV, Samsung TV | built |

## The apps in a second language

Later, once the apps have more than one language: the setting App language. Nothing waits for it. After: [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language), [Settings and account](#settings-and-account).

| No. | Change | Where | Status |
|---|---|---|---|
| [16.C23](../chino/settings.md#167-changes) | The app's language | Web, Phone app, Android TV, Samsung TV | approved |

## The apps in their devices' stores

Each app from its device's own public store. The store accounts, the signing keys and the reviewers' account are the owner's, so every step needs the owner. After: [The frame, and the design system in the apps](#the-frame-and-the-design-system-in-the-apps).

| No. | Change | Where | Status |
|---|---|---|---|
| [3.C18](../chino/start.md#37-changes) | The apps in their devices' stores (needs the owner) | Phone app, Android TV, Samsung TV | approved |

## The portal's home page

The spaces bar, the spaces and their tiles, the search across spaces, and what the server answers for them. After: [Groundwork in every repository](#groundwork-in-every-repository), [The design system's missing parts](#the-design-systems-missing-parts).

| No. | Change | Where | Status |
|---|---|---|---|
| [H.C1](../portal/home.md#changes) | The design system 0.5.0 | Web | built |
| [H.C2](../portal/home.md#changes) | The design system's top bar | Web | built |
| [H.C3](../portal/home.md#changes) | Spaces, under the top bar | Web | built |
| [H.C4](../portal/home.md#changes) | settings in the server's answer | Server, Web | built |
| [H.C5](../portal/home.md#changes) | No greeting and no foot | Web | built |
| [H.C6](../portal/home.md#changes) | settings in three groups | Server, Web | built |
| [H.C7](../portal/home.md#changes) | The tiles' words | Server, Web | built |
| [H.C8](../portal/home.md#changes) | catalog admin, a name that fits | Server; catalog management's own heading | built |
| [H.C9](../portal/home.md#changes) | No badge or square the portal doesn't check | Server, Web | built |
| [H.C10](../portal/home.md#changes) | A tile that can't be opened isn't shown | Server | built |
| [H.C11](../portal/home.md#changes) | The search across spaces | Web | built |
| [H.C12](../portal/home.md#changes) | Five spaces at most | Server | built |
| [H.C13](../portal/home.md#changes) | An addon joins a space | Server | approved |
| [H.C14](../portal/home.md#changes) | Loading: grey blocks | Web | built |
| [H.C15](../portal/home.md#changes) | Couldn't load: say why | Web | built |
| [H.C16](../portal/home.md#changes) | Nothing to open | Server, Web | built |
| [H.C17](../portal/home.md#changes) | An addon's setup in the settings space | Server, Web | built |
| [H.C21](../portal/home.md#changes) | The design system 0.7.0, one copy for the shell and its consoles | Web, Server, Docs | approved |
| [H.C22](../portal/home.md#changes) | An addon's setup from the CLI | CLI | built |

## Reaching it at home

A phone and a TV on the home network reach the platform and sign in with no name and no certificate of one's own, and the apps find it by themselves. The trial of ADR-0016 comes first. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [3.C14](../chino/start.md#37-changes) | Servers found on the network | Phone app | approved |
| [3.C15](../chino/start.md#37-changes) | Android TV: servers found on the network | Android TV | approved |
| [N.C1](../platform/home.md#changes) | An address as the platform's host | Operator | approved |
| [N.C2](../platform/home.md#changes) | A sign-in over plain http is refused from outside, in the platform's words | Operator | approved |
| [N.C3](../platform/home.md#changes) | chino on the web on plain http | Web | built |
| [N.C4](../platform/home.md#changes) | The portal on plain http | Portal | built |
| [N.C5](../platform/home.md#changes) | The catalog consoles on plain http | Catalog console | built |
| [N.C6](../platform/home.md#changes) | The platform's origin with its scheme, and the devices step | Server, Portal, CLI | approved |
| [N.C7](../platform/home.md#changes) | The phone app on Android reaches a home address | Phone app | approved |
| [N.C8](../platform/home.md#changes) | The phone app on iOS reaches a home address | Phone app | approved |
| [N.C9](../platform/home.md#changes) | Android TV reaches a home address | Android TV | approved |
| [N.C10](../platform/home.md#changes) | The Samsung TV app keeps plain http to home addresses | Samsung TV | approved |
| [N.C11](../platform/home.md#changes) | The one-machine install answers at the machine's address | Images | approved |
| [N.C12](../platform/home.md#changes) | The one-machine install announces itself | Images | approved |
| [N.C13](../platform/home.md#changes) | The doctor's words for a home address | CLI | approved |
| [N.C14](../platform/home.md#changes) | The documentation says how a home is reached | Docs | approved |

## The household's machine: installing and updating

Images for both processors, encoders for Intel and AMD chips, the smallest machine, the first administrator made in the browser, and an install on one machine that updates itself. The trials of ADR-0017 come first. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [I.C1](../platform/install.md#changes) | The images without media programs, for amd64 and arm64 | Images | approved |
| [I.C2](../platform/install.md#changes) | The worker images, for amd64 and arm64 | Images | approved |
| [I.C3](../platform/install.md#changes) | The one-machine image for both processors, started on both | Images | approved |
| [I.C4](../platform/install.md#changes) | The encoder setting takes auto, nvenc, vaapi and cpu | Operator | approved |
| [I.C5](../platform/install.md#changes) | The transcoder encodes through VA-API | Server, Images | approved |
| [I.C6](../platform/install.md#changes) | The live worker encodes through VA-API | Server, Images | approved |
| [I.C7](../platform/install.md#changes) | A graphics device reaches the one-machine install | Images, Operator | approved |
| [I.C8](../platform/install.md#changes) | The setup checklist reads the encoder | Server, Portal, CLI | approved |
| [I.C9](../platform/install.md#changes) | The install command | CLI | approved |
| [I.C10](../platform/install.md#changes) | The platform's own check plays what it finds | CLI | approved |
| [I.C11](../platform/install.md#changes) | The smallest machine is a release check | Images, Docs | approved |
| [I.C12](../platform/install.md#changes) | A setup code, and a realm without a first account | Operator | approved |
| [I.C13](../platform/install.md#changes) | The first-run routes | Server | approved |
| [I.C14](../platform/install.md#changes) | The first-run page | Portal | approved |
| [I.C15](../platform/install.md#changes) | The one-machine image keeps the install's own resource | Images | approved |
| [I.C16](../platform/install.md#changes) | The updater | CLI | approved |
| [I.C17](../platform/install.md#changes) | The update request and the updater's report | Server, Operator | approved |
| [I.C18](../platform/install.md#changes) | Updates on the operator console of one machine | Portal, CLI | approved |
| [I.C19](../platform/install.md#changes) | A release waits for its operator | Operator, Server, Portal, CLI | approved |
| [I.C20](../platform/install.md#changes) | The database mode single goes | Operator, Docs | approved |
| [I.C21](../platform/install.md#changes) | The setting identity.loginTheme goes | Operator, Docs | approved |
| [I.C22](../platform/install.md#changes) | The documentation names every field of spec.pipeline | Docs | approved |
| [I.C23](../platform/install.md#changes) | `zae setup` says where people get their accounts | CLI | built |

## Running the platform: mail, alerts, backups, storage

Mail through a server the admin names, alerts to the admins, backups and restores from the portal, and how much room the library takes. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [H.C19](../portal/home.md#changes) | Tiles for mail, alerts, backups and storage | Server | built |
| [R.C1](../portal/operations.md#changes) | Mail settings in the platform's resource | Operator | built |
| [R.C2](../portal/operations.md#changes) | portal-api sends mail | Server | built |
| [R.C3](../portal/operations.md#changes) | The mail page | Portal | built |
| [R.C4](../portal/operations.md#changes) | An address, and the invite by mail | Server, Portal | built |
| [R.C5](../portal/operations.md#changes) | “Forgot password?” only where mail is ready | Operator | built |
| [R.C6](../portal/operations.md#changes) | The status says since when, and until when | Operator | built |
| [R.C7](../portal/operations.md#changes) | The volumes are measured | Operator | built |
| [R.C8](../portal/operations.md#changes) | Alerts are raised | Server | built |
| [R.C9](../portal/operations.md#changes) | Alerts in the bell and on a page | Portal | built |
| [R.C10](../portal/operations.md#changes) | A backup says what made it, and a restore checks it | Operator | built |
| [R.C11](../portal/operations.md#changes) | A backup on request | Operator | built |
| [R.C12](../portal/operations.md#changes) | A backup before an update | Operator | built |
| [R.C13](../portal/operations.md#changes) | A restore brings the identity provider in step | Operator | built |
| [R.C14](../portal/operations.md#changes) | Backups through portal-api | Server | built |
| [R.C15](../portal/operations.md#changes) | The backups page | Portal | built |
| [R.C16](../portal/operations.md#changes) | The setup checklist offers a restore | Portal, CLI | built |
| [R.C20](../portal/operations.md#changes) | The catalog adds up what the library takes | Server | built |
| [R.C21](../portal/operations.md#changes) | The storage page | Server, Portal | built |
| [R.C22](../portal/operations.md#changes) | The documentation of running the platform | Docs | approved |
| [R.C26](../portal/operations.md#changes) | The event bus's consumers and its live tail from the CLI | CLI | built |
| [R.C27](../portal/operations.md#changes) | The database page reads the catalog through katalog-manager | Server | approved |
| [R.C28](../portal/operations.md#changes) | A platform service that doesn't answer is named so | CLI, Server | built |
| [R.C29](../portal/operations.md#changes) | Discovery keeps its last reading, and holds an app's key to a path | Server | built |

## A restore at the first run, and backups off one machine

The first-run page offers a restore from a backup, and a one-machine install copies its backups to a folder outside it: how a platform moves to another machine. After: [Running the platform: mail, alerts, backups, storage](#running-the-platform-mail-alerts-backups-storage), [The household's machine: installing and updating](#the-households-machine-installing-and-updating).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C17](../portal/operations.md#changes) | The first-run page offers a restore | Server, Portal | approved |
| [R.C19](../portal/operations.md#changes) | Sets onto and off one machine | CLI | approved |

## The library

Several libraries with their folders, scans that run by themselves, collections kept by the catalog, a title back as one file, and the documentation; its commands are among an admin's, from a terminal. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C1](../catalog/library.md#changes) | Libraries in the catalog | Server | built |
| [L.C2](../catalog/library.md#changes) | A library's kind says what a file is | Server | built |
| [L.C3](../catalog/library.md#changes) | Operations on libraries | Server | built |
| [L.C4](../catalog/library.md#changes) | Further volumes | Operator, Server | built |
| [L.C5](../catalog/library.md#changes) | Folders of a library | Server | built |
| [L.C6](../catalog/library.md#changes) | A scan of a library, and the files it lists | Server | built |
| [L.C7](../catalog/library.md#changes) | Scans on a schedule | Server | built |
| [L.C8](../catalog/library.md#changes) | Scans as files arrive | Server | built |
| [L.C12](../catalog/library.md#changes) | Collections kept by the catalog | Server | built |
| [L.C13](../catalog/library.md#changes) | Collections made from enrichment | Server | built |
| [L.C16](../catalog/library.md#changes) | The media tool in the catalog's image | Images | built |
| [L.C17](../catalog/library.md#changes) | A title as one file | Server | built |
| [L.C19](../catalog/library.md#changes) | The documentation | Docs | approved |

## The catalog console

The console's screens: titles and a title's page, collections, libraries, scans, settings, and what the catalog has to offer for them. After: [The library](#the-library), [The design system's missing parts](#the-design-systems-missing-parts).

| No. | Change | Where | Status |
|---|---|---|---|
| [K.C1](../catalog/console.md#changes) | The design system 0.7.0 | Catalog console | built |
| [K.C2](../catalog/console.md#changes) | Two apps, each with its views | Catalog console | approved |
| [K.C3](../catalog/console.md#changes) | A page of titles, counted and sorted | Server | built |
| [K.C4](../catalog/console.md#changes) | titles: every title, 50 at a time | Catalog console | built |
| [K.C5](../catalog/console.md#changes) | A title's page: its tabs | Catalog console | approved |
| [K.C6](../catalog/console.md#changes) | A title's fields: a source each, kept by hand one by one | Server | built |
| [K.C7](../catalog/console.md#changes) | details: every field, by hand | Catalog console | approved |
| [K.C8](../catalog/console.md#changes) | Matches to choose from, and a title described by hand | Server | built |
| [K.C9](../catalog/console.md#changes) | match by hand, and describe by hand | Catalog console | approved |
| [K.C10](../catalog/console.md#changes) | A title's pictures: the choices, one by hand, an upload | Server | approved |
| [K.C11](../catalog/console.md#changes) | artwork | Catalog console | approved |
| [K.C12](../catalog/console.md#changes) | A failed verification is kept | Server | built |
| [K.C13](../catalog/console.md#changes) | files: the originals, the versions and the hold | Catalog console | approved |
| [K.C14](../catalog/console.md#changes) | export as one file | Catalog console | approved |
| [K.C15](../catalog/console.md#changes) | A subtitle file from an admin | Server | approved |
| [K.C16](../catalog/console.md#changes) | subtitles | Catalog console | approved |
| [K.C17](../catalog/console.md#changes) | The files an extra can be taken in from | Server | approved |
| [K.C18](../catalog/console.md#changes) | extras | Catalog console | approved |
| [K.C19](../catalog/console.md#changes) | collections | Catalog console | approved |
| [K.C20](../catalog/console.md#changes) | libraries | Catalog console | approved |
| [K.C21](../catalog/console.md#changes) | scans: every scan, by library | Catalog console | built |
| [K.C22](../catalog/console.md#changes) | A scan's page | Catalog console | approved |
| [K.C23](../catalog/console.md#changes) | The catalog's settings, named | Server | approved |
| [K.C24](../catalog/console.md#changes) | settings: one form | Catalog console, Docs | approved |
| [K.C25](../catalog/console.md#changes) | Loading and couldn't load, said by cause | Catalog console | approved |
| [K.C33](../catalog/console.md#changes) | Views of the list, a title's status and a series' numbers | Server | built |
| [K.C34](../catalog/console.md#changes) | movies, series and other, as a table or as posters | Catalog console | built |
| [K.C35](../catalog/console.md#changes) | A series on one page, and an episode with its way back and on | Catalog console | built |
| [K.C39](../catalog/console.md#changes) | A title's files: original, storage and the path within it | Catalog console, CLI, Server | built |
| [K.C43](../catalog/console.md#changes) | files: what is in each file | Catalog console, CLI, Server | built |

## Details and artwork beside the files

The catalog reads the details and pictures kept beside a title; it rests on the source each field and picture has in the console's part. After: [The catalog console](#the-catalog-console).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C9](../catalog/library.md#changes) | Details read from the files beside a title | Server | built |
| [L.C10](../catalog/library.md#changes) | Pictures read from beside a title | Server | approved |
| [L.C11](../catalog/library.md#changes) | An id in a details file settles the match | Server | built |

## Collections in the apps

Collections on the read side and in chino: a view under movies, a collection's page, and a title's collections on its page. After: [The library](#the-library), [Movies and shows](#movies-and-shows), [The title page](#the-title-page).

| No. | Change | Where | Status |
|---|---|---|---|
| [5.C21](../chino/browse.md#59-changes) | Collections, from movies | Web, Phone app, Android TV, Samsung TV | approved |
| [5.C22](../chino/browse.md#59-changes) | A collection's page | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C26](../chino/title-actions.md#69-changes) | The collections a title is part of | Web, Phone app, Android TV, Samsung TV | approved |
| [L.C14](../catalog/library.md#changes) | Collections on the read side | Server | built |
| [L.C15](../catalog/library.md#changes) | Collections for the apps | Server | built |

## People and what they may do

Rights for each person, the account's code on a shared device, sign-in and security, who is watching now, and streams at once. P.C16 waits for nothing; the account lock is built ahead of the earlier packages, by the owner's word of 12 December 2026. After: [Running the platform: mail, alerts, backups, storage](#running-the-platform-mail-alerts-backups-storage), [The library](#the-library), [The portal's home page](#the-portals-home-page), [Getting started](#getting-started), [Settings and account](#settings-and-account).

| No. | Change | Where | Status |
|---|---|---|---|
| [3.C16](../chino/start.md#37-changes) | A code before an account opens | Phone app, Android TV, Samsung TV | approved |
| [3.C17](../chino/start.md#37-changes) | A request to set a code where a capped account shares the device | Phone app, Android TV, Samsung TV | approved |
| [16.C21](../chino/settings.md#167-changes) | Account lock: setting, changing and removing one's code | Web, Phone app, Android TV, Samsung TV | approved |
| [16.C22](../chino/settings.md#167-changes) | sign-in and security | Web, Phone app | approved |
| [17.C16](../chino/errors.md#1715-changes) | What the apps say when an account's limits refuse | Web, Phone app, Android TV, Samsung TV | approved |
| [P.C1](../portal/people.md#changes) | The rights as values on the account and claims in the token | Operator, Docs | built |
| [P.C2](../portal/people.md#changes) | A person's rights through portal-api | Server | built |
| [P.C3](../portal/people.md#changes) | The people worklist and the person's page | Portal | approved |
| [P.C4](../portal/people.md#changes) | chino-api reads the rights and says them | Server | built |
| [P.C5](../portal/people.md#changes) | A person sees their libraries only | Server | built |
| [P.C6](../portal/people.md#changes) | The highest quality | Server | approved |
| [P.C7](../portal/people.md#changes) | Play sessions | Server | approved |
| [P.C8](../portal/people.md#changes) | Streams at once | Server | approved |
| [P.C9](../portal/people.md#changes) | The players open a play session | Web, Phone app, Android TV, Samsung TV | approved |
| [P.C10](../portal/people.md#changes) | The streams playing now, and stopping one | Server | approved |
| [P.C11](../portal/people.md#changes) | The page watching now | Portal | approved |
| [P.C12](../portal/people.md#changes) | A stream needs a session | Server | approved |
| [P.C13](../portal/people.md#changes) | The account lock on the server | Server | built |
| [P.C14](../portal/people.md#changes) | The security tab: clearing a code, removing a second factor | Server, Portal | built |
| [P.C15](../portal/people.md#changes) | Sign-in and security: one address, one entry | Operator, Server, Portal | approved |
| [P.C16](../portal/people.md#changes) | A new stream pass when the account changes | Web, Android TV | built |
| [P.C19](../portal/people.md#changes) | A wait that grows after wrong codes | Server, Phone app, Android TV, Samsung TV, Web | proposed |

## A person's own devices

What plays on one of a person's devices shows on all, and is controlled and moved from there (ADR-0033). Of the package before it, it needs P.C7 and P.C9 alone. Built, in no release yet: 14.C11-C16, C18-C22, C24, C25. After: [People and what they may do](#people-and-what-they-may-do).

| No. | Change | Where | Status |
|---|---|---|---|
| [14.C11](../chino/casting.md#148-changes) | A person's devices, and what each plays | Server | built |
| [14.C12](../chino/casting.md#148-changes) | Asking another device | Server | built |
| [14.C13](../chino/casting.md#148-changes) | Moving a stream | Server | built |
| [14.C14](../chino/casting.md#148-changes) | The web's player reports and obeys | Web | built |
| [14.C15](../chino/casting.md#148-changes) | The phone's player reports and obeys | Phone app (Android and iOS) | built |
| [14.C16](../chino/casting.md#148-changes) | Android TV's player reports and obeys | Android TV | built |
| [14.C17](../chino/casting.md#148-changes) | The Samsung TV's player reports and obeys | Samsung TV | built |
| [14.C18](../chino/casting.md#148-changes) | The bar and the list on the web | Web | built |
| [14.C19](../chino/casting.md#148-changes) | The bar and the list on a phone | Phone app (Android and iOS) | built |
| [14.C20](../chino/casting.md#148-changes) | The full controls on the web | Web | built |
| [14.C21](../chino/casting.md#148-changes) | The full controls on a phone | Phone app (Android and iOS) | built |
| [14.C22](../chino/casting.md#148-changes) | Android TV as the remote | Android TV | built |
| [14.C23](../chino/casting.md#148-changes) | The Samsung TV as the remote | Samsung TV | approved |
| [14.C24](../chino/casting.md#148-changes) | Moving and starting elsewhere, on the web | Web | built |
| [14.C25](../chino/casting.md#148-changes) | Moving and starting elsewhere, on a phone | Phone app (Android and iOS) | built |
| [14.C26](../chino/casting.md#148-changes) | Moving and starting elsewhere, on Android TV | Android TV | approved |
| [14.C27](../chino/casting.md#148-changes) | Moving and starting elsewhere, on the Samsung TV | Samsung TV | approved |
| [14.C28](../chino/casting.md#148-changes) | The bar stays with the title watched last | Web, Phone app | approved |
| [14.C29](../chino/casting.md#148-changes) | The lock screen for another device | Phone app (Android) | approved |

## The portal and the consoles in the person's language

Every text of the portal and the catalog console from the message catalogue, their servers answering with codes, a key for every genre, and both to WCAG 2.2 AA. After: [Every text from the message catalogue, in the person's language](#every-text-from-the-message-catalogue-in-the-persons-language), [The portal's home page](#the-portals-home-page), [The catalog console](#the-catalog-console).

| No. | Change | Where | Status |
|---|---|---|---|
| [H.C18](../portal/home.md#changes) | The portal in the person's language, and to WCAG 2.2 AA | Portal, Server | approved |
| [K.C26](../catalog/console.md#changes) | The catalog console in the person's language, and to WCAG 2.2 AA | Catalog console, Server | approved |
| [K.C27](../catalog/console.md#changes) | A key for every genre | Server | approved |

## What an open product owes

The typefaces in the apps' own bundles, and the addon interfaces listed with a version each. After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [T.C5](../platform/trust.md#changes) | The typefaces in the apps' own bundles | Web, Samsung TV, Portal, Catalog console | built |
| [T.C6](../platform/trust.md#changes) | The addon interfaces, each with a version | Docs | approved |

## The capability descriptor's version 2

Version 2 of the descriptor in which services and addons declare their commands: a platform service reached on the instance's own origin, inputs, a question before a write, tables, pages, files, secrets, streams, checks that run (ADR-0025). After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C23](../portal/operations.md#changes) | The capability descriptor's version 2 | CLI, Server, Docs | built |

## Missing episodes

The catalog keeps each matched series' list of episodes and says which the library lacks, in the console and from a terminal. After: [The catalog console](#the-catalog-console), [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [K.C40](../catalog/console.md#changes) | The episodes a series lacks | Server | built |
| [K.C41](../catalog/console.md#changes) | Missing episodes in the catalog | Catalog console | built |
| [K.C42](../catalog/console.md#changes) | Missing episodes from the CLI | CLI, Server | built |

## New titles on another storage

A second storage takes the new titles, the old ones stay and play, room is counted before a job starts, and a storage that is away stops its own titles alone (ADR-0028). L.C23 and L.C24 are released first. After: [The library](#the-library), [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C20](../catalog/library.md#changes) | Storages for titles | Server | built |
| [L.C21](../catalog/library.md#changes) | Where a new title is kept | Server, Docs | built |
| [L.C22](../catalog/library.md#changes) | Room before a job starts | Server | built |
| [L.C23](../catalog/library.md#changes) | A storage that is away | Server, Operator | built |
| [L.C24](../catalog/library.md#changes) | Playback with a storage away | Server | built |
| [L.C28](../catalog/library.md#changes) | Storages from the CLI | CLI, Server | built |

## Files named by storage and path

Built, before a second storage is added to an installation: services name a file by its storage and a path, each opens it by its own mounts, and a test mounts two storages at different places in each (ADR-0032). L.C37 first, L.C42 last. After: [New titles on another storage](#new-titles-on-another-storage).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C37](../catalog/library.md#changes) | One rule for a file's name | Server, Docs | built |
| [L.C38](../catalog/library.md#changes) | The catalog names files by volume and path | Server | built |
| [L.C39](../catalog/library.md#changes) | The workers open files by their own mounts | Server | built |
| [L.C40](../catalog/library.md#changes) | Playback opens files by its own mounts | Server | built |
| [L.C41](../catalog/library.md#changes) | A file is handed over by its name | Server, Docs | built |
| [L.C42](../catalog/library.md#changes) | The chart sets each mount table, and a test mounts at different places | Operator | built |

## Full paths between services end

Approved, and later, nothing waits for it: the platform's services get names alone, and the catalog's own mount places can change (ADR-0032). After: [Files named by storage and path](#files-named-by-storage-and-path).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C43](../catalog/library.md#changes) | Full paths between services end | Server | approved |
| [L.C44](../catalog/library.md#changes) | The catalog's own mount places can change | Server, CLI | approved |

## Storages in the console

The view storages, a title's storage, and what a title waits for (ADR-0028). After: [New titles on another storage](#new-titles-on-another-storage), [The catalog console](#the-catalog-console).

| No. | Change | Where | Status |
|---|---|---|---|
| [K.C37](../catalog/console.md#changes) | storages | Catalog console | built |

## Storages looked after

Proposed: further volumes measured and checked, originals retired on named storages, and the format's tools and the documentation with several storages (ADR-0028). After: [Storages in the console](#storages-in-the-console).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C25](../catalog/library.md#changes) | Further volumes measured and checked | Operator, Portal, Server | proposed |
| [L.C26](../catalog/library.md#changes) | Retiring originals on named storages | Server | proposed |
| [L.C29](../catalog/library.md#changes) | The format and the documentation with several storages | Docs, Server | proposed |
| [L.C30](../catalog/library.md#changes) | A storage that is lost for good | Server, Catalog console, CLI | proposed |

## Titles moved between storages

An admin moves a title while it may be playing, finished titles move to the storage named for them, and a storage is emptied (ADR-0029). After: [Files named by storage and path](#files-named-by-storage-and-path).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C27](../catalog/library.md#changes) | A title moved to another storage | Server, CLI | built |
| [L.C31](../catalog/library.md#changes) | Finished titles that move by themselves | Server, CLI | built |
| [L.C32](../catalog/library.md#changes) | A storage emptied and replaced while titles play | Server, CLI, Docs | built |

## Moves between storages in the console

Where finished titles go, the moves and the button on a title, in the view storages (ADR-0029). Built, in no release yet. After: [Titles moved between storages](#titles-moved-between-storages), [Storages in the console](#storages-in-the-console).

| No. | Change | Where | Status |
|---|---|---|---|
| [K.C38](../catalog/console.md#changes) | Moves between storages | Catalog console | built |

## The titles' files checked again

Built, in no release yet, the last of ADR-0029: each title's files are read again after a number of days and compared with their record. After: [Moves between storages in the console](#moves-between-storages-in-the-console).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C33](../catalog/library.md#changes) | The titles' files checked again | Server | built |

## Titles found by storage, age and size

Proposed: three more inputs of the list of titles, so that an automation finds what it moves (ADR-0029). After: [Titles moved between storages](#titles-moved-between-storages).

| No. | Change | Where | Status |
|---|---|---|---|
| [L.C45](../catalog/library.md#changes) | Titles found by storage, age and size | Server, CLI | proposed |

## Everything an admin does, also from a terminal

Each service declares what an admin does as commands in its capability descriptor, and zae runs them: the registry, people and who is watching, mail, the catalog's titles, rules, processing, settings, collections, libraries and scans (ADR-0025). After: [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [H.C20](../portal/home.md#changes) | The registry from the CLI | CLI, Server, Docs | built |
| [K.C28](../catalog/console.md#changes) | A title from the CLI | CLI, Server | built |
| [K.C29](../catalog/console.md#changes) | Rules, processing and activity from the CLI | CLI, Server | built |
| [K.C30](../catalog/console.md#changes) | The catalog's settings from the CLI | CLI, Server | approved |
| [K.C31](../catalog/console.md#changes) | A title's pages from the CLI | CLI, Server | approved |
| [K.C32](../catalog/console.md#changes) | Collections, libraries and scans from the CLI | CLI, Server | approved |
| [K.C36](../catalog/console.md#changes) | Series and episodes from the CLI | CLI, Server | built |
| [L.C18](../catalog/library.md#changes) | The library from the CLI | CLI, Server | approved |
| [P.C17](../portal/people.md#changes) | People from the CLI | CLI, Server | built |
| [P.C18](../portal/people.md#changes) | Who is watching, a code and a second factor from the CLI | CLI, Server | approved |
| [R.C24](../portal/operations.md#changes) | Mail from the CLI | CLI, Server | built |

## Backups, storage and alerts, also from a terminal

portal-api declares the backups, storage and alerts as commands of zae on the descriptor's version 2; a restore stays compiled into zae, as it goes on while the platform is down (ADR-0025). After: [Running the platform: mail, alerts, backups, storage](#running-the-platform-mail-alerts-backups-storage), [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C18](../portal/operations.md#changes) | Backups and storage from the CLI | CLI, Server | approved |
| [R.C25](../portal/operations.md#changes) | Alerts from the CLI | CLI, Server | built |

## The pipeline's facts and triggers

Each step of the pipeline says on the bus how it ended, as do retiring, verifying and scanning, and katalog-manager starts the workers on topics of their own (ADR-0027). After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [S.C1](../catalog/pipeline.md#changes) | The facts' schemas | Server | built |
| [S.C2](../catalog/pipeline.md#changes) | A fact at the end of each step | Server, Docs | built |
| [S.C3](../catalog/pipeline.md#changes) | Facts of originals, versions, scans and campaigns | Server, Docs | approved |
| [S.C4](../catalog/pipeline.md#changes) | Triggers on topics of their own | Server, Operator, Docs | approved |
| [S.C5](../catalog/pipeline.md#changes) | The new topics on the broker and in the docs | Docs | approved |

## A wrong movie noticed, reported and put right

The catalog says what speaks against a match, a viewer says wrong movie, an admin gives one of four answers, and nothing of the wrong movie stays (zaentrum/zaentrum#977). After: [The catalog console](#the-catalog-console), [The capability descriptor's version 2](#the-capability-descriptors-version-2), [The pipeline's facts and triggers](#the-pipelines-facts-and-triggers).

| No. | Change | Where | Status |
|---|---|---|---|
| [6.C31](../chino/title-actions.md#69-changes) | wrong movie, wrong show, wrong episode | Web, Phone app, Android TV, Samsung TV | approved |
| [6.C32](../chino/title-actions.md#69-changes) | chino-api keeps who said it and tells the catalog how many | the server | built |
| [K.C48](../catalog/console.md#changes) | What a match was made by, and what speaks against it | Server | built |
| [K.C49](../catalog/console.md#changes) | A match put right, whole | Server | built |
| [K.C50](../catalog/console.md#changes) | The answers to a match | Server | built |
| [K.C51](../catalog/console.md#changes) | matches to check, and the four answers | Catalog console | approved |
| [K.C52](../catalog/console.md#changes) | How many viewers say it | Server, Operator | built |
| [K.C53](../catalog/console.md#changes) | The matches to check from the CLI | CLI, Server | approved |
| [L.C46](../catalog/library.md#changes) | A sort title by hand keeps two shows apart | Server | approved |
| [S.C20](../catalog/pipeline.md#changes) | Facts of a match and of a wrong file | Server, Docs | built |

## The pipeline's profile

What an admin sets of the pipeline's steps in one place, with versions: no restart, no new image, and each package says which profile made it (ADR-0027). After: [Groundwork in every repository](#groundwork-in-every-repository), [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [S.C6](../catalog/pipeline.md#changes) | One pipeline profile, for the transcode first | Server, Operator | proposed |
| [S.C7](../catalog/pipeline.md#changes) | The analysis, the order of languages and the retries in the profile | Server | proposed |
| [S.C8](../catalog/pipeline.md#changes) | A package says which profile made it | Server, Catalog console | proposed |
| [S.C9](../catalog/pipeline.md#changes) | The profile in the console and from the CLI | Catalog console, CLI, Server | proposed |

## The pipeline's decision points

After enrichment, before the first encode and after a step failed for good, an installed automation can decide; with none, each point does what the code does today (ADR-0027). After: [The pipeline's facts and triggers](#the-pipelines-facts-and-triggers), [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [S.C10](../catalog/pipeline.md#changes) | Decision points | Server, Docs | approved |
| [S.C11](../catalog/pipeline.md#changes) | The point after enrichment | Server | approved |
| [S.C12](../catalog/pipeline.md#changes) | The point before the first encode | Server | approved |
| [S.C14](../catalog/pipeline.md#changes) | The point after a step failed for good | Server, Portal | approved |
| [S.C15](../catalog/pipeline.md#changes) | Titles that wait, in the console and from the CLI | Catalog console, CLI, Server | approved |
| [S.C16](../catalog/pipeline.md#changes) | A title goes on without a key for the reference database | Server, Docs | proposed |

## What a face lacks

The capabilities check fails where a face lacks what another of its kind has and nothing says why, and where the CLI is said not to be meant for what an admin does in a console (ADR-0025). After: [Groundwork in every repository](#groundwork-in-every-repository).

| No. | Change | Where | Status |
|---|---|---|---|
| [T.C8](../platform/trust.md#changes) | The capabilities check reports what a face lacks | Docs | built |

## Addons in the apps: the server and the web

What an addon declares for the apps, what portal-api checks, approves, serves and signs, and the web drawing it: a group in search, sections on a title's page, pages, actions, settings (ADR-0026). The first addon that takes requests is its example. After: [The capability descriptor's version 2](#the-capability-descriptors-version-2).

| No. | Change | Where | Status |
|---|---|---|---|
| [19.C1](../chino/addons.md#1911-changes) | The descriptor's section for the apps | Server, Docs | built |
| [19.C2](../chino/addons.md#1911-changes) | An install says what an addon adds to the apps, and an admin approves it | Server, Portal, CLI | built |
| [19.C3](../chino/addons.md#1911-changes) | A switch for each contribution | Server, Portal, CLI | built |
| [19.C4](../chino/addons.md#1911-changes) | portal-api serves a person's contributions | Server, Docs | built |
| [19.C5](../chino/addons.md#1911-changes) | The pass | Server, Operator, Docs | built |
| [19.C6](../chino/addons.md#1911-changes) | A notification names a page | Server | built |
| [19.C7](../chino/addons.md#1911-changes) | The web asks what the server's addons add | Web | built |
| [19.C8](../chino/addons.md#1911-changes) | The templates | Web | built |
| [19.C9](../chino/addons.md#1911-changes) | An addon's group in search | Web | built |
| [19.C10](../chino/addons.md#1911-changes) | An addon's sections on a title's page | Web | built |
| [19.C11](../chino/addons.md#1911-changes) | An addon's pages, and the way to them | Web | built |
| [19.C12](../chino/addons.md#1911-changes) | Actions | Web | built |
| [19.C13](../chino/addons.md#1911-changes) | A notification opens an addon's page | Web | built |
| [19.C14](../chino/addons.md#1911-changes) | Settings say what the server adds | Web | built |

## Addons in the apps: the phone and the TVs

The phone app, Android TV and the Samsung TV app draw what the web draws, in that order, the Samsung TV app last; the web is the reference they follow (ADR-0026). After: [Addons in the apps: the server and the web](#addons-in-the-apps-the-server-and-the-web).

| No. | Change | Where | Status |
|---|---|---|---|
| [19.C15](../chino/addons.md#1911-changes) | The phone app draws what the web draws | Phone app | built |
| [19.C16](../chino/addons.md#1911-changes) | Android TV draws what the web draws | Android TV | built |
| [19.C17](../chino/addons.md#1911-changes) | The Samsung TV app draws what the web draws | Samsung TV | approved |
| [19.C20](../chino/addons.md#1911-changes) | An addon's cards are one size | Web, Phone app, Android TV, Samsung TV | built |
| [19.C21](../chino/addons.md#1911-changes) | Progress in what an addon adds | Server, Web, Phone app, Android TV, Samsung TV, Docs | approved |
| [19.C22](../chino/addons.md#1911-changes) | The old buttons go where an addon has a search group | Web, Phone app, Android TV, Samsung TV | approved |

## Addons in the apps: a row on home, and suggestions

A row an addon adds on home, and an addon's suggestions from what a person watched. Both are proposals: each is specified in full, with its figures, before it is approved. After: [Addons in the apps: the phone and the TVs](#addons-in-the-apps-the-phone-and-the-tvs).

| No. | Change | Where | Status |
|---|---|---|---|
| [19.C18](../chino/addons.md#1911-changes) | An addon's row on home | Server, Web, Phone app, Android TV, Samsung TV | proposed |
| [19.C19](../chino/addons.md#1911-changes) | Suggestions from what a person watched | Server, Portal, Web, Phone app, Android TV, Samsung TV | proposed |

## Automations: the definition, its code, the runner and its switch

An automation in the database with its draft, its versions and its code, the steps the services declare, an identity and an admin's approval, a command's key, the runner with its log, by hand and by a schedule, and the switch (ADR-0027, ADR-0031). After: [The capability descriptor's version 2](#the-capability-descriptors-version-2), [Addons in the apps: the server and the web](#addons-in-the-apps-the-server-and-the-web), [Everything an admin does, also from a terminal](#everything-an-admin-does-also-from-a-terminal).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C30](../portal/operations.md#changes) | An automation is an object of the platform | Server, Docs | approved |
| [R.C31](../portal/operations.md#changes) | A command says its key, its data, and whether an automation may call it | Server, CLI, Docs | approved |
| [R.C32](../portal/operations.md#changes) | An automation acts as itself, on an admin's approval | Server, Docs | approved |
| [R.C33](../portal/operations.md#changes) | The runner and its log | Server | built |
| [R.C41](../portal/operations.md#changes) | The switch and the floor in the platform's resource | Operator | approved |
| [R.C45](../portal/operations.md#changes) | The flow as code | Server, Portal | built |
| [R.C47](../portal/operations.md#changes) | The palette is made from the declarations | Server, Docs | approved |

## Automations drawn and as code, in the portal

The list, an automation's page, the editor with its drawing, its list and its code, publishing, comparing, a run drawn on the flow, and the alert when one stops (ADR-0027, ADR-0031). R.C46 and R.C53 are built, R.C52 in part, in no release yet. After: [Automations: the definition, its code, the runner and its switch](#automations-the-definition-its-code-the-runner-and-its-switch), [Running the platform: mail, alerts, backups, storage](#running-the-platform-mail-alerts-backups-storage), [The design system's missing parts](#the-design-systems-missing-parts).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C38](../portal/operations.md#changes) | The automations' pages | Portal | built |
| [R.C39](../portal/operations.md#changes) | The sixth alert: an automation stopped | Server, Portal | built |
| [R.C46](../portal/operations.md#changes) | The editor | Portal | built |
| [R.C52](../portal/operations.md#changes) | A run drawn on the flow | Portal, Server | built |
| [R.C53](../portal/operations.md#changes) | Versions compared, exported and brought back | Portal, Server | built |

## Automations: the whole engine

Loops over a list, paths side by side, an automation inside another, facts, a person's yes, scripts, a run from a failed step, a test that changes nothing, and the documentation (ADR-0027, ADR-0031). After: [Automations drawn and as code, in the portal](#automations-drawn-and-as-code-in-the-portal), [The pipeline's facts and triggers](#the-pipelines-facts-and-triggers).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C35](../portal/operations.md#changes) | Script steps | Server | built |
| [R.C43](../portal/operations.md#changes) | The documentation of automations | Docs | approved |
| [R.C48](../portal/operations.md#changes) | Frames and flows in flows | Server, Portal | built |
| [R.C49](../portal/operations.md#changes) | Facts and people's answers in a flow | Server, Portal | built |
| [R.C50](../portal/operations.md#changes) | A run that failed | Server, Portal | built |
| [R.C51](../portal/operations.md#changes) | A flow is tested without changing anything | Server, Portal | approved |
| [R.C54](../portal/operations.md#changes) | A script's plan from before its own change | Server | approved |

## Decisions handed to an automation

A service's decision points in the portal, handed to an automation that answers in time, and the service's default without one (ADR-0027). After: [Automations: the whole engine](#automations-the-whole-engine), [The pipeline's decision points](#the-pipelines-decision-points).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C34](../portal/operations.md#changes) | A decision point is handed to an automation | Server | approved |

## A new title's storage chosen by an automation

Proposed: with several storages an automation says on which one a new title is kept; without its answer the storages' own setting holds (ADR-0027, ADR-0028). After: [New titles on another storage](#new-titles-on-another-storage), [Decisions handed to an automation](#decisions-handed-to-an-automation).

| No. | Change | Where | Status |
|---|---|---|---|
| [S.C17](../catalog/pipeline.md#changes) | An addon tells the catalog what a new file is before it has a place | Server, Docs | approved |
| [S.C18](../catalog/pipeline.md#changes) | The point before a title gets its storage | Server | approved |
| [S.C19](../catalog/pipeline.md#changes) | A title says what chose its storage | Server, Catalog console, CLI | approved |

## Automations: steps that ask a model, and the adapters

A question to a model within its limits, the answer checked and kept in the run log, and a model adapter connected as an addon; the platform names and ships none (ADR-0027). After: [Automations: the whole engine](#automations-the-whole-engine).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C36](../portal/operations.md#changes) | Steps that ask a model | Server | approved |
| [R.C37](../portal/operations.md#changes) | A model adapter is an addon | Server, Portal, Docs | approved |

## Automations, also from a terminal

portal-api declares what the automations' pages do as commands of zae, export and import of the code among them (ADR-0025, ADR-0027, ADR-0031). After: [Automations drawn and as code, in the portal](#automations-drawn-and-as-code-in-the-portal).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C40](../portal/operations.md#changes) | Automations from the CLI | CLI, Server | approved |

## The free-space floor

The first automation the platform ships: it pauses what fills the library below a mark an admin sets, the first encode of a new title too, and resumes it above a second one (ADR-0027). After: [Automations, also from a terminal](#automations-also-from-a-terminal), [Backups, storage and alerts, also from a terminal](#backups-storage-and-alerts-also-from-a-terminal), [Decisions handed to an automation](#decisions-handed-to-an-automation).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C42](../portal/operations.md#changes) | The free-space floor | Server, Portal | approved |
| [S.C13](../catalog/pipeline.md#changes) | The free-space floor on the first encode of a new title | Server | approved |

## A viewer's bug report is a fact

chino-api keeps a viewer's report and publishes it; where it is filed is an automation's or an addon's choice (ADR-0027). It waits for zaentrum/chino-api#34. After: [Automations: the whole engine](#automations-the-whole-engine).

| No. | Change | Where | Status |
|---|---|---|---|
| [R.C44](../portal/operations.md#changes) | A viewer's bug report is a fact | Server | proposed |
<!-- end: by-package -->
