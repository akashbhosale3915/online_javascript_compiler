import { useState } from "react";
import { useEditorContext } from "../hooks/useEditorContext";

const debugRunsUrl = import.meta.env.VITE_DEBUG_RUNS_URL;

export default function ShareRun() {
  const { completedRun } = useEditorContext();
  const [sharing, setSharing] = useState(false);
  const [runId, setRunId] = useState("");
  const [error, setError] = useState("");

  if (!debugRunsUrl) return null;

  async function shareRun() {
    setSharing(true);
    setError("");

    try {
      const response = await fetch(debugRunsUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(completedRun),
      });
      if (response.status === 413) {
        throw new Error("This run is too large to share.");
      }
      if (!response.ok) {
        throw new Error("Could not save this run. Check that the debug service is available.");
      }

      const result = await response.json();
      if (typeof result.runId !== "string" || !result.runId) {
        throw new Error("The debug service did not return a run ID.");
      }
      setRunId(result.runId);
    } catch (error) {
      setError(error instanceof TypeError ? "Could not connect to the debug service." : error.message);
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 px-3 py-2">
      {runId ? (
        <div className="flex flex-wrap items-center gap-2" role="status">
          <label htmlFor="shared-run-id">Shared run ID</label>
          <input
            className="min-w-0 w-full max-w-84 rounded border bg-transparent px-2 py-1 font-mono"
            id="shared-run-id"
            onFocus={(event) => event.currentTarget.select()}
            readOnly
            value={runId}
          />
        </div>
      ) : (
        <button className="tool-button" type="button" disabled={sharing} onClick={shareRun}>
          {sharing ? "Sharing…" : "Share Run"}
        </button>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
