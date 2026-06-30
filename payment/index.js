// payment/index.js

// Configuration du service Payment
const express = require('express');
const app = express();
const PORT = 3003;

app.use(express.json());

// Endpoint de traitement du paiement
app.post('/payments', (req, res) => {
  const { amount, cardNumber } = req.body;

  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ status: 'refused', reason: 'Montant invalide' });
  }

  if (!cardNumber || typeof cardNumber !== 'string' || cardNumber.length !== 16) {
    return res.status(400).json({ status: 'refused', reason: 'Carte invalide' });
  }

  if (amount > 150) {
    return res.status(200).json({ status: 'refused', reason: 'Montant dépassant la limite autorisée' });
  }

  res.json({ status: 'accepted' });
});

// Démarrage du serveur Payment
app.listen(PORT, () => {
  console.log(`Payment Service démarré sur http://localhost:${PORT}`);
});
