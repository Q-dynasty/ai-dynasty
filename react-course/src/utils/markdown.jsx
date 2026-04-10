import React from "react";

function renderInline(text, keyPrefix) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={`${keyPrefix}-code-${index}`} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${keyPrefix}-strong-${index}`}>{part.slice(2, -2)}</strong>;
    }

    return <React.Fragment key={`${keyPrefix}-text-${index}`}>{part}</React.Fragment>;
  });
}

function flushParagraph(paragraphLines, elements, keyRef) {
  if (paragraphLines.length === 0) {
    return;
  }

  const text = paragraphLines.join(" ").trim();
  if (!text) {
    paragraphLines.length = 0;
    return;
  }

  elements.push(
    <p key={`paragraph-${keyRef.current++}`}>{renderInline(text, `paragraph-${keyRef.current}`)}</p>,
  );
  paragraphLines.length = 0;
}

function flushList(listType, listItems, elements, keyRef) {
  if (!listType || listItems.length === 0) {
    return;
  }

  const Tag = listType === "ol" ? "ol" : "ul";
  elements.push(
    <Tag key={`list-${keyRef.current++}`} className="markdown-list">
      {listItems.map((item, index) => (
        <li key={`list-item-${keyRef.current}-${index}`}>
          {renderInline(item, `list-item-${keyRef.current}-${index}`)}
        </li>
      ))}
    </Tag>,
  );
  listItems.length = 0;
}

export function renderMarkdown(markdown, options = {}) {
  const { getHeadingId = null } = options;
  const lines = markdown.split("\n");
  const elements = [];
  const paragraphLines = [];
  const listItems = [];
  const keyRef = { current: 0 };
  let listType = null;
  let inCodeBlock = false;
  let codeBlockLines = [];
  let codeLanguage = "";
  const headingIndex = { 1: 0, 2: 0, 3: 0 };

  for (const line of lines) {
    if (line.startsWith("```")) {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;

      if (inCodeBlock) {
        elements.push(
          <pre key={`code-${keyRef.current++}`} className="markdown-code-block">
            <code>{codeBlockLines.join("\n")}</code>
          </pre>,
        );
        inCodeBlock = false;
        codeBlockLines = [];
        codeLanguage = "";
      } else {
        inCodeBlock = true;
        codeLanguage = line.replace("```", "").trim();
        codeBlockLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      continue;
    }

    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;
      continue;
    }

    if (trimmed === "---") {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;
      elements.push(<hr key={`hr-${keyRef.current++}`} className="markdown-divider" />);
      continue;
    }

    if (trimmed.startsWith("# ")) {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;
      const headingText = trimmed.slice(2).trim();
      const currentIndex = headingIndex[1]++;
      const headingId = getHeadingId ? getHeadingId(headingText, 1, currentIndex) : null;
      elements.push(
        <h1 key={`h1-${keyRef.current++}`} id={headingId || undefined}>
          {renderInline(headingText, `h1-${keyRef.current}`)}
        </h1>,
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;
      const headingText = trimmed.slice(3).trim();
      const currentIndex = headingIndex[2]++;
      const headingId = getHeadingId ? getHeadingId(headingText, 2, currentIndex) : null;
      elements.push(
        <h2 key={`h2-${keyRef.current++}`} id={headingId || undefined}>
          {renderInline(headingText, `h2-${keyRef.current}`)}
        </h2>,
      );
      continue;
    }

    if (trimmed.startsWith("### ")) {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;
      const headingText = trimmed.slice(4).trim();
      const currentIndex = headingIndex[3]++;
      const headingId = getHeadingId ? getHeadingId(headingText, 3, currentIndex) : null;
      elements.push(
        <h3 key={`h3-${keyRef.current++}`} id={headingId || undefined}>
          {renderInline(headingText, `h3-${keyRef.current}`)}
        </h3>,
      );
      continue;
    }

    if (trimmed.startsWith("> ")) {
      flushParagraph(paragraphLines, elements, keyRef);
      flushList(listType, listItems, elements, keyRef);
      listType = null;
      elements.push(
        <blockquote key={`quote-${keyRef.current++}`} className="markdown-quote">
          {renderInline(trimmed.slice(2), `quote-${keyRef.current}`)}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph(paragraphLines, elements, keyRef);
      if (listType && listType !== "ul") {
        flushList(listType, listItems, elements, keyRef);
      }
      listType = "ul";
      listItems.push(trimmed.replace(/^[-*]\s+/, ""));
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph(paragraphLines, elements, keyRef);
      if (listType && listType !== "ol") {
        flushList(listType, listItems, elements, keyRef);
      }
      listType = "ol";
      listItems.push(trimmed.replace(/^\d+\.\s+/, ""));
      continue;
    }

    paragraphLines.push(trimmed);
  }

  flushParagraph(paragraphLines, elements, keyRef);
  flushList(listType, listItems, elements, keyRef);

  return elements;
}
