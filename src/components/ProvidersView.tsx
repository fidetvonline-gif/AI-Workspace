import React, { useState } from 'react';
import {
  Key,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Zap,
  Globe,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { AIProvider, ProviderId } from '../types';

interface ProvidersViewProps {
  providers: AIProvider[];
  providerKeys: any;
  onSetProviderKey: (providerId: ProviderId, key: string) => Promise<void>;
  onDisconnectProvider: (providerId: ProviderId) => Promise<void>;
}

export const ProvidersView: React.FC<ProvidersViewProps> = ({
  providers,
  providerKeys,
  onSetProviderKey,
  onDisconnectProvider,
}) => {
  const [editingProviderId, setEditingProviderId] = useState<ProviderId | null>(null);
  const [inputKey, setInputKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveKey = async (providerId: ProviderId) => {
    if (!inputKey.trim()) return;
    setIsSaving(true);
    try {
      await onSetProviderKey(providerId, inputKey.trim());
      setEditingProviderId(null);
      setInputKey('');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisconnect = async (providerId: ProviderId) => {
    await onDisconnectProvider(providerId);
    setEditingProviderId(null);
    setInputKey('');
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-800/80 pb-5">
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
          <Key className="w-7 h-7 text-indigo-400" />
          <span>AI Provider Integration & Security</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Connect external AI provider credentials. API keys are securely proxied on the backend server and never exposed directly to client browsers.
        </p>
      </div>

      {/* Provider Abstraction Architecture Banner */}
      <div className="bento-card p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-950 rounded-xl border border-indigo-800/80 text-indigo-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Encrypted Provider Abstraction Layer</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Browser → Express Backend Proxy → Encrypted Credentials → Provider APIs (OpenAI, Anthropic, Google, OpenRouter).
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>Default Gemini Engine Active</span>
        </div>
      </div>

      {/* Provider Integration Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {providers.map((prov) => {
          const isEditing = editingProviderId === prov.id;

          return (
            <div
              key={prov.id}
              className="bento-card hover:border-zinc-700 p-6 shadow-xl space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-indigo-400 font-bold border border-zinc-700/50">
                      {prov.name[0]}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-zinc-100">{prov.name}</h3>
                      <p className="text-xs text-zinc-400">{prov.models.length} Models Supported</p>
                    </div>
                  </div>

                  {/* Connection Status Badge */}
                  <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-full">
                    <span className={`w-2 h-2 rounded-full ${prov.hasKey ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-500'}`} />
                    <span className={`text-xs font-semibold ${prov.hasKey ? 'text-emerald-400' : 'text-zinc-400'}`}>
                      {prov.hasKey ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>
                </div>

                {/* Model Matrix preview */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    Available Provider Models
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {prov.models.map((m) => (
                      <div
                        key={m.id}
                        className="bg-zinc-950 p-2 rounded-xl border border-zinc-800/80 flex items-center justify-between text-xs"
                      >
                        <span className="font-medium text-zinc-200 truncate">{m.name}</span>
                        <Zap className="w-3 h-3 text-amber-400 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* System note for Google Gemini */}
                {prov.id === 'google' && (
                  <div className="p-3 bg-indigo-950/40 border border-indigo-900/60 rounded-xl text-xs text-indigo-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Google Gemini is enabled by default using AI Studio injected key (<code className="font-mono text-indigo-200">process.env.GEMINI_API_KEY</code>). You may also supply a custom key below.
                    </span>
                  </div>
                )}
              </div>

              {/* API Key Form or Status Controls */}
              <div className="pt-4 border-t border-zinc-800">
                {isEditing ? (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <label className="block text-xs font-semibold text-zinc-300">
                      Enter {prov.name} API Key
                    </label>
                    <div className="relative">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={inputKey}
                        onChange={(e) => setInputKey(e.target.value)}
                        placeholder="sk-..."
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-mono pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-200"
                      >
                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-end gap-2 text-xs">
                      <button
                        onClick={() => setEditingProviderId(null)}
                        className="px-3 py-1.5 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveKey(prov.id)}
                        disabled={isSaving || !inputKey.trim()}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium shadow-md border border-indigo-500/30 disabled:opacity-50"
                      >
                        {isSaving ? 'Encrypting Key...' : 'Save & Connect'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-zinc-400 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{prov.hasKey ? 'Key Encrypted & Stored' : 'No Key Configured'}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {((prov.hasKey && prov.id !== 'google') || providerKeys[`${prov.id}Key`]) && (
                        <button
                          onClick={() => handleDisconnect(prov.id)}
                          className="px-3 py-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-950 border border-rose-900 rounded-xl transition-colors"
                        >
                          Disconnect
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditingProviderId(prov.id);
                          setInputKey('');
                        }}
                        className="px-4 py-1.5 text-xs font-medium bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl transition-colors shadow-md border border-indigo-500/30"
                      >
                        {prov.hasKey ? 'Update Key' : 'Connect Provider'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
