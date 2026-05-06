import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, Wrench, CheckCircle, Monitor, AlertTriangle, Package } from 'lucide-react';
import { chamadosApi } from '../lib/api';
import type { DashboardStats } from '../types';
import { Badge } from '../components/Badge';
import { STATUS_CHAMADO, PRIORIDADE_CHAMADO, formatDate } from '../lib/utils';

function StatCard({ icon: Icon, label, value, color, sub }: { icon: any; label: string; value: number; color: string; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chamadosApi.stats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400 text-sm">Carregando...</div>
    </div>
  );

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Visão geral do controle de equipamentos de TI</p>
      </div>

      {/* Cards de chamados */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Chamados</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={AlertCircle}    label="Abertos"            value={stats.abertos}           color="bg-blue-500" />
          <StatCard icon={Clock}          label="Em Andamento"       value={stats.emAndamento}        color="bg-yellow-500" />
          <StatCard icon={Package}        label="Aguardando Peças"   value={stats.aguardandoPecas}    color="bg-orange-500" />
          <StatCard icon={Wrench}         label="Manutenção Externa" value={stats.manutencaoExterna}  color="bg-purple-500" />
        </div>
      </div>

      {/* Cards de equipamentos */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Equipamentos</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Monitor}       label="Total Cadastrados"  value={stats.totalEquipamentos} color="bg-gray-600" />
          <StatCard icon={CheckCircle}   label="Ativos"             value={stats.equipAtivos}       color="bg-green-500" />
          <StatCard icon={AlertTriangle} label="Em Manutenção"      value={stats.equipManutencao}   color="bg-yellow-500" />
          <StatCard icon={CheckCircle}   label="Resolvidos"         value={stats.resolvidos}        color="bg-emerald-500" sub="chamados" />
        </div>
      </div>

      {/* Chamados urgentes/recentes */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Chamados Pendentes</h2>
          <Link to="/chamados" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Ver todos →</Link>
        </div>
        {stats.recentes.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-400 text-sm">
            <CheckCircle size={32} className="mx-auto mb-2 text-green-400" />
            Nenhum chamado pendente. Tudo em dia!
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {stats.recentes.map(chamado => (
              <Link key={chamado.id} to={`/chamados/${chamado.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-gray-900 truncate">{chamado.titulo}</span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{chamado.equipamento_nome}{chamado.setor ? ` — ${chamado.setor}` : ''}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(chamado.data_abertura)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge {...PRIORIDADE_CHAMADO[chamado.prioridade]} size="sm" />
                  <Badge {...STATUS_CHAMADO[chamado.status]} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
