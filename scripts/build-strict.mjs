// Runs `astro build` and fails when the output contains a warning, so the site always builds
// cleanly. The full build log is still printed as it runs.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
const WARNING = /\[warn(?:ing)?\]|\bwarning:|^\s*\(!\)/i;
// eslint-disable-next-line no-control-regex -- strips the colour codes from Astro's log lines
const ANSI = /\u001b\[[0-9;]*m/g;

const child = spawn(process.execPath, [astro, 'build'], {
  stdio: ['inherit', 'pipe', 'pipe'],
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});

const warnings = [];
for (const stream of [child.stdout, child.stderr]) {
  stream.setEncoding('utf8');
  let buffered = '';
  stream.on('data', (chunk) => {
    process.stdout.write(chunk);
    buffered += chunk;
    const lines = buffered.split('\n');
    buffered = lines.pop() ?? '';
    for (const line of lines) {
      if (WARNING.test(line.replace(ANSI, ''))) {
        warnings.push(line.trim());
      }
    }
  });
}

child.on('close', (code) => {
  if (code !== 0) {
    process.exit(code ?? 1);
  }
  if (warnings.length > 0) {
    console.error(`\nThe build printed ${warnings.length} warning(s); fix them first:`);
    for (const warning of warnings) {
      console.error(`  ${warning}`);
    }
    process.exit(1);
  }
});
