const bcrypt = require('bcryptjs');
const pool = require('./db');

async function creerAdmin() {
  const motDePasseHache = await bcrypt.hash('admin123', 10);
  await pool.query(
    'INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES (?, ?, ?, ?)',
    ['Admin', 'admin@lexpert.tn', motDePasseHache, 'admin']
  );
  console.log('Compte admin créé : admin@lexpert.tn / admin123');
  process.exit();
}

creerAdmin();