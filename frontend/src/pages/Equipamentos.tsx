import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Monitor, Pencil, Trash2 } from 'lucide-react';
import { equipamentosApi } from '../lib/api';
import type { Equipamento } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { EquipamentoForm } from '../components/EquipamentoForm';
import { STATUS_EQUIPAMENTO, TIPO_EQUIPAMENTO, formatDateShort } from '../lib/utils';

export function Equipamentos() {
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState<Equipamento | null>(null);
  const [excluindo, setExcluindo] = useState<Equipamento | null>(null);

  const load = () => equipamentosApi.listar().then(setEquipamentos).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const filtrados = equipamentos.filter(e =>
    [e.nome, e.patrimonio, e.marca, e.modelo, e.setor, e.localizacao]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSalvar = async (data: Partial<Equipamento>) => {
    if (editando) await equipamentosApi.atualizar(editando.id, data);
    else await equipamentosApi.criar(data);
    setModalOpen(false);
    setEditando(null);
    load();
  };

  const handleExcluir = async () => {
    if (!excluindo) return;
    await equipamentosApi.excluir(excluindo.id);
    setExcluindo(null);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipamentos</h1>
          <p className="text-gray-500 text-sm mt-1">{equipamentos.length} equipamento(s) cadastrado(s)</p>
        </div>
        <button onClick={() => { setEditando(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Novo Equipamento
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nome, patrimônio, setor..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Carregando...</div>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Monitor size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-sm">{search ? 'Nenhum equipamento encontrado.' : 'Nenhum equipamento cadastrado ainda.'}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Equipamento</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Tipo</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Setor / Local</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Chamados</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Cadastro</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtrados.map(eq => (
                <tr key={eq.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/equipamentos/${eq.id}`} className="font-medium text-blue-600 hover:text-blue-700">{eq.nome}</Link>
                    {eq.patrimonio && <p className="text-xs text-gray-400">{eq.patrimonio}</p>}
                    {(eq.marca || eq.modelo) && <p className="text-xs text-gray-400">{[eq.marca, eq.modelo].filter(Boolean).join(' ')}</p>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{TIPO_EQUIPAMENTO[eq.tipo] || eq.tipo}</td>
                  <td className="px-4 py-3">
                    {eq.setor && <p className="text-gray-700">{eq.setor}</p>}
                    {eq.localizacao && <p className="text-xs text-gray-400">{eq.localizacao}</p>}
                    {!eq.setor && !eq.localizacao && <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge {...STATUS_EQUIPAMENTO[eq.status]} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">{eq.total_chamados ?? 0}</span>
                      {(eq.chamados_abertos ?? 0) > 0 && (
                        <span className="text-xs text-orange-600 font-medium">({eq.chamados_abertos} aberto{(eq.chamados_abertos ?? 0) > 1 ? 's' : ''})</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{formatDateShort(eq.data_cadastro)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditando(eq); setModalOpen(true); }}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setExcluindo(eq)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <Modal title={editando ? 'Editar Equipamento' : 'Novo Equipamento'} onClose={() => { setModalOpen(false); setEditando(null); }}>
          <EquipamentoForm
            initial={editando || undefined}
            onSubmit={handleSalvar}
            onCancel={() => { setModalOpen(false); setEditando(null); }}
          />
        </Modal>
      )}

      {excluindo && (
        <Modal title="Confirmar Exclusão" onClose={() => setExcluindo(null)} size="md">
          <div className="p-6 space-y-4">
            <p className="text-sm text-gray-600">
              Tem certeza que deseja excluir o equipamento <strong>{excluindo.nome}</strong>?
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setExcluindo(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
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
