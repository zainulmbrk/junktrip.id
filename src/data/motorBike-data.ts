export interface Vehicle {
  id: string;
  brand: string;
  title: string;
  type: 'motor';
  transmission: 'Automatic' | 'Manual';
  pricePerDay: number;
  image: string;
  features: string[];
}

export const VEHICLES: Vehicle[] = [
  // --- HONDA ---
  {
    id: 'mt1',
    brand: 'Honda',
    title: 'Beat Street',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 75000,
    image: '/assets/images/motor-bike/beat-street.webp',
    features: ['Irit BBM', 'Lincah City Ride', '2 Helm Clean'],
  },
  {
    id: 'mt2',
    brand: 'Honda',
    title: 'Scoopy Prestige',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 85000,
    image: '/assets/images/motor-bike/scoopy.webp',
    features: ['Retro Style', 'Smart Key System', 'Jas Hujan Duo'],
  },
  {
    id: 'mt3',
    brand: 'Honda',
    title: 'Vario 160 ABS',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 100000,
    image: '/assets/images/motor-bike/vario-160.webp',
    features: ['Keyless System', 'Bagasi Luas', 'Rem ABS'],
  },
  {
    id: 'mt4',
    brand: 'Honda',
    title: 'PCX 160 CBS',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 130000,
    image: '/assets/images/motor-bike/pcx-160.webp',
    features: ['Posisi Nyaman', 'USB Charger', 'Full Digital Panel'],
  },
  {
    id: 'mt5',
    brand: 'Honda',
    title: 'ADV 160 ABS',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 150000,
    image: '/assets/images/motor-bike/adv-160.webp',
    features: ['Windscreen Adjustable', 'Traction Control', 'Subtank Suspension'],
  },
  {
    id: 'mt6',
    brand: 'Honda',
    title: 'Stylo 160',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 150000,
    image: '/assets/images/motor-bike/stylo-160.webp',
    features: ['Windscreen Adjustable', 'Traction Control', 'Subtank Suspension'],
  },

  // --- YAMAHA ---
  {
    id: 'mt7',
    brand: 'Yamaha',
    title: 'Fazzio Lux',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 90000,
    image: '/assets/images/motor-bike/fazzio.png',
    features: ['Classy Hybrid', 'Electric Power Socket', 'Smart Key'],
  },
  {
    id: 'mt8',
    brand: 'Yamaha',
    title: 'Grand Filano',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 100000,
    image: '/assets/images/motor-bike/filano.png',
    features: ['TFT Sub Display', 'Bagasi Luas 27L', 'Desain Premium'],
  },
  {
    id: 'mt9',
    brand: 'Yamaha',
    title: 'NMAX 155 Connected',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 125000,
    image: '/assets/images/motor-bike/nmax.png',
    features: ['Y-Connect App', 'Sub-tank Suspension', 'Traction Control'],
  },
  {
    id: 'mt10',
    brand: 'Yamaha',
    title: 'Aerox 155 Connected',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 120000,
    image: '/assets/images/motor-bike/aerox.png',
    features: ['Super Sport Scooter', 'Keyless System', 'Desain Aerodinamis'],
  },
  {
    id: 'mt11',
    brand: 'Yamaha',
    title: 'XMAX 250 Connected',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 250000,
    image: '/assets/images/motor-bike/xmax.png',
    features: ['Navigasi Garmin', 'Windshield Electric', 'Kapasitas Bagasi Helm Duo'],
  },

  // --- SUZUKI ---
  {
    id: 'mt12',
    brand: 'Suzuki',
    title: 'Address FI',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 70000,
    image: '/assets/images/motor-bike/address-fi.webp',
    features: ['Super Irit', 'Bagasi Helm-In', 'Tengki BBM Besar'],
  },
  {
    id: 'mt13',
    brand: 'Suzuki',
    title: 'Burgman Street 125EX',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 95000,
    image: '/assets/images/motor-bike/burgman.webp',
    features: ['Eco Performance Alpha', 'Dek Kaki Luas', 'Engine Auto Stop-Start'],
  },

  // --- VESPA ---
  {
    id: 'mt14',
    brand: 'Vespa',
    title: 'Primavera S 150 i-get',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 230000,
    image: '/assets/images/motor-bike/primavera.png',
    features: ['Classic Modern', 'Full LED', 'ABS Front Brake'],
  },
  {
    id: 'mt15',
    brand: 'Vespa',
    title: 'Sprint S 150 i-get',
    type: 'motor',
    transmission: 'Automatic',
    pricePerDay: 250000,
    image: '/assets/images/motor-bike/sprint-s.png',
    features: ['Sporty Icon', 'Spedometer Digital', 'Pelek 12 Inchi'],
  },

  // --- KAWASAKI ---
  {
    id: 'mt16',
    brand: 'Kawasaki',
    title: 'KLX 150 SE',
    type: 'motor',
    transmission: 'Manual',
    pricePerDay: 180000,
    image: '/assets/images/motor-bike/klx.png',
    features: ['Trail Ready', 'Suspensi Inverted', 'Hand Guard'],
  }
];