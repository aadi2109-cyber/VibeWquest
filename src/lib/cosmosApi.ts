export const API_BASE = 'https://vibewquest-be.onrender.com/api/v1';

export interface InitResponse {
  studentId: string;
  apiUrl: string;
}

export interface CollectionResponse<T> {
  documents: Array<T & { id: string }>;
}

export interface CreateResponse {
  success: boolean;
  message: string;
  documentId: string;
}

const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`API request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
};

export const initStudent = () => requestJson<InitResponse>('/init');

export const getCollection = <T>(studentId: string, collection: string) =>
  requestJson<CollectionResponse<T>>(`/${studentId}/${collection}`);

export const createDocument = <T extends Record<string, unknown>>(
  studentId: string,
  collection: string,
  body: T,
) =>
  requestJson<CreateResponse>(`/${studentId}/${collection}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const updateDocument = <T extends Record<string, unknown>>(
  studentId: string,
  collection: string,
  documentId: string,
  body: T,
) =>
  requestJson<{ success?: boolean; message?: string }>(`/${studentId}/${collection}/${documentId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

export const deleteDocument = (studentId: string, collection: string, documentId: string) =>
  requestJson<{ success?: boolean; message?: string }>(`/${studentId}/${collection}/${documentId}`, {
    method: 'DELETE',
  });
