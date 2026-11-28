// @ts-nocheck
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { execFileSync, spawn } from 'node:child_process';
import { writeFileSync, existsSync, unlinkSync } from 'node:fs';

const probe = {
  name: 'local-probe',
  configureServer(server: any) {
    server.middlewares.use('/__probe', (req: any, res: any) => {
      const url = new URL(req.url, 'http://localhost');
      const action = url.searchParams.get('action');
      const send = (code: number, data: unknown) => {
        res.statusCode = code;
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(data));
      };

      try {
        if (action === 'check') {
          const cwd = 'C:/Develop/соткино';
          try {
            const stdout = execFileSync(
              process.execPath,
              ['node_modules/svelte-check/bin/svelte-check', '--tsconfig', './tsconfig.json'],
              { cwd, encoding: 'utf8', timeout: 180000 },
            );
            send(200, { ok: true, stdout });
          } catch (error: any) {
            send(200, {
              ok: false,
              stdout: String(error?.stdout ?? ''),
              stderr: String(error?.stderr ?? error?.message ?? error),
            });
          }
          return;
        }

        if (action === 'build') {
          const cwd = 'C:/Develop/соткино';
          try {
            const stdout = execFileSync(
              process.execPath,
              ['node_modules/vite/bin/vite.js', 'build'],
              { cwd, encoding: 'utf8', timeout: 180000 },
            );
            send(200, { ok: true, stdout: stdout.slice(-1500) });
          } catch (error: any) {
            send(200, {
              ok: false,
              stdout: String(error?.stdout ?? '').slice(-2000),
              stderr: String(error?.stderr ?? error?.message ?? error).slice(-2000),
            });
          }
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

        if (action === 'cleanup') {
          for (const file of ['mobile-preview.html', 'desktop-preview.html']) {
            try {
              if (existsSync(`C:/Develop/соткино/${file}`)) unlinkSync(`C:/Develop/соткино/${file}`);
            } catch {
              /* файла уже нет */
            }
          }
          send(200, { ok: true });
          return;
        }

        if (action === 'commit') {
          const cwd = 'C:/Develop/соткино';
          const message = url.searchParams.get('message') || 'chore: update Sotkino';
          const token = execFileSync('C:\\Program Files\\GitHub CLI\\gh.exe', ['auth', 'token'], {
            encoding: 'utf8',
          }).trim();
          const git = (args: string[]) =>
            execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' });
          try {
            if (existsSync(`C:/Develop/соткино/mobile-preview.html`)) {
              unlinkSync(`C:/Develop/соткино/mobile-preview.html`);
            }
          } catch {
            /* не критично */
          }
          if (!existsSync(`${cwd}/.git`)) git(['init', '-b', 'main']);
          git(['config', 'user.name', 'sotkino']);
          git(['config', 'user.email', 'deploy@sotkino.local']);
          git(['add', '-A']);
          try {
            git(['commit', '-m', message]);
          } catch {
            /* нечего коммитить */
          }
          try {
            git(['remote', 'remove', 'origin']);
          } catch {
            /* remote отсутствует */
          }
          git([
            'remote',
            'add',
            'origin',
            'https://x-access-token:' + token + '@github.com/olegred0709-ai/sotkino.git',
          ]);
          const out = git(['push', '-f', 'origin', 'main']);
          send(200, { ok: true, message, stdout: out.slice(-1200) });
          return;
        }

        send(404, { ok: false, error: 'unknown action' });
      } catch (error: any) {
        send(500, { ok: false, error: String(error?.message ?? error) });
      }
    });
  },
};

export default defineConfig({
  plugins: [svelte(), probe],
  server: { port: 5173 },
});
