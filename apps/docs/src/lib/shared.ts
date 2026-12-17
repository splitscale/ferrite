export const appName = 'Ferrite';
export const docsRoute = '/docs';
export const blocksRoute = '/blocks';
export const viewRoute = '/view';
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const searchIndexUrl = `${basePath}/api/search`;
export const registryUrl = 'https://splitscale.github.io/ferrite/r';
export const registryNamespace = '@ferrite';
export const registrySetupPath = '/docs/installation#cli';
export const gitConfig = {
  user: 'splitscale',
  repo: 'ferrite',
  branch: 'main',
};
