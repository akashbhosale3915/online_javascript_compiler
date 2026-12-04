import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { createRunStore } from "./store.mjs";

const store = createRunStore(process.env.DATABASE_URL);
const server = new McpServer({ name: "online-js-debug-runs", version: "1.0.0" });

server.registerTool("get_run", {
  description: "Read the JavaScript source and console result for a run explicitly shared from the IDE.",
  inputSchema: { runId: z.string().uuid() },
  annotations: { readOnlyHint: true },
}, async ({ runId }) => {
  try {
    const run = await store.getRun(runId);
    if (!run) {
      return { isError: true, content: [{ type: "text", text: "No shared run found for this ID." }] };
    }
    return { content: [{ type: "text", text: JSON.stringify(run) }] };
  } catch (error) {
    console.error("Run could not be retrieved:", error.code ?? error.name);
    return { isError: true, content: [{ type: "text", text: "Could not retrieve the shared run." }] };
  }
});

await server.connect(new StdioServerTransport());
