#!/usr/bin/env node

/**
 * unique-filenames-fnc
 * Assert unique filenames across your project.
 *
 * Configuration via .unique-filenames-fnc.json or package.json under "unique-filenames-fnc".
 * See --help for full usage and configuration options.
 */

import {init}   from './lib/init.js';
import {scan}   from './lib/scan.js';
import {report} from './lib/report.js';

const {configs, root, warnMode} = init();
const findings                  = scan(configs, root);
report(findings, warnMode);
