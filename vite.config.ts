import { defineConfig } from 'vite';
import { projectPages, saveTeam } from './dev/plugin.ts';

// GitHub Pages serves the site from /<repo-name>/.
export default defineConfig({ base: '/periodic-table/', plugins: [saveTeam(), projectPages()] });
