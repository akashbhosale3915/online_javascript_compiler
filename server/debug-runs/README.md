# Share a JavaScript run with an MCP client

The IDE runs JavaScript through its existing compiler API. **Share Run** saves the exact source submitted to the compiler and the returned console result to PostgreSQL. The local MCP server reads that snapshot through `get_run`.

## Local setup

Use Node.js 22 or later.

1. Create a PostgreSQL database named `online_js` and apply `schema.sql` with `psql` or a database client.
2. Copy `.env.example` to `.env` in this directory and set `DATABASE_URL` for your database. Set `CLIENT_ORIGIN` to the exact origin where your local Vite client runs.
3. Run `npm ci` and `npm start` from this directory.
4. In `client/.env`, keep your existing `VITE_BACKEND_URL` and add `VITE_DEBUG_RUNS_URL=http://127.0.0.1:9010/debug-runs`. Restart the Vite client.
5. Add the following configuration in a local MCP client. Replace both placeholder paths with absolute paths to your local checkout. On Windows, use forward slashes or escape backslashes in JSON.

```json
{
  "mcpServers": {
    "online-js-debug-runs": {
      "command": "node",
      "args": [
        "--env-file=/absolute/path/server/debug-runs/.env",
        "/absolute/path/server/debug-runs/mcp.mjs"
      ]
    }
  }
}
```

Run a snippet with a runtime error, select **Share Run**, and copy the ID. Ask your MCP client “Why did run `<id>` fail?” The tool reads the original run even if you have since edited the editor contents.

The HTTP service binds to loopback for a local demo. A hosted version needs authentication, per-user authorization, and a retention policy for shared source and logs. Treat shared run IDs as private. To remove personal demo data, delete the corresponding rows from `debug_runs`.
