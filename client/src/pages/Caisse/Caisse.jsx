import { useState, useEffect } from 'react';
import { getOperationsCaisse, creerOperationCaisse, getResumeCaisse } from '../../services/api';
import './Caisse.css';

const modesPaiement = ['Espèces', 'Carte bancaire', 'Chèque', 'Virement'];
const categoriesSortie = ['Achat fournisseur', 'Salaire', 'Loyer', 'Électricité', 'Internet', 'Transport', 'Divers'];

function Caisse() {
  const [operations, setOperations] = useState([]);
  const [resume, setResume] = useState({ solde: 0, entrees: 0, sorties: 0, entreesMois: 0, sortiesMois: 0 });
  const [chargement, setChargement] = useState(true);
  const [modalOuvert, setModalOuvert] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [typeFiltre, setTypeFiltre] = useState('Toutes');

  const [formEntree, setFormEntree] = useState({ date_operation: '', montant: '', mode_paiement: 'Espèces', description: '' });
  const [formSortie, setFormSortie] = useState({ date_operation: '', montant: '', categorie: 'Achat fournisseur', description: '' });

  useEffect(() => {
    chargerTout();
  }, []);

  async function chargerTout() {
    setChargement(true);
    const [dataOps, dataResume] = await Promise.all([getOperationsCaisse(), getResumeCaisse()]);
    setOperations(dataOps);
    setResume(dataResume);
    setChargement(false);
  }

  const operationsFiltrees = operations.filter((op) => {
    const correspondRecherche = op.description.toLowerCase().includes(recherche.toLowerCase());
    const correspondType = typeFiltre === 'Toutes' || op.type === typeFiltre;
    return correspondRecherche && correspondType;
  });

  async function ajouterEntree(e) {
  e.preventDefault();
  try {
    await creerOperationCaisse({
      type: 'Entrée',
      description: formEntree.description,
      montant: parseFloat(formEntree.montant) || 0,
      mode_paiement: formEntree.mode_paiement,
      date_operation: formEntree.date_operation || new Date().toISOString().slice(0, 10)
    });
    setFormEntree({ date_operation: '', montant: '', mode_paiement: 'Espèces', description: '' });
    setModalOuvert(null);
    chargerTout();
  } catch (erreur) {
    alert(erreur.message);
  }
}
 async function ajouterSortie(e) {
  e.preventDefault();
  try {
    await creerOperationCaisse({
      type: 'Sortie',
      description: formSortie.description,
      montant: parseFloat(formSortie.montant) || 0,
      categorie: formSortie.categorie,
      date_operation: formSortie.date_operation || new Date().toISOString().slice(0, 10)
    });
    setFormSortie({ date_operation: '', montant: '', categorie: 'Achat fournisseur', description: '' });
    setModalOuvert(null);
    chargerTout();
  } catch (erreur) {
    alert(erreur.message);
  }
}

  return (
    <div className="caisse">
      <div className="caisse-entete">
        <p className="caisse-titre">Caisse</p>
        <p className="caisse-sous-titre">Suivez les entrées, sorties et le solde de votre caisse</p>
      </div>

      <div className="caisse-stats">
        <div className="caisse-stat">
          <div className="caisse-stat-icone caisse-stat-icone-violet">💼</div>
          <div>
            <p className="caisse-stat-label">Solde actuel</p>
            <p className="caisse-stat-valeur">{resume.solde} DT</p>
          </div>
        </div>
        <div className="caisse-stat">
          <div className="caisse-stat-icone caisse-stat-icone-teal">📈</div>
          <div>
            <p className="caisse-stat-label">Entrées aujourd'hui</p>
            <p className="caisse-stat-valeur">{resume.entrees} DT</p>
          </div>
        </div>
        <div className="caisse-stat">
          <div className="caisse-stat-icone caisse-stat-icone-orange">📉</div>
          <div>
            <p className="caisse-stat-label">Sorties aujourd'hui</p>
            <p className="caisse-stat-valeur">{resume.sorties} DT</p>
          </div>
        </div>
        <div className="caisse-stat">
          <div className="caisse-stat-icone caisse-stat-icone-bleu">💰</div>
          <div>
            <p className="caisse-stat-label">Bénéfice du jour</p>
            <p className="caisse-stat-valeur">{(resume.entrees - resume.sorties).toFixed(2)} DT</p>
          </div>
        </div>
      </div>

      <div className="caisse-actions">
        <button className="caisse-action-bouton caisse-action-verte" onClick={() => setModalOuvert('entree')}>
          + Ajouter une entrée
        </button>
        <button className="caisse-action-bouton caisse-action-rouge" onClick={() => setModalOuvert('sortie')}>
          + Ajouter une sortie
        </button>
        
      </div>

      <div className="caisse-carte">
        <div className="caisse-barre-outils">
          <input
            placeholder="Rechercher une opération..."
            className="caisse-recherche-op"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <select className="caisse-filtre-select" value={typeFiltre} onChange={(e) => setTypeFiltre(e.target.value)}>
            <option>Toutes</option>
            <option>Entrée</option>
            <option>Sortie</option>
          </select>
        </div>

        {chargement ? (
          <p className="caisse-vide">Chargement...</p>
        ) : (
          <>
            <table className="caisse-tableau">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Montant</th>
                  <th>Utilisateur</th>
                </tr>
              </thead>
              <tbody>
                {operationsFiltrees.map((op) => (
                  <tr key={op.id}>
                    <td>{new Date(op.date_operation).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <span className={`caisse-badge ${op.type === 'Entrée' ? 'caisse-badge-entree' : 'caisse-badge-sortie'}`}>
                        {op.type === 'Entrée' ? '🟢' : '🔴'} {op.type}
                      </span>
                    </td>
                    <td>{op.description}</td>
                    <td className={op.type === 'Entrée' ? 'caisse-montant-positif' : 'caisse-montant-negatif'}>
                      {op.type === 'Entrée' ? '+' : '-'}{op.montant} DT
                    </td>
                    <td>{op.utilisateur}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {operationsFiltrees.length === 0 && (
              <p className="caisse-vide">Aucune opération trouvée.</p>
            )}
          </>
        )}
      </div>

      <div className="caisse-resume-mensuel">
        <p className="caisse-resume-titre">Résumé mensuel</p>
        <div className="caisse-resume-cartes">
          <div className="caisse-resume-carte">
            <p className="caisse-resume-label">Entrées du mois</p>
            <p className="caisse-resume-valeur caisse-resume-valeur-verte">{resume.entreesMois} DT</p>
          </div>
          <div className="caisse-resume-carte">
            <p className="caisse-resume-label">Sorties du mois</p>
            <p className="caisse-resume-valeur caisse-resume-valeur-rouge">{resume.sortiesMois} DT</p>
          </div>
          <div className="caisse-resume-carte">
            <p className="caisse-resume-label">Bénéfice</p>
            <p className="caisse-resume-valeur caisse-resume-valeur-bleue">{(resume.entreesMois - resume.sortiesMois).toFixed(2)} DT</p>
          </div>
        </div>
      </div>

      {modalOuvert === 'entree' && (
        <div className="caisse-modal-fond" onClick={() => setModalOuvert(null)}>
          <div className="caisse-modal" onClick={(e) => e.stopPropagation()}>
            <p className="caisse-modal-titre">Ajouter une entrée</p>
            <form onSubmit={ajouterEntree}>
              <label className="caisse-modal-label">Date</label>
              <input type="date" className="caisse-modal-input" value={formEntree.date_operation} onChange={(e) => setFormEntree({ ...formEntree, date_operation: e.target.value })} required />

              <label className="caisse-modal-label">Montant</label>
              <input type="number" placeholder="0" className="caisse-modal-input" value={formEntree.montant} onChange={(e) => setFormEntree({ ...formEntree, montant: e.target.value })} required />

              <label className="caisse-modal-label">Mode de paiement</label>
              <select className="caisse-modal-input" value={formEntree.mode_paiement} onChange={(e) => setFormEntree({ ...formEntree, mode_paiement: e.target.value })}>
                {modesPaiement.map((mode) => <option key={mode}>{mode}</option>)}
              </select>

              <label className="caisse-modal-label">Description</label>
              <input placeholder="Vente ordinateur HP" className="caisse-modal-input" value={formEntree.description} onChange={(e) => setFormEntree({ ...formEntree, description: e.target.value })} required />

              <button type="submit" className="caisse-modal-bouton caisse-modal-bouton-verte">Enregistrer</button>
            </form>
          </div>
        </div>
      )}

      {modalOuvert === 'sortie' && (
        <div className="caisse-modal-fond" onClick={() => setModalOuvert(null)}>
          <div className="caisse-modal" onClick={(e) => e.stopPropagation()}>
            <p className="caisse-modal-titre">Ajouter une sortie</p>
            <form onSubmit={ajouterSortie}>
              <label className="caisse-modal-label">Date</label>
              <input type="date" className="caisse-modal-input" value={formSortie.date_operation} onChange={(e) => setFormSortie({ ...formSortie, date_operation: e.target.value })} required />

              <label className="caisse-modal-label">Montant</label>
              <input type="number" placeholder="0" className="caisse-modal-input" value={formSortie.montant} onChange={(e) => setFormSortie({ ...formSortie, montant: e.target.value })} required />

              <label className="caisse-modal-label">Catégorie</label>
              <select className="caisse-modal-input" value={formSortie.categorie} onChange={(e) => setFormSortie({ ...formSortie, categorie: e.target.value })}>
                {categoriesSortie.map((cat) => <option key={cat}>{cat}</option>)}
              </select>

              <label className="caisse-modal-label">Description</label>
              <input placeholder="Paiement fournisseur Dell" className="caisse-modal-input" value={formSortie.description} onChange={(e) => setFormSortie({ ...formSortie, description: e.target.value })} required />

              <button type="submit" className="caisse-modal-bouton caisse-modal-bouton-rouge">Enregistrer</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Caisse;