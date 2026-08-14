function estEmailValide(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function champsManquants(objet, champsRequis) {
  return champsRequis.filter((champ) => {
    const valeur = objet[champ];
    return valeur === undefined || valeur === null || valeur === '';
  });
}

function estNombrePositif(valeur) {
  const n = parseFloat(valeur);
  return !isNaN(n) && n >= 0;
}

module.exports = { estEmailValide, champsManquants, estNombrePositif };