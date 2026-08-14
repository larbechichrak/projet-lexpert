import { useState, useEffect } from 'react';
import { getClients, creerClient, modifierClient, supprimerClient } from '../../services/api';
import './Clients.css';

const initiales = (nom) => nom.split(' ').map((m) => m[0]).slice(0, 2).join('').toUpperCase();

function Clients() {
  const [clients, setClients] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [statutFiltre, setStatutFiltre] = useState('Tous');
  const [typeFiltre, setTypeFiltre] = useState('Tous');
  const [tri, setTri] = useState('recent');
  const [pageActuelle, setPageActuelle] = useState(1);
  const parPage = 5;

  const [modalOuvert, setModalOuvert] = useState(false);
  const [formClient, setFormClient] = useState({ nom: '', type: 'Particulier', telephone: '', email: '', adresse: '', ville: '' });

  const [clientModifier, setClientModifier] = useState(null);
  const [formModif, setFormModif] = useState({ nom: '', type: 'Particulier', telephone: '', email: '', adresse: '', ville: '' });

  useEffect(() => {
    chargerClients();
  }, []);

 async function chargerClients() {
  setChargement(true);
  const donnees = await getClients();
  setClients(donnees.map((c) => ({
    ...c,
    dernierAchat: c.dernierAchat ? new Date(c.dernierAchat).toLocaleDateString('fr-FR') : '—',
    totalAchats: parseFloat(c.totalAchats) || 0,
    nbAchats: c.nbAchats || 0
  })));
  setChargement(false);
}
  function ouvrirModal() {
    setFormClient({ nom: '', type: 'Particulier', telephone: '', email: '', adresse: '', ville: '' });
    setModalOuvert(true);
  }

  async function enregistrerClient(e) {
  e.preventDefault();
  try {
    await creerClient(formClient);
    setModalOuvert(false);
    chargerClients();
  } catch (erreur) {
    alert(erreur.message);
  }
}
  function ouvrirModifier(client) {
    setClientModifier(client);
    setFormModif({
      nom: client.nom,
      type: client.type,
      telephone: client.telephone,
      email: client.email || '',
      adresse: client.adresse || '',
      ville: client.ville || ''
    });
  }

  async function enregistrerModification(e) {
    e.preventDefault();
    await modifierClient(clientModifier.id, formModif);
    setClientModifier(null);
    chargerClients();
  }

  async function supprimerClientClick(client) {
  const confirme = window.confirm(`Supprimer "${client.nom}" ?`);
  if (confirme) {
    try {
      await supprimerClient(client.id);
      chargerClients();
    } catch (erreur) {
      alert(erreur.message);
    }
  }
}

  let clientsFiltres = clients.filter((c) => {
    const correspondRecherche = c.nom.toLowerCase().includes(recherche.toLowerCase()) || (c.telephone || '').includes(recherche);
    const correspondType = typeFiltre === 'Tous' || c.type === typeFiltre;
    return correspondRecherche && correspondType;
  });

  if (tri === 'recent') {
    clientsFiltres = [...clientsFiltres].sort((a, b) => b.id - a.id);
  } else if (tri === 'montant') {
    clientsFiltres = [...clientsFiltres].sort((a, b) => b.totalAchats - a.totalAchats);
  } else if (tri === 'nom') {
    clientsFiltres = [...clientsFiltres].sort((a, b) => a.nom.localeCompare(b.nom));
  }

  const totalPages = Math.ceil(clientsFiltres.length / parPage) || 1;
  const clientsPage = clientsFiltres.slice((pageActuelle - 1) * parPage, pageActuelle * parPage);

  return (
    <div className="clients-page">
      <div className="clients-entete">
        <div>
          <p className="clients-titre">Clients</p>
          <p className="clients-sous-titre">Gerez vos clients et leurs factures</p>
        </div>
        <button type="button" className="clients-bouton-ajout" onClick={ouvrirModal}>+ Nouveau client</button>
      </div>

      <div className="clients-filtres">
        <input
          placeholder="Rechercher un client..."
          className="clients-recherche"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <div className="clients-filtre-champ">
          <label>Statut</label>
          <select value={statutFiltre} onChange={(e) => setStatutFiltre(e.target.value)}>
            <option>Tous</option>
          </select>
        </div>
        <div className="clients-filtre-champ">
          <label>Type</label>
          <select value={typeFiltre} onChange={(e) => setTypeFiltre(e.target.value)}>
            <option>Tous</option>
            <option>Particulier</option>
            <option>Professionnel</option>
          </select>
        </div>
        <div className="clients-filtre-champ">
          <label>Trier par</label>
          <select value={tri} onChange={(e) => setTri(e.target.value)}>
            <option value="recent">Plus recent</option>
            <option value="montant">Montant total</option>
            <option value="nom">Nom (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="clients-carte">
        {chargement ? (
          <p className="clients-vide">Chargement...</p>
        ) : (
          <>
            <table className="clients-tableau">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Telephone</th>
                  <th>Type</th>
                  <th>Dernier achat</th>
                  <th>Total achats</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientsPage.map((client) => (
                  <tr key={client.id}>
                    <td>
                      <div className="clients-cellule-client">
                        <div className={`clients-avatar clients-avatar-${client.couleur}`}>{initiales(client.nom)}</div>
                        <div>
                          <p className="clients-nom-cellule">{client.nom}</p>
                          <p className="clients-type-cellule">{client.type}</p>
                        </div>
                      </div>
                    </td>
                    <td>{client.telephone}</td>
                    <td><span className="clients-badge-type">{client.type}</span></td>
                    <td>{client.dernierAchat}</td>
                    <td className="clients-montant">{client.totalAchats} DT</td>
                    <td>
                      <div className="clients-actions-cellule">
                       <button type="button" className="clients-bouton-action clients-bouton-modifier" onClick={() => ouvrirModifier(client)}>Modifier</button>
                        <button type="button" className="clients-bouton-action clients-bouton-supprimer" onClick={() => supprimerClientClick(client)}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {clientsPage.length === 0 && (
              <p className="clients-vide">Aucun client trouve.</p>
            )}

            <div className="clients-pied">
              <span>Affichage de {clientsFiltres.length === 0 ? 0 : (pageActuelle - 1) * parPage + 1} a {Math.min(pageActuelle * parPage, clientsFiltres.length)} sur {clientsFiltres.length} clients</span>
              <div className="clients-pagination">
                <button type="button" disabled={pageActuelle === 1} onClick={() => setPageActuelle(pageActuelle - 1)}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={pageActuelle === n ? 'clients-page-actif' : ''}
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
        <div className="clients-modal-fond" onClick={() => setModalOuvert(false)}>
          <div className="clients-modal" onClick={(e) => e.stopPropagation()}>
            <p className="clients-modal-titre">Nouveau client</p>
            <form onSubmit={enregistrerClient}>
              <label className="clients-modal-label">Nom complet</label>
              <input className="clients-modal-input" value={formClient.nom} onChange={(e) => setFormClient({ ...formClient, nom: e.target.value })} required />
              <label className="clients-modal-label">Type</label>
              <select className="clients-modal-input" value={formClient.type} onChange={(e) => setFormClient({ ...formClient, type: e.target.value })}>
                <option>Particulier</option>
                <option>Professionnel</option>
              </select>
              <label className="clients-modal-label">Telephone</label>
              <input className="clients-modal-input" value={formClient.telephone} onChange={(e) => setFormClient({ ...formClient, telephone: e.target.value })} required />
              <label className="clients-modal-label">Email</label>
              <input type="email" className="clients-modal-input" value={formClient.email} onChange={(e) => setFormClient({ ...formClient, email: e.target.value })} />
              <label className="clients-modal-label">Adresse</label>
              <input className="clients-modal-input" value={formClient.adresse} onChange={(e) => setFormClient({ ...formClient, adresse: e.target.value })} />
              <label className="clients-modal-label">Ville</label>
              <input className="clients-modal-input" value={formClient.ville} onChange={(e) => setFormClient({ ...formClient, ville: e.target.value })} />
              <div className="clients-modal-actions">
                <button type="button" className="clients-modal-bouton-secondaire" onClick={() => setModalOuvert(false)}>Annuler</button>
                <button type="submit" className="clients-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {clientModifier && (
        <div className="clients-modal-fond" onClick={() => setClientModifier(null)}>
          <div className="clients-modal" onClick={(e) => e.stopPropagation()}>
            <p className="clients-modal-titre">Modifier le client</p>
            <form onSubmit={enregistrerModification}>
              <label className="clients-modal-label">Nom complet</label>
              <input className="clients-modal-input" value={formModif.nom} onChange={(e) => setFormModif({ ...formModif, nom: e.target.value })} required />
              <label className="clients-modal-label">Type</label>
              <select className="clients-modal-input" value={formModif.type} onChange={(e) => setFormModif({ ...formModif, type: e.target.value })}>
                <option>Particulier</option>
                <option>Professionnel</option>
              </select>
              <label className="clients-modal-label">Telephone</label>
              <input className="clients-modal-input" value={formModif.telephone} onChange={(e) => setFormModif({ ...formModif, telephone: e.target.value })} required />
              <label className="clients-modal-label">Email</label>
              <input type="email" className="clients-modal-input" value={formModif.email} onChange={(e) => setFormModif({ ...formModif, email: e.target.value })} />
              <label className="clients-modal-label">Adresse</label>
              <input className="clients-modal-input" value={formModif.adresse} onChange={(e) => setFormModif({ ...formModif, adresse: e.target.value })} />
              <label className="clients-modal-label">Ville</label>
              <input className="clients-modal-input" value={formModif.ville} onChange={(e) => setFormModif({ ...formModif, ville: e.target.value })} />
              <div className="clients-modal-actions">
                <button type="button" className="clients-modal-bouton-secondaire" onClick={() => setClientModifier(null)}>Annuler</button>
                <button type="submit" className="clients-modal-bouton">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Clients;