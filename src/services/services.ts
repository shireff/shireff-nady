import api from './api';
import { Service, ServicesResponse } from '@/types';

export const serviceService = {
  getAll: async (params?: {
    locale?: string;
    isActive?: boolean;
    limit?: number;
    page?: number;
  }): Promise<ServicesResponse> => {
    const response = await api.get('/services', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Service> => {
    const response = await api.get(`/services/${id}`);
    return response.data.data || response.data;
  },

  create: async (data: Partial<Service>): Promise<Service> => {
    const response = await api.post('/services', data);
    return response.data.data || response.data;
  },

  update: async (id: string, data: Partial<Service>): Promise<Service> => {
    const response = await api.put(`/services/${id}`, data);
    return response.data.data || response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/services/${id}`);
  },
};
