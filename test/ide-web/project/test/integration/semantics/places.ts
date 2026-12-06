import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function libraryRepository(): string {
  const repository = process.env['SEMANTIC_CUCUMBER_REPO'];
  if (repository === undefined || repository === '') throw new Error('SEMANTIC_CUCUMBER_REPO names the checkout of the library whose demo-shop orders the editor opens');
  return repository;
}

/** The throwaway copy of demo-shop orders the editor opens, as prepare-workspace.sh makes it. */
export const OPENED_PROJECT = fileURLToPath(new URL('../../../../workspace/orders', import.meta.url));

/** The throwaway copy of demo-shop's storefront, the front the editor opens. */
export const OPENED_FRONT = fileURLToPath(new URL('../../../../workspace/storefront', import.meta.url));

/** The storefront again, whose last run played every example row of anonymous-access but one, as a run of a few rows does. */
export const OPENED_FRONT_ONE_ROW_UNPLAYED = fileURLToPath(new URL('../../../../workspace/storefront-one-row-unplayed', import.meta.url));

/** The storefront again, where the assistant writes a definition the other scenarios of the front would read. */
export const OPENED_FRONT_DEFINITION_WRITTEN = fileURLToPath(new URL('../../../../workspace/storefront-definition-written', import.meta.url));

/** The throwaway copy of demo-shop's shipping, a service the events of orders trigger. */
export const OPENED_EVENTS_SERVICE = fileURLToPath(new URL('../../../../workspace/shipping', import.meta.url));

/** The throwaway copy of demo-shop's migration tutorial after init, which declares no system and no actor type. */
export const OPENED_TUTORIAL = fileURLToPath(new URL('../../../../workspace/tutorial', import.meta.url));

// Away from any node_modules a parent folder would lend them, which the folders of this repository hold.
export const UNSERVED_PROJECTS = join(tmpdir(), 'semantic-cucumber-ide-web', 'unserved');

export function libraryModules(): string {
  return join(libraryRepository(), 'node_modules');
}
