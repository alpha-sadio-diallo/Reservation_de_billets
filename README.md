// README

# TP - Réservation distribuée et transactions métier

Quatre microservices Node.js / Express conçus pour garantir la cohérence métier lors d'une réservation de billet :

- **Identity Service** : consultation et vérification des utilisateurs.
- **Inventory Service** : événements, réservation temporaire, confirmation, annulation.
- **Payment Service** : simulation de paiement accepté ou refusé.
- **Booking Service** : orchestration des interactions entre les autres services.

## Organisation

Ports par service :

- `3001` : Identity Service
- `3002` : Inventory Service
- `3003` : Payment Service
- `3004` : Booking Service

## Installation

```
cd c:\Users\Utilisateur\Desktop\Valentin\Dernier_TP
npm install
```

## Démarrage

Lancer tous les services en parallèle :

```
npm run start:all
```

Ou démarrer chaque service séparément :

```
npm run start:identity
npm run start:inventory
npm run start:payment
npm run start:booking
```

## API

### Identity Service

- `GET /users` : liste des utilisateurs.
- `GET /users/:id` : récupérer un utilisateur.

### Inventory Service

- `GET /events` : liste des événements et places disponibles.
- `POST /events/:eventId/reserve-temp` : réserver temporairement une place.
  - Corps JSON : `{ "reservationId": "string" }`
- `POST /events/:eventId/confirm` : confirmer une réservation temporaire.
  - Corps JSON : `{ "reservationId": "string" }`
- `POST /events/:eventId/cancel` : annuler une réservation temporaire.
  - Corps JSON : `{ "reservationId": "string" }`

### Payment Service

- `POST /payments` : traiter un paiement.
  - Corps JSON : `{ "amount": number, "cardNumber": string }`
  - Règle : montant supérieur à `150` ou carte invalide entraîne un refus.

### Booking Service

- `POST /bookings` : créer une réservation complète.
  - Corps JSON : `{ "userId": number, "eventId": number, "amount": number, "cardNumber": string }`
- `GET /bookings` : lister toutes les réservations.
- `GET /bookings/:id` : consulter une réservation.

## Exemple de flux

1. Vérifier l'utilisateur auprès du Identity Service.
2. Réserver une place temporaire auprès du Inventory Service.
3. Demander le paiement au Payment Service.
4. En cas de succès, confirmer la réservation (`confirmed`).
5. En cas d'échec, annuler la réservation temporaire et enregistrer l'état `payment_failed`.

## Points couverts

- découpage microservices
- communication HTTP inter-services
- orchestration métier dans le Booking Service
- cohérence des données et gestion des échecs
- statuts explicites de réservation
