import { globalCss } from "@/lib/style/css"
import { tokenDeclarations } from "@/lib/style/tokens"

export const GlobalStyle = globalCss(
  "base",
  `
  *, *::before, *::after { box-sizing: border-box; }
  * { margin: 0; }
  :root {
    ${tokenDeclarations()}
    color-scheme: light;
  }
  html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scroll-padding-top: 7.5rem; }
  body {
    background: var(--color-bg);
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: 1rem;
    line-height: 1.8;
    letter-spacing: 0.04em;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    font-feature-settings: "palt" 0;
    overflow-wrap: anywhere;
  }
  img, svg { display: block; max-width: 100%; }
  input, button, textarea, select { font: inherit; color: inherit; }
  a { color: var(--color-accent); text-underline-offset: 0.2em; }
  a:hover { text-decoration-thickness: 2px; }
  :focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; border-radius: 2px; }
  h1, h2, h3, h4 { line-height: 1.5; font-weight: 700; }
  .la-serif { font-family: var(--font-serif); font-weight: 600; letter-spacing: 0.06em; }
  .la-en { font-family: var(--font-en); font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
  .la-visually-hidden {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  .la-skip-link {
    position: absolute; left: 0.5rem; top: -3rem; z-index: 10;
    background: var(--color-surface); padding: 0.5rem 1rem; border-radius: var(--radius);
  }
  .la-skip-link:focus { top: 0.5rem; }
`
)
