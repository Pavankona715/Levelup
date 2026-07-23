"use client";

// A syntax-highlighted code editor (CodeMirror) themed to the app's tokens.
// Supports SQL and JavaScript, line numbers, Tab-to-indent, ⌘/Ctrl+Enter to run,
// and exposes its view via ref so callers can read the current selection.
//
// IMPORTANT: extensions, basicSetup, theme and the change/update handlers are all
// kept stable across renders. If they changed identity each render, CodeMirror
// would reconfigure on every render → fire onUpdate → setState → re-render …
// an infinite loop that freezes the page.

import { forwardRef, useCallback, useMemo, useRef } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { sql, SQLite } from "@codemirror/lang-sql";
import { javascript } from "@codemirror/lang-javascript";
import { EditorView, keymap, type ViewUpdate } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

// Syntax colors, drawn from the design-system palette.
const highlight = HighlightStyle.define([
  { tag: t.keyword, color: "var(--lp-signal)", fontWeight: "600" },
  { tag: [t.string, t.special(t.string)], color: "var(--lp-teal)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--lp-orange)" },
  { tag: t.comment, color: "var(--lp-faint)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.labelName], color: "var(--lp-violet)" },
  { tag: t.propertyName, color: "var(--lp-violet)" },
  { tag: [t.typeName, t.className, t.definition(t.typeName)], color: "var(--lp-sky)" },
  { tag: t.operator, color: "var(--lp-muted)" },
  { tag: t.punctuation, color: "var(--lp-muted)" },
  { tag: t.variableName, color: "var(--lp-ink)" },
]);

const baseTheme = EditorView.theme(
  {
    "&": { backgroundColor: "var(--lp-bg)", color: "var(--lp-ink)", fontSize: "13px" },
    "&.cm-focused": { outline: "none" },
    ".cm-content": {
      fontFamily: "var(--font-mono), ui-monospace, monospace",
      padding: "12px 0",
      caretColor: "var(--lp-signal)",
    },
    ".cm-scroller": { fontFamily: "var(--font-mono), ui-monospace, monospace", lineHeight: "1.6" },
    ".cm-gutters": {
      backgroundColor: "var(--lp-bg-3)",
      color: "var(--lp-faint)",
      border: "none",
      fontFamily: "var(--font-mono), ui-monospace, monospace",
    },
    ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--lp-signal) 5%, transparent)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--lp-muted)" },
    ".cm-cursor": { borderLeftColor: "var(--lp-signal)" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
      backgroundColor: "color-mix(in srgb, var(--lp-signal) 20%, transparent)",
    },
    ".cm-matchingBracket": {
      backgroundColor: "color-mix(in srgb, var(--lp-signal) 15%, transparent)",
      outline: "none",
    },
  },
  { dark: false },
);

// Stable across all instances/renders.
const BASIC_SETUP = {
  lineNumbers: true,
  foldGutter: false,
  autocompletion: false,
  searchKeymap: false,
  highlightActiveLine: true,
  bracketMatching: true,
  closeBrackets: true,
  syntaxHighlighting: false,
} as const;

export const CodeEditor = forwardRef<
  ReactCodeMirrorRef,
  {
    value: string;
    onChange: (value: string) => void;
    language: "sql" | "javascript";
    onRun?: () => void;
    onCursor?: (line: number, col: number) => void;
    height?: string;
  }
>(function CodeEditor({ value, onChange, language, onRun, onCursor, height = "100%" }, ref) {
  // Route the (possibly new-each-render) callbacks through refs so the
  // extensions / handlers we hand to CodeMirror never change identity.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  const onCursorRef = useRef(onCursor);
  onCursorRef.current = onCursor;

  const extensions = useMemo(
    () => [
      language === "sql" ? sql({ dialect: SQLite }) : javascript(),
      syntaxHighlighting(highlight),
      keymap.of([
        {
          key: "Mod-Enter",
          preventDefault: true,
          run: () => (onRunRef.current ? (onRunRef.current(), true) : false),
        },
        indentWithTab,
      ]),
    ],
    [language],
  );

  const handleChange = useCallback((v: string) => onChangeRef.current(v), []);
  const handleUpdate = useCallback((vu: ViewUpdate) => {
    if (!onCursorRef.current) return;
    if (!vu.selectionSet && !vu.docChanged && !vu.focusChanged) return;
    const head = vu.state.selection.main.head;
    const line = vu.state.doc.lineAt(head);
    onCursorRef.current(line.number, head - line.from + 1);
  }, []);

  return (
    <CodeMirror
      ref={ref}
      value={value}
      height={height}
      theme={baseTheme}
      extensions={extensions}
      basicSetup={BASIC_SETUP}
      onChange={handleChange}
      onUpdate={handleUpdate}
    />
  );
});
