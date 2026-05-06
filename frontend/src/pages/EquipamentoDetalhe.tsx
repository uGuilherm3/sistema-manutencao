import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Monitor, Ticket } from 'lucide-react';
import { equipamentosApi, chamadosApi } from '../lib/api';
import type { Equipamento, Chamado } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { EquipamentoForm } from '../components/EquipamentoForm';
import { ChamadoForm } from '../components/ChamadoForm';
import { STATUS_EQUIPAMENTO, STATUS_CHAMADO, PRIORIDADE_CHAMADO, TIPO_EQUIPAMENTO, formatDate, formatDateShort } from '../lib/utils';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-sm text-gray-900 mt-0.5">{value || <span className="text-gray-300">—</span>}</p>
    </div>
  );
}

export function EquipamentoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [equipamento, setEquipamento] = useState<Equipamento | null>(null);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(false);
  const [novoChamado, setNovoChamado] = useState(false);

  const load = () => {
    equipamentosApi.buscar(Number(id)).then(setEquipamento).catch(() => navigate('/equipamentos')).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [id]);

  const handleSalvarEq = async (data: Partial<Equipamento>) => {
    await equipamentosApi.atualizar(Number(id), data);
    setEditando(false);
    load();
  };

  const handleAbrirChamado = async (data: Partial<Chamado>) => {
    await chamadosApi.criar(data);
    setNovoChamado(false);
    load();
  };

  if (loading) return <div className="text-center py-16 text-gray-400 text-sm">Carregando...</div>;
  if (!equipamento) return null;

  const st = STATUS_EQUIPAMENTO[equipamento.status];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/equipamentos" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{equipamento.nome}</h1>
            <Badge label={st.label} color={st.color} bg={st.bg} />
          </div>
          {equipamento.patrimonio && <p className="text-gray-400 text-sm">{equipamento.patrimonio}</p>}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setNovoChamado(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus size={15} /> Abrir Chamado
          </button>
          <button onClick={() => setEditando(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            <Pencil size={15} /> Editar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Informações */}
        <div className="col-span-1 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center gap-2 text-gray-700 font-semibold">
            <Monitor size={16} /> Informações
          </div>
          <div className="space-y-3">
            <InfoRow label="Tipo" value={TIPO_EQUIPAMENTO[equipamento.tipo]} />
            <InfoRow label="Marca" value={equipamento.marca} />
            <InfoRow label="Modelo" value={equipamento.modelo} />
            <InfoRow label="Número de Série" value={equipamento.numero_serie} />
            <InfoRow label="Setor" value={equipamento.setor} />
            <InfoRow label="Localização" value={equipamento.localizacao} />
            <InfoRow label="Cadastrado em" value={formatDateShort(equipamento.data_cadastro)} />
            <InfoRow label="Última atualização" value={formatDateShort(equipamento.data_atualizacao)} />
          </div>
          {equipamento.observacoes && (
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Observações</p>
              <p className="text-sm text-gray-600">{equipamento.observacoes}</p>
            </div>
          )}
        </div>

        {/* Chamados */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-700 font-semibold">
              <Ticket size={16} /> Histórico de Chamados
            </div>
            <span className="text-sm text-gray-400">{equipamento.chamados?.length ?? 0} chamado(s)</span>
          </div>
          {!equipamento.chamados?.length ? (
            <div className="py-10 text-center text-gray-400 text-sm">
              Nenhum chamado registrado para este equipamento.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {equipamento.chamados?.map(c => (
                <Link key={c.id} to={`/chamados/${c.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{c.titulo}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{c.problema}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(c.data_abertura)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge {...STATUS_CHAMADO[c.status]} size="sm" />
                    <Badge {...PRIORIDADE_CHAMADO[c.prioridade]} size="sm" />
                    {c.tecnico && <span className="text-xs text-gray-400">{c.tecnico}</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {editando && (
        <Modal title="Editar Equipamento" onClose={() => setEditando(false)}>
          <EquipamentoForm initial={equipamento} onSubmit={handleSalvarEq} onCancel={() => setEditando(false)} />
        </Modal>
      )}
      {novoChamado && (
        <Modal title="Abrir Chamado" onClose={() => setNovoChamado(false)}>
          <ChamadoForm equipamentoId={equipamento.id} onSubmit={handleAbrirChamado} onCancel={() => setNovoChamado(false)} />
        </Modal>
      )}
    </div>
  );
}
