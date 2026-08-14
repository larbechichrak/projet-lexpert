import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import illustrationLogin from '../../assets/illustration-login.png';
import './Login.css';
import { login } from '../../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const navigate = useNavigate();
  const [erreur, setErreur] = useState('');

  async function gererConnexion(e) {
    e.preventDefault();
    setErreur('');
    try {
      const data = await login(email, motDePasse);
      localStorage.setItem('token', data.token);
      localStorage.setItem('utilisateur', JSON.stringify(data.utilisateur));
      navigate('/dashboard');
    } catch (err) {
      setErreur(err.message || 'Email ou mot de passe incorrect');
    }
  }

  return (
    <div className="login-page">
      <div className="login-blob login-blob-1"></div>
      <div className="login-blob login-blob-2"></div>

      <div className="login-carte">
        <div className="login-formulaire-zone">
          <p className="login-logo-nom">L'EXPERT</p>

          <h1 className="login-titre">Connexion</h1>
          <p className="login-sous-titre">
            Accédez à votre espace de gestion informatique
          </p>

          <form onSubmit={gererConnexion} className="login-form">
            <label className="login-label">Email</label>
            <input
              type="email"
              placeholder="nom@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              required
            />

            <label className="login-label">Mot de passe</label>
            <input
              type="password"
              placeholder="Entrez votre mot de passe"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              className="login-input"
              required
            />
            
            {erreur && <p className="login-erreur">{erreur}</p>}

            <button type="submit" className="login-bouton">
              Se connecter
            </button>
          </form>
        </div>

        <div className="login-illustration-zone">
          <img src={illustrationLogin} alt="Illustration développeur" className="login-illustration-image" />
        </div>
      </div>
    </div>
  );
}

export default Login;