import { useState, useEffect } from 'react';
import { getFournisseurs, creerFournisseur, modifierFournisseur, supprimerFournisseur } from '../../services/api';
import './Fournisseurs.css';

const initiales = (nom) => nom.split(' ').map((m) => m[0]).slice(0, 2).join('').toUpperCase();

function Fournisseurs() {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [specialiteFiltre, setSpecialiteFiltre] = useState('Toutes');
  const [tri, setTri] = useState('recent');
  const [pageActuelle, setPageActuelle] = useState(1);
  const parPage = 5;

  const [modalOuvert, setModalOuvert] = useState(false);
  const [formFournisseur, setFormFournisseur] = useState({ nom: '', specialite: '', telephone: '', email: '' });

  const [fournisseurModifier, setFournisseurModifier] = useState(null);
  const [formModif, setFormModif] = useState({ nom: '', specialite: '', telephone: '', email: '' });

  useEffect(() => {
    chargerFournisseurs();
  }, []);

  async function chargerFournisseurs() {
  setChargement(true);
  const donnees = await getFournisseurs();
  setFournisseurs(donnees.map((f) => ({ ...f, facturesEnCours: parseInt(f.facturesEnCours) || 0 })));
  setChargement(false);
}

  const specialites = ['Toutes', ...new Set(fournisseurs.map((f) => f.specialite))];

  function ouvrirModal() {
    setFormFournisseur({ nom: '', specialite: '', telephone: '', email: '' });
    setModalOuvert(true);
  }

  async function enregistrerFournisseur(e) {
  e.preventDefault();
  try {
    await creerFournisseur(formFournisseur);
    setModalOuvert(false);
    chargerFournisseurs();
  } catch (erreur) {
    alert(erreur.message);
  }
}

  function ouvrirModifier(fournisseur) {
    setFournisseurModifier(fournisseur);
    setFormModif({ nom: fournisseur.nom, specialite: fournisseur.specialite, telephone: fournisseur.telephone, email: fournisseur.email || '' });
  }

  async function enregistrerModification(e) {
    e.preventDefault();
    await modifierFournisseur(fournisseurModifier.id, formModif);
    setFournisseurModifier(null);
    chargerFournisseurs();
  }

  async function supprimerFournisseurClick(fournisseur) {
  const confirme = window.confirm(`Supprimer "${fournisseur.nom}" ?`);
  if (confirme) {
    try {
      await supprimerFournisseur(fournisseur.id);
      chargerFournisseurs();
    } catch (erreur) {
      alert(erreur.message);
    }
  }
}
  let fournisseursFiltres = fournisseurs.filter((f) => {
    const correspondRecherche = f.nom.toLowerCase().includes(recherche.toLowerCase()) || (f.telephone || '').includes(recherche);
    const correspondSpecialite = specialiteFiltre === 'Toutes' || f.specialite === specialiteFiltre;
    return correspondRecherche && correspondSpecialite;
  });

  if (tri === 'recent') {
    fournisseursFiltres = [...fournisseursFiltres].sort((a, b) => b.id - a.id);
  } else if (tri === 'nom') {
    fournisseursFiltres = [...fournisseursFiltres].sort((a, b) => a.nom.localeCompare(b.nom));
  }

  const totalPages = Math.ceil(fournisseursFiltres.length / parPage) || 1;
  const fournisseursPage = fournisseursFiltres.slice((pageActuelle - 1) * parPage, pageActuelle * parPage);

  return (
    <div className="fournisseurs-page">
      <div className="fournisseurs-entete">
        <div>
          <p className="fournisseurs-titre">Fournisseurs</p>
          <p className="fournisseurs-sous-titre">Gerez vos fournisseurs et leurs factures</p>
        </div>
        <button type="button" className="fournisseurs-bouton-ajout" onClick={ouvrirModal}>+ Nouveau fournisseur</button>
      </div>

      <div className="fournisseurs-filtres">
        <input
          placeholder="Rechercher un fournisseur..."
          className="fournisseurs-recherche"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <div className="fournisseurs-filtre-champ">
          <label>Specialite</label>
          <select value={specialiteFiltre} onChange={(e) => setSpecialiteFiltre(e.target.value)}>
            {specialites.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="fournisseurs-filtre-champ">
          <label>Trier par</label>
          <select value={tri} onChange={(e) => setTri(e.target.value)}>
            <option value="recent">Plus recent</option>
            <option value="nom">Nom (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="fournisseurs-carte">
        {chargement ? (
          <p className="fournisseurs-vide">Chargement...</p>
        ) : (
          <>
            <table className="fournisseurs-tableau">
              <thead>
                <tr>
                  <th>Fournisseur</th>
                  <th>Telephone</th>
                  <th>Specialite</th>
                  <th>Factures en cours</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fournisseursPage.map((fournisseur) => (
                  <tr key={fournisseur.id}>
                    <td>
                      <div className="fournisseurs-cellule-nom">
                        <div className={`fournisseurs-avatar fournisseurs-avatar-${fournisseur.couleur}`}>{initiales(fournisseur.nom)}</div>
                        <div>
                          <p className="fournisseurs-nom-cellule">{fournisseur.nom}</p>
                          <p className="fournisseurs-specialite-cellule">{fournisseur.specialite}</p>
                        </div>
                      </div>
                    </td>
                    <td>{fournisseur.telephone}</td>
                    <td><span className="fournisseurs-badge-type">{fournisseur.specialite}</span></td>
                    <td className={fournisseur.facturesEnCours === 0 ? 'fournisseurs-factures-ok' : 'fournisseurs-factures-attente'}>
                      {fournisseur.facturesEnCours}
                    </td>
                    <td>
                    <div className="fournisseurs-actions-cellule">
                    <button type="button" className="fournisseurs-bouton-action fournisseurs-bouton-modifier" onClick={() => ouvrirModifier(fournisseur)}>Modifier</button>
                    <button type="button" className="fournisseurs-bouton-action fournisseurs-bouton-supprimer" onClick={() => supprimerFournisseurClick(fournisseur)}>Supprimer</button>
                    </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {fournisseursPage.length === 0 && (
              <p className="fournisseurs-vide">Aucun fournisseur trouve.</p>
            )}

            <div className="fournisseurs-pied">
              <span>Affichage de {fournisseursFiltres.length === 0 ? 0 : (pageActuelle - 1) * parPage + 1} a {Math.min(pageActuelle * parPage, fournisseursFiltres.length)} sur {fournisseursFiltres.length} fournisseurs</span>
              <div className="fournisseurs-pagination">
                <button type="button" disabled={pageActuelle === 1} onClick={() => setPageActuelle(pageActuelle - 1)}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={pageActuelle === n ? 'fournisseurs-page-actif' : ''}
                    onClick={() => setPageActuelle(n)}
                  >
                    {n}
                  </button>
                ))}
                <button type="button" disabled={pageActuelle === totalPages} onClick={() => setPageActuelle(pageActuelle + 1)}>›</button>
              </div>
            </div>
          </>
        )}
      </div>

      {modalOuvert && (
        <div className="fournisseurs-modal-fond" onClick={() => setModalOuvert(false)}>
          <div className="fournisseurs-modal" onClick={(e) => e.stopPropagation()}>
            <p className="fournisseurs-modal-titre">Nouveau fournisseur</p>
            <form onSubmit={enregistrerFournisseur}>
              <label className="fournisseurs-modal-label">Nom</label>
              <input className="fournisseurs-modal-input" value={formFournisseur.nom} onChange={(e) => setFormFournisseur({ ...formFournisseur, nom: e.target.value })} required />
              <label className="fournisseurs-modal-label">Specialite</label>
              <input className="fournisseurs-modal-input" value={formFournisseur.specialite} onChange={(e) => setFormFournisseur({ ...formFournisseur, specialite: e.target.value })} required />
              <label className="fournisseurs-modal-label">Telephone</label>
              <input className="fournisseurs-modal-input" value={formFournisseur.telephone} onChange={(e) => setFormFournisseur({ ...formFournisseur, telephone: e.target.value })} required />
              <label className="fournisseurs-modal-label">Email</label>
              <input type="email" className="fournisseurs-modal-input" value={formFournisseur.email} onChange={(e) => setFormFournisseur({ ...formFournisseur, email: e.target.value })} />
              <div className="fournisseurs-modal-actions">
                <button type="button" className="fournisseurs-modal-bouton-secondaire" onClick={() => setModalOuvert(false)}>Annuler</button>
                <button type="submit" className="fournisseurs-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {fournisseurModifier && (
        <div className="fournisseurs-modal-fond" onClick={() => setFournisseurModifier(null)}>
          <div className="fournisseurs-modal" onClick={(e) => e.stopPropagation()}>
            <p className="fournisseurs-modal-titre">Modifier le fournisseur</p>
            <form onSubmit={enregistrerModification}>
              <label className="fournisseurs-modal-label">Nom</label>
              <input className="fournisseurs-modal-input" value={formModif.nom} onChange={(e) => setFormModif({ ...formModif, nom: e.target.value })} required />
              <label className="fournisseurs-modal-label">Specialite</label>
              <input className="fournisseurs-modal-input" value={formModif.specialite} onChange={(e) => setFormModif({ ...formModif, specialite: e.target.value })} required />
              <label className="fournisseurs-modal-label">Telephone</label>
              <input className="fournisseurs-modal-input" value={formModif.telephone} onChange={(e) => setFormModif({ ...formModif, telephone: e.target.value })} required />
              <label className="fournisseurs-modal-label">Email</label>
              <input type="email" className="fournisseurs-modal-input" value={formModif.email} onChange={(e) => setFormModif({ ...formModif, email: e.target.value })} />
              <div className="fournisseurs-modal-actions">
                <button type="button" className="fournisseurs-modal-bouton-secondaire" onClick={() => setFournisseurModifier(null)}>Annuler</button>
                <button type="submit" className="fournisseurs-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Fournisseurs;