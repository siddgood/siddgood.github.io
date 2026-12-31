import katex from 'katex';
import { htmlToHast } from 'satteri';

// Turns $inline$ and $$display$$ math into KaTeX at build time, so pages need no math JavaScript.
const text = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(text).join(''));

const find = (node, tag) =>
  node.tagName === tag ? node : (node.children ?? []).map((child) => find(child, tag)).find(Boolean);

export const math = {
  name: 'katex-math',
  element: {
    filter: ['code', 'pre'],
    visit(node, ctx) {
      // Display math arrives as <pre><code>; replace the whole block, not just the code inside it.
      const code = node.tagName === 'pre' ? node.children[0] : node;
      const classes = [code?.properties?.className ?? []].flat();
      if (!classes.includes('language-math')) return;
      const displayMode = classes.includes('math-display');
      if (displayMode && node.tagName === 'code') return;
      const html = katex.renderToString(text(code), { displayMode, throwOnError: true });
      ctx.replaceNode(node, find(htmlToHast(html), 'body').children[0]);
    },
  },
};
