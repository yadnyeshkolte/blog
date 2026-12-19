// Loaded only on posts with `mermaid: true`. Turns ```mermaid blocks into
// diagrams drawn in the blog's colours.
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';

for (const block of document.querySelectorAll('.prose .language-mermaid')) {
  const src = (block.querySelector('code') || block).textContent;
  const box = document.createElement('div');
  box.className = 'mermaid-box';
  const pre = document.createElement('pre');
  pre.className = 'mermaid';
  pre.textContent = src;
  box.append(pre);
  block.replaceWith(box);
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  securityLevel: 'strict',
  themeVariables: {
    darkMode: true,
    background: '#140611',
    primaryColor: '#27121f',
    primaryTextColor: '#f3eae4',
    primaryBorderColor: '#f27094',
    secondaryColor: '#1c0a17',
    tertiaryColor: '#1c0a17',
    lineColor: '#ae97a6',
    textColor: '#f3eae4',
    fontFamily: "'Anybody Variable', system-ui, sans-serif",
  },
});
await mermaid.run({ querySelector: '.mermaid-box pre.mermaid' });
