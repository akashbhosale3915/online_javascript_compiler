import { createContext, useEffect, useState } from "react";
import { editorThemeOptions } from "../utils/editorThemes";

export const EditorContext = createContext(undefined);

function getSavedEditorTheme(mode) {
  const savedTheme = localStorage.getItem(`editorTheme.${mode}`);
  return editorThemeOptions[mode].some((option) => option.value === savedTheme)
    ? savedTheme
    : editorThemeOptions[mode][0].value;
}

export default function EditorContextProvider({ children }) {
  const [code, setCode] = useState(() => localStorage.getItem("code") ?? "");
  const [output, setOutput] = useState("");
  const [completedRun, setCompletedRun] = useState(null);
  const [outputStatus, setOutputStatus] = useState("output");
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme
      ? savedTheme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [layout, setLayout] = useState(() =>
    localStorage.getItem("layout") === "stacked" ? "stacked" : "side",
  );
  const [splitSize, setSplitSize] = useState(() =>
    Math.min(75, Math.max(25, Number(localStorage.getItem("splitSize")) || 50)),
  );
  const [fileName, setFileName] = useState("index.js");
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const [lastRunMs, setLastRunMs] = useState(null);
  const [lightEditorTheme, setLightEditorTheme] = useState(() =>
    getSavedEditorTheme("light"),
  );
  const [darkEditorTheme, setDarkEditorTheme] = useState(() =>
    getSavedEditorTheme("dark"),
  );
  const activeEditorTheme = dark ? darkEditorTheme : lightEditorTheme;
  const setActiveEditorTheme = dark ? setDarkEditorTheme : setLightEditorTheme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.removeProperty("background-color");
    root.style.removeProperty("color-scheme");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.editorTheme = activeEditorTheme;
  }, [activeEditorTheme]);

  useEffect(() => {
    localStorage.setItem("editorTheme.light", lightEditorTheme);
  }, [lightEditorTheme]);

  useEffect(() => {
    localStorage.setItem("editorTheme.dark", darkEditorTheme);
  }, [darkEditorTheme]);

  useEffect(() => {
    localStorage.setItem("layout", layout);
  }, [layout]);

  useEffect(() => {
    localStorage.setItem("splitSize", String(splitSize));
  }, [splitSize]);

  const value = {
    code,
    setCode,
    output,
    setOutput,
    completedRun,
    setCompletedRun,
    outputStatus,
    setOutputStatus,
    loading,
    setLoading,
    dark,
    setDark,
    activeEditorTheme,
    setActiveEditorTheme,
    layout,
    setLayout,
    splitSize,
    setSplitSize,
    fileName,
    setFileName,
    cursor,
    setCursor,
    lastRunMs,
    setLastRunMs,
  };

  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}
