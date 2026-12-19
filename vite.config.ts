import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { projectPages, saveTeam } from './dev/plugin.ts';

export default defineConfig(({ mode }) => {
  const { ADMIN_PASSWORD = '' } = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'ADMIN_');
  // GitHub Pages serves the site from /<repo-name>/.
  return { base: '/periodic-table/', plugins: [saveTeam(ADMIN_PASSWORD), projectPages()] };
});
