CREATE DATABASE IF NOT EXISTS lexpert;
USE lexpert;

-- Utilisateurs (pour le login)
CREATE TABLE utilisateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Produits
CREATE TABLE produits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(150) NOT NULL,
  categorie VARCHAR(100),
  prix DECIMAL(10,2) NOT NULL,
  quantite INT NOT NULL DEFAULT 0,
  seuil_alerte INT NOT NULL DEFAULT 10,
  icone VARCHAR(10) DEFAULT '📦',
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Fournisseurs
CREATE TABLE fournisseurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(150) NOT NULL,
  specialite VARCHAR(150),
  telephone VARCHAR(30),
  email VARCHAR(150),
  couleur VARCHAR(20) DEFAULT 'violet',
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Clients
CREATE TABLE clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) UNIQUE,
  nom VARCHAR(150) NOT NULL,
  type VARCHAR(50) DEFAULT 'Particulier',
  telephone VARCHAR(30),
  email VARCHAR(150),
  adresse VARCHAR(255),
  ville VARCHAR(100),
  couleur VARCHAR(20) DEFAULT 'violet',
  date_inscription DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Achats des clients (historique)
CREATE TABLE achats_clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  facture VARCHAR(30),
  montant DECIMAL(10,2) NOT NULL,
  statut VARCHAR(50) DEFAULT 'Payée',
  date_achat DATE NOT NULL,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
);

-- Réparations des clients
CREATE TABLE reparations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  appareil VARCHAR(150),
  panne VARCHAR(255),
  statut VARCHAR(50) DEFAULT 'En cours',
  date_reparation DATE NOT NULL,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
);

-- Factures clients
CREATE TABLE factures_clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(30) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  date_facture DATE NOT NULL,
  sous_total DECIMAL(10,2) NOT NULL DEFAULT 0,
  tva DECIMAL(5,2) NOT NULL DEFAULT 19,
  remise DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_ttc DECIMAL(10,2) NOT NULL DEFAULT 0,
  statut VARCHAR(50) DEFAULT 'En attente',
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id)
);

-- Lignes de facture client (détail des produits)
CREATE TABLE facture_client_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facture_id INT NOT NULL,
  produit_nom VARCHAR(150) NOT NULL,
  quantite INT NOT NULL,
  prix DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (facture_id) REFERENCES factures_clients(id) ON DELETE CASCADE
);

-- Factures fournisseurs
CREATE TABLE factures_fournisseurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(30) NOT NULL UNIQUE,
  fournisseur_id INT NOT NULL,
  date_facture DATE NOT NULL,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fournisseur_id) REFERENCES fournisseurs(id)
);

-- Lignes de facture fournisseur
CREATE TABLE facture_fournisseur_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facture_id INT NOT NULL,
  produit_nom VARCHAR(150) NOT NULL,
  quantite INT NOT NULL,
  prix DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (facture_id) REFERENCES factures_fournisseurs(id) ON DELETE CASCADE
);

-- Opérations de caisse (entrées/sorties)
CREATE TABLE operations_caisse (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(20) NOT NULL,
  description VARCHAR(255) NOT NULL,
  montant DECIMAL(10,2) NOT NULL,
  mode_paiement VARCHAR(50),
  categorie VARCHAR(100),
  utilisateur VARCHAR(100) DEFAULT 'Admin',
  date_operation DATE NOT NULL,
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
);