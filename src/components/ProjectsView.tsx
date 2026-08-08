import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  Plus,
  FileText,
  MessageSquare,
  CheckSquare,
  X,
  Edit3,
  Trash2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Project, KnowledgeFile, Conversation, TaskItem } from '../types';

interface ProjectsViewProps {
  projects: Project[];
  files: KnowledgeFile[];
  conversations: Conversation[];
  tasks: TaskItem[];
  onCreateProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onOpenProjectChat: (projectId: string) => void;
  onOpenProjectTask: (projectId: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  files,
  conversations,
  tasks,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onOpenProjectChat,
  onOpenProjectTask,
}) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [color, setColor] = useState('#3b82f6');

  const colorOptions = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    if (!editingProject || !isModalOpen) return;

    const hasChanges = 
      name !== editingProject.name ||
      description !== editingProject.description ||
      instructions !== editingProject.instructions ||
      color !== editingProject.color;

    if (!hasChanges) {
      setSaveStatus('idle');
      return;
    }

    setSaveStatus('saving');
    const timer = setTimeout(async () => {
      await onUpdateProject(editingProject.id, {
        name,
        description,
        instructions,
        color,
      });
      setSaveStatus('saved');
    }, 1000);

    return () => clearTimeout(timer);
  }, [name, description, instructions, color, editingProject, isModalOpen, onUpdateProject]);

  const handleOpenCreateModal = () => {
    setEditingProject(null);
    setName('');
    setDescription('');
    setInstructions('Always maintain project-specific context and guidelines...');
    setColor('#3b82f6');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (proj: Project) => {
    setEditingProject(proj);
    setName(proj.name);
    setDescription(proj.description);
    setInstructions(proj.instructions);
    setColor(proj.color);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingProject) {
      await onUpdateProject(editingProject.id, {
        name,
        description,
        instructions,
        color,
      });
    } else {
      await onCreateProject({
        name,
        description,
        instructions,
        color,
        fileIds: [],
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
            <FolderKanban className="w-7 h-7 text-purple-400" />
            <span>Project Workspaces</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Organize AI tasks, uploaded documents, and conversations with persistent project context and guidelines.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-950/50 border border-indigo-500/30"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid (Bento Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => {
          const projFiles = files.filter((f) => proj.fileIds.includes(f.id) || f.projectId === proj.id);
          const projConvs = conversations.filter((c) => c.projectId === proj.id);
          const projTasks = tasks.filter((t) => t.projectId === proj.id);

          return (
            <div
              key={proj.id}
              className="bento-card p-5 flex flex-col justify-between group transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: proj.color }} />
                    <h3 className="text-base font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors">
                      {proj.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(proj)}
                      className="p-1.5 text-zinc-400 hover:text-indigo-400 rounded-lg hover:bg-zinc-800 transition-colors"
                      title="Edit project guidelines"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteProject(proj.id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-lg hover:bg-zinc-800 transition-colors"
                      title="Delete project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                  {proj.description}
                </p>

                {/* Metrics Stats */}
                <div className="grid grid-cols-3 gap-2 py-2 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/80 text-center">
                  <div>
                    <div className="text-sm font-bold text-indigo-400">{projFiles.length}</div>
                    <div className="text-[10px] text-zinc-500 uppercase">Files</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-purple-400">{projConvs.length}</div>
                    <div className="text-[10px] text-zinc-500 uppercase">Chats</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-emerald-400">{projTasks.length}</div>
                    <div className="text-[10px] text-zinc-500 uppercase">Tasks</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedProject(proj)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                >
                  <span>Project Hub & Context</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onOpenProjectChat(proj.id)}
                  className="px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors border border-indigo-500/30"
                >
                  Start Project Chat
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Project Detail Drawer / Modal */}
      {selectedProject && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bento-card-glow p-6 w-full max-w-3xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: selectedProject.color }} />
                <h2 className="text-lg font-bold text-zinc-100">{selectedProject.name}</h2>
              </div>
              <button onClick={() => setSelectedProject(null)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Persistent Instructions Callout */}
            <div className="bg-indigo-950/40 border border-indigo-900/60 p-4 rounded-xl space-y-2">
              <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Persistent Project Instructions & Context</span>
              </div>
              <p className="text-xs text-zinc-300 whitespace-pre-wrap font-mono">
                {selectedProject.instructions}
              </p>
            </div>

            {/* Files & Documents attached to project */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Knowledge Base Documents ({files.filter((f) => selectedProject.fileIds.includes(f.id) || f.projectId === selectedProject.id).length})</span>
              </h3>
              <div className="space-y-2">
                {files
                  .filter((f) => selectedProject.fileIds.includes(f.id) || f.projectId === selectedProject.id)
                  .map((f) => (
                    <div key={f.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                      <div className="truncate flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <div className="font-semibold text-zinc-200 truncate">{f.name}</div>
                          <div className="text-[11px] text-zinc-500 truncate">{f.summary || 'Document extracted'}</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono">{(f.size / 1024).toFixed(0)} KB</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  onOpenProjectTask(selectedProject.id);
                  setSelectedProject(null);
                }}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs rounded-xl"
              >
                Create Project Task
              </button>
              <button
                onClick={() => {
                  onOpenProjectChat(selectedProject.id);
                  setSelectedProject(null);
                }}
                className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs rounded-xl shadow-md border border-indigo-500/30"
              >
                Launch Project Conversation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bento-card-glow p-6 w-full max-w-xl shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-purple-400" />
                <span>{editingProject ? 'Edit Project' : 'Create New Project Workspace'}</span>
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. FIDE TV Website"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Core purpose of this workspace..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Persistent Project Instructions</label>
                <textarea
                  rows={4}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Guidelines injected into all AI agent tasks in this project..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 font-mono focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Color Theme</label>
                <div className="flex items-center gap-3">
                  {colorOptions.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        color === c ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
                <div className="text-zinc-400">
                  {editingProject && (
                    <span className="flex items-center gap-2">
                      {saveStatus === 'saving' && <span className="animate-pulse">Saving...</span>}
                      {saveStatus === 'saved' && <span className="text-green-400">Saved</span>}
                    </span>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-medium hover:bg-zinc-700"
                  >
                    {editingProject ? 'Close' : 'Cancel'}
                  </button>
                  {!editingProject && (
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium shadow-md border border-indigo-500/30"
                    >
                      Create Project
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
