import heroBackdropImg from '../assets/images/hero_hunting_backdrop_1797781898251.jpg';
import biomeTemperateImg from '../assets/images/biome_temperate_1797781900023.jpg';
import biomeTundraImg from '../assets/images/biome_tundra_1797781900352.jpg';
import biomeSavannaImg from '../assets/images/biome_savanna_1797781900222.jpg';
import biomeAlpineImg from '../assets/images/biome_alpine_1797781901156.jpg';
import biomeWetlandImg from '../assets/images/biome_wetland_coast_1797781902349.jpg';

export type Lang = 'de' | 'en' | 'fr' | 'es' | 'ru';

export type WeaponType = 'G' | 'S' | 'H' | 'B' | 'A';

export type WeaponAction =
  | 'bolt'
  | 'lever'
  | 'semi'
  | 'break'
  | 'double'
  | 'pump'
  | 'muzzle'
  | 'revolver'
  | 'pistol'
  | 'compound'
  | 'recurve'
  | 'crossbow'
  | 'airgun';

export type BiomeKey = 'f' | 't' | 's' | 'm' | 'c' | 'd' | 'w';

export type AnimalCallId =
  | 'red_deer'
  | 'whitetail'
  | 'brown_bear'
  | 'lion'
  | 'elk'
  | 'wolf'
  | 'bobcat'
  | 'alligator'
  | 'waterfowl'
  | 'moose'
  | 'crocodile'
  | 'tiger'
  | 'beaver'
  | 'jaguar'
  | 'watusi'
  | 'wild_boar'
  | 'custom';

export interface Reserve {
  id: string;
  name: string;
  classes: string; // e.g. "1-6, 9"
  animalClasses?: number[]; // Exact verified classes present on the reserve
  dlcKey: string; // '' = base game
  biome: BiomeKey;
  callId: AnimalCallId;
  regionCode: string;
  isCustom?: boolean;
}

export interface Weapon {
  name: string; // Original game name kept identical across all languages
  type: WeaponType;
  classes: string; // e.g. "4-8"
  dlcKey: string; // '' = base game
  action: WeaponAction;
  isVariant?: boolean;
  baseModel?: string;
}

export interface WeaponPack {
  key: string;
  name: string;
  category: 'pack' | 'reserve_weapon';
}

export const HERO_BACKDROP = heroBackdropImg;

export const BIOME_IMAGES: Record<BiomeKey, string> = {
  f: biomeTemperateImg,
  t: biomeTundraImg,
  s: biomeSavannaImg,
  m: biomeAlpineImg,
  c: biomeWetlandImg,
  d: biomeSavannaImg,
  w: biomeWetlandImg,
};

export const BIOME_TINTS: Record<BiomeKey, string> = {
  f: 'from-emerald-950/35 via-transparent to-black/75',
  t: 'from-sky-950/35 via-transparent to-slate-950/80',
  s: 'from-amber-900/30 via-transparent to-stone-950/80',
  m: 'from-slate-900/30 via-transparent to-zinc-950/80',
  c: 'from-cyan-950/35 via-transparent to-slate-950/80',
  d: 'from-orange-950/45 via-amber-900/20 to-stone-950/85',
  w: 'from-teal-950/40 via-emerald-950/20 to-slate-950/85',
};

export const TYPE_ACCENTS: Record<WeaponType, string> = {
  G: '#4f82c4', // Rifle
  S: '#cc8337', // Shotgun
  H: '#c4514e', // Handgun
  B: '#4da364', // Bow
  A: '#946ac2', // Crossbow
};

export const DEFAULT_OFF_DLCS = ['hpp', 'rap', 'new', 'par', 'mis', 'ran', 'awa', 'rev'];

export const WEAPON_PACKS: WeaponPack[] = [
  { key: 'ass', name: 'Assorted Sidearms', category: 'pack' },
  { key: 'wp1', name: 'Weapon Pack 1', category: 'pack' },
  { key: 'wp2', name: 'Weapon Pack 2', category: 'pack' },
  { key: 'wp3', name: 'Weapon Pack 3', category: 'pack' },
  { key: 'amb', name: 'Ambusher Pack', category: 'pack' },
  { key: 'duck', name: 'Duck and Cover', category: 'pack' },
  { key: 'goose', name: 'Wild Goose Chase Gear', category: 'pack' },
  { key: 'smoke', name: 'Smoking Barrels', category: 'pack' },
  { key: 'hcw', name: 'High Caliber Weapons', category: 'pack' },
  { key: 'mod', name: 'Modern Rifle Pack', category: 'pack' },
  { key: 'rap', name: 'Rapid Hunt Rifle Pack', category: 'pack' },
  { key: 'hc', name: "Hunters' Choice Bolt-Action", category: 'pack' },
  { key: 'hpp', name: 'Hunter Power Pack', category: 'pack' },
  { key: 'hth', name: 'High Tech Hunting Pack', category: 'pack' },
  { key: 'bear', name: 'Bearclaw Bow', category: 'pack' },
  { key: 'pff', name: 'Pump, Flip and Fire Pack', category: 'pack' },
  { key: 'mcw', name: 'Multi-Class Weapon Pack', category: 'pack' },
  { key: 'owp', name: 'Old West Weapon Pack', category: 'pack' },
];

export const BASE_RESERVES: Reserve[] = [
  { id: 'hirschfelden', name: 'Hirschfelden', classes: '1-6, 9', animalClasses: [1, 2, 3, 4, 5, 6, 9], dlcKey: '', biome: 'f', callId: 'red_deer', regionCode: 'DE' },
  { id: 'layton', name: 'Layton Lake', classes: '1-2, 4, 7-8', animalClasses: [1, 2, 4, 7, 8], dlcKey: '', biome: 'f', callId: 'whitetail', regionCode: 'US' },
  { id: 'medved', name: 'Medved-Taiga', classes: '1-3, 5-8', animalClasses: [1, 2, 3, 5, 6, 7, 8], dlcKey: 'med', biome: 't', callId: 'brown_bear', regionCode: 'RU' },
  { id: 'vurhonga', name: 'Vurhonga Savanna', classes: '1-6, 9', animalClasses: [1, 2, 3, 4, 5, 6, 9], dlcKey: 'vur', biome: 's', callId: 'lion', regionCode: 'ZA' },
  { id: 'parque', name: 'Parque Fernando', classes: '1-6, 9', animalClasses: [1, 2, 3, 4, 5, 6, 9], dlcKey: 'par', biome: 'd', callId: 'red_deer', regionCode: 'AR' },
  { id: 'yukon', name: 'Yukon Valley', classes: '1-2, 5-9', animalClasses: [1, 2, 5, 6, 7, 8, 9], dlcKey: 'yuk', biome: 't', callId: 'brown_bear', regionCode: 'US' },
  { id: 'cuatro', name: 'Cuatro Colinas', classes: '1, 3-6', animalClasses: [1, 3, 4, 5, 6], dlcKey: 'cua', biome: 'd', callId: 'wolf', regionCode: 'ES' },
  { id: 'silverridge', name: 'Silver Ridge Peaks', classes: '1, 3-5, 7-9', animalClasses: [1, 3, 4, 5, 7, 8, 9], dlcKey: 'sil', biome: 'm', callId: 'elk', regionCode: 'US' },
  { id: 'teawaroa', name: 'Te Awaroa', classes: '1, 3-6', animalClasses: [1, 3, 4, 5, 6], dlcKey: 'awa', biome: 'm', callId: 'red_deer', regionCode: 'NZ' },
  { id: 'rancho', name: 'Rancho del Arroyo', classes: '1-5', animalClasses: [1, 2, 3, 4, 5], dlcKey: 'ran', biome: 'd', callId: 'bobcat', regionCode: 'MX' },
  { id: 'mississippi', name: 'Mississippi Acres', classes: '1-2, 4-5, 7', animalClasses: [1, 2, 4, 5, 7], dlcKey: 'mis', biome: 'w', callId: 'alligator', regionCode: 'US' },
  { id: 'revontuli', name: 'Revontuli Coast', classes: '1-4, 7-8', animalClasses: [1, 2, 3, 4, 7, 8], dlcKey: 'rev', biome: 'c', callId: 'waterfowl', regionCode: 'FI' },
  { id: 'newengland', name: 'New England Mountains', classes: '1-2, 4, 7-8', animalClasses: [1, 2, 4, 7, 8], dlcKey: 'new', biome: 'm', callId: 'moose', regionCode: 'US' },
  { id: 'emerald', name: 'Emerald Coast Australia', classes: '1-6, 8-9', animalClasses: [1, 2, 3, 4, 5, 6, 8, 9], dlcKey: 'eme', biome: 'c', callId: 'crocodile', regionCode: 'AU' },
  { id: 'sundarpatan', name: 'Sundarpatan Nepal', classes: '1-4, 6, 9', animalClasses: [1, 2, 3, 4, 6, 9], dlcKey: 'sun', biome: 'm', callId: 'tiger', regionCode: 'NP' },
  { id: 'salzwiesen', name: 'Salzwiesen Park', classes: '1-2', animalClasses: [1, 2], dlcKey: 'sal', biome: 'c', callId: 'waterfowl', regionCode: 'DE' },
  { id: 'askiy', name: 'Askiy Ridge Hunting Preserve', classes: '1-9', animalClasses: [1, 2, 3, 4, 5, 6, 7, 8, 9], dlcKey: 'ask', biome: 't', callId: 'beaver', regionCode: 'CA' },
  { id: 'torr', name: 'Tòrr nan Sithean', classes: '1-6', animalClasses: [1, 2, 3, 4, 5, 6], dlcKey: 'tor', biome: 'm', callId: 'red_deer', regionCode: 'GB' },
  { id: 'intisuyu', name: 'Intisuyu (Peru)', classes: '1-7', animalClasses: [1, 2, 3, 4, 5, 6, 7], dlcKey: 'int', biome: 'w', callId: 'jaguar', regionCode: 'PE' },
  { id: 'goodnight', name: 'Goodnight Ranch (Texas)', classes: '1, 3-9', animalClasses: [1, 3, 4, 5, 6, 7, 8, 9], dlcKey: 'gnr', biome: 'd', callId: 'watusi', regionCode: 'US' },
];

export const WEAPONS: Weapon[] = [
  // Base game
  { name: 'Ranger .243', type: 'G', classes: '2-6', dlcKey: '', action: 'bolt' },
  { name: '.270 Huntsman', type: 'G', classes: '4-8', dlcKey: '', action: 'bolt' },
  { name: 'Rangemaster 338', type: 'G', classes: '6-9', dlcKey: '', action: 'break' },
  { name: '7mm Regent Magnum', type: 'G', classes: '5-8', dlcKey: '', action: 'break' },
  { name: '.223 Docent', type: 'G', classes: '1-3', dlcKey: '', action: 'bolt' },
  { name: 'Whitlock Model 86 (.30-30)', type: 'G', classes: '3-6', dlcKey: '', action: 'lever' },
  { name: 'Coachmate Lever (.45-70)', type: 'G', classes: '5-8', dlcKey: '', action: 'lever' },
  { name: 'Caversham Steward 12G', type: 'S', classes: '1-8', dlcKey: '', action: 'double' },
  { name: 'Cacciatore 12G', type: 'S', classes: '1-8', dlcKey: '', action: 'pump' },
  { name: 'Focoso .357', type: 'H', classes: '2-5', dlcKey: '', action: 'revolver' },
  { name: 'Rhino 454', type: 'H', classes: '4-9', dlcKey: '', action: 'revolver' },
  { name: 'Panther .44 Magnum', type: 'H', classes: '3-6', dlcKey: '', action: 'revolver' },
  { name: 'Razorback CB 60', type: 'B', classes: '1-8', dlcKey: '', action: 'compound' },
  { name: 'Hawk Edge CB 70', type: 'B', classes: '1-8', dlcKey: '', action: 'compound' },
  // Assorted Sidearms
  { name: 'Davani 40 (10 mm)', type: 'H', classes: '2-4', dlcKey: 'ass', action: 'pistol' },
  { name: 'R.Cuomo .243', type: 'H', classes: '2-6', dlcKey: 'ass', action: 'break' },
  { name: 'Rolleston .45 Colt', type: 'H', classes: '2-4', dlcKey: 'ass', action: 'revolver' },
  // Weapon Pack 1
  { name: 'Virant .22LR', type: 'G', classes: '1-2', dlcKey: 'wp1', action: 'semi' },
  { name: 'Houyi Recurve', type: 'B', classes: '1-8', dlcKey: 'wp1', action: 'recurve' },
  { name: 'CrossPoint CB 165', type: 'A', classes: '1-9', dlcKey: 'wp1', action: 'crossbow' },
  // Weapon Pack 2
  { name: 'Mangiafico 410/45 Colt', type: 'H', classes: '1-4', dlcKey: 'wp2', action: 'revolver' },
  { name: 'Grelck Drilling', type: 'S', classes: '1-8', dlcKey: 'wp2', action: 'double' },
  { name: 'Solokhin MN1890', type: 'G', classes: '4-7', dlcKey: 'wp2', action: 'bolt' },
  // Weapon Pack 3
  { name: 'Andersson .22LR', type: 'H', classes: '1-2', dlcKey: 'wp3', action: 'pistol' },
  { name: 'Eckers .30-06', type: 'G', classes: '4-8', dlcKey: 'wp3', action: 'bolt' },
  { name: 'Vasquez Cyclone .45 (Luft)', type: 'G', classes: '2-4', dlcKey: 'wp3', action: 'airgun' },
  // Duck & Goose
  { name: 'Nordin 20SA', type: 'S', classes: '1-6', dlcKey: 'duck', action: 'semi' },
  { name: 'Strecker SxS 20G', type: 'S', classes: '1-6', dlcKey: 'goose', action: 'double' },
  // Smoking Barrels
  { name: 'Miller Model 1891 (10G)', type: 'S', classes: '1-8', dlcKey: 'smoke', action: 'lever' },
  { name: 'M1 Iwaniec', type: 'G', classes: '4-8', dlcKey: 'smoke', action: 'semi' },
  { name: 'Hudzik .50 Caplock', type: 'G', classes: '4-8', dlcKey: 'smoke', action: 'muzzle' },
  // High Caliber
  { name: 'Strandberg 10SA', type: 'S', classes: '1-8', dlcKey: 'hcw', action: 'semi' },
  { name: 'Arzyna .300 Mag', type: 'G', classes: '6-9', dlcKey: 'hcw', action: 'semi' },
  { name: 'Jernberg .45-70 (Contender)', type: 'H', classes: '5-8', dlcKey: 'hcw', action: 'break' },
  // Ambusher Pack
  { name: 'Moradi Model 1894', type: 'G', classes: '3-8', dlcKey: 'amb', action: 'lever' },
  { name: 'Stenberg Takedown Recurve', type: 'B', classes: '1-8', dlcKey: 'amb', action: 'recurve' },
  // Modern Rifle Pack
  { name: 'Zarza-10 .308', type: 'G', classes: '4-8', dlcKey: 'mod', action: 'semi' },
  { name: 'Zarza-15 .223', type: 'G', classes: '1-3', dlcKey: 'mod', action: 'semi' },
  { name: 'Zarza-15 .22LR', type: 'G', classes: '1-2', dlcKey: 'mod', action: 'semi' },
  // Rapid Hunt Rifle Pack
  { name: 'Perry .308', type: 'G', classes: '4-8', dlcKey: 'rap', action: 'semi' },
  { name: 'Quist Reaper 7.62x39', type: 'G', classes: '2-4', dlcKey: 'rap', action: 'semi' },
  { name: 'Hansson .30-06', type: 'G', classes: '4-8', dlcKey: 'rap', action: 'semi' },
  // Hunters' Choice Bolt-Action
  { name: 'Vallgarda .375', type: 'G', classes: '7-9', dlcKey: 'hc', action: 'bolt' },
  { name: 'Fors Elite .300', type: 'G', classes: '2-5', dlcKey: 'hc', action: 'bolt' },
  { name: 'Johansson .450', type: 'G', classes: '5-8', dlcKey: 'hc', action: 'bolt' },
  // Hunter Power Pack
  { name: 'Olsson Model 23', type: 'G', classes: '4-8', dlcKey: 'hpp', action: 'bolt' },
  { name: 'Malmer 7mm Magnum', type: 'G', classes: '5-8', dlcKey: 'hpp', action: 'bolt' },
  { name: 'Tsurugi LRR .338', type: 'G', classes: '6-9', dlcKey: 'hpp', action: 'bolt' },
  // High Tech & Bearclaw
  { name: 'Koter CB 65', type: 'B', classes: '1-8', dlcKey: 'hth', action: 'compound' },
  { name: 'Bearclaw CB 60', type: 'B', classes: '1-8', dlcKey: 'bear', action: 'compound' },
  // Reserve-specific weapons
  { name: 'King 470DB', type: 'G', classes: '7-9', dlcKey: 'vur', action: 'double' },
  { name: 'Alexander Longbow', type: 'B', classes: '1-8', dlcKey: 'sil', action: 'recurve' },
  { name: 'Mårtensson 6.5mm', type: 'G', classes: '3-6', dlcKey: 'cua', action: 'bolt' },
  { name: 'F.L. Sporter .303', type: 'G', classes: '4-7', dlcKey: 'awa', action: 'bolt' },
  { name: 'Couso Model 1897', type: 'S', classes: '1-6', dlcKey: 'ran', action: 'pump' },
  { name: 'Kullman .22H', type: 'G', classes: '1-3', dlcKey: 'mis', action: 'bolt' },
  { name: '.300 Canning Magnum', type: 'G', classes: '6-9', dlcKey: 'yuk', action: 'bolt' },
  { name: 'Curman .50 Inline', type: 'G', classes: '4-8', dlcKey: 'new', action: 'muzzle' },
  { name: 'Zagan Varminter .22-250', type: 'G', classes: '1-4', dlcKey: 'eme', action: 'bolt' },
  { name: 'Gandhare .577/450', type: 'G', classes: '7-9', dlcKey: 'sun', action: 'break' },
  { name: 'Gopi 10G Grand', type: 'S', classes: '1-9', dlcKey: 'sal', action: 'break' },
  { name: 'Laperriere Outrider .30-30', type: 'G', classes: '2-6', dlcKey: 'ask', action: 'lever' },
  { name: 'Benelhag 12G', type: 'S', classes: '1-8', dlcKey: 'tor', action: 'semi' },
  // Pump, Flip and Fire Pack
  { name: 'Anantha Action .22 Mag', type: 'G', classes: '1-2', dlcKey: 'pff', action: 'lever' },
  { name: 'Frost .257', type: 'G', classes: '2-6', dlcKey: 'pff', action: 'pump' },
  { name: 'Giddings SSC .410 Coyote', type: 'S', classes: '1-5', dlcKey: 'pff', action: 'break' },
  // Multi-Class Weapon Pack
  { name: 'Alis Precision Shot .25-06', type: 'G', classes: '2-7', dlcKey: 'mcw', action: 'bolt' },
  { name: 'Joneros .17HMR', type: 'G', classes: '1-2', dlcKey: 'mcw', action: 'bolt' },
  { name: 'Richardsson .500', type: 'G', classes: '8-9', dlcKey: 'mcw', action: 'bolt' },
  { name: 'Cassidy Combination Shotgun', type: 'S', classes: '1-8', dlcKey: 'mcw', action: 'double' },
  // Old West Weapon Pack
  { name: 'HWEEN .45-90 Buffalo', type: 'G', classes: '4-9', dlcKey: 'owp', action: 'break' },
  { name: 'Humphrey 10G Coach Gun', type: 'S', classes: '1-9', dlcKey: 'owp', action: 'double' },
  { name: 'Maijo .44-40 Special', type: 'H', classes: '2-5', dlcKey: 'owp', action: 'revolver' },
  // Intisuyu weapon
  { name: 'Dahler Reverse Draw CB-150', type: 'A', classes: '1-7', dlcKey: 'int', action: 'crossbow' },
  // Verified Free, Mission & Named Cosmetic Variants (Stand 21.12.2026)
  { name: 'Sundberg 454', type: 'H', classes: '4-9', dlcKey: '', action: 'revolver', isVariant: true, baseModel: 'Rhino 454' },
  { name: '7mm Empress Magnum', type: 'G', classes: '5-8', dlcKey: '', action: 'break', isVariant: true, baseModel: '7mm Regent Magnum' },
  { name: 'Caversham Steward 12G Gamekeeper', type: 'S', classes: '1-8', dlcKey: '', action: 'double', isVariant: true, baseModel: 'Caversham Steward 12G' },
  { name: "Grankin's Shotgun", type: 'S', classes: '1-8', dlcKey: 'med', action: 'double', isVariant: true, baseModel: 'Caversham Steward 12G' },
  { name: 'King 470DB Apex', type: 'G', classes: '7-9', dlcKey: 'vur', action: 'double', isVariant: true, baseModel: 'King 470DB' },
  { name: '.300 Canning Magnum Marches', type: 'G', classes: '6-9', dlcKey: 'yuk', action: 'bolt', isVariant: true, baseModel: '.300 Canning Magnum' },
  { name: 'Mårtensson 6.5mm Rayo', type: 'G', classes: '3-6', dlcKey: 'cua', action: 'bolt', isVariant: true, baseModel: 'Mårtensson 6.5mm' },
  { name: 'Mårtensson 6.5mm Lightning', type: 'G', classes: '3-6', dlcKey: 'cua', action: 'bolt', isVariant: true, baseModel: 'Mårtensson 6.5mm' },
  { name: 'F.L. Sporter .303 Laminated', type: 'G', classes: '4-7', dlcKey: 'awa', action: 'bolt', isVariant: true, baseModel: 'F.L. Sporter .303' },
  { name: 'F.L. Sporter .303 Polymer', type: 'G', classes: '4-7', dlcKey: 'awa', action: 'bolt', isVariant: true, baseModel: 'F.L. Sporter .303' },
  { name: 'Solokhin MN1890 Defense Line', type: 'G', classes: '4-7', dlcKey: 'wp2', action: 'bolt', isVariant: true, baseModel: 'Solokhin MN1890' },
  { name: 'Solokhin MN1890 Frontline', type: 'G', classes: '4-7', dlcKey: 'wp2', action: 'bolt', isVariant: true, baseModel: 'Solokhin MN1890' },
  { name: 'M1 Iwaniec Collection', type: 'G', classes: '4-8', dlcKey: 'smoke', action: 'semi', isVariant: true, baseModel: 'M1 Iwaniec' },
  { name: 'M1 Iwaniec Reserve', type: 'G', classes: '4-8', dlcKey: 'smoke', action: 'semi', isVariant: true, baseModel: 'M1 Iwaniec' },
  { name: 'Hudzik .50 Caplock Luna', type: 'G', classes: '4-8', dlcKey: 'smoke', action: 'muzzle', isVariant: true, baseModel: 'Hudzik .50 Caplock' },
  { name: 'Hudzik .50 Caplock Sol', type: 'G', classes: '4-8', dlcKey: 'smoke', action: 'muzzle', isVariant: true, baseModel: 'Hudzik .50 Caplock' },
  { name: 'Miller Model 1891 Deputy', type: 'S', classes: '1-8', dlcKey: 'smoke', action: 'lever', isVariant: true, baseModel: 'Miller Model 1891 (10G)' },
  { name: 'Miller Model 1891 Sheriff', type: 'S', classes: '1-8', dlcKey: 'smoke', action: 'lever', isVariant: true, baseModel: 'Miller Model 1891 (10G)' },
  { name: 'ZARZA-10 .308 Stalker', type: 'G', classes: '4-8', dlcKey: 'mod', action: 'semi', isVariant: true, baseModel: 'Zarza-10 .308' },
  { name: 'ZARZA-15 .223 Ambusher', type: 'G', classes: '1-3', dlcKey: 'mod', action: 'semi', isVariant: true, baseModel: 'Zarza-15 .223' },
  { name: 'ZARZA-15 .22LR Predator', type: 'G', classes: '1-2', dlcKey: 'mod', action: 'semi', isVariant: true, baseModel: 'Zarza-15 .22LR' },
  { name: 'R.Cuomo .243 Champion', type: 'H', classes: '2-6', dlcKey: 'ass', action: 'break', isVariant: true, baseModel: 'R.Cuomo .243' },
  { name: 'Rolleston .45 Frontier', type: 'H', classes: '2-4', dlcKey: 'ass', action: 'revolver', isVariant: true, baseModel: 'Rolleston .45 Colt' },
  { name: 'Davani 10mm G4LS', type: 'H', classes: '2-4', dlcKey: 'ass', action: 'pistol', isVariant: true, baseModel: 'Davani 40 (10 mm)' },
  { name: 'Virant .22LR Klasika', type: 'G', classes: '1-2', dlcKey: 'wp1', action: 'semi', isVariant: true, baseModel: 'Virant .22LR' },
  { name: 'Houyi Recurve Hidden Dragon', type: 'B', classes: '1-8', dlcKey: 'wp1', action: 'recurve', isVariant: true, baseModel: 'Houyi Recurve' },
  { name: 'Houyi Recurve Moonlight', type: 'B', classes: '1-8', dlcKey: 'wp1', action: 'recurve', isVariant: true, baseModel: 'Houyi Recurve' },
  { name: 'Houyi Recurve Snakeskin', type: 'B', classes: '1-8', dlcKey: 'wp1', action: 'recurve', isVariant: true, baseModel: 'Houyi Recurve' },
  { name: 'CrossPoint CB-165 Arctic', type: 'A', classes: '1-9', dlcKey: 'wp1', action: 'crossbow', isVariant: true, baseModel: 'CrossPoint CB 165' },
  { name: 'CrossPoint CB-165 Dark Star', type: 'A', classes: '1-9', dlcKey: 'wp1', action: 'crossbow', isVariant: true, baseModel: 'CrossPoint CB 165' },
  { name: 'CrossPoint CB-165 Warden', type: 'A', classes: '1-9', dlcKey: 'wp1', action: 'crossbow', isVariant: true, baseModel: 'CrossPoint CB 165' },
  { name: 'Mangiafico 410/45 Muertos', type: 'H', classes: '1-4', dlcKey: 'wp2', action: 'revolver', isVariant: true, baseModel: 'Mangiafico 410/45 Colt' },
  { name: 'Mangiafico 410/45 Polished Steel', type: 'H', classes: '1-4', dlcKey: 'wp2', action: 'revolver', isVariant: true, baseModel: 'Mangiafico 410/45 Colt' },
  { name: 'Grelck Drilling Carbon Fiber', type: 'S', classes: '1-8', dlcKey: 'wp2', action: 'double', isVariant: true, baseModel: 'Grelck Drilling' },
  { name: 'Grelck Drilling Select', type: 'S', classes: '1-8', dlcKey: 'wp2', action: 'double', isVariant: true, baseModel: 'Grelck Drilling' },
  { name: 'Andersson .22LR Defender', type: 'H', classes: '1-2', dlcKey: 'wp3', action: 'pistol', isVariant: true, baseModel: 'Andersson .22LR' },
  { name: 'Andersson .22LR Marksman', type: 'H', classes: '1-2', dlcKey: 'wp3', action: 'pistol', isVariant: true, baseModel: 'Andersson .22LR' },
  { name: 'Eckers .30-06 Elegance', type: 'G', classes: '4-8', dlcKey: 'wp3', action: 'bolt', isVariant: true, baseModel: 'Eckers .30-06' },
  { name: 'Eckers .30-06 Eminence', type: 'G', classes: '4-8', dlcKey: 'wp3', action: 'bolt', isVariant: true, baseModel: 'Eckers .30-06' },
  { name: 'Nordin 20SA Artisan', type: 'S', classes: '1-6', dlcKey: 'duck', action: 'semi', isVariant: true, baseModel: 'Nordin 20SA' },
  { name: 'Nordin 20SA Clandestine', type: 'S', classes: '1-6', dlcKey: 'duck', action: 'semi', isVariant: true, baseModel: 'Nordin 20SA' },
  { name: 'Strecker SxS 20G Fiona', type: 'S', classes: '1-6', dlcKey: 'goose', action: 'double', isVariant: true, baseModel: 'Strecker SxS 20G' },
  { name: 'Strecker SxS 20G Hazel', type: 'S', classes: '1-6', dlcKey: 'goose', action: 'double', isVariant: true, baseModel: 'Strecker SxS 20G' },
  { name: 'Strecker SxS 20G Raven', type: 'S', classes: '1-6', dlcKey: 'goose', action: 'double', isVariant: true, baseModel: 'Strecker SxS 20G' },
  { name: 'Koter CB-65 Hephaestus', type: 'B', classes: '1-8', dlcKey: 'hth', action: 'compound', isVariant: true, baseModel: 'Koter CB 65' },
  { name: 'Alexander Longbow Ash', type: 'B', classes: '1-8', dlcKey: 'sil', action: 'recurve', isVariant: true, baseModel: 'Alexander Longbow' },
  { name: 'Alexander Longbow Rough', type: 'B', classes: '1-8', dlcKey: 'sil', action: 'recurve', isVariant: true, baseModel: 'Alexander Longbow' },
  { name: 'Couso Model 1897 Ranchero', type: 'S', classes: '1-6', dlcKey: 'ran', action: 'pump', isVariant: true, baseModel: 'Couso Model 1897' },
  { name: 'Couso Model 1897 Soldado', type: 'S', classes: '1-6', dlcKey: 'ran', action: 'pump', isVariant: true, baseModel: 'Couso Model 1897' },
  { name: 'Kullman .22H Hornet', type: 'G', classes: '1-3', dlcKey: 'mis', action: 'bolt', isVariant: true, baseModel: 'Kullman .22H' },
  { name: 'Kullman .22H Yellowjacket', type: 'G', classes: '1-3', dlcKey: 'mis', action: 'bolt', isVariant: true, baseModel: 'Kullman .22H' },
];

export const slugify = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export const legacySlugify = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]/g, '');

export const parseRange = (range: string): [number, number] => {
  const [a, b] = range.split('-').map(Number);
  return [Number.isFinite(a) ? a : 1, Number.isFinite(b) ? b : a || 9];
};

export const getClassesFromRange = (range: string): number[] => {
  const [a, b] = parseRange(range);
  const out: number[] = [];
  for (let i = a; i <= b; i++) out.push(i);
  return out;
};

/**
 * Parses flexible class specifications like "1-8", "1,3,4,6,9", or "1-6, 9"
 * into a sorted unique list of animal classes (1..9). Returns null if invalid.
 */
export const parseClassSpec = (spec: string): number[] | null => {
  const cleaned = spec.replace(/[–—]/g, '-').trim();
  if (!cleaned) return null;
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const set = new Set<number>();
  for (const part of parts) {
    if (/^[1-9]$/.test(part)) {
      set.add(Number(part));
    } else if (/^[1-9]\s*-\s*[1-9]$/.test(part)) {
      const [a, b] = part.split('-').map((n) => Number(n.trim()));
      if (a > b) return null;
      for (let i = a; i <= b; i++) set.add(i);
    } else {
      return null;
    }
  }
  const result = Array.from(set).sort((x, y) => x - y);
  return result.length > 0 ? result : null;
};

/**
 * Formats a sorted class array into a compact human-readable label (e.g. "1–6, 9").
 */
export const formatClassList = (classes: number[]): string => {
  const sorted = Array.from(new Set(classes)).sort((a, b) => a - b);
  if (sorted.length === 0) return '—';
  const segments: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    if (cur === prev + 1) {
      prev = cur;
      continue;
    }
    segments.push(start === prev ? `${start}` : `${start}–${prev}`);
    start = cur;
    prev = cur;
  }
  segments.push(start === prev ? `${start}` : `${start}–${prev}`);
  return segments.join(', ');
};

/**
 * Returns the exact animal classes that actually exist on a reserve.
 */
export const getReserveClasses = (reserve: Reserve): number[] => {
  if (Array.isArray(reserve.animalClasses) && reserve.animalClasses.length > 0) {
    return Array.from(new Set(reserve.animalClasses)).sort((a, b) => a - b);
  }
  return parseClassSpec(reserve.classes) || getClassesFromRange(reserve.classes);
};

export const weaponCoversClass = (w: Weapon, c: number): boolean => {
  const [a, b] = parseRange(w.classes);
  return c >= a && c <= b;
};

export const getWikiSearchUrl = (name: string): string =>
  `https://thehuntercotw.fandom.com/wiki/Special:Search?query=${encodeURIComponent(name)}`;

/**
 * Picks the BEST weapon slot index to REPLACE when a drawn loadout misses a reserve class.
 * Goal: replace a weapon that leaves as many already-covered reserve classes intact as possible
 * (ideally 0 newly-uncovered classes), preferring weapons that weren't already replaced and
 * favoring smaller/more redundant spans so the player's loadout stays strong and exactly size N.
 */
export function findBestReplacementIndex(
  weapons: Weapon[],
  reserveClasses: number[],
  targetClass: number,
  candidatePool: Weapon[],
  alreadyReplacedIndices: Set<number>
): number {
  if (weapons.length === 0) return -1;

  // For each slot, compute how many reserve classes would LOSE coverage if that weapon is removed
  let bestIdx = 0;
  let bestScore = Infinity;

  for (let i = 0; i < weapons.length; i++) {
    const others = weapons.filter((_, idx) => idx !== i);
    const coveredByOthers = new Set<number>();
    others.forEach((w) => {
      reserveClasses.forEach((c) => {
        if (weaponCoversClass(w, c)) coveredByOthers.add(c);
      });
    });

    // Check if removing weapon[i] breaks any currently-covered class
    const brokenCount = reserveClasses.filter((c) => {
      const coveredNow = weaponCoversClass(weapons[i], c) || coveredByOthers.has(c);
      return coveredNow && !coveredByOthers.has(c);
    }).length;

    // Also bonus if candidatePool has a weapon that covers BOTH targetClass AND any broken class
    const brokenClasses = reserveClasses.filter(
      (c) => weaponCoversClass(weapons[i], c) && !coveredByOthers.has(c)
    );
    const canFixAll = candidatePool.some(
      (cand) =>
        weaponCoversClass(cand, targetClass) &&
        brokenClasses.every((bc) => weaponCoversClass(cand, bc))
    );

    const span = getClassesFromRange(weapons[i].classes).length;
    const isAlreadyReplaced = alreadyReplacedIndices.has(i) ? 1 : 0;

    // Lower score = better slot to replace
    // Priority: 1. don't re-replace already replaced slot, 2. prefer zero broken classes (or fixable), 3. smaller class span
    const effectiveBroken = canFixAll ? brokenCount * 0.25 : brokenCount * 10;
    const score = isAlreadyReplaced * 1000 + effectiveBroken * 100 + span;

    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx;
}

/**
 * Filter candidate pool to prefer weapons that cover the missing class AND as many other
 * currently-uncovered classes as possible (so replacement converges smoothly without looping).
 */
export function getSmartReplacementPool(
  pool: Weapon[],
  missingClasses: number[],
  replacedWeapon: Weapon | undefined,
  remainingWeapons: Weapon[],
  reserveClasses: number[]
): Weapon[] {
  const target = missingClasses[0];
  const covering = pool.filter((w) => weaponCoversClass(w, target));
  if (covering.length === 0) return [];

  // Classes uniquely covered by replacedWeapon that we'd ideally preserve
  const coveredByRemaining = new Set<number>();
  remainingWeapons.forEach((w) => {
    reserveClasses.forEach((c) => {
      if (weaponCoversClass(w, c)) coveredByRemaining.add(c);
    });
  });

  const mustKeep = replacedWeapon
    ? reserveClasses.filter(
        (c) => weaponCoversClass(replacedWeapon, c) && !coveredByRemaining.has(c)
      )
    : [];

  // Score each candidate by how many mustKeep + missingClasses it covers
  const scored = covering.map((w) => {
    const keepHits = mustKeep.filter((c) => weaponCoversClass(w, c)).length;
    const missHits = missingClasses.filter((c) => weaponCoversClass(w, c)).length;
    return { w, score: keepHits * 3 + missHits };
  });

  const maxScore = Math.max(...scored.map((s) => s.score));
  // Keep top-tier matches (maxScore or maxScore - 1 if only 1 exact match) for exciting wheel variety
  const topPool = scored.filter((s) => s.score >= maxScore).map((s) => s.w);
  if (topPool.length >= 2) return topPool;
  return scored.filter((s) => s.score >= Math.max(1, maxScore - 1)).map((s) => s.w);
}

export interface KillAnimal {
  id: string;
  animalClass: number;
  hasGreatOne: boolean;
  reserves: string;
  names: Record<Lang, string>;
}

export const KILL_ANIMALS: KillAnimal[] = [
  { id: 'whitetail', animalClass: 4, hasGreatOne: true, reserves: 'Layton, Rancho, Mississippi', names: { de: 'Weißwedelhirsch', en: 'Whitetail Deer', fr: 'Cerf de Virginie', es: 'Ciervo cola blanca', ru: 'Белохвостый олень' } },
  { id: 'red_deer', animalClass: 6, hasGreatOne: true, reserves: 'Hirschfelden, Te Awaroa, Cuatro', names: { de: 'Rothirsch', en: 'Red Deer', fr: 'Cerf élaphe', es: 'Ciervo rojo', ru: 'Благородный олень' } },
  { id: 'fallow_deer', animalClass: 4, hasGreatOne: true, reserves: 'Hirschfelden, Te Awaroa, Emerald', names: { de: 'Damhirsch', en: 'Fallow Deer', fr: 'Daim européen', es: 'Gamo europeo', ru: 'Европейская лань' } },
  { id: 'black_bear', animalClass: 7, hasGreatOne: true, reserves: 'Layton, Silver Ridge, Mississippi', names: { de: 'Schwarzbär', en: 'Black Bear', fr: 'Ours noir', es: 'Oso negro', ru: 'Чёрный медведь (Барибал)' } },
  { id: 'moose', animalClass: 8, hasGreatOne: true, reserves: 'Layton, Medved, Yukon, Revontuli', names: { de: 'Elch', en: 'Moose', fr: 'Élan', es: 'Alce', ru: 'Лось' } },
  { id: 'red_fox', animalClass: 2, hasGreatOne: true, reserves: 'Hirschfelden, Yukon, Emerald', names: { de: 'Rotfuchs', en: 'Red Fox', fr: 'Renard roux', es: 'Zorro rojo', ru: 'Рыжая лисица' } },
  { id: 'pheasant', animalClass: 1, hasGreatOne: true, reserves: 'Hirschfelden, Cuatro, Rancho', names: { de: 'Jagdfasan', en: 'Ring-Necked Pheasant', fr: 'Faisan de Colchide', es: 'Faisán común', ru: 'Обыкновенный фазан' } },
  { id: 'wild_boar', animalClass: 5, hasGreatOne: true, reserves: 'Hirschfelden, Medved, Cuatro', names: { de: 'Wildschwein', en: 'Wild Boar', fr: 'Sanglier', es: 'Jabalí', ru: 'Кабан' } },
  { id: 'roe_deer', animalClass: 3, hasGreatOne: true, reserves: 'Hirschfelden, Cuatro Colinas', names: { de: 'Reh', en: 'Roe Deer', fr: 'Chevreuil', es: 'Corzo', ru: 'Косуля' } },
  { id: 'mule_deer', animalClass: 5, hasGreatOne: true, reserves: 'Parque, Silver Ridge, Rancho', names: { de: 'Maultierhirsch', en: 'Mule Deer', fr: 'Cerf mulet', es: 'Ciervo mulo', ru: 'Чернохвостый олень' } },
  { id: 'gray_wolf', animalClass: 5, hasGreatOne: true, reserves: 'Yukon Valley, Medved-Taiga', names: { de: 'Grauwolf', en: 'Gray Wolf', fr: 'Loup gris', es: 'Lobo gris', ru: 'Серый волк' } },
  { id: 'european_bison', animalClass: 9, hasGreatOne: false, reserves: 'Hirschfelden', names: { de: 'Wisent (Europ. Bison)', en: 'European Bison', fr: 'Bison d’Europe', es: 'Bisonte europeo', ru: 'Европейский зубр' } },
  { id: 'plains_bison', animalClass: 9, hasGreatOne: false, reserves: 'Yukon, Silver Ridge Peaks', names: { de: 'Präriebison', en: 'Plains Bison', fr: 'Bison des plaines', es: 'Bisonte americano', ru: 'Степной бизон' } },
  { id: 'brown_bear', animalClass: 7, hasGreatOne: false, reserves: 'Medved-Taiga, Revontuli', names: { de: 'Braunbär', en: 'Eurasian Brown Bear', fr: 'Ours brun', es: 'Oso pardo', ru: 'Бурый медведь' } },
  { id: 'grizzly', animalClass: 7, hasGreatOne: false, reserves: 'Yukon Valley', names: { de: 'Grizzlybär', en: 'Grizzly Bear', fr: 'Grizzly', es: 'Oso grizzly', ru: 'Гризли' } },
  { id: 'lion', animalClass: 9, hasGreatOne: false, reserves: 'Vurhonga Savanna', names: { de: 'Löwe', en: 'Lion', fr: 'Lion', es: 'León', ru: 'Лев' } },
  { id: 'bengal_tiger', animalClass: 9, hasGreatOne: false, reserves: 'Sundarpatan Nepal', names: { de: 'Bengalischer Tiger', en: 'Bengal Tiger', fr: 'Tigre du Bengale', es: 'Tigre de Bengala', ru: 'Бенгальский тигр' } },
  { id: 'saltwater_croc', animalClass: 8, hasGreatOne: false, reserves: 'Emerald Coast Australia', names: { de: 'Leistenkrokodil', en: 'Saltwater Crocodile', fr: 'Crocodile marin', es: 'Cocodrilo marino', ru: 'Гребнистый крокодил' } },
  { id: 'rocky_elk', animalClass: 7, hasGreatOne: false, reserves: 'Silver Ridge Peaks', names: { de: 'Wapiti (Rocky Mountain)', en: 'Rocky Mountain Elk', fr: 'Wapiti des Rocheuses', es: 'Wapití', ru: 'Вапити Скалистых гор' } },
  { id: 'canada_goose', animalClass: 1, hasGreatOne: false, reserves: 'Hirschfelden, Revontuli', names: { de: 'Kanadagans', en: 'Canada Goose', fr: 'Bernache du Canada', es: 'Barnacla canadiense', ru: 'Канадская казарка' } },
  { id: 'snow_leopard', animalClass: 6, hasGreatOne: false, reserves: 'Sundarpatan Nepal', names: { de: 'Schneeleopard', en: 'Snow Leopard', fr: 'Léopard des neiges', es: 'Leopardo de las nieves', ru: 'Снежный барс (Ирбис)' } },
  { id: 'barasingha', animalClass: 6, hasGreatOne: false, reserves: 'Sundarpatan Nepal', names: { de: 'Barasingha (Zackenhirsch)', en: 'Barasingha (Swamp Deer)', fr: 'Barasingha (Cerf des marais)', es: 'Barasingha (Ciervo de los pantanos)', ru: 'Барасинга' } },
  { id: 'chamois', animalClass: 3, hasGreatOne: false, reserves: 'Te Awaroa', names: { de: 'Gämse', en: 'Chamois', fr: 'Chamois', es: 'Rebeco (Gamuza)', ru: 'Серна' } },
  { id: 'wild_yak', animalClass: 9, hasGreatOne: false, reserves: 'Sundarpatan Nepal', names: { de: 'Wilder Yak', en: 'Wild Yak', fr: 'Yak sauvage', es: 'Yak salvaje', ru: 'Дикий як' } },
  { id: 'blackbuck', animalClass: 3, hasGreatOne: false, reserves: 'Parque Fernando, Rancho del Arroyo, Goodnight Ranch', names: { de: 'Hirschziegenantilope (Blackbuck)', en: 'Blackbuck', fr: 'Antilope cervicapre', es: 'Antílope negro', ru: 'Гарна (Антилопа)' } },
  { id: 'scimitar_oryx', animalClass: 6, hasGreatOne: true, reserves: 'Goodnight Ranch (Texas)', names: { de: 'Säbelantilope', en: 'Scimitar-Horned Oryx', fr: 'Oryx dammah', es: 'Órice de cuernos de cimitarra', ru: 'Сахарский орикс' } },
];

