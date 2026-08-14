const jwt = require('jsonwebtoken');

function verifierToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Non autorisé' });

  const token = authHeader.split(' ')[1];
  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.utilisateur = decode;
    next();
  } catch {
    res.status(401).json({ message: 'Token invalide' });
  }
}

module.exports = verifierToken;