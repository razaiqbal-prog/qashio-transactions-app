export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const normalizeBaseUrl = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!envUrl) {
    return undefined;
  }
  return envUrl.replace(/\/$/, '');
};

const getRequestUrl = (path: string) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl = normalizeBaseUrl();

  if (baseUrl) {
    // If baseUrl is set, use it directly (bypasses Next.js rewrite)
    return `${baseUrl}${normalizedPath}`;
  }

  // Fallback: Use Next.js rewrite proxy
  // This will be rewritten server-side from /api/* to http://localhost:3000/api/*
  return `/api${normalizedPath}`;
};

// Get token from localStorage (client-side only)
const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      const parsed = JSON.parse(authStorage);
      return parsed.state?.token || null;
    }
  } catch {
    // Ignore parsing errors
  }
  return null;
};

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const requestUrl = getRequestUrl(path);
  const token = getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('[API Fetch]', {
      path,
      requestUrl,
      method: options.method || 'GET',
      hasToken: !!token,
    });
  }

  const response = await fetch(requestUrl, {
    ...options,
    headers,
  });

  // Debug logging for response (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('[API Response]', {
      url: requestUrl,
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
    });
  }

  // Handle 204 No Content - return early without reading body
  if (response.status === 204) {
    return undefined as T;
  }

  // Read response body once
  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json') ?? false;
  
  let responseText: string;
  try {
    responseText = await response.text();
  } catch {
    responseText = '';
  }

  // Debug logging for response body (remove in production)
  if (process.env.NODE_ENV === 'development' && !response.ok) {
    console.log('[API Error Response]', {
      status: response.status,
      body: responseText,
    });
  }

  if (!response.ok) {
    let details: unknown;
    try {
      details = isJson ? JSON.parse(responseText) : responseText;
    } catch {
      details = responseText || `HTTP ${response.status} ${response.statusText}`;
    }

    // Extract message from NestJS error format
    let message = `Request to ${path} failed with status ${response.status}`;
    if (details && typeof details === 'object') {
      const errorObj = details as any;
      if (errorObj.message) {
        if (Array.isArray(errorObj.message)) {
          message = errorObj.message.join(', ');
        } else {
          message = errorObj.message;
        }
      } else if (errorObj.error) {
        message = errorObj.error;
      }
    } else if (typeof details === 'string') {
      message = details;
    }

    throw new ApiError(message, response.status, details);
  }

  // For successful responses, handle empty or non-JSON responses
  if (!responseText || responseText.trim() === '') {
    return undefined as T;
  }

  if (!isJson) {
    return responseText as T;
  }

  // Parse JSON response
  try {
    return JSON.parse(responseText) as T;
  } catch {
    // If JSON parsing fails but status is OK, return undefined
    return undefined as T;
  }
}

