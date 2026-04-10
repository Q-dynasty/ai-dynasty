import { renderMarkdown } from "../utils/markdown.jsx";

export default function MarkdownRenderer({
  markdown,
  emptyText = "暂无内容",
  rendererOptions = {},
}) {
  if (!markdown) {
    return <p className="empty-state">{emptyText}</p>;
  }

  return <div className="markdown-body">{renderMarkdown(markdown, rendererOptions)}</div>;
}
