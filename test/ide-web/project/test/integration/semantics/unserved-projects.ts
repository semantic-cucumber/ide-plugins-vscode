import { symlink } from 'node:fs/promises';

import { libraryModules, UNSERVED_PROJECTS } from './places';

/** What `npm install` leaves in a project, without the network: the modules of the library's own worktree. */
export function installLibraryIn(project: string): Promise<void> {
  return symlink(libraryModules(), `${UNSERVED_PROJECTS}/${project}/node_modules`);
}
