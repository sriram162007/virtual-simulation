import { useState } from 'react';
import { Briefcase, HandCoins, Send, Sparkles, Swords } from 'lucide-react';
import { NPC_LIST } from '../data/npcs';
import type { GameState, NpcId } from '../types/game';
import { askNpcWithContext } from '../engine/aiAdapter';
import { formatINR } from '../engine/format';

interface NPCHubProps {
  state: GameState;
  onRaiseFunding: () => void;
  onRequestAaravLead: () => void;
  onRivalChallenge: () => void;
}

interface ChatMessage {
  sender: 'npc' | 'player';
  text: string;
  source?: 'live-ai' | 'local-engine';
}

export function NPCHub({
  state,
  onRaiseFunding,
  onRequestAaravLead,
  onRivalChallenge,
}: NPCHubProps) {
  const [selectedId, setSelectedId] = useState<NpcId>('vikram');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chats, setChats] = useState<Record<NpcId, ChatMessage[]>>({
    vikram: [{ sender: 'npc', text: NPC_LIST[0].greeting }],
    elena: [{ sender: 'npc', text: NPC_LIST[1].greeting }],
    aarav: [{ sender: 'npc', text: NPC_LIST[2].greeting }],
    rohan: [{ sender: 'npc', text: NPC_LIST[3].greeting }],
  });

  const activeNpc = NPC_LIST.find((n) => n.id === selectedId)!;
  const messages = chats[selectedId];
  const trust = state.npcTrust[selectedId];

  const handleSend = async (customText?: string) => {
    const prompt = (customText ?? input).trim();
    if (!prompt || loading) return;
    setInput('');
    setChats((prev) => ({
      ...prev,
      [selectedId]: [...prev[selectedId], { sender: 'player', text: prompt }],
    }));
    setLoading(true);
    const res = await askNpcWithContext(selectedId, prompt, state);
    setChats((prev) => ({
      ...prev,
      [selectedId]: [
        ...prev[selectedId],
        { sender: 'npc', text: res.reply, source: res.source },
      ],
    }));
    setLoading(false);
  };

  const quickPrompts: Record<NpcId, string[]> = {
    vikram: ['What should my next move be?', 'Should I buy property now?', 'How do I scale faster?'],
    elena: ['Am I ready for VC funding?', 'Evaluate my traction'],
    aarav: ['Any enterprise projects available?'],
    rohan: ['Think you can beat me to ₹1 Cr?'],
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-purple-300 font-semibold">
          Obsidian Spire Executive Council
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
          Key Characters &amp; AI Strategy Room
        </h1>
      </div>

      {/* NPC Portrait Selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {NPC_LIST.map((npc) => {
          const active = npc.id === selectedId;
          return (
            <button
              key={npc.id}
              onClick={() => setSelectedId(npc.id)}
              className={`rounded-2xl overflow-hidden text-left border transition-all cursor-pointer group ${
                active
                  ? 'glass-gold scale-[1.01]'
                  : 'glass-panel hover:border-white/25'
              }`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#0e1118]">
                <img
                  src={npc.portrait}
                  alt={npc.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
                <span
                  className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase bg-black/60 backdrop-blur-md border border-white/15"
                  style={{ color: npc.accentColor }}
                >
                  {npc.role}
                </span>
              </div>
              <div className="p-3">
                <div className="font-display text-sm font-bold text-white">{npc.name}</div>
                <div className="text-[11px] text-slate-400 truncate">{npc.title}</div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${state.npcTrust[npc.id]}%`,
                        backgroundColor: npc.accentColor,
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-mono-num text-slate-400">
                    {state.npcTrust[npc.id]}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Encounter Panel */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Profile & Live Action */}
        <div className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <img
              src={activeNpc.portrait}
              alt={activeNpc.name}
              className="w-16 h-16 rounded-2xl object-cover object-top border border-white/20"
            />
            <div>
              <div
                className="text-[10px] uppercase tracking-widest font-bold"
                style={{ color: activeNpc.accentColor }}
              >
                {activeNpc.role} · Trust {trust}%
              </div>
              <h2 className="font-display text-lg font-bold text-white">{activeNpc.name}</h2>
              <p className="text-xs text-slate-400">{activeNpc.title}</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{activeNpc.bio}</p>

          <div className="rounded-xl bg-slate-900/70 border border-white/5 p-3 text-xs text-slate-400">
            <strong className="text-slate-200">Style:</strong> {activeNpc.personality}
          </div>

          {/* Special State-Connected Actions */}
          {activeNpc.id === 'elena' && (
            <button
              onClick={onRaiseFunding}
              disabled={state.cumulativeEarnings < 50_000 || state.equitySoldPct >= 30}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-40 cursor-pointer"
            >
              <HandCoins className="w-4 h-4" />
              Raise Seed Round (+{formatINR(Math.max(150_000, Math.round(state.cumulativeEarnings * 0.6)), true)} / 10% eq)
            </button>
          )}
          {activeNpc.id === 'aarav' && (
            <button
              onClick={onRequestAaravLead}
              disabled={Object.keys(state.businesses).length === 0 || state.energy < 20}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-500/25 hover:bg-purple-500/35 border border-purple-400/40 text-purple-100 font-display font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              Request Enterprise Contract (-20 Energy)
            </button>
          )}
          {activeNpc.id === 'rohan' && (
            <button
              onClick={onRivalChallenge}
              disabled={state.cashBalance < 15_000 || state.energy < 25}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 font-display font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              Pitch Duel vs Helix (Stake ₹15K)
            </button>
          )}
        </div>

        {/* Right: State-Aware Conversation */}
        <div className="lg:col-span-8 glass-panel rounded-2xl flex flex-col h-[420px] overflow-hidden">
          <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Direct Link — {activeNpc.name}
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">
              Connected to live Day {state.day} state
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.sender === 'player' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.sender === 'player'
                      ? 'bg-cyan-500/20 border border-cyan-400/35 text-cyan-50'
                      : 'bg-slate-900/90 border border-white/10 text-slate-200'
                  }`}
                >
                  <p>{m.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-400 italic px-2">Thinking...</div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {quickPrompts[selectedId].map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${activeNpc.name.split(' ')[0]} about strategy, deals, or growth...`}
              className="flex-1 bg-slate-900/90 border border-white/10 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/50"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-xl bg-amber-400 text-slate-950 hover:brightness-110 disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
