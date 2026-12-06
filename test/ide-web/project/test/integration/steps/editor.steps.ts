import {
  Then,
  throughout,
  When,
  within,
} from "@semantic-cucumber/cucumber";

import {
  answerTheAssistant,
  changeAnAnswerOfTheAssistant,
  chooseADensity,
  closeTheBox,
  stopTheKeptEnvironment,
  readAFileAfterCreatingAUseCase,
  migrateAStep,
  readTheFormerStepsFile,
  openTheBoxAfterARun,
  runAScenario,
  openTheSettings,
  readTheWorkspaceSettings,
  turnOffAFeature,
  findTheReferencesOfADefinition,
  followALensOfADeclaration,
  goToASymbol,
  openTheScenariosOfACase,
  followACardOfTheBox,
  openTheBox,
  openTheSequence,
  unfoldTheStepsOfTheBox,
  createStepDefinition,
  goBackInTheAssistant,
  goToADeclaration,
  lookAtTheProblems,
  openAFoundScenario,
  searchTheScenarios,
  readWhatAStepDoes,
  keepGoingInTheAssistant,
  leaveTheAssistant,
  previewAFileOfTheAssistant,
  restartProjectServer,
  searchScenarios,
  startStepDefinition,
  completeAStep,
  readTheFeatureOfAMigratedStep,
  answerTheQuestionsOfAMigration,
  answerTheQuestionsOfAFrontUseCase,
  goToTheDefinition,
  type AssistantAnswer,
} from "../semantics/domains/editor/use-cases";
import {
  Workbench,
  workbenchAddressIn,
  workbenchAddressOf,
  workbenchAddressOfACopy,
} from "../semantics/pages/workbench.page";
import { installLibraryIn } from "../semantics/unserved-projects";

const RESTART_LABEL = "Restart the project's server";
const STEPS_FILE_READ = "ordering.steps.ts";

When.ActorPerforms(
  "an {actor} opens the feature {file:string}",
  ({ actor, file }) => actor.navigate(workbenchAddressOf(file)),
);

When.ActorPerforms(
  "an {actor} opens the feature {file:string} on a copy {copy:string} of the project",
  ({ actor, file, copy }) =>
    actor.navigate(workbenchAddressOfACopy(copy, file)),
);

When.ActorPerforms(
  "an {actor} opens the Box of the first scenario of {file:string}",
  ({ actor, file }) =>
    actor.performs(openTheBox.by("fromItsLens"), { feature: file }),
);

When.ActorPerforms(
  "an {actor} unfolds the steps of the Box of the first scenario of {file:string}",
  ({ actor, file }) =>
    actor.performs(unfoldTheStepsOfTheBox, { feature: file }),
);

When.ActorPerforms(
  "an {actor} follows the card {card:string} of the Box of the first scenario of {file:string}",
  ({ actor, card, file }) =>
    actor.performs(followACardOfTheBox, { feature: file, card }),
);

When.ActorPerforms(
  "an {actor} opens the sequence of the first scenario of {file:string}",
  ({ actor, file }) =>
    actor.performs(openTheSequence.by("fromTheBox"), { feature: file }),
);

When.ActorPerforms(
  "an {actor} presses Escape in the Box of the first scenario of {file:string}",
  ({ actor, file }) =>
    actor.performs(closeTheBox.by("byEscape"), { feature: file }),
);

When.ActorPerforms(
  "an {actor} starts creating the definition of {step:string} in {feature:string}",
  ({ actor, step, feature }) =>
    actor.performs(startStepDefinition.by("fromHover"), { feature, step }),
);

When.ActorPerforms(
  "an {actor} starts creating the definition of {step:string} in {feature:string} from its quick fix",
  ({ actor, step, feature }) =>
    actor.performs(startStepDefinition.by("fromQuickFix"), { feature, step }),
);

When.ActorPerforms(
  "an {actor} creates the definition of {step:string} in {feature:string}, an API down on {call:string}, in {stepsFile:string}, on a copy {copy:string} of the project",
  ({ actor, step, feature, call, stepsFile, copy }) =>
    actor.performs(createStepDefinition.by("fromHover"), {
      feature,
      step,
      copy,
      answers: ["Declare an API down", call, "That's all", stepsFile].map(
        (answer) => ({ answer }),
      ),
    }),
);

When.ActorPerforms(
  "an {actor} opens the scenario search in the project {project:string}",
  ({ actor, project }) =>
    actor.performs(searchScenarios.by("fromActivityBar"), { project }),
);

When.ActorPerforms(
  "an {actor} installs the library in the project {project:string}, then restarts its server from the search panel",
  ({ actor, project }) =>
    actor.performs(restartProjectServer.by("fromSearchPanel"), {
      project,
      fixTheProject: () => installLibraryIn(project),
    }),
);

Then.Fact("the search panel no longer says {words:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { words }) => rows.should.satisfy((rows) => {
    if (panelText(rows).includes(words))
      throw new Error(
        `The search panel still says "${words}": ${panelText(rows).slice(0, 300)}`,
      );
  }),
);

Then.Fact("the search panel lists the scenario {name:string}").shown(
  Workbench.panel,
  within("60s"),
  (rows, { name }) => rows.should.satisfy((rows) => {
    const [panel] = [...rows] as { text: string }[];
    if (!panel?.text.includes(name))
      throw new Error(
        `The search panel does not list "${name}": ${panel?.text.slice(0, 300)}`,
      );
  }),
);

Then.Fact(
  "the search panel says {cause:string}, and points to {remedy:string}",
).shown(Workbench.panel, within("60s"), (rows, { cause, remedy }) => rows.should.satisfy((rows) => {
  const [panel] = [...rows] as { text: string }[];
  const missing = [cause, remedy].filter(
    (words) => !panel?.text.includes(words),
  );
  if (missing.length > 0)
    throw new Error(
      `The search panel does not say ${missing.map((words) => `"${words}"`).join(" nor ")}: ${panel?.text.slice(0, 300)}`,
    );
}));

interface DataTable {
  hashes(): Record<string, string>[];
}

function answersOf(table: DataTable): AssistantAnswer[] {
  return table
    .hashes()
    .map(({ field, answer }) =>
      field === undefined || field === ""
        ? { answer: answer ?? "" }
        : { field, answer: answer ?? "" },
    );
}

When.ActorPerforms(
  "an {actor} answers the assistant on {step:string} of {feature:string}:",
  ({ actor, step, feature, table }) =>
    actor.performs(answerTheAssistant.by("byChoosing"), {
      feature,
      step,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} answers the assistant on {step:string} of {feature:string}, on a copy {copy:string} of the project:",
  ({ actor, step, feature, copy, table }) =>
    actor.performs(answerTheAssistant.by("byChoosing"), {
      feature,
      step,
      copy,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} types {text:string} as the {field:string} the assistant asks on {step:string} of {feature:string}, after answering:",
  ({ actor, text, field, step, feature, table }) =>
    actor.performs(answerTheAssistant.by("byTyping"), {
      feature,
      step,
      answers: answersOf(table),
      field,
      text,
    }),
);

When.ActorPerforms(
  "an {actor} goes back in the assistant on {step:string} of {feature:string}, after answering:",
  ({ actor, step, feature, table }) =>
    actor.performs(goBackInTheAssistant, {
      feature,
      step,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} presses Escape in the assistant on {step:string} of {feature:string}, after answering:",
  ({ actor, step, feature, table }) =>
    actor.performs(leaveTheAssistant.by("byEscape"), {
      feature,
      step,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} presses Escape in the assistant on {step:string} of {feature:string}, then keeps going, after answering:",
  ({ actor, step, feature, table }) =>
    actor.performs(keepGoingInTheAssistant.by("afterEscape"), {
      feature,
      step,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} changes the answer {answerToChange:string} from the recap of the assistant on {step:string} of {feature:string}, after answering:",
  ({ actor, answerToChange, step, feature, table }) =>
    actor.performs(changeAnAnswerOfTheAssistant.by("fromTheRecap"), {
      feature,
      step,
      answers: answersOf(table),
      answerToChange,
    }),
);

When.ActorPerforms(
  "an {actor} opens the file {file:string} the assistant will write for {step:string} of {feature:string}, after answering:",
  ({ actor, file, step, feature, table }) =>
    actor.performs(previewAFileOfTheAssistant, {
      feature,
      step,
      answers: answersOf(table),
      file,
    }),
);

interface AssistantButton {
  readonly name: string;
  readonly enabled: boolean;
}

function panelText(rows: unknown): string {
  return (rows as { text: string }[])[0]?.text ?? "";
}

Then.Fact(
  "the assistant asks {question:string}, its recap still holding {answer:string}",
)
  .shown(Workbench.assistantHeadings, within("30s"), (rows, { question }) =>
    rows.should.contain({ text: question, level: 2 }),
  )
  .shown(Workbench.assistantButtons, within("30s"), (rows, { answer }) => rows.should.satisfy((rows) => {
    if (
      !([...rows] as AssistantButton[]).some((button) =>
        button.name.includes(answer),
      )
    )
      throw new Error(`The recap no longer holds "${answer}"`);
  }));

Then.Fact("the assistant asks {question:string}").shown(
  Workbench.assistantHeadings,
  within("30s"),
  (rows, { question }) => rows.should.contain({ text: question, level: 2 }),
);

Then.Fact(
  "the assistant says {message:string}, and does not let the author continue",
)
  .shown(Workbench.panel, within("30s"), (rows, { message }) => rows.should.satisfy((rows) => {
    if (!panelText(rows).includes(message))
      throw new Error(
        `The assistant does not say "${message}": ${panelText(rows).slice(0, 300)}`,
      );
  }))
  .shown(Workbench.assistantButtons, within("30s"), (rows) =>
    rows.should.contain({
      name: "Continue",
      enabled: false,
    }),
  );

Then.Fact(
  "the assistant asks {question:string} again, with nothing left to confirm",
)
  .shown(Workbench.assistantHeadings, within("30s"), (rows, { question }) =>
    rows.should.contain({ text: question, level: 2 }),
  )
  .shown(Workbench.assistantConfirmations, within("30s"), (rows) => rows.should.satisfy((rows) => {
    if (rows.length > 0)
      throw new Error(
        `The assistant still asks to confirm: ${([...rows] as { text: string }[]).map((dialog) => dialog.text).join(" | ")}`,
      );
  }));

Then.Fact("the assistant asks to confirm: {question:string}").shown(
  Workbench.assistantConfirmations,
  within("30s"),
  (rows, { question }) => rows.should.satisfy((rows) => {
    if (
      !([...rows] as { text: string }[]).some((dialog) =>
        dialog.text.includes(question),
      )
    )
      throw new Error(
        `The assistant asks to confirm nothing like "${question}"`,
      );
  }),
);

Then.Fact(
  "a screen reader hears the file {file:string} the assistant will write as a button it can press",
).shown(Workbench.filesToWrite, within("30s"), (rows, { file }) =>
rows.should.satisfy((rows) => {
  const named = ([...rows] as { text: string; announcedAsAButton: boolean }[]).filter((entry) => entry.text.includes(file));
  if (!named.some((entry) => entry.announcedAsAButton))
    throw new Error(`No file "${file}" is heard as a button: ${named.map((entry) => entry.text).join(" | ") || "none listed"}`);
}),
);

Then.Fact(
  "the assistant says {message:string}, and offers no way forward but Back",
)
  .shown(Workbench.panel, within("30s"), (rows, { message }) => rows.should.satisfy((rows) => {
    if (!panelText(rows).includes(message))
      throw new Error(
        `The assistant does not say "${message}": ${panelText(rows).slice(0, 300)}`,
      );
  }))
  .shown(Workbench.assistantButtons, within("30s"), (rows) => {
    const buttons = [...rows] as AssistantButton[];
    const forward = buttons.filter(
      (button) =>
        button.enabled && ["Continue", "Create"].includes(button.name),
    );
    if (forward.length > 0)
      throw new Error(
        `The assistant still offers ${forward.map((button) => button.name).join(", ")}`,
      );
    rows.should.contain({ name: "Back", enabled: true });
  });

Then.Fact(
  "the assistant shows the code being written, with {code:string}",
).shown(Workbench.panel, within("30s"), (rows, { code }) => rows.should.satisfy((rows) => {
  if (!panelText(rows).includes(code))
    throw new Error(
      `The code shown does not hold "${code}": ${panelText(rows)}`,
    );
}));

Then.Fact("a diff of {file:string} opens beside the assistant").shown(
  Workbench.openFiles,
  within("30s"),
  (rows, { file }) => rows.should.satisfy((rows) => {
    const [{ diffs }] = [...rows] as OpenFiles[];
    if (!diffs.some((uri) => uri.endsWith(`/${file}`)))
      throw new Error(
        `No diff of ${file} is open: ${diffs.join(", ") || "none"}`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} hovers the step {step:string} of {feature:string}, on a copy {copy:string} of the project",
  ({ actor, step, feature, copy }) =>
    actor.performs(readWhatAStepDoes.by("byHovering"), { feature, step, copy }),
);

When.ActorPerforms(
  "an {actor} hovers the step {step:string} of {feature:string}",
  ({ actor, step, feature }) =>
    actor.performs(readWhatAStepDoes.by("byHovering"), { feature, step }),
);

When.ActorPerforms(
  "an {actor} follows the lens {lens:string} of {feature:string}",
  ({ actor, lens, feature }) =>
    actor.performs(goToADeclaration.by("fromALens"), { feature, lens }),
);

When.ActorPerforms(
  "an {actor} looks at the problems of {feature:string}",
  ({ actor, feature }) =>
    actor.performs(lookAtTheProblems.by("fromTheStatusBar"), { feature }),
);

interface DrawnWord {
  readonly text: string;
  readonly color: string;
  readonly opacity: number;
}

interface DrawnLine {
  readonly text: string;
  readonly top: string;
  readonly words: readonly DrawnWord[];
}

interface FeatureEditor {
  readonly lines: readonly DrawnLine[];
  readonly underlinedTops: readonly string[];
  readonly highlightedTops: readonly string[];
}

function featureEditorOf(rows: unknown): FeatureEditor {
  const [editor] = rows as FeatureEditor[];
  if (editor === undefined) throw new Error("No feature is open in the editor");
  return editor;
}

const STEP_OR_SCENARIO_KEYWORD =
  /^\s*(Given|When|Then|And|But|Scenario:|Scenario Outline:)\s*/;
const STEP_KEYWORD = /^(Given|When|Then|And|But)$/;

function lineReading(editor: FeatureEditor, text: string): DrawnLine {
  const line = editor.lines.find(
    (candidate) =>
      STEP_OR_SCENARIO_KEYWORD.test(candidate.text) &&
      candidate.text.replace(STEP_OR_SCENARIO_KEYWORD, "").startsWith(text),
  );
  if (line === undefined)
    throw new Error(
      `No step or scenario of the feature in view reads "${text}"`,
    );
  return line;
}

function wordsAfterTheKeyword(line: DrawnLine): DrawnWord[] {
  return line.words.filter((word) => !STEP_KEYWORD.test(word.text));
}

function isDimmed(word: DrawnWord): boolean {
  const alpha = /rgba\([^)]*,\s*([\d.]+)\)/.exec(word.color)?.[1];
  return word.opacity < 1 || (alpha !== undefined && Number(alpha) < 1);
}

Then.Fact("the hover reads:").shown(
  Workbench.hover,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const shown = ([...rows] as { text: string }[])[0]?.text ?? "";
    const missing = (table as DataTable)
      .hashes()
      .map((row) => row["text"] ?? "")
      .filter((text) => !shown.includes(text));
    if (missing.length > 0)
      throw new Error(
        `The hover does not read ${missing.map((text) => `"${text}"`).join(", ")}: ${shown}`,
      );
  }),
);

Then.Fact("the editor shows {file:string} at {text:string}").shown(
  Workbench.openFiles,
  within("30s"),
  (rows, { file, text }) => rows.should.satisfy((rows) => {
    const [{ editors }] = [...rows] as OpenFiles[];
    const editor = editors.find((each) => each.uri.endsWith(`/${file}`));
    if (!editor?.cursorLine?.includes(text))
      throw new Error(
        `The editor of ${file} is ${editor === undefined ? "not open" : `at « ${editor.cursorLine ?? "?"} »`}, not at "${text}"`,
      );
  }),
);

Then.Fact("the editor shows {file:string} with {text:string}").shown(
  Workbench.openFiles,
  within("30s"),
  (rows, { file, text }) => rows.should.satisfy((rows) => {
    const [{ editors }] = [...rows] as OpenFiles[];
    if (
      !editors.some(
        (editor) =>
          editor.uri.endsWith(`/${file}`) && editor.text.includes(text),
      )
    ) {
      throw new Error(
        `No editor of ${file} shows "${text}": ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
      );
    }
  }),
);

Then.Fact(
  "the line of the scenario {scenario:string} ends with the badge {badge:string}",
).shown(Workbench.featureEditor, within("60s"), (rows, { scenario, badge }) => rows.should.satisfy((rows) => {
  const line = lineReading(featureEditorOf(rows), scenario);
  if (!line.text.trimEnd().endsWith(badge))
    throw new Error(`The line of "${scenario}" reads: ${line.text}`);
}));

function badgeOfTheScenario(rows: unknown, scenario: string): string {
  const line = lineReading(featureEditorOf(rows), scenario);
  return line.text.slice(line.text.indexOf(scenario) + scenario.length).trim();
}

Then.Fact("the line of the scenario {scenario:string} ends with a badge").shown(
  Workbench.featureEditor,
  within("60s"),
  (rows, { scenario }) => rows.should.satisfy((rows) => {
    if (badgeOfTheScenario(rows, scenario) === "")
      throw new Error(`The line of "${scenario}" ends with no badge`);
  }),
);

Then.Fact(
  "the line of the scenario {scenario:string} ends with no badge",
).shown(Workbench.featureEditor, within("60s"), (rows, { scenario }) => rows.should.satisfy((rows) => {
  const badge = badgeOfTheScenario(rows, scenario);
  if (badge !== "")
    throw new Error(`The line of "${scenario}" ends with the badge "${badge}"`);
}));

Then.Fact(
  "the step {plain:string} is dimmed, and the step {semantic:string} is not",
).shown(Workbench.featureEditor, within("60s"), (rows, { plain, semantic }) => rows.should.satisfy((rows) => {
  const editor = featureEditorOf(rows);
  const plainWords = wordsAfterTheKeyword(lineReading(editor, plain));
  if (plainWords.length === 0 || !plainWords.every(isDimmed))
    throw new Error(`"${plain}" is not dimmed: ${JSON.stringify(plainWords)}`);
  const semanticWords = wordsAfterTheKeyword(lineReading(editor, semantic));
  if (semanticWords.some(isDimmed))
    throw new Error(
      `"${semantic}" is dimmed too: ${JSON.stringify(semanticWords)}`,
    );
}));

Then.Fact(
  "the line of the scenario {scenario:string} ends with a badge saying it failed, without a tick",
).shown(Workbench.featureEditor, within("60s"), (rows, { scenario }) => rows.should.satisfy((rows) => {
  const line = lineReading(featureEditorOf(rows), scenario);
  const badge = line.text
    .slice(line.text.indexOf(scenario) + scenario.length)
    .trim();
  if (!badge.endsWith("scenario failed") || badge.includes("✓"))
    throw new Error(`The badge of "${scenario}" reads: ${badge || "nothing"}`);
}));

Then.Fact("the status bar says {text:string}").shown(
  Workbench.statusBar,
  within("60s"),
  (rows, { text }) => rows.should.satisfy((rows) => {
    if (!([...rows] as { text: string }[]).some((item) => item.text.trim() === text))
      throw new Error(`The status bar does not say "${text}"`);
  }),
);

Then.Fact(
  "the name {name:string} in the step {step:string} is coloured apart from the rest of the step",
).shown(Workbench.featureEditor, within("60s"), (rows, { name, step }) => rows.should.satisfy((rows) => {
  const words = lineReading(featureEditorOf(rows), step).words;
  const named = words.find((word) => word.text === name);
  if (named === undefined)
    throw new Error(
      `"${name}" is not drawn as a word of its own: ${JSON.stringify(words)}`,
    );
  if (
    words
      .filter((word) => word !== named && !STEP_KEYWORD.test(word.text))
      .some((word) => word.color === named.color)
  ) {
    throw new Error(
      `"${name}" has the colour of the rest of the step: ${JSON.stringify(words)}`,
    );
  }
}));

Then.Fact("the editor highlights the steps:").shown(
  Workbench.featureEditor,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const editor = featureEditorOf(rows);
    const highlighted = editor.lines
      .filter((line) => editor.highlightedTops.includes(line.top))
      .map((line) => line.text.replace(STEP_OR_SCENARIO_KEYWORD, "").trim());
    const expected = (table as DataTable)
      .hashes()
      .map((row) => row["step"] ?? "");
    if (JSON.stringify(highlighted) !== JSON.stringify(expected))
      throw new Error(
        `The editor highlights: ${highlighted.join(" | ") || "nothing"}`,
      );
  }),
);

Then.Fact("the editor dims the other steps of the scenario:").shown(
  Workbench.featureEditor,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const editor = featureEditorOf(rows);
    const steps = editor.lines.filter((line) =>
      /^\s*(Given|When|Then|And|But)\s/.test(line.text),
    );
    const dimmed = steps
      .filter((line) =>
        wordsAfterTheKeyword(line).every((word) => word.opacity < 1),
      )
      .map((line) => line.text.replace(STEP_OR_SCENARIO_KEYWORD, "").trim());
    const expected = (table as DataTable)
      .hashes()
      .map((row) => row["step"] ?? "");
    if (JSON.stringify(dimmed) !== JSON.stringify(expected))
      throw new Error(`The editor dims: ${dimmed.join(" | ") || "nothing"}`);
  }),
);

Then.Fact("the step {step:string} is underlined as a problem").shown(
  Workbench.featureEditor,
  within("60s"),
  (rows, { step }) => rows.should.satisfy((rows) => {
    const editor = featureEditorOf(rows);
    if (!editor.underlinedTops.includes(lineReading(editor, step).top))
      throw new Error(`"${step}" is not underlined`);
  }),
);

// The panel shows an entry as its message, its source and code, then its place: a place closes each entry, so that a
// message and a line read apart are never taken from two problems.
function problemEntriesOf(text: string): string[] {
  const entries: string[] = [];
  let lines: string[] = [];
  for (const line of text.split("\n")) {
    const place = /^\[Ln \d+,/.exec(line.trim());
    lines.push(place === null ? line : place[0]);
    if (place !== null) {
      entries.push(lines.join(" "));
      lines = [];
    }
  }
  return entries;
}

Then.Fact(
  "the Problems panel lists {message:string} at line {line:int} of {file:string}",
).shown(Workbench.problems, within("30s"), (rows, { message, line, file }) => rows.should.satisfy((rows) => {
  const text = ([...rows] as { text: string }[])[0]?.text ?? "";
  const listed =
    text.includes(file) &&
    problemEntriesOf(text).some(
      (entry) => entry.includes(message) && entry.endsWith(`[Ln ${line},`),
    );
  if (!listed)
    throw new Error(
      `The Problems panel does not list "${message}" at line ${line} of ${file}: ${text}`,
    );
}));

When.ActorPerforms(
  "an {actor} searches the scenarios for {words:string}",
  ({ actor, words }) => actor.performs(searchTheScenarios, { words }),
);

When.ActorPerforms(
  "an {actor} looks at the scenarios of the view {view:string}",
  ({ actor, view }) => actor.performs(searchTheScenarios, { view }),
);

When.ActorPerforms(
  "an {actor} filters the scenarios on the {filter:string} {value:string}",
  ({ actor, filter, value }) =>
    actor.performs(searchTheScenarios, { filters: [{ filter, value }] }),
);

When.ActorPerforms(
  "an {actor} picks the effect {effect:string} beside the search box",
  ({ actor, effect }) =>
    actor.performs(searchTheScenarios, { effects: [effect] }),
);

When.ActorPerforms(
  "an {actor} opens {scenario:string} found on the {filter:string} {value:string}",
  ({ actor, scenario, filter, value }) =>
    actor.performs(openAFoundScenario, {
      scenario,
      filters: [{ filter, value }],
    }),
);

When.ActorPerforms(
  "an {actor} opens {scenario:string} found on the effect {effect:string}",
  ({ actor, scenario, effect }) =>
    actor.performs(openAFoundScenario, { scenario, effects: [effect] }),
);

When.ActorPerforms(
  "an {actor} opens {scenario:string} from the view {view:string}",
  ({ actor, scenario, view }) =>
    actor.performs(openAFoundScenario, { view, scenario }),
);

interface SearchResult {
  readonly scenario: string;
  readonly reason: string;
  readonly announcedAs: string;
  readonly defectCount: string;
  readonly defects: readonly { readonly text: string; readonly tone: string }[];
}

function resultOf(rows: unknown, scenario: string): SearchResult {
  const result = (rows as SearchResult[]).find(
    (candidate) => candidate.scenario === scenario,
  );
  if (result === undefined)
    throw new Error(
      `The search does not list "${scenario}": ${scenariosOf(rows).join(" | ") || "nothing"}`,
    );
  return result;
}

interface SearchFilterShown {
  readonly title: string;
  readonly values: readonly {
    readonly label: string;
    readonly count: number;
  }[];
}

function scenariosOf(rows: unknown): string[] {
  return (rows as SearchResult[]).map((result) => result.scenario);
}

Then.Fact("the search lists only {scenario:string}").shown(
  Workbench.searchResults,
  within("30s"),
  (rows, { scenario }) => rows.should.satisfy((rows) => {
    const listed = scenariosOf(rows);
    if (listed.length !== 1 || listed[0] !== scenario)
      throw new Error(`The search lists: ${listed.join(" | ") || "nothing"}`);
  }),
);

Then.Fact(
  "the search lists {scenario:string} first, because of {reason:string}",
).shown(
  Workbench.searchResults,
  within("30s"),
  (rows, { scenario, reason }) => rows.should.satisfy((rows) => {
    const [first] = [...rows] as SearchResult[];
    if (first?.scenario !== scenario || first.reason !== reason)
      throw new Error(
        `The search lists first: ${first ? `${first.scenario} (${first.reason})` : "nothing"}`,
      );
  }),
);

Then.Fact("the search lists {scenario:string} first").shown(
  Workbench.searchResults,
  within("30s"),
  (rows, { scenario }) => rows.should.satisfy((rows) => {
    const [first] = scenariosOf(rows);
    if (first !== scenario)
      throw new Error(
        `The search lists first: ${scenariosOf(rows).join(" | ") || "nothing"}`,
      );
  }),
);

Then.Fact("the search lists exactly:").shown(
  Workbench.searchResults,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const listed = [...scenariosOf(rows)].sort();
    const expected = (table as DataTable)
      .hashes()
      .map((row) => row["scenario"] ?? "")
      .sort();
    if (JSON.stringify(listed) !== JSON.stringify(expected))
      throw new Error(`The search lists: ${listed.join(" | ") || "nothing"}`);
  }),
);

Then.Fact(
  "the search shows {count:int} defects for {scenario:string}, listed as:",
).shown(
  Workbench.searchResults,
  within("30s"),
  (rows, { count, scenario, table }) => rows.should.satisfy((rows) => {
    const result = resultOf(rows, scenario);
    const expected = (table as DataTable)
      .hashes()
      .map((row) => ({ text: row["defect"] ?? "", tone: row["tone"] ?? "" }));
    if (
      result.defectCount !== String(count) ||
      JSON.stringify(result.defects) !== JSON.stringify(expected)
    ) {
      throw new Error(
        `"${scenario}" shows ${result.defectCount || "no"} defects: ${JSON.stringify(result.defects)}`,
      );
    }
  }),
);

Then.Fact(
  "the search lists {defect:string} among the defects of {scenario:string}, in the tone of an error",
).shown(
  Workbench.searchResults,
  within("30s"),
  (rows, { defect, scenario }) => rows.should.satisfy((rows) => {
    const result = resultOf(rows, scenario);
    if (
      !result.defects.some(
        (listed) => listed.text === defect && listed.tone === "error",
      )
    )
      throw new Error(
        `"${scenario}" lists its defects as: ${JSON.stringify(result.defects)}`,
      );
  }),
);

Then.Fact(
  "a screen reader hears the effect {effect:string} as pressed, with its {count:int} scenarios",
).shown(Workbench.searchEffects, within("30s"), (rows, { effect, count }) => rows.should.satisfy((rows) => {
  const heard = ([...rows] as { name: string; pressed: boolean }[]).find((button) =>
    button.name.startsWith(effect),
  );
  if (heard?.name !== `${effect}, ${count} scenarios` || !heard.pressed)
    throw new Error(
      `The effects beside the search box are heard as: ${JSON.stringify(rows)}`,
    );
}));

Then.Fact(
  "the search ranks {scenario:string} for a reason that says it failed",
).shown(Workbench.searchResults, within("30s"), (rows, { scenario }) => rows.should.satisfy((rows) => {
  const result = ([...rows] as SearchResult[]).find(
    (candidate) => candidate.scenario === scenario,
  );
  if (result === undefined)
    throw new Error(`The search does not list "${scenario}"`);
  if (!/fail/i.test(result.reason))
    throw new Error(
      `"${scenario}" is ranked for: ${result.reason || "no reason"}`,
    );
}));

Then.Fact(
  "the search lists {count:int} scenarios, and its filter {filter:string} counts {value:string} for {expected:int} of them",
)
  .shown(Workbench.searchResults, within("30s"), (rows, { count }) => rows.should.satisfy((rows) => {
    if (([...rows] as SearchResult[]).length !== count)
      throw new Error(
        `The search lists ${([...rows] as SearchResult[]).length} scenarios: ${scenariosOf(rows).join(" | ")}`,
      );
  }))
  .shown(
    Workbench.searchFilters,
    within("30s"),
    (rows, { filter, value, expected }) => rows.should.satisfy((rows) => {
      const group = ([...rows] as SearchFilterShown[]).find(
        (candidate) => candidate.title === filter,
      );
      const counted = group?.values.find(
        (candidate) => candidate.label === value,
      )?.count;
      if (counted !== expected)
        throw new Error(
          `The filter ${filter} counts ${value} for ${counted ?? "no"} scenario: ${JSON.stringify(group)}`,
        );
    }),
  );

Then.Fact(
  "the editor shows {file:string} at line {line:int}, the search still in view",
)
  .shown(Workbench.statusBar, within("30s"), (rows, { line }) => rows.should.satisfy((rows) => {
    if (
      !([...rows] as { text: string }[]).some((item) =>
        item.text.trim().startsWith(`Ln ${line},`),
      )
    )
      throw new Error(`The cursor is not at line ${line}`);
  }))
  .shown(Workbench.openFiles, within("30s"), (rows, { file }) => rows.should.satisfy((rows) => {
    const [{ editors }] = [...rows] as OpenFiles[];
    if (!editors.some((editor) => editor.uri.endsWith(`/${file}`)))
      throw new Error(`${file} is not open`);
  }))
  .shown(Workbench.searchResults, within("30s"), (rows) => rows.should.satisfy((rows) => {
    if (([...rows] as SearchResult[]).length === 0)
      throw new Error("The search is no longer in view");
  }));

Then.Fact(
  "a screen reader hears each result of the search by the name of its scenario",
).shown(Workbench.searchResults, within("30s"), (rows) => rows.should.satisfy((rows) => {
  if (rows.length === 0) throw new Error("The search lists no result yet");
  const misnamed = ([...rows] as SearchResult[]).filter(
    (result) => !result.announcedAs.includes(result.scenario),
  );
  if (misnamed.length > 0)
    throw new Error(
      `${misnamed.length} results are announced by something else than their scenario, as « ${misnamed[0]?.announcedAs} » for « ${misnamed[0]?.scenario} »`,
    );
}));

Then.Fact("the editor names the use case {name:string} above a scenario").shown(
  Workbench.lenses,
  within("60s"),
  (rows, { name }) => rows.should.contain({ text: `▶ ${name}` }),
);

interface BoxCard {
  readonly name: string;
  readonly label: string;
  readonly state: string;
}

interface DrawnBox {
  readonly actors: readonly string[];
  readonly inputs: readonly BoxCard[];
  readonly useCase: string;
  readonly outputs: readonly BoxCard[];
  readonly statuses: readonly string[];
  readonly gherkinShown: boolean;
  readonly steps: readonly {
    readonly text: string;
    readonly failed: boolean;
    readonly message: string;
    readonly said: string;
  }[];
}

function namesShownIn(box: DrawnBox, part: string): readonly string[] {
  const shown: Record<string, readonly string[]> = {
    actor: box.actors,
    // The event received stands where the actor does, at the top.
    event: box.actors,
    input: box.inputs.map((card) => card.name),
    "use case": [box.useCase],
    output: box.outputs.map((card) => card.name),
    status: box.statuses,
  };
  const names = shown[part];
  if (names === undefined)
    throw new Error(
      `A Box has no part "${part}": ${Object.keys(shown).join(", ")}`,
    );
  return names;
}

function describeBox(box: DrawnBox | undefined): string {
  return JSON.stringify(box ?? null);
}

Then.Fact("the Box shows:").shown(
  Workbench.box,
  within("60s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const [box] = [...rows] as DrawnBox[];
    if (box === undefined) throw new Error("No Box is in view");
    const missing = (table as DataTable)
      .hashes()
      .filter(
        ({ part, name }) => !namesShownIn(box, part ?? "").includes(name ?? ""),
      );
    if (missing.length > 0)
      throw new Error(
        `The Box does not show ${missing.map(({ part, name }) => `the ${part} "${name}"`).join(", ")}: ${describeBox(box)}`,
      );
  }),
);

Then.Fact(
  "the Box lists the {count:int} steps of its scenario, from {first:string} to {last:string}",
).shown(Workbench.box, within("30s"), (rows, { count, first, last }) => rows.should.satisfy((rows) => {
  const [box] = [...rows] as DrawnBox[];
  const steps = box?.steps.map((step) => step.text) ?? [];
  if (
    box?.gherkinShown !== true ||
    steps.length !== count ||
    steps[0] !== first ||
    steps.at(-1) !== last
  ) {
    throw new Error(
      `The Box does not list the ${count} steps from "${first}" to "${last}": ${describeBox(box)}`,
    );
  }
}));

Then.Fact(
  "the Box marks the step {step:string} failed, saying the actor received {status:string}",
).shown(Workbench.box, within("30s"), (rows, { step, status }) => rows.should.satisfy((rows) => {
  const [box] = [...rows] as DrawnBox[];
  const shown = box?.steps.find((each) => each.text === step);
  if (shown === undefined || !shown.failed || !shown.message.includes(status))
    throw new Error(
      `The Box does not mark "${step}" failed with ${status}: ${describeBox(box)}`,
    );
}));

Then.Fact("the Box shows the output {output:string} once, as produced").shown(
  Workbench.box,
  within("30s"),
  (rows, { output }) => rows.should.satisfy((rows) => {
    const [box] = [...rows] as DrawnBox[];
    const cards = box?.outputs.filter((card) => card.name === output) ?? [];
    if (cards.length !== 1 || cards[0]?.state !== "produced")
      throw new Error(`The Box shows "${output}" as ${JSON.stringify(cards)}`);
  }),
);

Then.Fact("the sequence shows {first:string}, then {second:string}").shown(
  Workbench.sequenceLabels,
  within("30s"),
  (rows, { first, second }) => rows.should.satisfy((rows) => {
    const labels = ([...rows] as { text: string }[]).map((label) => label.text);
    // A label of the diagram holds its text twice, once drawn and once as its tooltip.
    const firstAt = labels.findIndex((label) => label.startsWith(first));
    const secondAt = labels.findIndex((label) => label.startsWith(second));
    if (firstAt < 0 || secondAt <= firstAt)
      throw new Error(
        `The sequence does not show "${first}", then "${second}": ${labels.join(" · ")}`,
      );
  }),
);

Then.Fact("the Box no longer shows").shown(
  Workbench.openFiles,
  within("30s"),
  (rows) => rows.should.satisfy((rows) => {
    const [{ tabs }] = [...rows] as OpenFiles[];
    if (tabs.some((tab) => tab.startsWith("Box")))
      throw new Error(`A Box is still open: ${tabs.join(", ")}`);
  }),
);

Then.Fact(
  "a screen reader hears the answer {answer:string} by that name alone",
).shown(Workbench.assistantAnswers, within("30s"), (rows, { answer }) =>
  rows.should.contain({ name: answer }),
);

Then.Fact(
  "a screen reader hears the button {label:string} of the search panel by that name alone",
).shown(
  Workbench.restartButtonsNamedByTheirLabel,
  within("60s"),
  (rows, { label }) => rows.should.satisfy((rows) => {
    if (label !== RESTART_LABEL)
      throw new Error(
        `Only the button « ${RESTART_LABEL} » is read by its name; « ${label} » is not`,
      );
    if (rows.length === 0)
      throw new Error(`No button is named « ${label} » alone`);
  }),
);

interface OpenFiles {
  readonly editors: readonly {
    readonly uri: string;
    readonly text: string;
    readonly drawnLines: number;
    readonly cursorLine?: string;
  }[];
  readonly diffs: readonly string[];
  readonly unsavedTabs: readonly string[];
  readonly tabs: readonly string[];
}

Then.Fact(
  "the file {file:string} is saved with the definition of {step:string}",
).shown(Workbench.openFiles, within("30s"), (rows, { file, step }) => rows.should.satisfy((rows) => {
  const [{ editors, unsavedTabs }] = [...rows] as OpenFiles[];
  const shown = editors.find(
    (editor) => editor.uri.endsWith(`/${file}`) && editor.text.includes(step),
  );
  if (shown === undefined)
    throw new Error(
      `No editor of ${file} shows the definition of "${step}" yet`,
    );
  if (unsavedTabs.includes(file))
    throw new Error(
      `${file} shows the definition of "${step}", but its tab is marked unsaved`,
    );
}));

interface CodeLine {
  readonly text: string;
  readonly top: number;
}

// Its phrase and what it applies to, not its layout: nothing tells how the assistant breaks its lines.
Then.Fact(
  "the steps file {file:string} defines {phrase:string}, applied in {system:string}",
).shown(
  Workbench.codeLines,
  within("30s"),
  (lines, { file, phrase, system }) => lines.should.satisfy((lines) => {
    if (file !== STEPS_FILE_READ)
      throw new Error(
        `Only the lines of ${STEPS_FILE_READ} are read; ${file} is not`,
      );
    const inOrder = [...([...lines] as CodeLine[])]
      .sort((above, below) => above.top - below.top)
      .map((line) => line.text);
    const at = inOrder.findIndex((text) => text.includes(`'${phrase}'`));
    if (
      at < 0 ||
      !inOrder.slice(at, at + 6).some((text) => text.includes(system))
    )
      throw new Error(
        `${file} does not define '${phrase}' applied in ${system}:\n${inOrder.join("\n")}`,
      );
  }),
);

Then.Fact("the assistant offers {offered:string}, and not {left:string}").shown(
  Workbench.assistantAnswers,
  within("30s"),
  (rows, { offered, left }) => rows.should.satisfy((rows) => {
    const names = ([...rows] as { name: string }[]).map((row) => row.name);
    if (
      !names.some((name) => name.includes(offered)) ||
      names.some((name) => name.includes(left))
    )
      throw new Error(`The assistant offers: ${names.join(" | ")}`);
  }),
);

Then.Fact(
  "the editor shows {file:string}, which defines {phrase:string} with its plain body kept for the scenarios still legacy",
).shown(Workbench.openFiles, within("30s"), (rows, { file, phrase }) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const text = editors.find((editor) => editor.uri.endsWith(`/${file}`))?.text;
  if (text === undefined)
    throw new Error(
      `No editor shows ${file}: ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
    );
  const definition = text.slice(text.indexOf(`'${phrase}'`));
  if (
    !text.includes(`'${phrase}'`) ||
    !definition
      .split("\n")
      .slice(0, 10)
      .some((line) => line.includes(".forLegacyScenarios("))
  )
    throw new Error(`${file} reads:\n${text}`);
}));

Then.Fact(
  "the editor shows {file:string}, its plain definition of {step:string} replaced, and still with {code:string}",
).shown(Workbench.openFiles, within("30s"), (rows, { file, step, code }) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const text = editors.find((editor) => editor.uri.endsWith(`/${file}`))?.text;
  if (text === undefined)
    throw new Error(
      `No editor shows ${file}: ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
    );
  if (text.includes(`Given('${step}', function`) || !text.includes(code))
    throw new Error(`${file} reads:\n${text}`);
}));

Then.Fact("the Box says {words:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { words }) => rows.should.satisfy((rows) => {
    if (!panelText(rows).includes(words))
      throw new Error(
        `The Box does not say "${words}": ${panelText(rows).slice(0, 300)}`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} opens the file {file:string}",
  ({ actor, file }) => actor.navigate(workbenchAddressOf(file)),
);

When.ActorPerforms(
  "an {actor} goes to the declaration {symbol:string} of {file:string}",
  ({ actor, symbol, file }) =>
    actor.performs(goToASymbol.by("fromTheCommandPalette"), { file, symbol }),
);

When.ActorPerforms(
  "an {actor} goes to the declaration {symbol:string} of {file:string}, on a copy {copy:string} of the project",
  ({ actor, symbol, file, copy }) =>
    actor.performs(goToASymbol.by("fromTheCommandPalette"), {
      file,
      symbol,
      copy,
    }),
);

When.ActorPerforms(
  "an {actor} opens the file {file:string} on a copy {copy:string} of the project",
  ({ actor, file, copy }) =>
    actor.navigate(workbenchAddressOfACopy(copy, file)),
);

When.ActorPerforms(
  "an {actor} looks for the references of the definition {phrase:string} of {file:string}",
  ({ actor, phrase, file }) =>
    actor.performs(findTheReferencesOfADefinition.by("fromTheCommandPalette"), {
      file,
      phrase,
    }),
);

When.ActorPerforms(
  "an {actor} follows the lens {lens:string} above the declaration {symbol:string} of {file:string}",
  ({ actor, lens, symbol, file }) =>
    actor.performs(followALensOfADeclaration, { file, symbol, lens }),
);

When.ActorPerforms(
  "an {actor} picks the case {caseName:string} from the lens {lens:string} above the declaration {symbol:string} of {file:string}",
  ({ actor, caseName, lens, symbol, file }) =>
    actor.performs(openTheScenariosOfACase.by("fromTheCaseChecklist"), {
      file,
      symbol,
      lens,
      caseName,
    }),
);

interface DrawnCodeLine {
  readonly text: string;
  readonly lens: boolean;
  readonly top: number;
}

function lensAboveTheLine(rows: unknown, line: string): string | undefined {
  const drawn = [...(rows as DrawnCodeLine[])].sort(
    (first, second) => first.top - second.top,
  );
  const at = drawn.findIndex(
    (each) => !each.lens && each.text.startsWith(line),
  );
  if (at < 1 || !drawn[at - 1]?.lens) return undefined;
  return drawn[at - 1]?.text;
}

Then.Fact("the lens above {line:string} reads {words:string}").shown(
  Workbench.codeWithLenses,
  within("60s"),
  (rows, { line, words }) => rows.should.satisfy((rows) => {
    const lens = lensAboveTheLine(rows, line);
    if (!lens?.includes(words))
      throw new Error(
        `The lens above "${line}" reads ${lens === undefined ? "nothing" : `"${lens}"`}, not "${words}"`,
      );
  }),
);

Then.Fact("no lens above {line:string} reads {words:string}").shown(
  Workbench.codeWithLenses,
  within("60s"),
  (rows, { line, words }) => rows.should.satisfy((rows) => {
    if (
      !([...rows] as { text: string; lens: boolean }[]).some(
        (each) => !each.lens && each.text.startsWith(line),
      )
    )
      throw new Error(`No line in view starts with "${line}"`);
    const lens = lensAboveTheLine(rows, line);
    if (lens?.includes(words))
      throw new Error(`The lens above "${line}" reads "${lens}"`);
  }),
);

function marksOfTheCaseChecklist(lens: string): readonly string[] {
  const listed =
    /^.*?cases \d+\/\d+: (.*?)(?: · run of .*)?$/.exec(lens)?.[1] ?? "";
  return listed
    .split(/\s{2,}/)
    .map((mark) =>
      mark
        .replace(/^[✓✗]\s*/, "")
        .replace(/^\((.*) (?:observed|not played|failed|written)\)$/, "$1")
        .trim(),
    )
    .filter(Boolean);
}

Then.Fact(
  "the case checklist above {line:string} names each of its cases once",
).shown(Workbench.codeWithLenses, within("60s"), (rows, { line }) => rows.should.satisfy((rows) => {
  const lens = lensAboveTheLine(rows, line) ?? "";
  const marks = marksOfTheCaseChecklist(lens);
  const repeated = marks.filter((mark, index) => marks.indexOf(mark) !== index);
  if (marks.length === 0 || repeated.length > 0)
    throw new Error(
      `The case checklist names ${repeated.length === 0 ? "no case" : `"${[...new Set(repeated)].join('", "')}" more than once`}: "${lens}"`,
    );
}));

Then.Fact("a peek view lists:").shown(
  Workbench.peekEntries,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const listed = ([...rows] as { text: string }[]).map((row) => row.text);
    const missing = (table as DataTable)
      .hashes()
      .map((row) => row["entry"] ?? "")
      .filter((entry) => !listed.some((text) => text.includes(entry)));
    if (missing.length > 0)
      throw new Error(
        `The peek view does not list ${missing.map((entry) => `"${entry}"`).join(", ")}: ${listed.join(" · ")}`,
      );
  }),
);

Then.Fact("a peek view lists only the scenario {scenario:string}").shown(
  Workbench.peekEntries,
  within("30s"),
  (rows, { scenario }) => rows.should.satisfy((rows) => {
    const scenarios = ([...rows] as { text: string }[])
      .map((row) => row.text)
      .filter((text) => text.startsWith("Scenario"));
    if (scenarios.length !== 1 || !scenarios[0]?.includes(scenario))
      throw new Error(
        `The peek view lists the scenarios: ${scenarios.join(" · ")}`,
      );
  }),
);

Then.Fact(
  "the actor view presents {actor:string}, of the kind {kind:string}, playing:",
).shown(Workbench.panel, within("60s"), (rows, { actor, kind, table }) => rows.should.satisfy((rows) => {
  const text = panelText(rows);
  const expected = [
    actor,
    kind,
    ...(table as DataTable).hashes().map((row) => row["use case"] ?? ""),
  ];
  const missing = expected.filter(
    (words) => !text.toLowerCase().includes(words.toLowerCase()),
  );
  if (missing.length > 0)
    throw new Error(
      `The actor view does not show ${missing.map((words) => `"${words}"`).join(", ")}: ${text.slice(0, 400)}`,
    );
}));

Then.Fact("the actor view lists the actors:").shown(
  Workbench.panel,
  within("60s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const text = panelText(rows);
    const missing = (table as DataTable)
      .hashes()
      .map((row) => row["actor"] ?? "")
      .filter((actor) => !text.includes(actor));
    if (missing.length > 0)
      throw new Error(
        `The actor view does not list ${missing.map((actor) => `"${actor}"`).join(", ")}: ${text.slice(0, 400)}`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} opens the settings from the gear of the search panel",
  ({ actor }) => actor.performs(openTheSettings.by("fromTheGear")),
);

When.ActorPerforms(
  "an {actor} turns off the {setting:string} in the settings over {feature:string}, on a copy {copy:string} of the project",
  ({ actor, setting, feature, copy }) =>
    actor.performs(turnOffAFeature, { copy, feature, setting }),
);

When.ActorPerforms(
  "an {actor} chooses the density {density:string} in the settings over {feature:string}, on a copy {copy:string} of the project",
  ({ actor, density, feature, copy }) =>
    actor.performs(chooseADensity, { copy, feature, density }),
);

When.ActorPerforms(
  "an {actor} turns off the {setting:string} in the settings over {feature:string}, then opens the settings of the workspace, on a copy {copy:string} of the project",
  ({ actor, setting, feature, copy }) =>
    actor.performs(readTheWorkspaceSettings.by("afterTurningOffAFeature"), {
      copy,
      feature,
      setting,
    }),
);

Then.Fact("the settings offer:").shown(
  Workbench.panelOpenedLast,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const text = panelText(rows);
    const missing = (table as DataTable)
      .hashes()
      .map((row) => row["choice"] ?? "")
      .filter((choice) => !text.includes(choice));
    if (missing.length > 0)
      throw new Error(
        `The settings do not offer ${missing.map((choice) => `"${choice}"`).join(", ")}: ${text.slice(0, 400)}`,
      );
  }),
);

// Throughout: a lens turned off could be drawn a moment after the others.
Then.Fact(
  "the scenarios of the feature have the lens {kept:string}, and no lens {gone:string}",
).shown(Workbench.lenses, throughout("10s"), (rows, { kept, gone }) => rows.should.satisfy((rows) => {
  const lenses = ([...rows] as { text: string }[]).map((lens) => lens.text);
  if (!lenses.includes(kept) || lenses.includes(gone))
    throw new Error(`The lenses of the feature: ${lenses.join(" · ")}`);
}));

// Throughout: the lenses are drawn again a moment after the feature comes back in view, and an absence read before proves nothing.
Then.Fact("the feature shows no lens").shown(
  Workbench.lenses,
  throughout("10s"),
  (rows) => rows.should.satisfy((rows) => {
    const lenses = ([...rows] as { text: string }[]).map((lens) => lens.text);
    if (lenses.length > 0)
      throw new Error(`The feature shows the lenses: ${lenses.join(" · ")}`);
  }),
);

Then.Fact(
  "a screen reader hears the density {density:string} as the one chosen",
).shown(Workbench.densities, within("30s"), (rows, { density }) => rows.should.satisfy((rows) => {
  const densities = [...rows] as { name: string; pressed: string | null }[];
  const chosen = densities
    .filter((each) => each.pressed === "true")
    .map((each) => each.name);
  if (chosen.length !== 1 || chosen[0] !== density)
    throw new Error(
      `A screen reader hears as chosen: ${chosen.length === 0 ? "no density" : chosen.join(", ")} (${densities.map((each) => `${each.name}: aria-pressed=${each.pressed}`).join(", ")})`,
    );
}));

Then.Fact(
  "a screen reader hears the switch {label:string} by that name alone",
).shown(
  Workbench.boxLensSwitchesNamedByTheirLabel,
  within("30s"),
  (rows, { label }) => rows.should.satisfy((rows) => {
    if (label !== "Box lens")
      throw new Error(
        `Only the switch « Box lens » is read; « ${label} » is not`,
      );
    if (rows.length === 0)
      throw new Error(`No switch is named « ${label} » alone`);
  }),
);

When.ActorPerforms(
  "an {actor} runs the scenario {scenario:string} of {feature:string} from the gutter, on a copy {copy:string} of the project",
  ({ actor, scenario, feature, copy }) =>
    actor.performs(runAScenario.by("fromTheGutter"), {
      copy,
      feature,
      scenario,
    }),
);

When.ActorPerforms(
  "an {actor} runs the scenario {scenario:string} of {feature:string} from the gutter, then opens the Box of the first scenario of {boxOf:string}, on a copy {copy:string} of the project",
  ({ actor, scenario, feature, boxOf, copy }) =>
    actor.performs(openTheBoxAfterARun, { copy, feature, scenario, boxOf }),
);

interface Gutter {
  readonly lines: readonly { readonly text: string; readonly top: number }[];
  readonly glyphs: readonly {
    readonly classes: string;
    readonly top: number;
  }[];
}

Then.Fact("the gutter marks the scenario {scenario:string} as failed").shown(
  Workbench.gutter,
  within("60s"),
  (rows, { scenario }) => rows.should.satisfy((rows) => {
    const [gutter] = [...rows] as Gutter[];
    const line = gutter?.lines.find((each) =>
      each.text.startsWith(`Scenario: ${scenario}`),
    );
    const glyph =
      line === undefined
        ? undefined
        : gutter?.glyphs.find((each) => Math.abs(each.top - line.top) < 2);
    if (!glyph?.classes.includes("testing-failed-icon"))
      throw new Error(
        `The gutter of "${scenario}" shows ${glyph?.classes ?? "nothing"}, not a failure`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} migrates {step:string} of {feature:string} on a copy {copy:string} of the project, answering:",
  ({ actor, step, feature, copy, table }) =>
    actor.performs(migrateAStep.by("fromQuickFix"), {
      copy,
      feature,
      step,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} migrates {step:string} of {feature:string} on a copy {copy:string} of the project, then looks at {formerFile:string}, answering:",
  ({ actor, step, feature, copy, formerFile, table }) =>
    actor.performs(readTheFormerStepsFile, {
      copy,
      feature,
      step,
      formerFile,
      answers: answersOf(table),
    }),
);

Then.Fact(
  "the editor shows {file:string}, which no longer defines {step:string}",
).shown(Workbench.openFiles, within("30s"), (rows, { file, step }) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const editor = editors.find((each) => each.uri.endsWith(`/${file}`));
  if (editor === undefined || editor.drawnLines === 0)
    throw new Error(
      `No editor shows ${file}: ${editors.map((each) => each.uri.split("/").pop()).join(", ")}`,
    );
  if (editor.text.includes(`'${step}'`))
    throw new Error(`${file} still defines "${step}":\n${editor.text}`);
}));

const STEPS_FILE_PERFORMING = "test/integration/steps/delivery-slot.steps.ts";

When.ActorPerforms(
  "an {actor} creates the use case {name:string} from its quick fix, on a copy {copy:string} of the project, then goes to its declaration in {file:string}, answering:",
  ({ actor, name, copy, file, table }) =>
    actor.performs(readAFileAfterCreatingAUseCase.by("theDeclaration"), {
      copy,
      stepsFile: STEPS_FILE_PERFORMING,
      name,
      file,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} creates the use case {name:string} from its quick fix, on a copy {copy:string} of the project, then opens the steps file that performs it, answering:",
  ({ actor, name, copy, table }) =>
    actor.performs(readAFileAfterCreatingAUseCase.by("theCall"), {
      copy,
      stepsFile: STEPS_FILE_PERFORMING,
      name,
      file: STEPS_FILE_PERFORMING,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} creates a use case from the completion of actor.performs, on a copy {copy:string} of the project, then goes to the declaration of {name:string} in {file:string}, answering:",
  ({ actor, name, copy, file, table }) =>
    actor.performs(
      readAFileAfterCreatingAUseCase.by("theDeclarationAfterTheCompletion"),
      {
        copy,
        stepsFile: STEPS_FILE_PERFORMING,
        name,
        file,
        answers: answersOf(table),
      },
    ),
);

When.ActorPerforms(
  "an {actor} creates a use case from the completion of actor.performs, on a copy {copy:string} of the project, then opens the steps file that performs it, answering:",
  ({ actor, copy, table }) =>
    actor.performs(
      readAFileAfterCreatingAUseCase.by("theCallAfterTheCompletion"),
      {
        copy,
        stepsFile: STEPS_FILE_PERFORMING,
        name: "",
        file: STEPS_FILE_PERFORMING,
        answers: answersOf(table),
      },
    ),
);

Then.Fact(
  "the steps file {file:string} imports {name:string} and performs it",
).shown(Workbench.openFiles, within("30s"), (rows, { file, name }) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const text = editors.find((editor) => editor.uri.endsWith(`/${file}`))?.text;
  if (text === undefined)
    throw new Error(
      `No editor shows ${file}: ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
    );
  if (
    !text.includes(`import { ${name} }`) ||
    !new RegExp(`actor\\.performs\\(\\s*${name}\\b`).test(text)
  )
    throw new Error(`${file} reads:\n${text}`);
}));

Then.Fact(
  "the steps file {file:string} imports {name:string} and still calls it with {argument:string} alone",
).shown(
  Workbench.openFiles,
  within("30s"),
  (rows, { file, name, argument }) => rows.should.satisfy((rows) => {
    const [{ editors }] = [...rows] as OpenFiles[];
    const text = editors.find((editor) =>
      editor.uri.endsWith(`/${file}`),
    )?.text;
    if (text === undefined)
      throw new Error(
        `No editor shows ${file}: ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
      );
    // The import tells the assistant wrote the file: the call alone reads the same before it does.
    if (
      !text.includes(`import { ${name} }`) ||
      !text.includes(`actor.performs(${name}, ${argument})`)
    )
      throw new Error(`${file} reads:\n${text}`);
  }),
);

When.ActorPerforms(
  "an {actor} runs the scenario {scenario:string} of {feature:string} from the gutter, then stops the environment it kept, on a copy {copy:string} of the project",
  ({ actor, scenario, feature, copy }) =>
    actor.performs(stopTheKeptEnvironment.by("fromTheCommandPalette"), {
      copy,
      feature,
      scenario,
    }),
);

Then.Fact("the status bar no longer shows a kept environment").shown(
  Workbench.keptEnvironments,
  within("30s"),
  (rows) => rows.should.satisfy((rows) => {
    const shown = ([...rows] as { text: string }[]).map((item) => item.text);
    if (shown.length > 0)
      throw new Error(
        `The status bar still shows the kept environment: ${shown.join(", ")}`,
      );
  }),
);

Then.Fact("the Box draws no sequence, and says to set {setting:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { setting }) => rows.should.satisfy((rows) => {
    const [panel] = [...rows] as { text: string; sequenceDrawn: boolean }[];
    if (
      panel === undefined ||
      panel.sequenceDrawn ||
      !panel.text.includes(setting)
    )
      throw new Error(
        `The Box ${panel?.sequenceDrawn ? "draws a sequence" : `does not say "${setting}"`}: ${panel?.text.slice(0, 300)}`,
      );
  }),
);

Then.Fact(
  "the settings of the workspace turn a feature of the extension off",
).shown(Workbench.openFiles, within("30s"), (rows) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const settings =
    editors.find((editor) => editor.uri.endsWith("/.vscode/settings.json"))
      ?.text ?? "";
  if (!/"semanticCucumber\.[\w.]+": false/.test(settings))
    throw new Error(`The settings of the workspace read:\n${settings}`);
}));

When.ActorPerforms(
  "an {actor} looks at the problems of {feature:string}, on a copy {copy:string} of the project that the Cucumber extension reads too",
  ({ actor, feature, copy }) =>
    actor.performs(lookAtTheProblems.by("fromTheStatusBar"), { feature, copy }),
);

const SOURCES = ["Cucumber", "semantic-cucumber"];

function linesBySourceIn(problems: string): Record<string, number[]> {
  const bySource: Record<string, number[]> = {};
  let source: string | undefined;
  for (const line of problems.split("\n").map((each) => each.trim())) {
    if (SOURCES.includes(line)) source = line;
    const at = /^\[Ln (\d+),/.exec(line);
    if (at !== null && source !== undefined)
      bySource[source] = [...(bySource[source] ?? []), Number(at[1])];
  }
  return bySource;
}

Then.Fact(
  "semantic-cucumber lists only line {line:int} as a problem, where the Cucumber extension lists line {semanticLine:int} too",
).shown(Workbench.problems, within("60s"), (rows, { line, semanticLine }) => rows.should.satisfy((rows) => {
  const bySource = linesBySourceIn(([...rows] as { text: string }[])[0]?.text ?? "");
  const ours = bySource["semantic-cucumber"] ?? [];
  // The Cucumber extension's own report of the semantic step tells it is on: without it, the comparison proves nothing.
  if (
    !(bySource["Cucumber"] ?? []).includes(semanticLine) ||
    ours.length !== 1 ||
    ours[0] !== line
  )
    throw new Error(`The problems by source: ${JSON.stringify(bySource)}`);
}));

Then.Fact("the Box says the step {step:string} passed").shown(
  Workbench.box,
  within("30s"),
  (rows, { step }) => rows.should.satisfy((rows) => {
    const [box] = [...rows] as DrawnBox[];
    const shown = box?.steps.find((each) => each.text === step);
    if (shown === undefined)
      throw new Error(`The Box does not list "${step}": ${describeBox(box)}`);
    if (!/passed/i.test(shown.said))
      throw new Error(
        `The Box says nothing of how "${step}" went: « ${shown.said} »`,
      );
  }),
);

Then.Fact(
  "a screen reader hears the actor view titled {actor:string} alone",
).shown(
  Workbench.customerViewHeadingsNamedByTheActor,
  within("60s"),
  (rows, { actor }) => rows.should.satisfy((rows) => {
    if (actor !== "Customer")
      throw new Error(
        `Only the view of « Customer » is read; « ${actor} » is not`,
      );
    if (rows.length === 0)
      throw new Error(
        `No heading of the actor view is named « ${actor} » alone`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} goes to the definition of the step {step:string} of {feature:string}",
  ({ actor, step, feature }) =>
    actor.performs(goToTheDefinition.by("fromTheKeyboard"), { feature, step }),
);

When.ActorPerforms(
  "an {actor} goes to the definition of {word:string} in the step {step:string} of {feature:string}",
  ({ actor, word, step, feature }) =>
    actor.performs(goToTheDefinition.by("fromTheKeyboard"), {
      feature,
      step,
      word,
    }),
);

When.ActorPerforms(
  "an {actor} starts a {keyword:string} after the step {after:string} of {feature:string}, on a copy {copy:string} of the project, and asks for the completion",
  ({ actor, keyword, after, feature, copy }) =>
    actor.performs(completeAStep.by("fromTheKeyboard"), {
      copy,
      feature,
      after,
      keyword,
    }),
);

When.ActorPerforms(
  "an {actor} looks at the problems of {feature:string}, on a copy {copy:string} of the project",
  ({ actor, feature, copy }) =>
    actor.performs(lookAtTheProblems.by("fromTheStatusBar"), { feature, copy }),
);

Then.Fact(
  "the completion proposes {phrase:string}, labelled {label:string}",
).shown(Workbench.suggestions, within("30s"), (rows, { phrase, label }) => rows.should.satisfy((rows) => {
  const texts = ([...rows] as { text: string }[]).map((row) => row.text);
  if (!texts.some((text) => text.includes(phrase) && text.includes(label)))
    throw new Error(`The completion proposes: ${texts.join(" | ")}`);
}));

Then.Fact(
  "the completion proposes no phrase of a When, such as {phrase:string}",
).shown(Workbench.suggestions, within("30s"), (rows, { phrase }) => rows.should.satisfy((rows) => {
  const texts = ([...rows] as { text: string }[]).map((row) => row.text);
  if (texts.length === 0 || texts.some((text) => text.includes(phrase)))
    throw new Error(
      `The completion proposes: ${texts.join(" | ") || "nothing"}`,
    );
}));

Then.Fact(
  "the search panel points to the version {version:string} the extension needs",
).shown(Workbench.panel, within("60s"), (rows, { version }) => rows.should.satisfy((rows) => {
  if (!panelText(rows).includes(version))
    throw new Error(
      `The search panel does not say ${version}: ${panelText(rows).slice(0, 300)}`,
    );
}));

When.ActorPerforms(
  "an {actor} answers the assistant on {step:string} of {feature:string} in the front:",
  ({ actor, step, feature, table }) =>
    actor.performs(answerTheAssistant.by("byChoosing"), {
      feature,
      step,
      inTheFront: true,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} creates the use case {name:string} from its quick fix in {stepsFile:string} of the front, answering:",
  ({ actor, name, stepsFile, table }) =>
    actor.performs(answerTheQuestionsOfAFrontUseCase.by("fromItsQuickFix"), {
      stepsFile,
      name,
      answers: answersOf(table),
    }),
);

Then.Fact("the assistant offers:").shown(
  Workbench.assistantAnswers,
  within("30s"),
  (rows, { table }) => rows.should.satisfy((rows) => {
    const names = ([...rows] as { name: string }[]).map((row) => row.name);
    const missing = table
      .hashes()
      .map((row) => row["answer"] ?? "")
      .filter((answer) => !names.some((name) => name.includes(answer)));
    if (missing.length > 0)
      throw new Error(
        `The assistant does not offer ${missing.join(", ")}: ${names.join(" | ")}`,
      );
  }),
);

Then.Fact("the assistant offers {answer:string} first").shown(
  Workbench.assistantAnswers,
  within("30s"),
  (rows, { answer }) => rows.should.satisfy((rows) => {
    const names = ([...rows] as { name: string }[]).map((row) => row.name);
    if (!names[0]?.includes(answer))
      throw new Error(
        `The assistant offers first ${names[0] ?? "nothing"}: ${names.join(" | ")}`,
      );
  }),
);

Then.Fact("the assistant says {words:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { words }) => rows.should.satisfy((rows) => {
    if (!panelText(rows).includes(words))
      throw new Error(
        `The assistant does not say "${words}": ${panelText(rows).slice(0, 300)}`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} answers the migration of {step:string} of {feature:string} on a copy {copy:string} of the project:",
  ({ actor, step, feature, copy, table }) =>
    actor.performs(answerTheQuestionsOfAMigration.by("fromQuickFix"), {
      copy,
      feature,
      step,
      answers: answersOf(table),
    }),
);

Then.Fact(
  "the editor shows {file:string}, which calls Then.Fact only with Then imported from the library",
).shown(Workbench.openFiles, within("30s"), (rows, { file }) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const text = editors.find((editor) => editor.uri.endsWith(`/${file}`))?.text;
  if (text === undefined)
    throw new Error(
      `No editor shows ${file}: ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
    );
  if (
    text.includes("Then.Fact(") &&
    !/import \{[^}]*\bThen\b[^}]*\} from '@semantic-cucumber\/cucumber'/.test(
      text,
    )
  )
    throw new Error(`${file} reads:\n${text}`);
}));

When.ActorPerforms(
  "an {actor} migrates {step:string} of {feature:string} into {writtenFile:string} on a copy {copy:string} of the project, then looks at the feature, answering:",
  ({ actor, step, feature, writtenFile, copy, table }) =>
    actor.performs(readTheFeatureOfAMigratedStep, {
      copy,
      feature,
      step,
      writtenFile,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} opens the feature {file:string} in {project:string}",
  ({ actor, file, project }) =>
    actor.navigate(workbenchAddressIn(project, file)),
);

When.ActorPerforms(
  "an {actor} hovers the step {step:string} of {feature:string} in {project:string}",
  ({ actor, step, feature, project }) =>
    actor.performs(readWhatAStepDoes.by("byHovering"), {
      feature,
      step,
      project,
    }),
);

When.ActorPerforms(
  "an {actor} opens the Box of the first scenario of {file:string} in {project:string}",
  ({ actor, file, project }) =>
    actor.performs(openTheBox.by("fromItsLens"), { feature: file, project }),
);

When.ActorPerforms(
  "an {actor} looks at the problems of {feature:string} in {project:string}",
  ({ actor, feature, project }) =>
    actor.performs(lookAtTheProblems.by("fromTheStatusBar"), {
      feature,
      project,
    }),
);

When.ActorPerforms(
  "an {actor} answers the assistant on {step:string} of {feature:string} in {project:string}:",
  ({ actor, step, feature, project, table }) =>
    actor.performs(answerTheAssistant.by("byChoosing"), {
      feature,
      step,
      project,
      answers: answersOf(table),
    }),
);

Then.Fact(
  "the badge of the scenario {scenario:string} says {words:string}",
).shown(Workbench.featureEditor, within("60s"), (rows, { scenario, words }) => rows.should.satisfy((rows) => {
  const line = lineReading(featureEditorOf(rows), scenario);
  const badge = line.text.slice(line.text.indexOf(scenario) + scenario.length);
  if (!badge.includes(words))
    throw new Error(`The line of "${scenario}" reads: ${line.text}`);
}));

When.ActorPerforms(
  "an {actor} answers the migration of {step:string} of {feature:string} in {project:string}:",
  ({ actor, step, feature, project, table }) =>
    actor.performs(answerTheQuestionsOfAMigration.by("fromQuickFix"), {
      copy: "",
      feature,
      step,
      project,
      answers: answersOf(table),
    }),
);

// What the step suggests comes first, in a group of its own, before everything else the assistant offers.
function suggestedByTheStep(rows: unknown): string {
  return (
    /SUGGESTED BY THE STEP(.*?)EVERYTHING ELSE/is.exec(panelText(rows))?.[1] ??
    ""
  ).trim();
}

Then.Fact("the assistant suggests {answer:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { answer }) => rows.should.satisfy((rows) => {
    const suggested = suggestedByTheStep(rows);
    if (!suggested.includes(answer))
      throw new Error(`The assistant suggests: ${suggested || "nothing"}`);
  }),
);

Then.Fact("the assistant suggests {answer:string} first").shown(
  Workbench.panel,
  within("30s"),
  (rows, { answer }) => rows.should.satisfy((rows) => {
    const suggested = suggestedByTheStep(rows);
    if (!suggested.startsWith(answer))
      throw new Error(`The assistant suggests: ${suggested || "nothing"}`);
  }),
);

Then.Fact("the preview of the definition holds {code:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { code }) => rows.should.satisfy((rows) => {
    const text = panelText(rows);
    const preview = /DEFINITION PREVIEW(.*)$/is.exec(text)?.[1] ?? "";
    if (!preview.includes(code))
      throw new Error(
        `The preview of the definition does not hold "${code}": ${preview.trim() || "no preview"}`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} opens the Box of the example row {row:string} of {file:string} in {project:string}",
  ({ actor, row, file, project }) =>
    actor.performs(openTheBox.by("fromTheLensOfARow"), {
      feature: file,
      row,
      project,
    }),
);

Then.Fact("the Box is the one of the scenario {scenario:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { scenario }) => rows.should.satisfy((rows) => {
    if (!panelText(rows).includes(scenario))
      throw new Error(
        `The Box is not the one of "${scenario}": ${panelText(rows).slice(0, 300)}`,
      );
  }),
);

When.ActorPerforms(
  "an {actor} searches the scenarios of {project:string} for {words:string}",
  ({ actor, project, words }) =>
    actor.performs(searchTheScenarios, { words, project }),
);

When.ActorPerforms(
  "an {actor} unfolds the steps of the Box of the first scenario of {file:string} in {project:string}",
  ({ actor, file, project }) =>
    actor.performs(unfoldTheStepsOfTheBox, { feature: file, project }),
);

When.ActorPerforms(
  "an {actor} goes to the definition of the step {step:string} of {feature:string} in {project:string}",
  ({ actor, step, feature, project }) =>
    actor.performs(goToTheDefinition.by("fromTheKeyboard"), {
      feature,
      step,
      project,
    }),
);

When.ActorPerforms(
  "an {actor} goes to the declaration {symbol:string} of {file:string} in {project:string}",
  ({ actor, symbol, file, project }) =>
    actor.performs(goToASymbol.by("fromTheCommandPalette"), {
      file,
      symbol,
      project,
    }),
);

When.ActorPerforms(
  "an {actor} answers the assistant on {step:string} of {feature:string}, on a copy {copy:string} of the project that has no steps file yet:",
  ({ actor, step, feature, copy, table }) =>
    actor.performs(answerTheAssistant.by("byChoosing"), {
      feature,
      step,
      copy,
      withoutLenses: true,
      answers: answersOf(table),
    }),
);

When.ActorPerforms(
  "an {actor} creates the definition of {step:string} of {feature:string} in {project:string}, answering:",
  ({ actor, step, feature, project, table }) =>
    actor.performs(createStepDefinition.by("fromHover"), {
      feature,
      step,
      project,
      answers: answersOf(table),
    }),
);

const withoutSpaces = (code: string): string => code.replace(/\s+/g, "");

// Spaces aside: how the assistant breaks a long call into lines is not what is checked.
Then.Fact(
  "the editor shows {file:string}, whose code holds {code:string}",
).shown(Workbench.openFiles, within("30s"), (rows, { file, code }) => rows.should.satisfy((rows) => {
  const [{ editors }] = [...rows] as OpenFiles[];
  const text = editors.find((editor) => editor.uri.endsWith(`/${file}`))?.text;
  if (text === undefined)
    throw new Error(
      `No editor shows ${file}: ${editors.map((editor) => editor.uri.split("/").pop()).join(", ")}`,
    );
  if (!withoutSpaces(text).includes(withoutSpaces(code)))
    throw new Error(`${file} reads:\n${text}`);
}));

Then.Fact("the preview of the definition writes {code:string}").shown(
  Workbench.panel,
  within("30s"),
  (rows, { code }) => rows.should.satisfy((rows) => {
    const preview =
      /DEFINITION PREVIEW(.*)$/is.exec(panelText(rows))?.[1] ?? "";
    if (!withoutSpaces(preview).includes(withoutSpaces(code)))
      throw new Error(
        `The preview of the definition does not write "${code}": ${preview.slice(0, 400)}`,
      );
  }),
);
