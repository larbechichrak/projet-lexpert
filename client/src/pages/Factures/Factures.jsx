import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import './Factures.css';
import { getFacturesClients, creerFactureClient, getFacturesFournisseurs, creerFactureFournisseur, getClients, getFournisseurs, getProduits, marquerFacturePayee, marquerFactureFournisseurPayee } from '../../services/api';

function Factures() {
  const [onglet, setOnglet] = useState('clients');
  
  const [listeClients, setListeClients] = useState([]);
  const [listeFournisseurs, setListeFournisseurs] = useState([]);
  const [listeProduits, setListeProduits] = useState([]);

  const [factures, setFactures] = useState([]);
  const [chargementClients, setChargementClients] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [clientFiltre, setClientFiltre] = useState('Tous');
  const [statutFiltre, setStatutFiltre] = useState('Tous');
  const [modalOuvert, setModalOuvert] = useState(false);

  const [numero, setNumero] = useState('');
  const [date, setDate] = useState('');
  const [client, setClient] = useState('');
  const [tva, setTva] = useState(19);
  const [remise, setRemise] = useState(0);
  const [lignes, setLignes] = useState([{ id: 1, produit: '', quantite: 1, prix: 0 }]);

  useEffect(() => {
    chargerFacturesClients();
    chargerFacturesFournisseurs();
    chargerListes();
  }, []);

  async function chargerListes() {
    const [clients, fournisseurs, produits] = await Promise.all([getClients(), getFournisseurs(), getProduits()]);
    setListeClients(clients);
    setListeFournisseurs(fournisseurs);
    setListeProduits(produits);
    if (clients.length > 0) setClient(clients[0].nom);
    if (fournisseurs.length > 0) setFournisseur(fournisseurs[0].nom);
    if (produits.length > 0) {
      setLignes([{ id: 1, produit: produits[0].nom, quantite: 1, prix: 0 }]);
      setLignesFourn([{ id: 1, produit: produits[0].nom, quantite: 1, prix: 0 }]);
    }
  }

  async function chargerFacturesClients() {
    setChargementClients(true);
    const donnees = await getFacturesClients();
    setFactures(donnees.map((f) => ({ ...f, total: f.total_ttc })));
    setChargementClients(false);
  }
  async function marquerPayee(id) {
  await marquerFacturePayee(id);
  chargerFacturesClients();
}

  const totalFactures = factures.length;
  const payees = factures.filter((f) => f.statut === 'Payée').length;
  const enAttente = factures.filter((f) => f.statut === 'En attente').length;
  const chiffreAffaires = factures.reduce((s, f) => s + parseFloat(f.total), 0);

  const facturesFiltrees = factures.filter((f) => {
    const correspondRecherche = f.numero.toLowerCase().includes(recherche.toLowerCase()) || f.client.toLowerCase().includes(recherche.toLowerCase());
    const correspondClient = clientFiltre === 'Tous' || f.client === clientFiltre;
    const correspondStatut = statutFiltre === 'Tous' || f.statut === statutFiltre;
    return correspondRecherche && correspondClient && correspondStatut;
  });

  function ajouterLigne() {
    setLignes([...lignes, { id: Date.now(), produit: listeProduits[0]?.nom || '', quantite: 1, prix: 0 }]);
  }

  function supprimerLigne(id) {
    setLignes(lignes.filter((l) => l.id !== id));
  }

  function modifierLigne(id, champ, valeur) {
    setLignes(lignes.map((l) => (l.id === id ? { ...l, [champ]: valeur } : l)));
  }

  const sousTotal = lignes.reduce((s, l) => s + l.quantite * l.prix, 0);
  const montantTva = (sousTotal * tva) / 100;
  const totalTtc = sousTotal + montantTva - remise;

 async function enregistrerFacture(e) {
  e.preventDefault();
  if (!client) {
    alert('Veuillez choisir un client');
    return;
  }
  try {
   await creerFactureClient({
  client_nom: client,
  date_facture: date,
  tva,
  remise,
  lignes
});
    setModalOuvert(false);
    setNumero('');
    setDate('');
    setLignes([{ id: 1, produit: listeProduits[0]?.nom || '', quantite: 1, prix: 0 }]);
    setTva(19);
    setRemise(0);
    chargerFacturesClients();
    chargerListes(); // recharge aussi les produits pour voir le nouveau stock
  } catch (erreur) {
    alert(erreur.message);
  }
}
  function telechargerPdf(facture) {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("L'Expert", 14, 20);
    doc.setFontSize(10);
    doc.text('Gestion informatique', 14, 27);
    doc.setFontSize(14);
    doc.text(`Facture ${facture.numero}`, 14, 45);
    doc.setFontSize(11);
    doc.text(`Date : ${facture.date_facture}`, 14, 55);
    doc.text(`Client : ${facture.client}`, 14, 62);
    doc.text(`Statut : ${facture.statut}`, 14, 69);
    doc.setFontSize(13);
    doc.text(`Total : ${facture.total} DT`, 14, 85);
    doc.save(`${facture.numero}.pdf`);
  }

  // --- Factures fournisseurs ---
  const [facturesFourn, setFacturesFourn] = useState([]);
  const [chargementFourn, setChargementFourn] = useState(true);
  const [modalFournOuvert, setModalFournOuvert] = useState(false);
  const [numeroFourn, setNumeroFourn] = useState('');
  const [dateFourn, setDateFourn] = useState('');
  const [fournisseur, setFournisseur] = useState('');
  const [lignesFourn, setLignesFourn] = useState([{ id: 1, produit: '', quantite: 1, prix: 0 }]);
  const [rechercheFourn, setRechercheFourn] = useState('');
  const [triFourn, setTriFourn] = useState('recent');
  async function chargerFacturesFournisseurs() {
    setChargementFourn(true);
    const donnees = await getFacturesFournisseurs();
    setFacturesFourn(donnees);
    setChargementFourn(false);
  }
  async function marquerPayeeFourn(id) {
  await marquerFactureFournisseurPayee(id);
  chargerFacturesFournisseurs();
}

  const totalFournisseurs = facturesFourn.reduce((s, f) => s + parseFloat(f.total), 0);
  let facturesFournFiltrees = facturesFourn.filter((f) =>
  f.numero.toLowerCase().includes(rechercheFourn.toLowerCase()) ||
  f.fournisseur.toLowerCase().includes(rechercheFourn.toLowerCase())
);

if (triFourn === 'recent') {
  facturesFournFiltrees = [...facturesFournFiltrees].sort((a, b) => b.id - a.id);
} else if (triFourn === 'montant') {
  facturesFournFiltrees = [...facturesFournFiltrees].sort((a, b) => parseFloat(b.total) - parseFloat(a.total));
} else if (triFourn === 'fournisseur') {
  facturesFournFiltrees = [...facturesFournFiltrees].sort((a, b) => a.fournisseur.localeCompare(b.fournisseur));
}
  function ajouterLigneFourn() {
    setLignesFourn([...lignesFourn, { id: Date.now(), produit: listeProduits[0]?.nom || '', quantite: 1, prix: 0 }]);
  }

  function supprimerLigneFourn(id) {
    setLignesFourn(lignesFourn.filter((l) => l.id !== id));
  }

  function modifierLigneFourn(id, champ, valeur) {
    setLignesFourn(lignesFourn.map((l) => (l.id === id ? { ...l, [champ]: valeur } : l)));
  }

  const totalFournFacture = lignesFourn.reduce((s, l) => s + l.quantite * l.prix, 0);

  async function enregistrerFactureFourn(e) {
    e.preventDefault();
    if (!fournisseur) {
      alert('Veuillez choisir un fournisseur');
      return;
    }
   await creerFactureFournisseur({
  fournisseur_nom: fournisseur,
  date_facture: dateFourn,
  lignes: lignesFourn
});
    setModalFournOuvert(false);
    setNumeroFourn('');
    setDateFourn('');
    setLignesFourn([{ id: 1, produit: listeProduits[0]?.nom || '', quantite: 1, prix: 0 }]);
    chargerFacturesFournisseurs();
  }

  function telechargerPdfFournisseur(facture) {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("L'Expert", 14, 20);
    doc.setFontSize(10);
    doc.text('Gestion informatique', 14, 27);
    doc.setFontSize(14);
    doc.text(`Facture fournisseur ${facture.numero}`, 14, 45);
    doc.setFontSize(11);
    doc.text(`Date : ${facture.date_facture}`, 14, 55);
    doc.text(`Fournisseur : ${facture.fournisseur}`, 14, 62);
    doc.setFontSize(13);
    doc.text(`Total : ${facture.total} DT`, 14, 78);
    doc.save(`${facture.numero}.pdf`);
  }

  return (
    <div className="factures">
      <div className="factures-entete">
        <p className="factures-titre">Factures</p>
        <p className="factures-sous-titre">Gérez vos factures clients et fournisseurs</p>
      </div>

      <div className="factures-onglets">
        <button className={`factures-onglet ${onglet === 'clients' ? 'factures-onglet-actif' : ''}`} onClick={() => setOnglet('clients')}>Factures clients</button>
        <button className={`factures-onglet ${onglet === 'fournisseurs' ? 'factures-onglet-actif' : ''}`} onClick={() => setOnglet('fournisseurs')}>Factures fournisseurs</button>
      </div>

      {onglet === 'clients' && (
        <>
          <div className="factures-actions">
            <button className="factures-bouton" onClick={() => setModalOuvert(true)}>
              <span className="factures-bouton-icone">+</span> Nouvelle facture
            </button>
            
          </div>

          <div className="factures-carte">
            <div className="factures-barre-outils">
              <input placeholder="Rechercher une facture..." className="factures-recherche" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
              <select className="factures-select" value={clientFiltre} onChange={(e) => setClientFiltre(e.target.value)}>
                <option>Tous</option>
                {listeClients.map((c) => <option key={c.id}>{c.nom}</option>)}
              </select>
              <select className="factures-select" value={statutFiltre} onChange={(e) => setStatutFiltre(e.target.value)}>
                <option>Tous</option>
                <option>Payée</option>
                <option>En attente</option>
              </select>
            </div>

            {chargementClients ? (
              <p className="factures-vide">Chargement...</p>
            ) : (
              <>
                <table className="factures-tableau">
                  <thead>
                    <tr>
                      <th>N°</th><th>Date</th><th>Client</th><th>Total</th><th>Statut</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {facturesFiltrees.map((f) => (
                      <tr key={f.id}>
                        <td className="factures-cellule-numero">{f.numero}</td>
                        <td>{new Date(f.date_facture).toLocaleDateString('fr-FR')}</td>
                        <td>{f.client}</td>
                        <td>{f.total} DT</td>
                        <td><span className={`factures-badge ${f.statut === 'Payée' ? 'factures-badge-verte' : 'factures-badge-orange'}`}>{f.statut}</span></td>
                        <td>
                          <div className="factures-actions-groupe">
                           {f.statut === 'En attente' && (
                           <button className="factures-bouton-payer" onClick={() => marquerPayee(f.id)}>Marquer payée</button>
                           )}
                           <button className="factures-bouton-telecharger" onClick={() => telechargerPdfFournisseur(f)}>Télécharger PDF</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {facturesFiltrees.length === 0 && <p className="factures-vide">Aucune facture trouvée.</p>}
              </>
            )}
          </div>
        </>
      )}

      {onglet === 'fournisseurs' && (
  <>
    <div className="factures-actions">
      <button className="factures-bouton" onClick={() => setModalFournOuvert(true)}>
        <span className="factures-bouton-icone">+</span> Nouvelle facture fournisseur
      </button>
    </div>

    <div className="factures-carte">
      {chargementFourn ? (
        <p className="factures-vide">Chargement...</p>
      ) : (
        <>
          <div className="factures-barre-outils">
            <input
              placeholder="Rechercher une facture..."
              className="factures-recherche"
              value={rechercheFourn}
              onChange={(e) => setRechercheFourn(e.target.value)}
            />
            <select className="factures-select" value={clientFiltre} onChange={(e) => setClientFiltre(e.target.value)}>
                <option>Tous</option>
                {listeClients.map((c) => <option key={c.id}>{c.nom}</option>)}
              </select>
            <select className="factures-select" value={triFourn} onChange={(e) => setTriFourn(e.target.value)}>
              <option value="recent">Plus récent</option>
              <option value="montant">Montant</option>
              <option value="fournisseur">Fournisseur (A-Z)</option>
            </select>
          </div>

          <table className="factures-tableau">
            <thead>
              <tr>
                <th>N°</th>
                <th>Date</th>
                <th>Fournisseur</th>
                <th>Total</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {facturesFournFiltrees.map((f) => (
                <tr key={f.id}>
                  <td className="factures-cellule-numero">{f.numero}</td>
                  <td>{new Date(f.date_facture).toLocaleDateString('fr-FR')}</td>
                  <td>{f.fournisseur}</td>
                  <td>{f.total} DT</td>
                  <td>
                    <span className={`factures-badge ${f.statut === 'Payée' ? 'factures-badge-verte' : 'factures-badge-orange'}`}>
                      {f.statut}
                    </span>
                  </td>
                  <td>
                    <div className="factures-actions-groupe">
                      {f.statut === 'En attente' && (
                        <button className="factures-bouton-payer" onClick={() => marquerPayeeFourn(f.id)}>
                          Marquer payée
                        </button>
                      )}
                      <button className="factures-bouton-telecharger" onClick={() => telechargerPdfFournisseur(f)}>
                        Télécharger PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {facturesFournFiltrees.length === 0 && (
            <p className="factures-vide">Aucune facture trouvée.</p>
          )}
        </>
      )}
    </div>
  </>
)}

      {modalOuvert && (
        <div className="factures-modal-fond" onClick={() => setModalOuvert(false)}>
          <div className="factures-modal" onClick={(e) => e.stopPropagation()}>
            <p className="factures-modal-titre">Nouvelle facture client</p>
            <form onSubmit={enregistrerFacture}>
              <div className="factures-modal-grille">
                
                <div>
                  <label className="factures-modal-label">Date</label>
                  <input type="date" className="factures-modal-input" value={date} onChange={(e) => setDate(e.target.value)} required />
                </div>
                <div>
                  <label className="factures-modal-label">Client</label>
                  <select className="factures-modal-input" value={client} onChange={(e) => setClient(e.target.value)}>
                    {listeClients.length === 0 && <option value="">Aucun client disponible</option>}
                    {listeClients.map((c) => <option key={c.id}>{c.nom}</option>)}
                  </select>
                </div>
              </div>

              <p className="factures-modal-section">Produits</p>
              <div className="factures-lignes">
                {lignes.map((ligne) => (
                  <div key={ligne.id} className="factures-ligne-produit">
                    <select className="factures-ligne-select" value={ligne.produit} onChange={(e) => modifierLigne(ligne.id, 'produit', e.target.value)}>
                      {listeProduits.length === 0 && <option value="">Aucun produit</option>}
                      {listeProduits.map((p) => <option key={p.id}>{p.nom}</option>)}
                    </select>
                    <input type="number" min="1" className="factures-ligne-input" value={ligne.quantite} onChange={(e) => modifierLigne(ligne.id, 'quantite', parseFloat(e.target.value) || 0)} />
                    <input type="number" min="0" placeholder="Prix" className="factures-ligne-input" value={ligne.prix} onChange={(e) => modifierLigne(ligne.id, 'prix', parseFloat(e.target.value) || 0)} />
                    <span className="factures-ligne-total">{(ligne.quantite * ligne.prix).toFixed(2)} DT</span>
                    <button type="button" className="factures-ligne-supprimer" onClick={() => supprimerLigne(ligne.id)}>✕</button>
                  </div>
                ))}
              </div>
              <button type="button" className="factures-ajouter-ligne" onClick={ajouterLigne}>+ Ajouter un produit</button>

              <div className="factures-totaux">
                <div className="factures-totaux-ligne"><span>Sous-total</span><span>{sousTotal.toFixed(2)} DT</span></div>
                <div className="factures-totaux-ligne"><span>TVA (%)</span><input type="number" className="factures-totaux-input" value={tva} onChange={(e) => setTva(parseFloat(e.target.value) || 0)} /></div>
                <div className="factures-totaux-ligne"><span>Remise (DT)</span><input type="number" className="factures-totaux-input" value={remise} onChange={(e) => setRemise(parseFloat(e.target.value) || 0)} /></div>
                <div className="factures-totaux-ligne factures-totaux-final"><span>Total TTC</span><span>{totalTtc.toFixed(2)} DT</span></div>
              </div>

              <div className="factures-modal-actions">
                <button type="button" className="factures-modal-bouton-secondaire" onClick={() => setModalOuvert(false)}>Annuler</button>
                <button type="submit" className="factures-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalFournOuvert && (
        <div className="factures-modal-fond" onClick={() => setModalFournOuvert(false)}>
          <div className="factures-modal" onClick={(e) => e.stopPropagation()}>
            <p className="factures-modal-titre">Nouvelle facture fournisseur</p>
            <form onSubmit={enregistrerFactureFourn}>
              <div className="factures-modal-grille">
                <div>
                  <label className="factures-modal-label">Fournisseur</label>
                  <select className="factures-modal-input" value={fournisseur} onChange={(e) => setFournisseur(e.target.value)}>
                    {listeFournisseurs.length === 0 && <option value="">Aucun fournisseur disponible</option>}
                    {listeFournisseurs.map((f) => <option key={f.id}>{f.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="factures-modal-label">Date</label>
                  <input type="date" className="factures-modal-input" value={dateFourn} onChange={(e) => setDateFourn(e.target.value)} required />
                </div>
                
              </div>

              <p className="factures-modal-section">Produits achetés</p>
              <div className="factures-lignes">
                {lignesFourn.map((ligne) => (
                  <div key={ligne.id} className="factures-ligne-produit">
                    <select className="factures-ligne-select" value={ligne.produit} onChange={(e) => modifierLigneFourn(ligne.id, 'produit', e.target.value)}>
                      {listeProduits.length === 0 && <option value="">Aucun produit</option>}
                      {listeProduits.map((p) => <option key={p.id}>{p.nom}</option>)}
                    </select>
                    <input type="number" min="1" className="factures-ligne-input" value={ligne.quantite} onChange={(e) => modifierLigneFourn(ligne.id, 'quantite', parseFloat(e.target.value) || 0)} />
                    <input type="number" min="0" placeholder="Prix d'achat" className="factures-ligne-input" value={ligne.prix} onChange={(e) => modifierLigneFourn(ligne.id, 'prix', parseFloat(e.target.value) || 0)} />
                    <span className="factures-ligne-total">{(ligne.quantite * ligne.prix).toFixed(2)} DT</span>
                    <button type="button" className="factures-ligne-supprimer" onClick={() => supprimerLigneFourn(ligne.id)}>✕</button>
                  </div>
                ))}
              </div>
              <button type="button" className="factures-ajouter-ligne" onClick={ajouterLigneFourn}>+ Ajouter un produit</button>

              <div className="factures-totaux">
                <div className="factures-totaux-ligne factures-totaux-final"><span>Total</span><span>{totalFournFacture.toFixed(2)} DT</span></div>
              </div>

              <div className="factures-modal-actions">
                <button type="button" className="factures-modal-bouton-secondaire" onClick={() => setModalFournOuvert(false)}>Annuler</button>
                <button type="submit" className="factures-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Factures;