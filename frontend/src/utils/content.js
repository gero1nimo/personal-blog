// Yazı/proje içeriğini güvenli bloklara ayırır. HTML asla basılmaz; React metni escape eder.
// Desteklenen hafif biçimler: "# / ## / ###" başlık, ``` kod bloğu, "> " alıntı, "- " liste.
// Bunların dışındaki her şey (eski davranıştaki gibi) boş satırla ayrılmış düz paragraftır.
const SPECIAL = /^(```|#{1,3}\s|>\s?|\s*[-*]\s+)/;

export const parseBlocks = (text = '') => {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // kapanış ```
      blocks.push({ type: 'code', lang, text: code.join('\n') });
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2].trim() });
      i += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'quote', text: quote.join('\n') });
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const para = [];
    while (i < lines.length && lines[i].trim() && !SPECIAL.test(lines[i])) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: para.join('\n').trim() });
  }

  return blocks;
};

// Kart özetleri için düz metin: biçim işaretleri ve kod blokları atılır
export const plainText = (text = '') =>
  parseBlocks(text)
    .filter((b) => b.type !== 'code')
    .map((b) => (b.type === 'list' ? b.items.join(', ') : b.text))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
