// booking/index.js

// Configuration du service Booking
const express = require('express');
const axios = require('axios');
const app = express();
const PORT = 3004;

app.use(express.json());

// Points d'accès des autres services
const services = {
  identity: 'http://localhost:3001',
  inventory: 'http://localhost:3002',
  payment: 'http://localhost:3003'
};

// Stockage des réservations orchestrées
const bookings = new Map();
let nextBookingId = 1;

// Création d'une réservation complète
app.post('/bookings', async (req, res) => {
  const { userId, eventId, amount, cardNumber } = req.body;

  if (!userId || !eventId || typeof amount !== 'number' || !cardNumber) {
    return res.status(400).json({ error: 'userId, eventId, amount et cardNumber requis' });
  }

  const bookingId = String(nextBookingId++);
  const booking = {
    id: bookingId,
    userId,
    eventId,
    amount,
    cardNumber,
    status: 'pending',
    history: [],
    createdAt: new Date().toISOString()
  };

  bookings.set(bookingId, booking);
  booking.history.push('Création de la réservation');

  // Vérifier l'existence de l'utilisateur
  try {
    const userResponse = await axios.get(`${services.identity}/users/${userId}`);
    if (userResponse.status !== 200) {
      throw new Error('Utilisateur non trouvé');
    }
  } catch (error) {
    booking.status = 'user_not_found';
    booking.history.push('Utilisateur introuvable');
    return res.status(404).json(booking);
  }

  const reservationPayload = { reservationId: bookingId };
  let inventoryReserved = false;

  // Réserver temporairement une place
  try {
    await axios.post(`${services.inventory}/events/${eventId}/reserve-temp`, reservationPayload);
    inventoryReserved = true;
    booking.history.push('Place temporairement réservée');
  } catch (error) {
    booking.status = 'inventory_failed';
    booking.history.push('Impossible de réserver la place');
    const status = error.response?.status || 500;
    return res.status(status).json(booking);
  }

  // Demande de paiement
  let paymentResult;
  try {
    const response = await axios.post(`${services.payment}/payments`, {
      amount,
      cardNumber
    });
    paymentResult = response.data;
  } catch (error) {
    paymentResult = { status: 'refused', reason: 'Erreur interne de paiement' };
  }

  // Gestion du refus de paiement
  if (paymentResult.status !== 'accepted') {
    booking.status = 'payment_failed';
    booking.history.push(`Paiement refusé : ${paymentResult.reason || 'raison inconnue'}`);

    if (inventoryReserved) {
      try {
        await axios.post(`${services.inventory}/events/${eventId}/cancel`, reservationPayload);
        booking.history.push('Réservation temporaire libérée');
      } catch (cancelError) {
        booking.history.push('Échec de la libération de la réservation temporaire');
      }
    }

    return res.status(402).json(booking);
  }

  // Confirmation finale de la réservation
  try {
    await axios.post(`${services.inventory}/events/${eventId}/confirm`, reservationPayload);
    booking.status = 'confirmed';
    booking.history.push('Réservation confirmée définitivement');
    booking.confirmedAt = new Date().toISOString();
    return res.status(201).json(booking);
  } catch (error) {
    booking.status = 'inventory_failed';
    booking.history.push('Échec de la confirmation de la réservation');

    if (inventoryReserved) {
      try {
        await axios.post(`${services.inventory}/events/${eventId}/cancel`, reservationPayload);
        booking.history.push('Réservation temporaire libérée après échec de confirmation');
      } catch (cancelError) {
        booking.history.push('Échec de la libération après échec de confirmation');
      }
    }

    return res.status(500).json(booking);
  }
});

// Liste toutes les réservations
app.get('/bookings', (req, res) => {
  res.json(Array.from(bookings.values()));
});

// Récupère une réservation par identifiant
app.get('/bookings/:id', (req, res) => {
  const booking = bookings.get(req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Réservation introuvable' });
  }
  res.json(booking);
});

// Démarrage du serveur Booking
app.listen(PORT, () => {
  console.log(`Booking Service démarré sur http://localhost:${PORT}`);
});
