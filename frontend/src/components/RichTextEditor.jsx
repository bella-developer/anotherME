import { useState, useRef, useCallback } from 'react';
import { Bold, Quote, Code, List, Minus } from 'lucide-react';

/**
 * Lightweight rich text editor that writes markdown.
 * Supports bold, blockquote, code, code block, bullet list, and horizontal rule.
 * Respects user whitespace / blank lines.
 */
const RichTextEditor = ({
  value,
  onChange,
  placeholder = 'Write something...',
  disabled = false,
  rows = 6,
  accentColor = '#7771D9',
  style = {},
}) => {
  const textareaRef = useRef(null);
  const [focused, setFocused] = useState(false);

  const wrapSelection = useCallback((prefix, suffix = prefix, blockMode = false) => {
    const ta = textareaRef.current;
    if (!ta) return;

    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = value.slice(0, start);
    const selected = value.slice(start, end);
    const after = value.slice(end);

    let newText;
    let newCursorStart;
    let newCursorEnd;

    if (blockMode) {
      // Block-mode: prefix goes on its own line before selection
      const needsLeadingNewline = before.length > 0 && !before.endsWith('\n');
      const needsTrailingNewline = after.length > 0 && !after.startsWith('\n');
      const lead = needsLeadingNewline ? '\n' : '';
      const trail = needsTrailingNewline ? '\n' : '';
      const insertion = `${lead}${prefix}${selected || 'text'}${suffix}${trail}`;
      newText = before + insertion + after;
      newCursorStart = start + lead.length + prefix.length;
      newCursorEnd = newCursorStart + (selected || 'text').length;
    } else {
      const insertion = `${prefix}${selected || 'text'}${suffix}`;
      newText = before + insertion + after;
      newCursorStart = start + prefix.length;
      newCursorEnd = newCursorStart + (selected || 'text').length;
    }

    onChange(newText);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(newCursorStart, newCursorEnd);
    });
  }, [value, onChange]);

  const insertLinePrefix = useCallback((prefix) => {
    const ta = textareaRef.current;
    if (!ta) return;

    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const lines = value.split('\n');

    // Find which lines the selection spans
    let charCount = 0;
    let startLine = 0;
    let endLine = 0;
    for (let i = 0; i < lines.length; i++) {
      if (charCount + lines[i].length >= start && startLine === 0) startLine = i;
      if (charCount + lines[i].length >= end) { endLine = i; break; }
      charCount += lines[i].length + 1;
    }

    // Toggle: if all selected lines already have the prefix, remove it
    const allHavePrefix = lines
      .slice(startLine, endLine + 1)
      .every(line => line.startsWith(prefix));

    const newLines = lines.map((line, i) => {
      if (i < startLine || i > endLine) return line;
      return allHavePrefix ? line.slice(prefix.length) : `${prefix}${line}`;
    });

    const delta = allHavePrefix ? -prefix.length : prefix.length;
    const newValue = newLines.join('\n');
    onChange(newValue);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + delta, end + delta * (endLine - startLine + 1));
    });
  }, [value, onChange]);

  const tools = [
    {
      title: 'Bold (Ctrl+B)',
      icon: Bold,
      action: () => wrapSelection('**', '**'),
    },
    {
      title: 'Blockquote',
      icon: Quote,
      action: () => insertLinePrefix('> '),
    },
    {
      title: 'Inline code',
      icon: Code,
      action: () => wrapSelection('`', '`'),
    },
    {
      title: 'Code block',
      icon: () => (
        <span className="font-mono text-[10px] font-bold leading-none select-none">{'</>'}</span>
      ),
      action: () => wrapSelection('\n```\n', '\n```\n', false),
    },
    {
      title: 'Bullet list',
      icon: List,
      action: () => insertLinePrefix('- '),
    },
    {
      title: 'Divider',
      icon: Minus,
      action: () => {
        const ta = textareaRef.current;
        if (!ta) return;
        const pos = ta.selectionStart;
        const before = value.slice(0, pos);
        const after = value.slice(pos);
        const newValue = `${before}\n\n---\n\n${after}`;
        onChange(newValue);
        requestAnimationFrame(() => {
          ta.focus();
          ta.setSelectionRange(pos + 7, pos + 7);
        });
      },
    },
  ];

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault();
      wrapSelection('**', '**');
    }
  };

  return (
    <div
      className="rounded overflow-hidden transition-all"
      style={{
        border: `1px solid ${focused ? accentColor : '#292630'}`,
        background: '#111117',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {/* Toolbar */}
      <div
        className="flex items-center gap-0.5 px-2 py-1.5 border-b"
        style={{ borderColor: '#292630', background: 'rgba(0,0,0,0.25)' }}
      >
        {tools.map(({ title, icon: Icon, action }) => (
          <button
            key={title}
            type="button"
            title={title}
            disabled={disabled}
            onMouseDown={(e) => {
              e.preventDefault(); // keep focus in textarea
              action();
            }}
            className="w-6 h-6 flex items-center justify-center rounded transition-colors text-[#928B91] hover:text-[#E7DED5] hover:bg-white/[0.08] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Icon size={12} strokeWidth={2} />
          </button>
        ))}
        <div className="ml-auto text-[9px] text-[#928B91]/50 font-mono pr-1 hidden sm:block">
          markdown
        </div>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className="w-full px-3 py-2.5 text-xs resize-none focus:outline-none disabled:cursor-not-allowed"
        style={{
          background: 'transparent',
          color: '#E7DED5',
          lineHeight: '1.7',
          fontFamily: 'inherit',
          ...style,
        }}
      />
    </div>
  );
};

export default RichTextEditor;
