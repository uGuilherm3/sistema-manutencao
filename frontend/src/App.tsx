import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Equipamentos } from './pages/Equipamentos';
import { EquipamentoDetalhe } from './pages/EquipamentoDetalhe';
import { Chamados } from './pages/Chamados';
import { ChamadoDetalhe } from './pages/ChamadoDetalhe';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/equipamentos" element={<Equipamentos />} />
          <Route path="/equipamentos/:id" element={<EquipamentoDetalhe />} />
          <Route path="/chamados" element={<Chamados />} />
          <Route path="/chamados/:id" element={<ChamadoDetalhe />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
