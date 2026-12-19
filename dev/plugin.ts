import { constants } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Connect, Plugin } from 'vite';
import { desk } from './desk.ts';

const TEAM_TEMPLATE = fileURLToPath(new URL('../src/config/team.json', import.meta.url));
const TEAM = fileURLToPath(new URL('../src/config/team.local.json', import.meta.url));

/** Keep changes to the development roster in an ignored file. */
export function saveTeam(password: string): Plugin {
  return {
    name: 'save-team',
    apply: 'serve',
    async configureServer(server) {
      try {
        await copyFile(TEAM_TEMPLATE, TEAM, constants.COPYFILE_EXCL);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
      const answer = desk(TEAM, password);
      server.middlewares.use(async (req, res, next) => {
        const path = /\/__(team|admin)$/.exec(req.url ?? '')?.[1];
        if (!path) return next();
        let body = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 2000) return req.destroy();
        }
        const { status, words, cookie } = await answer({ method: req.method ?? 'GET', path, type: req.headers['content-type'], cookie: req.headers.cookie, body });
        if (cookie) res.setHeader('Set-Cookie', cookie);
        res.statusCode = status;
        res.end(words);
      });
    },
  };
}

/** Local shortcut for the same demo that Pages serves under the project base. */
function demoShortcut(base: string): Connect.NextHandleFunction {
  return (req, res, next) => {
    const match = /^\/demo\/?(\?.*)?$/.exec(req.url ?? '');
    if (!match || base === '/') return next();
    res.writeHead(302, { Location: `${base}demo/${match[1] ?? ''}` });
    res.end();
  };
}

/** GitHub Pages needs a physical index for each path. */
export function projectPages(): Plugin {
  return {
    name: 'project-pages',
    configureServer(server) {
      server.middlewares.use(demoShortcut(server.config.base));
    },
    configurePreviewServer(server) {
      server.middlewares.use(demoShortcut(server.config.base));
    },
    async writeBundle({ dir }) {
      for (const route of ['admin', 'demo']) {
        await mkdir(`${dir}/${route}`, { recursive: true });
        await copyFile(`${dir}/index.html`, `${dir}/${route}/index.html`);
      }
    },
  };
}
