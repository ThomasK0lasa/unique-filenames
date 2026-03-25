/** Print CLI help text and exit. */
export function printHelp() {
    console.log(`
unique-filenames-fnc — assert unique filenames across your project

Usage:
  unique-filenames-fnc [options]

Options:
  --config <path>   Path to config file (default: .unique-filenames-fnc.json or package.json)
  --warn, -w        Report duplicates as warnings — exits with code 0 instead of 1
  --help, -h        Show this help message

Configuration (.unique-filenames-fnc.json or package.json under "unique-filenames-fnc"):
  Single object or array of objects, each with:
    folders     micromatch glob(s) for folders to scan — "src/**" or ["src", "electron"]
                  omit entirely to scan from project root
    extensions  file extension(s) to check e.g. ".js" or [".js", ".ts"]
    exclude     gitignore-style pattern(s) — "node_modules" or "**/index.js" or "/dist"

Exclude pattern semantics (gitignore spec):
  node_modules     no slash — matches anywhere at any depth
  /dist            leading slash — anchored to root only
  dist/            trailing slash — directories only
  *.d.ts           wildcard — any .d.ts file at current depth
  **\/index.js     double star — any index.js at any depth

Example (.unique-filenames-fnc.json):
  [
    {
      "folders": "src",
      "extensions": [".js", ".html", ".scss"],
      "exclude": ["node_modules", "dist", "**/index.js", "**/*.d.ts"]
    },
    {
      "folders": "electron/**",
      "extensions": ".ts",
      "exclude": ["node_modules", "**/index.ts", "**/*.d.ts"]
    }
  ]
`);
    process.exit(0);
}
