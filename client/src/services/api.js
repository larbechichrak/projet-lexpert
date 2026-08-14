const API_URL = 'http://localhost:3000/api';

function enTetes() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
}

export async function login(email, motDePasse) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, motDePasse })
  });
  if (!res.ok) {
    const erreur = await res.json();
    throw new Error(erreur.message);
  }
  return res.json();
}

export async function getProduits() {
  const res = await fetch(`${API_URL}/produits`, { headers: enTetes() });
  return res.json();
}

export async function creerProduit(produit) {
  const res = await fetch(`${API_URL}/produits`, {
    method: 'POST',
    headers: enTetes(),
    body: JSON.stringify(produit)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function modifierProduit(id, produit) {
  const res = await fetch(`${API_URL}/produits/${id}`, {
    method: 'PUT',
    headers: enTetes(),
    body: JSON.stringify(produit)
  });
  return res.json();
}

export async function supprimerProduit(id) {
  const res = await fetch(`${API_URL}/produits/${id}`, {
    method: 'DELETE',
    headers: enTetes()
  });
  return res.json();
}

export async function getDashboardKpis() {
  const res = await fetch(`${API_URL}/dashboard/kpis`, { headers: enTetes() });
  return res.json();
}

export async function getProduitsRecents() {
  const res = await fetch(`${API_URL}/dashboard/produits-recents`, { headers: enTetes() });
  return res.json();
}

export async function getFournisseurs() {
  const res = await fetch(`${API_URL}/fournisseurs`, { headers: enTetes() });
  return res.json();
}

export async function creerFournisseur(fournisseur) {
  const res = await fetch(`${API_URL}/fournisseurs`, {
    method: 'POST',
    headers: enTetes(),
    body: JSON.stringify(fournisseur)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}


export async function getClients() {
  const res = await fetch(`${API_URL}/clients`, { headers: enTetes() });
  return res.json();
}

export async function creerClient(client) {
  const res = await fetch(`${API_URL}/clients`, {
    method: 'POST',
    headers: enTetes(),
    body: JSON.stringify(client)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function getOperationsCaisse() {
  const res = await fetch(`${API_URL}/caisse/operations`, { headers: enTetes() });
  return res.json();
}

export async function creerOperationCaisse(operation) {
  const res = await fetch(`${API_URL}/caisse/operations`, {
    method: 'POST',
    headers: enTetes(),
    body: JSON.stringify(operation)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function getResumeCaisse() {
  const res = await fetch(`${API_URL}/caisse/resume`, { headers: enTetes() });
  return res.json();
}

export async function getFacturesClients() {
  const res = await fetch(`${API_URL}/factures-clients`, { headers: enTetes() });
  return res.json();
}

export async function creerFactureClient(facture) {
  const res = await fetch(`${API_URL}/factures-clients`, {
    method: 'POST',
    headers: enTetes(),
    body: JSON.stringify(facture)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
export async function getFacturesFournisseurs() {
  const res = await fetch(`${API_URL}/factures-fournisseurs`, { headers: enTetes() });
  return res.json();
}

export async function creerFactureFournisseur(facture) {
  const res = await fetch(`${API_URL}/factures-fournisseurs`, {
    method: 'POST',
    headers: enTetes(),
    body: JSON.stringify(facture)
  });
  return res.json();
}
export async function modifierFournisseur(id, fournisseur) {
  const res = await fetch(`${API_URL}/fournisseurs/${id}`, {
    method: 'PUT',
    headers: enTetes(),
    body: JSON.stringify(fournisseur)
  });
  return res.json();
}

export async function supprimerFournisseur(id) {
  const res = await fetch(`${API_URL}/fournisseurs/${id}`, {
    method: 'DELETE',
    headers: enTetes()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function modifierClient(id, client) {
  const res = await fetch(`${API_URL}/clients/${id}`, {
    method: 'PUT',
    headers: enTetes(),
    body: JSON.stringify(client)
  });
  return res.json();
}

export async function supprimerClient(id) {
  const res = await fetch(`${API_URL}/clients/${id}`, {
    method: 'DELETE',
    headers: enTetes()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
export async function marquerFacturePayee(id) {
  const res = await fetch(`${API_URL}/factures-clients/${id}/statut`, {
    method: 'PUT',
    headers: enTetes(),
    body: JSON.stringify({ statut: 'Payée' })
  });
  return res.json();
}
export async function marquerFactureFournisseurPayee(id) {
  const res = await fetch(`${API_URL}/factures-fournisseurs/${id}/statut`, {
    method: 'PUT',
    headers: enTetes(),
    body: JSON.stringify({ statut: 'Payée' })
  });
  return res.json();
}
export async function getActiviteRecente() {
  const res = await fetch(`${API_URL}/dashboard/activite-recente`, { headers: enTetes() });
  return res.json();
}