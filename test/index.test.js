/**
 * Tests for unique-filenames-fnc.
 * Uses fixture folders to simulate duplicate and clean projects.
 */

import {execSync, spawnSync} from 'child_process';
import {writeFileSync} from 'fs';
import {join} from 'path';
import {fileURLToPath} from 'url';
import {dirname} from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const bin = join(__dirname, '..', 'index.js');
const fixturesDir = join(__dirname, 'fixtures');

let passed = 0;
let failed = 0;

function assert(description, fn) {
    try {
        fn();
        console.log(`  ✓ ${description}`);
        passed++;
    } catch (e) {
        console.error(`  ✗ ${description}`);
        console.error(`    ${e.message}`);
        failed++;
    }
}

function run(config, ...extraArgs) {
    const pkgPath = join(fixturesDir, '.unique-filenames-fnc.json');
    writeFileSync(pkgPath, JSON.stringify(config, null, 4));
    const args = [...extraArgs, '--config', pkgPath];
    const result = spawnSync('node', [bin, ...args], {encoding: 'utf8'});
    return {
        code:   result.status ?? 1,
        stdout: result.stdout ?? '',
        stderr: result.stderr ?? '',
    };
}

console.log('\nRunning tests...\n');

assert('detects duplicate filenames', () => {
    const result = run({folders: 'src', extensions: '.js'});
    if (result.code !== 1) throw new Error(`Expected exit code 1, got ${result.code}`);
});

assert('excludes by bare name glob', () => {
    const result = run({folders: 'src', extensions: '.js', exclude: '**/Button.js'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('excludes by folder glob', () => {
    const result = run({folders: 'src', extensions: '.js', exclude: 'src/lib/**'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('passes when no duplicates in specific folder', () => {
    const result = run({folders: 'src/components', extensions: '.js'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('supports array of configs', () => {
    const result = run([
        {folders: 'src/components', extensions: '.js'},
        {folders: 'src/lib', extensions: '.js'},
    ]);
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('supports wildcard folder', () => {
    const result = run({extensions: '.js', exclude: '**/Button.js'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('supports folder glob pattern', () => {
    const result = run({folders: 'src/components/**', extensions: '.js'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

// gitignore-specific semantics
assert('leading slash anchors to root', () => {
    const result = run({folders: 'src', extensions: '.js', exclude: '/src/lib'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('trailing slash matches directories only', () => {
    const result = run({folders: 'src', extensions: '.js', exclude: 'lib/'});
    if (result.code !== 0) throw new Error(`Expected exit code 0, got ${result.code}\n${result.stderr}`);
});

assert('--warn exits with code 0 even with duplicates', () => {
    const result = run({folders: 'src', extensions: '.js'}, '--warn');
    if (result.code !== 0) throw new Error(`Expected exit code 0 in warn mode, got ${result.code}`);
});

assert('--warn output contains warning symbol', () => {
    const result = run({folders: 'src', extensions: '.js'}, '--warn');
    if (!result.stderr.includes('⚠')) throw new Error('Expected ⚠ in warn mode output');
});

console.log(`\n${passed + failed} tests — ${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
