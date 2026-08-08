import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function test() {
  const agent = {
    id: `agent_test`,
    name: 'Test',
    systemInstruction: 'Test',
    defaultModel: 'test',
    category: 'test',
    tools: { webSearch: true },
    temperature: 0.7,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const { error } = await supabase.from('agents').insert(agent);
  console.log('agents insert error:', error);
}
test();
