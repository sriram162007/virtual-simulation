import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { WorldViewport } from './world/WorldViewport';
import { StoryboardExport } from './components/StoryboardExport';
import { AssetGallery } from './components/AssetGallery';

type AppView = 'world' | 'script' | 'vault';

export function App() {
  const [view, setView] = useState<AppView>('world');

  if (view === 'world') {
    return (
      <WorldViewport
        onOpenScript={() => setView('script')}
        onOpenVault={() => setView('vault')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090f]/92 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            onClick={() => setView('world')}
            className="px-3.5 py-1.5 rounded-xl glass-gold text-xs font-semibold text-amber-200 flex items-center gap-1.5 cursor-pointer hover:brightness-110"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Live 3D World
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('script')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                view === 'script'
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Script &amp; Prompts
            </button>
            <button
              onClick={() => setView('vault')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                view === 'vault'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              3D Visual Vault
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {view === 'script' && <StoryboardExport />}
        {view === 'vault' && <AssetGallery />}
      </main>
    </div>
  );
}

export default App;
