import express from 'express';
import cors from 'cors';
import equipamentosRouter from './routes/equipamentos';
import chamadosRouter from './routes/chamados';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/equipamentos', equipamentosRouter);
app.use('/api/chamados', chamadosRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Backend rodando em http://localhost:${PORT}`);
});
