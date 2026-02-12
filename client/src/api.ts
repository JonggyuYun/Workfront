const API_BASE = '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json();
}

export const api = {
  // 대시보드
  dashboard: {
    getStats: () => fetchJSON('/dashboard/stats'),
    getProjectProgress: () => fetchJSON('/dashboard/project-progress'),
    getRecentActivities: () => fetchJSON('/dashboard/recent-activities'),
  },

  // 프로젝트
  projects: {
    list: () => fetchJSON('/projects'),
    get: (id: string) => fetchJSON(`/projects/${id}`),
    create: (data: object) => fetchJSON('/projects', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: object) => fetchJSON(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => fetchJSON(`/projects/${id}`, { method: 'DELETE' }),
  },

  // 작업 지시서
  workOrders: {
    list: (params?: Record<string, string>) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return fetchJSON(`/work-orders${query}`);
    },
    get: (id: string) => fetchJSON(`/work-orders/${id}`),
    create: (data: object) => fetchJSON('/work-orders', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: object) => fetchJSON(`/work-orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => fetchJSON(`/work-orders/${id}`, { method: 'DELETE' }),
    addDailyReport: (id: string, data: object) => fetchJSON(`/work-orders/${id}/daily-report`, { method: 'POST', body: JSON.stringify(data) }),
  },

  // 직원
  employees: {
    list: (params?: Record<string, string>) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return fetchJSON(`/employees${query}`);
    },
    get: (id: string) => fetchJSON(`/employees/${id}`),
    create: (data: object) => fetchJSON('/employees', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: object) => fetchJSON(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    departments: () => fetchJSON('/employees/departments/list'),
  },

  // 블록
  blocks: {
    list: (params?: Record<string, string>) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return fetchJSON(`/blocks${query}`);
    },
    get: (id: string) => fetchJSON(`/blocks/${id}`),
    create: (data: object) => fetchJSON('/blocks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: object) => fetchJSON(`/blocks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },

  // 안전
  safety: {
    inspections: {
      list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return fetchJSON(`/safety/inspections${query}`);
      },
      get: (id: string) => fetchJSON(`/safety/inspections/${id}`),
      create: (data: object) => fetchJSON('/safety/inspections', { method: 'POST', body: JSON.stringify(data) }),
      update: (id: string, data: object) => fetchJSON(`/safety/inspections/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    },
    incidents: {
      list: (params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return fetchJSON(`/safety/incidents${query}`);
      },
      get: (id: string) => fetchJSON(`/safety/incidents/${id}`),
      create: (data: object) => fetchJSON('/safety/incidents', { method: 'POST', body: JSON.stringify(data) }),
      update: (id: string, data: object) => fetchJSON(`/safety/incidents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    },
  },
};
