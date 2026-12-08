import type { Messages } from './vi';

const en: Messages = {
  tabs: { home: 'Home', map: 'Map', capture: 'Capture', messages: 'Messages', friends: 'Friends' },
  common: {
    demoBanner: 'Demo mode: sample data, Supabase not connected',
    comingSoon: 'Coming soon',
    signIn: 'Sign in',
    signOut: 'Sign out',
    retry: 'Retry',
    loading: 'Loading…',
    notFound: 'This page could not be found',
    backHome: 'Back to home',
  },
  home: {
    searchPlaceholder: 'Search places, dishes, needs…',
    filter: 'Filter',
    openNearby: '{{count}} places open within {{radius}}',
    openMap: 'Open full map',
    nearYou: 'Near you',
    friendsPhotos: 'Friends’ photos',
    inbox: 'Messages',
    noPlaces: 'No places nearby yet',
  },
  categories: {
    all: 'All',
    cafe: 'Cafe',
    eatery: 'Local eats',
    bar: 'Bar',
    restaurant: 'Restaurant',
    dessert: 'Dessert',
    spot: 'Spot',
    attraction: 'Fun',
  },
  place: {
    open: 'Open',
    closed: 'Closed',
    unverified: 'Unverified',
    verified: 'Verified owner',
    directions: 'Directions',
    message: 'Message',
    invite: 'Invite',
    checkIn: 'Check in',
  },
  auth: {
    title: 'Sign in to Vivu',
    emailPlaceholder: 'Your email',
    sendLink: 'Send sign-in link',
    linkSent: 'Link sent. Open your email to sign in.',
  },
  screens: {
    mapIntro: 'Nationwide map, search within 1, 3 or 5 km.',
    captureIntro: 'Check-in and dish photos. Planned for weeks 5 to 6.',
    messagesIntro: '1-1 and group chat with friends. Planned for weeks 9 to 10.',
    friendsIntro: 'Add friends by name, QR or invite link. Planned for weeks 9 to 10.',
  },
};

export default en;
