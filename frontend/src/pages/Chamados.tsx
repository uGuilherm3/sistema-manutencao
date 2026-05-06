import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Ticket, Filter } from 'lucide-react';
import { chamadosApi } from '../lib/api';
import type { Chamado, ChamadoStatus, ChamadoPrioridade } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ChamadoForm } from '../components/ChamadoForm';
import { STATUS_CHAMADO, PRIORIDADE_CHAMADO, formatDate } from '../lib/utils';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Todos os status' },
  { value: 'aberto', label: 'Aberto' },
  { value: 'em_andamento', label: 'Em Andamento' },
  { value: 'aguardando_pecas', label: 'Aguardando Peças' },
  { value: 'manutencao_externa', label: 'Manutenção Externa' },
  { value: 'resolvido', label: 'Resolvido' },
  { value: 'fechado', label: 'Fechado' },
];

const PRIORIDADE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Todas as prioridades' },
  { value: 'urgente', label: 'Urgente' },
  { value: 'alta', label: 'Alta' },
  { value: 'media', label: 'Média' },
  { value: 'baixa', label: 'Baixa' },
];

export function Chamados() {
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [filtroPrioridade, setFiltroPrioridade] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const load = (status = filtroStatus, prioridade = filtroPrioridade) => {
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (prioridade) params.prioridade = prioridade;
    chamadosApi.listar(params).then(setChamados).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleFiltroStatus = (v: string) => { setFiltroStatus(v); load(v, filtroPrioridade); };
  const handleFiltroPrioridade = (v: string) => { setFiltroPrioridade(v); load(filtroStatus, v); };

  const filtrados = chamados.filter(c =>
    [c.titulo, c.problema, c.equipamento_nome, c.patrimonio, c.setor, c.tecnico]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  const handleCriar = async (data: Partial<Chamado>) => {
    await chamadosApi.criar(data);
    setModalOpen(false);
    load();
  };

  const ativos = filtrados.filter(c => !['resolvido', 'fechado'].includes(c.status));
  const finalizados = filtrados.filter(c => ['resolvido', 'fechado'].includes(c.status));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chamados</h1>
          <p className="text-gray-500 text-sm mt-1">{chamados.length} chamado(s) encontrado(s)</p>
        </div>
        <button onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Novo Chamado
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por título, equipamento, técnico..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <select value={filtroStatus} onChange={e => handleFiltroStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select value={filtroPrioridade} onChange={e => handleFiltroPrioridade(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
          {PRIORIDADE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Carregando...</div>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Ticket size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-sm">Nenhum chamado encontrado.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {ativos.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Em aberto / andamento ({ativos.length})</span>
              </div>
              <ChamadoTable chamados={ativos} />
            </div>
          )}
          {finalizados.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Finalizados ({finalizados.length})</span>
              </div>
              <ChamadoTable chamados={finalizados} />
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <Modal title="Novo Chamado" onClose={() => setModalOpen(false)}>
          <ChamadoForm onSubmit={handleCriar} onCancel={() => setModalOpen(false)} />
        </Modal>
      )}
    </div>
  );
}

function ChamadoTable({ chamados }: { chamados: Chamado[] }) {
  return (
    <table className="w-full text-sm">
      <thead className="border-b border-gray-100">
        <tr>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">#</th>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Chamado</th>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Equipamento</th>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Prioridade</th>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Status</th>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Técnico</th>
          <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Abertura</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-50">
        {chamados.map(c => (
          <tr key={c.id} className="hover:bg-gray-50 transition-colors">
            <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{c.id}</td>
            <td className="px-4 py-3">
              <Link to={`/chamados/${c.id}`} className="font-medium text-blue-600 hover:text-blue-700">{c.titulo}</Link>
              <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{c.problema}</p>
            </td>
            <td className="px-4 py-3">
              <Link to={`/equipamentos/${c.equipamento_id}`} className="text-gray-700 hover:text-blue-600">{c.equipamento_nome}</Link>
              {c.setor && <p className="text-xs text-gray-400">{c.setor}</p>}
            </td>
            <td className="px-4 py-3"><Badge {...PRIORIDADE_CHAMADO[c.prioridade]} size="sm" /></td>
            <td className="px-4 py-3"><Badge {...STATUS_CHAMADO[c.status]} size="sm" /></td>
            <td className="px-4 py-3 text-gray-500">{c.tecnico || <span className="text-gray-300">—</span>}</td>
            <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(c.data_abertura)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
