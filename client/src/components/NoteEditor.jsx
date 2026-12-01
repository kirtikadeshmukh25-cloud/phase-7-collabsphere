import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Sparkles, Save, Eye, Edit3, Wand2, Trash2, Plus } from 'lucide-react';
import api from '../services/api';

export default function NoteEditor({ notes, projectId, onRefresh, onOpenAi }) {
  const [selectedNote, setSelectedNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [viewMode, setViewMode] = useState('split');
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (notes.length > 0 && !selectedNote) selectNote(notes[0]);
  }, [notes]);

  const selectNote = (note) => {
    setSelectedNote(note); setTitle(note.title); setContent(note.content);
  };

  const handleCreateNew = async () => {
    try {
      const { data } = await api.post('/notes', {
        projectId,
        title: 'New Architecture Note',
        content: '# Overview\nWrite your markdown documentation here...',
      });
      await onRefresh();
      selectNote(data);
    } catch { alert('Error creating note'); }
  };

  const handleSave = async () => {
    if (!selectedNote) return;
    setSaving(true);
    try { await api.put(`/notes/${selectedNote._id}`, { title, content }); await onRefresh(); }
    catch { alert('Failed to save note'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      setSelectedNote(null); setTitle(''); setContent(''); await onRefresh();
    } catch { alert('Failed to delete note'); }
  };

  const runGemini = async (endpoint, payload, modalTitle, allowInsert = false) => {
    setAiLoading(true);
    try {
      const { data } = await api.post(`/gemini/${endpoint}`, payload);
      onOpenAi(modalTitle, data.result, allowInsert ? (t) => setContent(t) : null);
    } catch (err) { alert(err.response?.data?.message || 'Gemini AI request failed'); }
    finally { setAiLoading(false); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[620px]">
      <div className="cs-panel p-3 flex flex-col">
        <button onClick={handleCreateNew} className="cs-btn-orange cs-btn-md w-full flex items-center justify-center gap-2 mb-3">
          <Plus className="w-4 h-4" /> New Markdown Note
        </button>

        <div className="flex-1 overflow-y-auto space-y-1.5">
          {notes.length === 0 && (
            <p className="text-xs text-[#6b6058] text-center py-8">No notes yet. Create one above!</p>
          )}
          {notes.map((n) => (
            <div
              key={n._id}
              onClick={() => selectNote(n)}
              className={`p-3 rounded-xl cursor-pointer flex items-center justify-between group transition border ${
                selectedNote?._id === n._id
                  ? 'cs-pill-active'
                  : 'border-transparent hover:border-[#fb923c]/40 text-[#d4c7bc]'
              }`}
            >
              <div className="truncate pr-2">
                <p className="text-sm font-medium truncate text-[#fff7ed]">{n.title}</p>
                <p className="text-[11px] text-[#9a8d82]">by {n.author?.name || 'Member'}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(n._id); }}
                className="opacity-0 group-hover:opacity-100 text-[#9a8d82] hover:text-[#f87171] p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-3 cs-panel flex flex-col overflow-hidden">
        {selectedNote ? (
          <>
            <div className="px-4 py-3 bg-[#121215] border-b border-[#2a2a32] flex flex-wrap items-center justify-between gap-2">
              <input
                type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent text-base font-semibold text-[#fff7ed] focus:outline-none border-b border-transparent focus:border-[#fb923c] px-1"
              />

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex bg-[#1b1b20] border border-[#2a2a32] rounded-lg p-0.5 text-xs">
                  {[
                    { id: 'edit', label: <><Edit3 className="w-3 h-3 inline mr-1" />Edit</> },
                    { id: 'split', label: 'Split' },
                    { id: 'preview', label: <><Eye className="w-3 h-3 inline mr-1" />Preview</> },
                  ].map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setViewMode(v.id)}
                      className={`px-2.5 py-1 rounded transition ${
                        viewMode === v.id ? 'cs-pill-active' : 'text-[#9a8d82]'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>

                <button
                  disabled={aiLoading}
                  onClick={() => runGemini('explain', { content, type: 'note' }, 'AI Note Summary & Explanation')}
                  className="cs-btn-ghost cs-btn-sm flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {aiLoading ? 'Thinking...' : 'Explain Note'}
                </button>

                <button
                  disabled={aiLoading}
                  onClick={() => runGemini('docs', { content, mode: 'improve' }, 'AI Improved Markdown', true)}
                  className="cs-btn-ghost cs-btn-sm flex items-center gap-1"
                >
                  <Wand2 className="w-3.5 h-3.5" /> Improve Note
                </button>

                <button onClick={handleSave} disabled={saving} className="cs-btn-orange cs-btn-sm flex items-center gap-1">
                  <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 flex-1 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#2a2a32]">
              {(viewMode === 'edit' || viewMode === 'split') && (
                <textarea
                  value={content} onChange={(e) => setContent(e.target.value)}
                  className={`w-full h-full p-4 bg-[#09090b] text-[#d4c7bc] font-mono text-sm focus:outline-none resize-none ${
                    viewMode === 'edit' ? 'col-span-2' : ''
                  }`}
                  placeholder="Write markdown..."
                />
              )}
              {(viewMode === 'preview' || viewMode === 'split') && (
                <div className={`p-5 overflow-y-auto markdown-body bg-[#0e0e12] ${viewMode === 'preview' ? 'col-span-2' : ''}`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[#6b6058] text-sm">
            Select or create a Markdown note to start collaborating.
          </div>
        )}
      </div>
    </div>
  );
}