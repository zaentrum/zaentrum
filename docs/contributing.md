# Building zaentrum with us

zaentrum is built in the open, most of it by coding agents working from a
written [specification](../spec/README.md), and a maintainer reviews every
change before it is merged. You can join with an agent of your own: you choose
the work, your agent does it, you read what it did, and a maintainer reviews
and merges it.

## What you need

- A GitHub account. Commit under the private `noreply` address GitHub gives
  you, never your own e-mail address.
- A coding agent that works in a git checkout, runs commands and reads the
  `AGENTS.md` file at a repository's root.
- Nothing else: no access to a running installation, no keys, no accounts.
  Every repository builds and runs its tests on your machine, against fakes
  or a throwaway PostgreSQL, as its `AGENTS.md` says.

## Four steps

1. **Read the rules.** Two pages, both short: the
   [guide to contributing](https://github.com/zaentrum/.github/blob/main/CONTRIBUTING.md)
   (one change per pull request, a test that fails without it, what never
   belongs in a public repository) and
   [building from the specification](https://github.com/zaentrum/zaentrum/blob/main/AGENTS.md)
   (what may be built, and when a change is done).
2. **Pick one issue** on the [board](https://github.com/orgs/zaentrum/projects/1).
   Say in the issue that you are taking it, and start once a maintainer has
   assigned it to you: two agents never build the same thing. Something
   people see that the specification does not have yet starts as a proposed
   change to the specification, not as code.
3. **Fork the repository** the issue belongs to, and start your agent in the
   fork with [the first prompt](#the-first-prompt) below.
4. **Read what your agent did, then open the pull request.** The checks run on
   it; a maintainer reviews it and asks for changes where needed, which you
   hand back to your agent; the maintainer merges it.

## The first prompt

Fill in the repository and the issue's number, and give it to your agent as
its first instruction:

```text
You are working on zaentrum, an open-source media platform, in my fork of the
repository zaentrum/<repository>. Your task is issue #<number>:
https://github.com/zaentrum/<repository>/issues/<number>

Before you change anything, read these and follow them:
- https://github.com/zaentrum/.github/blob/main/CONTRIBUTING.md
- https://github.com/zaentrum/zaentrum/blob/main/AGENTS.md
- AGENTS.md at the root of this repository: how it builds and how it is tested

Then:
1. Make a branch from main. Change only what the issue needs.
2. Write a test that fails without your change, then make it pass.
3. Run the build and the tests AGENTS.md names, and fix what fails.
4. Commit under my GitHub noreply address, in small commits that say why.
5. Never write a hostname, an address, a person's name, an e-mail address, a
   key or a token, or the title of a real film or show into code, tests,
   comments or commit messages.
6. If the issue asks for something people see that the specification does not
   approve yet, stop and tell me instead of building it.
7. When you are done, tell me what you changed, what you tested and what you
   could not test. Do not open the pull request: I read your work first.
```

## What a maintainer checks

- The repository's checks pass on the pull request: its build and tests, and
  the neutrality check.
- The pull request is one change, the issue's, with a test that fails without
  it.
- Nothing private is in it: no host, no person, no real title, no secret.
- A larger change gets a second, independent review before it is merged.

## After the merge

A merged change reaches the [reference demo](./reference-demo.md) first.
Installations get it with the next [release](./releases.md), once it has run on
a pre-release.
