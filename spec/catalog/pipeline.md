# Preparing titles to play

This page is the chapter of the pipeline: the steps that make a title of the
library ready to play, and what is decided between them.

> **Not written yet.** The page says what it is for and where to read until it
> is written. It holds no numbered change, so nothing is built from it.

## Purpose

A file that arrives is not yet a title that plays on every screen. It is
matched, analysed, encoded and packaged, and each of these is a step of the
pipeline. This page is for the admin who wants to know what a step does and
what about it can be changed, and for whoever builds a step or an automation
that acts between two of them.

It serves the goal [Keep the library](../goals/README.md#keep-the-library). Its
capabilities are listed under
[Preparing titles to play](../capabilities/catalog.md#preparing-titles-to-play).

## What it will say

Each part is decided in
[ADR-0027](../../docs/adr/0027-automations-between-the-steps.md), at the point
named. Nothing of it is built.

| Part | What it says | Point |
|---|---|---|
| The steps | each step that runs, what it takes and what it gives | 1 |
| Options and profile | what an admin can set of a step | 1 |
| Facts | the event a step publishes when it is done, failed for good or skipped | 2 |
| Decision points | each point's name, outcomes, default and deadline | 5 |
| What stays fixed | what is never handed to an automation | 6 |

The automations themselves, their runs and their approval are for
[running the platform](../portal/operations.md); re-encoding, retiring and
moving in are for [the library](./library.md). Neither page describes them yet.

## Where to read until then

| About | Where |
|---|---|
| What the platform does for a title today, and where an admin sees it | [the capabilities](../capabilities/catalog.md#preparing-titles-to-play) |
| The settings of the steps | [configuration](../capabilities/configuration.md) |
| The rules a video is encoded by, and what a package keeps of its original | [ADR-0015](../../docs/adr/0015-the-package-is-the-master.md) |
| The files a package is made of | [the library format](../../docs/library/README.md) |
| The events on the bus | [events](../../docs/extending/events.md) |
