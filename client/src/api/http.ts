import type { ApiResponse } from '@shared/types';

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

function handleUnauthorizedIfNeeded(url: string, status: number) {
  if (status === 401 && !url.startsWith('/api/auth/')) {
    onUnauthorized?.();
  }
}

// 统一 HTTP 请求层：不使用 try/catch，始终返回标准化 { code, data, message }
export function requestJson<T>(url: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {})
  };

  return fetch(url, { credentials: 'same-origin', ...options, headers })
    .then((res) => {
      if (!res.ok) {
        handleUnauthorizedIfNeeded(url, res.status);
        return res
          .json()
          .then((body: Partial<ApiResponse<T>>) => ({
            code: typeof body?.code === 'number' ? body.code : res.status,
            data: null,
            message: typeof body?.message === 'string' ? body.message : `请求失败（HTTP ${res.status}）`
          }))
          .catch(() => ({ code: res.status, data: null, message: `请求失败（HTTP ${res.status}）` } as ApiResponse<T>));
      }
      return res
        .json()
        .then((body) => body as ApiResponse<T>)
        .catch(() => ({ code: 500, data: null, message: '服务端响应解析失败' } as ApiResponse<T>));
    })
    .catch((err: unknown) => ({
      code: 500,
      data: null,
      message: err instanceof Error ? err.message : '网络连接失败，请确认本地后端已启动'
    }));
}
