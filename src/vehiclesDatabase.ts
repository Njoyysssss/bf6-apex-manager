/**
 * Battlefield 6 — Best Vehicle Builds, Keybinds & Settings
 * Builds: bftactics.com/vehicle-builds (updated 08-19-2026)
 * Settings/Keybinds: community meta (Dexerto, keymap, pilot guides)
 */

export type VehicleCategory =
  | 'Main Battle Tank'
  | 'IFV'
  | 'Anti-Air'
  | 'Attack Helicopter'
  | 'Scout Helicopter'
  | 'Transport Helicopter'
  | 'Attack Jet'
  | 'Fighter Jet'
  | 'Multirole / Interceptor'
  | 'Transport / Light'
  | 'Patrol Boat';

export interface VehicleBuild {
  name: string;
  category: VehicleCategory;
  variants: string;
  tier: 'S' | 'A';
  slots: Record<string, string>;
  idealClass: string;
  tips: string[];
}

export const VEHICLE_BUILDS: VehicleBuild[] = [
  {
    name: 'Main Battle Tank',
    category: 'Main Battle Tank',
    variants: 'LEO A4 & M1A2 SEPV3',
    tier: 'S',
    slots: {
      PRIMARY: 'High Explosive',
      SECONDARY: 'Coaxial LMG',
      'ALTERNATE AMMO': 'Aim-Guided',
      'UPGRADE 1': 'Reinforced Plating',
      'EQUIPMENT 1': 'Projectile Intercept',
      'GUNNER W1': 'Light Machine Gun',
      'GUNNER W2': 'Countermeasures',
    },
    idealClass: 'Engineer',
    tips: [
      'Protect rear and sides — front is strongest armor.',
      'Do not push without team support; Engineers will flank.',
      'Switch to Aim-Guided vs vehicles, HE vs infantry.',
      'Shield your repair Engineers.',
    ],
  },
  {
    name: 'Infantry Fighting Vehicle',
    category: 'IFV',
    variants: 'STRF 09 A4 & M3A3 Bradley',
    tier: 'S',
    slots: {
      PRIMARY: 'High Explosive',
      SECONDARY: 'Aim-Guided',
      'UPGRADE 1': 'Reinforced Plating',
      'EQUIPMENT 1': 'Thermal-Blocking',
      'EQUIPMENT 2': 'Threat Detector',
      'GUNNER E1': 'Smoke Wall',
      'GUNNER W1': 'Light Machine Gun',
      'GUNNER W2': 'Target Designator',
    },
    idealClass: 'Engineer',
    tips: [
      'More agile than MBT — create space for infantry.',
      'Hold crouch to crawl over mines without triggering.',
      'Avoid overextending; same flanking rules as tanks.',
    ],
  },
  {
    name: 'Mobile Anti-Air',
    category: 'Anti-Air',
    variants: 'GE-26 & Cheetah 1A2',
    tier: 'S',
    slots: {
      PRIMARY: 'High-Velocity',
      SECONDARY: 'Laser-Guided',
      'UPGRADE 1': 'Enhanced Loading',
      'UPGRADE 2': 'Radar System',
      'EQUIPMENT 1': 'Thermal-Blocking',
    },
    idealClass: 'Engineer',
    tips: [
      'Stay near teammates — easy prey for tanks and Engineers.',
      'Position for maximum pressure on enemy air.',
      'Use radar + thermal blocking for survivability.',
    ],
  },
  {
    name: 'Attack Helicopter',
    category: 'Attack Helicopter',
    variants: 'Panthera KHT & M77E Falchion',
    tier: 'S',
    slots: {
      PRIMARY: 'Heavy Rockets',
      SECONDARY: 'Aim-Guided',
      'UPGRADE 1': 'Improved Armor',
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Emergency Repair',
      'GUNNER W1': 'Autocannon',
      'GUNNER W2': 'Lock/Aim-Guided',
    },
    idealClass: 'Engineer',
    tips: [
      'Always plan an escape route before committing flares.',
      'Practice guiding Aim-Guided missiles while flying.',
      'Fly low and fast when flares are down — breaks lock.',
      'Coordinate with gunner for maximum impact.',
    ],
  },
  {
    name: 'Scout Helicopter',
    category: 'Scout Helicopter',
    variants: 'MH-350 & AH-6 Little Bird',
    tier: 'S',
    slots: {
      PRIMARY: 'Heavy Rotary MG',
      SECONDARY: 'Light Rockets',
      'UPGRADE 1': 'Engine Upgrade',
      'UPGRADE 2': 'Radar System',
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Motion Sensor',
      'GUNNER W1': 'Thermal Scanner',
      'GUNNER W2': 'Directional Jammer',
    },
    idealClass: 'Engineer',
    tips: [
      'Mobility is everything — hard to hit, easy to die.',
      'Surprisingly strong vs Attack Helis with speed + rockets.',
      'Drop Motion Sensors on objectives while overflying.',
      'Bring an Engineer passenger for repairs + gunner tools.',
    ],
  },
  {
    name: 'Transport Helicopter',
    category: 'Transport Helicopter',
    variants: 'UH-79',
    tier: 'S',
    slots: {
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Emergency Repair',
      'GUNNER L': 'Minigun',
      'GUNNER R': 'Minigun',
    },
    idealClass: 'Engineer',
    tips: [
      'You are the team Uber — constantly move squad to points.',
      'Create angles for side gunners.',
      'Always have an escape plan when flares are on cooldown.',
    ],
  },
  {
    name: 'Attack Jet',
    category: 'Attack Jet',
    variants: 'F-39E & F-61V',
    tier: 'S',
    slots: {
      PRIMARY: 'Autocannon',
      SECONDARY: 'Guided',
      'UPGRADE 1': 'Radar System',
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Aim-Guided',
    },
    idealClass: 'Engineer',
    tips: [
      'Fire Aim-Guided from any angle using Freelook (even behind).',
      'Plan: target → next target → exit. Use all weapons in one dive.',
      'Fly low or behind terrain when flares are down.',
      'Cannon + lock-on + bombs can delete any vehicle including MBTs.',
    ],
  },
  {
    name: 'Fighter Jet',
    category: 'Fighter Jet',
    variants: 'Su-57 & F-97 Kestrel',
    tier: 'S',
    slots: {
      PRIMARY: 'Autocannon',
      SECONDARY: 'Lock-Guided AA',
      'UPGRADE 1': 'Radar System',
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Aim-Guided Bomb',
    },
    idealClass: 'Engineer',
    tips: [
      'Use first lock-on to burn enemy flares, second to kill.',
      'Learn V-tapping for faster turns in dogfights.',
      'Replenish bombs at base; use them on contested objectives.',
    ],
  },
  {
    name: 'Multirole Jet',
    category: 'Multirole / Interceptor',
    variants: 'F/A-81F Super Spectre',
    tier: 'S',
    slots: {
      PRIMARY: 'APHEI Cannon',
      SECONDARY: 'Auto-Guided',
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Heavy Rockets',
      'GUNNER E1': 'Flares',
      'GUNNER W1': 'Active-Lock',
      'GUNNER W2': 'Optic-Guided',
    },
    idealClass: 'Engineer',
    tips: [
      'APHEI cannon is versatile but needs more lead on movers.',
      'Auto-Guided rockets work on both infantry and vehicles.',
      'Copilot optic-guided is extremely strong with good aim.',
    ],
  },
  {
    name: 'Interceptor Jet',
    category: 'Multirole / Interceptor',
    variants: 'F-74A Seacat',
    tier: 'S',
    slots: {
      PRIMARY: 'API Cannon',
      SECONDARY: 'Lock-Guided',
      'EQUIPMENT 1': 'Flares',
      'EQUIPMENT 2': 'Sweep Stance',
      'GUNNER E1': 'Flares',
      'GUNNER W1': 'Aim-Guided',
      'GUNNER W2': 'Active-Lock',
    },
    idealClass: 'Engineer',
    tips: [
      'Pilot + copilot each have flares — coordinate usage.',
      'Switch seats solo to use the second flare set.',
      'Best with a communicating copilot.',
    ],
  },
  {
    name: 'Armored Transport',
    category: 'Transport / Light',
    variants: 'Traverser Mark 2 & LTV',
    tier: 'S',
    slots: {
      'EQUIPMENT 1': 'Smoke Generator',
      'EQUIPMENT 2': 'Mobile Command',
      'GUNNER E1': 'Smoke Wall',
      'GUNNER W1': 'Light Machine Gun',
      'GUNNER L': 'Light Machine Gun',
      'GUNNER R': 'Light Machine Gun',
    },
    idealClass: 'Engineer',
    tips: [
      'Shuttle allies between objectives; be disruptive.',
      'Avoid tanks — drive around them so gunners can hit Engineers.',
      'Smoke Wall on gunner is strong in Breakthrough.',
    ],
  },
  {
    name: 'Light Transport',
    category: 'Transport / Light',
    variants: 'Vector & Glider 96',
    tier: 'S',
    slots: {
      'GUNNER W1': 'Heavy Machine Gun',
    },
    idealClass: 'Engineer',
    tips: [
      'HMG turret shreds infantry and can threaten air.',
      'Park at chokepoints, hop on turret, then move — do not sit still.',
    ],
  },
  {
    name: 'Patrol Boat',
    category: 'Patrol Boat',
    variants: 'Patrol Boat',
    tier: 'S',
    slots: {
      PRIMARY: 'Autocannon',
      SECONDARY: 'Lock-Guided',
      'EQUIPMENT 1': 'Thermal-Blocking',
      'EQUIPMENT 2': 'Sea Spear 74',
      'GUNNER W1': 'High Explosive',
      'GUNNER W2': 'Airburst',
    },
    idealClass: 'Engineer',
    tips: [
      'Waves affect aim — stop to shoot, move while reloading.',
      'Melee the boat if stuck on land to push it free.',
      'Beaching opens rear ramp and creates a spawn point.',
    ],
  },
];

/** Recommended vehicle / aircraft control settings */
export interface ControlSetting {
  name: string;
  value: string;
  note?: string;
}

export const VEHICLE_SETTINGS: ControlSetting[] = [
  { name: 'Vehicle Aim Sensitivity', value: 'Off / Default', note: 'Keep separate from infantry' },
  { name: 'Vehicle Mouse Aim Sensitivity', value: '40–50', note: 'Start 50; lower if twitchy' },
  { name: 'Aircraft Control Sensitivity', value: '40', note: 'Lower = more precise jet turns' },
  { name: 'Helicopter Control Sensitivity', value: '40–50', note: '40 is common meta starting point' },
  { name: 'Helicopter Control Assists', value: 'Off', note: 'Full manual for competitive play' },
  { name: 'Invert Vertical Flight (Aircraft)', value: 'Off (or On if preferred)', note: 'Personal; many pilots invert' },
  { name: 'Invert Vertical Look (Aircraft)', value: 'Off', note: 'Match your preference' },
  { name: 'Third-Person Aircraft Camera Roll', value: 'On', note: 'Better spatial awareness' },
  { name: 'Vehicle Boost', value: 'Toggle or Hold', note: 'Toggle preferred by many' },
  { name: 'Vehicle Weapon Zoom', value: 'Hold', note: 'More control than toggle' },
];

/** Recommended keybinds — Ground / Jet / Heli */
export interface VehicleKeybind {
  action: string;
  category: 'Ground' | 'Aircraft (Jet)' | 'Helicopter' | 'Shared';
  keyboard: string;
  controller: string;
  competitiveNote?: string;
}

export const VEHICLE_KEYBINDS: VehicleKeybind[] = [
  // Shared
  { action: 'Enter / Exit Vehicle', category: 'Shared', keyboard: 'F (or move Exit to \\ or Y)', controller: 'Y / Triangle', competitiveNote: 'Many pilots bind Exit to an awkward key to avoid accidental exits' },
  { action: 'Switch Seat', category: 'Shared', keyboard: 'F1–F6', controller: 'D-Pad / face buttons' },
  { action: 'Chase / 3rd Person Camera', category: 'Shared', keyboard: 'C', controller: 'Right Stick Click' },
  { action: 'Freelook', category: 'Shared', keyboard: 'V', controller: 'D-Pad Down', competitiveNote: 'Essential for Aim-Guided missiles and situational awareness' },
  { action: 'Fire', category: 'Shared', keyboard: 'LMB or Space / RCtrl', controller: 'RT / R2' },
  { action: 'Zoom', category: 'Shared', keyboard: 'RMB', controller: 'LT / L2' },
  { action: 'Switch Weapon', category: 'Shared', keyboard: 'F or Mouse Wheel Up', controller: 'Y / Triangle' },
  { action: 'Primary Weapon', category: 'Shared', keyboard: '1', controller: 'Y / Triangle' },
  { action: 'Secondary Weapon', category: 'Shared', keyboard: '2', controller: '—' },
  { action: 'Equipment 1', category: 'Shared', keyboard: '3 or Mouse Side', controller: 'D-Pad Left' },
  { action: 'Equipment 2', category: 'Shared', keyboard: '4 or Mouse Side', controller: 'D-Pad Right' },

  // Ground
  { action: 'Accelerate', category: 'Ground', keyboard: 'W', controller: 'Left Stick Up' },
  { action: 'Brake / Reverse', category: 'Ground', keyboard: 'S', controller: 'Left Stick Down' },
  { action: 'Steer Left / Right', category: 'Ground', keyboard: 'A / D', controller: 'Left Stick' },
  { action: 'Boost', category: 'Ground', keyboard: 'Left Shift', controller: 'Left Stick Click' },
  { action: 'Handbrake', category: 'Ground', keyboard: 'Z', controller: 'B / Circle' },
  { action: 'Lock Turret', category: 'Ground', keyboard: 'V', controller: '—' },

  // Jet
  { action: 'Throttle Up / Down', category: 'Aircraft (Jet)', keyboard: 'W / S', controller: 'Left Stick Up/Down' },
  { action: 'Yaw Left / Right', category: 'Aircraft (Jet)', keyboard: 'A / D', controller: 'Left Stick Left/Right' },
  { action: 'Pitch Up / Down', category: 'Aircraft (Jet)', keyboard: 'Mouse or Arrow Keys (Space / LAlt popular)', controller: 'Right Stick', competitiveNote: 'Many jet pilots bind Pitch Up to Space for continuous pull' },
  { action: 'Roll Left / Right', category: 'Aircraft (Jet)', keyboard: 'Mouse or Arrow Keys', controller: 'Right Stick' },
  { action: 'Afterburner', category: 'Aircraft (Jet)', keyboard: 'Left Shift', controller: 'Left Stick Click' },

  // Helicopter
  { action: 'Throttle Up / Down', category: 'Helicopter', keyboard: 'W / S', controller: 'Left Stick Up/Down' },
  { action: 'Yaw Left / Right', category: 'Helicopter', keyboard: 'A / D', controller: 'Left Stick' },
  { action: 'Pitch / Roll', category: 'Helicopter', keyboard: 'Mouse (preferred) or Arrows', controller: 'Right Stick', competitiveNote: 'Mouse-only aiming for pitch/roll is common among top heli pilots' },
  { action: 'Heli Assist Ascend', category: 'Helicopter', keyboard: 'Space', controller: 'RB / R1' },
  { action: 'Heli Assist Descend', category: 'Helicopter', keyboard: 'Left Ctrl', controller: 'LB / L1' },
];

export const VEHICLE_CATEGORIES = [
  'Main Battle Tank',
  'IFV',
  'Anti-Air',
  'Attack Helicopter',
  'Scout Helicopter',
  'Transport Helicopter',
  'Attack Jet',
  'Fighter Jet',
  'Multirole / Interceptor',
  'Transport / Light',
  'Patrol Boat',
] as const;
