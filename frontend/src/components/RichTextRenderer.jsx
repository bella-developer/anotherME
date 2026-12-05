import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Renders post content that may be:
 *   1. Markdown (from the rich-text editor)
 *   2. HTML (legacy posts — stripped to plain text)
 *   3. Plain prose typed without any markup
 *
 * For case 3, we run a "smart paragraph" pass: we split on sentence
 * boundaries (. ! ?) so a wall of text gets broken into readable chunks.
 * We only do this when the content has no newlines and no markdown syntax,
 * so properly formatted posts are unaffected.
 */

function isHtml(str) {
  return typeof str === 'string' && /^\s*<[a-z][\s\S]*>/i.test(str.trim());
}

function stripHtml(html) {
  if (typeof document === 'undefined') return html;
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').trim();
}

const MARKDOWN_SIGNALS = /^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```|___|\*\*|__|\[.+\]\()/m;

/**
 * Break a wall of plain prose into paragraphs at sentence boundaries.
 * Groups ~3-4 sentences per paragraph for comfortable reading.
 */
function smartParagraphs(text) {
  // Split into sentences on ". " / "! " / "? " followed by a capital letter
  // or end of string. Keep the punctuation attached to the sentence.
  const sentenceRe = /(?<=[.!?])\s+(?=[A-Z"'""''])/g;
  const sentences = text.split(sentenceRe).map(s => s.trim()).filter(Boolean);

  if (sentences.length <= 2) {
    // Short post — no splitting needed
    return text;
  }

  // Group sentences into paragraphs of ~3 sentences each
  const GROUP = 3;
  const paragraphs = [];
  for (let i = 0; i < sentences.length; i += GROUP) {
    paragraphs.push(sentences.slice(i, i + GROUP).join(' '));
  }
  return paragraphs.join('\n\n');
}

/**
 * Decide whether content needs smart-paragraph processing.
 * We skip it when the content already has newlines or markdown markers.
 */
function prepareContent(raw) {
  if (!raw) return '';
  const text = isHtml(raw) ? stripHtml(raw) : raw;

  // Already has paragraph breaks or markdown — render as-is
  if (text.includes('\n') || MARKDOWN_SIGNALS.test(text)) {
    return text;
  }

  // Plain prose wall — break into readable paragraphs
  return smartParagraphs(text);
}

const RichTextRenderer = ({
  content,
  className = '',
  style = {},
  accentColor,
  prose = false, // set true for larger line-height on full post view
}) => {
  if (!content) return null;

  const processed = prepareContent(content);

  return (
    <div
      className={`rich-text-renderer ${className}`}
      style={style}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p
              className="last:mb-0 leading-relaxed"
              style={{
                marginBottom: prose ? '1.1em' : '0.65em',
                lineHeight: prose ? '1.9' : '1.75',
                color: 'inherit',
              }}
            >
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-[#F5EFE9]">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic opacity-90">{children}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className="pl-3 my-3 italic"
              style={{
                borderLeft: `2px solid ${accentColor || 'rgba(255,255,255,0.3)'}`,
                color: 'rgba(245,239,233,0.75)',
              }}
            >
              {children}
            </blockquote>
          ),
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
          pre: ({ children }) => <>{children}</>,
          ul: ({ children }) => (
            <ul className="list-disc list-inside my-2 space-y-1 pl-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside my-2 space-y-1 pl-2">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed text-[#E7DED5]">{children}</li>
          ),
          hr: () => (
            <hr
              className="my-4 border-0 h-px"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            />
          ),
          del: ({ children }) => (
            <del className="line-through opacity-60">{children}</del>
          ),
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
          h1: ({ children }) => (
            <h1 className="text-lg font-bold text-[#F5EFE9] mb-2 mt-1">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-bold text-[#F5EFE9] mb-1.5 mt-1">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold text-[#F5EFE9] mb-1 mt-1">{children}</h3>
          ),
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
};

export default RichTextRenderer;
