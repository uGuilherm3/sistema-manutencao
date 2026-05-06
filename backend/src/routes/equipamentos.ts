import { Router, Request, Response } from 'express';
import { equipamentosDb } from '../database';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const list = equipamentosDb.findAll().map(e => ({
    ...e,
    total_chamados: equipamentosDb.totalChamados(e.id),
    chamados_abertos: equipamentosDb.chamadosAbertos(e.id),
  }));
  res.json(list);
});

router.get('/:id', (req: Request, res: Response) => {
  const { chamadosDb, historicoDb } = require('../database');
  const id = Number(req.params.id);
  const eq = equipamentosDb.findById(id);
  if (!eq) return res.status(404).json({ error: 'Equipamento não encontrado' });
  const chamados = chamadosDb.findAll({ equipamento_id: id }).map((c: any) => ({
    ...c,
    equipamento_nome: eq.nome,
    patrimonio: eq.patrimonio,
  }));
  res.json({ ...eq, chamados });
});

router.post('/', (req: Request, res: Response) => {
  const { patrimonio, nome, tipo, marca, modelo, numero_serie, setor, localizacao, observacoes } = req.body;
  if (!nome || !tipo) return res.status(400).json({ error: 'Nome e tipo são obrigatórios' });
  try {
    const eq = equipamentosDb.create({ patrimonio, nome, tipo, marca, modelo, numero_serie, setor, localizacao, status: 'ativo', observacoes });
    res.status(201).json(eq);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!equipamentosDb.findById(id)) return res.status(404).json({ error: 'Equipamento não encontrado' });
  try {
    const updated = equipamentosDb.update(id, req.body);
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!equipamentosDb.findById(id)) return res.status(404).json({ error: 'Equipamento não encontrado' });
  equipamentosDb.delete(id);
  res.json({ success: true });
});

export default router;
