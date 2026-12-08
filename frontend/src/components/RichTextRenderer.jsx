import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * RichTextRenderer
 *
 * Handles three content shapes that exist in the database:
 *
 *  A) HTML  — stored by sanitizePostContent() (most posts).
 *             Already has <p>, <br/>, NBSP indents. Render directly with
 *             dangerouslySetInnerHTML — it's already DOMPurify-clean from
 *             the backend. We only do a light client-side polish pass.
 *
 *  B) Markdown — from the RichTextEditor (newer posts).
 *             No leading "<" tag. Run through ReactMarkdown.
 *
 *  C) Plain prose wall — no HTML, no markdown, no newlines.
 *             Auto-split at sentence boundaries then render via ReactMarkdown.
 *
 * The `prose` prop widens line-height / paragraph spacing for full-post views.
 */

// ─── helpers ────────────────────────────────────────────────────────────────

function isHtml(str) {
  return typeof str === 'string' && /^\s*<[a-z][\s\S]*>/i.test(str.trim());
}

const MARKDOWN_SIGNALS = /^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```|___|\*\*|__|\[.+\]\()/m;

/**
 * Break a wall of plain prose into paragraphs at sentence boundaries.
 * Groups ~3 sentences per paragraph for comfortable reading.
 */
function smartParagraphs(text) {
  const sentenceRe = /(?<=[.!?])\s+(?=[A-Z"'""''])/g;
  const sentences = text.split(sentenceRe).map(s => s.trim()).filter(Boolean);
  if (sentences.length <= 2) return text;
  const GROUP = 3;
  const paragraphs = [];
  for (let i = 0; i < sentences.length; i += GROUP) {
    paragraphs.push(sentences.slice(i, i + GROUP).join(' '));
  }
  return paragraphs.join('\n\n');
}

/**
 * Decide how to render: 'html' | 'markdown'
 * Returns { mode, content }
 */
function prepare(raw) {
  if (!raw) return { mode: 'markdown', content: '' };

  if (isHtml(raw)) {
    return { mode: 'html', content: raw };
  }

  // Already has newlines or markdown — pass to ReactMarkdown unchanged
  if (raw.includes('\n') || MARKDOWN_SIGNALS.test(raw)) {
    return { mode: 'markdown', content: raw };
  }

  // Plain prose wall — auto-paragraph
  return { mode: 'markdown', content: smartParagraphs(raw) };
}

// ─── component ──────────────────────────────────────────────────────────────

const RichTextRenderer = ({
  content,
  className = '',
  style = {},
  accentColor,
  prose = false,
}) => {
  if (!content) return null;

  const { mode, content: processed } = prepare(content);

  // Prose-mode spacing values
  const pStyle = prose
    ? { marginBottom: '1.1em', lineHeight: '1.9' }
    : { marginBottom: '0.6em', lineHeight: '1.75' };

  // ── A) HTML path ────────────────────────────────────────────────────────
  if (mode === 'html') {
    return (
      <div
        className={`rich-text-renderer rtr-html ${className}`}
        style={{
          ...style,
          // Tailwind won't style children of dangerouslySetInnerHTML,
          // so we set prose typography via inline CSS variables here and
          // rely on the <style> tag below for actual child rules.
          '--rtr-line-height': prose ? '1.9' : '1.75',
          '--rtr-p-gap': prose ? '1.1em' : '0.6em',
          '--rtr-accent': accentColor || '#7771D9',
        }}
        dangerouslySetInnerHTML={{ __html: processed }}
      />
    );
  }

  // ── B+C) Markdown / plain path ──────────────────────────────────────────
  return (
    <div
      className={`rich-text-renderer ${className}`}
      style={style}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p style={pStyle}>{children}</p>
          ),
          strong: ({ children }) => (
            <strong style={{ fontWeight: 700, color: '#F5EFE9' }}>{children}</strong>
          ),
          em: ({ children }) => (
            <em style={{ fontStyle: 'italic', opacity: 0.9 }}>{children}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote
              style={{
                paddingLeft: '0.75rem',
                margin: '0.75rem 0',
                fontStyle: 'italic',
                borderLeft: `2px solid ${accentColor || 'rgba(255,255,255,0.3)'}`,
                color: 'rgba(245,239,233,0.75)',
              }}
            >
              {children}
            </blockquote>
          ),
          code: ({ inline, children }) =>
            inline ? (
              <code style={{
                padding: '0.15em 0.4em',
                borderRadius: '3px',
                fontSize: '11px',
                fontFamily: 'monospace',
                background: 'rgba(255,255,255,0.08)',
                color: accentColor || '#E7DED5',
                border: '1px solid rgba(255,255,255,0.1)',
              }}>
                {children}
              </code>
            ) : (
              <code style={{
                display: 'block',
                padding: '0.5rem 0.75rem',
                borderRadius: '4px',
                fontSize: '11px',
                fontFamily: 'monospace',
                margin: '0.5rem 0',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                background: 'rgba(0,0,0,0.45)',
                color: '#E7DED5',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
                {children}
              </code>
            ),
          pre: ({ children }) => <>{children}</>,
          ul: ({ children }) => (
            <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', margin: '0.5rem 0' }}>
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol style={{ listStyleType: 'decimal', paddingLeft: '1.25rem', margin: '0.5rem 0' }}>
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li style={{ lineHeight: 1.75, color: '#E7DED5', marginBottom: '0.2em' }}>{children}</li>
          ),
          hr: () => (
            <hr style={{ margin: '1rem 0', border: 0, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
          ),
          del: ({ children }) => (
            <del style={{ textDecoration: 'line-through', opacity: 0.6 }}>{children}</del>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: accentColor || '#7771D9',
                textDecoration: 'underline',
                textUnderlineOffset: '2px',
              }}
            >
              {children}
            </a>
          ),
          h1: ({ children }) => (
            <h1 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#F5EFE9', marginBottom: '0.5rem', marginTop: '0.25rem' }}>{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#F5EFE9', marginBottom: '0.4rem', marginTop: '0.25rem' }}>{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#F5EFE9', marginBottom: '0.25rem', marginTop: '0.25rem' }}>{children}</h3>
          ),
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
};

export default RichTextRenderer;
