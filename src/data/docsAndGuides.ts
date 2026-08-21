export interface StepGuide {
  stepNumber: number;
  title: string;
  category: 'Project 1' | 'Project 2' | 'Deployment' | 'Testing';
  summary: string;
  commands?: string[];
  explanation: string;
  verification: string;
}

export const STEP_BY_STEP_GUIDE: StepGuide[] = [
  {
    stepNumber: 1,
    title: 'Build and Test Project 1 Locally',
    category: 'Project 1',
    summary: 'Set up the virtual environment, install dependencies, and start the Flask REST API Provider on port 5000.',
    commands: [
      'cd api_provider',
      'python3 -m venv venv',
      'source venv/bin/activate  # On Windows: venv\\Scripts\\activate',
      'pip install -r requirements.txt',
      'python app.py'
    ],
    explanation: 'Project 1 initializes the SQLite database schema inside instance/database.db upon first launch and binds to http://127.0.0.1:5000.',
    verification: 'Open http://127.0.0.1:5000 in your browser or curl http://127.0.0.1:5000/api/features to confirm JSON response.'
  },
  {
    stepNumber: 2,
    title: 'Create SQLite Database & Test Authentication',
    category: 'Project 1',
    summary: 'Register a user via POST /api/auth/register and verify Werkzeug password hashing and JWT token issuance.',
    commands: [
      `curl -X POST http://127.0.0.1:5000/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Admin User", "email": "admin@example.com", "password": "password123"}'`
    ],
    explanation: 'The endpoint returns HTTP 201 Created with { "success": true, "data": { "access_token": "...", "token_type": "Bearer" } }.',
    verification: 'Confirm SQLite users table contains password_hash (never plain text) and JWT token is returned.'
  },
  {
    stepNumber: 3,
    title: 'Test All CRUD APIs Using cURL / API Testing Tools',
    category: 'Project 1',
    summary: 'Execute GET, POST, PUT, DELETE operations on /api/features with the Bearer JWT token.',
    commands: [
      '# 1. Create Feature (POST with Bearer JWT)',
      `curl -X POST http://127.0.0.1:5000/api/features \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \\
  -d '{"title": "OAuth 2.0 Auth", "description": "Single sign on module", "category": "Security", "status": "active"}'`,
      '',
      '# 2. Get All Features (GET)',
      'curl -X GET http://127.0.0.1:5000/api/features',
      '',
      '# 3. Update Feature (PUT with Bearer JWT)',
      `curl -X PUT http://127.0.0.1:5000/api/features/1 \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \\
  -d '{"title": "OAuth 2.0 Auth (Updated)", "status": "active"}'`,
      '',
      '# 4. Delete Feature (DELETE with Bearer JWT)',
      `curl -X DELETE http://127.0.0.1:5000/api/features/1 \\
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"`
    ],
    explanation: 'Ensure unauthenticated POST/PUT/DELETE requests return HTTP 401 Unauthorized with standard error JSON.',
    verification: 'All responses adhere to the standard format: { "success": true/false, "message": "...", "data": ... }.'
  },
  {
    stepNumber: 4,
    title: 'Push Project 1 to GitHub',
    category: 'Deployment',
    summary: 'Initialize git repository, commit all API Provider files, and push to a dedicated GitHub repo.',
    commands: [
      'cd api_provider',
      'git init',
      'git add .',
      'git commit -m "Initial commit: Flask REST API Provider (Project 1)"',
      'git branch -M main',
      'git remote add origin https://github.com/YOUR_USERNAME/flask-api-provider.git',
      'git push -u origin main'
    ],
    explanation: 'Ensure .gitignore excludes venv/, instance/database.db, and sensitive .env files.',
    verification: 'Verify on GitHub that requirements.txt, Procfile, and runtime.txt are in the repository root.'
  },
  {
    stepNumber: 5,
    title: 'Deploy Project 1 on Render',
    category: 'Deployment',
    summary: 'Create a new Render Web Service connected to your GitHub repository.',
    commands: [
      '1. In Render Dashboard, click "New +" -> "Web Service"',
      '2. Select GitHub repository: flask-api-provider',
      '3. Runtime: Python 3',
      '4. Build Command: pip install -r requirements.txt',
      '5. Start Command: gunicorn --bind 0.0.0.0:$PORT "app:create_app()"',
      '6. Add Env Vars: SECRET_KEY, JWT_SECRET_KEY, FLASK_ENV=production'
    ],
    explanation: 'Render assigns dynamic PORT environment variable which Gunicorn binds to automatically.',
    verification: 'Wait for the green "Live" badge on Render Dashboard.'
  },
  {
    stepNumber: 6,
    title: 'Copy the Deployed API URL',
    category: 'Deployment',
    summary: 'Acquire your production API endpoint URL from Render for Project 2 integration.',
    commands: [
      'Example URL: https://your-api-provider.onrender.com'
    ],
    explanation: 'Test the live public endpoint in your browser at https://your-api-provider.onrender.com/api-docs.',
    verification: 'Live Swagger/API Documentation and /api/features endpoint respond over HTTPS.'
  },
  {
    stepNumber: 7,
    title: 'Build Project 2 (API Consumer Client)',
    category: 'Project 2',
    summary: 'Set up Project 2 virtual environment, install dependencies, and configure local SQLite.',
    commands: [
      'cd api_client',
      'python3 -m venv venv',
      'source venv/bin/activate  # On Windows: venv\\Scripts\\activate',
      'pip install -r requirements.txt'
    ],
    explanation: 'Project 2 utilizes requests to proxy CRUD operations to Project 1 while managing local user sessions.',
    verification: 'All dependencies (Flask, requests, Flask-SQLAlchemy, gunicorn) install cleanly.'
  },
  {
    stepNumber: 8,
    title: 'Test Project 2 Against Local Project 1 API',
    category: 'Project 2',
    summary: 'Point API_BASE_URL to local Project 1 and verify end-to-end authentication and CRUD.',
    commands: [
      'export API_BASE_URL="http://127.0.0.1:5000"',
      'python app.py'
    ],
    explanation: 'Project 2 runs on port 5001 (http://127.0.0.1:5001). Register a client account and create a record.',
    verification: 'Check that record created in Project 2 UI appears in Project 1 database and API responses.'
  },
  {
    stepNumber: 9,
    title: 'Set API_BASE_URL to Deployed Project 1 URL',
    category: 'Deployment',
    summary: 'Configure Project 2 environment variables to target Render production API Provider.',
    commands: [
      'export API_BASE_URL="https://your-api-provider.onrender.com"',
      '# Test locally against remote Render API Provider',
      'python app.py'
    ],
    explanation: 'Project 2 seamlessly connects to cloud-hosted Project 1 without changing any application code.',
    verification: 'Client dashboard connection indicator turns green: "Connected to API Provider".'
  },
  {
    stepNumber: 10,
    title: 'Push Project 2 to Separate GitHub Repository',
    category: 'Deployment',
    summary: 'Commit Project 2 client code and push to a separate GitHub repository.',
    commands: [
      'cd api_client',
      'git init',
      'git add .',
      'git commit -m "Initial commit: Flask API Client Dashboard (Project 2)"',
      'git branch -M main',
      'git remote add origin https://github.com/YOUR_USERNAME/flask-api-client.git',
      'git push -u origin main'
    ],
    explanation: 'Both projects remain decoupled and independently versioned.',
    verification: 'GitHub repo contains api_client codebase with README.md and Procfile.'
  },
  {
    stepNumber: 11,
    title: 'Deploy Project 2 on Render',
    category: 'Deployment',
    summary: 'Create a second Render Web Service for the Client Dashboard.',
    commands: [
      '1. In Render Dashboard, click "New +" -> "Web Service"',
      '2. Select repository: flask-api-client',
      '3. Runtime: Python 3',
      '4. Build Command: pip install -r requirements.txt',
      '5. Start Command: gunicorn --bind 0.0.0.0:$PORT "app:create_app()"',
      '6. Environment Variables:',
      '   - SECRET_KEY: <random_key>',
      '   - API_BASE_URL: https://your-api-provider.onrender.com',
      '   - FLASK_ENV: production'
    ],
    explanation: 'Render hosts both services with automated SSL certificates and continuous deployment.',
    verification: 'Project 2 Web Service status transitions to "Live".'
  },
  {
    stepNumber: 12,
    title: 'Test the Complete Deployed System End-to-End',
    category: 'Testing',
    summary: 'Execute the complete user journey from browser login to cross-service API requests.',
    commands: [
      '1. Open Project 2 URL: https://your-client-app.onrender.com',
      '2. Register and log in as a Client user',
      '3. Verify API Provider connection status shows "Connected"',
      '4. Create a new Feature record via UI modal/form',
      '5. Open Project 1 URL: https://your-api-provider.onrender.com/api/features',
      '6. Confirm JSON output contains the new record with generated ID and timestamps'
    ],
    explanation: 'The full dual-service architecture is now running in production.',
    verification: 'Complete user flow succeeds seamlessly across independent cloud services.'
  }
];

export const ARCHITECTURE_FLOW = {
  title: 'End-to-End System Architecture & Data Flow',
  steps: [
    {
      step: '1. User Sign In / Registration',
      actor: 'End User / Browser',
      action: 'Submits credentials to Project 2 (Client Application)'
    },
    {
      step: '2. Local Session & JWT Acquisition',
      actor: 'Project 2 Backend (Flask)',
      action: 'Authenticates local session & sends POST /api/auth/login to Project 1'
    },
    {
      step: '3. Token Generation',
      actor: 'Project 1 Backend (Flask + JWT)',
      action: 'Validates credentials with SQLite & signs JWT Bearer token'
    },
    {
      step: '4. Secure Session Storage',
      actor: 'Project 2 Backend',
      action: 'Stores JWT securely in server-side session (never exposed to client JS)'
    },
    {
      step: '5. Authenticated CRUD Request',
      actor: 'Project 2 API Service',
      action: 'Dispatches HTTP request with "Authorization: Bearer <JWT>" header to Project 1'
    },
    {
      step: '6. Database Persistence',
      actor: 'Project 1 API Provider',
      action: 'Validates JWT claims, performs SQLAlchemy operation on SQLite, returns standardized JSON'
    },
    {
      step: '7. UI Rendering',
      actor: 'Project 2 Client UI',
      action: 'Renders Bootstrap 5 tables, badges, and modals with responsive feedback'
    }
  ]
};
