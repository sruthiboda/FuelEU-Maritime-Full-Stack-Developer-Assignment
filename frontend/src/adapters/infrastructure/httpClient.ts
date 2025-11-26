import { API_BASE_URL } from "../../shared/config";

const defaultHeaders = {
  "Content-Type": "application/json",
};

const resolveUrl = (path: string) => {
  const trimmed = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${trimmed}`;
};

export async function httpGet<T>(path: string, params?: Record<string, any>): Promise<T> {
  const url = new URL(resolveUrl(path));
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.set(key, String(value));
    });
  }
  const res = await fetch(url, { headers: defaultHeaders });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function httpPost<T>(
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(resolveUrl(path), {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

