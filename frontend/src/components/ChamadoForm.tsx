import { useState, useEffect } from 'react';
import type { Chamado, Equipamento } from '../types';
import { equipamentosApi } from '../lib/api';

interface Props {
  initial?: Partial<Chamado>;
  equipamentoId?: number;
  onSubmit: (data: Partial<Chamado>) => Promise<void>;
  onCancel: () => void;
}

export function ChamadoForm({ initial, equipamentoId, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<Partial<Chamado>>({
    equipamento_id: equipamentoId, titulo: '', descricao: '', problema: '',
    solucao: '', prioridade: 'media', tecnico: '', precisa_manutencao: 0,
    tipo_manutencao: '', status: 'aberto', ...initial
  });
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    equipamentosApi.listar().then(setEquipamentos).catch(() => {});
  }, []);

  const set = (field: keyof Chamado) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try { await onSubmit(form); }
    catch (err: any) { setError(err.response?.data?.error || 'Erro ao salvar'); }
    finally { setLoading(false); }
  };

  const isEdit = !!initial?.id;

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 text-sm">{error}</div>}

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Equipamento *</label>
          <select required value={form.equipamento_id || ''} onChange={set('equipamento_id')} disabled={!!equipamentoId || isEdit}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white disabled:bg-gray-50">
            <option value="">Selecione o equipamento...</option>
            {equipamentos.map(eq => (
              <option key={eq.id} value={eq.id}>
                {eq.nome}{eq.patrimonio ? ` — ${eq.patrimonio}` : ''}{eq.setor ? ` (${eq.setor})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
          <input required value={form.titulo || ''} onChange={set('titulo')} placeholder="Resumo do problema"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
          <select value={form.prioridade || 'media'} onChange={set('prioridade')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
            <option value="urgente">Urgente</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Técnico Responsável</label>
          <input value={form.tecnico || ''} onChange={set('tecnico')} placeholder="Nome do técnico"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        {isEdit && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status || 'aberto'} onChange={set('status')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
              <option value="aberto">Aberto</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="aguardando_pecas">Aguardando Peças</option>
              <option value="manutencao_externa">Manutenção Externa</option>
              <option value="resolvido">Resolvido</option>
              <option value="fechado">Fechado</option>
            </select>
          </div>
        )}

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrição do Problema *</label>
          <textarea required value={form.problema || ''} onChange={set('problema')} rows={3}
            placeholder="Descreva detalhadamente o problema encontrado..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
          <textarea value={form.descricao || ''} onChange={set('descricao')} rows={2}
            placeholder="Informações adicionais, contexto, etc."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
        </div>

        {isEdit && (
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Solução Aplicada</label>
            <textarea value={form.solucao || ''} onChange={set('solucao')} rows={3}
              placeholder="Descreva como o problema foi resolvido..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
          </div>
        )}

        <div className="col-span-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={!!form.precisa_manutencao}
              onChange={e => setForm(f => ({ ...f, precisa_manutencao: e.target.checked ? 1 : 0 }))}
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
            <span className="text-sm font-medium text-gray-700">Equipamento precisa de manutenção</span>
          </label>
        </div>

        {!!form.precisa_manutencao && (
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Manutenção</label>
            <select value={form.tipo_manutencao || ''} onChange={set('tipo_manutencao')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
              <option value="">Não especificado</option>
              <option value="interna">Manutenção Interna (TI)</option>
              <option value="externa">Manutenção Externa (Assistência Técnica)</option>
              <option value="garantia">Garantia do Fabricante</option>
              <option value="substituicao">Substituição do Equipamento</option>
            </select>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          Cancelar
        </button>
        <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {loading ? 'Salvando...' : isEdit ? 'Atualizar' : 'Abrir Chamado'}
        </button>
      </div>
    </form>
  );
}
