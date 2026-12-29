import { useState } from 'react';
import { Camera, Check, Copy, Download, FileText } from 'lucide-react';
import { EPISODE_META, EPISODE_SCENES, SHAMEER_PROFILE } from '../data/shameerEpisode';

export function StoryboardExport() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const buildFullScript = () => {
    const header = `${EPISODE_META.seriesName} ${EPISODE_META.episodeCode}: ${EPISODE_META.title}\nFounder: ${SHAMEER_PROFILE.name} — ${SHAMEER_PROFILE.company} (${SHAMEER_PROFILE.netWorthLabel})\n${'='.repeat(64)}\n\n`;
    const body = EPISODE_SCENES.map((s) => {
      const lines = s.lines.map((l) => `  [${l.speaker}]: "${l.text}"`).join('\n');
      return `SCENE ${s.number} — ${s.timeOfDay} | ${s.title}\nLocation: ${s.location}\nAction: ${s.actionNow}\nCamera: ${s.cameraNote}\nShot Prompt: ${s.shotPrompt}\n\nDialogue (Tanglish):\n${lines}\n\n${'-'.repeat(64)}\n`;
    }).join('\n');
    return header + body;
  };

  const handleCopy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([buildFullScript()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SHAMEERVERSE_EP01_ZCloud_Script_Storyboard.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-cyan-300 font-semibold">
            Production &amp; Video Editing Sheet
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Tanglish Script &amp; Shot Storyboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Ready-to-shoot Tanglish dialogues, camera directions &amp; AI video prompts for every scene.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleCopy('full', buildFullScript())}
            className="px-4 py-2.5 rounded-xl glass-gold text-xs font-semibold text-amber-200 flex items-center gap-2 cursor-pointer hover:brightness-110"
          >
            {copiedId === 'full' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'full' ? 'Full Script Copied!' : 'Copy Full Script'}
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-semibold text-cyan-200 flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download .TXT
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {EPISODE_SCENES.map((s) => (
          <div
            key={s.id}
            className="glass-panel rounded-2xl overflow-hidden grid md:grid-cols-12"
          >
            {/* Scene Visual Thumbnail */}
            <div className="md:col-span-4 relative min-h-[200px] bg-slate-900">
              <img
                src={s.backgroundImage}
                alt={s.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 border border-amber-400/40 text-[10px] font-mono-num font-bold text-amber-300">
                SCENE {s.number} · {s.timeOfDay}
              </div>
              <div className="absolute bottom-3 left-3 right-3">
                <div className="font-display text-base font-bold text-white leading-tight">
                  {s.title}
                </div>
                <div className="text-[11px] text-slate-300">{s.location}</div>
              </div>
            </div>

            {/* Dialogue & Camera Prompt */}
            <div className="md:col-span-8 p-5 space-y-4">
              <div className="space-y-2">
                <div className="text-[10px] uppercase tracking-widest text-amber-300 font-semibold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Tanglish Dialogue
                </div>
                <div className="space-y-2">
                  {s.lines.map((l, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-900/75 border border-white/5 px-3.5 py-2.5 text-xs sm:text-sm"
                    >
                      <span className="font-bold text-cyan-300 mr-2">{l.speaker}:</span>
                      <span className="text-slate-100">&ldquo;{l.text}&rdquo;</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-purple-950/25 border border-purple-400/25 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-purple-300 font-semibold flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    AI Shot Prompt ({s.cameraNote})
                  </span>
                  <button
                    onClick={() => handleCopy(s.id, s.shotPrompt)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-semibold text-purple-200 flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {copiedId === s.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedId === s.id ? 'Copied' : 'Copy Prompt'}
                  </button>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{s.shotPrompt}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
