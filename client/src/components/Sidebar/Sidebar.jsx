import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
  const navigate = useNavigate();

  function deconnexion() {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    navigate('/');
  }

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icone">L</div>
        <div>
          <p className="sidebar-logo-nom">L'Expert</p>
          <p className="sidebar-logo-sous">Gestion informatique</p>
        </div>
      </div>

      <p className="sidebar-section">Principal</p>
      <NavLink to="/dashboard" className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-actif' : ''}`}>
        Tableau de bord
      </NavLink>
      <NavLink to="/produits" className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-actif' : ''}`}>
        Produits
      </NavLink>
      <NavLink to="/fournisseurs" className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-actif' : ''}`}>
        Fournisseurs
      </NavLink>
      <NavLink to="/clients" className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-actif' : ''}`}>
        Clients
      </NavLink>

      <p className="sidebar-section">Finance</p>
      <NavLink to="/caisse" className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-actif' : ''}`}>
        Caisse
      </NavLink>
      <NavLink to="/factures" className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-actif' : ''}`}>
        Factures
      </NavLink>

      <div className="sidebar-spacer"></div>

  
      <div className="sidebar-item" onClick={deconnexion} style={{ cursor: 'pointer' }}>
        Déconnexion
      </div>
    </div>
  );
}

export default Sidebar;