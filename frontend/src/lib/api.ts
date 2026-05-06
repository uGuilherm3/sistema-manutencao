import axios from 'axios';
import type { Equipamento, Chamado, DashboardStats } from '../types';

const api = axios.create({ baseURL: '/api' });

export const equipamentosApi = {
  listar: () => api.get<Equipamento[]>('/equipamentos').then(r => r.data),
  buscar: (id: number) => api.get<Equipamento>(`/equipamentos/${id}`).then(r => r.data),
  criar: (data: Partial<Equipamento>) => api.post<Equipamento>('/equipamentos', data).then(r => r.data),
  atualizar: (id: number, data: Partial<Equipamento>) => api.put<Equipamento>(`/equipamentos/${id}`, data).then(r => r.data),
  excluir: (id: number) => api.delete(`/equipamentos/${id}`).then(r => r.data),
};

export const chamadosApi = {
  listar: (params?: Record<string, string>) => api.get<Chamado[]>('/chamados', { params }).then(r => r.data),
  stats: () => api.get<DashboardStats>('/chamados/stats').then(r => r.data),
  buscar: (id: number) => api.get<Chamado>(`/chamados/${id}`).then(r => r.data),
  criar: (data: Partial<Chamado>) => api.post<Chamado>('/chamados', data).then(r => r.data),
  atualizar: (id: number, data: any) => api.put<Chamado>(`/chamados/${id}`, data).then(r => r.data),
  adicionarHistorico: (id: number, data: { acao: string; descricao?: string; tecnico?: string }) =>
    api.post(`/chamados/${id}/historico`, data).then(r => r.data),
  excluir: (id: number) => api.delete(`/chamados/${id}`).then(r => r.data),
};

export default api;
