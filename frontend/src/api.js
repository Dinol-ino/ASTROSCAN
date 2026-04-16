import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 120000,
});

export async function checkHealth() {
  const { data } = await API.get('/health');
  return data;
}

export async function registerUser(name, email, password) {
  const { data } = await API.post('/register', { name, email, password }, { timeout: 10000 });
  return data;
}

export async function loginUser(email, password) {
  const { data } = await API.post('/login', { email, password }, { timeout: 10000 });
  return data;
}

export async function uploadFiles(files) {
  const form = new FormData();
  files.forEach((f) => form.append('files', f));
  const { data } = await API.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function detectCandidates(filePaths) {
  const { data } = await API.post('/detect', { file_paths: filePaths });
  return data;
}

export async function analyzeTrajectory(detections) {
  const { data } = await API.post('/trajectory', { detections });
  return data;
}

export async function getExplanation(result) {
  const { data } = await API.post('/explain', { result });
  return data;
}

export async function checkAuthenticity(filePath) {
  const { data } = await API.post('/authenticity', { file_path: filePath });
  return data;
}

export function getCSVUrl(sessionId) {
  return `/api/export/csv?session_id=${sessionId}`;
}

export function getPDFUrl(sessionId) {
  return `/api/export/pdf?session_id=${sessionId}`;
}
