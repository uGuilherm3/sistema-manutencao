import { Router, Request, Response } from 'express';
import { chamadosDb, equipamentosDb, historicoDb } from '../database';

const router = Router();

function withEquipamento(c: any) {
  const eq = equipamentosDb.findById(c.equipamento_id);
  return { ...c, equipamento_nome: eq?.nome, patrimonio: eq?.patrimonio, equipamento_tipo: eq?.tipo, setor: eq?.setor, localizacao: eq?.localizacao, marca: eq?.marca, modelo: eq?.modelo };
}

router.get('/stats', (_req: Request, res: Response) => {
  const todos = chamadosDb.findAll();
  const eqs = equipamentosDb.findAll();
  const recentes = todos
    .filter(c => !['resolvido', 'fechado'].includes(c.status))
    .sort((a, b) => {
      const ord: Record<string, number> = { urgente: 1, alta: 2, media: 3, baixa: 4 };
      return (ord[a.prioridade] || 5) - (ord[b.prioridade] || 5);
    })
    .slice(0, 5)
    .map(withEquipamento);

  res.json({
    total: todos.length,
    abertos: todos.filter(c => c.status === 'aberto').length,
    emAndamento: todos.filter(c => c.status === 'em_andamento').length,
    aguardandoPecas: todos.filter(c => c.status === 'aguardando_pecas').length,
    manutencaoExterna: todos.filter(c => c.status === 'manutencao_externa').length,
    resolvidos: todos.filter(c => ['resolvido', 'fechado'].includes(c.status)).length,
    totalEquipamentos: eqs.length,
    equipAtivos: eqs.filter(e => e.status === 'ativo').length,
    equipManutencao: eqs.filter(e => e.status === 'em_manutencao').length,
    recentes,
  });
});

router.get('/', (req: Request, res: Response) => {
  const { status, prioridade, equipamento_id } = req.query;
  const list = chamadosDb.findAll({
    status: status as string | undefined,
    prioridade: prioridade as string | undefined,
    equipamento_id: equipamento_id ? Number(equipamento_id) : undefined,
  }).map(withEquipamento);
  res.json(list);
});

router.get('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const chamado = chamadosDb.findById(id);
  if (!chamado) return res.status(404).json({ error: 'Chamado não encontrado' });
  const historico = historicoDb.findByChamado(id);
  res.json({ ...withEquipamento(chamado), historico });
});

router.post('/', (req: Request, res: Response) => {
  const { equipamento_id, titulo, descricao, problema, prioridade, tecnico, precisa_manutencao, tipo_manutencao } = req.body;
  if (!equipamento_id || !titulo || !problema) return res.status(400).json({ error: 'Equipamento, título e problema são obrigatórios' });
  const eq = equipamentosDb.findById(Number(equipamento_id));
  if (!eq) return res.status(400).json({ error: 'Equipamento não encontrado' });

  const chamado = chamadosDb.create({
    equipamento_id: Number(equipamento_id),
    titulo, descricao: descricao || undefined, problema,
    prioridade: prioridade || 'media',
    tecnico: tecnico || undefined,
    precisa_manutencao: precisa_manutencao ? 1 : 0,
    tipo_manutencao: tipo_manutencao || undefined,
    status: 'aberto',
  });

  historicoDb.create({ chamado_id: chamado.id, acao: 'abertura', descricao: `Chamado aberto: ${problema}`, tecnico: tecnico || 'Sistema' });

  if (precisa_manutencao) {
    equipamentosDb.update(Number(equipamento_id), { status: 'em_manutencao' });
  }

  res.status(201).json(withEquipamento(chamado));
});

router.put('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const chamadoAtual = chamadosDb.findById(id);
  if (!chamadoAtual) return res.status(404).json({ error: 'Chamado não encontrado' });

  const { acao_historico, ...dadosChamado } = req.body;
  const updated = chamadosDb.update(id, dadosChamado);

  if (acao_historico) {
    historicoDb.create({ chamado_id: id, acao: acao_historico.acao, descricao: acao_historico.descricao, tecnico: acao_historico.tecnico });
  }

  if (dadosChamado.status && ['resolvido', 'fechado'].includes(dadosChamado.status)) {
    if (!chamadosDb.hasOpenForEquipamento(updated.equipamento_id, id)) {
      const eq = equipamentosDb.findById(updated.equipamento_id);
      if (eq?.status === 'em_manutencao') {
        equipamentosDb.update(updated.equipamento_id, { status: 'ativo' });
      }
    }
  }

  const historico = historicoDb.findByChamado(id);
  res.json({ ...withEquipamento(updated), historico });
});

router.post('/:id/historico', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!chamadosDb.findById(id)) return res.status(404).json({ error: 'Chamado não encontrado' });
  const { acao, descricao, tecnico } = req.body;
  if (!acao) return res.status(400).json({ error: 'Ação é obrigatória' });
  historicoDb.create({ chamado_id: id, acao, descricao, tecnico });
  res.status(201).json(historicoDb.findByChamado(id));
});

router.delete('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!chamadosDb.findById(id)) return res.status(404).json({ error: 'Chamado não encontrado' });
  chamadosDb.delete(id);
  res.json({ success: true });
});

export default router;
