import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Renders markdown content (from RichTextEditor or legacy plain text).
 * Falls back gracefully: if the content has no markdown syntax it looks
 * identical to plain text because markdown is a superset of plain text.
 *
 * Also handles legacy HTML content (content that starts with '<') by
 * stripping tags and rendering as plain text.
 */

function isHtml(str) {
  return typeof str === 'string' && str.trim().startsWith('<');
}

function stripHtml(html) {
  if (typeof document === 'undefined') return html;
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

const RichTextRenderer = ({
  content,
  className = '',
  style = {},
  accentColor,
}) => {
  if (!content) return null;

  // Legacy HTML content — strip tags, render as plain text with line breaks
  const text = isHtml(content) ? stripHtml(content) : content;

  return (
    <div
      className={`rich-text-renderer ${className}`}
      style={style}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Paragraphs — preserve blank-line paragraph breaks the user typed
          p: ({ children }) => (
            <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
          ),
          // Bold
          strong: ({ children }) => (
            <strong className="font-bold text-[#F5EFE9]">{children}</strong>
          ),
          // Italic
          em: ({ children }) => (
            <em className="italic opacity-90">{children}</em>
          ),
          // Blockquote
          blockquote: ({ children }) => (
            <blockquote
              className="pl-3 my-2 italic"
              style={{
                borderLeft: `2px solid ${accentColor || 'rgba(255,255,255,0.3)'}`,
                color: 'rgba(245,239,233,0.75)',
              }}
            >
              {children}
            </blockquote>
          ),
          // Inline code
          code: ({ inline, children }) =>
            inline ? (
              <code
                className="px-1.5 py-0.5 rounded text-[11px] font-mono"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  color: accentColor || '#E7DED5',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                {children}
              </code>
            ) : (
              <code
                className="block px-3 py-2 rounded text-[11px] font-mono my-2 leading-relaxed whitespace-pre-wrap break-all"
                style={{
                  background: 'rgba(0,0,0,0.45)',
                  color: '#E7DED5',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {children}
              </code>
            ),
          // Code block wrapper — just render children (the <code> above handles styling)
          pre: ({ children }) => <>{children}</>,
          // Bullet / ordered lists
          ul: ({ children }) => (
            <ul className="list-disc list-inside my-1.5 space-y-0.5 pl-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside my-1.5 space-y-0.5 pl-2">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed text-[#E7DED5]">{children}</li>
          ),
          // Horizontal rule
          hr: () => (
            <hr
              className="my-3 border-0 h-px"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            />
          ),
          // Strikethrough (GFM)
          del: ({ children }) => (
            <del className="line-through opacity-60">{children}</del>
          ),
          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:opacity-80 transition-opacity"
              style={{ color: accentColor || '#7771D9' }}
            >
              {children}
            </a>
          ),
          // Headings (rarely used in posts but let's support them)
          h1: ({ children }) => <h1 className="text-lg font-bold text-[#F5EFE9] mb-2 mt-1">{children}</h1>,
          h2: ({ children }) => <h2 className="text-base font-bold text-[#F5EFE9] mb-1.5 mt-1">{children}</h2>,
          h3: ({ children }) => <h3 className="text-sm font-semibold text-[#F5EFE9] mb-1 mt-1">{children}</h3>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};

export default RichTextRenderer;
