import { OSImage, Session, SessionStatus } from '../types';

const API_BASE = '/api';

export class ApiService {
  static async createSession(osType: string): Promise<Session> {
    const response = await fetch(`${API_BASE}/session/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ osType }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create session');
    }

    return response.json();
  }

  static async getSessionStatus(sessionId: string): Promise<SessionStatus> {
    const response = await fetch(`${API_BASE}/session/${sessionId}/status`);

    if (!response.ok) {
      throw new Error('Failed to get session status');
    }

    return response.json();
  }

  static async deleteSession(sessionId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/session/${sessionId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete session');
    }
  }

  static async uploadFile(sessionId: string, file: File): Promise<{ message: string; path: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/session/${sessionId}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to upload file');
    }

    return response.json();
  }

  static async downloadFile(sessionId: string, path: string): Promise<Blob> {
    const response = await fetch(
      `${API_BASE}/session/${sessionId}/download?path=${encodeURIComponent(path)}`
    );

    if (!response.ok) {
      throw new Error('Failed to download file');
    }

    return response.blob();
  }

  static async listImages(): Promise<Record<string, OSImage>> {
    const response = await fetch(`${API_BASE}/images`);

    if (!response.ok) {
      throw new Error('Failed to list images');
    }

    return response.json();
  }

  static async healthCheck(): Promise<{ status: string }> {
    const response = await fetch(`${API_BASE}/health`);
    
    if (!response.ok) {
      throw new Error('Health check failed');
    }

    return response.json();
  }
}
