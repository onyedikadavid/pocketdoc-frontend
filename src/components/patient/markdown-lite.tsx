import React from "react";

// A small, dependency-free renderer for the subset of markdown chat models
// commonly produce (**bold**, numbered lists, bullet lists, paragraphs).
// Not a full markdown parser — just enough that raw asterisks, hyphens, and
// list numbers don't show up as literal characters in the chat bubble.

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>;
  });
}

export function MarkdownLite({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  const isNumbered = (line: string) => /^\s*\d+[.)]\s+/.test(line);
  const isBulleted = (line: string) => /^\s*[-*]\s+/.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (isNumbered(line)) {
      const items: string[] = [];
      while (i < lines.length && isNumbered(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++} className="list-decimal space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `n${key}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    if (isBulleted(line)) {
      const items: string[] = [];
      while (i < lines.length && isBulleted(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++} className="list-disc space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `b${key}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length && lines[i].trim() !== "" && !isNumbered(lines[i]) && !isBulleted(lines[i])) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={key++}>
        {paraLines.map((l, idx) => (
          <React.Fragment key={idx}>
            {renderInline(l, `p${key}-${idx}`)}
            {idx < paraLines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="space-y-2">{blocks}</div>;
}
