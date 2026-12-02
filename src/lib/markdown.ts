import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

const parser = unified().use(remarkParse).use(remarkGfm);

export function markdownDescription(markdown: string) {
  const { children } = parser.parse(markdown);
  const paragraph = children
    .filter((node) => node.type === "paragraph")
    .map((node) => toString(node, { includeImageAlt: false, includeHtml: false }).replace(/\s+/g, " ").trim())
    .find(Boolean);
  if (!paragraph) return undefined;
  return paragraph.length > 160 ? `${paragraph.slice(0, 159).trimEnd()}…` : paragraph;
}
