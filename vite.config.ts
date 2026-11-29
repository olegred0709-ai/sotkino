// @ts-nocheck
// probe build helper
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { execFileSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const cwd = 'C:/Develop/соткино';

const probe = {
  name: 'sotkino-probe',
  configureServer(server: any) {
    server.middlewares.use('/__probe', (_req: any, res: any) => {
      const url = new URL(_req.url ?? '/', 'http://localhost');
      const action = url.searchParams.get('action') ?? 'status';
      const send = (status: number, data: unknown) => {
        res.statusCode = status;
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(data));
      };
      const run = (cmd: string, args: string[], useShell = true) => {
        try {
          const output = execFileSync(cmd, args, {
            cwd,
            encoding: 'utf8',
            stdio: 'pipe',
            shell: useShell,
            maxBuffer: 20 * 1024 * 1024,
          });
          return { ok: true, code: 0, output };
        } catch (error) {
          const e = error as { status?: number; stdout?: string; stderr?: string };
          return {
            ok: false,
            code: e.status ?? 1,
            output: `${e.stdout ?? ''}${e.stderr ?? ''}`,
          };
        }
      };

      if (action === 'check') {
        send(200, run('npx.cmd', ['svelte-check', '--output', 'human']));
        return;
      }
      if (action === 'build') {
        send(200, run('npx.cmd', ['vite', 'build']));
        return;
      }
      if (action === 'source') {
        send(
          200,
          run(process.execPath, ['C:/Develop/sotkino-delivery/push-source.mjs'], false),
        );
        return;
      }
      if (action === 'deploy') {
        writeFileSync(
          'C:/Develop/sotkino-delivery/gh-status.json',
          JSON.stringify({ stage: 'starting' }),
        );
        const child = spawn(
          process.execPath,
          ['C:/Develop/sotkino-delivery/deploy-github.mjs'],
          { detached: true, stdio: 'ignore' },
        );
        child.unref();
        send(200, { ok: true, message: 'deploy scheduled' });
        return;
      }
      send(404, { ok: false, error: 'unknown action' });
    });
  },
};

export default defineConfig({
  plugins: [svelte(), probe],
  server: { port: 5173 },
});
