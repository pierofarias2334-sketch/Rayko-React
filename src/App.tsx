import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { DespachoPage } from './pages/DespachoPage';
import { InicioPage } from './pages/InicioPage';
import { RepartoPage } from './pages/RepartoPage';
import { SeguimientoPage } from './pages/SeguimientoPage';

export function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<InicioPage />} />
        <Route path="/seguimiento" element={<SeguimientoPage />} />
        <Route path="/despacho" element={<DespachoPage />} />
        <Route path="/reparto" element={<RepartoPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
