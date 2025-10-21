// Language configuration for multi-language support
// Currently supports: English (default)
// Ready to add: Spanish, French, etc.

export const languages = {
  en: {
    code: 'en',
    name: 'English',
    flag: '🇺🇸',
  },
  es: {
    code: 'es',
    name: 'Español',
    flag: '🇪🇸',
  },
  fr: {
    code: 'fr',
    name: 'Français',
    flag: '🇫🇷',
  },
};

export const translations = {
  en: {
    // Header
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

    // Hero Section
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

    // How It Works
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

    // Passengers Section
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

    // Drivers Section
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

    // Corporate Section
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

    // Hotels Section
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

    // Dispatcher Section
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

    // WhatsApp Section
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

    // Testimonials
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

    // Coverage Map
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

    // Footer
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
  // Spanish, French, etc. can be added here following the same structure
};

export const defaultLanguage = 'en';