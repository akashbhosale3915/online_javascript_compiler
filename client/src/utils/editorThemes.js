import { oneDark } from "@codemirror/theme-one-dark";
import { dracula } from "@uiw/codemirror-theme-dracula";
import { githubDark, githubLight } from "@uiw/codemirror-theme-github";
import { nord } from "@uiw/codemirror-theme-nord";
import { solarizedLight } from "@uiw/codemirror-theme-solarized/light";
import { tokyoNight } from "@uiw/codemirror-theme-tokyo-night";

export const editorThemeOptions = {
  light: [
    { value: "warm-paper", label: "Warm Paper" },
    { value: "github-light", label: "GitHub Light" },
    { value: "solarized-light", label: "Solarized Light" },
  ],
  dark: [
    { value: "one-dark", label: "One Dark" },
    { value: "github-dark", label: "GitHub Dark" },
    { value: "dracula", label: "Dracula" },
    { value: "nord", label: "Nord" },
    { value: "tokyo-night", label: "Tokyo Night" },
  ],
};

export const editorThemeExtensions = {
  "warm-paper": solarizedLight,
  "github-light": githubLight,
  "solarized-light": solarizedLight,
  "one-dark": oneDark,
  "github-dark": githubDark,
  dracula,
  nord,
  "tokyo-night": tokyoNight,
};
