export interface ProjectFile {
  path: string;
  name: string;
  language: 'python' | 'html' | 'css' | 'javascript' | 'markdown' | 'text' | 'json';
  description: string;
  content: string;
}

export interface ProjectData {
  id: 'provider' | 'client';
  name: string;
  folderName: string;
  description: string;
  badge: string;
  files: ProjectFile[];
}

export interface ApiFeatureItem {
  id: number;
  title: string;
  description: string;
  category: string;
  status: 'active' | 'pending' | 'archived' | 'deprecated';
  created_at: string;
  updated_at: string;
  user_id?: number;
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ClientUser {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface HttpLog {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  status: number;
  durationMs: number;
  requestHeaders: Record<string, string>;
  requestBody?: any;
  responseBody: any;
  source: 'Project 2 (Client)' | 'External API Tester';
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}
