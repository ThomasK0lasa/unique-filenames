#!/usr/bin/env node

/**
 * unique-filenames
 * Assert unique filenames across your project.
 *
 * Configuration via .unique-filenames.json or package.json under "unique-filenames".
 * See --help for full usage and configuration options.
 */

import {init}   from './lib/init.js';
import {scan}   from './lib/scan.js';
import {report} from './lib/report.js';

const {configs, root, warnMode} = init();
const findings                  = scan(configs, root);
report(findings, warnMode);
