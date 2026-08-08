export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

export type ProviderId = 'google' | 'openai' | 'anthropic' | 'openrouter';

export interface AIModel {
  id: string;
  name: string;
  provider: ProviderId;
  description: string;
  contextWindow: string;
  recommendedFor: string;
  isPaidKeyRequired?: boolean;
}

export interface AIProvider {
  id: ProviderId;
  name: string;
  status: 'connected' | 'disconnected';
  hasKey: boolean;
  models: AIModel[];
  updatedAt: string;
}

export interface AgentToolsPermissions {
  fileReading: boolean;
  webSearch: boolean;
  codeExecution: boolean;
  dataAnalysis: boolean;
  documentGeneration: boolean;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  defaultModel: string;
  provider: ProviderId;
  temperature: number;
  tools: AgentToolsPermissions;
  icon: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  isPreset?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  instructions: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  fileIds: string[];
}

export interface KnowledgeFile {
  id: string;
  name: string;
  size: number;
  type: string; // pdf, docx, txt, csv, xlsx, json, md, image
  uploadedAt: string;
  projectId?: string;
  content: string; // extracted text content
  mimeType: string;
  summary?: string;
}

export interface ToolCallExecution {
  id: string;
  tool: string;
  args: Record<string, any>;
  result?: any;
  status: 'running' | 'completed' | 'failed';
}

export interface ExecutionStep {
  id: string;
  step: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  resultDetails?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  content: string;
  timestamp: string;
  attachedFiles?: { id: string; name: string; type: string }[];
  toolCalls?: ToolCallExecution[];
  executionSteps?: ExecutionStep[];
  modelUsed?: string;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface Conversation {
  id: string;
  title: string;
  projectId?: string;
  agentId: string;
  modelId: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  archived?: boolean;
}

export type TaskStatus = 'draft' | 'queued' | 'running' | 'waiting' | 'completed' | 'failed' | 'cancelled';

export interface TaskLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'tool' | 'error' | 'success';
  message: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  agentId: string;
  projectId?: string;
  modelId: string;
  status: TaskStatus;
  fileIds: string[];
  progress: number; // 0 - 100
  plan: string[];
  currentStepIndex?: number;
  output?: string;
  logs: TaskLog[];
  createdAt: string;
  updatedAt: string;
}

export interface ProviderKeysState {
  googleKey?: string;
  openaiKey?: string;
  anthropicKey?: string;
  openrouterKey?: string;
}

export interface AppState {
  user: UserProfile;
  providers: AIProvider[];
  providerKeys: ProviderKeysState;
  agents: Agent[];
  projects: Project[];
  files: KnowledgeFile[];
  conversations: Conversation[];
  tasks: TaskItem[];
}
