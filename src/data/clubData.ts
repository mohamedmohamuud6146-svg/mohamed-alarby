export type AppScreen =
  | 'HOME'
  | 'SHOP'
  | 'ACADEMY'
  | 'EXTRAS'
  | 'MATCH'
  | 'FRIEND_MATCH'
  | 'MY_TEAM'
  | 'CONTRACTS'
  | 'MISSIONS'
  | 'DAILY_GAME'
  | 'TRAINING';

export type Rarity = 'standard' | 'gold' | 'elite' | 'legend';
export type FormationId = '4-3-3' | '4-4-2' | '3-5-2' | '5-2-1-2';
export type Position = 'GK' | 'CB' | 'LB' | 'RB' | 'CM' | 'AMF' | 'RW' | 'LW' | 'CF';
export type HairStyle = 'spiky' | 'fade' | 'curly' | 'blonde' | 'slick' | 'afro';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type BallSkinId = 'classic' | 'gold' | 'fire' | 'ocean' | 'emerald';

export interface PlayerStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface PlayerCard {
  id: string;
  name: string;
  position: Position;
  ovr: number;
  stars: number;
  rarity: Rarity;
  number: number;
  nation: string;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  beard?: boolean;
  level: number;
  stats: PlayerStats;
}

export type PackCategory = 'showtime' | 'epic' | 'league' | 'special';

export interface PackOffer {
  packKey: string;
  id: Rarity;
  category: PackCategory;
  title: string;
  tag: string;
  subtitle: string;
  cost: number;
  minOvr: number;
  maxOvr: number;
  oddsText: string;
  featuredPlayer?: string;
}

export interface CoinTopUpPack {
  id: string;
  coins: number;
  bonus: number;
  badge?: string;
  priceLabel: string;
}

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardCoins: number;
  rewardGp: number;
  metric: 'goals' | 'topCorners' | 'contracts' | 'upgrades' | 'wins';
}

export interface FormationSlot {
  slotIndex: number;
  label: Position;
  x: number;
  y: number;
}

export interface ClubKit {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  shorts: string;
}

export interface StadiumOption {
  id: string;
  name: string;
  mood: string;
  image: string;
  bonusGp: number;
}

export interface ClubBall {
  id: BallSkinId;
  name: string;
  price: number;
  primary: string;
  secondary: string;
  ring: string;
}

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';
export type CommentaryLang = 'en' | 'ar' | 'es' | 'off';
export type LinkedAccountType = 'none' | 'club_id' | 'email' | 'google';

export interface ClubState {
  clubName: string;
  managerName: string;
  playerId: string;
  coins: number; // eFootball gold coins
  gp: number; // Blue/silver GP balance
  wins: number;
  goals: number;
  topCornersTotal: number;
  friendMatchesPlayed: number;
  contractsOpened: number;
  upgradesDone: number;
  claimedMissionIds: string[];
  dailyClaimedDate: string | null;
  dailyLapStep: number; // 0..6
  dailyLastKickDate: string | null;
  formation: FormationId;
  kitId: string;
  stadiumId: string;
  ballId: BallSkinId;
  unlockedBalls: BallSkinId[];
  roster: PlayerCard[];
  lineupIds: string[]; // 8 featured players on pitch
  soundEnabled: boolean;
  sfxVolume: number;
  commentaryLang: CommentaryLang;
  commentaryVolume: number;
  crowdEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  frameRate: 30 | 60;
  pitchShadows: boolean;
  linkedAccountType: LinkedAccountType;
  linkedEmail: string;
  difficulty: Difficulty;
  showAimGuide: boolean;
  unreadNotices: number;
}

export const FORMATIONS: Record<FormationId, { label: string; style: string; slots: FormationSlot[] }> = {
  '4-3-3': {
    label: '4-3-3',
    style: 'Quick Counter',
    slots: [
      { slotIndex: 0, label: 'GK', x: 50, y: 78 },
      { slotIndex: 1, label: 'CB', x: 34, y: 63 },
      { slotIndex: 2, label: 'CB', x: 66, y: 63 },
      { slotIndex: 3, label: 'LB', x: 16, y: 60 },
      { slotIndex: 4, label: 'RB', x: 84, y: 60 },
      { slotIndex: 5, label: 'LW', x: 24, y: 31 },
      { slotIndex: 6, label: 'CF', x: 50, y: 24 },
      { slotIndex: 7, label: 'RW', x: 76, y: 31 },
    ],
  },
  '4-4-2': {
    label: '4-4-2',
    style: 'Possession Game',
    slots: [
      { slotIndex: 0, label: 'GK', x: 50, y: 78 },
      { slotIndex: 1, label: 'CB', x: 33, y: 63 },
      { slotIndex: 2, label: 'CB', x: 67, y: 63 },
      { slotIndex: 3, label: 'CM', x: 20, y: 46 },
      { slotIndex: 4, label: 'CM', x: 80, y: 46 },
      { slotIndex: 5, label: 'AMF', x: 50, y: 43 },
      { slotIndex: 6, label: 'CF', x: 35, y: 24 },
      { slotIndex: 7, label: 'CF', x: 65, y: 24 },
    ],
  },
  '3-5-2': {
    label: '3-5-2',
    style: 'Out Wide',
    slots: [
      { slotIndex: 0, label: 'GK', x: 50, y: 78 },
      { slotIndex: 1, label: 'CB', x: 28, y: 63 },
      { slotIndex: 2, label: 'CB', x: 72, y: 63 },
      { slotIndex: 3, label: 'CM', x: 18, y: 44 },
      { slotIndex: 4, label: 'AMF', x: 50, y: 41 },
      { slotIndex: 5, label: 'CM', x: 82, y: 44 },
      { slotIndex: 6, label: 'LW', x: 35, y: 24 },
      { slotIndex: 7, label: 'RW', x: 65, y: 24 },
    ],
  },
  '5-2-1-2': {
    label: '5-2-1-2',
    style: 'Out Wide',
    slots: [
      { slotIndex: 0, label: 'GK', x: 50, y: 80 },
      { slotIndex: 1, label: 'LB', x: 14, y: 64 },
      { slotIndex: 2, label: 'CB', x: 36, y: 65 },
      { slotIndex: 3, label: 'CB', x: 64, y: 65 },
      { slotIndex: 4, label: 'RB', x: 86, y: 64 },
      { slotIndex: 5, label: 'AMF', x: 50, y: 42 },
      { slotIndex: 6, label: 'CF', x: 34, y: 22 },
      { slotIndex: 7, label: 'CF', x: 66, y: 22 },
    ],
  },
};

export const CLUB_KITS: ClubKit[] = [
  { id: 'royal', name: 'Royal Blue', primary: '#155EEF', secondary: '#FFFFFF', shorts: '#0D3BA8' },
  { id: 'crimson', name: 'Crimson Red', primary: '#E11D48', secondary: '#FFFFFF', shorts: '#881337' },
  { id: 'cyan', name: 'Neon Cyan', primary: '#0891B2', secondary: '#FFFFFF', shorts: '#083344' },
  { id: 'gold', name: 'Solar Gold', primary: '#EAB308', secondary: '#0F172A', shorts: '#0F172A' },
  { id: 'violet', name: 'Electric Violet', primary: '#9333EA', secondary: '#FFFFFF', shorts: '#3B0764' },
];

export const STADIUM_OPTIONS: StadiumOption[] = [
  {
    id: 'night',
    name: 'Night Derby Arena',
    mood: 'Floodlights',
    image: '/src/assets/images/stadium_night_derby_1797611916329.jpg',
    bonusGp: 2500,
  },
  {
    id: 'sunny',
    name: 'Sunny Meadow Park',
    mood: 'Daylight',
    image: '/src/assets/images/stadium_sunny_hero_1797611915077.jpg',
    bonusGp: 1500,
  },
  {
    id: 'desert',
    name: 'Oasis Gold Stadium',
    mood: 'Sunset',
    image: '/src/assets/images/stadium_desert_oasis_1797611916460.jpg',
    bonusGp: 2000,
  },
];

export const CLUB_BALLS: ClubBall[] = [
  { id: 'classic', name: 'Classic Match', price: 0, primary: '#FFFFFF', secondary: '#1E293B', ring: '#07193F' },
  { id: 'gold', name: 'Golden Trophy', price: 8000, primary: '#FDE047', secondary: '#B45309', ring: '#422006' },
  { id: 'fire', name: 'Inferno Strike', price: 12000, primary: '#FB923C', secondary: '#B91C1C', ring: '#450A0A' },
  { id: 'ocean', name: 'Cyber Wave', price: 15000, primary: '#38BDF8', secondary: '#0369A1', ring: '#082F49' },
  { id: 'emerald', name: 'Volt Star', price: 18000, primary: '#A3FF12', secondary: '#065F46', ring: '#022C22' },
];

export const INITIAL_ROSTER: PlayerCard[] = [
  {
    id: 'p_mbappe',
    name: 'Mbappé',
    position: 'CF',
    ovr: 102,
    stars: 5,
    rarity: 'legend',
    number: 9,
    nation: 'FR',
    skinTone: '#B87B50',
    hairStyle: 'fade',
    hairColor: '#1E1A18',
    beard: true,
    level: 1,
    stats: { pace: 97, shooting: 95, passing: 84, dribbling: 95, defending: 42, physical: 80 },
  },
  {
    id: 'p_bellingham',
    name: 'Bellingham',
    position: 'AMF',
    ovr: 100,
    stars: 5,
    rarity: 'elite',
    number: 10,
    nation: 'GB',
    skinTone: '#F1C6A4',
    hairStyle: 'blonde',
    hairColor: '#E5B95C',
    level: 1,
    stats: { pace: 88, shooting: 89, passing: 91, dribbling: 92, defending: 79, physical: 86 },
  },
  {
    id: 'p_salah',
    name: 'Salah',
    position: 'RW',
    ovr: 99,
    stars: 5,
    rarity: 'gold',
    number: 11,
    nation: 'EG',
    skinTone: '#C88E63',
    hairStyle: 'curly',
    hairColor: '#1D1815',
    beard: true,
    level: 1,
    stats: { pace: 94, shooting: 93, passing: 86, dribbling: 93, defending: 48, physical: 76 },
  },
  {
    id: 'p_debruyne',
    name: 'De Bruyne',
    position: 'CM',
    ovr: 98,
    stars: 5,
    rarity: 'elite',
    number: 7,
    nation: 'BE',
    skinTone: '#F4CCB0',
    hairStyle: 'blonde',
    hairColor: '#DFB654',
    level: 1,
    stats: { pace: 78, shooting: 88, passing: 97, dribbling: 90, defending: 66, physical: 78 },
  },
  {
    id: 'p_rudiger',
    name: 'Rüdiger',
    position: 'CB',
    ovr: 97,
    stars: 4,
    rarity: 'standard',
    number: 4,
    nation: 'BR',
    skinTone: '#7D4E32',
    hairStyle: 'fade',
    hairColor: '#1A1614',
    level: 1,
    stats: { pace: 86, shooting: 55, passing: 74, dribbling: 72, defending: 94, physical: 93 },
  },
  {
    id: 'p_vandijk',
    name: 'Van Dijk',
    position: 'CB',
    ovr: 99,
    stars: 5,
    rarity: 'gold',
    number: 5,
    nation: 'NL',
    skinTone: '#B87C52',
    hairStyle: 'slick',
    hairColor: '#1E1A18',
    beard: true,
    level: 1,
    stats: { pace: 82, shooting: 62, passing: 78, dribbling: 74, defending: 96, physical: 94 },
  },
  {
    id: 'p_hakimi',
    name: 'Hakimi',
    position: 'RB',
    ovr: 96,
    stars: 4,
    rarity: 'standard',
    number: 3,
    nation: 'MA',
    skinTone: '#C78F68',
    hairStyle: 'spiky',
    hairColor: '#1A1715',
    level: 1,
    stats: { pace: 96, shooting: 76, passing: 84, dribbling: 86, defending: 82, physical: 80 },
  },
  {
    id: 'p_bono',
    name: 'Bono',
    position: 'GK',
    ovr: 98,
    stars: 4,
    rarity: 'standard',
    number: 1,
    nation: 'MA',
    skinTone: '#D6A078',
    hairStyle: 'slick',
    hairColor: '#231D1A',
    beard: true,
    level: 1,
    stats: { pace: 62, shooting: 45, passing: 78, dribbling: 68, defending: 94, physical: 88 },
  },
  {
    id: 'p_marmoush',
    name: 'Marmoush',
    position: 'LW',
    ovr: 96,
    stars: 4,
    rarity: 'standard',
    number: 6,
    nation: 'EG',
    skinTone: '#D9A57F',
    hairStyle: 'fade',
    hairColor: '#1C1816',
    level: 1,
    stats: { pace: 92, shooting: 86, passing: 81, dribbling: 88, defending: 48, physical: 77 },
  },
];

export const PACK_POOL: Omit<PlayerCard, 'id' | 'level'>[] = [
  {
    name: 'Haaland',
    position: 'CF',
    ovr: 103,
    stars: 5,
    rarity: 'legend',
    number: 9,
    nation: 'NO',
    skinTone: '#F6D3B9',
    hairStyle: 'blonde',
    hairColor: '#F2D06B',
    stats: { pace: 93, shooting: 98, passing: 76, dribbling: 85, defending: 48, physical: 96 },
  },
  {
    name: 'Ronaldinho',
    position: 'LW',
    ovr: 105,
    stars: 5,
    rarity: 'legend',
    number: 10,
    nation: 'BR',
    skinTone: '#B2764C',
    hairStyle: 'curly',
    hairColor: '#171412',
    stats: { pace: 95, shooting: 93, passing: 95, dribbling: 99, defending: 42, physical: 82 },
  },
  {
    name: 'Zidane',
    position: 'AMF',
    ovr: 104,
    stars: 5,
    rarity: 'legend',
    number: 5,
    nation: 'FR',
    skinTone: '#DDA983',
    hairStyle: 'fade',
    hairColor: '#2B2522',
    beard: true,
    stats: { pace: 87, shooting: 92, passing: 98, dribbling: 97, defending: 74, physical: 88 },
  },
  {
    name: 'Vinícius',
    position: 'LW',
    ovr: 101,
    stars: 5,
    rarity: 'elite',
    number: 7,
    nation: 'BR',
    skinTone: '#8C5939',
    hairStyle: 'afro',
    hairColor: '#161311',
    stats: { pace: 98, shooting: 90, passing: 85, dribbling: 96, defending: 40, physical: 75 },
  },
  {
    name: 'Yamal',
    position: 'RW',
    ovr: 100,
    stars: 5,
    rarity: 'elite',
    number: 19,
    nation: 'ES',
    skinTone: '#D49E75',
    hairStyle: 'curly',
    hairColor: '#1E1A18',
    stats: { pace: 94, shooting: 87, passing: 90, dribbling: 95, defending: 45, physical: 72 },
  },
  {
    name: 'Valverde',
    position: 'CM',
    ovr: 99,
    stars: 5,
    rarity: 'gold',
    number: 8,
    nation: 'ES',
    skinTone: '#EAC0A1',
    hairStyle: 'spiky',
    hairColor: '#2B221D',
    stats: { pace: 92, shooting: 88, passing: 89, dribbling: 88, defending: 85, physical: 89 },
  },
  {
    name: 'Courtois',
    position: 'GK',
    ovr: 100,
    stars: 5,
    rarity: 'gold',
    number: 1,
    nation: 'BE',
    skinTone: '#F1C6A4',
    hairStyle: 'slick',
    hairColor: '#4E3929',
    beard: true,
    stats: { pace: 58, shooting: 40, passing: 79, dribbling: 64, defending: 97, physical: 91 },
  },
  {
    name: 'Pedri',
    position: 'CM',
    ovr: 98,
    stars: 4,
    rarity: 'elite',
    number: 8,
    nation: 'ES',
    skinTone: '#F2C9AB',
    hairStyle: 'curly',
    hairColor: '#2D241E',
    stats: { pace: 84, shooting: 80, passing: 94, dribbling: 94, defending: 75, physical: 73 },
  },
  {
    name: 'Mahrez',
    position: 'RW',
    ovr: 97,
    stars: 4,
    rarity: 'gold',
    number: 26,
    nation: 'DZ',
    skinTone: '#D59D73',
    hairStyle: 'spiky',
    hairColor: '#1B1816',
    beard: true,
    stats: { pace: 88, shooting: 87, passing: 90, dribbling: 95, defending: 46, physical: 70 },
  },
  {
    name: 'Cancelo',
    position: 'LB',
    ovr: 95,
    stars: 4,
    rarity: 'standard',
    number: 2,
    nation: 'PT',
    skinTone: '#E8BC9C',
    hairStyle: 'fade',
    hairColor: '#231D1A',
    stats: { pace: 90, shooting: 77, passing: 88, dribbling: 89, defending: 82, physical: 77 },
  },
  {
    name: 'Saka',
    position: 'RW',
    ovr: 98,
    stars: 4,
    rarity: 'standard',
    number: 7,
    nation: 'GB',
    skinTone: '#8C583A',
    hairStyle: 'fade',
    hairColor: '#181412',
    stats: { pace: 91, shooting: 86, passing: 87, dribbling: 91, defending: 63, physical: 78 },
  },
];

export const PACK_OFFERS: PackOffer[] = [
  {
    packKey: 'showtime_brazil',
    id: 'elite',
    category: 'showtime',
    title: 'Brazilian Show Time',
    tag: 'SHOW TIME',
    subtitle: 'Top Brazilian flair & dribbling icons.',
    cost: 42000,
    minOvr: 99,
    maxOvr: 105,
    oddsText: 'Show Time 65% · Legend 35%',
    featuredPlayer: 'Ronaldinho',
  },
  {
    packKey: 'epic_legends',
    id: 'legend',
    category: 'epic',
    title: 'Epic Legends Box',
    tag: 'NEON LEGEND',
    subtitle: 'All-time legends with dual-neon borders.',
    cost: 75000,
    minOvr: 101,
    maxOvr: 105,
    oddsText: 'Legend 75% · Show Time 25%',
    featuredPlayer: 'Zidane',
  },
  {
    packKey: 'world_strikers',
    id: 'legend',
    category: 'epic',
    title: 'Big Time Strikers',
    tag: 'EPIC',
    subtitle: 'Deadly finishers for Top Bin shooting.',
    cost: 68000,
    minOvr: 100,
    maxOvr: 104,
    oddsText: 'Legend 65% · Elite 35%',
    featuredPlayer: 'Haaland',
  },
  {
    packKey: 'showtime_europe',
    id: 'elite',
    category: 'showtime',
    title: 'European Elite Draw',
    tag: 'SHOW TIME',
    subtitle: 'Prime UEFA league playmakers & wingers.',
    cost: 38000,
    minOvr: 98,
    maxOvr: 102,
    oddsText: 'Show Time 70% · Legend 30%',
    featuredPlayer: 'Yamal',
  },
  {
    packKey: 'gold_scorers',
    id: 'gold',
    category: 'league',
    title: 'Gold Stars Box',
    tag: 'SOLAR GOLD',
    subtitle: 'Top scorers & defensive captains.',
    cost: 25000,
    minOvr: 97,
    maxOvr: 101,
    oddsText: 'Gold 55% · Show Time 33% · Legend 12%',
    featuredPlayer: 'Valverde',
  },
  {
    packKey: 'premier_stars',
    id: 'gold',
    category: 'league',
    title: 'Premier Derby Pack',
    tag: 'LEAGUE',
    subtitle: 'High-pace wingers & box-to-box mids.',
    cost: 22000,
    minOvr: 96,
    maxOvr: 100,
    oddsText: 'Gold 62% · Show Time 28% · Legend 10%',
    featuredPlayer: 'Saka',
  },
  {
    packKey: 'goalkeeper_wall',
    id: 'gold',
    category: 'special',
    title: 'Golden Glove Keepers',
    tag: 'SPECIAL',
    subtitle: 'Commanding shot-stoppers for your XI.',
    cost: 20000,
    minOvr: 97,
    maxOvr: 101,
    oddsText: 'Gold 60% · Elite 30% · Legend 10%',
    featuredPlayer: 'Courtois',
  },
  {
    packKey: 'young_prodigies',
    id: 'elite',
    category: 'special',
    title: 'Future Prodigies',
    tag: 'RISING STARS',
    subtitle: 'Under-23 superstars ready to level up.',
    cost: 30000,
    minOvr: 97,
    maxOvr: 102,
    oddsText: 'Show Time 68% · Legend 32%',
    featuredPlayer: 'Pedri',
  },
  {
    packKey: 'arab_stars',
    id: 'standard',
    category: 'league',
    title: 'Arab Icons Draw',
    tag: 'FEATURED',
    subtitle: 'Clinical left-footers & silky dribblers.',
    cost: 15000,
    minOvr: 95,
    maxOvr: 99,
    oddsText: 'Highlight 60% · Gold 28% · Legend 12%',
    featuredPlayer: 'Mahrez',
  },
  {
    packKey: 'highlight_standard',
    id: 'standard',
    category: 'special',
    title: 'Highlight Starter Pack',
    tag: 'STARTER',
    subtitle: 'Guaranteed 95+ rated squad upgrade.',
    cost: 10000,
    minOvr: 95,
    maxOvr: 98,
    oddsText: 'Highlight 72% · Show Time 22% · Legend 6%',
    featuredPlayer: 'Cancelo',
  },
];

export const COIN_TOPUP_PACKS: CoinTopUpPack[] = [
  { id: 'c_100', coins: 100, bonus: 0, priceLabel: 'Free Demo' },
  { id: 'c_300', coins: 300, bonus: 30, badge: '+10%', priceLabel: 'Free Demo' },
  { id: 'c_1050', coins: 1050, bonus: 150, badge: 'POPULAR', priceLabel: 'Free Demo' },
  { id: 'c_2200', coins: 2200, bonus: 400, badge: '+18%', priceLabel: 'Free Demo' },
  { id: 'c_5700', coins: 5700, bonus: 1200, badge: 'HOT', priceLabel: 'Free Demo' },
  { id: 'c_12800', coins: 12800, bonus: 3000, badge: 'BEST VALUE', priceLabel: 'Free Demo' },
];

export const MISSIONS_LIST: MissionDef[] = [
  {
    id: 'm_first_goal',
    title: 'Clinical Finisher',
    description: 'Score 5 total goals in Match or Training.',
    target: 5,
    rewardCoins: 150,
    rewardGp: 15000,
    metric: 'goals',
  },
  {
    id: 'm_top_bin',
    title: 'Top Bin Specialist',
    description: 'Score 2 Top-Corner goals to trigger cannon confetti.',
    target: 2,
    rewardCoins: 300,
    rewardGp: 25000,
    metric: 'topCorners',
  },
  {
    id: 'm_contract',
    title: 'Scout a Star',
    description: 'Sign 1 player from Contracts.',
    target: 1,
    rewardCoins: 200,
    rewardGp: 20000,
    metric: 'contracts',
  },
  {
    id: 'm_upgrade',
    title: 'Training Ground',
    description: 'Level up any player in My Team.',
    target: 1,
    rewardCoins: 150,
    rewardGp: 18000,
    metric: 'upgrades',
  },
  {
    id: 'm_win',
    title: 'Matchday Winner',
    description: 'Win 2 Penalty Shootout matches.',
    target: 2,
    rewardCoins: 400,
    rewardGp: 35000,
    metric: 'wins',
  },
];

export const DAILY_LAP_REWARDS = [
  { step: 1, label: '10,000 GP', coins: 0, gp: 10000 },
  { step: 2, label: '100 Coins', coins: 100, gp: 0 },
  { step: 3, label: '15,000 GP', coins: 0, gp: 15000 },
  { step: 4, label: '150 Coins', coins: 150, gp: 0 },
  { step: 5, label: '25,000 GP', coins: 0, gp: 25000 },
  { step: 6, label: '250 Coins', coins: 250, gp: 0 },
  { step: 7, label: '500 Coins', coins: 500, gp: 50000 },
];

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; saveChance: number; keeperSpeed: number; gpBonus: number }
> = {
  easy: { label: 'Amateur', saveChance: 0.24, keeperSpeed: 520, gpBonus: 6000 },
  medium: { label: 'Professional', saveChance: 0.4, keeperSpeed: 400, gpBonus: 12000 },
  hard: { label: 'Superstar', saveChance: 0.54, keeperSpeed: 310, gpBonus: 20000 },
};

export const STORAGE_KEY = 'efootball_cartoon_hub_v3';

export const DEFAULT_CLUB_STATE: ClubState = {
  clubName: 'Madrid Stars',
  managerName: 'Mohamed',
  playerId: 'EF-2027-4821',
  coins: 2500,
  gp: 185000,
  wins: 1,
  goals: 3,
  topCornersTotal: 1,
  friendMatchesPlayed: 0,
  contractsOpened: 0,
  upgradesDone: 0,
  claimedMissionIds: [],
  dailyClaimedDate: null,
  dailyLapStep: 2,
  dailyLastKickDate: null,
  formation: '5-2-1-2',
  kitId: 'royal',
  stadiumId: 'night',
  ballId: 'classic',
  unlockedBalls: ['classic'],
  roster: INITIAL_ROSTER,
  lineupIds: [
    'p_bono',
    'p_marmoush',
    'p_rudiger',
    'p_vandijk',
    'p_hakimi',
    'p_bellingham',
    'p_mbappe',
    'p_salah',
  ],
  soundEnabled: true,
  sfxVolume: 0.72,
  commentaryLang: 'en',
  commentaryVolume: 0.85,
  crowdEnabled: true,
  graphicsQuality: 'high',
  frameRate: 60,
  pitchShadows: true,
  linkedAccountType: 'none',
  linkedEmail: '',
  difficulty: 'medium',
  showAimGuide: true,
  unreadNotices: 3,
};

export function getMissionMetricValue(state: ClubState, metric: MissionDef['metric']): number {
  switch (metric) {
    case 'goals':
      return state.goals;
    case 'topCorners':
      return state.topCornersTotal;
    case 'contracts':
      return state.contractsOpened;
    case 'upgrades':
      return state.upgradesDone;
    case 'wins':
      return state.wins;
  }
}

export function getClaimableMissionsCount(state: ClubState): number {
  return MISSIONS_LIST.filter(
    (m) => !state.claimedMissionIds.includes(m.id) && getMissionMetricValue(state, m.metric) >= m.target
  ).length;
}

export function calculateCollectiveStrength(state: ClubState): number {
  const starters = state.lineupIds
    .map((id) => state.roster.find((p) => p.id === id))
    .filter((p): p is PlayerCard => Boolean(p));
  if (starters.length === 0) return 2800;
  const sum = starters.reduce((acc, p) => acc + p.ovr, 0);
  return Math.round(sum * 3.98);
}

export function drawPlayerFromPack(packId: Rarity): PlayerCard {
  const roll = Math.random();
  let targetRarity: Rarity = 'standard';

  if (packId === 'standard') {
    targetRarity = roll < 0.08 ? 'legend' : roll < 0.3 ? 'elite' : 'standard';
  } else if (packId === 'gold') {
    targetRarity = roll < 0.14 ? 'legend' : roll < 0.48 ? 'elite' : 'gold';
  } else if (packId === 'elite') {
    targetRarity = roll < 0.35 ? 'legend' : 'elite';
  } else {
    targetRarity = roll < 0.75 ? 'legend' : 'elite';
  }

  let candidates = PACK_POOL.filter((p) => p.rarity === targetRarity);
  if (candidates.length === 0) candidates = PACK_POOL;
  const picked = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    ...picked,
    id: `pack_${picked.name.toLowerCase()}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    level: 1,
  };
}

export function loadClubState(): ClubState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CLUB_STATE;
    const parsed = JSON.parse(raw) as Partial<ClubState>;
    return {
      ...DEFAULT_CLUB_STATE,
      ...parsed,
      roster:
        Array.isArray(parsed.roster) && parsed.roster.length > 0
          ? parsed.roster
          : DEFAULT_CLUB_STATE.roster,
      lineupIds:
        Array.isArray(parsed.lineupIds) && parsed.lineupIds.length === 8
          ? parsed.lineupIds
          : DEFAULT_CLUB_STATE.lineupIds,
      unlockedBalls: Array.isArray(parsed.unlockedBalls)
        ? parsed.unlockedBalls
        : DEFAULT_CLUB_STATE.unlockedBalls,
      claimedMissionIds: Array.isArray(parsed.claimedMissionIds)
        ? parsed.claimedMissionIds
        : [],
    };
  } catch {
    return DEFAULT_CLUB_STATE;
  }
}

export function persistClubState(state: ClubState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}
