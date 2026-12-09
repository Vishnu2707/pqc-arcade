import { useEffect, useState } from 'react';

// KaTeX and its stylesheet load on first use, so pages without maths never pay for them
let katexP: Promise<typeof import('katex').default> | null = null;
const loadKatex = () => (katexP ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([k]) => k.default));

/** Renders a TeX string. Content is our own lesson text, never user input. */
export default function Tex({ tex, block }: { tex: string; block?: boolean }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    loadKatex().then((k) => live && setHtml(k.renderToString(tex, { throwOnError: false, displayMode: !!block, output: 'htmlAndMathml' })));
    return () => {
      live = false;
    };
  }, [tex, block]);
  if (!html) return <code className="text-[0.92em]">{tex}</code>;
  const Tag = block ? 'div' : 'span';
  return <Tag className={block ? 'my-2 overflow-x-auto' : ''} dangerouslySetInnerHTML={{ __html: html }} />;
}
