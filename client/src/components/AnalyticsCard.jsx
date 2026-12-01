import React from 'react';
import { BarChart3, FileText, Code2, Users } from 'lucide-react';

export default function AnalyticsCard({ project, notes, files }) {
  const totalItems = notes.length + files.length;

  const memberStats = project.members.map((member) => {
    const noteCount = notes.filter((n) => n.author?._id === member._id).length;
    const fileCount = files.filter((f) => f.uploadedBy?._id === member._id).length;
    const total = noteCount + fileCount;
    const percentage = totalItems > 0 ? Math.round((total / totalItems) * 100) : 0;
    return { ...member, noteCount, fileCount, total, percentage };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Users, label: 'Team Members', value: project.members.length },
          { icon: FileText, label: 'Markdown Notes', value: notes.length },
          { icon: Code2, label: 'Uploaded Files', value: files.length },
        ].map((s, i) => (
          <div key={i} className="cs-card flex items-center gap-4">
            <div className="cs-icon-badge" style={{ width: '2.75rem', height: '2.75rem' }}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-[#9a8d82]">{s.label}</p>
              <p className="text-2xl font-bold cs-text-gradient">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="cs-panel p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-[#fb923c]" />
          <h3 className="font-semibold cs-text-gradient">Team Contribution Breakdown</h3>
        </div>

        <div className="space-y-4">
          {memberStats.map((m) => (
            <div key={m._id} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-[#d4c7bc]">
                  {m.name} <span className="text-xs text-[#6b6058]">({m.email})</span>
                </span>
                <span className="text-[#9a8d82] text-xs">
                  {m.noteCount} notes • {m.fileCount} files ({m.percentage}%)
                </span>
              </div>
              <div className="cs-progress">
                <div className="cs-progress-bar" style={{ width: `${m.percentage}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}