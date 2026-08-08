const fs = require('fs');
const content = fs.readFileSync('server/store.ts', 'utf-8');

const updatedContent = content.replace(/class Store \{[\s\S]*\}\n\nexport const appStore = new Store\(\);/g, `class Store {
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
          const keyExists = this.state.providerKeys[\`\${prov.provider}Key\` as keyof ProviderKeysState];
          prov.hasKey = !!keyExists || (prov.provider === 'google' && !!process.env.GEMINI_API_KEY);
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
      id: \`agent_\${Date.now()}\`,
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
      id: \`proj_\${Date.now()}\`,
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
      id: \`file_\${Date.now()}\`,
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
      id: \`conv_\${Date.now()}\`,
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
      id: \`task_\${Date.now()}\`,
      status: task.status || 'queued',
      progress: 0,
      logs: [
        {
          id: \`log_\${Date.now()}\`,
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
        id: \`log_\${Date.now()}_\${Math.random().toString(36).substring(2, 5)}\`,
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
`);

fs.writeFileSync('server/store.ts', updatedContent);
console.log('Patched store.ts successfully');
