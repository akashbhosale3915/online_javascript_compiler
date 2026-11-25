import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { foldGutter, syntaxTree } from "@codemirror/language";
import { lintGutter, linter } from "@codemirror/lint";
import { EditorView } from "@codemirror/view";
import { useCallback, useRef } from "react";
import { useEditorContext } from "../hooks/useEditorContext";
import { editorThemeExtensions } from "../utils/editorThemes";

const javascriptSyntaxLinter = linter(
  (view) => {
    const diagnostics = [];

    syntaxTree(view.state).iterate({
      enter(node) {
        if (node.type.isError) {
          diagnostics.push({
            from: node.from,
            to: node.to,
            severity: "error",
            message: "Unexpected or incomplete JavaScript syntax.",
            source: "JavaScript parser",
          });
        }
      },
    });

    return diagnostics;
  },
  { delay: 500 },
);

function createFoldMarker(open) {
  const marker = document.createElement("span");
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

  marker.className = "cm-fold-marker";
  marker.title = open ? "Collapse code" : "Expand code";
  marker.setAttribute("aria-label", marker.title);
  icon.setAttribute("viewBox", "0 0 16 16");
  icon.setAttribute("width", "14");
  icon.setAttribute("height", "14");
  icon.setAttribute("aria-hidden", "true");
  path.setAttribute("d", open ? "M4 6l4 4 4-4" : "M6 4l4 4-4 4");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("stroke-width", "1.6");
  icon.append(path);
  marker.append(icon);

  return marker;
}

const lightSurface = EditorView.theme(
  {
    "&": {
      color: "var(--text-primary)",
      backgroundColor: "var(--bg-surface)",
    },
    ".cm-scroller": { backgroundColor: "var(--bg-surface)" },
    ".cm-gutters": {
      backgroundColor: "var(--bg-surface)",
      color: "var(--text-muted)",
    },
    ".cm-activeLine": { backgroundColor: "rgba(91, 69, 212, 0.045)" },
    ".cm-activeLineGutter": { backgroundColor: "var(--bg-elevated)" },
    ".cm-cursor": { borderLeftColor: "var(--accent)" },
  },
  { dark: false },
);

const darkSurface = EditorView.theme(
  {
    "&": {
      color: "var(--text-primary)",
      backgroundColor: "var(--bg-surface)",
    },
    ".cm-scroller": { backgroundColor: "var(--bg-surface)" },
    ".cm-gutters": {
      backgroundColor: "var(--bg-surface)",
      color: "var(--text-muted)",
    },
    ".cm-activeLine": { backgroundColor: "var(--bg-elevated)" },
    ".cm-activeLineGutter": { backgroundColor: "var(--bg-elevated)" },
    ".cm-cursor": { borderLeftColor: "var(--accent)" },
  },
  { dark: true },
);

const Editor = () => {
  const { dark, activeEditorTheme, setCode, code, setCursor } =
    useEditorContext();
  const cursorRef = useRef({ line: 1, column: 1 });
  const handleUpdate = useCallback(
    (update) => {
      const head = update.state.selection.main.head;
      const line = update.state.doc.lineAt(head);
      const nextCursor = { line: line.number, column: head - line.from + 1 };
      if (
        cursorRef.current.line === nextCursor.line &&
        cursorRef.current.column === nextCursor.column
      ) {
        return;
      }
      cursorRef.current = nextCursor;
      setCursor(nextCursor);
    },
    [setCursor],
  );

  return (
    <CodeMirror
      className="code-editor h-full"
      value={code}
      height="100%"
      theme={
        dark
          ? [editorThemeExtensions[activeEditorTheme], darkSurface]
          : [editorThemeExtensions[activeEditorTheme], lightSurface]
      }
      extensions={[
        javascript(),
        EditorView.lineWrapping,
        foldGutter({ markerDOM: createFoldMarker }),
        lintGutter(),
        javascriptSyntaxLinter,
      ]}
      onChange={setCode}
      onUpdate={handleUpdate}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: true,
        tabSize: 2,
        bracketMatching: true,
        closeBrackets: true,
        autocompletion: true,
        searchKeymap: true,
        highlightSelectionMatches: true,
        lintKeymap: true,
      }}
    />
  );
};

export default Editor;
