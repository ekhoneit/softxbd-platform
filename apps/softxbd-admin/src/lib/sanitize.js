import "server-only";
import sanitizeHtml from "sanitize-html";

// Rich text from TinyMCE: keep simple formatting only, never scripts, styles or iframes
export function cleanRichText(html) {
  if (!html) return html;
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "a", "h3", "h4", "blockquote"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }) },
  }).trim();
}
