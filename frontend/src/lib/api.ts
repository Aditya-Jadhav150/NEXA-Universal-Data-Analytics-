import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const workspaceApi = {
  list: () => api.get('/workspaces').then(r => r.data),
  get: (id: string) => api.get(`/workspaces/${id}`).then(r => r.data),
  create: (data: any) => api.post('/workspaces', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/workspaces/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/workspaces/${id}`).then(r => r.data),
};

export const datasetApi = {
  list: (wsId: string) => api.get(`/workspaces/${wsId}/datasets`).then(r => r.data),
  get: (id: string) => api.get(`/datasets/${id}`).then(r => r.data),
  preview: (id: string, params: { page?: number; page_size?: number; sort_by?: string; sort_desc?: boolean; search?: string; filter_col?: string; filter_val?: string } | number = {}) => {
    if (typeof params === 'number') {
      return api.get(`/datasets/${id}/preview?page_size=${params}`).then(r => r.data);
    }
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.page_size) query.set('page_size', String(params.page_size));
    if (params.sort_by) query.set('sort_by', params.sort_by);
    if (params.sort_desc !== undefined) query.set('sort_desc', String(params.sort_desc));
    if (params.search) query.set('search', params.search);
    if (params.filter_col) query.set('filter_col', params.filter_col);
    if (params.filter_val) query.set('filter_val', params.filter_val);
    return api.get(`/datasets/${id}/preview?${query.toString()}`).then(r => r.data);
  },
  profile: (id: string) => api.get(`/datasets/${id}/profile`).then(r => r.data),
  upload: (wsId: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post(`/workspaces/${wsId}/upload`, fd).then(r => r.data);
  },
  delete: (id: string) => api.delete(`/datasets/${id}`).then(r => r.data),
  exportData: (id: string, format: string) =>
    api.get(`/datasets/${id}/export/${format}`, { responseType: format === 'json' ? 'json' : 'blob' }),
};

export const analyticsApi = {
  run: (data: { dataset_id: string; operation: string; params?: any }) =>
    api.post('/analytics', data).then(r => r.data),
};

export const mlApi = {
  run: (data: { dataset_id: string; operation: string; params?: any }) =>
    api.post('/ml', data).then(r => r.data),
};

export const copilotApi = {
  ask: (data: { question: string; dataset_id: string }) =>
    api.post('/copilot', data).then(r => r.data),
};

export const insightApi = {
  list: (wsId: string, datasetId?: string) =>
    api.get(`/workspaces/${wsId}/insights${datasetId ? `?dataset_id=${datasetId}` : ''}`).then(r => r.data),
};

export const dashboardApi = {
  list: (wsId: string) => api.get(`/workspaces/${wsId}/dashboards`).then(r => r.data),
  create: (wsId: string, data: any) => api.post(`/workspaces/${wsId}/dashboards`, data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/dashboards/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/dashboards/${id}`).then(r => r.data),
};

export const alertApi = {
  list: (wsId: string) => api.get(`/workspaces/${wsId}/alerts`).then(r => r.data),
  create: (wsId: string, data: any) => api.post(`/workspaces/${wsId}/alerts`, data).then(r => r.data),
  markRead: (id: string) => api.put(`/alerts/${id}/read`).then(r => r.data),
};

export const streamApi = {
  types: () => api.get('/streams/types').then(r => r.data),
};

export const reportApi = {
  generate: (wsId: string, dsId: string) =>
    api.post(`/reports/generate?workspace_id=${wsId}&dataset_id=${dsId}`, null, { responseType: 'blob' }),
};

export const industryApi = {
  list: () => api.get('/industries').then(r => r.data),
};

export default api;
