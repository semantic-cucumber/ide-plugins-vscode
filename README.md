# Semantic Cucumber for VS Code

[Website](https://semantic-cucumber.dev) · [Documentation](https://semantic-cucumber.dev/docs) ·
[The library on npm](https://www.npmjs.com/package/@semantic-cucumber/cucumber) ·
[GitHub](https://github.com/semantic-cucumber/ide-plugins-vscode)

See what each Cucumber step really does. In the `.feature` files of a
semantic-cucumber suite, the extension shows the actors and use case involved
in each scenario, the systems set up or checked by each step, and the case
measured in the last run. It can also help you create step definitions and use
cases, and find scenarios by defect, complexity or run result.

![A feature file: the use case and Box lenses above each scenario, the case badges and an actor coloured. The hover of a When names the use case and who plays it, the hover of a Then the system and the part it checks, and the Box lens opens the scenario as the last run measured it](images/01-feature-file.gif)

The extension uses the language server provided by the version of
semantic-cucumber installed in your project (`semantic-cucumber lsp`). The
server reads your code and the model produced by the last run. It does not run
the tests to display this information. The interface is available in English
and French, according to the VS Code language.

## Install

1. Install the extension from the
   [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=semantic-cucumber.semantic-cucumber-vscode):
   *Extensions* view, search for *Semantic Cucumber*, or
   `code --install-extension semantic-cucumber.semantic-cucumber-vscode`.
2. Open a project that uses semantic-cucumber:
   - [`@semantic-cucumber/cucumber`](https://www.npmjs.com/package/@semantic-cucumber/cucumber) 0.1.0 or later,
     installed in the project (`npm install --save-dev @semantic-cucumber/cucumber`);
   - a `semantic-cucumber.json` at the root of the project, which
     `semantic-cucumber init` writes;
   - Node.js 22 or later. The setting `semanticCucumber.node` names another
     executable when the project needs one.
3. Trust the workspace when VS Code asks: the extension starts the project's own
   language server, which an untrusted workspace does not allow.

VS Code 1.90 or later is required. The extension is not checked on Windows yet.

If the project's language server cannot start, the search panel names the
cause: a missing `semantic-cucumber.json`, a missing or outdated library, or
Node.js not found. After fixing the problem, use *Restart the project's server*
in the panel.

## In feature files

- **Hover a step** to see what it does: *State set up*, *Stubbed dependency*,
  *Actor introduced*, *Fact check*, *Response check*… A `When` names the use case
  it plays and who plays it, *Use case Place an order, played by Alice*, or the
  event that triggers it, or says it plays none. It names the systems the step touches, with an icon for their kind
  (SQL or document database, cache, message bus, mailbox, push channel,
  external API, browser), their name (`db:orders`) and the part involved
  (`table orders · created`). A `When` shows the routes of its use case. Each
  item leads to its declaration. A step that matches no definition, or several,
  says so.
- **Navigate** with Cmd/Ctrl-click. An actor type leads to its class, the rest
  of a step to its definition, semantic operations included
  (`When.ActorPerforms`, `Then.HttpStatus`…), which the Cucumber extension does
  not resolve.
- **Above each scenario**, a lens names the use case it tests
  (`▶ Place an order`), whether an actor performs it or an event triggers it,
  and leads to its declaration. Once a run has played the scenario, another
  lens opens its **Box**, one per example row in a Scenario Outline.
- **A badge** at the end of the scenario line shows the case the library
  judged in the last run: `✓ nominal · in scope`, `⊘ forbidden · 404 · out of
  scope` for an error case, `⚠ possible leak · out of scope` for a success
  outside the actor's scope. When the scenario failed, the badge keeps its case without the
  tick and says so: `nominal · in scope · scenario failed`.
- **Actor types and introduced names** are coloured.
- **Plain Cucumber steps**, not migrated to a semantic operation yet, are
  dimmed. They work, they are not broken. The status bar counts the semantic
  steps of the file (`34/41 semantic`).
- **The Problems panel** lists the steps no definition matches or several do,
  as the scenarios play them (an Outline by its example rows), and a second
  `When` in a scenario. It also lists what the last run found, each on the line
  that fixes it: a stub never called, a failure put down and never met, an
  effect nothing checks, a possible leak, a success the scope could not judge.
- **Hover a scope step.** On `Given.ResourceInScope`, the hover lists the
  scenario's scopes and their resources. On `Given.ActorHasAccessToScope`, it
  says whether the step puts the actor in or out of the scope of the act.
- **Completion** proposes the project's step phrases for the step's keyword,
  each labelled with the system it touches (or the use case of a `When`) and
  grouped by it.

## Create a step definition

For a step without a definition, select *Create a definition for this step…*
from its hover or quick fixes. A panel opens beside the editor and guides you
through the definition. It previews the code as you answer and lists the files
it will write before making changes. Each file opens in a diff beside the panel.

The questions follow the step's keyword:

- **A Given** asks what you want to do: describe a business entity, stub an
  API, make it answer an error, not know a resource or be down, add data to a
  database, set up another system, say whose a resource is, or, for an actor,
  present it, give it roles or access to a scope, say a fact of it, sign it in
  or out, spoil its credentials. What the step says comes first: "is
  unavailable" suggests an API down, "has no owner" an entity.
- **A When** asks whether an actor does something (`When.ActorPerforms`) or the
  application receives an event (`When.EventReceived`). For an actor, it asks
  the use case, then, when several endpoints serve it, through which one. The
  call passes what the use case needs, under the names it declares.
- **A Then** asks what you want to check. In a back, in three groups: what the
  actor got back, what happened or did not (a row created, an API called, a
  message sent), what is true afterwards. In a front, what the user notices
  after the When. On the screen, something appears or disappears, the page
  shows a value, the user is refused, the browser is on a page. Outside it, the
  use case gave back an answer, a service is called, a message is sent, data
  changed or is in a state. *I know the check I want* lists the library's
  checks by name. A step that says it did not happen ("never", "no",
  "nothing"…) puts the absence first.

If the project does not yet declare a required system, page, element, event,
actor type or use case, you can declare it from the same panel using options
such as *New system…*, *New page…* or *New use case…*. If the project has no
steps file yet, the panel creates its first one in `steps/`.

The panel derives the phrase from the step. It turns quoted text into a
`{value:string}` placeholder, whole numbers into `{value:int}` and decimals
into `{value:float}`. Additional values receive names such as `value2`, which
you can change with *Name a value of the step*. For an actor, the panel uses
`{actor}` in a `When` or a response check, and the actor type (such as
`{customer}`) elsewhere.

For a Scenario Outline, the phrase is derived from an example row. The panel
warns if it would not match other rows. It does not guess actor names: if a
`When` names no known actor, the panel asks you to rewrite the step.

![The panel at the file step: the steps file already used for the system first, and the preview of the code](images/03-definition-wizard.png)

The generated definition follows the operation's signature and the file's
style and imports. It is inserted after the last definition with the same
keyword. The editor then opens at the part you need to complete.

![The definition written among the Given steps, before the first When](images/04-definition-written.png)

To migrate a plain Cucumber step, select *Migrate this step…*. If its existing
definition matches only that step, the semantic definition replaces it.

When the definition is shared and the semantic phrase also matches the other
steps, the existing implementation remains in `.forLegacyScenarios(…)` for
scenarios that have not yet been fully migrated. If the semantic phrase does
not match the other steps, the panel asks for a phrase specific to the migrated
step and rewrites that step. The existing definition remains available for the
others.

![Migrating a plain step: its quick fix, the questions of the panel with the code it will write, then the semantic definition written in the steps file](images/02-migrate-a-step.gif)

**Use cases** are created from `actor.performs(`: *New use case…* leads the
completion, and *Create the use case …* is a quick fix on an unknown name. From
the completion, the panel asks what the use case does and names its constant
after it, then its domain file, its route and who may call it. From the quick
fix, the constant keeps the name written: the panel asks its domain file, its
route, who may call it, then what it does. In a front, it asks the page the
use case opens first instead of a route, and any actor may perform it.

## Search scenarios

Select the *Semantic Cucumber* icon in the activity bar to open the search
panel. Selecting a scenario opens it at the corresponding line while keeping
the panel visible.

![The scenario search: the scenarios whose When publishes an event, then those that touch a SQL database, a word typed, and the scenario found opened, its matching steps highlighted](images/05-scenario-search.gif)

- **A text search** covers names and steps.
- **Ready-made views**: *Most defects* (failures, stubs never called, effects
  nothing checks, possible leaks, undefined steps), *Most complex*
  (steps, systems, actors, table rows), *Not migrated*, *Failed* and *Slowest*.
- **Filters** combine: system kind, system, actor, use case, migration, case,
  and the status of the last run, *never played* included. Each value counts
  what the other filters leave.
- **The effects of the When**, as icons beside the search box: the scenarios
  whose When sent a mail, published an event, wrote in a database or called an
  external API in the last run, whether a step checks it or not.
- **Each result** says why it ranks where it does (`8 steps · 3 systems ·
  2 actors`). In *Most defects*, a result shows their total and lists each kind
  with its count, a failure in the colour of errors, the others in that of
  warnings.
- **A scenario found on a system or a system kind** opens with the steps that
  touch it highlighted, those of its background included, and the other steps
  dimmed. Found on an effect of the When, it opens with that When highlighted,
  and the Thens that check a system of that kind.
- **Run these** runs the results from the Testing view.

## In step definitions and semantics

- **Case checklist** above each use case: each case its score counts, ticked
  when covered and crossed when missing, and in parentheses a case a scenario
  proved or wrote that the score does not count, with what the run saw of it:
  `(conflict observed)`, `(forbidden not played)`. A case covered or written
  opens its scenarios.

  ![Above each use case, its case checklist and the number of scenarios that play it](images/06-use-case-cases.png)

- **Usage lenses**, which open their steps or scenarios in a peek view:
  - above each step definition: `12 steps · 5 scenarios`, or `⚠ unused`;
  - above each use case: `played in 5 scenarios`, or `⚠ never played`;
  - above each actor class: `appears in 155 scenarios`;
  - above each system: `set up in 33 scenarios` and `checked in 32 scenarios`,
    or `⚠ no semantic step uses it`.

  Find All References (Shift+F12) lists the same.
- **Sibling steps**, those that touch the same part of the same system, are
  listed in a lens above a definition (`3 definitions on the same part`) and in the
  hover of a step.
- **Actor view**: for each actor, its kind, the use cases it plays and the
  scenarios that play them. It opens from a lens above the `actors` of
  `initSemantics` and above each actor class.

## The Box of a scenario

Select *Box* above a scenario to see the results recorded by the last run,
using the editor's theme. As in the report, the view shows:
- the actor, or the event received, at the top, with the status it got;
- the inputs on the left, with what the run read or stubbed;
- the scenario in the centre, which unfolds its Gherkin and the outcome of
  each step;
- the outputs on the right, orange when nothing checked them, greyed when not
  produced, or marked failed when the scenario expected them and failed.

Every card leads to the code. *Sequence* switches to the sequence diagram when
the application ran under OpenTelemetry (`sequenceTrace`).

![A scenario run from ▶ fails, 502 instead of 200. Its Box shows the payment provider down and the order not written, then its sequence shows the calls](images/07-red-to-the-cause.gif)

The editor matches run results to scenarios by name. A scenario keeps its
results if it is moved. A renamed or newly added scenario has no results until
it is run.

## Run from the IDE

Every feature, scenario, Outline and example row runs from the Testing view, or
from ▶ in the gutter. The extension calls the project's `semantic-cucumber run`
on the requested lines and writes to `reports/ide`, so the model of the full run
is kept. The badges and the Box read the newest model that played each
scenario.

A run from the IDE keeps the project's environment up, so that the next one
starts at once. *Semantic Cucumber: Stop the kept environment* stops it.

## Settings

Each display feature has its own setting. These settings are enabled by default
and take effect without reloading. Open *Semantic Cucumber: Settings* or select
the gear in the search panel to configure them:
- three presets: *Minimal* (navigation and problems only), *Standard* and
  *Everything*;
- one switch per feature, with what it shows;
- the project settings, with what they find.

You can save the settings to the workspace (`.vscode/settings.json`) or to your
user settings.

![The settings panel: where to save, the presets, a switch per feature with what it shows](images/08-settings.png)

Settings of the extension itself:
- `semanticCucumber.node`: the Node.js executable that runs the language server
  and the suite.
- `semanticCucumber.report`: the report the Box links to, as a pattern
  (`**/semantic-report.html` by default), the newest file it matches.

Actors are coloured by the theme, through semantic tokens (`actorType`,
`namedActor`), which `editor.semanticTokenColorCustomizations` changes.

### With the Cucumber extension

The official Cucumber extension does not know semantic operations
(`Given.Fact(…)`, `When.ActorPerforms(…)`), so it reports every semantic step
as undefined. This extension reports the steps that really are.

## Known limits

- A use case is linked to `performs(x)` by the name of its constant, as in the
  library's analysis: two use cases of the same name in two files are confused.
- Two use cases of the same description, in two domains, count each other's
  scenarios.
- An actor class is found by its name: of two classes with the same name, the
  first found wins.
- A system counts only when a semantic step names it: a plain Cucumber step that
  touches it is not counted.
- The extension is not checked on Windows yet.

## License

MIT, as the semantic-cucumber library. See [LICENSE](LICENSE).
