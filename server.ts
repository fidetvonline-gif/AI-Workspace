import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { appStore } from './server/store.js';
import { processChatCompletion, executeTaskAgent } from './server/ai-orchestrator.js';



async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // --- API ROUTES FIRST ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Get full app state
  app.get('/api/workspace-data', (req, res) => {
    res.json(appStore.getAppState());
  });

  // API Providers & Credentials
  app.post('/api/providers/key', (req, res) => {
    const { providerId, key } = req.body;
    if (!providerId) {
      return res.status(400).json({ error: 'providerId is required' });
    }
    appStore.setProviderKey(providerId, key || '');
    res.json({ success: true, providers: appStore.getAppState().providers, providerKeys: appStore.getProviderKeys() });
  });

  app.post('/api/providers/disconnect', (req, res) => {
    const { providerId } = req.body;
    if (!providerId) {
      return res.status(400).json({ error: 'providerId is required' });
    }
    appStore.disconnectProvider(providerId);
    res.json({ success: true, providers: appStore.getAppState().providers, providerKeys: appStore.getProviderKeys() });
  });

  // Agents API
  app.get('/api/agents', (req, res) => {
    res.json(appStore.getAgents());
  });

  app.post('/api/agents', (req, res) => {
    const newAgent = appStore.addAgent(req.body);
    res.status(201).json(newAgent);
  });

  app.put('/api/agents/:id', (req, res) => {
    const updated = appStore.updateAgent(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Agent not found' });
    res.json(updated);
  });

  app.delete('/api/agents/:id', (req, res) => {
    const success = appStore.deleteAgent(req.params.id);
    res.json({ success });
  });

  // Projects API
  app.get('/api/projects', (req, res) => {
    res.json(appStore.getProjects());
  });

  app.post('/api/projects', (req, res) => {
    const newProj = appStore.addProject(req.body);
    res.status(201).json(newProj);
  });

  app.put('/api/projects/:id', (req, res) => {
    const updated = appStore.updateProject(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Project not found' });
    res.json(updated);
  });

  app.delete('/api/projects/:id', (req, res) => {
    const success = appStore.deleteProject(req.params.id);
    res.json({ success });
  });

  // Knowledge Files API
  app.get('/api/files', (req, res) => {
    res.json(appStore.getFiles());
  });

  app.post('/api/files', (req, res) => {
    const { name, size, type, content, projectId, summary, mimeType } = req.body;
    if (!name || !content) {
      return res.status(400).json({ error: 'Name and content are required' });
    }
    const newFile = appStore.addFile({
      name,
      size: size || content.length,
      type: type || 'txt',
      content,
      projectId,
      summary: summary || `Uploaded ${type || 'document'} file`,
      mimeType: mimeType || 'text/plain',
    });
    res.status(201).json(newFile);
  });

  app.delete('/api/files/:id', (req, res) => {
    const success = appStore.deleteFile(req.params.id);
    res.json({ success });
  });

  // Conversations API
  app.get('/api/conversations', (req, res) => {
    res.json(appStore.getConversations());
  });

  app.post('/api/conversations', (req, res) => {
    const { title, projectId, agentId, modelId } = req.body;
    const newConv = appStore.addConversation({
      title: title || 'New Conversation',
      projectId,
      agentId: agentId || 'agent_general',
      modelId: modelId || 'gemini-3.6-flash',
      messages: [],
    });
    res.status(201).json(newConv);
  });

  app.put('/api/conversations/:id', (req, res) => {
    const updated = appStore.updateConversation(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Conversation not found' });
    res.json(updated);
  });

  app.delete('/api/conversations/:id', (req, res) => {
    const success = appStore.deleteConversation(req.params.id);
    res.json({ success });
  });

  // Send message to conversation & execute AI Agent response
  app.post('/api/conversations/:id/messages', async (req, res) => {
    const convId = req.params.id;
    const { prompt, attachedFileIds = [], agentId, modelId } = req.body;

    const conv = appStore.getConversations().find((c) => c.id === convId);
    if (!conv) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const currentAgentId = agentId || conv.agentId;
    const currentModelId = modelId || conv.modelId;

    // Create user message
    const userMsg: any = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
      attachedFiles: attachedFileIds.map((fid: string) => {
        const f = appStore.getFiles().find((file) => file.id === fid);
        return { id: fid, name: f?.name || fid, type: f?.type || 'txt' };
      }),
    };

    conv.messages.push(userMsg);

    // Auto update conversation title if default title
    if (conv.messages.length <= 2 && (conv.title === 'New Conversation' || !conv.title)) {
      conv.title = prompt.length > 35 ? prompt.substring(0, 35) + '...' : prompt;
    }

    // Process Agent completion
    try {
      const agentReply = await processChatCompletion({
        agentId: currentAgentId,
        modelId: currentModelId,
        projectId: conv.projectId,
        attachedFileIds,
        userPrompt: prompt,
        conversationHistory: conv.messages,
      });

      conv.messages.push(agentReply);
      conv.updatedAt = new Date().toISOString();
      conv.agentId = currentAgentId;
      conv.modelId = currentModelId;

      res.json({
        userMessage: userMsg,
        agentMessage: agentReply,
        conversation: conv,
      });
    } catch (err: any) {
      console.error('Error generating AI response:', err);
      res.status(500).json({ error: err.message || 'Failed to process AI response' });
    }
  });

  // Tasks API
  app.get('/api/tasks', (req, res) => {
    res.json(appStore.getTasks());
  });

  app.post('/api/tasks', (req, res) => {
    const { title, description, agentId, projectId, modelId, fileIds, plan } = req.body;
    const newTask = appStore.addTask({
      title: title || 'New Task',
      description: description || '',
      agentId: agentId || 'agent_general',
      projectId,
      modelId: modelId || 'gemini-3.6-flash',
      status: 'queued',
      fileIds: fileIds || [],
      plan: plan || ['Initial Analysis', 'Context Processing', 'Output Generation'],
    });
    res.status(201).json(newTask);
  });

  app.post('/api/tasks/:id/execute', async (req, res) => {
    const taskId = req.params.id;
    const updatedTask = await executeTaskAgent(taskId);
    if (!updatedTask) return res.status(404).json({ error: 'Task not found' });
    res.json(updatedTask);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const success = appStore.deleteTask(req.params.id);
    res.json({ success });
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AI WORKSPACE] Express server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
