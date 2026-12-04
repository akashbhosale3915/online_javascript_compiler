import { useEffect, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import ShareRun from "./ShareRun";
import { useEditorContext } from "../hooks/useEditorContext";

const Output = () => {
  const {
    setOutput,
    completedRun,
    setCompletedRun,
    outputStatus,
    setOutputStatus,
    loading,
    output,
    lastRunMs,
  } = useEditorContext();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    setCopied(false);
    setCopyError("");
  }, [output]);

  useEffect(() => {
    if (!copied) return undefined;
    const timeout = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function handleCopyOutput() {
    setCopyError("");

    if (!navigator.clipboard?.writeText) {
      setCopyError("Clipboard access is unavailable in this browser.");
      return;
    }

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch (error) {
      setCopyError(
        `Unable to copy output: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  return (
    <section className="pane console-pane">
      <div className="pane-header console-header">
        <div className="console-title">
          <span className="console-led" />
          <h2>Console</h2>
        </div>
        <div className="pane-actions">
          <button
            className="tool-button"
            onClick={handleCopyOutput}
            disabled={loading || !output}
            aria-label={copied ? "Output copied" : "Copy output"}
            title={copied ? "Output copied" : "Copy output"}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <button
            className="tool-button clear-button"
            onClick={() => {
              setOutput("");
              setCompletedRun(null);
              setOutputStatus("output");
            }}
            disabled={loading}
            aria-label="Clear output"
            title="Clear console"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
        </div>
      </div>
      {completedRun && <ShareRun />}
      <div
        className={`console-body ${output ? "has-output" : ""}`}
        aria-live="polite"
      >
        {copyError && (
          <p className="console-copy-error" role="alert">
            {copyError}
          </p>
        )}
        {loading ? (
          <div className="console-running">
            <span className="run-spinner" />
            Executing JavaScript…
          </div>
        ) : output ? (
          <div
            className={`console-output-entry ${
              outputStatus === "error" ? "is-error" : ""
            }`}
            role={outputStatus === "error" ? "alert" : undefined}
          >
            <span className="console-output-kind" aria-hidden="true">
              {outputStatus === "error" ? "Error" : "Output"}
            </span>
            <pre className="console-output-text">{output}</pre>
          </div>
        ) : (
          <div className="console-empty">
            <div className="empty-glyph">&gt;_</div>
            <p className="empty-title">Your console is ready</p>
            <p className="empty-tip">
              Press <kbd>⌘ / Ctrl</kbd> + <kbd>Enter</kbd> to run, or add a{" "}
              <code>console.log()</code> to inspect values.
            </p>
          </div>
        )}
      </div>
      <div className="pane-footer console-footer">
        <span
          className={
            output && outputStatus === "error"
              ? "console-state is-error"
              : "console-state"
          }
        >
          <span className="status-dot" />
          {loading
            ? "Running"
            : output && outputStatus === "error"
              ? "Error"
              : "Ready"}
        </span>
        <span>
          {lastRunMs === null ? "No runs yet" : `Round trip · ${lastRunMs}ms`}
        </span>
      </div>
    </section>
  );
};

export default Output;
