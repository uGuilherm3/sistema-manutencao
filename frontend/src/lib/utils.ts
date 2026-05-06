import type { ChamadoStatus, ChamadoPrioridade, EquipamentoStatus, EquipamentoTipo } from '../types';

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatDateShort(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pt-BR');
}

export const STATUS_CHAMADO: Record<ChamadoStatus, { label: string; color: string; bg: string }> = {
  aberto:             { label: 'Aberto',               color: 'text-blue-700',   bg: 'bg-blue-100' },
  em_andamento:       { label: 'Em Andamento',          color: 'text-yellow-700', bg: 'bg-yellow-100' },
  aguardando_pecas:   { label: 'Aguardando Peças',      color: 'text-orange-700', bg: 'bg-orange-100' },
  manutencao_externa: { label: 'Manutenção Externa',    color: 'text-purple-700', bg: 'bg-purple-100' },
  resolvido:          { label: 'Resolvido',             color: 'text-green-700',  bg: 'bg-green-100' },
  fechado:            { label: 'Fechado',               color: 'text-gray-700',   bg: 'bg-gray-100' },
};

export const PRIORIDADE_CHAMADO: Record<ChamadoPrioridade, { label: string; color: string; bg: string }> = {
  baixa:   { label: 'Baixa',   color: 'text-gray-600',  bg: 'bg-gray-100' },
  media:   { label: 'Média',   color: 'text-blue-600',  bg: 'bg-blue-100' },
  alta:    { label: 'Alta',    color: 'text-orange-600', bg: 'bg-orange-100' },
  urgente: { label: 'Urgente', color: 'text-red-600',   bg: 'bg-red-100' },
};

export const STATUS_EQUIPAMENTO: Record<EquipamentoStatus, { label: string; color: string; bg: string }> = {
  ativo:          { label: 'Ativo',                color: 'text-green-700',  bg: 'bg-green-100' },
  em_manutencao:  { label: 'Em Manutenção',        color: 'text-yellow-700', bg: 'bg-yellow-100' },
  inativo:        { label: 'Inativo',              color: 'text-gray-600',   bg: 'bg-gray-100' },
  descartado:     { label: 'Descartado',           color: 'text-red-600',    bg: 'bg-red-100' },
};

export const TIPO_EQUIPAMENTO: Record<EquipamentoTipo, string> = {
  desktop:    'Desktop',
  notebook:   'Notebook',
  monitor:    'Monitor',
  impressora: 'Impressora',
  teclado:    'Teclado',
  mouse:      'Mouse',
  nobreak:    'Nobreak',
  switch:     'Switch',
  roteador:   'Roteador',
  servidor:   'Servidor',
  tablet:     'Tablet',
  outro:      'Outro',
};
