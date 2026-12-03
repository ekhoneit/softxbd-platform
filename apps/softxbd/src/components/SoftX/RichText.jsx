// Text from the admin panel: tutorial descriptions and FAQ answers can be rich text
// (HTML cleaned by the admin server on save). Plain text is shown as-is.
export default function RichText({ text, className = "" }) {
  if (!text) return null;
  if (/<[a-z][\s\S]*>/i.test(text)) {
    return <div className={`sx-rich ${className}`} dangerouslySetInnerHTML={{ __html: text }} />;
  }
  return <p className={`whitespace-pre-line ${className}`}>{text}</p>;
}
