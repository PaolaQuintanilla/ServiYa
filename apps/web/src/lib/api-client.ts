import type {
  CurrentUser,
  PaginatedProviderSummary,
  ProviderDetail,
  RoleSelection,
  ServiceCategoryTree,
} from '@a-la-orden/shared-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) detail = body.message;
    } catch {
      // non-JSON error body; keep statusText
    }
    throw new ApiError(res.status, `API ${res.status}: ${detail}`);
  }

  return res.json() as Promise<T>;
}

export interface ProviderSearchParams {
  lat: number;
  lng: number;
  radiusKm: number;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export function getCategories(): Promise<ServiceCategoryTree[]> {
  return apiFetch<ServiceCategoryTree[]>('/categories');
}

export function searchProviders(
  params: ProviderSearchParams,
): Promise<PaginatedProviderSummary> {
  const sp = new URLSearchParams({
    lat: String(params.lat),
    lng: String(params.lng),
    radiusKm: String(params.radiusKm),
  });
  if (params.categoryId) sp.set('categoryId', params.categoryId);
  if (params.page) sp.set('page', String(params.page));
  if (params.pageSize) sp.set('pageSize', String(params.pageSize));
  return apiFetch<PaginatedProviderSummary>(`/providers?${sp.toString()}`);
}

export function getProvider(id: string): Promise<ProviderDetail> {
  return apiFetch<ProviderDetail>(`/providers/${id}`);
}

// --- Authenticated endpoints (Better Auth session cookie) ---

/** Set the current user's role during onboarding. Auth is the session cookie. */
export function setRole(body: RoleSelection): Promise<CurrentUser> {
  return apiFetch<CurrentUser>('/account/role', {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}
