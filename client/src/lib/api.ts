import {
  PriorityCase,
  LiveAlert,
  RehabilitationItem,
  CompensationRecord,
  CheckinSubmissionData,
  InterventionLogItem,
  User,
} from '@/types';

const DJANGO_API_BASE =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && (process.env?.NEXT_PUBLIC_API_URL || process.env?.VITE_API_URL)) ||
  'http://127.0.0.1:8000/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const token = typeof window !== 'undefined' ? localStorage.getItem('aarvya_token') : null;
    const authHeaders: Record<string, string> = token ? { Authorization: `Token ${token}` } : {};

    const candidates = [
      `${this.baseUrl}${cleanEndpoint}`,
      `/api${cleanEndpoint}`,
      `https://aarvya.onrender.com/api${cleanEndpoint}`,
      `http://127.0.0.1:8000/api${cleanEndpoint}`,
      `http://localhost:8000/api${cleanEndpoint}`,
    ];
    const uniqueCandidates = [...new Set(candidates)];
    let lastError: any = null;

    for (const url of uniqueCandidates) {
      try {
        const res = await fetch(url, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
            ...(options?.headers || {}),
          },
        });

        if (!res.ok) {
          // If this URL was reached and returned 404 on /api relative proxy, try next candidate
          if (res.status === 404 && url.startsWith('/api')) {
            continue;
          }
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error || `Request failed with status ${res.status}`);
        }

        return res.json();
      } catch (err: any) {
        lastError = err;
        if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
          throw err;
        }
      }
    }

    throw lastError || new Error('Unable to connect to the backend server. Please ensure Django is running on port 8000.');
  }

  // Auth
  async getMe(): Promise<{ user: User }> {
    return this.request('/auth/me/');
  }

  async login(email: string, password?: string): Promise<{ token: string; user: User }> {
    return this.request('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(data: { email: string; password: string; name?: string; role?: string }): Promise<{ token: string; user: User }> {
    return this.request('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; email?: string }> {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    return this.request('/auth/forgot-password/', {
      method: 'POST',
      body: JSON.stringify({ email, origin }),
    });
  }

  async resetPasswordConfirm(data: { uid: string; token: string; password: string }): Promise<{ success: boolean; message: string; user?: User; token?: string }> {
    return this.request('/auth/reset-password-confirm/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Cases & Alerts
  async getCases(): Promise<PriorityCase[]> {
    return this.request('/cases/');
  }

  async getAlerts(): Promise<LiveAlert[]> {
    return this.request('/alerts/');
  }

  async acknowledgeAlert(alertId: number | string): Promise<{ status: string; id: number | string }> {
    return this.request(`/alerts/${alertId}/acknowledge/`, {
      method: 'POST',
    });
  }

  async createAlert(data: { caseId: string; risk: string; message: string; time?: string }): Promise<LiveAlert> {
    return this.request('/alerts/create/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUserCheckin(data: {
    email: string;
    name?: string;
    has_completed_checkin?: boolean;
    distress_score?: number;
    next_checkin_time?: string;
    symptoms?: string[];
  }): Promise<User> {
    return this.request('/user/update-checkin/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async translateText(text: string, sourceLang = 'hi', targetLang = 'en'): Promise<{ translated_text: string }> {
    return this.request('/translate/', {
      method: 'POST',
      body: JSON.stringify({ text, source_lang: sourceLang, target_lang: targetLang }),
    });
  }

  async sendChatMessage(
    message: string,
    history: { sender: string; text: string }[] = [],
    apiKey?: string
  ): Promise<{ reply: string; source?: string; has_api_key?: boolean }> {
    return this.request('/chat/', {
      method: 'POST',
      body: JSON.stringify({ message, history, api_key: apiKey }),
    });
  }

  // Rehabilitation & Compensation
  async getRehabilitation(): Promise<RehabilitationItem[]> {
    return this.request('/rehabilitation/');
  }

  async getCompensation(): Promise<CompensationRecord[]> {
    return this.request('/compensation/');
  }

  // Checkins
  async submitCheckin(data: CheckinSubmissionData): Promise<{ status: string; data?: unknown }> {
    return this.request('/checkins/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUserCheckinHistory(email?: string): Promise<{ history: any[] }> {
    const query = email ? `?email=${encodeURIComponent(email)}` : '';
    return this.request(`/user/checkin-history/${query}`);
  }

  // Interventions
  async getInterventions(): Promise<InterventionLogItem[]> {
    return this.request('/interventions/');
  }

  async createIntervention(data: InterventionLogItem): Promise<InterventionLogItem> {
    return this.request('/interventions/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient(DJANGO_API_BASE);
