import React, { useState } from 'react';
import { 
  Rocket, 
  CheckCircle2, 
  Terminal, 
  Copy, 
  Check, 
  Layers, 
  Server, 
  Database, 
  Cloud, 
  ArrowRight, 
  ExternalLink,
  Shield,
  FileCode,
  Info,
  AlertTriangle
} from 'lucide-react';
import { STEP_BY_STEP_GUIDE, ARCHITECTURE_FLOW } from '../data/docsAndGuides';

export const DeploymentGuide: React.FC = () => {
  const [completedSteps, setCompletedSteps] = useState<number[]>([1, 2]);
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [copiedReq, setCopiedReq] = useState<string | null>(null);

  const toggleStep = (stepNum: number) => {
    setCompletedSteps(prev =>
      prev.includes(stepNum) ? prev.filter(s => s !== stepNum) : [...prev, stepNum]
    );
  };

  const copyRequirements = (key: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedReq(key);
    setTimeout(() => setCopiedReq(null), 2000);
  };

  const copyCommands = (stepNum: number, commands?: string[]) => {
    if (!commands) return;
    navigator.clipboard.writeText(commands.join('\n'));
    setCopiedStep(stepNum);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-xs text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.2 rounded text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              End-to-End Execution Guide
            </span>
            <span className="text-[11px] font-mono text-slate-400">Step 1 to Step 12</span>
          </div>
          <h2 className="text-base font-bold tracking-tight text-white">GitHub & Render Deployment Walkthrough</h2>
          <p className="text-[11px] text-slate-400">
            Complete, deterministic guide to build, test locally, push to separate GitHub repositories, and deploy to Render.
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
          <div className="text-right">
            <div className="text-[10px] font-mono text-slate-400">Deployment Progress</div>
            <div className="text-xs font-mono font-bold text-emerald-400">
              {completedSteps.length} / {STEP_BY_STEP_GUIDE.length} Steps
            </div>
          </div>
          <div className="w-8 h-8 rounded-full border-2 border-slate-850 border-t-emerald-400 flex items-center justify-center font-mono font-bold text-[11px] text-emerald-400">
            {Math.round((completedSteps.length / STEP_BY_STEP_GUIDE.length) * 100)}%
          </div>
        </div>
      </div>

      {/* System Architecture & Visual Data Flow */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-xs text-white">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold">{ARCHITECTURE_FLOW.title}</h3>
        </div>

        {/* ASCII Flow Diagram */}
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[11px] text-emerald-400 mb-3 overflow-x-auto leading-snug">
          <pre>{`               ┌────────────────────────────────────────────────────────┐
               │              Render Production Environment             │
               └───────────────────────────┬────────────────────────────┘
                                           │
             ┌─────────────────────────────┴─────────────────────────────┐
             ▼                                                           ▼
  ┌───────────────────────────────┐               ┌───────────────────────────────┐
  │   Project 1: API Provider     │               │   Project 2: Consumer Client  │
  │   Flask + SQLAlchemy + JWT    │◄──────────────│   Flask + Session + Requests  │
  │   SQLite: instance/database.db│  Authorization│   SQLite: instance/client.db  │
  │   https://api-provider.render │  Bearer JWT   │   https://api-client.render   │
  └───────────────────────────────┘               └───────────────────────────────┘
                 ▲                                               ▲
                 │ (CRUD APIs & JSON Responses)                  │ (Web Browser UI)
                 └───────────────────────────────────────────────┴── End User`}</pre>
        </div>

        {/* Structured Flow Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          {ARCHITECTURE_FLOW.steps.slice(0, 4).map((item, idx) => (
            <div key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
              <span className="font-mono text-[11px] font-bold text-indigo-400">{item.step}</span>
              <div className="text-[10px] text-slate-400 font-mono font-semibold">{item.actor}</div>
              <p className="text-slate-300 text-[11px] leading-relaxed">{item.action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Step-by-Step 1 to 12 Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200">Step-by-Step Deployment Roadmap</h3>
          <span className="text-[11px] font-mono text-slate-400">Click checkboxes to mark progress</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {STEP_BY_STEP_GUIDE.map(step => {
            const isDone = completedSteps.includes(step.stepNumber);
            return (
              <div
                key={step.stepNumber}
                className={`rounded-xl border p-3.5 shadow-xs transition-all ${
                  isDone 
                    ? 'border-emerald-500/30 bg-slate-900/90' 
                    : 'border-slate-800 bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <button
                      id={`check-step-${step.stepNumber}`}
                      onClick={() => toggleStep(step.stepNumber)}
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center transition-colors ${
                        isDone 
                          ? 'bg-emerald-600 text-white' 
                          : 'border border-slate-700 bg-slate-950 hover:border-slate-500 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-bold font-mono px-1.5 py-0.2 rounded bg-slate-950 text-slate-300 border border-slate-800">
                          Step {step.stepNumber}
                        </span>
                        <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded border ${
                          step.category === 'Project 1' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                          step.category === 'Project 2' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          step.category === 'Deployment' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                          'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}>
                          {step.category}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white">{step.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{step.summary}</p>
                    </div>
                  </div>

                  {step.commands && (
                    <button
                      onClick={() => copyCommands(step.stepNumber, step.commands)}
                      className="flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-1 bg-slate-950 hover:bg-slate-850 text-slate-300 hover:text-white rounded transition-colors border border-slate-800"
                    >
                      {copiedStep === step.stepNumber ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedStep === step.stepNumber ? 'Copied' : 'Copy'}</span>
                    </button>
                  )}
                </div>

                {/* Commands Block */}
                {step.commands && (
                  <div className="mt-2.5 bg-slate-950 rounded-lg p-2.5 font-mono text-[11px] text-slate-200 border border-slate-850 overflow-x-auto leading-snug">
                    {step.commands.map((cmd, idx) => (
                      <div key={idx} className={cmd.startsWith('#') ? 'text-slate-500' : 'text-emerald-400'}>
                        {cmd}
                      </div>
                    ))}
                  </div>
                )}

                {/* Verification Note */}
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-300 bg-slate-950 p-2 rounded border border-slate-850">
                  <Info className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                  <span><strong className="text-slate-200">Verification:</strong> {step.verification}</span>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Render Environment Variables Reference Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        
        {/* Project 1 Env Vars */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-3.5 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <Server className="w-3.5 h-3.5 text-indigo-400" />
            <h4 className="font-bold text-xs text-white">Project 1 (API Provider) Render Environment</h4>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[10px]">
              <tr>
                <th className="p-1.5">Variable</th>
                <th className="p-1.5">Value Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 font-mono text-[11px] text-slate-300">
              <tr>
                <td className="p-1.5 text-indigo-400 font-bold">SECRET_KEY</td>
                <td className="p-1.5 text-slate-400">random_hex_key_32_chars</td>
              </tr>
              <tr>
                <td className="p-1.5 text-indigo-400 font-bold">JWT_SECRET_KEY</td>
                <td className="p-1.5 text-slate-400">random_jwt_secret_token_key</td>
              </tr>
              <tr>
                <td className="p-1.5 text-indigo-400 font-bold">FLASK_ENV</td>
                <td className="p-1.5 text-slate-400">production</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Project 2 Env Vars */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-3.5 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <Cloud className="w-3.5 h-3.5 text-indigo-400" />
            <h4 className="font-bold text-xs text-white">Project 2 (API Client) Render Environment</h4>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-[10px]">
              <tr>
                <th className="p-1.5">Variable</th>
                <th className="p-1.5">Value Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 font-mono text-[11px] text-slate-300">
              <tr>
                <td className="p-1.5 text-indigo-400 font-bold">SECRET_KEY</td>
                <td className="p-1.5 text-slate-400">random_client_session_secret</td>
              </tr>
              <tr>
                <td className="p-1.5 text-indigo-400 font-bold">API_BASE_URL</td>
                <td className="p-1.5 text-emerald-400 font-bold">https://your-api-provider.onrender.com</td>
              </tr>
              <tr>
                <td className="p-1.5 text-indigo-400 font-bold">FLASK_ENV</td>
                <td className="p-1.5 text-slate-400">production</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>

      {/* Explicit Requirements.txt Side-by-Side Reference */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-3.5 shadow-xs text-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold">Production requirements.txt Files</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Exact pinned versions for Render</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          
          {/* Project 1 requirements.txt */}
          <div className="bg-slate-950 rounded-lg p-3 border border-slate-850 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-mono text-xs font-bold text-white">Project 1: requirements.txt</span>
              </div>
              <button
                id="btn-copy-req-p1"
                onClick={() => copyRequirements('p1', `Flask==3.0.3\nFlask-SQLAlchemy==3.1.1\nFlask-JWT-Extended==4.6.0\nFlask-CORS==4.0.1\nWerkzeug==3.0.3\ngunicorn==22.0.0\npython-dotenv==1.0.1`)}
                className="flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white rounded border border-slate-800 transition-colors"
              >
                {copiedReq === 'p1' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedReq === 'p1' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-2.5 bg-slate-900/90 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 leading-snug overflow-x-auto">
{`Flask==3.0.3
Flask-SQLAlchemy==3.1.1
Flask-JWT-Extended==4.6.0
Flask-CORS==4.0.1
Werkzeug==3.0.3
gunicorn==22.0.0
python-dotenv==1.0.1`}
            </pre>
            <p className="text-[10px] font-mono text-slate-400">
              Includes JWT authentication, CORS header handling, SQLite ORM, and Gunicorn WSGI.
            </p>
          </div>

          {/* Project 2 requirements.txt */}
          <div className="bg-slate-950 rounded-lg p-3 border border-slate-850 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-mono text-xs font-bold text-white">Project 2: requirements.txt</span>
              </div>
              <button
                id="btn-copy-req-p2"
                onClick={() => copyRequirements('p2', `Flask==3.0.3\nFlask-SQLAlchemy==3.1.1\nrequests==2.32.3\nWerkzeug==3.0.3\ngunicorn==22.0.0\npython-dotenv==1.0.1`)}
                className="flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white rounded border border-slate-800 transition-colors"
              >
                {copiedReq === 'p2' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedReq === 'p2' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-2.5 bg-slate-900/90 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 leading-snug overflow-x-auto">
{`Flask==3.0.3
Flask-SQLAlchemy==3.1.1
requests==2.32.3
Werkzeug==3.0.3
gunicorn==22.0.0
python-dotenv==1.0.1`}
            </pre>
            <p className="text-[10px] font-mono text-slate-400">
              Includes HTTP client library (requests), local session database, and Gunicorn WSGI.
            </p>
          </div>

        </div>
      </div>

      {/* Render Error Troubleshooting & Instant Fix Box */}
      <div className="bg-rose-950/40 rounded-xl border border-rose-800/40 p-4 shadow-xs text-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-rose-200">Fixing "ModuleNotFoundError: No module named 'app'" / Exit Code 3 on Render</h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-900/60 border border-rose-700/50 text-rose-200">
            Emergency Fix
          </span>
        </div>

        <p className="text-xs text-rose-100/90 leading-relaxed">
          Render reports <code className="bg-slate-900 px-1 py-0.5 rounded text-rose-300">ModuleNotFoundError: No module named 'app'</code> when your repository has subfolders or when the start command doesn't match the folder structure. Choose one of the fixes below:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="font-bold text-white flex items-center justify-between">
              <span>Fix 1: Change Start Command with <code className="text-amber-400 font-mono text-[11px]">--chdir</code></span>
              <button
                id="btn-copy-fix1"
                onClick={() => copyRequirements('fix1', 'gunicorn --bind 0.0.0.0:$PORT --chdir api_provider "app:create_app()"')}
                className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700"
              >
                {copiedReq === 'fix1' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedReq === 'fix1' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-slate-400 text-[11px]">
              Tells Gunicorn to change into the subfolder before importing <code className="text-slate-300">app.py</code>:
            </p>
            <pre className="p-2 bg-slate-900 rounded font-mono text-[11px] text-amber-300 overflow-x-auto">
gunicorn --bind 0.0.0.0:$PORT --chdir api_provider "app:create_app()"
            </pre>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="font-bold text-white flex items-center justify-between">
              <span>Fix 2: Set "Root Directory" in Render Settings</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              In Render Web Service <span className="text-slate-300 font-semibold">&rarr; Settings &rarr; Root Directory</span>:
            </p>
            <div className="p-2 bg-slate-900 rounded font-mono text-[11px] text-emerald-400">
              Root Directory: <span className="text-white font-bold">api_provider</span> (or your subfolder name)
            </div>
            <p className="text-slate-500 text-[10px]">
              Keep Start Command as: <code className="text-slate-300">gunicorn --bind 0.0.0.0:$PORT "app:create_app()"</code>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};
