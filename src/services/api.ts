import { AppState, Agent, Project, KnowledgeFile, Conversation, TaskItem } from '../types.js';

export async function fetchAppState(): Promise<AppState> {
  const res = await fetch('/api/workspace-data');
  if (!res.ok) throw new Error('Failed to load application state');
  return res.json();
}

export async function setProviderKeyApi(providerId: string, key: string) {
  const res = await fetch('/api/providers/key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ providerId, key }),
  });
  if (!res.ok) throw new Error('Failed to set provider API key');
  return res.json();
}

export async function disconnectProviderApi(providerId: string) {
  const res = await fetch('/api/providers/disconnect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ providerId }),
  });
  if (!res.ok) throw new Error('Failed to disconnect provider');
  return res.json();
}

export async function createAgentApi(agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>): Promise<Agent> {
  const res = await fetch('/api/agents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(agent),
  });
  if (!res.ok) throw new Error('Failed to create agent');
  return res.json();
}

export async function updateAgentApi(id: string, updates: Partial<Agent>): Promise<Agent> {
  const res = await fetch(`/api/agents/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Failed to update agent');
  return res.json();
}

export async function deleteAgentApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/agents/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete agent');
  const data = await res.json();
  return data.success;
}

export async function createProjectApi(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  });
  if (!res.ok) throw new Error('Failed to create project');
  return res.json();
}

export async function updateProjectApi(id: string, updates: Partial<Project>): Promise<Project> {
  const res = await fetch(`/api/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Failed to update project');
  return res.json();
}

export async function deleteProjectApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete project');
  const data = await res.json();
  return data.success;
}

export async function uploadFileApi(file: {
  name: string;
  size?: number;
  type?: string;
  content: string;
  projectId?: string;
  summary?: string;
  mimeType?: string;
}): Promise<KnowledgeFile> {
  const res = await fetch('/api/files', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(file),
  });
  if (!res.ok) throw new Error('Failed to upload file');
  return res.json();
}

export async function deleteFileApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/files/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete file');
  const data = await res.json();
  return data.success;
}

export async function createConversationApi(data: {
  title?: string;
  projectId?: string;
  agentId?: string;
  modelId?: string;
}): Promise<Conversation> {
  const res = await fetch('/api/conversations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create conversation');
  return res.json();
}

export async function updateConversationApi(id: string, updates: Partial<Conversation>): Promise<Conversation> {
  const res = await fetch(`/api/conversations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Failed to update conversation');
  return res.json();
}

export async function deleteConversationApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete conversation');
  const data = await res.json();
  return data.success;
}

export async function sendMessageApi(
  conversationId: string,
  payload: { prompt: string; attachedFileIds?: string[]; agentId?: string; modelId?: string }
) {
  const res = await fetch(`/api/conversations/${conversationId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send message');
  }
  return res.json();
}

export async function createTaskApi(task: {
  title: string;
  description: string;
  agentId: string;
  projectId?: string;
  modelId: string;
  fileIds?: string[];
  plan?: string[];
}): Promise<TaskItem> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  if (!res.ok) throw new Error('Failed to create task');
  return res.json();
}

export async function executeTaskApi(taskId: string): Promise<TaskItem> {
  const res = await fetch(`/api/tasks/${taskId}/execute`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to execute task');
  return res.json();
}

export async function deleteTaskApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete task');
  const data = await res.json();
  return data.success;
}
