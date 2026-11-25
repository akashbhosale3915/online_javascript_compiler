import {
  Braces,
  Columns2,
  Download,
  Moon,
  Palette,
  Rows2,
  Sun,
} from "lucide-react";
import { useEditorContext } from "../hooks/useEditorContext";
import { editorThemeOptions } from "../utils/editorThemes";

const Header = () => {
  const {
    activeEditorTheme,
    code,
    dark,
    fileName,
    layout,
    setActiveEditorTheme,
    setDark,
    setLayout,
  } = useEditorContext();
  const themeOptions = editorThemeOptions[dark ? "dark" : "light"];

  function handleExport() {
    const url = URL.createObjectURL(
      new Blob([code], { type: "text/javascript" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName.endsWith(".js") ? fileName : `${fileName}.js`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-mark">
          <Braces size={17} strokeWidth={2.2} />
        </div>
        <span className="brand-name">Code Playground</span>
        <span className="runtime-pill">DroidTech</span>
      </div>

      <div className="topbar-actions">
        <button
          className="icon-button"
          onClick={() => setDark(!dark)}
          title={`Switch to ${dark ? "light" : "dark"} mode`}
          aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <div
          className="layout-switcher"
          role="group"
          aria-label="Workspace layout"
        >
          <button
            className={
              layout === "side" ? "layout-option active" : "layout-option"
            }
            onClick={() => setLayout("side")}
            title="Side-by-side layout"
            aria-label="Side-by-side layout"
            aria-pressed={layout === "side"}
          >
            <Columns2 size={15} />
          </button>
          <button
            className={
              layout === "stacked" ? "layout-option active" : "layout-option"
            }
            onClick={() => setLayout("stacked")}
            title="Stacked layout"
            aria-label="Stacked layout"
            aria-pressed={layout === "stacked"}
          >
            <Rows2 size={15} />
          </button>
        </div>
        <label className="editor-theme-control">
          <Palette size={14} aria-hidden="true" />
          <span className="editor-theme-label">Theme</span>
          <select
            className="editor-theme-select"
            value={activeEditorTheme}
            onChange={(event) => setActiveEditorTheme(event.target.value)}
            aria-label={`Editor color theme (${dark ? "dark" : "light"} mode)`}
            title="Choose editor color theme"
          >
            {themeOptions.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="action-button"
          onClick={handleExport}
          title="Export JavaScript file"
          aria-label="Export JavaScript file"
        >
          <Download size={15} />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
