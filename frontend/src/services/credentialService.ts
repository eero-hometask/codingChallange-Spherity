import axios from 'axios';
import { Credential, VerifyResult } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export const credentialService = {
  async getAll(): Promise<Credential[]> {
    try {
      const response = await api.get<Credential[]>('/credentials');
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to fetch credentials: ${error?.message || 'Unknown error'}`);
    }
  },

  async getById(id: string): Promise<Credential> {
    try {
      const response = await api.get<Credential>(`/credentials/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to fetch credential: ${error?.message || 'Unknown error'}`);
    }
  },

  async issue(type: string, claims: Record<string, any>): Promise<Credential> {
    try {
      const response = await api.post<Credential>('/credentials', {
        type,
        claims,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to issue credential: ${error?.message || 'Unknown error'}`);
    }
  },

  async verify(credential: any): Promise<VerifyResult> {
    try {
      const response = await api.post<VerifyResult>('/credentials/verify', {
        credential,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to verify credential: ${error?.message || 'Unknown error'}`);
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/credentials/${id}`);
    } catch (error: any) {
      throw new Error(`Failed to delete credential: ${error?.message || 'Unknown error'}`);
    }
  },
};

