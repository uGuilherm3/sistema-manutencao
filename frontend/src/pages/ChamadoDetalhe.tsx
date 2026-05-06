import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Clock, CheckCircle, MessageSquarePlus, Wrench, AlertTriangle } from 'lucide-react';
import { chamadosApi } from '../lib/api';
import type { Chamado } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ChamadoForm } from '../components/ChamadoForm';
import { STATUS_CHAMADO, PRIORIDADE_CHAMADO, formatDate } from '../lib/utils';

const STATUS_FLOW: { value: string; label: string; icon: any; color: string }[] = [
  { value: 'em_andamento',       label: 'Iniciar Atendimento', icon: Clock,         color: 'bg-yellow-500 hover:bg-yellow-600' },
  { value: 'aguardando_pecas',   label: 'Aguardando Peças',    icon: AlertTriangle, color: 'bg-orange-500 hover:bg-orange-600' },
  { value: 'manutencao_externa', label: 'Manutenção Externa',  icon: Wrench,        color: 'bg-purple-500 hover:bg-purple-600' },
  { value: 'resolvido',          label: 'Marcar Resolvido',    icon: CheckCircle,   color: 'bg-green-500 hover:bg-green-600' },
];

export function ChamadoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [novoRegistro, setNovoRegistro] = useState(false);
  const [registro, setRegistro] = useState({ acao: '', descricao: '', tecnico: '' });
  const [registroLoading, setRegistroLoading] = useState(false);

  const load = () => chamadosApi.buscar(Number(id)).then(setChamado).catch(() => navigate('/chamados')).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);

  const handleAtualizar = async (data: any) => {
    await chamadosApi.atualizar(Number(id), data);
    setEditando(false);
    load();
  };

  const handleMudarStatus = async (novoStatus: string) => {
    const statusInfo = STATUS_FLOW.find(s => s.value === novoStatus);
    await chamadosApi.atualizar(Number(id), {
      status: novoStatus,
      acao_historico: { acao: 'status', descricao: `Status alterado para: ${statusInfo?.label}`, tecnico: chamado?.tecnico }
    });
    load();
  };

  const handleAdicionarRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registro.acao.trim()) return;
    setRegistroLoading(true);
    await chamadosApi.adicionarHistorico(Number(id), registro);
    setRegistro({ acao: '', descricao: '', tecnico: '' });
    setNovoRegistro(false);
    setRegistroLoading(false);
    load();
  };

  const handleExcluir = async () => {
    await chamadosApi.excluir(Number(id));
    navigate('/chamados');
  };

  if (loading) return <div className="text-center py-16 text-gray-400 text-sm">Carregando...</div>;
  if (!chamado) return null;

  const st = STATUS_CHAMADO[chamado.status];
  const pr = PRIORIDADE_CHAMADO[chamado.prioridade];
  const isFinalizado = ['resolvido', 'fechado'].includes(chamado.status);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/chamados" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-gray-400 text-sm font-mono">#{chamado.id}</span>
            <h1 className="text-xl font-bold text-gray-900">{chamado.titulo}</h1>
            <Badge label={st.label} color={st.color} bg={st.bg} />
            <Badge label={pr.label} color={pr.color} bg={pr.bg} />
          </div>
          <p className="text-gray-400 text-sm mt-0.5">Aberto em {formatDate(chamado.data_abertura)}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setEditando(true)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            <Pencil size={14} /> Editar
          </button>
          <button onClick={() => setExcluindo(true)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Coluna principal */}
        <div className="col-span-2 space-y-4">
          {/* Detalhes do chamado */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h2 className="font-semibold text-gray-900">Detalhes do Chamado</h2>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Problema Relatado</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{chamado.problema}</p>
            </div>
            {chamado.descricao && (
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Observações</p>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{chamado.descricao}</p>
              </div>
            )}
            {chamado.solucao && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-xs font-medium text-green-700 uppercase tracking-wide mb-1 flex items-center gap-1">
                  <CheckCircle size={12} /> Solução Aplicada
                </p>
                <p className="text-sm text-green-800 whitespace-pre-wrap">{chamado.solucao}</p>
              </div>
            )}
            {chamado.precisa_manutencao ? (
              <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3">
                <p className="text-sm text-orange-700 font-medium flex items-center gap-1.5">
                  <Wrench size={14} /> Equipamento necessita de manutenção
                  {chamado.tipo_manutencao && ` — ${chamado.tipo_manutencao}`}
                </p>
              </div>
            ) : null}
          </div>

          {/* Ações de status */}
          {!isFinalizado && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900 mb-3">Atualizar Status</h2>
              <div className="flex flex-wrap gap-2">
                {STATUS_FLOW.filter(s => s.value !== chamado.status).map(s => (
                  <button key={s.value} onClick={() => handleMudarStatus(s.value)}
                    className={`flex items-center gap-2 px-3 py-2 text-white text-sm rounded-lg font-medium transition-colors ${s.color}`}>
                    <s.icon size={14} /> {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Histórico */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Histórico de Atividades</h2>
              <button onClick={() => setNovoRegistro(true)}
                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
                <MessageSquarePlus size={15} /> Adicionar Registro
              </button>
            </div>
            {novoRegistro && (
              <form onSubmit={handleAdicionarRegistro} className="px-5 py-4 border-b border-gray-100 bg-blue-50 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Ação *</label>
                    <input required value={registro.acao} onChange={e => setRegistro(r => ({ ...r, acao: e.target.value }))}
                      placeholder="Ex: Diagnóstico realizado"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Técnico</label>
                    <input value={registro.tecnico} onChange={e => setRegistro(r => ({ ...r, tecnico: e.target.value }))}
                      placeholder="Nome do técnico"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                    <textarea value={registro.descricao} onChange={e => setRegistro(r => ({ ...r, descricao: e.target.value }))}
                      rows={2} placeholder="Detalhes do que foi feito..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setNovoRegistro(false)} className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800">Cancelar</button>
                  <button type="submit" disabled={registroLoading} className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                    {registroLoading ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </form>
            )}
            <div className="divide-y divide-gray-50">
              {chamado.historico?.map(h => (
                <div key={h.id} className="px-5 py-3.5 flex gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-gray-800">{h.acao}</span>
                      <span className="text-xs text-gray-400 shrink-0">{formatDate(h.data)}</span>
                    </div>
                    {h.descricao && <p className="text-sm text-gray-600 mt-0.5">{h.descricao}</p>}
                    {h.tecnico && <p className="text-xs text-gray-400 mt-0.5">Técnico: {h.tecnico}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm">Equipamento</h3>
            <Link to={`/equipamentos/${chamado.equipamento_id}`} className="text-blue-600 hover:text-blue-700 font-medium text-sm">
              {chamado.equipamento_nome}
            </Link>
            {chamado.patrimonio && <p className="text-xs text-gray-400">{chamado.patrimonio}</p>}
            {chamado.marca && <p className="text-xs text-gray-500">{[chamado.marca, chamado.modelo].filter(Boolean).join(' ')}</p>}
            {chamado.setor && <p className="text-xs text-gray-500">Setor: {chamado.setor}</p>}
            {chamado.localizacao && <p className="text-xs text-gray-400">{chamado.localizacao}</p>}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm">Informações</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Técnico</span>
                <span className="text-gray-800 font-medium">{chamado.tecnico || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Abertura</span>
                <span className="text-gray-800 text-xs">{formatDate(chamado.data_abertura)}</span>
              </div>
              {chamado.data_fechamento && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Fechamento</span>
                  <span className="text-gray-800 text-xs">{formatDate(chamado.data_fechamento)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {editando && (
        <Modal title="Editar Chamado" onClose={() => setEditando(false)}>
          <ChamadoForm initial={chamado} onSubmit={handleAtualizar} onCancel={() => setEditando(false)} />
        </Modal>
      )}

      {excluindo && (
        <Modal title="Excluir Chamado" onClose={() => setExcluindo(false)} size="md">
          <div className="p-6 space-y-4">
            <p className="text-sm text-gray-600">Tem certeza que deseja excluir o chamado <strong>#{chamado.id} — {chamado.titulo}</strong>? Esta ação não pode ser desfeita.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setExcluindo(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancelar
              </button>
              <button onClick={handleExcluir} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">
                Excluir
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
