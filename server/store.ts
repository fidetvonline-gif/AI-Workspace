import fs from 'fs';
import path from 'path';
import {
  Agent,
  AIModel,
  AIProvider,
  Conversation,
  KnowledgeFile,
  Project,
  ProviderId,
  ProviderKeysState,
  TaskItem,
  UserProfile,
} from '../src/types.js';

export interface AppState {
  user: UserProfile;
  providerKeys: ProviderKeysState;
  providers: AIProvider[];
  agents: Agent[];
  projects: Project[];
  files: KnowledgeFile[];
  conversations: Conversation[];
  tasks: TaskItem[];
}

export const INITIAL_USER: UserProfile = {
  id: 'usr_1',
  name: 'Fidelis Sibe',
  email: 'fidelissibe@gmail.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  role: 'superadmin',
};

export const AVAILABLE_MODELS: AIModel[] = [
  // Google
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    provider: 'google',
    description: 'High speed, multimodal intelligence for daily reasoning and execution.',
    contextWindow: '1,000,000 tokens',
    recommendedFor: 'Fast general tasks, quick chat, document summary',
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro',
    provider: 'google',
    description: 'Deep reasoning, advanced coding, complex research and multi-step logic.',
    contextWindow: '2,000,000 tokens',
    recommendedFor: 'Complex coding, deep research, mathematical reasoning',
    isPaidKeyRequired: true,
  },
  // OpenAI
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'Flagship high-intelligence multimodal model by OpenAI.',
    contextWindow: '128,000 tokens',
    recommendedFor: 'General problem solving, creative writing, vision',
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'Fast, lightweight model for everyday conversational tasks.',
    contextWindow: '128,000 tokens',
    recommendedFor: 'Speed, low cost, simple logic',
  },
  {
    id: 'gpt-5-preview',
    name: 'GPT-5 Agentic Reasoning',
    provider: 'openai',
    description: 'Advanced autonomous reasoning engine for complex agent tool calling.',
    contextWindow: '256,000 tokens',
    recommendedFor: 'Deep agentic tasks and long multi-step workflows',
  },
  // Anthropic
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    description: 'Industry leading benchmark for code generation, nuance, and structured analysis.',
    contextWindow: '200,000 tokens',
    recommendedFor: 'Software engineering, nuanced writing, document analysis',
  },
  {
    id: 'claude-3-7-sonnet',
    name: 'Claude 3.7 Hybrid Reasoning',
    provider: 'anthropic',
    description: 'Combines instantaneous answers with extended hybrid reasoning thinking process.',
    contextWindow: '200,000 tokens',
    recommendedFor: 'Complex architecture, logic puzzles, heavy refactoring',
  },
  {
    id: 'claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'anthropic',
    description: 'Deep analytical intelligence for top-tier writing and complex strategy.',
    contextWindow: '200,000 tokens',
    recommendedFor: 'Strategic analysis, high-level writing',
  },
  // OpenRouter
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    provider: 'openrouter',
    description: 'Open-weights reasoning model specializing in math and step-by-step logic.',
    contextWindow: '128,000 tokens',
    recommendedFor: 'Reasoning, algorithmic problems',
  },
];

export const INITIAL_PROVIDERS: AIProvider[] = [
  {
    id: 'google',
    name: 'Google Gemini',
    status: 'connected',
    hasKey: true, // System injected GEMINI_API_KEY available by default
    models: AVAILABLE_MODELS.filter((m) => m.provider === 'google'),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'openai',
    name: 'OpenAI (ChatGPT)',
    status: 'disconnected',
    hasKey: false,
    models: AVAILABLE_MODELS.filter((m) => m.provider === 'openai'),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    status: 'disconnected',
    hasKey: false,
    models: AVAILABLE_MODELS.filter((m) => m.provider === 'anthropic'),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'openrouter',
    name: 'OpenRouter (Multi-Provider)',
    status: 'disconnected',
    hasKey: false,
    models: AVAILABLE_MODELS.filter((m) => m.provider === 'openrouter'),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_AGENTS: Agent[] = [];

export const INITIAL_FILES: KnowledgeFile[] = [];

export const INITIAL_PROJECTS: Project[] = [];

export const INITIAL_CONVERSATIONS: Conversation[] = [];

export const INITIAL_TASKS: TaskItem[] = [];

// In-Memory Store Instance
class Store {
  private state: AppState;
  private readonly storePath = path.resolve(process.cwd(), 'data', 'store.json');

  constructor() {
    this.state = {
      user: INITIAL_USER,
      providerKeys: {},
      providers: INITIAL_PROVIDERS,
      agents: INITIAL_AGENTS,
      projects: INITIAL_PROJECTS,
      files: INITIAL_FILES,
      conversations: INITIAL_CONVERSATIONS,
      tasks: INITIAL_TASKS,
    };
    this.load();
  }

  private load() {
    try {
      const dataDir = path.dirname(this.storePath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        const loaded = JSON.parse(raw);
        this.state = { ...this.state, ...loaded };
        
        // Re-sync provider statuses based on loaded keys
        this.state.providers.forEach(prov => {
          const keyExists = this.state.providerKeys[`${prov.id}Key` as keyof ProviderKeysState];
          prov.hasKey = !!keyExists || (prov.id === 'google' && !!process.env.GEMINI_API_KEY);
          prov.status = prov.hasKey ? 'connected' : 'disconnected';
        });
      }
    } catch (err) {
      console.error('Failed to load store:', err);
    }
  }

  private save() {
    try {
      fs.writeFileSync(this.storePath, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save store:', err);
    }
  }

  getAppState(): AppState { return this.state; }
  getProviderKeys(): ProviderKeysState { return this.state.providerKeys; }

  setProviderKey(providerId: ProviderId, key: string) {
    if (providerId === 'google') this.state.providerKeys.googleKey = key;
    if (providerId === 'openai') this.state.providerKeys.openaiKey = key;
    if (providerId === 'anthropic') this.state.providerKeys.anthropicKey = key;
    if (providerId === 'openrouter') this.state.providerKeys.openrouterKey = key;

    const prov = this.state.providers.find((p) => p.id === providerId);
    if (prov) {
      prov.hasKey = !!key || (providerId === 'google' && !!process.env.GEMINI_API_KEY);
      prov.status = prov.hasKey ? 'connected' : 'disconnected';
      prov.updatedAt = new Date().toISOString();
    }
    this.save();
  }

  disconnectProvider(providerId: ProviderId) {
    if (providerId === 'google') this.state.providerKeys.googleKey = undefined;
    if (providerId === 'openai') this.state.providerKeys.openaiKey = undefined;
    if (providerId === 'anthropic') this.state.providerKeys.anthropicKey = undefined;
    if (providerId === 'openrouter') this.state.providerKeys.openrouterKey = undefined;

    const prov = this.state.providers.find((p) => p.id === providerId);
    if (prov) {
      prov.hasKey = providerId === 'google' && !!process.env.GEMINI_API_KEY;
      prov.status = prov.hasKey ? 'connected' : 'disconnected';
      prov.updatedAt = new Date().toISOString();
    }
    this.save();
  }

  getAgents(): Agent[] { return this.state.agents; }

  addAgent(agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>): Agent {
    const newAgent: Agent = {
      ...agent,
      id: `agent_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.agents.unshift(newAgent);
    this.save();
    return newAgent;
  }

  updateAgent(id: string, updates: Partial<Agent>): Agent | null {
    const index = this.state.agents.findIndex((a) => a.id === id);
    if (index === -1) return null;
    this.state.agents[index] = {
      ...this.state.agents[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.state.agents[index];
  }

  deleteAgent(id: string): boolean {
    const len = this.state.agents.length;
    this.state.agents = this.state.agents.filter((a) => a.id !== id);
    this.save();
    return this.state.agents.length < len;
  }

  getProjects(): Project[] { return this.state.projects; }

  addProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project {
    const newProj: Project = {
      ...project,
      id: `proj_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.projects.unshift(newProj);
    this.save();
    return newProj;
  }

  updateProject(id: string, updates: Partial<Project>): Project | null {
    const index = this.state.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    this.state.projects[index] = {
      ...this.state.projects[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.state.projects[index];
  }

  deleteProject(id: string): boolean {
    const len = this.state.projects.length;
    this.state.projects = this.state.projects.filter((p) => p.id !== id);
    this.save();
    return this.state.projects.length < len;
  }

  getFiles(): KnowledgeFile[] { return this.state.files; }

  addFile(file: Omit<KnowledgeFile, 'id' | 'uploadedAt'>): KnowledgeFile {
    const newFile: KnowledgeFile = {
      ...file,
      id: `file_${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    this.state.files.unshift(newFile);
    if (newFile.projectId) {
      const proj = this.state.projects.find((p) => p.id === newFile.projectId);
      if (proj && !proj.fileIds.includes(newFile.id)) {
        proj.fileIds.push(newFile.id);
      }
    }
    this.save();
    return newFile;
  }

  deleteFile(id: string): boolean {
    const len = this.state.files.length;
    this.state.files = this.state.files.filter((f) => f.id !== id);
    this.state.projects.forEach((p) => {
      p.fileIds = p.fileIds.filter((fid) => fid !== id);
    });
    this.save();
    return this.state.files.length < len;
  }

  getConversations(): Conversation[] { return this.state.conversations; }

  addConversation(conv: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>): Conversation {
    const newConv: Conversation = {
      ...conv,
      id: `conv_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.conversations.unshift(newConv);
    this.save();
    return newConv;
  }

  updateConversation(id: string, updates: Partial<Conversation>): Conversation | null {
    const index = this.state.conversations.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.state.conversations[index] = {
      ...this.state.conversations[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.state.conversations[index];
  }

  deleteConversation(id: string): boolean {
    const len = this.state.conversations.length;
    this.state.conversations = this.state.conversations.filter((c) => c.id !== id);
    this.save();
    return this.state.conversations.length < len;
  }

  getTasks(): TaskItem[] { return this.state.tasks; }

  addTask(task: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt' | 'progress' | 'logs'>): TaskItem {
    const newTask: TaskItem = {
      ...task,
      id: `task_${Date.now()}`,
      status: task.status || 'queued',
      progress: 0,
      logs: [
        {
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          level: 'info',
          message: 'Task created and added to queue.',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.tasks.unshift(newTask);
    this.save();
    return newTask;
  }

  updateTask(id: string, updates: Partial<TaskItem>): TaskItem | null {
    const index = this.state.tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;
    this.state.tasks[index] = {
      ...this.state.tasks[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.state.tasks[index];
  }

  addTaskLog(taskId: string, level: TaskItem['logs'][0]['level'], message: string) {
    const task = this.state.tasks.find((t) => t.id === taskId);
    if (task) {
      task.logs.push({
        id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        timestamp: new Date().toISOString(),
        level,
        message,
      });
      task.updatedAt = new Date().toISOString();
      this.save();
    }
  }

  deleteTask(id: string): boolean {
    const len = this.state.tasks.length;
    this.state.tasks = this.state.tasks.filter((t) => t.id !== id);
    this.save();
    return this.state.tasks.length < len;
  }
}

export const appStore = new Store();

