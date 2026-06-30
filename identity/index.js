// identity/index.js

// Configuration du service et port
const express = require('express');
const app = express();
const PORT = 3001;

// Données utilisateurs en mémoire
const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Chloé' }
];

// Retourne la liste des utilisateurs
app.get('/users', (req, res) => {
  res.json(users);
});

// Récupère un utilisateur par identifiant
app.get('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = users.find((item) => item.id === id);

  if (!user) {
    return res.status(404).json({ error: 'Utilisateur introuvable' });
  }

  res.json(user);
});

// Démarrage du serveur Identity
app.listen(PORT, () => {
  console.log(`Identity Service démarré sur http://localhost:${PORT}`);
});
