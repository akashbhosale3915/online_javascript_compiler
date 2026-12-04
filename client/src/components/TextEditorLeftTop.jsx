import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  FileUp,
  Play,
  Sparkles,
} from "lucide-react";
import { useEditorContext } from "../hooks/useEditorContext";
import { validateFile } from "../utils";

async function formatJavaScript(source) {
  const [prettier, babelParser, estreePlugin] = await Promise.all([
    import("prettier/standalone"),
    import("prettier/plugins/babel"),
    import("prettier/plugins/estree"),
  ]);
  return prettier.format(source, {
    parser: "babel",
    semi: true,
    singleQuote: true,
    plugins: [babelParser, estreePlugin],
  });
}

const TextEditorLeftTop = () => {
  const {
    code,
    setCode,
    setLoading,
    setOutput,
    setOutputStatus,
    loading,
    fileName,
    setFileName,
    setLastRunMs,
    setCompletedRun,
  } = useEditorContext();
  const [copied, setCopied] = useState(false);
  const btnRef = useRef(null);
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform)
    ? "⌘ ↵"
    : "Ctrl ↵";

  async function handleFormatCode() {
    try {
      const formatted = await formatJavaScript(code);
      localStorage.setItem("code", formatted);
      setCode(formatted);
    } catch (error) {
      setOutputStatus("error");
      setOutput(`Unable to format code: ${error.message}`);
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch (error) {
      setOutputStatus("error");
      setOutput(`Unable to copy code: ${error.message}`);
    }
  }

  async function handleFile(event) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    if (!validateFile(selectedFile)) {
      window.alert("Only .js files allowed");
      event.target.value = "";
      return;
    }
    setFileName(selectedFile.name);
    setCode(await selectedFile.text());
  }

  const handleCompile = useCallback(async () => {
    if (!code || loading) return;

    setLoading(true);
    setOutput("");
    setCompletedRun(null);
    setOutputStatus("output");
    setLastRunMs(null);
    let requestStartedAt = null;
    try {
      const formatted = await formatJavaScript(code);
      setCode(formatted);
      localStorage.setItem("code", formatted);
      requestStartedAt = performance.now();
      const response = await fetch(import.meta.env.VITE_BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: formatted,
      });
      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }
      const json = await response.json();
      if (
        !json ||
        !["ok", "error"].includes(json.status) ||
        typeof json.message !== "string"
      ) {
        throw new Error("Compiler returned an invalid response.");
      }

      setOutputStatus(json.status === "error" ? "error" : "output");
      setOutput(json.message);
      setCompletedRun({ source: formatted, status: json.status, message: json.message });
    } catch (error) {
      setOutputStatus("error");
      setOutput(`Unable to run code: ${error.message}`);
    } finally {
      if (requestStartedAt !== null) {
        setLastRunMs(Math.round(performance.now() - requestStartedAt));
      }
      setLoading(false);
    }
  }, [
    code,
    loading,
    setCode,
    setCompletedRun,
    setLastRunMs,
    setLoading,
    setOutput,
    setOutputStatus,
  ]);

  useEffect(() => {
    function handleShortcut(event) {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        handleCompile();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [handleCompile]);

  useEffect(() => {
    if (!copied) return undefined;
    const timeout = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  return (
    <div className="pane-header">
      <div className="file-tab">
        <span className="file-type">JS</span>
        <span className="file-name max-w-40 truncate">{fileName}</span>
      </div>
      <div className="pane-actions">
        <input
          type="file"
          accept=".js,text/javascript"
          className="hidden"
          onChange={handleFile}
          ref={btnRef}
        />
        <button
          className="tool-button"
          onClick={handleFormatCode}
          title="Format code"
          aria-label="Format code"
        >
          <Sparkles size={15} />
        </button>
        <button
          className="tool-button hidden sm:inline-flex"
          onClick={handleCopyCode}
          title={copied ? "Copied" : "Copy code"}
          aria-label="Copy code"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>
        <button
          className="tool-button"
          onClick={() => btnRef.current?.click()}
          title="Upload a JavaScript file"
          aria-label="Upload a JavaScript file"
        >
          <FileUp size={15} />
        </button>
        <button
          className="btn-run"
          type="button"
          onClick={handleCompile}
          disabled={!code || loading}
          title={`Run code (${shortcut})`}
        >
          {loading ? (
            <span className="run-spinner" />
          ) : (
            <Play size={13} fill="currentColor" />
          )}
          <span>{loading ? "Running" : "Run"}</span>
          {!loading && <kbd>{shortcut}</kbd>}
        </button>
      </div>
    </div>
  );
};

export default TextEditorLeftTop;
