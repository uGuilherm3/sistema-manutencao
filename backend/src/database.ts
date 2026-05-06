import fs from 'fs';
import path from 'path';

export interface Equipamento {
  id: number;
  patrimonio?: string;
  nome: string;
  tipo: string;
  marca?: string;
  modelo?: string;
  numero_serie?: string;
  setor?: string;
  localizacao?: string;
  status: string;
  observacoes?: string;
  data_cadastro: string;
  data_atualizacao: string;
}

export interface Chamado {
  id: number;
  equipamento_id: number;
  titulo: string;
  descricao?: string;
  problema: string;
  solucao?: string;
  status: string;
  prioridade: string;
  tecnico?: string;
  precisa_manutencao: number;
  tipo_manutencao?: string;
  data_abertura: string;
  data_fechamento?: string;
}

export interface HistoricoChamado {
  id: number;
  chamado_id: number;
  acao: string;
  descricao?: string;
  tecnico?: string;
  data: string;
}

interface DbData {
  equipamentos: Equipamento[];
  chamados: Chamado[];
  historico_chamados: HistoricoChamado[];
  _seq: { equipamentos: number; chamados: number; historico: number };
}

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function loadDb(): DbData {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const empty: DbData = { equipamentos: [], chamados: [], historico_chamados: [], _seq: { equipamentos: 0, chamados: 0, historico: 0 } };
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function saveDb(data: DbData) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

let _db: DbData | null = null;

function db(): DbData {
  if (!_db) _db = loadDb();
  return _db;
}

function persist() {
  saveDb(db());
}

function now(): string {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

// -------- Equipamentos --------
export const equipamentosDb = {
  findAll(): Equipamento[] {
    return [...db().equipamentos].reverse();
  },
  findById(id: number): Equipamento | undefined {
    return db().equipamentos.find(e => e.id === id);
  },
  create(data: Omit<Equipamento, 'id' | 'data_cadastro' | 'data_atualizacao'>): Equipamento {
    const d = db();
    if (data.patrimonio) {
      const dup = d.equipamentos.find(e => e.patrimonio === data.patrimonio);
      if (dup) throw new Error('Patrimônio já cadastrado');
    }
    d._seq.equipamentos += 1;
    const eq: Equipamento = { ...data, id: d._seq.equipamentos, data_cadastro: now(), data_atualizacao: now() };
    d.equipamentos.push(eq);
    persist();
    return eq;
  },
  update(id: number, data: Partial<Omit<Equipamento, 'id' | 'data_cadastro'>>): Equipamento {
    const d = db();
    const idx = d.equipamentos.findIndex(e => e.id === id);
    if (idx === -1) throw new Error('Equipamento não encontrado');
    if (data.patrimonio) {
      const dup = d.equipamentos.find(e => e.patrimonio === data.patrimonio && e.id !== id);
      if (dup) throw new Error('Patrimônio já cadastrado');
    }
    d.equipamentos[idx] = { ...d.equipamentos[idx], ...data, data_atualizacao: now() };
    persist();
    return d.equipamentos[idx];
  },
  delete(id: number) {
    const d = db();
    d.equipamentos = d.equipamentos.filter(e => e.id !== id);
    persist();
  },
  totalChamados(id: number) {
    return db().chamados.filter(c => c.equipamento_id === id).length;
  },
  chamadosAbertos(id: number) {
    return db().chamados.filter(c => c.equipamento_id === id && !['resolvido', 'fechado'].includes(c.status)).length;
  },
};

// -------- Chamados --------
export const chamadosDb = {
  findAll(filters?: { status?: string; prioridade?: string; equipamento_id?: number }): Chamado[] {
    let list = [...db().chamados];
    if (filters?.status) list = list.filter(c => c.status === filters.status);
    if (filters?.prioridade) list = list.filter(c => c.prioridade === filters.prioridade);
    if (filters?.equipamento_id) list = list.filter(c => c.equipamento_id === filters.equipamento_id);
    return list.reverse();
  },
  findById(id: number): Chamado | undefined {
    return db().chamados.find(c => c.id === id);
  },
  create(data: Omit<Chamado, 'id' | 'data_abertura'>): Chamado {
    const d = db();
    d._seq.chamados += 1;
    const chamado: Chamado = { ...data, id: d._seq.chamados, data_abertura: now() };
    d.chamados.push(chamado);
    persist();
    return chamado;
  },
  update(id: number, data: Partial<Omit<Chamado, 'id' | 'data_abertura'>>): Chamado {
    const d = db();
    const idx = d.chamados.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Chamado não encontrado');
    const wasFinalized = ['resolvido', 'fechado'].includes(d.chamados[idx].status);
    const isFinalized = data.status ? ['resolvido', 'fechado'].includes(data.status) : wasFinalized;
    if (isFinalized && !wasFinalized && !data.data_fechamento) {
      data.data_fechamento = now();
    }
    d.chamados[idx] = { ...d.chamados[idx], ...data };
    persist();
    return d.chamados[idx];
  },
  delete(id: number) {
    const d = db();
    d.chamados = d.chamados.filter(c => c.id !== id);
    d.historico_chamados = d.historico_chamados.filter(h => h.chamado_id !== id);
    persist();
  },
  hasOpenForEquipamento(equipamento_id: number, excludeId?: number): boolean {
    return db().chamados.some(c =>
      c.equipamento_id === equipamento_id &&
      !['resolvido', 'fechado'].includes(c.status) &&
      c.id !== excludeId
    );
  },
};

// -------- Histórico --------
export const historicoDb = {
  findByChamado(chamado_id: number): HistoricoChamado[] {
    return db().historico_chamados.filter(h => h.chamado_id === chamado_id);
  },
  create(data: Omit<HistoricoChamado, 'id' | 'data'>): HistoricoChamado {
    const d = db();
    d._seq.historico += 1;
    const h: HistoricoChamado = { ...data, id: d._seq.historico, data: now() };
    d.historico_chamados.push(h);
    persist();
    return h;
  },
};
