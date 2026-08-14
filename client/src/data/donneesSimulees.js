export const kpis = [
  { titre: 'Produits en stock', valeur: 248, icone: '📦', couleur: 'violet' },
  { titre: 'Clients actifs', valeur: 84, icone: '👥', couleur: 'vert' },
  { titre: 'Caisse du mois', valeur: '14 800 DT', icone: '💰', couleur: 'orange' },
  { titre: 'Stocks critiques', valeur: 6, icone: '⚠', couleur: 'bleu' }
];

export const produitsRecents = [
  { id: 1, nom: 'RAM DDR5 16Go', prix: '85 DT', quantite: 42, statutTexte: 'En stock', statutType: 'succes', icone: '🧩' },
  { id: 2, nom: 'SSD 1To NVMe', prix: '120 DT', quantite: 8, statutTexte: 'Stock faible', statutType: 'warning', icone: '💾' },
  { id: 3, nom: 'Switch 24 ports', prix: '290 DT', quantite: 0, statutTexte: 'Rupture', statutType: 'danger', icone: '🔀' },
  { id: 4, nom: 'Câble HDMI 2.1', prix: '18 DT', quantite: 75, statutTexte: 'En stock', statutType: 'succes', icone: '🔌' }
];

export const activiteRecente = [
  { id: 1, texte: "Facture #F-2024 émise pour client Karim B.", temps: 'il y a 20 min', couleur: 'succes' },
  { id: 2, texte: 'Livraison reçue — Fournisseur TechDist', temps: 'il y a 1h', couleur: 'bleu' },
  { id: 3, texte: 'Stock faible : SSD 1To (8 unités)', temps: 'il y a 2h', couleur: 'ambre' },
  { id: 4, texte: 'Paiement reçu — 450 DT — client Sonia M.', temps: 'ce matin', couleur: 'succes' },
  { id: 5, texte: 'Nouveau client ajouté : Entreprise Alpha', temps: 'hier', couleur: 'bleu' }
];

export const produits = [
  { id: 1, nom: 'RAM DDR5 16Go', categorie: 'Composants', prix: '85 DT', quantite: 42, statutTexte: 'En stock', statutType: 'succes', icone: '🧩' },
  { id: 2, nom: 'SSD 1To NVMe', categorie: 'Stockage', prix: '120 DT', quantite: 8, statutTexte: 'Stock faible', statutType: 'warning', icone: '💾' },
  { id: 3, nom: 'Switch 24 ports', categorie: 'Réseau', prix: '290 DT', quantite: 0, statutTexte: 'Rupture', statutType: 'danger', icone: '🔀' },
  { id: 4, nom: 'Câble HDMI 2.1', categorie: 'Accessoires', prix: '18 DT', quantite: 75, statutTexte: 'En stock', statutType: 'succes', icone: '🔌' },
  { id: 5, nom: 'Écran 24"', categorie: 'Périphériques', prix: '650 DT', quantite: 14, statutTexte: 'En stock', statutType: 'succes', icone: '🖥️' },
  { id: 6, nom: 'Clavier mécanique', categorie: 'Périphériques', prix: '180 DT', quantite: 6, statutTexte: 'Stock faible', statutType: 'warning', icone: '⌨️' },
  { id: 7, nom: 'Souris sans fil', categorie: 'Périphériques', prix: '65 DT', quantite: 30, statutTexte: 'En stock', statutType: 'succes', icone: '🖱️' },
  { id: 8, nom: 'Routeur Wi-Fi 6', categorie: 'Réseau', prix: '210 DT', quantite: 0, statutTexte: 'Rupture', statutType: 'danger', icone: '📡' }
];

export const produitsCaisse = [
  { id: 1, nom: 'RAM DDR5 16Go', prix: 85, icone: '🧩' },
  { id: 2, nom: 'SSD 1To NVMe', prix: 120, icone: '💾' },
  { id: 3, nom: 'Écran 24"', prix: 650, icone: '🖥️' },
  { id: 4, nom: 'Clavier mécanique', prix: 180, icone: '⌨️' },
  { id: 5, nom: 'Souris sans fil', prix: 65, icone: '🖱️' },
  { id: 6, nom: 'Câble HDMI 2.1', prix: 18, icone: '🔌' },
  { id: 7, nom: 'Switch 24 ports', prix: 290, icone: '🔀' },
  { id: 8, nom: 'Routeur Wi-Fi 6', prix: 210, icone: '📡' }
];

export const fournisseurs = [
  { id: 1, nom: 'TechDist', specialite: 'Composants et périphériques', telephone: '+216 71 000 111', facturesEnCours: 3, couleur: 'violet' },
  { id: 2, nom: 'NetMax', specialite: 'Matériel réseau', telephone: '+216 71 222 333', facturesEnCours: 1, couleur: 'bleu' },
  { id: 3, nom: 'ScreenPro', specialite: 'Écrans et affichage', telephone: '+216 71 444 555', facturesEnCours: 0, couleur: 'teal' },
  { id: 4, nom: 'CableWorld', specialite: 'Câbles et accessoires', telephone: '+216 71 666 777', facturesEnCours: 2, couleur: 'orange' }
];

export const clients = [
  {
    id: 1, code: 'CL001', nom: 'Karim B.', type: 'Particulier', telephone: '+216 22 111 222',
    email: 'karim.b@email.com', adresse: 'Ariana, Tunis', ville: 'Tunis',
    dateInscription: '10/05/2024', dernierAchat: '20/07/2024', totalAchats: 850, nbAchats: 5, couleur: 'violet',
    achats: [
      { id: 1, date: '10/07/2026', facture: 'FC-0012', montant: '850 DT', statut: 'Payée' },
      { id: 2, date: '15/07/2026', facture: 'FC-0019', montant: '120 DT', statut: 'Payée' }
    ],
    reparations: [
      { id: 1, date: '12/07/2026', appareil: 'PC HP', panne: 'Ne démarre pas', statut: 'En cours' }
    ]
  },
  {
    id: 2, code: 'CL002', nom: 'Sonia M.', type: 'Particulier', telephone: '+216 24 333 444',
    email: 'sonia.m@email.com', adresse: 'Sousse', ville: 'Sousse',
    dateInscription: '02/03/2024', dernierAchat: '18/07/2024', totalAchats: 450, nbAchats: 2, couleur: 'rose',
    achats: [
      { id: 3, date: '05/06/2026', facture: 'FC-0008', montant: '450 DT', statut: 'Payée' }
    ],
    reparations: []
  },
  {
    id: 3, code: 'CL003', nom: 'Entreprise Alpha', type: 'Professionnel', telephone: '+216 71 555 888',
    email: 'contact@alpha.tn', adresse: 'Sfax', ville: 'Sfax',
    dateInscription: '14/01/2024', dernierAchat: '15/07/2024', totalAchats: 3200, nbAchats: 6, couleur: 'bleu',
    achats: [
      { id: 4, date: '02/07/2026', facture: 'FC-0021', montant: '1940 DT', statut: 'En attente' }
    ],
    reparations: [
      { id: 3, date: '20/07/2026', appareil: 'Laptop Dell', panne: 'Écran cassé', statut: 'En cours' }
    ]
  },
  {
    id: 4, code: 'CL004', nom: 'Nour A.', type: 'Particulier', telephone: '+216 26 222 333',
    email: 'nour.a@email.com', adresse: 'Tunis', ville: 'Tunis',
    dateInscription: '20/02/2024', dernierAchat: '12/07/2024', totalAchats: 980, nbAchats: 4, couleur: 'teal',
    achats: [
      { id: 5, date: '18/07/2026', facture: 'FC-0025', montant: '65 DT', statut: 'Payée' }
    ],
    reparations: []
  },
  {
    id: 5, code: 'CL005', nom: 'PC House', type: 'Professionnel', telephone: '+216 72 444 666',
    email: 'contact@pchouse.tn', adresse: 'Sousse', ville: 'Sousse',
    dateInscription: '08/11/2023', dernierAchat: '10/07/2024', totalAchats: 5650, nbAchats: 12, couleur: 'orange',
    achats: [],
    reparations: []
  }
];
export const ventesRecentes = [
  { id: 1, client: 'Karim B.', produits: 'Clavier mécanique', montant: 180, heure: '14:20' },
  { id: 2, client: 'Sonia M.', produits: 'Souris sans fil x2', montant: 130, heure: '13:05' },
  { id: 3, client: 'Client comptoir', produits: 'Câble HDMI 2.1', montant: 18, heure: '11:40' }
];

export const facturesClients = [
  { id: 1, numero: 'FC0001', date: '22/07/2026', client: 'Ahmed Ali', total: 850, statut: 'Payée' },
  { id: 2, numero: 'FC0002', date: '23/07/2026', client: 'Mohamed Salah', total: 120, statut: 'En attente' },
  { id: 3, numero: 'FC0003', date: '20/07/2026', client: 'Sonia Trabelsi', total: 1940, statut: 'En attente' },
  { id: 4, numero: 'FC0004', date: '18/07/2026', client: 'Nour Amri', total: 65, statut: 'Payée' },
  { id: 5, numero: 'FC0005', date: '15/07/2026', client: 'Ahmed Ali', total: 120, statut: 'Payée' }
];

export const nomsClients = ['Ahmed Ali', 'Mohamed Salah', 'Sonia Trabelsi', 'Nour Amri'];

export const nomsProduitsFacture = ['PC HP', 'Souris', 'Clavier mécanique', 'Écran 24"', 'SSD 1To NVMe', 'RAM DDR5 16Go'];

export const operationsCaisse = [
  { id: 1, date: '22/07/2026', type: 'Entrée', description: 'Vente PC', montant: 850, utilisateur: 'Admin' },
  { id: 2, date: '22/07/2026', type: 'Sortie', description: 'Achat souris', montant: -50, utilisateur: 'Admin' },
  { id: 3, date: '22/07/2026', type: 'Entrée', description: 'Réparation', montant: 120, utilisateur: 'Admin' },
  { id: 4, date: '21/07/2026', type: 'Sortie', description: 'Facture Internet', montant: -85, utilisateur: 'Admin' },
  { id: 5, date: '21/07/2026', type: 'Entrée', description: 'Vente écran', montant: 650, utilisateur: 'Admin' }
];

export const resumeMensuel = {
  entrees: 35000,
  sorties: 18000
};
export const facturesFournisseurs = [
  { id: 1, numero: 'FF001', date: '20/07/2026', fournisseur: 'TechDist', total: 3500 },
  { id: 2, numero: 'FF002', date: '18/07/2026', fournisseur: 'NetMax', total: 1200 },
  { id: 3, numero: 'FF003', date: '15/07/2026', fournisseur: 'ScreenPro', total: 5400 }
];

export const nomsFournisseurs = ['TechDist', 'NetMax', 'ScreenPro', 'CableWorld'];