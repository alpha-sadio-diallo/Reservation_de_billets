// inventory/index.js

// Configuration du service Inventory
const express = require('express');
const app = express();
const PORT = 3002;

app.use(express.json());

// Événements disponibles en mémoire
const events = [
  { id: 1, name: 'Concert Rock', availableSeats: 5 },
  { id: 2, name: 'Conférence Tech', availableSeats: 3 },
  { id: 3, name: 'Spectacle de danse', availableSeats: 4 }
];

// État des réservations temporaires
const reservations = new Map();

// Liste des événements et disponibilités
app.get('/events', (req, res) => {
  res.json(events);
});

// Réservation temporaire d'une place
app.post('/events/:eventId/reserve-temp', (req, res) => {
  const eventId = Number(req.params.eventId);
  const { reservationId } = req.body;

  if (!reservationId) {
    return res.status(400).json({ error: 'reservationId requis' });
  }

  const event = events.find((item) => item.id === eventId);
  if (!event) {
    return res.status(404).json({ error: 'Événement introuvable' });
  }

  if (event.availableSeats <= 0) {
    return res.status(409).json({ error: 'Aucune place disponible' });
  }

  if (reservations.has(reservationId)) {
    return res.status(409).json({ error: 'Réservation temporaire déjà existante' });
  }

  event.availableSeats -= 1;
  reservations.set(reservationId, {
    reservationId,
    eventId,
    status: 'pending',
    createdAt: new Date().toISOString()
  });

  res.status(201).json({ reservationId, status: 'pending' });
});

// Confirmation définitive d'une réservation temporaire
app.post('/events/:eventId/confirm', (req, res) => {
  const eventId = Number(req.params.eventId);
  const { reservationId } = req.body;

  if (!reservationId) {
    return res.status(400).json({ error: 'reservationId requis' });
  }

  const reservation = reservations.get(reservationId);
  if (!reservation || reservation.eventId !== eventId) {
    return res.status(404).json({ error: 'Réservation temporaire introuvable' });
  }

  if (reservation.status !== 'pending') {
    return res.status(409).json({ error: 'Réservation ne peut pas être confirmée' });
  }

  reservation.status = 'confirmed';
  reservation.confirmedAt = new Date().toISOString();

  res.json({ reservationId, status: 'confirmed' });
});

// Annulation d'une réservation temporaire
app.post('/events/:eventId/cancel', (req, res) => {
  const eventId = Number(req.params.eventId);
  const { reservationId } = req.body;

  if (!reservationId) {
    return res.status(400).json({ error: 'reservationId requis' });
  }

  const reservation = reservations.get(reservationId);
  if (!reservation || reservation.eventId !== eventId) {
    return res.status(404).json({ error: 'Réservation temporaire introuvable' });
  }

  if (reservation.status !== 'pending') {
    return res.status(409).json({ error: 'Réservation ne peut pas être annulée' });
  }

  reservation.status = 'canceled';
  reservation.canceledAt = new Date().toISOString();

  const event = events.find((item) => item.id === eventId);
  if (event) {
    event.availableSeats += 1;
  }

  res.json({ reservationId, status: 'canceled' });
});

// Démarrage du serveur Inventory
app.listen(PORT, () => {
  console.log(`Inventory Service démarré sur http://localhost:${PORT}`);
});
