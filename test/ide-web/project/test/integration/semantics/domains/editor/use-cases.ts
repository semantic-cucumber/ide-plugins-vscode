import { UseCases } from '@semantic-cucumber/cucumber';
import type { Actor } from '@semantic-cucumber/cucumber';

import {
  assistantAnswer,
  assistantButton,
  assistantField,
  cardOfTheBox,
  entryOfThePicker,
  densityButton,
  editorTab,
  effectToggle,
  nameInTheCode,
  boxLensAboveTheRow,
  suggestionOfTheCompletion,
  runInTheGutter,
  settingSwitch,
  fileToWrite,
  filterGroup,
  filterValue,
  searchResult,
  searchView,
  workbenchAddressOfACopy,
  workbenchAddressOfTheFront,
  workbenchAddressIn,
  workbenchAddressOfTheProject,
  lensAbove,
  lensSaying,
  recapAnswer,
  stepInTheEditor,
  wordOfAStep,
  Workbench,
  workbenchAddressOf,
  workbenchAddressOfUnservedProject,
} from '../../pages/workbench.page';

export interface StepInAFeature {
  readonly feature: string;
  readonly step: string;
  readonly copy?: string;
  readonly inTheFront?: boolean;
  readonly project?: string;
  // A project no definition reads draws no lens nor count: its server is known to answer by the problems it counts.
  readonly withoutLenses?: boolean;
}

function addressOfTheFeature({ feature, copy, inTheFront, project }: StepInAFeature): string {
  if (project !== undefined) return workbenchAddressIn(project, feature);
  if (inTheFront === true) return workbenchAddressOfTheFront(feature);
  return copy === undefined ? workbenchAddressOf(feature) : workbenchAddressOfACopy(copy, feature);
}

export interface AssistantAnswer {
  readonly field?: string;
  readonly answer: string;
}

async function answerTheQuestions(author: Actor, answers: readonly AssistantAnswer[]): Promise<void> {
  for (const { field, answer } of answers) {
    if (field === undefined) {
      await author.click(assistantAnswer(answer));
    } else {
      await author.fill(assistantField(field), answer);
      await author.click(assistantButton('Continue'));
    }
  }
}

export interface DefinitionToCreate extends StepInAFeature {
  readonly answers: readonly AssistantAnswer[];
}

async function openTheAssistantOn(author: Actor, stepInAFeature: StepInAFeature): Promise<void> {
  const { step, feature, withoutLenses } = stepInAFeature;
  await author.navigate(addressOfTheFeature(stepInAFeature));
  // A lens is drawn once the project's server answers: before, a hover offers nothing to create.
  await author.hover(withoutLenses === true ? Workbench.problemsCountedInStatusBar : Workbench.firstLens);
  await author.hover(stepInTheEditor(step));
  await author.click(Workbench.createDefinitionFromHover);
  // Left open, a tall hover, one played row per line, lies over the panel and takes its clicks.
  await author.hover(editorTab(fileNameOf(feature)));
}

async function walkTheAssistant(author: Actor, { answers, ...stepInAFeature }: DefinitionToCreate): Promise<void> {
  await openTheAssistantOn(author, stepInAFeature);
  await answerTheQuestions(author, answers);
}

export interface TypedAnswer extends DefinitionToCreate {
  readonly field: string;
  readonly text: string;
}

export interface AnswerToChange extends DefinitionToCreate {
  readonly answerToChange: string;
}

export interface FileToPreview extends DefinitionToCreate {
  readonly file: string;
}

export const startStepDefinition = UseCases.create({
  description: 'Start creating the definition of a step',
  ui: {
    fromHover: {
      access: 'public',
      exec: (author: Actor, stepInAFeature: StepInAFeature) => openTheAssistantOn(author, stepInAFeature),
    },
    fromQuickFix: {
      access: 'public',
      exec: async (author: Actor, { feature, step }: StepInAFeature) => {
        await author.navigate(workbenchAddressOf(feature));
        await author.waitFor(Workbench.firstLens);
        await author.hover(stepInTheEditor(step));
        // From the hover, not its shortcut: the browser's keyboard layout decides which key the shortcut is.
        await author.click(Workbench.quickFixFromHover);
        await author.click(Workbench.createDefinitionFromQuickFix);
      },
    },
  },
});

export const createStepDefinition = UseCases.create({
  description: 'Create the definition of a step',
  ui: {
    fromHover: {
      access: 'public',
      exec: async (author: Actor, definition: DefinitionToCreate) => {
        await walkTheAssistant(author, definition);
        await author.click(Workbench.createDefinition);
      },
    },
  },
});

export const searchScenarios = UseCases.create({
  description: 'Search the scenarios of a project',
  ui: {
    fromActivityBar: {
      access: 'public',
      exec: async (author: Actor, { project }: { project: string }) => {
        await author.navigate(workbenchAddressOfUnservedProject(project));
        await author.click(Workbench.scenarioSearch);
      },
    },
  },
});

export interface ServerToRestart {
  readonly project: string;
  readonly fixTheProject: () => Promise<void>;
}

export const restartProjectServer = UseCases.create({
  description: "Restart the project's server",
  ui: {
    fromSearchPanel: {
      access: 'public',
      exec: async (author: Actor, { project, fixTheProject }: ServerToRestart) => {
        await author.navigate(workbenchAddressOfUnservedProject(project));
        await author.click(Workbench.scenarioSearch);
        // The button shows once the server failed to start: fixing the project before would let it start served.
        await author.waitFor(Workbench.restartServer);
        await fixTheProject();
        await author.click(Workbench.restartServer);
      },
    },
  },
});

export const answerTheAssistant = UseCases.create({
  description: 'Answer the questions of the assistant',
  ui: {
    byChoosing: {
      access: 'public',
      exec: (author: Actor, walk: DefinitionToCreate) => walkTheAssistant(author, walk),
    },
    byTyping: {
      access: 'public',
      exec: async (author: Actor, { field, text, ...walk }: TypedAnswer) => {
        await walkTheAssistant(author, walk);
        await author.fill(assistantField(field), text);
      },
    },
  },
});

export const goBackInTheAssistant = UseCases.create({
  description: 'Go back to the previous question of the assistant',
  ui: {
    access: 'public',
    exec: async (author: Actor, walk: DefinitionToCreate) => {
      await walkTheAssistant(author, walk);
      await author.click(assistantButton('Back'));
    },
  },
});

export const changeAnAnswerOfTheAssistant = UseCases.create({
  description: 'Change an answer given to the assistant',
  ui: {
    fromTheRecap: {
      access: 'public',
      exec: async (author: Actor, { answerToChange, ...walk }: AnswerToChange) => {
        await walkTheAssistant(author, walk);
        await author.click(recapAnswer(answerToChange));
      },
    },
  },
});

export const leaveTheAssistant = UseCases.create({
  description: 'Leave the assistant',
  ui: {
    byEscape: {
      access: 'public',
      exec: async (author: Actor, walk: DefinitionToCreate) => {
        await walkTheAssistant(author, walk);
        await author.press('Escape');
      },
    },
  },
});

export const keepGoingInTheAssistant = UseCases.create({
  description: 'Keep going in the assistant after starting to leave it',
  ui: {
    afterEscape: {
      access: 'public',
      exec: async (author: Actor, walk: DefinitionToCreate) => {
        await walkTheAssistant(author, walk);
        await author.press('Escape');
        await author.click(assistantButton('Keep going'));
      },
    },
  },
});

export const previewAFileOfTheAssistant = UseCases.create({
  description: 'Look at a file the assistant will write',
  ui: {
    access: 'public',
    exec: async (author: Actor, { file, ...walk }: FileToPreview) => {
      await walkTheAssistant(author, walk);
      await author.click(fileToWrite(file));
    },
  },
});

export interface LensToFollow {
  readonly feature: string;
  readonly lens: string;
}

export const readWhatAStepDoes = UseCases.create({
  description: 'Read what a step does',
  ui: {
    byHovering: {
      access: 'public',
      exec: async (author: Actor, stepInAFeature: StepInAFeature) => {
        await author.navigate(addressOfTheFeature(stepInAFeature));
        await author.waitFor(Workbench.firstLens);
        await author.hover(stepInTheEditor(stepInAFeature.step));
      },
    },
  },
});

export const goToADeclaration = UseCases.create({
  description: 'Go to what a scenario relies on',
  ui: {
    fromALens: {
      access: 'public',
      exec: async (author: Actor, { feature, lens }: LensToFollow) => {
        await author.navigate(workbenchAddressOf(feature));
        await author.click(lensAbove(lens));
      },
    },
  },
});

export const lookAtTheProblems = UseCases.create({
  description: 'Look at the problems of a feature',
  ui: {
    fromTheStatusBar: {
      access: 'public',
      exec: async (author: Actor, { feature, copy, project }: { feature: string; copy?: string; project?: string }) => {
        await author.navigate(project !== undefined ? workbenchAddressIn(project, feature) : copy === undefined ? workbenchAddressOf(feature) : workbenchAddressOfACopy(copy, feature));
        await author.waitFor(Workbench.firstLens);
        await author.click(Workbench.problemsInStatusBar);
      },
    },
  },
});

export interface SearchFilter {
  readonly filter: string;
  readonly value: string;
}

export interface ScenarioSearch {
  readonly words?: string;
  readonly view?: string;
  readonly filters?: readonly SearchFilter[];
  readonly effects?: readonly string[];
  readonly project?: string;
}

async function searchTheProject(author: Actor, { words, view, filters = [], effects = [], project }: ScenarioSearch): Promise<void> {
  await author.navigate(project === undefined ? workbenchAddressOfTheProject() : workbenchAddressIn(project));
  await author.click(Workbench.scenarioSearch);
  if (view !== undefined) await author.click(searchView(view));
  for (const { filter, value } of filters) {
    await author.click(filterGroup(filter));
    await author.click(filterValue(value));
  }
  for (const effect of effects) await author.click(effectToggle(effect));
  if (words !== undefined) await author.fill(Workbench.searchBox, words);
}

export const searchTheScenarios = UseCases.create({
  description: 'Search the scenarios of the project',
  ui: {
    access: 'public',
    exec: (author: Actor, search: ScenarioSearch) => searchTheProject(author, search),
  },
});

export const openAFoundScenario = UseCases.create({
  description: 'Open a scenario the search found',
  ui: {
    access: 'public',
    exec: async (author: Actor, { scenario, ...search }: ScenarioSearch & { readonly scenario: string }) => {
      await searchTheProject(author, search);
      await author.click(searchResult(scenario));
    },
  },
});

async function openTheBoxOfTheFirstScenario(author: Actor, feature: string, project?: string): Promise<void> {
  await author.navigate(project === undefined ? workbenchAddressOf(feature) : workbenchAddressIn(project, feature));
  await author.click(Workbench.firstBoxLens);
}

export interface CardOfTheBox {
  readonly feature: string;
  readonly card: string;
}

export const openTheBox = UseCases.create({
  description: 'Open the Box of a scenario',
  ui: {
    fromItsLens: {
      access: 'public',
      exec: (author: Actor, { feature, project }: { feature: string; project?: string }) => openTheBoxOfTheFirstScenario(author, feature, project),
    },
    fromTheLensOfARow: {
      access: 'public',
      exec: async (author: Actor, { feature, row, project }: { readonly feature: string; readonly row: string; readonly project: string }) => {
        await author.navigate(workbenchAddressIn(project, feature));
        await author.click(boxLensAboveTheRow(row));
      },
    },
  },
});

export const unfoldTheStepsOfTheBox = UseCases.create({
  description: 'Unfold the steps of a Box',
  ui: {
    access: 'public',
    exec: async (author: Actor, { feature, project }: { feature: string; project?: string }) => {
      await openTheBoxOfTheFirstScenario(author, feature, project);
      await author.click(Workbench.gherkinOfTheBox);
    },
  },
});

export const followACardOfTheBox = UseCases.create({
  description: 'Go to the code behind a card of a Box',
  ui: {
    access: 'public',
    exec: async (author: Actor, { feature, card }: CardOfTheBox) => {
      await openTheBoxOfTheFirstScenario(author, feature);
      await author.click(cardOfTheBox(card));
    },
  },
});

export const openTheSequence = UseCases.create({
  description: 'Open the sequence of a scenario',
  ui: {
    fromTheBox: {
      access: 'public',
      exec: async (author: Actor, { feature }: { feature: string }) => {
        await openTheBoxOfTheFirstScenario(author, feature);
        await author.click(Workbench.sequenceTab);
      },
    },
  },
});

export const closeTheBox = UseCases.create({
  description: 'Close a Box',
  ui: {
    byEscape: {
      access: 'public',
      exec: async (author: Actor, { feature }: { feature: string }) => {
        await openTheBoxOfTheFirstScenario(author, feature);
        await author.click(Workbench.boxTab);
        await author.press('Escape');
      },
    },
  },
});

export interface LensInAFile {
  readonly file: string;
  readonly lens: string;
}

export interface SymbolInAFile {
  readonly file: string;
  readonly symbol: string;
  readonly copy?: string;
  readonly project?: string;
}

async function typeInThePalette(author: Actor, text: string): Promise<void> {
  await author.click(Workbench.codeEditor);
  // F1, not a shortcut with a letter: the browser's keyboard layout decides which key a letter is.
  await author.press('F1');
  await author.fill(Workbench.commandPaletteInput, text);
  await author.press('Enter');
}

// Picked in the list, not by Enter: the files are found after the text is typed. And by its folder: orders has a
// feature of the same name among its classic tests.
async function openFromThePalette(author: Actor, path: string): Promise<void> {
  await author.click(Workbench.codeEditor);
  await author.press('F1');
  await author.fill(Workbench.commandPaletteInput, fileNameOf(path));
  await author.click(entryOfThePicker(path.slice(0, path.lastIndexOf('/'))));
  await author.hover(editorTab(fileNameOf(path)));
}

function addressOfTheFile({ file, copy, project }: SymbolInAFile): string {
  if (project !== undefined) return workbenchAddressIn(project, file);
  return copy === undefined ? workbenchAddressOf(file) : workbenchAddressOfACopy(copy, file);
}

async function goToTheDeclaration(author: Actor, symbolInAFile: SymbolInAFile): Promise<void> {
  const { symbol } = symbolInAFile;
  await author.navigate(addressOfTheFile(symbolInAFile));
  await typeInThePalette(author, `@${symbol}`);
}

export const goToASymbol = UseCases.create({
  description: 'Go to a declaration of a file',
  ui: {
    fromTheCommandPalette: {
      access: 'public',
      exec: (author: Actor, symbol: SymbolInAFile) => goToTheDeclaration(author, symbol),
    },
  },
});

export interface PhraseOfADefinition {
  readonly file: string;
  readonly phrase: string;
}

export const findTheReferencesOfADefinition = UseCases.create({
  description: 'List the steps a definition reads',
  ui: {
    fromTheCommandPalette: {
      access: 'public',
      exec: async (author: Actor, { file, phrase }: PhraseOfADefinition) => {
        await author.navigate(workbenchAddressOf(file));
        await author.waitFor(Workbench.firstLens);
        await author.click(nameInTheCode(`'${phrase}'`));
        // From the palette: Shift+F12 is a gesture with a modifier key, which the library does not replay.
        await author.press('F1');
        await author.fill(Workbench.commandPaletteInput, '>Go to References');
        await author.click(entryOfThePicker('Go to References'));
      },
    },
  },
});

export const followALensOfADeclaration = UseCases.create({
  description: 'Open what a lens above a declaration counts',
  ui: {
    access: 'public',
    exec: async (author: Actor, { lens, ...symbol }: SymbolInAFile & { readonly lens: string }) => {
      await goToTheDeclaration(author, symbol);
      await author.click(lensAbove(lens));
    },
  },
});

export const openTheScenariosOfACase = UseCases.create({
  description: 'Open the scenarios that cover a case of a use case',
  ui: {
    fromTheCaseChecklist: {
      access: 'public',
      exec: async (author: Actor, { lens, caseName, ...symbol }: SymbolInAFile & { readonly lens: string; readonly caseName: string }) => {
        await goToTheDeclaration(author, symbol);
        await author.click(lensSaying(lens));
        await author.click(entryOfThePicker(caseName));
      },
    },
  },
});

const SETTINGS_COMMAND = '>Semantic Cucumber: Settings';

export interface FeatureOfACopy {
  readonly copy: string;
  readonly feature: string;
}

async function openTheSettingsOver(author: Actor, { copy, feature }: FeatureOfACopy): Promise<void> {
  await author.navigate(workbenchAddressOfACopy(copy, feature));
  // A lens is drawn once the project's server answers: a setting changed before would find nothing to apply to.
  await author.waitFor(Workbench.firstLens);
  await typeInThePalette(author, SETTINGS_COMMAND);
}

function fileNameOf(path: string): string {
  return path.split('/').pop() ?? path;
}

export const openTheSettings = UseCases.create({
  description: 'Open the settings of the extension',
  ui: {
    fromTheGear: {
      access: 'public',
      exec: async (author: Actor) => {
        await author.navigate(workbenchAddressOfTheProject());
        await author.click(Workbench.scenarioSearch);
        await author.click(Workbench.settingsGear);
      },
    },
  },
});

export const turnOffAFeature = UseCases.create({
  description: 'Turn off a feature of the extension',
  ui: {
    access: 'public',
    exec: async (author: Actor, { setting, ...opened }: FeatureOfACopy & { readonly setting: string }) => {
      await openTheSettingsOver(author, opened);
      await author.click(settingSwitch(setting));
      await author.click(editorTab(fileNameOf(opened.feature)));
      await author.waitFor(Workbench.firstLens);
    },
  },
});

export const chooseADensity = UseCases.create({
  description: 'Choose how much the extension draws',
  ui: {
    access: 'public',
    exec: async (author: Actor, { density, ...opened }: FeatureOfACopy & { readonly density: string }) => {
      await openTheSettingsOver(author, opened);
      await author.click(densityButton(density));
      await author.click(editorTab(fileNameOf(opened.feature)));
    },
  },
});

export const readTheWorkspaceSettings = UseCases.create({
  description: 'Read the settings saved in the workspace',
  ui: {
    afterTurningOffAFeature: {
      access: 'public',
      exec: async (author: Actor, { setting, ...opened }: FeatureOfACopy & { readonly setting: string }) => {
        await openTheSettingsOver(author, opened);
        await author.click(settingSwitch(setting));
        await author.click(editorTab(fileNameOf(opened.feature)));
        await openFromThePalette(author, '.vscode/settings.json');
      },
    },
  },
});

export interface ScenarioOfACopy extends FeatureOfACopy {
  readonly scenario: string;
}

async function runFromTheGutter(author: Actor, { copy, feature, scenario }: ScenarioOfACopy): Promise<void> {
  await author.navigate(workbenchAddressOfACopy(copy, feature));
  await author.click(runInTheGutter(scenario));
}

export const runAScenario = UseCases.create({
  description: 'Run a scenario from the editor',
  ui: {
    fromTheGutter: {
      access: 'public',
      exec: (author: Actor, played: ScenarioOfACopy) => runFromTheGutter(author, played),
    },
  },
});

export const openTheBoxAfterARun = UseCases.create({
  description: 'Open the Box of a scenario after running another one from the editor',
  ui: {
    access: 'public',
    exec: async (author: Actor, { boxOf, ...played }: ScenarioOfACopy & { readonly boxOf: string }) => {
      await runFromTheGutter(author, played);
      // Within the same window: loading the page again would leave the run's outcome behind.
      await author.waitFor(Workbench.outcomeInTheGutter);
      await openFromThePalette(author, boxOf);
      await author.click(Workbench.firstBoxLens);
    },
  },
});

export interface StepToMigrate extends FeatureOfACopy {
  readonly step: string;
  readonly answers: readonly AssistantAnswer[];
  readonly project?: string;
}

async function answerTheMigration(author: Actor, { copy, feature, step, answers, project }: StepToMigrate): Promise<void> {
  await author.navigate(project === undefined ? workbenchAddressOfACopy(copy, feature) : workbenchAddressIn(project, feature));
  await author.hover(project === undefined ? Workbench.firstLens : Workbench.semanticStepsCount);
  await author.hover(stepInTheEditor(step));
  await author.click(Workbench.quickFixFromHover);
  await author.click(Workbench.migrateFromQuickFix);
  await answerTheQuestions(author, answers);
}

async function migrateFromTheQuickFix(author: Actor, migration: StepToMigrate): Promise<void> {
  await answerTheMigration(author, migration);
  await author.click(Workbench.createDefinition);
}

export const migrateAStep = UseCases.create({
  description: 'Migrate a plain step to a semantic definition',
  ui: {
    fromQuickFix: {
      access: 'public',
      exec: (author: Actor, migration: StepToMigrate) => migrateFromTheQuickFix(author, migration),
    },
  },
});

export const readTheFormerStepsFile = UseCases.create({
  description: 'Read the steps file a plain step was defined in, after migrating it',
  ui: {
    access: 'public',
    exec: async (author: Actor, { formerFile, ...migration }: StepToMigrate & { readonly formerFile: string }) => {
      await migrateFromTheQuickFix(author, migration);
      // From the palette: the assistant saves the file it removed the definition from, and opens no tab for it.
      await openFromThePalette(author, formerFile);
    },
  },
});

export interface UseCaseToCreate {
  readonly copy: string;
  readonly stepsFile: string;
  readonly name: string;
  readonly answers: readonly AssistantAnswer[];
}

async function createAUseCaseFromItsName(author: Actor, { copy, stepsFile, name, answers }: UseCaseToCreate): Promise<void> {
  await author.navigate(workbenchAddressOfACopy(copy, stepsFile));
  // A lens is drawn once the project's server answers: before, the quick fixes hold none of the extension's.
  await author.waitFor(Workbench.firstLens);
  await author.click(nameInTheCode(name));
  // From the palette, not the hover: the hover offers the quick fixes of TypeScript's error alone.
  await author.press('F1');
  await author.fill(Workbench.commandPaletteInput, '>Quick Fix');
  await author.click(entryOfThePicker('Quick Fix'));
  await author.click(Workbench.createUseCaseFromQuickFix);
  await answerTheQuestions(author, answers);
  await author.click(Workbench.createDefinition);
}

async function createAUseCaseFromTheCompletion(author: Actor, { copy, stepsFile, answers }: Omit<UseCaseToCreate, 'name'>): Promise<void> {
  await author.navigate(workbenchAddressOfACopy(copy, stepsFile));
  await author.waitFor(Workbench.firstLens);
  await author.click(nameInTheCode('performs'));
  await author.press('End');
  await author.press('Control+Space');
  await author.click(suggestionOfTheCompletion('New use case'));
  await answerTheQuestions(author, answers);
  await author.click(Workbench.createDefinition);
}

export const readAFileAfterCreatingAUseCase = UseCases.create({
  description: 'Read a file the creation of a use case wrote',
  ui: {
    theDeclaration: {
      access: 'public',
      exec: async (author: Actor, { file, ...creation }: UseCaseToCreate & { readonly file: string }) => {
        await createAUseCaseFromItsName(author, creation);
        await openFromThePalette(author, file);
        await typeInThePalette(author, `@${creation.name}`);
      },
    },
    theCall: {
      access: 'public',
      exec: async (author: Actor, { file, ...creation }: UseCaseToCreate & { readonly file: string }) => {
        await createAUseCaseFromItsName(author, creation);
        await openFromThePalette(author, file);
      },
    },
    theDeclarationAfterTheCompletion: {
      access: 'public',
      exec: async (author: Actor, { file, name, ...creation }: UseCaseToCreate & { readonly file: string }) => {
        await createAUseCaseFromTheCompletion(author, creation);
        await openFromThePalette(author, file);
        await typeInThePalette(author, `@${name}`);
      },
    },
    theCallAfterTheCompletion: {
      access: 'public',
      exec: async (author: Actor, { file, ...creation }: UseCaseToCreate & { readonly file: string }) => {
        await createAUseCaseFromTheCompletion(author, creation);
        await openFromThePalette(author, file);
      },
    },
  },
});

export const stopTheKeptEnvironment = UseCases.create({
  description: 'Stop the environment a run kept',
  ui: {
    fromTheCommandPalette: {
      access: 'public',
      exec: async (author: Actor, played: ScenarioOfACopy) => {
        await runFromTheGutter(author, played);
        // The environment must be shown kept first: stopping one nobody kept would prove nothing.
        await author.waitFor(Workbench.keptEnvironmentInTheStatusBar);
        await author.click(Workbench.codeEditor);
        await author.press('F1');
        await author.fill(Workbench.commandPaletteInput, '>Semantic Cucumber: Stop the kept environment');
        await author.click(entryOfThePicker('Stop the kept environment'));
      },
    },
  },
});

export interface WordOfAStep {
  readonly feature: string;
  readonly step: string;
  readonly word?: string;
  readonly project?: string;
}

export const goToTheDefinition = UseCases.create({
  description: 'Go to what a step or a word of it is defined by',
  ui: {
    fromTheKeyboard: {
      access: 'public',
      exec: async (author: Actor, { feature, step, word, project }: WordOfAStep) => {
        await author.navigate(project === undefined ? workbenchAddressOf(feature) : workbenchAddressIn(project, feature));
        // A lens is drawn once the project's server answers: before, nothing leads anywhere.
        await author.waitFor(Workbench.firstLens);
        await author.click(word === undefined ? stepInTheEditor(step) : wordOfAStep(step, word));
        // F12, not Cmd-click: a gesture with a modifier key is not one the library replays.
        await author.press('F12');
      },
    },
  },
});

export interface StepToComplete {
  readonly copy: string;
  readonly feature: string;
  readonly after: string;
  readonly keyword: string;
}

async function typeInTheEditor(author: Actor, text: string): Promise<void> {
  for (const character of text) await author.press(character === ' ' ? 'Space' : character);
}

export const completeAStep = UseCases.create({
  description: 'Ask the editor the phrases a new step can take',
  ui: {
    fromTheKeyboard: {
      access: 'public',
      exec: async (author: Actor, { copy, feature, after, keyword }: StepToComplete) => {
        await author.navigate(workbenchAddressOfACopy(copy, feature));
        await author.waitFor(Workbench.firstLens);
        await author.click(stepInTheEditor(after));
        await author.press('End');
        await author.press('Enter');
        await typeInTheEditor(author, `${keyword} `);
        await author.press('Control+Space');
      },
    },
  },
});

export interface UseCaseToAnswer {
  readonly stepsFile: string;
  readonly name: string;
  readonly answers: readonly AssistantAnswer[];
}

export const answerTheQuestionsOfAFrontUseCase = UseCases.create({
  description: 'Answer the questions the creation of a use case of a front asks',
  ui: {
    fromItsQuickFix: {
      access: 'public',
      exec: async (author: Actor, { stepsFile, name, answers }: UseCaseToAnswer) => {
        await author.navigate(workbenchAddressOfTheFront(stepsFile));
        await author.waitFor(Workbench.firstLens);
        await author.click(nameInTheCode(name));
        await author.press('F1');
        await author.fill(Workbench.commandPaletteInput, '>Quick Fix');
        await author.click(entryOfThePicker('Quick Fix'));
        await author.click(Workbench.createUseCaseFromQuickFix);
        await answerTheQuestions(author, answers);
      },
    },
  },
});

export const answerTheQuestionsOfAMigration = UseCases.create({
  description: 'Answer the questions the migration of a plain step asks, before writing anything',
  ui: {
    fromQuickFix: {
      access: 'public',
      exec: (author: Actor, migration: StepToMigrate) => answerTheMigration(author, migration),
    },
  },
});

export const readTheFeatureOfAMigratedStep = UseCases.create({
  description: 'Read the feature of a plain step, once its migration has opened the steps file it wrote',
  ui: {
    access: 'public',
    exec: async (author: Actor, { writtenFile, ...migration }: StepToMigrate & { readonly writtenFile: string }) => {
      await answerTheMigration(author, { ...migration, answers: [...migration.answers, { answer: writtenFile }] });
      await author.click(Workbench.createDefinition);
      // The steps file opens where something is left to write, over the feature, a moment after Create.
      await author.hover(editorTab(writtenFile));
      await author.click(editorTab(migration.feature.split('/').pop() ?? migration.feature));
    },
  },
});
