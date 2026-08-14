import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Produits from './pages/Produits/Produits';
import Fournisseurs from './pages/Fournisseurs/Fournisseurs';
import Clients from './pages/Clients/Clients';
import Caisse from './pages/Caisse/Caisse';
import Factures from './pages/Factures/Factures';
import RouteProtegee from './components/RouteProtegee/RouteProtegee';

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<RouteProtegee><Dashboard /></RouteProtegee>} />
      <Route path="/produits" element={<RouteProtegee><Produits /></RouteProtegee>} />
      <Route path="/fournisseurs" element={<RouteProtegee><Fournisseurs /></RouteProtegee>} />
      <Route path="/clients" element={<RouteProtegee><Clients /></RouteProtegee>} />
      <Route path="/caisse" element={<RouteProtegee><Caisse /></RouteProtegee>} />
      <Route path="/factures" element={<RouteProtegee><Factures /></RouteProtegee>} />
    </Routes>
  );
}

export default AppRouter;