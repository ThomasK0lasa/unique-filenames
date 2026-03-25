import {existsSync, readFileSync} from 'fs';

/**
 * Wrap a single string or array of strings into an array.
 * :param val: string, array of strings, or null/undefined
 * :returns: array of strings
 */
export const toArray = (val) => (val == null ? [] : Array.isArray(val) ? val : [val]);

/**
 * Parse and return JSON from a file path.
 * :param configPath: absolute path to JSON file
 * :returns: parsed object or null if file not found
 */
export function loadConfig(configPath) {
    if (!existsSync(configPath)) return null;
    return JSON.parse(readFileSync(configPath, 'utf8'));
}
