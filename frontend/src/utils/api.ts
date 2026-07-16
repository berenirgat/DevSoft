const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  
  const headers = new Headers(options.headers || {});
  
  // Only attach authorization header if token is present
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  // Set content type to JSON by default unless it's FormData (which needs browser to auto-set bounds)
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = 'Bir hata oluştu.';
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch {
      // JSON parsing failed, use generic error
    }
    throw new Error(errorMessage);
  }

  // Handle empty responses
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }
  
  return null;
}

export function getMediaUrl(filePath: string) {
  if (!filePath) return '/placeholder.jpg';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  const apiHost = import.meta.env.VITE_API_HOST || 'http://localhost:5000';
  return `${apiHost}${filePath}`;
}
