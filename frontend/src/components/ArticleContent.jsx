import { useState } from 'react';
import Icon from './ui/Icon';
import { parseBlocks } from '../utils/content';

const CodeBlock = ({ lang, text, copyLabel, copiedLabel }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Pano izni yoksa sessizce geç
    }
  };

  return (
    <div className="border border-outline-variant bg-[#0a0e14] my-6">
      <div className="bg-surface-container-low px-4 py-2 border-b border-outline-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="w-2.5 h-2.5 bg-outline-variant"></span>
          <span className="font-mono text-label-mono-xs text-brand-accent tracking-wider uppercase">{lang || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 min-h-9 px-2 font-mono text-label-mono-xs text-on-surface-variant hover:text-brand-accent transition-colors"
        >
          <Icon name={copied ? 'check' : 'content_copy'} className="text-[14px]" />
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-code-md leading-relaxed text-on-surface">
        <code>{text}</code>
      </pre>
    </div>
  );
};

// Yazı gövdesi. lead=true ise ilk paragraf vurgulu giriş paragrafı olarak gösterilir.
const ArticleContent = ({ text, lead = false, copyLabel = 'COPY', copiedLabel = 'COPIED', fallback = null }) => {
  // Başlıklara sıra numarası ("// [SECTION_01]") önceden verilir
  const blocks = parseBlocks(text).reduce((acc, block) => {
    const prevNo = acc.length ? acc[acc.length - 1].sectionNo : 0;
    acc.push({ ...block, sectionNo: block.type === 'heading' ? prevNo + 1 : prevNo });
    return acc;
  }, []);
  if (blocks.length === 0) return fallback;

  const firstParagraph = blocks.findIndex((b) => b.type === 'paragraph');

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            const Tag = block.level === 3 ? 'h3' : 'h2';
            return (
              <div key={index} className="pt-4">
                <div aria-hidden="true" className="font-mono text-label-mono-xs text-brand-accent uppercase mb-1 overflow-hidden whitespace-nowrap">
                  // [SECTION_{String(block.sectionNo).padStart(2, '0')}] --------------------------------
                </div>
                <Tag
                  className={`font-display text-primary border-b border-outline-variant pb-2 ${
                    block.level === 3 ? 'text-headline-sm' : 'text-headline-md'
                  }`}
                >
                  {block.text}
                </Tag>
              </div>
            );
          }
          case 'code':
            return <CodeBlock key={index} lang={block.lang} text={block.text} copyLabel={copyLabel} copiedLabel={copiedLabel} />;
          case 'quote':
            return (
              <blockquote key={index} className="bg-surface-container-low border-l-4 border-brand-accent p-5 my-6 flex items-start gap-3">
                <Icon name="format_quote" className="text-brand-accent text-[20px] shrink-0" />
                <p className="text-body-md italic text-primary leading-relaxed whitespace-pre-line">{block.text}</p>
              </blockquote>
            );
          case 'list':
            return (
              <ul key={index} className="space-y-2 text-body-md text-on-surface-variant list-disc pl-5 marker:text-brand-accent">
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            );
          default:
            return lead && index === firstParagraph ? (
              <p
                key={index}
                className="text-body-lg text-primary leading-relaxed border-l border-brand-accent pl-4 bg-surface-container-low/40 py-2 whitespace-pre-line"
              >
                {block.text}
              </p>
            ) : (
              <p key={index} className="text-body-md md:text-body-lg text-on-surface-variant leading-relaxed whitespace-pre-line">
                {block.text}
              </p>
            );
        }
      })}
    </div>
  );
};

export default ArticleContent;
