import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, Sparkles, Copy, Check, PlusCircle } from 'lucide-react';

export default function AiAssistant({ isOpen, onClose, title, content, onInsert }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-[#121215] border-l border-[#2a2a32] h-full flex flex-col shadow-2xl">
        <div className="px-6 py-4 bg-[#09090b] border-b border-[#2a2a32] flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold cs-text-gradient">
            <Sparkles className="w-5 h-5 text-[#fb923c]" />
            <span>{title || 'Gemini AI Insights'}</span>
          </div>
          <button onClick={onClose} className="cs-btn-ghost p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>

        <div className="p-4 bg-[#09090b] border-t border-[#2a2a32] flex items-center justify-end gap-3">
          {onInsert && (
            <button
              onClick={() => { onInsert(content); onClose(); }}
              className="cs-btn-ghost cs-btn-md flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" /> Replace / Insert into Editor
            </button>
          )}
          <button onClick={handleCopy} className="cs-btn-orange cs-btn-md flex items-center gap-1.5">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Markdown'}
          </button>
        </div>
      </div>
    </div>
  );
}