import JSZip from 'jszip';
import { PROJECT_1_FILES } from '../data/project1Code';
import { PROJECT_2_FILES } from '../data/project2Code';

export async function downloadProjectZip(projectId: 'provider' | 'client' | 'both') {
  const zip = new JSZip();

  if (projectId === 'provider' || projectId === 'both') {
    const rootFolder = projectId === 'both' ? zip.folder('api_provider') : zip;
    if (rootFolder) {
      PROJECT_1_FILES.forEach(file => {
        rootFolder.file(file.path, file.content);
      });
    }
  }

  if (projectId === 'client' || projectId === 'both') {
    const rootFolder = projectId === 'both' ? zip.folder('api_client') : zip;
    if (rootFolder) {
      PROJECT_2_FILES.forEach(file => {
        rootFolder.file(file.path, file.content);
      });
    }
  }

  if (projectId === 'both') {
    zip.file(
      'QUICKSTART.md',
      `# Complete Two-Project Flask System

This zip archive contains both independent Flask applications:

1. **api_provider/** (Project 1: REST API Provider)
2. **api_client/** (Project 2: API Consumer Dashboard)

## Quick Start in Two Terminal Windows

### Terminal 1: Start API Provider (Port 5000)
\`\`\`bash
cd api_provider
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
python app.py
\`\`\`

### Terminal 2: Start API Consumer Client (Port 5001)
\`\`\`bash
cd api_client
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
export API_BASE_URL="http://127.0.0.1:5000"
python app.py
\`\`\`

Open your browser at:
- **Project 1 API & Swagger**: http://127.0.0.1:5000/api-docs
- **Project 2 Client Dashboard**: http://127.0.0.1:5001
`
    );
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const filename =
    projectId === 'provider'
      ? 'flask-api-provider.zip'
      : projectId === 'client'
      ? 'flask-api-client.zip'
      : 'complete-flask-two-project-system.zip';

  const link = document.createElement('a');
  link.href = URL.createObjectURL(content);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
