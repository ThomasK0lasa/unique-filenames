import {existsSync} from 'fs';
import {join, resolve, dirname} from 'path';
import {loadConfig} from './utils.js';
import {printHelp}  from './help.js';

/**
 * Parse CLI args, locate and load config, return configs and root path.
 * :returns: { configs: object[], root: string, warnMode: boolean }
 */
export function init() {
    const args      = process.argv.slice(2);
    const warnMode  = args.includes('--warn') || args.includes('-w');
    const configIdx = args.indexOf('--config');

    if (args.includes('--help') || args.includes('-h')) {
        printHelp();
    }

    let root      = process.cwd();
    let rawConfig = null;

    const configPath = configIdx !== -1 ? resolve(args[configIdx + 1]) : null;

    if (configPath) {
        root = dirname(configPath);
        const content = loadConfig(configPath);
        if (!content) {
            console.error(`✗ Config file not found: ${configPath}`);
            process.exit(1);
        }
        rawConfig = content['unique-filenames-fnc'] ?? content;
    }

    if (!rawConfig) {
        const dotConfig = join(root, '.unique-filenames-fnc.json');
        const pkgConfig = join(root, 'package.json');

        if (existsSync(dotConfig)) {
            const content = loadConfig(dotConfig);
            rawConfig = content['unique-filenames-fnc'] ?? content;
        } else if (existsSync(pkgConfig)) {
            const content = loadConfig(pkgConfig);
            rawConfig = content['unique-filenames-fnc'] ?? null;
        }
    }

    if (!rawConfig) {
        console.error('✗ No "unique-filenames-fnc" config found.');
        console.error('  Add .unique-filenames-fnc.json or "unique-filenames-fnc" key in package.json.');
        console.error('  See --help for configuration instructions.');
        process.exit(1);
    }

    const configs = Array.isArray(rawConfig) ? rawConfig : [rawConfig];
    return {configs, root, warnMode};
}
