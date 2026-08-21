import React, { useState } from 'react';
import { 
  BookOpen, 
  Send, 
  Copy, 
  Check, 
  Lock, 
  Unlock, 
  Code2, 
  CheckCircle2, 
  Sparkles,
  Terminal
} from 'lucide-react';

interface EndpointDoc {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  authRequired: boolean;
  summary: string;
  description: string;
  defaultPayload?: string;
  defaultResponse: {
    status: number;
    body: any;
  };
}

const ENDPOINTS: EndpointDoc[] = [
  {
    id: 'auth-register',
    method: 'POST',
    path: '/api/auth/register',
    authRequired: false,
    summary: 'Register User Account',
    description: 'Registers a new user account with hashed password storage and generates a JWT Bearer access token.',
    defaultPayload: JSON.stringify({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepassword123'
    }, null, 2),
    defaultResponse: {
      status: 201,
      body: {
        success: true,
        message: 'User registered successfully.',
        data: {
          user: {
            id: 1,
            name: 'Jane Doe',
            email: 'jane@example.com',
            created_at: '2026-08-21T02:00:00.000Z'
          },
          access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          token_type: 'Bearer'
        }
      }
    }
  },
  {
    id: 'auth-login',
    method: 'POST',
    path: '/api/auth/login',
    authRequired: false,
    summary: 'User Login & JWT Issuance',
    description: 'Validates email and password, returning a signed JWT access token for subsequent API requests.',
    defaultPayload: JSON.stringify({
      email: 'jane@example.com',
      password: 'securepassword123'
    }, null, 2),
    defaultResponse: {
      status: 200,
      body: {
        success: true,
        message: 'Authentication successful.',
        data: {
          user: {
            id: 1,
            name: 'Jane Doe',
            email: 'jane@example.com'
          },
          access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          token_type: 'Bearer'
        }
      }
    }
  },
  {
    id: 'features-list',
    method: 'GET',
    path: '/api/features',
    authRequired: false,
    summary: 'List All Features',
    description: 'Returns all features with optional filtering by ?category=, ?status=, and ?search= query parameters.',
    defaultResponse: {
      status: 200,
      body: {
        success: true,
        message: 'Successfully retrieved 2 feature(s).',
        data: [
          {
            id: 1,
            title: 'OAuth 2.0 Integration',
            description: 'Enables third-party single sign-on authentication.',
            category: 'Security',
            status: 'active',
            created_at: '2026-08-21T02:00:00.000Z',
            updated_at: '2026-08-21T02:00:00.000Z'
          }
        ]
      }
    }
  },
  {
    id: 'features-get-single',
    method: 'GET',
    path: '/api/features/1',
    authRequired: false,
    summary: 'Get Feature by ID',
    description: 'Retrieves complete record details for a single feature entity.',
    defaultResponse: {
      status: 200,
      body: {
        success: true,
        message: 'Feature retrieved successfully.',
        data: {
          id: 1,
          title: 'OAuth 2.0 Integration',
          description: 'Enables third-party single sign-on authentication.',
          category: 'Security',
          status: 'active',
          created_at: '2026-08-21T02:00:00.000Z'
        }
      }
    }
  },
  {
    id: 'features-create',
    method: 'POST',
    path: '/api/features',
    authRequired: true,
    summary: 'Create Feature Record',
    description: 'Creates a new feature record in SQLite. Requires header "Authorization: Bearer <token>".',
    defaultPayload: JSON.stringify({
      title: 'Automated Webhook Dispatcher',
      description: 'Sends real-time HTTPS events with cryptographic signatures.',
      category: 'Integrations',
      status: 'active'
    }, null, 2),
    defaultResponse: {
      status: 201,
      body: {
        success: true,
        message: 'Feature created successfully.',
        data: {
          id: 2,
          title: 'Automated Webhook Dispatcher',
          description: 'Sends real-time HTTPS events with cryptographic signatures.',
          category: 'Integrations',
          status: 'active',
          created_at: '2026-08-21T02:05:00.000Z'
        }
      }
    }
  },
  {
    id: 'features-update',
    method: 'PUT',
    path: '/api/features/1',
    authRequired: true,
    summary: 'Update Feature Record',
    description: 'Modifies an existing feature entity by ID. Requires JWT Bearer token.',
    defaultPayload: JSON.stringify({
      title: 'OAuth 2.0 Integration (Upgraded)',
      status: 'active'
    }, null, 2),
    defaultResponse: {
      status: 200,
      body: {
        success: true,
        message: 'Feature updated successfully.',
        data: {
          id: 1,
          title: 'OAuth 2.0 Integration (Upgraded)',
          category: 'Security',
          status: 'active',
          updated_at: '2026-08-21T02:15:00.000Z'
        }
      }
    }
  },
  {
    id: 'features-delete',
    method: 'DELETE',
    path: '/api/features/1',
    authRequired: true,
    summary: 'Delete Feature Record',
    description: 'Deletes a feature entity from SQLite by ID. Requires JWT Bearer token.',
    defaultResponse: {
      status: 200,
      body: {
        success: true,
        message: 'Feature with ID 1 deleted successfully.',
        data: { id: 1 }
      }
    }
  }
];

export const ApiDocsViewer: React.FC = () => {
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>('auth-register');
  const [selectedLang, setSelectedLang] = useState<'curl' | 'python' | 'js'>('curl');
  const [copied, setCopied] = useState(false);

  const selectedEndpoint = ENDPOINTS.find(e => e.id === selectedEndpointId) || ENDPOINTS[0];
  const [customPayload, setCustomPayload] = useState<string>(selectedEndpoint.defaultPayload || '');
  const [testResponse, setTestResponse] = useState<any>(selectedEndpoint.defaultResponse);

  const handleSelectEndpoint = (endpoint: EndpointDoc) => {
    setSelectedEndpointId(endpoint.id);
    setCustomPayload(endpoint.defaultPayload || '');
    setTestResponse(endpoint.defaultResponse);
  };

  const generateCodeSnippet = (lang: 'curl' | 'python' | 'js', endpoint: EndpointDoc) => {
    const baseUrl = 'http://127.0.0.1:5000';
    const fullUrl = `${baseUrl}${endpoint.path}`;

    if (lang === 'curl') {
      let code = `curl -X ${endpoint.method} "${fullUrl}" \\\n  -H "Content-Type: application/json"`;
      if (endpoint.authRequired) {
        code += ` \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN"`;
      }
      if (endpoint.defaultPayload) {
        code += ` \\\n  -d '${endpoint.defaultPayload.replace(/\n\s*/g, ' ')}'`;
      }
      return code;
    }

    if (lang === 'python') {
      let code = `import requests\n\nurl = "${fullUrl}"\nheaders = {\n    "Content-Type": "application/json"`;
      if (endpoint.authRequired) {
        code += `,\n    "Authorization": "Bearer YOUR_JWT_TOKEN"`;
      }
      code += `\n}\n`;

      if (endpoint.defaultPayload) {
        code += `payload = ${endpoint.defaultPayload}\n\n`;
        code += `response = requests.${endpoint.method.toLowerCase()}(url, json=payload, headers=headers, timeout=10)\n`;
      } else {
        code += `\nresponse = requests.${endpoint.method.toLowerCase()}(url, headers=headers, timeout=10)\n`;
      }
      code += `print(response.status_code)\nprint(response.json())`;
      return code;
    }

    if (lang === 'js') {
      let code = `const url = "${fullUrl}";\nconst headers = {\n  "Content-Type": "application/json"`;
      if (endpoint.authRequired) {
        code += `,\n  "Authorization": "Bearer YOUR_JWT_TOKEN"`;
      }
      code += `\n};\n\n`;
      if (endpoint.defaultPayload) {
        code += `const body = ${endpoint.defaultPayload};\n\n`;
        code += `const response = await fetch(url, {\n  method: "${endpoint.method}",\n  headers,\n  body: JSON.stringify(body)\n});\n`;
      } else {
        code += `const response = await fetch(url, {\n  method: "${endpoint.method}",\n  headers\n});\n`;
      }
      code += `const data = await response.json();\nconsole.log(data);`;
      return code;
    }

    return '';
  };

  const handleCopyCode = () => {
    const snippet = generateCodeSnippet(selectedLang, selectedEndpoint);
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-3">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.2 rounded text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Interactive OpenAPI Reference
            </span>
            <span className="text-[11px] font-mono text-slate-400">Standard JSON Responses</span>
          </div>
          <h2 className="text-base font-bold text-white tracking-tight">REST API Documentation & Tester</h2>
          <p className="text-[11px] text-slate-400">
            Reference and live test suite for all 7 Flask endpoints with cURL and Python requests generators.
          </p>
        </div>
      </div>

      {/* Main Grid: Left Endpoint Navigation & Right Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        
        {/* Left Endpoint List */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xs space-y-1.5">
          <div className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wider px-1 mb-2">
            Available Endpoints
          </div>

          {ENDPOINTS.map(ep => {
            const isSelected = ep.id === selectedEndpointId;
            return (
              <button
                key={ep.id}
                id={`ep-btn-${ep.id}`}
                onClick={() => handleSelectEndpoint(ep)}
                className={`w-full flex items-center justify-between p-2 rounded text-left text-xs transition-all border ${
                  isSelected
                    ? 'bg-slate-850 text-white border-indigo-500/40 shadow-xs'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-850'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                    ep.method === 'GET' ? 'bg-indigo-500/20 text-indigo-400' :
                    ep.method === 'POST' ? 'bg-emerald-500/20 text-emerald-400' :
                    ep.method === 'PUT' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-rose-500/20 text-rose-400'
                  }`}>
                    {ep.method}
                  </span>
                  <span className="font-mono text-slate-200 text-[11px] font-medium truncate">{ep.path}</span>
                </div>

                <div>
                  {ep.authRequired ? (
                    <Lock className="w-3 h-3 text-amber-400" title="Requires JWT Bearer" />
                  ) : (
                    <Unlock className="w-3 h-3 text-slate-500" title="Public" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Details & Tester */}
        <div className="lg:col-span-8 space-y-3">
          
          {/* Endpoint Details Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xs text-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                  selectedEndpoint.method === 'GET' ? 'bg-indigo-600 text-white' :
                  selectedEndpoint.method === 'POST' ? 'bg-emerald-600 text-white' :
                  selectedEndpoint.method === 'PUT' ? 'bg-amber-600 text-white' :
                  'bg-rose-600 text-white'
                }`}>
                  {selectedEndpoint.method}
                </span>
                <span className="font-mono text-sm font-bold">{selectedEndpoint.path}</span>
              </div>

              <div>
                {selectedEndpoint.authRequired ? (
                  <span className="flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    <Lock className="w-3 h-3" /> Requires JWT Bearer
                  </span>
                ) : (
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                    Public Endpoint
                  </span>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white mb-0.5">{selectedEndpoint.summary}</h3>
              <p className="text-[11px] text-slate-400">{selectedEndpoint.description}</p>
            </div>

            {/* Code Snippet Generator */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-indigo-400" /> Code Snippet
                </span>

                <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded border border-slate-800">
                  <button
                    onClick={() => setSelectedLang('curl')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                      selectedLang === 'curl' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    cURL
                  </button>
                  <button
                    onClick={() => setSelectedLang('python')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                      selectedLang === 'python' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Python
                  </button>
                  <button
                    onClick={() => setSelectedLang('js')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                      selectedLang === 'js' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    JavaScript
                  </button>
                </div>
              </div>

              <div className="relative bg-slate-950 rounded-lg p-3 font-mono text-[11px] text-slate-200 border border-slate-800 leading-snug">
                <button
                  onClick={handleCopyCode}
                  className="absolute right-2.5 top-2.5 px-2 py-0.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white rounded transition-colors border border-slate-800 flex items-center gap-1 text-[10px] font-mono"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <pre className="overflow-x-auto whitespace-pre pr-12">
                  <code>{generateCodeSnippet(selectedLang, selectedEndpoint)}</code>
                </pre>
              </div>
            </div>

            {/* Standard Response Preview */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-300">Standard Response Schema</span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                  testResponse.status < 300 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}>
                  HTTP {testResponse.status}
                </span>
              </div>
              <div className="bg-slate-950 rounded-lg p-3 font-mono text-[11px] text-emerald-400 border border-slate-800 overflow-x-auto leading-snug">
                <pre>
                  <code>{JSON.stringify(testResponse.body, null, 2)}</code>
                </pre>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
