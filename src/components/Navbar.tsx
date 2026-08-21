import React from 'react';
import { 
  Server, 
  FolderTree, 
  BookOpen, 
  Rocket, 
  Download, 
  Layers, 
  Cpu
} from 'lucide-react';
import { downloadProjectZip } from '../services/zipExporter';

export type ActiveTab = 'simulator' | 'code' | 'docs' | 'deployment';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-14">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white">Flask Dual-App System</span>
                <span className="px-1.5 py-0.2 text-[10px] font-mono uppercase font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                  Prod Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block font-mono">
                Project 1 (REST API Provider) &bull; Project 2 (Consumer Client)
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              id="nav-tab-simulator"
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${
                activeTab === 'simulator'
                  ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Live Simulator</span>
            </button>

            <button
              id="nav-tab-code"
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${
                activeTab === 'code'
                  ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Codebase</span>
            </button>

            <button
              id="nav-tab-docs"
              onClick={() => setActiveTab('docs')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${
                activeTab === 'docs'
                  ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>API Docs</span>
            </button>

            <button
              id="nav-tab-deployment"
              onClick={() => setActiveTab('deployment')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${
                activeTab === 'deployment'
                  ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Deploy Guide</span>
            </button>
          </nav>

          {/* Export / Download ZIP Actions */}
          <div className="flex items-center gap-2">
            <button
              id="btn-download-all-zip"
              onClick={() => downloadProjectZip('both')}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors shadow-xs"
              title="Download full workspace containing both Project 1 and Project 2 ready for Render & GitHub"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span> ZIPs
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
