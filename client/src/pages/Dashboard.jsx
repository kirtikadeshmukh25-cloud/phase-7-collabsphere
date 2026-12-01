import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderGit2, Users, Globe, Lock } from 'lucide-react';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('React, Node.js, MongoDB');

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', { title, description, techStack });
      setTitle(''); setDescription(''); setShowModal(false); fetchProjects();
    } catch (err) { alert('Failed to create project'); }
  };

  return (
    <div className="min-h-screen bg-[#09090b]">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold cs-text-gradient">Your Projects</h1>
            <p className="text-sm text-[#9a8d82]">Manage repositories, markdown docs, and AI workflows.</p>
          </div>
          <button onClick={() => setShowModal(true)} className="cs-btn-orange cs-btn-md flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="cs-panel p-12 text-center">
            <div className="cs-icon-badge mx-auto mb-3" style={{ width: '3rem', height: '3rem' }}>
              <FolderGit2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-[#fff7ed]">No projects yet</h3>
            <p className="text-sm text-[#9a8d82] mt-1 mb-4">
              Create your first project to start collaborating with Gemini AI.
            </p>
            <button onClick={() => setShowModal(true)} className="cs-btn-orange cs-btn-md">
              Create Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj) => (
              <Link
                key={proj._id}
                to={`/project/${proj._id}`}
                className="cs-card cs-card-hover flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="cs-badge cs-badge-orange font-mono">{proj.techStack}</span>
                    {proj.isPublic ? (
                      <span className="cs-badge cs-badge-success">
                        <Globe className="w-3.5 h-3.5" /> Public
                      </span>
                    ) : (
                      <span className="cs-badge cs-badge-muted">
                        <Lock className="w-3.5 h-3.5" /> Private
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#fff7ed] group-hover:text-[#fdba74] transition">
                    {proj.title}
                  </h3>
                  <p className="text-sm text-[#9a8d82] mt-1 line-clamp-2">
                    {proj.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#2a2a32] flex items-center justify-between text-xs text-[#9a8d82]">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#6b6058]" /> {proj.members.length} Member(s)
                  </span>
                  <span>Owner: {proj.owner?.name}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
            <div className="cs-panel w-full max-w-md p-6 cs-glow-md">
              <h2 className="text-xl font-bold cs-text-gradient mb-4">Create New Project</h2>
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#d4c7bc] mb-1">Project Title</label>
                  <input
                    type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                    className="cs-input w-full px-3 py-2 text-sm"
                    placeholder="e.g., CollabSphere Core"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#d4c7bc] mb-1">Description</label>
                  <textarea
                    value={description} onChange={(e) => setDescription(e.target.value)}
                    className="cs-input w-full px-3 py-2 text-sm" rows="3"
                    placeholder="Brief scope of the project..."
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#d4c7bc] mb-1">Tech Stack</label>
                  <input
                    type="text" value={techStack} onChange={(e) => setTechStack(e.target.value)}
                    className="cs-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="cs-btn-ghost cs-btn-md">
                    Cancel
                  </button>
                  <button type="submit" className="cs-btn-orange cs-btn-md">Create Project</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}