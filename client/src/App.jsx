import { useRef } from "react";
import Editor from "./components/Editor";
import Header from "./components/Header";
import TextEditorLeftTop from "./components/TextEditorLeftTop";
import Output from "./components/Output";
import { useEditorContext } from "./hooks/useEditorContext";

const App = () => {
  const { code, cursor, layout, lastRunMs, setSplitSize, splitSize } =
    useEditorContext();
  const workspaceRef = useRef(null);

  function resizeWorkspace(event) {
    if (!workspaceRef.current) return;
    const bounds = workspaceRef.current.getBoundingClientRect();
    const position =
      layout === "side"
        ? (event.clientX - bounds.left) / bounds.width
        : (event.clientY - bounds.top) / bounds.height;
    setSplitSize(Math.min(75, Math.max(25, Math.round(position * 100))));
  }

  return (
    <div className="playground-shell">
      <Header />
      <main
        ref={workspaceRef}
        className="workspace-grid"
        data-layout={layout}
        style={{ "--split-size": `${splitSize}%` }}
      >
        <section className="pane editor-pane">
          <TextEditorLeftTop />
          <div className="min-h-0 flex-1">
            <Editor />
          </div>
          <footer className="pane-footer">
            <span>
              Ln {cursor.line}, Col {cursor.column} <span className="footer-dot">·</span>{" "}
              {code.split("\n").length} lines
            </span>
            <span className="footer-runtime">
              <span className="status-dot" />
              Node/V8 Ready <span className="footer-dot">·</span>{" "}
              {lastRunMs === null ? "0ms" : `${lastRunMs}ms`}
            </span>
          </footer>
        </section>
        <div
          className="resizer"
          role="separator"
          aria-label="Resize editor and console"
          aria-orientation={layout === "side" ? "vertical" : "horizontal"}
          aria-valuemin={25}
          aria-valuemax={75}
          aria-valuenow={splitSize}
          tabIndex={0}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            event.preventDefault();
          }}
          onPointerMove={(event) => {
            if (event.buttons !== 1) return;
            resizeWorkspace(event);
          }}
          onKeyDown={(event) => {
            const decreaseKey = layout === "side" ? "ArrowLeft" : "ArrowUp";
            const increaseKey = layout === "side" ? "ArrowRight" : "ArrowDown";
            if (event.key !== decreaseKey && event.key !== increaseKey) return;
            event.preventDefault();
            const direction = event.key === increaseKey ? 2 : -2;
            setSplitSize(Math.min(75, Math.max(25, splitSize + direction)));
          }}
        />
        <Output />
      </main>
    </div>
  );
};

export default App;
