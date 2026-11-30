import React, { useState } from 'react';
import { Video, Copy, Check } from 'lucide-react';

interface OBSStreamOverlayProps {
  bgMode: 'cyber' | 'greenscreen' | 'transparent';
  onSelectBgMode: (mode: 'cyber' | 'greenscreen' | 'transparent') => void;
  isOBSMode: boolean;
  onToggleOBSMode: () => void;
}

export const OBSStreamOverlay: React.FC<OBSStreamOverlayProps> = ({
  bgMode,
  onSelectBgMode,
  isOBSMode,
  onToggleOBSMode,
}) => {
  const [copied, setCopied] = useState(false);
  const obsOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://auracraft-studio.vercel.app';
  const obsUrl = `${obsOrigin}/?obs=true&bg=${bgMode}`;

  const handleCopyObsUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(obsUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl p-3">
      <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 min-w-0 truncate">
          <Video className="w-3.5 h-3.5 text-purple-400 shrink-0" />
          <span className="truncate">OBS Broadcast</span>
        </span>
        <button
          onClick={onToggleOBSMode}
          className={`text-[10px] px-2 py-0.5 rounded border transition-all whitespace-nowrap shrink-0 ${
            isOBSMode
              ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold animate-pulse'
              : 'bg-[#050A14] border-[#1a2540] text-slate-400 hover:text-slate-200'
          }`}
        >
          {isOBSMode ? 'LIVE OVERLAY ON' : 'OBS Overlay Off'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5 mb-2">
        <button
          onClick={() => onSelectBgMode('cyber')}
          className={`p-1.5 rounded-lg border text-center text-[10px] transition-all font-medium ${
            bgMode === 'cyber'
              ? 'bg-purple-500/15 border-purple-500 text-purple-300'
              : 'bg-[#050A14] border-[#1a2540] text-slate-400 hover:text-slate-200'
          }`}
        >
          Cyber Dark
        </button>
        <button
          onClick={() => onSelectBgMode('greenscreen')}
          className={`p-1.5 rounded-lg border text-center text-[10px] transition-all font-medium ${
            bgMode === 'greenscreen'
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
              : 'bg-[#050A14] border-[#1a2540] text-slate-400 hover:text-slate-200'
          }`}
        >
          Green Screen
        </button>
        <button
          onClick={() => onSelectBgMode('transparent')}
          className={`p-1.5 rounded-lg border text-center text-[10px] transition-all font-medium ${
            bgMode === 'transparent'
              ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-bold'
              : 'bg-[#050A14] border-[#1a2540] text-slate-400 hover:text-slate-200'
          }`}
        >
          Transparent
        </button>
      </div>

      <div className="flex items-center justify-between gap-1.5 bg-[#050A14] border border-[#1a2540] rounded-lg px-2 py-1 text-[10px] text-slate-400">
        <span className="text-purple-300 font-semibold shrink-0">OBS Tip:</span>
        <code className="text-purple-300 font-mono text-[9px] truncate flex-1 min-w-0" title={obsUrl}>
          {obsUrl}
        </code>
        <button
          type="button"
          onClick={handleCopyObsUrl}
          className="text-slate-400 hover:text-purple-300 p-0.5 shrink-0 transition-colors"
          title="Copy OBS Browser Source URL"
          aria-label="Copy OBS Browser Source URL"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
};
