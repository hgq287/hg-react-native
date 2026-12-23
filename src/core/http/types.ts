export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type HttpRequestConfig = {
  url: string;
  method?: HttpMethod;
  params?: Record<string, string | number | boolean | undefined>;
  data?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  skipAuth?: boolean;
};

export type HttpResponse<T> = {
  status: number;
  data: T;
  headers: Record<string, string>;
  requestId: string;
};

export interface HttpClient {
  request<T>(config: HttpRequestConfig): Promise<HttpResponse<T>>;
  get<T>(
    url: string,
    config?: Omit<HttpRequestConfig, 'url' | 'method' | 'data'>,
  ): Promise<T>;
  post<T>(
    url: string,
    data?: unknown,
    config?: Omit<HttpRequestConfig, 'url' | 'method' | 'data'>,
  ): Promise<T>;
  put<T>(
    url: string,
    data?: unknown,
    config?: Omit<HttpRequestConfig, 'url' | 'method' | 'data'>,
  ): Promise<T>;
  patch<T>(
    url: string,
    data?: unknown,
    config?: Omit<HttpRequestConfig, 'url' | 'method' | 'data'>,
  ): Promise<T>;
  delete<T>(
    url: string,
    config?: Omit<HttpRequestConfig, 'url' | 'method' | 'data'>,
  ): Promise<T>;
}
