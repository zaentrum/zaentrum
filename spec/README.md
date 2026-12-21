# The specification

The specification says how zaentrum's screens look and behave: what each one
shows, what it says in every state, how it fits a computer, a phone and a TV,
and how today's apps differ from it. Under the screens it says what the platform
does and how it is built: its capabilities and its architecture. It is written
for the people who build the apps and the platform, and for the review of every
release.

> **What is deployed, and what is the target.** Each chino chapter shows first
> what the apps do today, in screenshots of the deployed web; then the target;
> then every difference between the two as a numbered change with its status.
> Only a change the owner approved is built, one at a time, and anything no
> change names stays as it is deployed. The portal's home page has the same
> form; its settings page shows the target only, and nothing in it is built
> until a change to it is approved. The pages of the portal's consoles, of the
> catalog and of the platform have the form too, with what is built read from
> the code and no figures yet, but for the portal's automations, which have
> theirs.

Above both layers stands [what zaentrum is for](./goals/README.md): what people
want of it, what that takes, how well each has to be met, and how every
capability and component follows from it.

The [capabilities](./capabilities/README.md) are its first layer: every
capability of the platform, checked against the code, with the chapter that
describes it, or none yet; and, against what people expect of a media server,
the capabilities nothing serves yet. The [architecture](./architecture/README.md) is its
second: every component that does them, what the operator's chart runs it as, how
it reaches the others, the decisions that govern it and the limits of what is
built, checked against the chart and the code the same way.

The [documentation](../docs/README.md) is the other half: it is for the people
who run zaentrum, extend it with addons, or build on its library format, and it
holds the decision records behind the platform.

| Part | What it specifies |
|---|---|
| [what it is for](./goals/README.md) | the goals: what people want, what that takes, what being open adds; the qualities each has to be met with |
| [capabilities](./capabilities/README.md) | what the platform does, for whom, where each app and console has it, what serves it, and its settings; what is expected of it and not there; [what becomes](./capabilities/scope.md) of everything that is not built; and the [order of the work](./capabilities/packages.md) |
| [architecture](./architecture/README.md) | the components that do it: their code, what runs them, their connections, the decisions behind them, their limits |
| [chino](./chino/README.md) | the apps for watching: on the web, on a phone or a tablet, on Android TV and on Samsung TVs |
| [portal](./portal/README.md) | the portal: its home page, its settings and setup, people and what they may do, and running the platform |
| [catalog](./catalog/README.md) | the library and the console an admin looks after it in |
| [platform](./platform/README.md) | reaching the platform at home, installing and updating it, and releases one can trust |

Both follow the [nalet design system](https://nalet.github.io/design-system/),
which holds the rules every product shares, and don't repeat them. A part
specifies one product: its screens, their states, their words, and its own
decisions.
