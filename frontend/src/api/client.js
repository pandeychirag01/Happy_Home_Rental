const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export async function apiRequest(endpoint, { method = 'GET', body, headers = {} } = {}) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  const reqHeaders = { ...headers };
  let fetchBody = body;

  if (body && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  const response = await fetch(url, {
    method,
    headers: reqHeaders,
    body: fetchBody,
    credentials: 'include'
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const snippet = await response.text().catch(() => '');
    const error = new Error(
      `API endpoint returned non-JSON response (${response.status}) from ${url}. Verify VITE_API_URL is set correctly.`
    );
    error.status = response.status || 502;
    error.data = { raw: snippet.slice(0, 200) };
    throw error;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `API request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function testBackendConnection() {
  try {
    const res = await apiRequest('/health');
    if (res?.success) {
      return {
        success: true,
        message: `Connected (${res.service || 'API Online'})`
      };
    }
    return { success: false, message: 'Unexpected response from API server.' };
  } catch (err) {
    return {
      success: false,
      message: err.message || 'Could not connect to backend server.'
    };
  }
}

export async function uploadMediaFile(file, propertyId = 'general') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('propertyId', propertyId);

  const res = await apiRequest('/media/upload', {
    method: 'POST',
    body: formData
  });

  if (!res?.success || !res.data) {
    throw new Error(res?.message || 'Media upload failed.');
  }

  return res.data;
}
