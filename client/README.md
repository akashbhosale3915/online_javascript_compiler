# JavaScript Code Playground

A responsive JavaScript editor and output console built with React, Vite, Tailwind CSS, and CodeMirror 6.

## Development

```sh
npm install
npm run dev
```

Set `VITE_BACKEND_URL` in `client/.env` to the URL of the compiler API before running code. The editor supports JavaScript syntax highlighting, autocomplete with JavaScript snippets and local names, bracket matching and auto-closing, find/replace, parser diagnostics in the lint gutter, formatting, and `.js` file uploads. Persistent CodeMirror themes include Warm Paper, GitHub Light, and Solarized Light in light mode; One Dark, GitHub Dark, Dracula, Nord, and Tokyo Night in dark mode. Theme preferences are saved separately for each appearance mode. The workspace supports resizable side-by-side or stacked layouts.

## Production checks

```sh
npm run lint
npm run build
```

## Share a run with an MCP client

See [the debug run service](../server/debug-runs/README.md) for the optional local PostgreSQL and MCP setup.
