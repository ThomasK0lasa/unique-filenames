/**
 * Print findings and exit with appropriate code.
 * :param findings: array of { label, duplicates } from scan()
 * :param warnMode: if true, exit 0 even when duplicates found
 */
export function report(findings, warnMode) {
    const log       = warnMode ? console.warn : console.error;
    const prefix    = warnMode ? '⚠' : '✗';
    const totalDups = findings.reduce((sum, f) => sum + f.duplicates.length, 0);

    for (const {label, duplicates} of findings) {
        if (duplicates.length === 0) continue;
        log(`\n${prefix} [${label}] — ${duplicates.length} duplicate(s):\n`);
        for (const [name, paths] of duplicates) {
            log(`  ${name}`);
            for (const p of paths) {
                log(`    ${p}`);
            }
        }
    }

    if (totalDups === 0) {
        console.log('✓ No duplicate file names found.');
        process.exit(0);
    } else if (warnMode) {
        console.warn(`\n⚠ ${totalDups} duplicate filename(s) found — running in warn mode, not failing.`);
        process.exit(0);
    } else {
        process.exit(1);
    }
}
