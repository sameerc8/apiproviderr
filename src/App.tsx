import React, { useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { LiveSimulator } from './components/LiveSimulator';
import { CodeExplorer } from './components/CodeExplorer';
import { ApiDocsViewer } from './components/ApiDocsViewer';
import { DeploymentGuide } from './components/DeploymentGuide';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main View Area */}
      <main className="flex-1 pb-4">
        {activeTab === 'simulator' && <LiveSimulator />}
        {activeTab === 'code' && <CodeExplorer />}
        {activeTab === 'docs' && <ApiDocsViewer />}
        {activeTab === 'deployment' && <DeploymentGuide />}
      </main>

      {/* Persistent High-Density Global Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-3 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-semibold text-slate-300">Dual-Service Flask Architecture</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Project 1 (API Provider) &bull; Project 2 (Consumer Client)</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">Python 3.11</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">Flask 3.0</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">SQLAlchemy</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">JWT-Extended</span>
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">Render Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
