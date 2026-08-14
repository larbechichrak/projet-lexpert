import { useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import AppRouter from './router';
import './App.css';

function App() {
  const location = useLocation();
  const cacherSidebar = location.pathname === '/';

  return (
    <div className="app-layout">
      {!cacherSidebar && <Sidebar />}
      <div className="app-contenu">
        <AppRouter />
      </div>
    </div>
  );
}

export default App;