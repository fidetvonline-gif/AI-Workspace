import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import {
  Send,
  Paperclip,
  Bot,
  Zap,
  Copy,
  Check,
  Download,
  RotateCcw,
  Sparkles,
  FileText,
  ChevronDown,
  Info,
  CheckCircle2,
  Cpu,
  Layers,
  Globe,
  Trash2,
  Mic,
  MicOff,
  Upload,
} from 'lucide-react';
import {
  Agent,
  AIModel,
  Conversation,
  KnowledgeFile,
  Project,
  ChatMessage,
} from '../types';

interface ChatViewProps {
  conversation: Conversation | null;
  agents: Agent[];
  models: AIModel[];
  projects: Project[];
  files: KnowledgeFile[];
  onUploadFile?: (fileData: any) => Promise<void>;
  onSendMessage: (
    conversationId: string,
    prompt: string,
    attachedFileIds: string[],
    agentId: string,
    modelId: string
  ) => Promise<void>;
  onNewChat: () => void;
  onDeleteConversation: (convId: string) => void;
  onUpdateConversationTitle: (convId: string, newTitle: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversation,
  agents,
  models,
  projects,
  files,
  onUploadFile,
  onSendMessage,
  onNewChat,
  onDeleteConversation,
  onUpdateConversationTitle,
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState(conversation?.agentId || 'agent_general');
  const [selectedModelId, setSelectedModelId] = useState(conversation?.modelId || 'gemini-3.6-flash');
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(conversation?.projectId);
  const [attachedFileIds, setAttachedFileIds] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [showSystemInfo, setShowSystemInfo] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(conversation?.title || 'New Conversation');
  const [isDragOver, setIsDragOver] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversation) {
      setSelectedAgentId(conversation.agentId || 'agent_general');
      setSelectedModelId(conversation.modelId || 'gemini-3.6-flash');
      setSelectedProjectId(conversation.projectId);
      setTitleInput(conversation.title || 'New Conversation');
    }
  }, [conversation]);

  // Draft persistence
  useEffect(() => {
    const convId = conversation?.id || 'new';
    const draftKey = `chat_draft_${convId}`;
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      setPrompt(savedDraft);
    } else {
      setPrompt('');
    }
  }, [conversation?.id]);

  useEffect(() => {
    const convId = conversation?.id || 'new';
    const draftKey = `chat_draft_${convId}`;
    if (prompt.trim() !== '') {
      localStorage.setItem(draftKey, prompt);
    } else {
      localStorage.removeItem(draftKey);
    }
  }, [prompt, conversation?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages, isSending]);

  const fallbackAgent = { id: 'agent_fallback', name: 'General Assistant', defaultModel: 'gemini-3.6-flash', systemInstruction: 'You are a helpful AI assistant.', temperature: 0.7, category: 'General' };
  const activeAgent = agents.find((a) => a.id === selectedAgentId) || agents[0] || fallbackAgent;
  const activeModel = models.find((m) => m.id === selectedModelId) || models[0];
  const activeProject = projects.find((p) => p.id === selectedProjectId);

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setPrompt((prev) => prev + transcript + ' ');
          } else {
            currentTranscript += transcript;
          }
        }
        // Optionally handle interim results if needed
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access was denied. Please allow microphone permissions to use dictation.');
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        alert('Web Speech API is not supported in this browser.');
      }
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || isSending || !conversation) return;

    const userPrompt = prompt;
    const currentFiles = [...attachedFileIds];
    setPrompt('');
    setAttachedFileIds([]);
    setIsSending(true);

    try {
      await onSendMessage(conversation.id, userPrompt, currentFiles, selectedAgentId, selectedModelId);
    } catch (err) {
      console.error('Error in send chat:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyText = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleDownloadOutput = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleFile = (fid: string) => {
    setAttachedFileIds((prev) =>
      prev.includes(fid) ? prev.filter((id) => id !== fid) : [...prev, fid]
    );
  };

  const handleTitleSubmit = () => {
    if (conversation && titleInput.trim()) {
      onUpdateConversationTitle(conversation.id, titleInput.trim());
      setIsEditingTitle(false);
    }
  };

  if (!conversation) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[#09090b] text-zinc-200">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 shadow-xl">
          <Bot className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-zinc-100">AI Chat Session</h2>
        <p className="text-zinc-400 text-sm mt-1 max-w-md">
          Start a multi-model conversation or select an existing thread from the sidebar.
        </p>
        <button
          onClick={onNewChat}
          className="mt-6 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs rounded-xl shadow-lg transition-all border border-indigo-500/30"
        >
          Start New Conversation
        </button>
      </div>
    );
  }

  return (
    <div 
      className="flex flex-col h-full bg-[#09090b] text-zinc-100 relative"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile && onUploadFile) {
          const reader = new FileReader();
          reader.onload = async (event) => {
            const text = event.target?.result as string;
            const ext = droppedFile.name.split('.').pop() || 'txt';
            await onUploadFile({
              name: droppedFile.name,
              size: droppedFile.size,
              type: ext,
              content: text || `[Uploaded file ${droppedFile.name}]`,
              summary: `Uploaded document ${droppedFile.name}`,
              projectId: selectedProjectId,
            });
          };
          reader.readAsText(droppedFile);
        }
      }}
    >
      {isDragOver && (
        <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-sm z-50 flex items-center justify-center border-4 border-dashed border-indigo-500 rounded-2xl m-4 pointer-events-none">
          <div className="bg-zinc-900 p-6 rounded-xl shadow-2xl flex flex-col items-center">
            <Upload className="w-12 h-12 text-indigo-400 mb-3 animate-bounce" />
            <p className="text-lg font-bold text-zinc-100">Drop file to upload</p>
          </div>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="p-3.5 px-6 bg-[#0c0c0e] border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {isEditingTitle ? (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
              className="bg-zinc-900 text-sm font-semibold text-zinc-100 border border-indigo-500 rounded-lg px-2.5 py-1 focus:outline-none"
              autoFocus
            />
          ) : (
            <h1
              onClick={() => setIsEditingTitle(true)}
              className="text-sm font-semibold text-zinc-100 truncate cursor-pointer hover:text-indigo-400 transition-colors flex items-center gap-2"
              title="Click to rename conversation"
            >
              <span>{conversation.title || 'Untitled Conversation'}</span>
            </h1>
          )}

          {activeProject && (
            <span
              className="text-[10px] font-medium px-2.5 py-0.5 rounded-lg border text-zinc-300 shrink-0"
              style={{ backgroundColor: `${activeProject.color}20`, borderColor: `${activeProject.color}50` }}
            >
              📁 {activeProject.name}
            </span>
          )}
        </div>

        {/* Controls Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Agent Selector */}
          <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-700/80 rounded-xl px-2.5 py-1 text-xs text-zinc-200">
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              className="bg-transparent text-zinc-200 font-medium focus:outline-none cursor-pointer"
            >
              {agents.map((ag) => (
                <option key={ag.id} value={ag.id} className="bg-zinc-900 text-zinc-200">
                  {ag.name}
                </option>
              ))}
            </select>
          </div>

          {/* Model Selector */}
          <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-700/80 rounded-xl px-2.5 py-1 text-xs text-zinc-200">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="bg-transparent text-zinc-200 font-medium focus:outline-none cursor-pointer"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id} className="bg-zinc-900 text-zinc-200">
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* System Info Button */}
          <button
            type="button"
            onClick={() => setShowSystemInfo(!showSystemInfo)}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="System prompt and agent settings"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteConversation(conversation.id)}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-rose-950/50 border border-zinc-700/80 text-zinc-400 hover:text-rose-400 transition-colors"
            title="Delete conversation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* System Prompt & Instructions Overlay Drawer */}
      {showSystemInfo && activeAgent && (
        <div className="bg-zinc-900/95 border-b border-zinc-800 p-4 text-xs space-y-2 animate-in slide-in-from-top duration-200 backdrop-blur-md">
          <div className="flex items-center justify-between font-semibold text-indigo-400">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              <span>Active Agent Configuration: {activeAgent.name}</span>
            </span>
            <button onClick={() => setShowSystemInfo(false)} className="text-zinc-400 hover:text-zinc-200">✕</button>
          </div>
          <div className="text-zinc-300 font-mono bg-zinc-950 p-3 rounded-xl border border-zinc-800 max-h-32 overflow-y-auto whitespace-pre-wrap">
            {activeAgent.systemInstruction}
          </div>
          <div className="flex flex-wrap gap-4 text-zinc-400 text-[11px] pt-1">
            <span>Default Model: <strong className="text-zinc-200">{activeAgent.defaultModel}</strong></span>
            <span>Temperature: <strong className="text-zinc-200">{activeAgent.temperature}</strong></span>
            <span>Category: <strong className="text-zinc-200">{activeAgent.category}</strong></span>
          </div>
        </div>
      )}

      {/* Messages Scroll Container */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar">
        {conversation.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-zinc-400 py-12">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-indigo-400 shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">Conversation Initialized</h3>
              <p className="text-xs text-zinc-500 mt-1">
                You are chatting with <span className="text-indigo-400 font-medium">{activeAgent.name}</span> using <span className="text-amber-400 font-medium">{activeModel.name}</span>.
              </p>
            </div>
          </div>
        ) : (
          conversation.messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
              >
                <div className="flex items-center gap-2 text-[11px] text-zinc-500 px-1">
                  <span className="font-medium text-zinc-400">
                    {isUser ? 'You' : `${activeAgent.name}`}
                  </span>
                  <span>•</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-3xl rounded-2xl p-4 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-br-none shadow-lg'
                      : 'bento-card text-zinc-100 rounded-bl-none shadow-lg space-y-3'
                  }`}
                >
                  {/* User attached files preview */}
                  {isUser && msg.attachedFiles && msg.attachedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2 pb-2 border-b border-indigo-500/40">
                      {msg.attachedFiles.map((af) => (
                        <span key={af.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-700/60 text-indigo-100 text-xs">
                          <FileText className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{af.name}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Main Message Text */}
                  <div className="font-sans text-zinc-100 [&>p]:mb-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&_a]:text-indigo-400 [&_a]:underline [&>pre]:bg-zinc-900 [&>pre]:p-3 [&>pre]:rounded-lg [&>pre]:overflow-x-auto [&>h1]:text-xl [&>h1]:font-bold [&>h2]:text-lg [&>h2]:font-bold [&>h3]:text-md [&>h3]:font-bold">
                    <Markdown>{msg.content}</Markdown>
                  </div>

                  {/* Actions Footer */}
                  {!isUser && (
                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-end text-xs text-zinc-400">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyText(msg.content, msg.id)}
                          className="flex items-center gap-1 hover:text-zinc-200 px-2 py-1 rounded-lg bg-zinc-800/80 transition-colors"
                          title="Copy response text"
                        >
                          {copiedMsgId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[11px]">{copiedMsgId === msg.id ? 'Copied' : 'Copy to Clipboard'}</span>
                        </button>
                        <button
                          onClick={() => handleDownloadOutput(msg.content, `AI_Agent_Output_${msg.id}`)}
                          className="flex items-center gap-1 hover:text-zinc-200 px-2 py-1 rounded-lg bg-zinc-800/80 transition-colors"
                          title="Download Markdown document"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="text-[11px]">Export</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bento-card text-xs text-zinc-300 max-w-xl animate-pulse">
            <Bot className="w-5 h-5 text-indigo-400 animate-spin" />
            <div>
              <div className="font-semibold text-indigo-300">Agent Reasoning in Progress...</div>
              <div className="text-zinc-400 text-[11px]">Executing tool calls & context integration</div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-[#0c0c0e] border-t border-zinc-800/80 shrink-0">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto space-y-2">
          {/* Active attached files preview */}
          {attachedFileIds.length > 0 && (
            <div className="flex flex-wrap gap-2 px-1">
              {attachedFileIds.map((fid) => {
                const file = files.find((f) => f.id === fid);
                return (
                  <span key={fid} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs">
                    <FileText className="w-3 h-3" />
                    <span className="truncate max-w-[160px]">{file?.name}</span>
                    <button type="button" onClick={() => toggleFile(fid)} className="text-zinc-400 hover:text-white ml-1">×</button>
                  </span>
                );
              })}
            </div>
          )}

          <div className="relative flex items-center bg-zinc-950 border border-zinc-800 focus-within:border-indigo-500 rounded-2xl p-2 shadow-inner">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Message ${activeAgent.name}... (Press Shift+Enter for newline)`}
              className="w-full bg-transparent text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none resize-none min-h-[44px] max-h-32 p-1.5 custom-scrollbar"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />

            <div className="flex items-center gap-2 pl-2">
              <button
                type="button"
                onClick={() => setShowFilePicker(!showFilePicker)}
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors relative"
                title="Attach Knowledge File"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-2 rounded-xl transition-all shadow-md border relative flex items-center justify-center ${
                  isRecording 
                    ? 'bg-red-500/20 text-red-400 border-red-500/50 hover:bg-red-500/30' 
                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border-transparent'
                }`}
                title={isRecording ? 'Stop Recording' : 'Start Dictation'}
              >
                {isRecording && (
                  <span className="absolute inset-0 rounded-xl bg-red-400/40 animate-ping" />
                )}
                {isRecording ? <MicOff className="w-4 h-4 relative z-10" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="submit"
                disabled={!prompt.trim() || isSending}
                className="p-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-md border border-indigo-500/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            {/* File Picker Popup */}
            {showFilePicker && (
              <div className="absolute right-0 bottom-14 w-80 bg-zinc-900 border border-zinc-700 rounded-2xl p-3 shadow-2xl z-30 space-y-2">
                <div className="text-xs font-semibold text-zinc-300 border-b border-zinc-800 pb-1.5 flex justify-between">
                  <span>Attach Knowledge File</span>
                  <button type="button" onClick={() => setShowFilePicker(false)} className="text-zinc-500 hover:text-zinc-300">✕</button>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1 custom-scrollbar">
                  {files.map((file) => {
                    const isAttached = attachedFileIds.includes(file.id);
                    return (
                      <div
                        key={file.id}
                        onClick={() => toggleFile(file.id)}
                        className={`p-2 rounded-lg text-xs cursor-pointer flex items-center justify-between border transition-colors ${
                          isAttached ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200' : 'bg-zinc-800/40 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        <div className="truncate flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                          <span className="truncate">{file.name}</span>
                        </div>
                        {isAttached && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
                {onUploadFile && (
                  <div className="pt-2 mt-2 border-t border-zinc-800">
                    <label className="cursor-pointer flex items-center justify-center w-full py-1.5 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 transition-colors text-xs font-medium gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" />
                      Upload Local File
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.docx,.txt,.csv,.xlsx,.md,.json"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file && onUploadFile) {
                            const reader = new FileReader();
                            reader.onload = async (event) => {
                              const text = event.target?.result as string;
                              const ext = file.name.split('.').pop() || 'txt';
                              await onUploadFile({
                                name: file.name,
                                size: file.size,
                                type: ext,
                                content: text || `[Uploaded file ${file.name}]`,
                                summary: `Uploaded document ${file.name}`,
                                projectId: selectedProjectId,
                              });
                            };
                            reader.readAsText(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
