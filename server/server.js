const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const pool = require('./db');
const verifierToken = require('./middleware/authMiddleware');
const { estEmailValide, champsManquants, estNombrePositif } = require('./utils/validation');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send("API L'Expert en ligne");
});

// --- Authentification ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    const [utilisateurs] = await pool.query('SELECT * FROM utilisateurs WHERE email = ?', [email]);

    // 1. Vérification de l'email
    if (utilisateurs.length === 0) {
      return res.status(401).json({ message: 'Adresse email incorrecte' });
    }

    const utilisateur = utilisateurs[0];
    const motDePasseValide = await bcrypt.compare(motDePasse, utilisateur.mot_de_passe);

    // 2. Vérification du mot de passe
    if (!motDePasseValide) {
      return res.status(401).json({ message: 'Mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email, nom: utilisateur.nom },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ token, utilisateur: { nom: utilisateur.nom, email: utilisateur.email } });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// --- Produits ---
app.get('/api/produits', verifierToken, async (req, res) => {
  try {
    const [produits] = await pool.query('SELECT * FROM produits ORDER BY id DESC');
    res.json(produits);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/produits', verifierToken, async (req, res) => {
  try {
    const { nom, categorie, prix, quantite, icone } = req.body;

    const manquants = champsManquants(req.body, ['nom', 'categorie', 'prix', 'quantite']);
    if (manquants.length > 0) {
      return res.status(400).json({ message: `Champs obligatoires manquants : ${manquants.join(', ')}` });
    }
    if (!estNombrePositif(prix)) {
      return res.status(400).json({ message: 'Le prix doit être un nombre positif' });
    }
    if (!estNombrePositif(quantite)) {
      return res.status(400).json({ message: 'La quantité doit être un nombre positif' });
    }

    const [resultat] = await pool.query(
      'INSERT INTO produits (nom, categorie, prix, quantite, icone) VALUES (?, ?, ?, ?, ?)',
      [nom, categorie, prix, quantite, icone || '📦']
    );
    res.status(201).json({ id: resultat.insertId, nom, categorie, prix, quantite, icone });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});
app.put('/api/produits/:id', verifierToken, async (req, res) => {
  try {
    const { nom, categorie, prix, quantite } = req.body;
    await pool.query(
      'UPDATE produits SET nom = ?, categorie = ?, prix = ?, quantite = ? WHERE id = ?',
      [nom, categorie, prix, quantite, req.params.id]
    );
    res.json({ message: 'Produit modifié' });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.delete('/api/produits/:id', verifierToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM produits WHERE id = ?', [req.params.id]);
    res.json({ message: 'Produit supprimé' });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// --- Dashboard ---
app.get('/api/dashboard/kpis', verifierToken, async (req, res) => {
  try {
    const [[{ total: nbProduits }]] = await pool.query('SELECT COUNT(*) AS total FROM produits');
    const [[{ total: nbClients }]] = await pool.query('SELECT COUNT(*) AS total FROM clients');
    const [[{ total: stocksCritiques }]] = await pool.query(
      'SELECT COUNT(*) AS total FROM produits WHERE quantite <= seuil_alerte'
    );
    const [[{ total: caisseMois }]] = await pool.query(`
      SELECT COALESCE(SUM(CASE WHEN type = 'Entrée' THEN montant ELSE -montant END), 0) AS total
      FROM operations_caisse
      WHERE MONTH(date_operation) = MONTH(CURDATE()) AND YEAR(date_operation) = YEAR(CURDATE())
    `);

    res.json({
      produits: nbProduits,
      clients: nbClients,
      stocksCritiques,
      caisseMois: caisseMois || 0
    });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.get('/api/dashboard/produits-recents', verifierToken, async (req, res) => {
  try {
    const [produits] = await pool.query('SELECT * FROM produits ORDER BY id DESC LIMIT 4');
    res.json(produits);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// --- Fournisseurs ---
app.get('/api/fournisseurs', verifierToken, async (req, res) => {
  try {
    const [fournisseurs] = await pool.query(`
      SELECT
        f.*,
        COALESCE(SUM(CASE WHEN ff.statut = 'En attente' THEN 1 ELSE 0 END), 0) AS facturesEnCours
      FROM fournisseurs f
      LEFT JOIN factures_fournisseurs ff ON ff.fournisseur_id = f.id
      GROUP BY f.id
      ORDER BY f.id DESC
    `);
    res.json(fournisseurs);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/fournisseurs', verifierToken, async (req, res) => {
  try {
    const { nom, specialite, telephone, email, couleur } = req.body;

    const manquants = champsManquants(req.body, ['nom', 'specialite', 'telephone']);
    if (manquants.length > 0) {
      return res.status(400).json({ message: `Champs obligatoires manquants : ${manquants.join(', ')}` });
    }
    if (email && !estEmailValide(email)) {
      return res.status(400).json({ message: 'Email invalide' });
    }

    const couleursDispo = ['violet', 'rose', 'bleu', 'teal', 'orange'];
    const couleurFinale = couleur || couleursDispo[Math.floor(Math.random() * couleursDispo.length)];

    const [resultat] = await pool.query(
      'INSERT INTO fournisseurs (nom, specialite, telephone, email, couleur) VALUES (?, ?, ?, ?, ?)',
      [nom, specialite, telephone, email || null, couleurFinale]
    );
    res.status(201).json({ id: resultat.insertId, nom, specialite, telephone, email, couleur: couleurFinale });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.put('/api/fournisseurs/:id', verifierToken, async (req, res) => {
  try {
    const { nom, specialite, telephone, email } = req.body;
    await pool.query(
      'UPDATE fournisseurs SET nom = ?, specialite = ?, telephone = ?, email = ? WHERE id = ?',
      [nom, specialite, telephone, email, req.params.id]
    );
    res.json({ message: 'Fournisseur modifié' });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.delete('/api/fournisseurs/:id', verifierToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM fournisseurs WHERE id = ?', [req.params.id]);
    res.json({ message: 'Fournisseur supprimé' });
  } catch (erreur) {
    if (erreur.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Impossible de supprimer : des factures sont liées à ce fournisseur' });
    }
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// --- Clients ---
app.get('/api/clients', verifierToken, async (req, res) => {
  try {
    const [clients] = await pool.query(`
      SELECT
        c.*,
        COALESCE(COUNT(a.id), 0) AS nbAchats,
        COALESCE(SUM(a.montant), 0) AS totalAchats,
        MAX(a.date_achat) AS dernierAchat
      FROM clients c
      LEFT JOIN achats_clients a ON a.client_id = c.id
      GROUP BY c.id
      ORDER BY c.id DESC
    `);
    res.json(clients);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.get('/api/clients/:id', verifierToken, async (req, res) => {
  try {
    const [clients] = await pool.query('SELECT * FROM clients WHERE id = ?', [req.params.id]);
    if (clients.length === 0) return res.status(404).json({ message: 'Client introuvable' });

    const [achats] = await pool.query('SELECT * FROM achats_clients WHERE client_id = ? ORDER BY date_achat DESC', [req.params.id]);
    const [reparations] = await pool.query('SELECT * FROM reparations WHERE client_id = ? ORDER BY date_reparation DESC', [req.params.id]);

    res.json({ ...clients[0], achats, reparations });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/clients', verifierToken, async (req, res) => {
  try {
    const { nom, type, telephone, email, adresse, ville } = req.body;

    const manquants = champsManquants(req.body, ['nom', 'telephone']);
    if (manquants.length > 0) {
      return res.status(400).json({ message: `Champs obligatoires manquants : ${manquants.join(', ')}` });
    }
    if (email && !estEmailValide(email)) {
      return res.status(400).json({ message: 'Email invalide' });
    }

    const couleursDispo = ['violet', 'rose', 'bleu', 'teal', 'orange'];
    const couleur = couleursDispo[Math.floor(Math.random() * couleursDispo.length)];

    const [dernier] = await pool.query('SELECT COUNT(*) AS total FROM clients');
    const code = `CL${String(dernier[0].total + 1).padStart(3, '0')}`;

    const [resultat] = await pool.query(
      'INSERT INTO clients (code, nom, type, telephone, email, adresse, ville, couleur) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [code, nom, type || 'Particulier', telephone, email || null, adresse || null, ville || null, couleur]
    );
    res.status(201).json({ id: resultat.insertId, code, nom, type, telephone, email, adresse, ville, couleur });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.put('/api/clients/:id', verifierToken, async (req, res) => {
  try {
    const { nom, type, telephone, email, adresse, ville } = req.body;
    await pool.query(
      'UPDATE clients SET nom = ?, type = ?, telephone = ?, email = ?, adresse = ?, ville = ? WHERE id = ?',
      [nom, type, telephone, email, adresse, ville, req.params.id]
    );
    res.json({ message: 'Client modifié' });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.delete('/api/clients/:id', verifierToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM clients WHERE id = ?', [req.params.id]);
    res.json({ message: 'Client supprimé' });
  } catch (erreur) {
    if (erreur.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Impossible de supprimer : des factures ou achats sont liés à ce client' });
    }
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// --- Caisse ---
app.get('/api/caisse/operations', verifierToken, async (req, res) => {
  try {
    const [operations] = await pool.query('SELECT * FROM operations_caisse ORDER BY date_operation DESC, id DESC');
    res.json(operations);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/caisse/operations', verifierToken, async (req, res) => {
  try {
    const { type, description, montant, mode_paiement, categorie, date_operation } = req.body;

    const manquants = champsManquants(req.body, ['type', 'description', 'montant', 'date_operation']);
    if (manquants.length > 0) {
      return res.status(400).json({ message: `Champs obligatoires manquants : ${manquants.join(', ')}` });
    }
    if (!estNombrePositif(montant)) {
      return res.status(400).json({ message: 'Le montant doit être un nombre positif' });
    }

    const [resultat] = await pool.query(
      'INSERT INTO operations_caisse (type, description, montant, mode_paiement, categorie, utilisateur, date_operation) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [type, description, montant, mode_paiement || null, categorie || null, 'Admin', date_operation]
    );
    res.status(201).json({ id: resultat.insertId, type, description, montant, date_operation });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.get('/api/caisse/resume', verifierToken, async (req, res) => {
  try {
    const [[{ solde }]] = await pool.query(`
      SELECT COALESCE(SUM(CASE WHEN type = 'Entrée' THEN montant ELSE -montant END), 0) AS solde
      FROM operations_caisse
    `);
    const [[{ entrees }]] = await pool.query(`
      SELECT COALESCE(SUM(montant), 0) AS entrees FROM operations_caisse
      WHERE type = 'Entrée' AND date_operation = CURDATE()
    `);
    const [[{ sorties }]] = await pool.query(`
      SELECT COALESCE(SUM(montant), 0) AS sorties FROM operations_caisse
      WHERE type = 'Sortie' AND date_operation = CURDATE()
    `);
    const [[{ entreesMois }]] = await pool.query(`
      SELECT COALESCE(SUM(montant), 0) AS entreesMois FROM operations_caisse
      WHERE type = 'Entrée' AND MONTH(date_operation) = MONTH(CURDATE()) AND YEAR(date_operation) = YEAR(CURDATE())
    `);
    const [[{ sortiesMois }]] = await pool.query(`
      SELECT COALESCE(SUM(montant), 0) AS sortiesMois FROM operations_caisse
      WHERE type = 'Sortie' AND MONTH(date_operation) = MONTH(CURDATE()) AND YEAR(date_operation) = YEAR(CURDATE())
    `);

    res.json({ solde, entrees, sorties, entreesMois, sortiesMois });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// --- Factures clients ---
app.get('/api/factures-clients', verifierToken, async (req, res) => {
  try {
    const [factures] = await pool.query(`
      SELECT fc.id, fc.numero, fc.date_facture, fc.total_ttc, fc.statut, c.nom AS client
      FROM factures_clients fc
      JOIN clients c ON c.id = fc.client_id
      ORDER BY fc.id DESC
    `);
    res.json(factures);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});
app.put('/api/factures-clients/:id/statut', verifierToken, async (req, res) => {
  try {
    const { statut } = req.body;
    await pool.query('UPDATE factures_clients SET statut = ? WHERE id = ?', [statut, req.params.id]);
    res.json({ message: 'Statut mis à jour' });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/factures-clients', verifierToken, async (req, res) => {
  const connexion = await pool.getConnection();
  try {
   const { client_nom, date_facture, tva, remise, lignes } = req.body;

  const [[{ total: totalFactures }]] = await connexion.query('SELECT COUNT(*) AS total FROM factures_clients');
   const numero = `FC${String(totalFactures + 1).padStart(4, '0')}`;
    const [clients] = await connexion.query('SELECT id FROM clients WHERE nom = ?', [client_nom]);
    if (clients.length === 0) throw new Error('Client introuvable');
    const client_id = clients[0].id;

    const sousTotal = lignes.reduce((s, l) => s + l.quantite * l.prix, 0);
    const montantTva = (sousTotal * tva) / 100;
    const totalTtc = sousTotal + montantTva - (remise || 0);

    await connexion.beginTransaction();

    for (const ligne of lignes) {
      const [produits] = await connexion.query('SELECT id, quantite FROM produits WHERE nom = ?', [ligne.produit]);
      if (produits.length === 0) {
        throw new Error(`Produit introuvable : ${ligne.produit}`);
      }
      if (produits[0].quantite < ligne.quantite) {
        throw new Error(`Stock insuffisant pour "${ligne.produit}" (disponible : ${produits[0].quantite})`);
      }
    }

    const [resultat] = await connexion.query(
      'INSERT INTO factures_clients (numero, client_id, date_facture, sous_total, tva, remise, total_ttc, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [numero, client_id, date_facture, sousTotal, tva, remise || 0, totalTtc, 'En attente']
    );
    const facture_id = resultat.insertId;

    for (const ligne of lignes) {
      await connexion.query(
        'INSERT INTO facture_client_details (facture_id, produit_nom, quantite, prix, total) VALUES (?, ?, ?, ?, ?)',
        [facture_id, ligne.produit, ligne.quantite, ligne.prix, ligne.quantite * ligne.prix]
      );

      await connexion.query(
        'UPDATE produits SET quantite = quantite - ? WHERE nom = ?',
        [ligne.quantite, ligne.produit]
      );
    }

    // Enregistre cet achat dans l'historique du client
    await connexion.query(
      'INSERT INTO achats_clients (client_id, facture, montant, statut, date_achat) VALUES (?, ?, ?, ?, ?)',
      [client_id, numero, totalTtc, 'En attente', date_facture]
    );

    await connexion.commit();
    res.status(201).json({ id: facture_id, numero, client: client_nom, total_ttc: totalTtc, statut: 'En attente' });
  } catch (erreur) {
    await connexion.rollback();
    console.error(erreur);
    res.status(400).json({ message: erreur.message || 'Erreur serveur' });
  } finally {
    connexion.release();
  }
});
app.get('/api/factures-fournisseurs', verifierToken, async (req, res) => {
  try {
    const [factures] = await pool.query(`
      SELECT ff.id, ff.numero, ff.date_facture, ff.total, ff.statut, f.nom AS fournisseur
      FROM factures_fournisseurs ff
      JOIN fournisseurs f ON f.id = ff.fournisseur_id
      ORDER BY ff.id DESC
    `);
    res.json(factures);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/factures-fournisseurs', verifierToken, async (req, res) => {
  const connexion = await pool.getConnection();
  try {
    const { fournisseur_nom, date_facture, lignes } = req.body;

     const [[{ total: totalFacturesFourn }]] = await connexion.query('SELECT COUNT(*) AS total FROM factures_fournisseurs');
    const numero = `FF${String(totalFacturesFourn + 1).padStart(3, '0')}`;
    const [fournisseurs] = await connexion.query('SELECT id FROM fournisseurs WHERE nom = ?', [fournisseur_nom]);
    if (fournisseurs.length === 0) throw new Error('Fournisseur introuvable');
    const fournisseur_id = fournisseurs[0].id;

    const total = lignes.reduce((s, l) => s + l.quantite * l.prix, 0);

    await connexion.beginTransaction();

    const [resultat] = await connexion.query(
      'INSERT INTO factures_fournisseurs (numero, fournisseur_id, date_facture, total, statut) VALUES (?, ?, ?, ?, ?)',
      [numero, fournisseur_id, date_facture, total, 'En attente']
    );
    const facture_id = resultat.insertId;

    for (const ligne of lignes) {
      await connexion.query(
        'INSERT INTO facture_fournisseur_details (facture_id, produit_nom, quantite, prix, total) VALUES (?, ?, ?, ?, ?)',
        [facture_id, ligne.produit, ligne.quantite, ligne.prix, ligne.quantite * ligne.prix]
      );
    }

    await connexion.commit();
    res.status(201).json({ id: facture_id, numero, fournisseur: fournisseur_nom, total, statut: 'En attente' });
  } catch (erreur) {
    await connexion.rollback();
    console.error(erreur);
    res.status(400).json({ message: erreur.message || 'Erreur serveur' });
  } finally {
    connexion.release();
  }
});
app.put('/api/factures-fournisseurs/:id/statut', verifierToken, async (req, res) => {
  try {
    const { statut } = req.body;
    await pool.query('UPDATE factures_fournisseurs SET statut = ? WHERE id = ?', [statut, req.params.id]);
    res.json({ message: 'Statut mis à jour' });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
app.get('/api/dashboard/activite-recente', verifierToken, async (req, res) => {
  try {
    const [factures] = await pool.query(`
      SELECT fc.date_creation AS date, CONCAT('Facture ', fc.numero, ' émise pour client ', c.nom) AS texte, 'succes' AS couleur
      FROM factures_clients fc
      JOIN clients c ON c.id = fc.client_id
      ORDER BY fc.date_creation DESC LIMIT 5
    `);

    const [clients] = await pool.query(`
      SELECT date_inscription AS date, CONCAT('Nouveau client ajouté : ', nom) AS texte, 'bleu' AS couleur
      FROM clients
      ORDER BY date_inscription DESC LIMIT 5
    `);

    const [produits] = await pool.query(`
      SELECT date_creation AS date, CONCAT('Nouveau produit ajouté : ', nom) AS texte, 'ambre' AS couleur
      FROM produits
      ORDER BY date_creation DESC LIMIT 5
    `);

    const [caisse] = await pool.query(`
      SELECT date_creation AS date,
        CONCAT(CASE WHEN type = 'Entrée' THEN 'Entrée' ELSE 'Sortie' END, ' — ', montant, ' DT — ', description) AS texte,
        CASE WHEN type = 'Entrée' THEN 'succes' ELSE 'ambre' END AS couleur
      FROM operations_caisse
      ORDER BY date_creation DESC LIMIT 5
    `);

    const tout = [...factures, ...clients, ...produits, ...caisse]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
      .map((item, index) => ({ id: index, texte: item.texte, temps: item.date, couleur: item.couleur }));

    res.json(tout);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});