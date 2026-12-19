import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { COLORS } from '../constants';

interface CopyableTextProps {
  text: string;
  mono?: boolean;
  pill?: boolean;
}

const CopyableText = ({ text, mono = false, pill = false }: CopyableTextProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
      <span
        style={{
          fontFamily: mono ? 'monospace' : 'inherit',
          fontSize: '0.84rem',
          fontWeight: mono ? 600 : 400,
          color: mono ? COLORS.textDark : COLORS.textLight,
          ...(pill
            ? {
                backgroundColor: '#f1f5f9',
                padding: '4px 9px',
                borderRadius: '6px',
              }
            : {}),
        }}
      >
        {text}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        style={{
          background: 'none',
          border: 'none',
          padding: '2px 4px',
          cursor: 'pointer',
          color: copied ? '#059669' : '#2563eb',
          fontSize: '0.78rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
        }}
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </span>
  );
};

export default CopyableText;

