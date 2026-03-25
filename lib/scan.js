import {readdirSync, statSync, existsSync} from 'fs';
import {join, extname, basename, relative} from 'path';
import ignore     from 'ignore';
import micromatch from 'micromatch';
import {toArray}  from './utils.js';

/**
 * Collect all subdirectories matching micromatch folder globs.
 * Null folderGlobs means scan from root.
 * :param root: absolute project root
 * :param folderGlobs: micromatch patterns or null
 * :returns: array of unique absolute paths to scan
 */
function resolveFolders(root, folderGlobs) {
    if (!folderGlobs) return [root];

    const allDirs = [];

    function collectDirs(dir) {
        let entries;
        try {
            entries = readdirSync(dir);
        } catch {
            return;
        }
        for (const entry of entries) {
            const full = join(dir, entry);
            let stat;
            try {
                stat = statSync(full);
            } catch {
                continue;
            }
            if (stat.isDirectory()) {
                allDirs.push(full);
                collectDirs(full);
            }
        }
    }

    collectDirs(root);

    const matched = new Set();

    for (const dir of allDirs) {
        const rel = relative(root, dir).replace(/\\/g, '/');
        if (micromatch.isMatch(rel, folderGlobs)) matched.add(dir);
    }

    for (const glob of folderGlobs) {
        if (!glob.includes('*')) {
            const abs = join(root, glob);
            if (existsSync(abs)) matched.add(abs);
        }
    }

    return [...matched];
}

/**
 * Recursively walk a directory collecting files matching extensions.
 * Uses gitignore semantics for exclusion via the ignore package.
 * :param dir: absolute path to walk
 * :param extensions: file extensions to include
 * :param ig: ignore instance for exclusion checks
 * :param root: project root for relative path calculation
 * :param results: accumulator — map of filename → [relative paths]
 */
function walk(dir, extensions, ig, root, results) {
    let entries;
    try {
        entries = readdirSync(dir);
    } catch {
        return;
    }

    for (const entry of entries) {
        const full = join(dir, entry);
        const rel  = relative(root, full).replace(/\\/g, '/');

        if (ig.ignores(rel)) continue;

        let stat;
        try {
            stat = statSync(full);
        } catch {
            continue;
        }

        if (stat.isDirectory()) {
            walk(full, extensions, ig, root, results);
        } else if (extensions.includes(extname(entry))) {
            const name = basename(entry);
            if (!results.has(name)) results.set(name, []);
            results.get(name).push(rel);
        }
    }
}

/**
 * Run all scan configs and collect duplicate filenames.
 * :param configs: array of config objects
 * :param root: project root path
 * :returns: array of { label, duplicates } per config
 */
export function scan(configs, root) {
    const findings = [];

    for (const config of configs) {
        const folderGlobs = config.folders != null ? toArray(config.folders) : null;
        const extensions  = toArray(config.extensions ?? ['.js', '.ts']);
        const ig          = ignore().add(toArray(config.exclude ?? []));
        const results     = new Map();
        const dirs        = resolveFolders(root, folderGlobs);

        for (const dir of dirs) {
            walk(dir, extensions, ig, root, results);
        }

        for (const [name, paths] of results) {
            results.set(name, [...new Set(paths)]);
        }

        const duplicates = [...results.entries()].filter(([, paths]) => paths.length > 1);
        const label      = folderGlobs ? folderGlobs.join(', ') : '(root)';

        findings.push({label, duplicates});
    }

    return findings;
}
