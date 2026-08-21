import React, { useState } from 'react';
import { 
  Server, 
  Layers, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Lock, 
  Plus, 
  Pencil, 
  Trash2, 
  RefreshCw, 
  Key, 
  LogIn, 
  UserPlus, 
  LogOut, 
  Database, 
  Terminal, 
  Copy, 
  Check,
  Search,
  ExternalLink,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';
import { ApiFeatureItem, ApiUser, HttpLog } from '../types';

export const LiveSimulator: React.FC = () => {
  // Shared Database State
  const [providerUsers, setProviderUsers] = useState<ApiUser[]>([
    { id: 1, name: 'Admin Sameer', email: 'sameer@example.com', created_at: '2026-08-21T02:00:00Z' },
    { id: 2, name: 'API Client User', email: 'client@example.com', created_at: '2026-08-21T02:10:00Z' }
  ]);

  const [features, setFeatures] = useState<ApiFeatureItem[]>([
    {
      id: 1,
      title: 'OAuth 2.0 Integration',
      description: 'Enables third-party single sign-on authentication and permission delegation.',
      category: 'Security',
      status: 'active',
      created_at: '2026-08-21T02:00:00Z',
      updated_at: '2026-08-21T02:00:00Z',
      user_id: 1
    },
    {
      id: 2,
      title: 'Automated Webhook Dispatcher',
      description: 'Dispatches real-time HTTPS events with cryptographic HMAC signatures upon record mutation.',
      category: 'Integrations',
      status: 'active',
      created_at: '2026-08-21T02:05:00Z',
      updated_at: '2026-08-21T02:05:00Z',
      user_id: 1
    },
    {
      id: 3,
      title: 'Rate Limiter & Throttling',
      description: 'Sliding-window token bucket algorithm protecting endpoints from DDoS and abuse.',
      category: 'Security',
      status: 'pending',
      created_at: '2026-08-21T02:12:00Z',
      updated_at: '2026-08-21T02:12:00Z',
      user_id: 2
    }
  ]);

  // Server Condition Simulation: 'online' | 'offline' | 'timeout' | 'invalid_jwt'
  const [serverState, setServerState] = useState<'online' | 'offline' | 'timeout' | 'invalid_jwt'>('online');

  // Network Logs
  const [httpLogs, setHttpLogs] = useState<HttpLog[]>([
    {
      id: 'log-1',
      timestamp: '02:14:00',
      method: 'GET',
      url: 'http://127.0.0.1:5000/api/features',
      status: 200,
      durationMs: 24,
      requestHeaders: { 'Accept': 'application/json' },
      responseBody: {
        success: true,
        message: 'Successfully retrieved 3 feature(s).',
        data: [{ id: 1, title: 'OAuth 2.0 Integration' }]
      },
      source: 'Project 2 (Client)'
    }
  ]);

  // Client Session State
  const [clientUser, setClientUser] = useState<{ id: number; name: string; email: string } | null>({
    id: 1,
    name: 'Dev Operator',
    email: 'operator@clientapp.com'
  });
  const [jwtToken, setJwtToken] = useState<string | null>(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiaWF0IjoxNzI0MjIzMjAwfQ.simulation_jwt_signature_key'
  );

  // Client UI Tab: 'dashboard' | 'login' | 'register'
  const [clientView, setClientView] = useState<'dashboard' | 'login' | 'register'>('dashboard');

  // Form states
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [featureForm, setFeatureForm] = useState<{ id?: number; title: string; description: string; category: string; status: 'active' | 'pending' | 'archived' }>({
    title: '',
    description: '',
    category: 'General',
    status: 'active'
  });

  const [clientAlert, setClientAlert] = useState<{ type: 'success' | 'danger' | 'warning' | 'info'; message: string } | null>({
    type: 'success',
    message: 'Connected to API Provider on port 5000'
  });

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedLogId, setCopiedLogId] = useState<string | null>(null);

  // Helper to log HTTP traffic
  const logRequest = (
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    url: string,
    status: number,
    durationMs: number,
    headers: Record<string, string>,
    reqBody: any,
    resBody: any
  ) => {
    const newLog: HttpLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString(),
      method,
      url,
      status,
      durationMs,
      requestHeaders: headers,
      requestBody: reqBody,
      responseBody: resBody,
      source: 'Project 2 (Client)'
    };
    setHttpLogs(prev => [newLog, ...prev.slice(0, 19)]);
  };

  // Dispatch API Operation
  const performApiCall = (
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body?: any,
    requireAuth = false
  ): { status: number; data: any } => {
    const url = `http://127.0.0.1:5000${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (jwtToken) {
      headers['Authorization'] = `Bearer ${jwtToken}`;
    }

    // 1. Simulate Server Offline
    if (serverState === 'offline') {
      const res = {
        success: false,
        message: 'Unable to connect to the API server. Please try again later.',
        errors: ['Connection refused on port 5000']
      };
      logRequest(method, url, 503, 12, headers, body, res);
      return { status: 503, data: res };
    }

    // 2. Simulate Timeout
    if (serverState === 'timeout') {
      const res = {
        success: false,
        message: 'API server request timed out after 10 seconds.',
        errors: ['Gateway timeout']
      };
      logRequest(method, url, 504, 1000, headers, body, res);
      return { status: 504, data: res };
    }

    // 3. Simulate Invalid / Expired Token
    if (serverState === 'invalid_jwt' && requireAuth) {
      const res = {
        success: false,
        message: 'The token has expired or is invalid. Please log in again.',
        errors: ['Signature verification failed / Token expired']
      };
      logRequest(method, url, 401, 15, headers, body, res);
      return { status: 401, data: res };
    }

    // 4. Require Auth Check
    if (requireAuth && !jwtToken) {
      const res = {
        success: false,
        message: 'Authorization token is missing.',
        errors: ['Missing Bearer token in Authorization header']
      };
      logRequest(method, url, 401, 10, headers, body, res);
      return { status: 401, data: res };
    }

    // 5. Normal Successful Provider Responses
    if (path === '/api/features' && method === 'GET') {
      const res = {
        success: true,
        message: `Successfully retrieved ${features.length} feature(s).`,
        data: features
      };
      logRequest('GET', url, 200, 18, headers, null, res);
      return { status: 200, data: res };
    }

    if (path === '/api/features' && method === 'POST') {
      const newId = features.length > 0 ? Math.max(...features.map(f => f.id)) + 1 : 1;
      const newFeature: ApiFeatureItem = {
        id: newId,
        title: body.title,
        description: body.description,
        category: body.category || 'General',
        status: body.status || 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: clientUser?.id || 1
      };
      setFeatures(prev => [newFeature, ...prev]);
      const res = {
        success: true,
        message: 'Feature created successfully.',
        data: newFeature
      };
      logRequest('POST', url, 201, 28, headers, body, res);
      return { status: 201, data: res };
    }

    if (path.startsWith('/api/features/') && method === 'PUT') {
      const id = parseInt(path.split('/').pop() || '0');
      const index = features.findIndex(f => f.id === id);
      if (index === -1) {
        const res = { success: false, message: `Feature #${id} not found.`, errors: ['Record not found'] };
        logRequest('PUT', url, 404, 15, headers, body, res);
        return { status: 404, data: res };
      }
      const updated = {
        ...features[index],
        ...body,
        updated_at: new Date().toISOString()
      };
      setFeatures(prev => prev.map(f => (f.id === id ? updated : f)));
      const res = { success: true, message: 'Feature updated successfully.', data: updated };
      logRequest('PUT', url, 200, 22, headers, body, res);
      return { status: 200, data: res };
    }

    if (path.startsWith('/api/features/') && method === 'DELETE') {
      const id = parseInt(path.split('/').pop() || '0');
      setFeatures(prev => prev.filter(f => f.id !== id));
      const res = { success: true, message: `Feature with ID ${id} deleted successfully.`, data: { id } };
      logRequest('DELETE', url, 200, 19, headers, null, res);
      return { status: 200, data: res };
    }

    return { status: 200, data: { success: true } };
  };

  // Client Handlers
  const handleClientLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authForm.email || !authForm.password) {
      setClientAlert({ type: 'danger', message: 'Email and password are required.' });
      return;
    }
    const token = `sim_jwt_${Date.now()}_token`;
    setJwtToken(token);
    setClientUser({ id: 2, name: authForm.email.split('@')[0], email: authForm.email });
    setClientView('dashboard');
    setClientAlert({ type: 'success', message: 'Signed in and acquired Bearer JWT token from Project 1!' });
    logRequest(
      'POST',
      'http://127.0.0.1:5000/api/auth/login',
      200,
      35,
      { 'Content-Type': 'application/json' },
      { email: authForm.email, password: '••••••••' },
      { success: true, message: 'Authentication successful.', data: { access_token: token, token_type: 'Bearer' } }
    );
  };

  const handleClientRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authForm.name || !authForm.email || !authForm.password) {
      setClientAlert({ type: 'danger', message: 'All fields are required.' });
      return;
    }
    const token = `sim_jwt_${Date.now()}_token`;
    setJwtToken(token);
    setClientUser({ id: Date.now(), name: authForm.name, email: authForm.email });
    setProviderUsers(prev => [
      ...prev,
      { id: prev.length + 1, name: authForm.name, email: authForm.email, created_at: new Date().toISOString() }
    ]);
    setClientView('dashboard');
    setClientAlert({ type: 'success', message: 'Account registered and synchronized with Project 1 API Provider!' });
    logRequest(
      'POST',
      'http://127.0.0.1:5000/api/auth/register',
      201,
      40,
      { 'Content-Type': 'application/json' },
      { name: authForm.name, email: authForm.email, password: '••••••••' },
      { success: true, message: 'User registered successfully.', data: { access_token: token, token_type: 'Bearer' } }
    );
  };

  const handleAddFeature = (e: React.FormEvent) => {
    e.preventDefault();
    const { status, data } = performApiCall('POST', '/api/features', featureForm, true);
    if (status === 201 && data.success) {
      setClientAlert({ type: 'success', message: `Feature "${featureForm.title}" created successfully on Project 1!` });
      setIsAddModalOpen(false);
      setFeatureForm({ title: '', description: '', category: 'General', status: 'active' });
    } else {
      setClientAlert({ type: 'danger', message: data.message || 'Failed to create feature.' });
    }
  };

  const handleEditFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!featureForm.id) return;
    const { status, data } = performApiCall('PUT', `/api/features/${featureForm.id}`, featureForm, true);
    if (status === 200 && data.success) {
      setClientAlert({ type: 'success', message: `Feature #${featureForm.id} updated successfully!` });
      setIsEditModalOpen(false);
    } else {
      setClientAlert({ type: 'danger', message: data.message || 'Failed to update feature.' });
    }
  };

  const handleDeleteFeature = (id: number) => {
    const { status, data } = performApiCall('DELETE', `/api/features/${id}`, null, true);
    if (status === 200 && data.success) {
      setClientAlert({ type: 'success', message: `Feature #${id} deleted successfully from Project 1.` });
      setDeleteConfirmId(null);
    } else {
      setClientAlert({ type: 'danger', message: data.message || 'Failed to delete feature.' });
    }
  };

  const filteredFeatures = features.filter(item => {
    const matchesCat = categoryFilter === 'All' || item.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const copyCurl = (log: HttpLog) => {
    let curl = `curl -X ${log.method} "${log.url}"`;
    if (log.requestHeaders['Authorization']) {
      curl += ` \\\n  -H "Authorization: ${log.requestHeaders['Authorization']}"`;
    }
    curl += ` \\\n  -H "Content-Type: application/json"`;
    if (log.requestBody) {
      curl += ` \\\n  -d '${JSON.stringify(log.requestBody)}'`;
    }
    navigator.clipboard.writeText(curl);
    setCopiedLogId(log.id);
    setTimeout(() => setCopiedLogId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4">
      
      {/* Top Banner: Dual Server Controller */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-400">Live Dual-Service Simulator</span>
          </div>
          <h2 className="text-base font-bold text-white tracking-tight">Full-Stack Inter-Service Testbed</h2>
          <p className="text-[11px] text-slate-400">
            Interactive simulation of Project 1 (Port 5000) & Project 2 (Port 5001) with live HTTP traffic inspection.
          </p>
        </div>

        {/* Server Condition Simulator */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
          <span className="text-[11px] font-mono font-medium text-slate-400 px-1.5">API Provider Health:</span>
          
          <button
            id="btn-sim-online"
            onClick={() => {
              setServerState('online');
              setClientAlert({ type: 'success', message: 'API Provider server is Online (200 OK).' });
            }}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              serverState === 'online'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Online (200)</span>
          </button>

          <button
            id="btn-sim-offline"
            onClick={() => {
              setServerState('offline');
              setClientAlert({ type: 'danger', message: 'Simulated API Provider downtime: 503 Connection Refused' });
            }}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              serverState === 'offline'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Offline (503)</span>
          </button>

          <button
            id="btn-sim-timeout"
            onClick={() => {
              setServerState('timeout');
              setClientAlert({ type: 'warning', message: 'Simulated Network Timeout: 504 Gateway Timeout' });
            }}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              serverState === 'timeout'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Timeout (504)</span>
          </button>

          <button
            id="btn-sim-invalid-jwt"
            onClick={() => {
              setServerState('invalid_jwt');
              setClientAlert({ type: 'danger', message: 'Simulated Expired JWT Token: 401 Unauthorized' });
            }}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              serverState === 'invalid_jwt'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Expired Token (401)</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Project 2 (Consumer) vs Project 1 (Provider) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* LEFT COLUMN: Project 2 (API Consumer Client) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-xl border border-slate-800 shadow-xs overflow-hidden flex flex-col">
          
          {/* Client Simulated Browser Window Header */}
          <div className="bg-slate-950 text-slate-200 px-3 py-2 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              <span className="ml-1 text-[11px] font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                http://127.0.0.1:5001 (Project 2: Client Web App)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.2 rounded">
                Bootstrap 5 Client
              </span>
            </div>
          </div>

          {/* Client Inner Navbar */}
          <div className="bg-slate-900 border-b border-slate-800 text-white px-3.5 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-indigo-600/20 border border-indigo-500/30 rounded text-indigo-400">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-xs">API Consumer Client</span>
            </div>
            
            <div className="flex items-center gap-2 text-xs">
              {clientUser ? (
                <>
                  <span className="bg-slate-800 text-slate-200 border border-slate-700/60 px-2 py-0.5 rounded text-[11px] font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    {clientUser.name}
                  </span>
                  <button
                    onClick={() => {
                      setClientUser(null);
                      setJwtToken(null);
                      setClientView('login');
                      setClientAlert({ type: 'info', message: 'You have been signed out from Client.' });
                    }}
                    className="hover:text-rose-300 text-slate-400 text-xs flex items-center gap-1 transition-colors"
                  >
                    <LogOut className="w-3 h-3" /> Sign Out
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button onClick={() => setClientView('login')} className="text-slate-300 hover:text-white text-xs px-2 py-0.5">Sign In</button>
                  <button onClick={() => setClientView('register')} className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-2 py-0.5 rounded shadow-xs">Register</button>
                </div>
              )}
            </div>
          </div>

          {/* Client Flash Alert Bar */}
          {clientAlert && (
            <div className={`px-3 py-1.5 text-xs font-mono flex items-center justify-between border-b ${
              clientAlert.type === 'success' ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60' :
              clientAlert.type === 'danger' ? 'bg-rose-950/60 text-rose-300 border-rose-800/60' :
              clientAlert.type === 'warning' ? 'bg-amber-950/60 text-amber-300 border-amber-800/60' :
              'bg-indigo-950/60 text-indigo-300 border-indigo-800/60'
            }`}>
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{clientAlert.message}</span>
              </div>
              <button onClick={() => setClientAlert(null)} className="text-slate-400 hover:text-slate-200 font-bold">&times;</button>
            </div>
          )}

          {/* Client Body */}
          <div className="p-3.5 bg-slate-950 min-h-[520px] text-slate-200">
            {clientView === 'login' ? (
              /* Login Screen */
              <div className="max-w-sm mx-auto bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-xs mt-4">
                <div className="text-center mb-3">
                  <div className="w-8 h-8 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-1.5">
                    <LogIn className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-100 text-sm">Sign In to Client</h3>
                  <p className="text-[11px] text-slate-400 font-mono">Authenticates locally and acquires JWT from Project 1</p>
                </div>
                <form onSubmit={handleClientLogin} className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="client@example.com"
                      value={authForm.email}
                      onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={authForm.password}
                      onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded transition-colors shadow-xs">
                    Sign In & Acquire JWT
                  </button>
                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Need an account?{' '}
                    <button type="button" onClick={() => setClientView('register')} className="text-indigo-400 font-semibold hover:underline">
                      Register here
                    </button>
                  </p>
                </form>
              </div>
            ) : clientView === 'register' ? (
              /* Register Screen */
              <div className="max-w-sm mx-auto bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-xs mt-4">
                <div className="text-center mb-3">
                  <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-1.5">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-100 text-sm">Register Client User</h3>
                  <p className="text-[11px] text-slate-400 font-mono">Auto-syncs profile with Project 1 API Provider</p>
                </div>
                <form onSubmit={handleClientRegister} className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={authForm.name}
                      onChange={e => setAuthForm({ ...authForm, name: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="jane@example.com"
                      value={authForm.email}
                      onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="At least 6 characters"
                      value={authForm.password}
                      onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors shadow-xs">
                    Create Account & Sync
                  </button>
                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Already registered?{' '}
                    <button type="button" onClick={() => setClientView('login')} className="text-indigo-400 font-semibold hover:underline">
                      Sign In here
                    </button>
                  </p>
                </form>
              </div>
            ) : (
              /* Dashboard Screen */
              <div>
                
                {/* Connection Status Card */}
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-xs mb-3 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-md ${serverState === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                      {serverState === 'online' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        API Provider Status:
                        <span className={serverState === 'online' ? 'text-emerald-400' : 'text-rose-400'}>
                          {serverState === 'online' ? 'Connected (200 OK)' : serverState === 'offline' ? 'Offline (503)' : serverState === 'timeout' ? 'Timeout (504)' : 'Invalid JWT (401)'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Target: http://127.0.0.1:5000
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {jwtToken ? (
                      <span className="flex items-center gap-1 text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                        <ShieldCheck className="w-3 h-3" /> JWT Token Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                        <ShieldAlert className="w-3 h-3" /> Read-Only Mode
                      </span>
                    )}

                    <button
                      id="btn-client-refresh"
                      onClick={() => performApiCall('GET', '/api/features')}
                      className="p-1 text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/60 rounded transition-colors"
                      title="Refresh from Project 1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Search & Actions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                  <div className="flex items-center gap-2 flex-1 max-w-sm">
                    <div className="relative w-full">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
                      <input
                        type="text"
                        placeholder="Search features..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full text-xs bg-slate-900 border border-slate-800 rounded pl-7 pr-2.5 py-1 text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <select
                      value={categoryFilter}
                      onChange={e => setCategoryFilter(e.target.value)}
                      className="text-xs bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-300 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="All">All Categories</option>
                      <option value="Security">Security</option>
                      <option value="Integrations">Integrations</option>
                      <option value="General">General</option>
                    </select>
                  </div>

                  <button
                    id="btn-client-add-record"
                    onClick={() => {
                      setFeatureForm({ title: '', description: '', category: 'General', status: 'active' });
                      setIsAddModalOpen(true);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Record
                  </button>
                </div>

                {/* Features Table */}
                <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider">
                        <tr>
                          <th className="p-2.5">ID</th>
                          <th className="p-2.5">Title & Description</th>
                          <th className="p-2.5">Category</th>
                          <th className="p-2.5">Status</th>
                          <th className="p-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 font-sans">
                        {filteredFeatures.length > 0 ? (
                          filteredFeatures.map(item => (
                            <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                              <td className="p-2.5 font-mono font-bold text-slate-400">#{item.id}</td>
                              <td className="p-2.5">
                                <div className="font-bold text-slate-100">{item.title}</div>
                                <div className="text-slate-400 text-[11px] truncate max-w-xs">{item.description}</div>
                              </td>
                              <td className="p-2.5">
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                                  {item.category}
                                </span>
                              </td>
                              <td className="p-2.5">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                                  item.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                  item.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                  'bg-slate-800 text-slate-400 border border-slate-700'
                                }`}>
                                  {item.status}
                                </span>
                              </td>
                              <td className="p-2.5 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => {
                                      setFeatureForm({
                                        id: item.id,
                                        title: item.title,
                                        description: item.description,
                                        category: item.category,
                                        status: item.status as any
                                      });
                                      setIsEditModalOpen(true);
                                    }}
                                    className="p-1 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded transition-colors"
                                    title="Edit Feature"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(item.id)}
                                    className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                                    title="Delete Feature"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-slate-500 font-mono text-xs">
                              No feature records found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Project 1 (API Provider & Database State) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Provider Overview Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-xs text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-indigo-600/20 text-indigo-400 rounded border border-indigo-500/30">
                  <Server className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">Project 1: API Provider</h3>
                  <p className="text-[10px] text-slate-400 font-mono">http://127.0.0.1:5000</p>
                </div>
              </div>
              <span className="px-1.5 py-0.2 text-[10px] font-mono uppercase font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                SQLite Active
              </span>
            </div>

            {/* Provider Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-mono block">Users DB</span>
                <span className="text-base font-bold font-mono text-indigo-400">{providerUsers.length}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-mono block">Features</span>
                <span className="text-base font-bold font-mono text-emerald-400">{features.length}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-mono block">Active</span>
                <span className="text-base font-bold font-mono text-amber-400">{features.filter(f => f.status === 'active').length}</span>
              </div>
            </div>

            {/* Database Inspector View */}
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Database className="w-3 h-3 text-indigo-400" />
                  <span>SQLite Schema: <code>instance/database.db</code></span>
                </span>
                <span className="text-[10px] font-mono text-slate-500">2 Tables</span>
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>&bull; table <strong className="text-slate-200">users</strong>:</span>
                  <span className="text-slate-500">id, name, email, password_hash</span>
                </div>
                <div className="flex justify-between">
                  <span>&bull; table <strong className="text-slate-200">features</strong>:</span>
                  <span className="text-slate-500">id, title, description, category, status</span>
                </div>
              </div>
            </div>

          </div>

          {/* Network Traffic Inspector & Console Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-xs text-white">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <h3 className="font-bold text-xs">HTTP Traffic & Console Inspector</h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">{httpLogs.length} logged</span>
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {httpLogs.map(log => (
                <div key={log.id} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                        log.method === 'GET' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        log.method === 'POST' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        log.method === 'PUT' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {log.method}
                      </span>
                      <span className="text-slate-300 truncate max-w-[170px]">{log.url.replace('http://127.0.0.1:5000', '')}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`font-bold ${
                        log.status >= 200 && log.status < 300 ? 'text-emerald-400' :
                        log.status === 401 ? 'text-purple-400' : 'text-rose-400'
                      }`}>
                        {log.status}
                      </span>
                      <span className="text-slate-500 text-[10px]">{log.durationMs}ms</span>
                      <button
                        onClick={() => copyCurl(log)}
                        className="text-[10px] text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 px-1 py-0.5 rounded border border-slate-800 transition-colors"
                        title="Copy as cURL command"
                      >
                        {copiedLogId === log.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                  {/* Header details */}
                  {log.requestHeaders['Authorization'] && (
                    <div className="text-[10px] text-slate-500 truncate">
                      Header: <span className="text-purple-300">Authorization: {log.requestHeaders['Authorization'].substring(0, 25)}...</span>
                    </div>
                  )}

                  {/* Response message */}
                  <div className="text-[10px] text-slate-400 bg-slate-900/60 p-1.5 rounded border border-slate-800/80 truncate">
                    Resp: <span className={log.responseBody?.success ? 'text-emerald-300' : 'text-rose-300'}>
                      {log.responseBody?.message || JSON.stringify(log.responseBody)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>

      {/* Add Feature Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl max-w-md w-full p-5 shadow-2xl border border-slate-800 text-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Add New Feature Record</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white font-bold">&times;</button>
            </div>
            <form onSubmit={handleAddFeature} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Automated Email Dispatcher"
                  value={featureForm.title}
                  onChange={e => setFeatureForm({ ...featureForm, title: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detailed description..."
                  value={featureForm.description}
                  onChange={e => setFeatureForm({ ...featureForm, description: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={featureForm.category}
                    onChange={e => setFeatureForm({ ...featureForm, category: e.target.value })}
                    className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-200"
                  >
                    <option value="General">General</option>
                    <option value="Security">Security</option>
                    <option value="Integrations">Integrations</option>
                    <option value="Analytics">Analytics</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={featureForm.status}
                    onChange={e => setFeatureForm({ ...featureForm, status: e.target.value as any })}
                    className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-200"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-3 py-1.5 text-xs font-semibold text-slate-400 bg-slate-800 rounded hover:bg-slate-700 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-500 shadow-xs">
                  Save to API Provider
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Feature Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl max-w-md w-full p-5 shadow-2xl border border-slate-800 text-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Edit Feature #{featureForm.id}</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white font-bold">&times;</button>
            </div>
            <form onSubmit={handleEditFeature} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={featureForm.title}
                  onChange={e => setFeatureForm({ ...featureForm, title: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={featureForm.description}
                  onChange={e => setFeatureForm({ ...featureForm, description: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={featureForm.category}
                    onChange={e => setFeatureForm({ ...featureForm, category: e.target.value })}
                    className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-200"
                  >
                    <option value="General">General</option>
                    <option value="Security">Security</option>
                    <option value="Integrations">Integrations</option>
                    <option value="Analytics">Analytics</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={featureForm.status}
                    onChange={e => setFeatureForm({ ...featureForm, status: e.target.value as any })}
                    className="w-full text-xs p-2 bg-slate-950 border border-slate-700 rounded text-slate-200"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-3 py-1.5 text-xs font-semibold text-slate-400 bg-slate-800 rounded hover:bg-slate-700 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-500 shadow-xs">
                  Update Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl max-w-sm w-full p-5 shadow-2xl border border-slate-800 text-center text-slate-100">
            <div className="w-10 h-10 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-2.5">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Delete Feature #{deleteConfirmId}?</h3>
            <p className="text-[11px] text-slate-400 font-mono mb-3">
              This will send an authenticated <code>DELETE /api/features/{deleteConfirmId}</code> request to Project 1.
            </p>
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-400 bg-slate-800 rounded hover:bg-slate-700 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteFeature(deleteConfirmId)}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 rounded hover:bg-rose-500 shadow-xs"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
