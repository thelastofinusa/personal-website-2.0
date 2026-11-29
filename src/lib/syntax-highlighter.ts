import { PrismLight } from "react-syntax-highlighter";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import batch from "react-syntax-highlighter/dist/esm/languages/prism/batch";
import csharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import php from "react-syntax-highlighter/dist/esm/languages/prism/php";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import ruby from "react-syntax-highlighter/dist/esm/languages/prism/ruby";
import sass from "react-syntax-highlighter/dist/esm/languages/prism/sass";
import scss from "react-syntax-highlighter/dist/esm/languages/prism/scss";
import sql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import yaml from "react-syntax-highlighter/dist/esm/languages/prism/yaml";

/**
 * Prism "light" build: ships only the grammars below instead of every
 * language. The keys are the values Sanity's code input can store
 * (`SUPPORTED_LANGUAGES` in @sanity/code-input) plus a few common aliases.
 * `groq` and `text` have no Prism grammar and render as plain text.
 */
const LANGUAGES = {
  bash,
  batch,
  batchfile: batch,
  csharp,
  css,
  go,
  golang: go,
  html: markup,
  java,
  javascript,
  json,
  jsx,
  markdown,
  markup,
  mysql: sql,
  php,
  python,
  ruby,
  sass,
  scss,
  sh: bash,
  sql,
  tsx,
  typescript,
  xml: markup,
  yaml,
};

for (const [name, grammar] of Object.entries(LANGUAGES)) {
  PrismLight.registerLanguage(name, grammar);
}

export { PrismLight as SyntaxHighlighter };
