export type EquipamentoStatus = 'ativo' | 'em_manutencao' | 'inativo' | 'descartado';
export type EquipamentoTipo = 'desktop' | 'notebook' | 'monitor' | 'impressora' | 'teclado' | 'mouse' | 'nobreak' | 'switch' | 'roteador' | 'servidor' | 'tablet' | 'outro';

export type ChamadoStatus = 'aberto' | 'em_andamento' | 'aguardando_pecas' | 'manutencao_externa' | 'resolvido' | 'fechado';
export type ChamadoPrioridade = 'baixa' | 'media' | 'alta' | 'urgente';

export interface Equipamento {
  id: number;
  patrimonio?: string;
  nome: string;
  tipo: EquipamentoTipo;
  marca?: string;
  modelo?: string;
  numero_serie?: string;
  setor?: string;
  localizacao?: string;
  status: EquipamentoStatus;
  observacoes?: string;
  data_cadastro: string;
  data_atualizacao: string;
  total_chamados?: number;
  chamados_abertos?: number;
  chamados?: Chamado[];
}

export interface Chamado {
  id: number;
  equipamento_id: number;
  equipamento_nome?: string;
  equipamento_tipo?: string;
  patrimonio?: string;
  marca?: string;
  modelo?: string;
  setor?: string;
  localizacao?: string;
  titulo: string;
  descricao?: string;
  problema: string;
  solucao?: string;
  status: ChamadoStatus;
  prioridade: ChamadoPrioridade;
  tecnico?: string;
  precisa_manutencao: number;
  tipo_manutencao?: string;
  data_abertura: string;
  data_fechamento?: string;
  historico?: HistoricoChamado[];
}

export interface HistoricoChamado {
  id: number;
  chamado_id: number;
  acao: string;
  descricao?: string;
  tecnico?: string;
  data: string;
}

export interface DashboardStats {
  total: number;
  abertos: number;
  emAndamento: number;
  aguardandoPecas: number;
  manutencaoExterna: number;
  resolvidos: number;
  totalEquipamentos: number;
  equipAtivos: number;
  equipManutencao: number;
  recentes: Chamado[];
}
