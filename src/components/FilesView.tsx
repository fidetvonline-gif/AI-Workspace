import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  FolderKanban,
  Eye,
  X,
  FileCheck,
  Search,
  Sparkles,
} from 'lucide-react';
import { KnowledgeFile, Project } from '../types';

interface FilesViewProps {
  files: KnowledgeFile[];
  projects: Project[];
  onUploadFile: (fileData: {
    name: string;
    size: number;
    type: string;
    content: string;
    projectId?: string;
    summary?: string;
    mimeType?: string;
  }) => Promise<void>;
  onDeleteFile: (fileId: string) => Promise<void>;
}

export const FilesView: React.FC<FilesViewProps> = ({
  files,
  projects,
  onUploadFile,
  onDeleteFile,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewFile, setPreviewFile] = useState<KnowledgeFile | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Manual File Upload states
  const [fileName, setFileName] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState('pdf');
  const [assignProjectId, setAssignProjectId] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const filteredFiles = files.filter((f) => {
    const matchesProj = selectedProjectId === 'All' || f.projectId === selectedProjectId;
    const matchesSearch =
      !searchQuery.trim() ||
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.summary && f.summary.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesProj && matchesSearch;
  });

  const handleManualUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim() || !fileContent.trim()) return;

    setIsUploading(true);
    try {
      await onUploadFile({
        name: fileName.trim().endsWith(`.${fileType}`) ? fileName.trim() : `${fileName.trim()}.${fileType}`,
        size: fileContent.length,
        type: fileType,
        content: fileContent,
        projectId: assignProjectId || undefined,
        summary: `Document uploaded: ${fileName.trim()}`,
      });
      setShowUploadModal(false);
      setFileName('');
      setFileContent('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleNativeFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nativeFile = e.target.files?.[0];
    if (!nativeFile) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const ext = nativeFile.name.split('.').pop() || 'txt';
      await onUploadFile({
        name: nativeFile.name,
        size: nativeFile.size,
        type: ext,
        content: text || `[Uploaded file ${nativeFile.name}]`,
        projectId: assignProjectId || undefined,
        summary: `Uploaded document ${nativeFile.name}`,
      });
      setShowUploadModal(false);
    };
    reader.readAsText(nativeFile);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-indigo-400" />
            <span>Knowledge Base & Document Index</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Upload PDFs, research papers, DOCX, CSVs, or text files for instant semantic retrieval by AI Agents.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-950/50 border border-indigo-500/30"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New File</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bento-card p-3.5 shadow-sm">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents by name or summary..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-zinc-400 font-semibold">Filter Project:</span>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="All">All Projects ({files.length})</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                📁 {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const droppedFile = e.dataTransfer.files?.[0];
          if (droppedFile) {
            const reader = new FileReader();
            reader.onload = async (event) => {
              const text = event.target?.result as string;
              const ext = droppedFile.name.split('.').pop() || 'txt';
              await onUploadFile({
                name: droppedFile.name,
                size: droppedFile.size,
                type: ext,
                content: text || `[Uploaded file ${droppedFile.name}]`,
                projectId: selectedProjectId !== 'All' ? selectedProjectId : undefined,
                summary: `Uploaded document ${droppedFile.name}`,
              });
            };
            reader.readAsText(droppedFile);
          } else {
            setShowUploadModal(true);
          }
        }}
        className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
          isDragOver
            ? 'border-indigo-500 bg-indigo-950/20 text-indigo-300'
            : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 text-zinc-400'
        }`}
        onClick={() => setShowUploadModal(true)}
      >
        <Upload className="w-8 h-8 mx-auto text-indigo-400 mb-2 animate-bounce" />
        <p className="text-xs font-semibold text-zinc-200">Drag & drop files here or click to browse</p>
        <p className="text-[11px] text-zinc-500 mt-1">Supports PDF, DOCX, TXT, CSV, XLSX, Markdown, JSON</p>
      </div>

      {/* Files List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredFiles.map((file) => {
          const matchedProj = projects.find((p) => p.id === file.projectId);

          return (
            <div
              key={file.id}
              className="bento-card hover:border-zinc-700 p-5 shadow-lg flex flex-col justify-between group transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-950 border border-indigo-800 text-indigo-400">
                    {file.type}
                  </span>
                  <button
                    onClick={() => onDeleteFile(file.id)}
                    className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-zinc-800 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors truncate">
                    {file.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {file.summary || 'Document extracted and indexed for RAG context.'}
                  </p>
                </div>

                {matchedProj && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300">
                    <FolderKanban className="w-3 h-3 text-purple-400" />
                    <span>{matchedProj.name}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
                <span className="font-mono">{(file.size / 1024).toFixed(1)} KB</span>
                <button
                  onClick={() => setPreviewFile(file)}
                  className="text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Text</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Document Text Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bento-card-glow p-6 w-full max-w-2xl shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-zinc-100">{previewFile.name}</h2>
              </div>
              <button onClick={() => setPreviewFile(null)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 bg-zinc-950 p-4 rounded-xl border border-zinc-800/80 font-mono text-xs text-zinc-300 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
              {previewFile.content}
            </div>

            <div className="pt-2 border-t border-zinc-800 flex justify-end shrink-0">
              <button
                onClick={() => setPreviewFile(null)}
                className="px-4 py-1.5 bg-zinc-800 text-zinc-200 text-xs font-medium rounded-xl hover:bg-zinc-700"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload File Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bento-card-glow p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-400" />
                <span>Upload & Extract Knowledge File</span>
              </h2>
              <button onClick={() => setShowUploadModal(false)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Native file upload button */}
            <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-center space-y-2">
              <span className="text-xs text-zinc-300 font-semibold block">Choose local file to parse</span>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.csv,.xlsx,.md,.json"
                onChange={handleNativeFileUpload}
                className="text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
              />
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-zinc-800"></div>
              <span className="flex-shrink mx-3 text-[10px] text-zinc-500 uppercase font-semibold">Or Paste Text Directly</span>
              <div className="flex-grow border-t border-zinc-800"></div>
            </div>

            <form onSubmit={handleManualUploadSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Document Name</label>
                <input
                  type="text"
                  required
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="e.g. Research_Literature_2026.pdf"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Extracted Text Content</label>
                <textarea
                  rows={5}
                  required
                  value={fileContent}
                  onChange={(e) => setFileContent(e.target.value)}
                  placeholder="Paste text content or document extract..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 font-mono focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">File Type</label>
                  <select
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none"
                  >
                    <option value="pdf">PDF</option>
                    <option value="docx">DOCX</option>
                    <option value="txt">TXT</option>
                    <option value="csv">CSV</option>
                    <option value="json">JSON</option>
                    <option value="md">Markdown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Assign to Project</label>
                  <select
                    value={assignProjectId}
                    onChange={(e) => setAssignProjectId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none"
                  >
                    <option value="">-- No Project --</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        📁 {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-medium hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium shadow-md border border-indigo-500/30"
                >
                  Upload & Index
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
