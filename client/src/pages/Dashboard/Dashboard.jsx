import { useState, useEffect } from 'react';
import CarteKpi from '../../components/CarteKpi/CarteKpi';
import Tableau from '../../components/Tableau/Tableau';
import { getDashboardKpis, getProduitsRecents, getActiviteRecente } from '../../services/api';
import './Dashboard.css';

const colonnesProduits = [
  { cle: 'nom', titre: 'Produit', largeur: '40%' },
  { cle: 'prix', titre: 'Prix', largeur: '20%' },
  { cle: 'quantite', titre: 'Qté', largeur: '15%' },
  { cle: 'statut', titre: 'Statut', largeur: '25%' }
];

function Dashboard() {
  const [activiteRecente, setActiviteRecente] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [produitsRecents, setProduitsRecents] = useState([]);

  useEffect(() => {
    async function charger() {
      const dataKpis = await getDashboardKpis();
      setKpis(dataKpis);

      const dataProduits = await getProduitsRecents();
      setProduitsRecents(dataProduits.map((p) => ({
        ...p,
        statutTexte: p.quantite === 0 ? 'Rupture' : p.quantite <= p.seuil_alerte ? 'Stock faible' : 'En stock',
        statutType: p.quantite === 0 ? 'danger' : p.quantite <= p.seuil_alerte ? 'warning' : 'succes'
      })));

      const dataActivite = await getActiviteRecente();
      setActiviteRecente(dataActivite);
    }
    charger();
  }, []);

  const cartesKpi = kpis ? [
    { titre: 'Produits en stock', valeur: kpis.produits, icone: '📦', couleur: 'violet' },
    { titre: 'Clients actifs', valeur: kpis.clients, icone: '👥', couleur: 'vert' },
    { titre: 'Caisse du mois', valeur: `${kpis.caisseMois} DT`, icone: '💰', couleur: 'orange' },
    { titre: 'Stocks critiques', valeur: kpis.stocksCritiques, icone: '⚠', couleur: 'bleu' }
  ] : [];

  function tempsRelatif(date) {
    const diffMs = new Date() - new Date(date);
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "à l'instant";
    if (diffMin < 60) return `il y a ${diffMin} min`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `il y a ${diffH}h`;
    const diffJ = Math.floor(diffH / 24);
    if (diffJ === 1) return 'hier';
    return `il y a ${diffJ} jours`;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-titre">Tableau de bord</p>
          <p className="dashboard-date">Vendredi 18 juillet 2026</p>
        </div>
      </div>

      <div className="dashboard-kpis">
        {cartesKpi.map((kpi) => (
          <CarteKpi key={kpi.titre} {...kpi} />
        ))}
      </div>

      <div className="dashboard-bas">
        <div className="dashboard-carte">
          <div className="dashboard-carte-header">
            <p className="dashboard-carte-titre">Produits récents</p>
            <span className="dashboard-voir-tout">Voir tout</span>
          </div>
          <Tableau colonnes={colonnesProduits} lignes={produitsRecents} />
        </div>

        <div className="dashboard-carte">
          <p className="dashboard-carte-titre">Activité récente</p>
          <div className="dashboard-activite">
            {activiteRecente.map((item) => (
              <div key={item.id} className="dashboard-activite-item">
                <div className={`dashboard-activite-point dashboard-activite-point-${item.couleur}`}></div>
                <p className="dashboard-activite-texte">
                  {item.texte}
                  <span className="dashboard-activite-temps"> — {tempsRelatif(item.temps)}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;