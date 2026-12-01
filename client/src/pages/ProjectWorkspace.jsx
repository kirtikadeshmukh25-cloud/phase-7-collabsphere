import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, FileText, Code2, BarChart3, BookOpen, UserPlus, Globe, Sparkles, Save, ExternalLink } from 'lucide-react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import NoteEditor from '../components/NoteEditor';
import FileUploader from '../components/FileUploader';
import AnalyticsCard from '../components/AnalyticsCard';
import AiAssistant from '../components/AiAssistant';

export default function ProjectWorkspace() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [files, setFiles] = useState([]);
  const [activeTab, setActiveTab] = useState('notes');
  const [inviteEmail, setInviteEmail] = useState('');
  const [readmeText, setReadmeText] = useState('');
  const [generatingReadme, setGeneratingReadme] = useState(false);
  const [aiDrawer, setAiDrawer] = useState({ open: false, title: '', content: '', onInsert: null });

  const loadWorkspace = async () => {
    try {
      const [projRes, notesRes, filesRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/notes/project/${id}`),
        api.get(`/files/project/${id}`),
      ]);
      setProject(projRes.data);
      setReadmeText(projRes.data.readme || '');
      setNotes(notesRes.data);
      setFiles(filesRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadWorkspace(); }, [id]);

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/projects/${id}/members`, { email: inviteEmail });
      setProject(data); setInviteEmail(''); alert('Team member added!');
    } catch (err) { alert(err.response?.data?.message || 'Could not add member'); }
  };

  const handleTogglePublic = async () => {
    try { const { data } = await api.patch(`/projects/${id}/public`); setProject(data); }
    catch (err) { alert(err.response?.data?.message || 'Error toggling visibility'); }
  };

  const handleGenerateReadme = async () => {
    setGeneratingReadme(true);
    try {
      const { data } = await api.post('/gemini/readme', {
        title: project.title, description: project.description,
        techStack: project.techStack, filesList: files.map((f) => f.originalName),
      });
      setReadmeText(data.result);
    } catch { alert('Failed to generate README'); }
    finally { setGeneratingReadme(false); }
  };

  const handleSaveReadme = async () => {
    try { await api.patch(`/projects/${id}/readme`, { readme: readmeText }); alert('README saved!'); }
    catch { alert('Failed to save README'); }
  };

  if (!project) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#9a8d82] flex items-center justify-center">
        Loading workspace...
      </div>
    );
  }

  const tabs = [
    { id: 'notes', label: `Markdown Notes (${notes.length})`, icon: FileText },
    { id: 'files', label: `Code & Files (${files.length})`, icon: Code2 },
    { id: 'readme', label: 'Project README', icon: BookOpen },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#09090b]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="cs-panel p-6 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Link to="/" className="inline-flex items-center gap-1 text-xs text-[#9a8d82] hover:text-[#fdba74] mb-2">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold cs-text-gradient">{project.title}</h1>
              <p className="text-sm text-[#9a8d82] mt-1">{project.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleTogglePublic}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                  project.isPublic
                    ? 'cs-badge-success'
                    : 'cs-btn-ghost'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                {project.isPublic ? 'Public Link Active' : 'Make Public'}
              </button>

              {project.isPublic && project.publicSlug && (
                <Link
                  to={`/share/${project.publicSlug}`} target="_blank"
                  className="cs-btn-outline flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium"
                >
                  Open Public Page <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}

              <form onSubmit={handleInvite} className="flex items-center gap-1.5">
                <input
                  type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Invite member by email..."
                  className="cs-input px-3 py-1.5 text-xs"
                />
                <button type="submit" className="cs-btn-orange flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium">
                  <UserPlus className="w-3.5 h-3.5" /> Invite
                </button>
              </form>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-6 pt-4 border-t border-[#2a2a32] overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === t.id ? 'cs-pill-active' : 'text-[#9a8d82] hover:text-[#fdba74]'
                }`}
              >
                <t.icon className="w-4 h-4" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'notes' && (
          <NoteEditor
            notes={notes} projectId={id} onRefresh={loadWorkspace}
            onOpenAi={(title, content, onInsert) => setAiDrawer({ open: true, title, content, onInsert })}
          />
        )}

        {activeTab === 'files' && (
          <FileUploader
            files={files} projectId={id} onRefresh={loadWorkspace}
            onOpenAi={(title, content) => setAiDrawer({ open: true, title, content, onInsert: null })}
          />
        )}

        {activeTab === 'readme' && (
          <div className="cs-panel overflow-hidden">
            <div className="px-4 py-3 bg-[#121215] border-b border-[#2a2a32] flex items-center justify-between flex-wrap gap-2">
              <span className="text-sm font-semibold text-[#fff7ed]">README.md Generator & Editor</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={generatingReadme} onClick={handleGenerateReadme}
                  className="cs-btn-ghost cs-btn-sm flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {generatingReadme ? 'Generating README...' : 'Auto-Generate with Gemini'}
                </button>
                <button onClick={handleSaveReadme} className="cs-btn-orange cs-btn-sm flex items-center gap-1.5">
                  <Save className="w-3.5 h-3.5" /> Save README
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 h-[540px] divide-y md:divide-y-0 md:divide-x divide-[#2a2a32]">
              <textarea
                value={readmeText} onChange={(e) => setReadmeText(e.target.value)}
                className="w-full h-full p-4 bg-[#09090b] text-[#d4c7bc] font-mono text-sm focus:outline-none resize-none"
              />
              <div className="p-6 overflow-y-auto markdown-body bg-[#0e0e12]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{readmeText}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && <AnalyticsCard project={project} notes={notes} files={files} />}
      </main>

      <AiAssistant
        isOpen={aiDrawer.open}
        onClose={() => setAiDrawer({ ...aiDrawer, open: false })}
        title={aiDrawer.title}
        content={aiDrawer.content}
        onInsert={aiDrawer.onInsert}
      />
    </div>
  );
}