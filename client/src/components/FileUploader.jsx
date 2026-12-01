import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Upload, FileCode, Image as ImageIcon, Sparkles, FileText, Trash2, FolderOpen } from 'lucide-react';
import api from '../services/api';

export default function FileUploader({ files, projectId, onRefresh, onOpenAi }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileText, setFileText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('projectId', projectId);
    formData.append('file', file);
    setUploading(true);
    try { await api.post('/files/upload', formData); await onRefresh(); }
    catch (err) {
      const msg = err.response?.data?.message ||
        (err.response?.status === 401 ? 'Session expired or unauthorized (401). Please log out and log back in.' : err.message || 'File upload failed');
      alert(msg);
    } finally { setUploading(false); e.target.value = ''; }
  };

  const handleInspectFile = async (file) => {
    setSelectedFile(file);
    if (file.mimetype.startsWith('image/')) { setFileText(''); return; }
    try {
      const { data } = await api.get(`/files/${file._id}/content`);
      setFileText(data.content);
    } catch { setFileText('// Unable to preview binary file'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this file?')) return;
    try {
      await api.delete(`/files/${id}`);
      if (selectedFile?._id === id) { setSelectedFile(null); setFileText(''); }
      await onRefresh();
    } catch (err) { alert(err.response?.data?.message || 'Failed to delete file'); }
  };

  const getLanguage = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    const map = { js: 'javascript', jsx: 'jsx', ts: 'typescript', py: 'python', html: 'html', css: 'css', json: 'json', md: 'markdown' };
    return map[ext] || 'javascript';
  };

  const handleAiCodeAction = async (endpoint, modeTitle) => {
    if (!fileText) return;
    setAiLoading(true);
    try {
      const { data } = await api.post(`/gemini/${endpoint}`, { content: fileText, type: 'code', mode: 'docs' });
      onOpenAi(modeTitle, data.result);
    } catch (err) { alert(err.response?.data?.message || 'Gemini AI error'); }
    finally { setAiLoading(false); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[620px]">
      <div className="cs-panel p-4 flex flex-col">
        <label className="cs-dropzone flex flex-col items-center justify-center p-5 cursor-pointer mb-4 group">
          <span className="cs-icon-badge mb-2"><Upload className="w-4 h-4" /></span>
          <span className="text-sm font-medium text-[#fff7ed]">
            {uploading ? 'Uploading...' : 'Click to Upload Code or Asset'}
          </span>
          <span className="text-xs text-[#9a8d82] mt-0.5">.js, .py, .jsx, .json, .png, .jpg</span>
          <input type="file" onChange={handleUpload} className="hidden" disabled={uploading} />
        </label>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {files.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-[#9a8d82] gap-2">
              <FolderOpen className="w-5 h-5 text-[#fdba74]" />
              <p className="text-xs">No files uploaded yet.</p>
            </div>
          )}
          {files.map((f) => {
            const isSelected = selectedFile?._id === f._id;
            return (
              <div
                key={f._id}
                onClick={() => handleInspectFile(f)}
                className={`p-3 rounded-xl cursor-pointer flex items-center justify-between group border transition ${
                  isSelected
                    ? 'cs-pill-active text-[#fff7ed]'
                    : 'bg-[#121215] border-[#2a2a32] hover:border-[#fb923c]/50 text-[#d4c7bc]'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className="cs-icon-badge shrink-0">
                    {f.mimetype.startsWith('image/') ? <ImageIcon className="w-4 h-4" /> : <FileCode className="w-4 h-4" />}
                  </span>
                  <div className="truncate">
                    <p className="text-sm font-medium truncate text-[#fff7ed]">{f.originalName}</p>
                    <p className="text-[11px] text-[#9a8d82]">{(f.size / 1024).toFixed(1)} KB • {f.uploadedBy?.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleDelete(f._id); }}
                  aria-label="Delete file"
                  className="opacity-0 group-hover:opacity-100 cs-btn-ghost p-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-2 cs-panel flex flex-col overflow-hidden">
        {selectedFile ? (
          <>
            <div className="px-4 py-3 bg-[#121215] border-b border-[#2a2a32] flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-mono font-semibold text-[#fdba74]">{selectedFile.originalName}</span>

              {!selectedFile.mimetype.startsWith('image/') && (
                <div className="flex items-center gap-2">
                  <button
                    type="button" disabled={aiLoading}
                    onClick={() => handleAiCodeAction('explain', `Code Explanation: ${selectedFile.originalName}`)}
                    className="cs-btn-orange flex items-center gap-1.5 px-3 py-1.5 text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'Analyzing...' : 'Explain This Code'}</span>
                  </button>
                  <button
                    type="button" disabled={aiLoading}
                    onClick={() => handleAiCodeAction('docs', `Auto Docs: ${selectedFile.originalName}`)}
                    className="cs-btn-ghost flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Generate Docs</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto bg-[#09090b]">
              {selectedFile.mimetype.startsWith('image/') ? (
                <div className="h-full flex items-center justify-center p-6 bg-[#09090b]">
                  <img
                    src={`http://localhost:5000${selectedFile.path}`}
                    alt={selectedFile.originalName}
                    className="max-h-full max-w-full rounded-xl border border-[#2a2a32] shadow-lg"
                  />
                </div>
              ) : (
                <SyntaxHighlighter
                  language={getLanguage(selectedFile.originalName)}
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, height: '100%', fontSize: '0.85rem', background: '#09090b' }}
                  showLineNumbers
                >
                  {fileText}
                </SyntaxHighlighter>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[#9a8d82] text-sm gap-2">
            <span className="cs-icon-badge"><FileCode className="w-4 h-4" /></span>
            <span>Select an uploaded file to inspect its code or preview image.</span>
          </div>
        )}
      </div>
    </div>
  );
}