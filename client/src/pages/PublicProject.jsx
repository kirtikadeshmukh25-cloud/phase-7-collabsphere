import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Layers, Globe, FileText, Code2 } from 'lucide-react';
import api from '../services/api';

export default function PublicProject() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPublic = async () => {
      try { const res = await api.get(`/projects/public/${slug}`); setData(res.data); }
      catch { setError('This project is private or does not exist.'); }
    };
    fetchPublic();
  }, [slug]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center text-[#d4c7bc] cs-dotgrid">
        <p className="text-lg font-semibold mb-3">{error}</p>
        <Link to="/login" className="text-[#fdba74] hover:text-[#fb923c] text-sm underline">
          Go to CollabSphere Login
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-[#9a8d82]">
        Loading...
      </div>
    );
  }

  const { project, notes, files } = data;

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fff7ed]">
      <header className="cs-glass px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg">
          <div className="cs-icon-badge"><Layers className="w-5 h-5" /></div>
          <span className="cs-text-gradient">CollabSphere</span>
        </div>
        <span className="cs-badge cs-badge-success">
          <Globe className="w-3.5 h-3.5" /> Read-Only Public Showcase
        </span>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="cs-panel p-6 cs-card-glow">
          <span className="cs-badge cs-badge-orange font-mono">{project.techStack}</span>
          <h1 className="text-3xl font-bold cs-text-gradient mt-2">{project.title}</h1>
          <p className="text-[#d4c7bc] mt-2">{project.description}</p>
          <p className="text-xs text-[#6b6058] mt-4">
            Created by {project.owner?.name} • {project.members.length} Contributor(s)
          </p>
        </div>

        <div className="cs-panel p-8 markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{project.readme}</ReactMarkdown>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cs-panel p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-3 text-[#fff7ed]">
              <FileText className="w-4 h-4 text-[#fb923c]" /> Documentation Notes ({notes.length})
            </h3>
            <ul className="space-y-2 text-sm">
              {notes.map((n) => (
                <li key={n._id} className="p-2.5 bg-[#09090b] rounded-lg border border-[#2a2a32] text-[#d4c7bc]">
                  {n.title}
                </li>
              ))}
            </ul>
          </div>

          <div className="cs-panel p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-3 text-[#fff7ed]">
              <Code2 className="w-4 h-4 text-[#4ade80]" /> Project Files ({files.length})
            </h3>
            <ul className="space-y-2 text-sm">
              {files.map((f) => (
                <li key={f._id} className="p-2.5 bg-[#09090b] rounded-lg border border-[#2a2a32] font-mono text-xs text-[#d4c7bc]">
                  {f.originalName}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}