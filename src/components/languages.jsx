
// Multi-language system for JoltCab
// Supports: EN (default), ES, FR, PT

export const languages = {
  en: { code: 'en', name: 'English', flag: '🇺🇸' },
  es: { code: 'es', name: 'Español', flag: '🇪🇸' },
  fr: { code: 'fr', name: 'Français', flag: '🇫🇷' },
  pt: { code: 'pt', name: 'Português', flag: '🇵🇹' },
};

export const translations = {
  en: {
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      submit: 'Submit',
      delete: 'Delete',
      edit: 'Edit',
      back: 'Back',
      next: 'Next',
      finish: 'Finish',
      logout: 'Logout',
      profile: 'Profile',
      settings: 'Settings',
      support: 'Support',
      wallet: 'Wallet',
      notifications: 'Notifications',
      language: 'Language',
    },
    
    header: {
      menu: {
        passengers: 'Passengers',
        drivers: 'Drivers',
        corporate: 'Corporate',
        hotels: 'Hotels',
        dispatcher: 'Dispatcher',
        support: 'Support',
      },
      cta: {
        downloadApp: 'Download App',
        requestWhatsApp: 'Request via WhatsApp',
      },
    },
    hero: {
      badge: '🚕 Smart Transportation',
      title: 'Your Ride, Your Price',
      titleHighlight: 'No Complications',
      subtitle: 'Request a taxi, negotiate your fare, and travel safely.',
      subtitleHighlight: 'You can even do it through WhatsApp.',
      cta: {
        whatsapp: 'Request via WhatsApp',
        download: 'Download App',
      },
      features: {
        safe: '100% Safe',
        fair: 'Fair Prices',
        available: '24/7 Available',
      },
    },
    howItWorks: {
      title: 'How Does JoltCab Work?',
      subtitle: 'Simple, fast, and transparent. It\'s that easy to ride with us.',
      steps: [
        {
          title: 'Request Your Ride',
          description: 'Download the app or message us on WhatsApp. Quick and easy.',
        },
        {
          title: 'Negotiate Your Fare',
          description: 'Propose your price or accept the driver\'s offer. You decide.',
        },
        {
          title: 'Travel Safely',
          description: 'Verified drivers and real-time tracking. Total peace of mind.',
        },
      ],
    },
    passengers: {
      badge: 'For Passengers',
      title: 'Travel Your Way, Pay What\'s Fair',
      subtitle: 'With JoltCab, you\'re in control. Negotiate your fare, choose your driver, and arrive at your destination with total confidence.',
      benefits: [
        {
          title: 'Fair Prices',
          description: 'You propose, the driver accepts. No surprises.',
        },
        {
          title: '24/7 Availability',
          description: 'Request your taxi whenever you need it, day or night.',
        },
        {
          title: 'Safe Rides',
          description: 'Verified drivers and real-time tracking.',
        },
        {
          title: 'Real Ratings',
          description: 'Read reviews from other passengers before you ride.',
        },
      ],
      cta: {
        whatsapp: 'Request via WhatsApp',
        download: 'Download App',
      },
    },
    drivers: {
      badge: 'For Drivers',
      title: 'Drive, Earn, and Grow with JoltCab',
      subtitle: 'Join our driver network and enjoy the freedom to work at your own pace, with better earnings and total transparency.',
      benefits: [
        {
          title: 'Earn More',
          description: 'No abusive commissions. You decide which rides to accept.',
        },
        {
          title: 'Flexible Schedule',
          description: 'Work when you want, without pressure or obligations.',
        },
        {
          title: 'Negotiate Your Fare',
          description: 'Receive offers and accept the ones that work for you.',
        },
        {
          title: 'Fast Payments',
          description: 'Get paid instantly and keep track of your earnings.',
        },
      ],
      cta: 'Register as a Driver',
      note: '* Requirements: valid license, vehicle in good condition, and up-to-date documents.',
    },
    corporate: {
      badge: 'For Companies',
      title: 'Corporate Solutions Tailored to You',
      subtitle: 'Optimize your team\'s transportation with preferential rates, simplified billing, and total expense control.',
      benefits: [
        {
          title: 'Corporate Account',
          description: 'Manage your team\'s transportation from a single dashboard.',
        },
        {
          title: 'Automatic Invoicing',
          description: 'Receive detailed invoices for all your company\'s rides.',
        },
        {
          title: 'Real-Time Reports',
          description: 'Monitor expenses and optimize your transportation budget.',
        },
        {
          title: 'Dedicated Support',
          description: 'An exclusive team to solve your corporate needs.',
        },
      ],
      cta: 'Request Corporate Demo',
    },
    hotels: {
      badge: 'For Hotels',
      title: 'Premium Transportation for Your Guests',
      subtitle: 'Offer exceptional transportation service to your clients and generate additional revenue with our hotel solution.',
      benefits: [
        {
          title: 'Guest Service',
          description: 'Offer quality transportation to your clients from your hotel.',
        },
        {
          title: 'Easy Integration',
          description: 'Connect your reception with our platform hassle-free.',
        },
        {
          title: 'Enhance Experience',
          description: 'Add value to your guests\' stay with reliable transportation.',
        },
        {
          title: 'Attractive Commissions',
          description: 'Generate additional income for every ride you coordinate.',
        },
      ],
      cta: 'Register My Hotel',
    },
    dispatcher: {
      badge: 'For Dispatchers',
      title: 'Coordinate Rides and Generate Income',
      subtitle: 'Become a JoltCab dispatcher and manage the connection between passengers and drivers from your own operations center.',
      benefits: [
        {
          title: 'Control Center',
          description: 'Manage multiple rides simultaneously from a centralized panel.',
        },
        {
          title: 'Smart Assignment',
          description: 'Connect passengers with drivers quickly and efficiently.',
        },
        {
          title: '24/7 Operation',
          description: 'Coordinate services at any time of day or night.',
        },
        {
          title: 'Management Income',
          description: 'Generate earnings for every ride you successfully coordinate.',
        },
      ],
      cta: 'Become a JoltCab Dispatcher',
    },
    whatsApp: {
      badge: '🔥 Featured Service',
      title: 'Request Your Taxi Directly via WhatsApp',
      subtitle: 'Don\'t have the app? No problem. Message us on WhatsApp and request your taxi in seconds. Fast, easy, and hassle-free.',
      features: [
        'Request your taxi without downloading the app',
        'Immediate response 24/7',
        'Negotiate your fare via chat',
        'Receive driver details instantly',
      ],
      cta: 'Open WhatsApp Now',
      phone: '+1 470 748 4747',
    },
    testimonials: {
      title: 'What Our Users Say',
      subtitle: 'Thousands of people trust JoltCab for their daily rides',
      items: [
        {
          name: 'Maria Gonzalez',
          role: 'Frequent User',
          text: 'JoltCab changed the way I travel. I can negotiate the price and I always get home safely. I recommend it 100%!',
        },
        {
          name: 'Carlos Ramirez',
          role: 'JoltCab Driver',
          text: 'As a driver, I value the freedom to accept the rides that work for me. No abusive commissions, I earn much more.',
        },
        {
          name: 'Laura Mendoza',
          role: 'HR Manager',
          text: 'We implemented JoltCab for corporate transportation and the savings have been incredible. Excellent service and clear reports.',
        },
      ],
    },
    coverage: {
      title: 'Coverage Nationwide',
      subtitle: 'We\'re present in major cities. And we keep growing!',
      cities: [
        'New York',
        'Los Angeles',
        'Chicago',
        'Houston',
        'Phoenix',
        'Philadelphia',
      ],
    },
    footer: {
      tagline: 'Your ride, your price. Smart transportation without complications.',
      services: {
        title: 'Services',
        passengers: 'For Passengers',
        drivers: 'For Drivers',
        corporate: 'For Companies',
        hotels: 'For Hotels',
        dispatcher: 'For Dispatchers',
      },
      legal: {
        title: 'Legal',
        terms: 'Terms & Conditions',
        privacy: 'Privacy Policy',
        notice: 'Legal Notice',
        faq: 'FAQ',
      },
      contact: {
        title: 'Contact',
        email: 'info@joltcab.com',
        phone: '+1 470 748 4747',
        location: 'Atlanta, Georgia, USA',
      },
      copyright: 'JoltCab. All rights reserved.',
    },
  },
  es: {
    common: {
      loading: 'Cargando...',
      save: 'Guardar',
      cancel: 'Cancelar',
      submit: 'Enviar',
    },
    header: {
      menu: {
        passengers: 'Pasajeros',
        drivers: 'Conductores',
        corporate: 'Empresas',
        hotels: 'Hoteles',
        dispatcher: 'Dispatcher',
        support: 'Soporte',
      },
      cta: {
        downloadApp: 'Descargar App',
        requestWhatsApp: 'Solicitar por WhatsApp',
      },
    },
    hero: {
      badge: '🚕 Transporte Inteligente',
      title: 'Tu Viaje, a Tu Precio',
      titleHighlight: 'Sin Complicaciones',
      subtitle: 'Solicita tu taxi, negocia la tarifa y viaja seguro.',
      subtitleHighlight: 'También por WhatsApp.',
      cta: {
        whatsapp: 'Solicitar por WhatsApp',
        download: 'Descargar App',
      },
      features: {
        safe: '100% Seguro',
        fair: 'Precios Justos',
        available: 'Disponible 24/7',
      },
    },
  },
  fr: {
    common: {
      loading: 'Chargement...',
      save: 'Enregistrer',
    },
  },
  pt: {
    common: {
      loading: 'Carregando...',
      save: 'Salvar',
    },
  },
};

export const defaultLanguage = 'en';
