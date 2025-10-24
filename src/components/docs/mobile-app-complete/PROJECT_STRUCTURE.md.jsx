# 📱 JoltCab Mobile App - Estructura Completa

## Estructura del Proyecto

```
JoltCabMobile/
├── src/
│   ├── api/
│   │   ├── base44Client.js
│   │   └── endpoints.js
│   │
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.js
│   │   │   ├── RegisterScreen.js
│   │   │   └── VerificationScreen.js
│   │   │
│   │   ├── passenger/
│   │   │   ├── HomeScreen.js
│   │   │   ├── BookRideScreen.js
│   │   │   ├── TrackRideScreen.js
│   │   │   ├── RideHistoryScreen.js
│   │   │   ├── WalletScreen.js
│   │   │   └── ProfileScreen.js
│   │   │
│   │   └── driver/
│   │       ├── DriverHomeScreen.js
│   │       ├── ActiveRideScreen.js
│   │       ├── EarningsScreen.js
│   │       ├── VehiclesScreen.js
│   │       └── DriverProfileScreen.js
│   │
│   ├── components/
│   │   ├── MapView.js
│   │   ├── RideCard.js
│   │   ├── DriverInfo.js
│   │   ├── PaymentSelector.js
│   │   └── Button.js
│   │
│   ├── navigation/
│   │   ├── AppNavigator.js
│   │   ├── PassengerNavigator.js
│   │   └── DriverNavigator.js
│   │
│   ├── services/
│   │   ├── LocationService.js
│   │   ├── NotificationService.js
│   │   ├── PaymentService.js
│   │   └── SocketService.js
│   │
│   ├── hooks/
│   │   ├── useLocation.js
│   │   ├── useRide.js
│   │   └── useAuth.js
│   │
│   ├── store/
│   │   ├── authStore.js
│   │   ├── rideStore.js
│   │   └── locationStore.js
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── validation.js
│   │
│   └── types/
│       ├── auth.js
│       ├── ride.js
│       └── user.js
│
├── android/
├── ios/
├── .env
├── app.json
├── package.json
└── babel.config.js
``