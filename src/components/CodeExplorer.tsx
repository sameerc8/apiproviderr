import React, { useState, useMemo } from 'react';
import { 
  FileCode, 
  Copy, 
  Check, 
  Download, 
  Search, 
  FileText, 
  FileJson, 
  Folder, 
  Terminal, 
  Database,
  Layers,
  Sparkles
} from 'lucide-react';
import { PROJECT_1_FILES } from '../data/project1Code';
import { PROJECT_2_FILES } from '../data/project2Code';
import { ProjectFile } from '../types';
import { downloadProjectZip } from '../services/zipExporter';

export const CodeExplorer: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<'provider' | 'client'>('provider');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const currentFiles = selectedProject === 'provider' ? PROJECT_1_FILES : PROJECT_2_FILES;

  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    selectedProject === 'provider' ? 'app.py' : 'app.py'
  );

  const selectedFile = useMemo(() => {
    return currentFiles.find(f => f.path === selectedFilePath) || currentFiles[0];
  }, [currentFiles, selectedFilePath]);

  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return currentFiles;
    const q = searchQuery.toLowerCase();
    return currentFiles.filter(f => f.path.toLowerCase().includes(q) || f.description.toLowerCase().includes(q));
  }, [currentFiles, searchQuery]);

  const handleCopy = () => {
    if (selectedFile) {
      navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getFileIcon = (file: ProjectFile) => {
    if (file.path.endsWith('.py')) return <FileCode className="w-4 h-4 text-emerald-400" />;
    if (file.path.endsWith('.html')) return <FileText className="w-4 h-4 text-amber-400" />;
    if (file.path.endsWith('.css')) return <FileCode className="w-4 h-4 text-sky-400" />;
    if (file.path.endsWith('.js')) return <FileCode className="w-4 h-4 text-yellow-400" />;
    if (file.path.endsWith('.md')) return <FileText className="w-4 h-4 text-blue-400" />;
    if (file.path === 'requirements.txt' || file.path === 'Procfile') return <Terminal className="w-4 h-4 text-purple-400" />;
    return <FileText className="w-4 h-4 text-slate-400" />;
  };

  // Group files into categories
  const groupedFiles = useMemo(() => {
    const groups: { [key: string]: ProjectFile[] } = {
      'Config & Root': [],
      'Models (ORM)': [],
      'Routes (Blueprints)': [],
      'Services & Logic': [],
      'Templates (Jinja2 / Bootstrap)': [],
      'Static Assets': []
    };

    filteredFiles.forEach(file => {
      if (file.path.startsWith('models/')) groups['Models (ORM)'].push(file);
      else if (file.path.startsWith('routes/')) groups['Routes (Blueprints)'].push(file);
      else if (file.path.startsWith('services/')) groups['Services & Logic'].push(file);
      else if (file.path.startsWith('templates/')) groups['Templates (Jinja2 / Bootstrap)'].push(file);
      else if (file.path.startsWith('static/')) groups['Static Assets'].push(file);
      else groups['Config & Root'].push(file);
    });

    return groups;
  }, [filteredFiles]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
      
      {/* Header & Project Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3 bg-slate-900 p-3.5 rounded-xl border border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.2 rounded text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Source Code Repository
            </span>
            <span className="text-[11px] font-mono text-slate-400">100% Production Ready</span>
          </div>
          <h2 className="text-base font-bold text-white tracking-tight">Codebase File Explorer</h2>
          <p className="text-[11px] text-slate-400">
            Browse complete, tested files for Project 1 (API Provider) and Project 2 (API Consumer Client).
          </p>
        </div>

        {/* Project Switcher Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            id="select-project-provider"
            onClick={() => {
              setSelectedProject('provider');
              setSelectedFilePath('app.py');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all ${
              selectedProject === 'provider'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Project 1: API Provider</span>
          </button>

          <button
            id="select-project-client"
            onClick={() => {
              setSelectedProject('client');
              setSelectedFilePath('app.py');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all ${
              selectedProject === 'client'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Project 2: API Client</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Sidebar File Tree + Code Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        
        {/* Left Sidebar: File Tree */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xs h-[720px] flex flex-col">
          
          {/* Search Box */}
          <div className="relative mb-2.5">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search files (e.g. user.py, api.py)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded pl-8 pr-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Project Details Banner */}
          <div className="bg-slate-950 rounded-lg p-2.5 mb-2.5 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-mono font-semibold text-slate-200">
                {selectedProject === 'provider' ? 'api_provider/' : 'api_client/'}
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                {currentFiles.length} files in package
              </div>
            </div>
            <button
              onClick={() => downloadProjectZip(selectedProject)}
              className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2 py-1 rounded border border-indigo-500/20 transition-colors"
            >
              <Download className="w-3 h-3" />
              <span>ZIP</span>
            </button>
          </div>

          {/* Scrollable File List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {(Object.entries(groupedFiles) as [string, ProjectFile[]][]).map(([groupName, files]) => {
              if (files.length === 0) return null;
              return (
                <div key={groupName}>
                  <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 px-1 mb-1 flex items-center gap-1">
                    <Folder className="w-3 h-3 text-slate-500" />
                    <span>{groupName}</span>
                  </div>
                  <div className="space-y-0.5">
                    {files.map(file => {
                      const isSelected = selectedFilePath === file.path;
                      return (
                        <button
                          key={file.path}
                          id={`file-${file.path.replace(/[/.]/g, '-')}`}
                          onClick={() => setSelectedFilePath(file.path)}
                          className={`w-full flex items-center gap-2 px-2 py-1 rounded text-xs font-mono transition-all text-left ${
                            isSelected
                              ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                          }`}
                        >
                          {getFileIcon(file)}
                          <span className="truncate">{file.path}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Right Pane: Code View & Description */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs h-[720px] flex flex-col">
          
          {/* File Header Bar */}
          <div className="bg-slate-950 px-3.5 py-2 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-1 bg-slate-900 border border-slate-800 rounded">
                {getFileIcon(selectedFile)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-white">{selectedFile.path}</span>
                  <span className="px-1.5 py-0.2 text-[9px] font-mono font-semibold bg-slate-900 text-slate-400 border border-slate-800 rounded uppercase">
                    {selectedFile.language}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate max-w-md">{selectedFile.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                id="btn-copy-file-code"
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-800 transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>

              <button
                onClick={() => downloadProjectZip(selectedProject)}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors shadow-xs"
              >
                <Download className="w-3 h-3" />
                <span>Export ZIP</span>
              </button>
            </div>
          </div>

          {/* Code Viewer Area with Line Numbers */}
          <div className="flex-1 overflow-auto bg-slate-950 font-mono text-[11px] text-slate-300 p-3 leading-snug">
            <pre className="flex">
              {/* Line Numbers */}
              <span className="select-none text-slate-600 pr-3 text-right border-r border-slate-850 flex flex-col min-w-[2.5rem]">
                {selectedFile.content.split('\n').map((_, idx) => (
                  <span key={idx}>{idx + 1}</span>
                ))}
              </span>

              {/* Code Content */}
              <code className="pl-3 flex-1 whitespace-pre text-slate-200">
                {selectedFile.content}
              </code>
            </pre>
          </div>

        </div>

      </div>

    </div>
  );
};
