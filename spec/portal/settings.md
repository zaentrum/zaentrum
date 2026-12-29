# Settings and setup

Where each kind of setting lives in zaentrum. It follows the design system's
[settings and setup](https://nalet.github.io/design-system/patterns/settings-and-setup/)
pattern: every setting has exactly one place where it is changed.

| Kind | Where | Who changes it |
|---|---|---|
| A person's preferences, such as language | Each app's own settings today; one place in the account menu is planned | Each person |
| The platform: apps, spaces, tiles, people | Settings: **registry** and **people** | Admins |
| How an addon is installed | Settings → registry → **addons**: the values of its chart. The operator applies them and may restart the addon ([ADR-0011](../../docs/adr/0011-addon-charts-installed-by-the-operator.md)) | Admins |
| An addon's own setup | Inside the addon, reached from its setup checklist ([ADR-0010](../../docs/adr/0010-addon-component-groups-and-setup.md)) | Admins |
| Whether automations run, and how long a run is kept (approved, R.C41) | Settings → **automations**: the switch in the header. The resource holds both ([the switch](./operations.md#the-switch-in-the-resource)) | Admins |
| What an automation does, its flow (approved, R.C46) | Settings → **automations** → the automation, **edit** ([the editor](./operations.md#the-editor)) | Admins |
| An automation's parameters (approved, R.C38) | Settings → **automations** → the automation, **parameters** | Admins |
| Which automation a decision point is handed to (approved, R.C34) | Settings → **automations** → **decision points**. The service that has the point holds the setting ([handing a decision point over](./operations.md#handing-a-decision-point-over)) | Admins |
| How many questions an hour a model adapter takes, and which is the default (approved, R.C37) | Settings → **automations** → **model adapters** | Admins |
| The free-space floor (approved, R.C42) | Settings → **storage** → **free-space floor** ([the floor](./operations.md#the-free-space-floor)) | Admins |

The rows with a number are the changes of
[Running the platform](./operations.md#changes) with those numbers; each
change's row there says what of it is built.

## An automation's parameters

An automation's definition names its parameters, each with a type, a default and
the values it takes ([what an automation is](./operations.md#what-an-automation-is)).
The portal draws them; an automation has no screen of its own. **change** on
the automation's page opens them, figure 1.

![Figure 1: an automation's parameters, on a computer at 1280 × 800](./img/automation-settings-computer.png)

Figure 1: the parameters of the re-encode automation.

1. The label, as the definition has it, over the design system's control for its
   type.
2. The unit stands in the field; the range under it where a value is outside.
3. A parameter that differs from its default has **default** beside it, with
   the value it would go back to.
4. **save** writes them all, and is off while one is outside its range.

| Type | Control |
|---|---|
| `int`, `percent`, `duration` | number field, with its unit |
| `time` | time field, in the platform's time zone |
| `bool` | switch |
| `choice` | select |
| `text` | text field, 200 characters at most |

- **They are the installation's.** portal-api keeps them; an update of the
  automation keeps each value whose parameter is still there with the same
  type and range, and takes the default for the rest. The page lists the ones
  that went back under **back to default**, until the next **save**.
- **A run uses the values it began with.** A change counts from the next run.
- **No parameter is a secret.** An automation holds no password and no key;
  what needs one is an addon.
- **What another page sets stands here as a value alone**, with **open** to that
  page: the two marks of the free-space floor are set on the storage page.

| State | What is shown |
|---|---|
| Loading | grey blocks in the shape of the fields |
| An automation without parameters | **parameters** is left out of its page |
| A value outside its range | the field's error, “allowed: {least} to {most}”; **save** off |
| Saved | the toast, “saved” |
| Couldn't save | an error banner in the dialog, couldn't save the parameters, with the server's words under **details**; the values typed stay |
| Couldn't load | the empty state of its error kind, couldn't load the parameters, with **try again** |

| Key | Text |
|---|---|
| `automations.settings.title` | parameters of {title} |
| `automations.settings.default`, `.back` | default {value} · back to default |
| `automations.settings.save-failed`, `.load-failed` | couldn't save the parameters · couldn't load the parameters |

## Adapters are addons

An adapter that reads an existing media server for a move, and one that reaches
a language model, are installed, set up and removed as every addon is: the
registry holds the addon, its setup checklist its setup. Nothing about them has
a second place in the portal.

| What | Where |
|---|---|
| The address, the account or the key, the model | the addon's own setup |
| Whether its parts run | Settings → registry → **addons** |
| Whether automations may ask a model adapter, and how often | Settings → **automations** → **model adapters** |
| Whether a model adapter sends questions outside the installation | the same row, **questions go**; the addon declares it and an admin can't change it. One whose address can be set counts as `outside`, unless it refuses every address off the installation ([connecting a model adapter](./operations.md#connecting-a-model-adapter)). Where the addon changes what it declares, the adapter is disconnected until an admin connects it again |
| When an import adapter is asked, and for what | the move that uses it. It is connected for a move alone and removed after it |

## What an automation may send to a model

It is no setting. The automation's flow says the kinds of data each step
sends, and an admin approves them, and whether they leave the installation, with
the automation ([approving one](./operations.md#approving-one)). To send less,
an admin copies the automation and takes the step out; to send nothing, no
adapter is connected.

| Kind of data | Approved with |
|---|---|
| title facts, file facts, step log | the automation |
| data about a person | a tick of its own in the same question |

## An addon's setup checklist

![Settings, registry, addons: acquire's containers and its setup checklist](./img/addons.png)

- One row for each setup section the addon declares, with its state in the
  addon's own words: ready, needs setup or degraded.
- The summary counts and names; it never shows a value or a password: “2
  download clients, 1 unreachable”.
- “configure” opens that section inside the addon's own console, the only
  place it is changed.
- The portal stores none of it: the checklist asks the addon each time it is
  shown, with the admin's own sign-in ([ADR-0010](../../docs/adr/0010-addon-component-groups-and-setup.md)).
- Whether the addon runs is the platform's view, its containers; whether it is
  set up is the addon's. A section isn't “ready” while the part it needs is
  down.

## First run

Until an admin marks the platform as set up, the home page shows a first-run
checklist above the tiles, to admins only.
