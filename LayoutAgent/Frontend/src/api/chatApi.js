import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.data?.error) {
      err.message = err.response.data.error;
    } else if (err.code === 'ECONNABORTED') {
      err.message = 'Request timed out. The AI may be taking longer than usual.';
    } else if (err.code === 'ERR_NETWORK') {
      err.message = 'Cannot reach backend. Is the server running on http://localhost:3001?';
    }
    return Promise.reject(err);
  }
);

export const sendChatMessage = async ({ message, layout, sessionId, history }) => {
  const { data } = await api.post('/chat', { message, layout, sessionId, history });
  return data;
};

export const getSessions = async () => {
  const { data } = await api.get('/sessions');
  return data;
};

export const getSession = async (id) => {
  const { data } = await api.get(`/sessions/${id}`);
  return data;
};

export const createSession = async (name) => {
  const { data } = await api.post('/sessions', { name });
  return data;
};

export const deleteSession = async (id) => {
  await api.delete(`/sessions/${id}`);
};

export const getSnapshots = async (sessionId) => {
  const { data } = await api.get(`/snapshots/${sessionId}`);
  return data;
};

export const getSnapshot = async (sessionId, snapshotId) => {
  const { data } = await api.get(`/snapshots/${sessionId}/${snapshotId}`);
  return data;
};

export const checkHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};
