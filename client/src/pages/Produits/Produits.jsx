import { useState, useEffect } from 'react';
import { getProduits, creerProduit, modifierProduit as modifierProduitApi, supprimerProduit as supprimerProduitApi } from '../../services/api';
import './Produits.css';

function Produits() {
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [colonneTri, setColonneTri] = useState(null);
  const [ordreTri, setOrdreTri] = useState('asc');
  const [categorieFiltre, setCategorieFiltre] = useState('Toutes');
  const [statutFiltre, setStatutFiltre] = useState('Tous');
  const [menuFiltreOuvert, setMenuFiltreOuvert] = useState(false);
  const [produitDetails, setProduitDetails] = useState(null);
  const [produitModifier, setProduitModifier] = useState(null);
  const [formModif, setFormModif] = useState({ nom: '', categorie: '', prix: '', quantite: '' });
  const [modalAjoutOuvert, setModalAjoutOuvert] = useState(false);
  const [formAjout, setFormAjout] = useState({ nom: '', categorie: '', prix: '', quantite: '' });

  useEffect(() => {
    chargerProduits();
  }, []);

  async function chargerProduits() {
    setChargement(true);
    const donnees = await getProduits();
    setProduits(donnees.map((p) => ({
      ...p,
      statutTexte: p.quantite === 0 ? 'Rupture' : p.quantite <= p.seuil_alerte ? 'Stock faible' : 'En stock',
      statutType: p.quantite === 0 ? 'danger' : p.quantite <= p.seuil_alerte ? 'warning' : 'succes'
    })));
    setChargement(false);
  }

  const categories = ['Toutes', ...new Set(produits.map((p) => p.categorie))];
  const statuts = ['Tous', 'En stock', 'Stock faible', 'Rupture'];

  function gererTri(colonne) {
    if (colonneTri === colonne) {
      setOrdreTri(ordreTri === 'asc' ? 'desc' : 'asc');
    } else {
      setColonneTri(colonne);
      setOrdreTri('asc');
    }
  }

  let produitsAffiches = produits.filter((produit) => {
    const correspondRecherche = produit.nom.toLowerCase().includes(recherche.toLowerCase());
    const correspondCategorie = categorieFiltre === 'Toutes' || produit.categorie === categorieFiltre;
    const correspondStatut = statutFiltre === 'Tous' || produit.statutTexte === statutFiltre;
    return correspondRecherche && correspondCategorie && correspondStatut;
  });

  if (colonneTri) {
    produitsAffiches = [...produitsAffiches].sort((a, b) => {
      let valeurA = colonneTri === 'prix' ? parseFloat(a.prix) : a[colonneTri];
      let valeurB = colonneTri === 'prix' ? parseFloat(b.prix) : b[colonneTri];
      if (typeof valeurA === 'string') {
        return ordreTri === 'asc' ? valeurA.localeCompare(valeurB) : valeurB.localeCompare(valeurA);
      }
      return ordreTri === 'asc' ? valeurA - valeurB : valeurB - valeurA;
    });
  }

  const totalProduits = produits.length;
  const enStock = produits.filter((p) => p.statutType === 'succes').length;
  const stockFaible = produits.filter((p) => p.statutType === 'warning').length;
  const valeurStock = produits.reduce((total, p) => total + parseFloat(p.prix) * p.quantite, 0);

  function fleche(colonne) {
    if (colonneTri !== colonne) return '↕';
    return ordreTri === 'asc' ? '↑' : '↓';
  }

  function ouvrirDetails(produit) {
    setProduitDetails(produit);
  }

  function ouvrirModifier(produit) {
    setProduitModifier(produit);
    setFormModif({ nom: produit.nom, categorie: produit.categorie, prix: produit.prix, quantite: produit.quantite });
  }

  async function enregistrerModification(e) {
    e.preventDefault();
    await modifierProduitApi(produitModifier.id, formModif);
    setProduitModifier(null);
    chargerProduits();
  }

  async function supprimerProduitClick(produit) {
    const confirme = window.confirm(`Supprimer "${produit.nom}" ?`);
    if (confirme) {
      await supprimerProduitApi(produit.id);
      chargerProduits();
    }
  }

 async function enregistrerNouveauProduit(e) {
  e.preventDefault();
  try {
    await creerProduit({
      nom: formAjout.nom,
      categorie: formAjout.categorie,
      prix: formAjout.prix,
      quantite: parseInt(formAjout.quantite) || 0,
      icone: '📦'
    });
    setModalAjoutOuvert(false);
    setFormAjout({ nom: '', categorie: '', prix: '', quantite: '' });
    chargerProduits();
  } catch (erreur) {
    alert(erreur.message);
  }
}
  return (
    <div className="produits-page">
      <div className="produits-entete">
        <div>
          <p className="produits-titre">Tous les produits</p>
          <p className="produits-sous-titre">Gérez votre inventaire de produits</p>
        </div>
        <button type="button" className="produits-bouton-ajout" onClick={() => setModalAjoutOuvert(true)}>+ Nouveau produit</button>
      </div>

      <div className="produits-stats">
        <div className="produits-stat">
          <div className="produits-stat-icone produits-stat-icone-violet">📦</div>
          <div>
            <p className="produits-stat-label">Total produits</p>
            <p className="produits-stat-valeur">{totalProduits}</p>
          </div>
        </div>
        <div className="produits-stat">
          <div className="produits-stat-icone produits-stat-icone-vert">✓</div>
          <div>
            <p className="produits-stat-label">En stock</p>
            <p className="produits-stat-valeur">{enStock}</p>
          </div>
        </div>
        <div className="produits-stat">
          <div className="produits-stat-icone produits-stat-icone-orange">⚠</div>
          <div>
            <p className="produits-stat-label">Stock faible</p>
            <p className="produits-stat-valeur">{stockFaible}</p>
          </div>
        </div>
        <div className="produits-stat">
          <div className="produits-stat-icone produits-stat-icone-bleu">💰</div>
          <div>
            <p className="produits-stat-label">Valeur du stock</p>
            <p className="produits-stat-valeur">{valeurStock.toFixed(0)} DT</p>
          </div>
        </div>
      </div>

      <div className="produits-carte">
        <div className="produits-barre-outils">
          <input
            placeholder="Rechercher un produit..."
            className="produits-recherche"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <div className="produits-menu-zone">
            <button type="button" className="produits-filtre-bouton" onClick={() => setMenuFiltreOuvert(!menuFiltreOuvert)}>▤ Filtrer</button>
            {menuFiltreOuvert && (
              <div className="produits-menu-deroulant produits-menu-filtre">
                <p className="produits-menu-titre">Catégorie</p>
                <select className="produits-menu-select" value={categorieFiltre} onChange={(e) => setCategorieFiltre(e.target.value)}>
                  {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <p className="produits-menu-titre">Statut</p>
                <select className="produits-menu-select" value={statutFiltre} onChange={(e) => setStatutFiltre(e.target.value)}>
                  {statuts.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button type="button" className="produits-menu-reinitialiser" onClick={() => { setCategorieFiltre('Toutes'); setStatutFiltre('Tous'); setMenuFiltreOuvert(false); }}>
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        </div>

        {chargement ? (
          <p className="produits-vide">Chargement...</p>
        ) : (
          <>
            <table className="produits-tableau">
              <thead>
                <tr>
                  <th className="produits-th-triable" onClick={() => gererTri('nom')}>Produit {fleche('nom')}</th>
                  <th className="produits-th-triable" onClick={() => gererTri('categorie')}>Catégorie {fleche('categorie')}</th>
                  <th className="produits-th-triable" onClick={() => gererTri('prix')}>Prix {fleche('prix')}</th>
                  <th className="produits-th-triable" onClick={() => gererTri('quantite')}>Stock {fleche('quantite')}</th>
                  <th className="produits-th-triable" onClick={() => gererTri('statutTexte')}>Statut {fleche('statutTexte')}</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {produitsAffiches.map((produit) => (
                  <tr key={produit.id}>
                    <td className="produits-cellule-nom">
                      <span className="produits-icone-mini">{produit.icone}</span>
                      {produit.nom}
                    </td>
                    <td>{produit.categorie}</td>
                    <td>{produit.prix} DT</td>
                    <td>{produit.quantite}</td>
                    <td><span className={`produits-statut produits-statut-${produit.statutType}`}>{produit.statutTexte}</span></td>
                    <td>
                      <div className="produits-actions">
                        <button type="button" className="produits-action produits-action-bleu" onClick={() => ouvrirDetails(produit)}>Détails</button>
                        <button type="button" className="produits-action produits-action-violet" onClick={() => ouvrirModifier(produit)}>Modifier</button>
                        <button type="button" className="produits-action produits-action-rouge" onClick={() => supprimerProduitClick(produit)}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {produitsAffiches.length === 0 && (
              <p className="produits-vide">Aucun produit ne correspond à ces critères.</p>
            )}

            <div className="produits-pagination">
              <span>Affichage 1-{produitsAffiches.length} sur {produitsAffiches.length} produits</span>
            </div>
          </>
        )}
      </div>

      {produitDetails && (
        <div className="produits-modal-fond" onClick={() => setProduitDetails(null)}>
          <div className="produits-modal" onClick={(e) => e.stopPropagation()}>
            <p className="produits-modal-titre"><span className="produits-icone-mini">{produitDetails.icone}</span> {produitDetails.nom}</p>
            <div className="produits-details-grille">
              <div><p className="produits-detail-label">Catégorie</p><p className="produits-detail-valeur">{produitDetails.categorie}</p></div>
              <div><p className="produits-detail-label">Prix</p><p className="produits-detail-valeur">{produitDetails.prix} DT</p></div>
              <div><p className="produits-detail-label">Stock</p><p className="produits-detail-valeur">{produitDetails.quantite}</p></div>
              <div><p className="produits-detail-label">Statut</p><p className="produits-detail-valeur">{produitDetails.statutTexte}</p></div>
            </div>
            <button type="button" className="produits-modal-fermer" onClick={() => setProduitDetails(null)}>Fermer</button>
          </div>
        </div>
      )}

      {produitModifier && (
        <div className="produits-modal-fond" onClick={() => setProduitModifier(null)}>
          <div className="produits-modal" onClick={(e) => e.stopPropagation()}>
            <p className="produits-modal-titre">Modifier le produit</p>
            <form onSubmit={enregistrerModification}>
              <label className="produits-modal-label">Nom</label>
              <input className="produits-modal-input" value={formModif.nom} onChange={(e) => setFormModif({ ...formModif, nom: e.target.value })} required />
              <label className="produits-modal-label">Catégorie</label>
              <input className="produits-modal-input" value={formModif.categorie} onChange={(e) => setFormModif({ ...formModif, categorie: e.target.value })} required />
              <label className="produits-modal-label">Prix</label>
              <input className="produits-modal-input" value={formModif.prix} onChange={(e) => setFormModif({ ...formModif, prix: e.target.value })} required />
              <label className="produits-modal-label">Stock</label>
              <input type="number" className="produits-modal-input" value={formModif.quantite} onChange={(e) => setFormModif({ ...formModif, quantite: e.target.value })} required />
              <div className="produits-modal-actions">
                <button type="button" className="produits-modal-bouton-secondaire" onClick={() => setProduitModifier(null)}>Annuler</button>
                <button type="submit" className="produits-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalAjoutOuvert && (
        <div className="produits-modal-fond" onClick={() => setModalAjoutOuvert(false)}>
          <div className="produits-modal" onClick={(e) => e.stopPropagation()}>
            <p className="produits-modal-titre">Nouveau produit</p>
            <form onSubmit={enregistrerNouveauProduit}>
              <label className="produits-modal-label">Nom</label>
              <input className="produits-modal-input" value={formAjout.nom} onChange={(e) => setFormAjout({ ...formAjout, nom: e.target.value })} required />
              <label className="produits-modal-label">Catégorie</label>
              <input className="produits-modal-input" value={formAjout.categorie} onChange={(e) => setFormAjout({ ...formAjout, categorie: e.target.value })} required />
              <label className="produits-modal-label">Prix</label>
              <input className="produits-modal-input" placeholder="Ex: 85" value={formAjout.prix} onChange={(e) => setFormAjout({ ...formAjout, prix: e.target.value })} required />
              <label className="produits-modal-label">Stock</label>
              <input type="number" className="produits-modal-input" value={formAjout.quantite} onChange={(e) => setFormAjout({ ...formAjout, quantite: e.target.value })} required />
              <div className="produits-modal-actions">
                <button type="button" className="produits-modal-bouton-secondaire" onClick={() => setModalAjoutOuvert(false)}>Annuler</button>
                <button type="submit" className="produits-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Produits;