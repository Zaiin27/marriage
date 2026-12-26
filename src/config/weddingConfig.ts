import premierBanquetingImg from '../assets/premier-banqueting-opt.webp';
import couplePortraitImg from '../assets/couple-portrait.webp';
import coupleSittingImg from '../assets/couple-sitting.webp';
import coupleLookingImg from '../assets/couple-looking.webp';
import weddingSong from '../assets/leberch-soft-589816.mp3';

export interface WeddingEvent {
  id: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  dressCode?: string;
  mapUrl?: string;
}

export interface DressCodeSwatch {
  name: string;
  hex: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect: 'portrait' | 'landscape';
}

export interface WeddingConfig {
  coupleNames: {
    partner1: string;
    partner2: string;
    initials: string;
  };
  familyIntro: string;
  invitationLine: string;
  weddingDate: string; // ISO string for countdown
  displayDate: {
    dayOfWeek: string;
    dateText: string;
    timeText: string;
  };
  blessingQuote: {
    text: string;
    source: string;
  };
  theme: 'terracotta';
  venue: {
    name: string;
    addressLines: string[];
    dateTimeLabel: string;
    mapUrl: string;
    image: string;
  };
  events: WeddingEvent[];
  dressCode: {
    title: string;
    description: string;
    swatches: DressCodeSwatch[];
  };
  gallery: GalleryItem[];
  rsvp: {
    deadline: string;
    contactEmail: string;
    contactPhone: string;
    /** Google Apps Script deployment URL; its POST response must confirm success as JSON. */
    endpointUrl: string;
  };
  music: {
    title: string;
    /** Optional external MP3/OGG URL. If omitted, a gentle built-in piano synthesizer plays. */
    audioUrl?: string;
  };
  closingMessage: {
    headline: string;
    subtext: string;
  };
}

export const weddingConfig: WeddingConfig = {
  coupleNames: {
    partner1: 'Ozair Aamir',
    partner2: 'Syeda Waniya Shah',
    initials: 'O | W',
  },
  familyIntro: 'TOGETHER WITH THEIR FAMILIES',
  invitationLine: 'Mr Aamir Hameed and Mrs Fozia Aamir cordially invite you for the reception ceremony',
  weddingDate: '2027-03-29T14:00:00',
  displayDate: {
    dayOfWeek: 'Monday',
    dateText: '29 March 2027',
    timeText: 'At 2:00 PM',
  },
  blessingQuote: {
    text: '“Two souls with but a single thought, two hearts that beat as one.”',
    source: 'CELEBRATING LOVE & FAMILY',
  },
  theme: 'terracotta',
  venue: {
    name: 'Premier Banqueting',
    addressLines: [
      'Stoney Rock Ln',
      'Leeds LS9 7TZ',
      'United Kingdom',
    ],
    dateTimeLabel: 'Monday, 29 March 2027 · 2:00 PM',
    mapUrl: 'https://share.google/Hk36HnGVtPIknvMLj',
    image: premierBanquetingImg,
  },
  events: [
    {
      id: 'main-event',
      name: 'Main Event',
      date: 'Monday, 29 March 2027',
      time: '2:00 PM',
      venue: 'Premier Banqueting',
      description:
        'Join us at Premier Banqueting for an afternoon of love, laughter, and joyful celebration. We can’t wait to make beautiful memories with you.',
      mapUrl: 'https://share.google/Hk36HnGVtPIknvMLj',
    },
  ],
  dressCode: {
    title: 'Burgundy & Gold Palette',
    description:
      'We’d love to see you in warm, elegant tones inspired by deep burgundy, warm antique gold, champagne, and soft ivory.',
    swatches: [
      { name: 'Deep Wine', hex: '#4E2124' },
      { name: 'Burgundy', hex: '#632C2F' },
      { name: 'Muted Mauve', hex: '#B88682' },
      { name: 'Champagne', hex: '#D5C0A0' },
      { name: 'Warm Cream', hex: '#F6EBDD' },
    ],
  },
  gallery: [
    {
      id: 'wedding-portrait',
      src: couplePortraitImg,
      alt: 'The couple together in their wedding attire',
      caption: 'A moment together',
      aspect: 'landscape',
    },
    {
      id: 'couple-sitting',
      src: coupleSittingImg,
      alt: 'The couple seated together smiling',
      caption: 'Joyful beginnings',
      aspect: 'landscape',
    },
    {
      id: 'couple-looking',
      src: coupleLookingImg,
      alt: 'The couple smiling at each other',
      caption: 'Forever starts here',
      aspect: 'portrait',
    },
  ],
  rsvp: {
    deadline: 'By March 15, 2027',
    contactEmail: 'aamir.qazi@icloud.com',
    contactPhone: '0736 8600 396',
    endpointUrl:
      'https://script.google.com/macros/s/AKfycbxmHriw7XSW02NMTpsqb3IqqRYXG76QVNZBjhcr-B3BRVd-4yOO2AYu1zGenHP8l2Bjpw/exec',
  },
  music: {
    title: 'Wedding Song',
    audioUrl: weddingSong,
  },
  closingMessage: {
    headline: 'WE CAN’T WAIT TO CELEBRATE WITH YOU',
    subtext: 'Your presence is the greatest gift we could ever ask for.',
  },
};
