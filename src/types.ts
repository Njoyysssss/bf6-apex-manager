export type TaskStatus = 'not_started' | 'in_progress' | 'completed';

export interface CurvePoint {
  x: number; // 0-1 input
  y: number; // 0-1 output
}

export interface SensitivityProfile {
  id: string;
  name: string;
  hipCurve: CurvePoint[];
  adsCurve: CurvePoint[];
  scopedCurves: Record<string, CurvePoint[]>;
  globalMultiplier: number;
  perWeaponOverrides: Record<string, { multiplier: number; notes?: string }>;
}

export interface Loadout {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  gadgets: string[];
  specializations: string[];
  notes: string;
}

export interface ClassLoadout {
  id: string;
  name: string; // Assault, Engineer, Support, Recon
  role: string;
  loadouts: Loadout[];
}

export interface Keybind {
  id: string;
  action: string;
  category: string;
  keyboard: string;
  mouse: string;
  controller: string;
  secondary?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  status: TaskStatus;
  priority: number;
  actionableTodo: string;
  completedAt?: number;
}

export interface ProfileVersion {
  id: string;
  version: number;
  snapshot: string; // JSON of full profile state
  createdAt: number;
  changeSummary: string;
}

export interface Profile {
  id: string;
  name: string;
  gameVersion: string;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
  notes: string;
  classes: ClassLoadout[];
  sensitivity: SensitivityProfile;
  keybinds: Keybind[];
  tasks: Task[];
  versions: ProfileVersion[];
  recoilPatterns?: RecoilPattern[];
  vehiclePresets?: VehiclePreset[];
}

export interface RecoilParams {
  rpm: number;
  magSize: number;
  verticalPerShot: number; // units of climb per shot
  verticalRamp: number; // -1..2, how much the kick grows (or shrinks) across the mag
  horizontalDrift: number; // steady sideways drift per shot
  swingAmp: number; // amplitude of left/right sway
  swingPeriod: number; // shots per full sway cycle
  randomness: number; // random jitter amplitude
  seed: number;
}

export interface RecoilPattern {
  id: string;
  name: string;
  weapon: string;
  params: RecoilParams;
  customText: string; // measured "x,y" lines; used instead of the model when useCustom is true
  useCustom: boolean;
  notes: string;
  updatedAt: number;
}

export type VehicleType = 'Ground' | 'Jet' | 'Helicopter';

export interface VehiclePreset {
  id: string;
  name: string;
  vehicleType: VehicleType;
  values: Record<string, string>;
  notes: string;
  inUse: boolean;
  updatedAt: number;
}

export interface AppState {
  profiles: Profile[];
  activeProfileId: string | null;
  currentView: ViewId;
  sidebarCollapsed: boolean;
}

export type ViewId =
  | 'dashboard'
  | 'loadouts'
  | 'weapons'
  | 'vehicles'
  | 'meta'
  | 'recoil'
  | 'compare'
  | 'sensitivity'
  | 'keybinds'
  | 'tracker'
  | 'profiles'
  | 'settings';

export const DEFAULT_HIP_CURVE: CurvePoint[] = [
  { x: 0, y: 0 },
  { x: 0.25, y: 0.22 },
  { x: 0.5, y: 0.48 },
  { x: 0.75, y: 0.78 },
  { x: 1, y: 1 },
];

export const DEFAULT_ADS_CURVE: CurvePoint[] = [
  { x: 0, y: 0 },
  { x: 0.3, y: 0.25 },
  { x: 0.6, y: 0.55 },
  { x: 1, y: 1 },
];

export const DEFAULT_CLASSES: Omit<ClassLoadout, 'id'>[] = [
  {
    name: 'Assault',
    role: 'Frontline / Objective',
    loadouts: [
      {
        id: 'default-assault-1',
        name: 'SOR-556 MK2 Meta (S)',
        primary: 'SOR-556 MK2',
        secondary: 'P18',
        gadgets: ['Medpen', 'Frag Grenade'],
        specializations: ['Adrenaline', 'Quick Revive'],
        notes: 'S-tier (bftactics 11-11-2026). Muzzle: Standard Suppressor | Barrel: Extended 18" | Underbarrel: 6H64 Vertical | Mag: 36 Rnd | Ammo: Standard | Scope: Any | Top Acc: 50mW Violet Laser. Attachment Points 100/100.',
      },
      {
        id: 'default-assault-2',
        name: 'TR-7 Meta (S)',
        primary: 'TR-7',
        secondary: 'ES 5.7',
        gadgets: ['Medpen', 'Smoke Grenade'],
        specializations: ['Adrenaline', 'Quick Revive'],
        notes: 'S-tier. Muzzle: Standard Suppressor | Barrel: Light 432mm | Mag: 25 Fast | Ammo: Standard | Scope: 1.25x | Top Acc: 50mW Violet Laser. 100/100 pts.',
      },
      {
        id: 'default-assault-3',
        name: 'KORD 6P67 Meta (S)',
        primary: 'KORD 6P67',
        secondary: 'P18',
        gadgets: ['Medpen', 'Frag Grenade'],
        specializations: ['Adrenaline', 'Quick Revive'],
        notes: 'S-tier. Muzzle: Long Suppressor | Barrel: Heavy 415mm | Underbarrel: Stippled Stubby | Mag: 30 Rnd | Scope: 2.0x or 3.0x | Right Acc: 50mW Violet Laser.',
      },
      {
        id: 'default-assault-4',
        name: 'VCR-2 Meta (S)',
        primary: 'VCR-2',
        secondary: 'M45A1',
        gadgets: ['Medpen', 'Incendiary Grenade'],
        specializations: ['Adrenaline', 'Quick Revive'],
        notes: 'S-tier. Muzzle: Long Suppressor | Barrel: Extended 20" | Underbarrel: Ribbed Stubby | Mag: 30 Rnd | Scope: Any | Top Acc: 50mW Violet Laser.',
      },
      {
        id: 'default-assault-5',
        name: 'M433 / B36A4 (A)',
        primary: 'M433',
        secondary: 'P18',
        gadgets: ['Medpen', 'Frag Grenade'],
        specializations: ['Adrenaline', 'Quick Revive'],
        notes: 'A-tier alternatives. M433: Lightened Suppressor + Extended 18.9" + Ribbed Stubby + 30 Fast. B36A4 also strong A-tier.',
      },
    ],
  },
  {
    name: 'Engineer',
    role: 'Anti-Vehicle / CQB Support',
    loadouts: [
      {
        id: 'default-eng-1',
        name: 'PW5A3 Meta (S)',
        primary: 'PW5A3',
        secondary: 'ES 5.7',
        gadgets: ['Unguided Rocket Launcher', 'Repair Tool'],
        specializations: ['Anti-Armor', 'Field Repair'],
        notes: 'S-tier SMG (bftactics). Muzzle: CQB Suppressor | Barrel: Extended 245mm | Underbarrel: Folding Stubby | Mag: 30 Fast | Scope: 1.25x | Top Acc: 5mW Green Laser. Pair with AT launcher.',
      },
      {
        id: 'default-eng-2',
        name: 'SL9 Meta (S)',
        primary: 'SL9',
        secondary: 'P18',
        gadgets: ['Aim-Guided Launcher', 'Repair Tool'],
        specializations: ['Anti-Armor', 'Field Repair'],
        notes: 'S-tier SMG. Muzzle: Standard Suppressor | Barrel: Extended 11" | Underbarrel: 6H64 Vertical | Mag: 30 Rnd | Scope: 1.25x | Right Acc: 120mW Blue Laser.',
      },
      {
        id: 'default-eng-3',
        name: 'QBZ-192 / Carbine (A)',
        primary: 'QBZ-192',
        secondary: 'M45A1',
        gadgets: ['Anti-Vehicle Mine', 'Repair Tool'],
        specializations: ['Anti-Armor', 'Field Repair'],
        notes: 'A-tier carbine. Muzzle: Standard Suppressor | Barrel: Extended 14.5" | Underbarrel: 6H64 Vertical | Mag: 36 Rnd | Scope: Any | Top Acc: 50mW Violet Laser. Strong mid-range Engineer option.',
      },
      {
        id: 'default-eng-4',
        name: 'SGX CQB (A)',
        primary: 'SGX',
        secondary: 'ES 5.7',
        gadgets: ['Unguided Rocket Launcher', 'EOD Bot'],
        specializations: ['Anti-Armor', 'Field Repair'],
        notes: 'A-tier SMG. Muzzle: CQB Suppressor | Barrel: Extended 8" | Underbarrel: Ribbed Vertical | Mag: 30 Rnd | Scope: 1.25x | Top Acc: 5mW Green Laser. 95/100 pts.',
      },
    ],
  },
  {
    name: 'Support',
    role: 'Ammo / Suppression / LMG',
    loadouts: [
      {
        id: 'default-sup-1',
        name: 'DRS-IAR / M250 Meta (S)',
        primary: 'M250',
        secondary: 'P18',
        gadgets: ['Ammo Crate', 'Smoke Grenade'],
        specializations: ['Supply Lines', 'Cover Fire'],
        notes: 'S-tier LMG family (bftactics). Use M250 or DRS-IAR with long suppressor + heavy barrel + vertical grip + high capacity mag for sustained fire.',
      },
      {
        id: 'default-sup-2',
        name: 'RPK-74M (A)',
        primary: 'RPK-74M',
        secondary: 'ES 5.7',
        gadgets: ['Ammo Crate', 'Deployable Cover'],
        specializations: ['Supply Lines', 'Cover Fire'],
        notes: 'A-tier. Muzzle: Lightened Suppressor | Barrel: 590mm Factory | Underbarrel: Ribbed Stubby | Mag: 45 Rnd | Scope: 2.0x or 2.5x | Right Acc: 50mW Violet Laser.',
      },
      {
        id: 'default-sup-3',
        name: 'Z84M (A)',
        primary: 'Z84M',
        secondary: 'P18',
        gadgets: ['Ammo Crate', 'Smoke Grenade'],
        specializations: ['Supply Lines', 'Cover Fire'],
        notes: 'A-tier LMG. Muzzle: Standard Suppressor | Barrel: Light 605mm | Underbarrel: Slim Angled | Mag: 100 Fast | Scope: Any | Right Acc: 50mW Violet Laser. High capacity suppression.',
      },
      {
        id: 'default-sup-4',
        name: 'L110 / M/60 (A)',
        primary: 'L110',
        secondary: 'M45A1',
        gadgets: ['Ammo Crate', 'Portable Mortar'],
        specializations: ['Supply Lines', 'Cover Fire'],
        notes: 'A-tier LMG options. Prefer vertical grip + suppressor + extended mag for objective holding.',
      },
    ],
  },
  {
    name: 'Recon',
    role: 'Intel / Long Range',
    loadouts: [
      {
        id: 'default-rec-1',
        name: 'SVK-8.6 Meta (S)',
        primary: 'SVK-8.6',
        secondary: 'P18',
        gadgets: ['Deploy Beacon', 'Recon Drone'],
        specializations: ['Spotting', 'Stealth'],
        notes: 'S-tier DMR/Sniper hybrid (bftactics). Muzzle: Long Suppressor | Barrel: Extended 560mm | Underbarrel: 6H64 Vertical | Mag: 10 Rnd | Ammo: Long-Range | Scope: 4.0x or higher | Top Acc: 50mW Violet Laser.',
      },
      {
        id: 'default-rec-2',
        name: 'MINI SCOUT / M121 A2 (S)',
        primary: 'MINI SCOUT',
        secondary: 'ES 5.7',
        gadgets: ['Deploy Beacon', 'Motion Sensor'],
        specializations: ['Spotting', 'Stealth'],
        notes: 'S-tier recon options. Pair high-mobility scout rifle or M121 A2 with beacon + sensor for aggressive recon play.',
      },
      {
        id: 'default-rec-3',
        name: 'M39 EMR (A)',
        primary: 'M39 EMR',
        secondary: 'P18',
        gadgets: ['Deploy Beacon', 'Laser Designator'],
        specializations: ['Spotting', 'Stealth'],
        notes: 'A-tier DMR. Muzzle: Hybrid Suppressor (L) | Barrel: Extended 22" | Underbarrel: Stippled Stubby | Mag: 20 Rnd | Scope: 4.0x+ | Right Acc: 50mW Violet Laser.',
      },
      {
        id: 'default-rec-4',
        name: 'M2010 ESR / SV-98 (A)',
        primary: 'M2010 ESR',
        secondary: 'M45A1',
        gadgets: ['Deploy Beacon', 'Sniper Decoy'],
        specializations: ['Spotting', 'Stealth'],
        notes: 'A-tier bolt-action / precision options. Prefer long suppressor + high magnification + bipod/vertical for stable long-range picks.',
      },
    ],
  },
];

export const DEFAULT_KEYBINDS: Omit<Keybind, 'id'>[] = [
  { action: 'Move Forward', category: 'Movement', keyboard: 'W', mouse: '', controller: 'Left Stick Up' },
  { action: 'Move Backward', category: 'Movement', keyboard: 'S', mouse: '', controller: 'Left Stick Down' },
  { action: 'Strafe Left', category: 'Movement', keyboard: 'A', mouse: '', controller: 'Left Stick Left' },
  { action: 'Strafe Right', category: 'Movement', keyboard: 'D', mouse: '', controller: 'Left Stick Right' },
  { action: 'Jump / Vault', category: 'Movement', keyboard: 'Space', mouse: '', controller: 'A / Cross' },
  { action: 'Crouch', category: 'Movement', keyboard: 'C', mouse: '', controller: 'B / Circle' },
  { action: 'Sprint', category: 'Movement', keyboard: 'Shift', mouse: '', controller: 'Left Stick Click' },
  { action: 'Fire', category: 'Combat', keyboard: '', mouse: 'Left Click', controller: 'RT / R2' },
  { action: 'Aim (ADS)', category: 'Combat', keyboard: '', mouse: 'Right Click', controller: 'LT / L2' },
  { action: 'Reload', category: 'Combat', keyboard: 'R', mouse: '', controller: 'X / Square' },
  { action: 'Melee', category: 'Combat', keyboard: 'V', mouse: '', controller: 'RS Click' },
  { action: 'Grenade', category: 'Combat', keyboard: 'G', mouse: '', controller: 'LB / L1' },
  { action: 'Gadget 1', category: 'Gadgets', keyboard: '1', mouse: '', controller: 'D-Pad Up' },
  { action: 'Gadget 2', category: 'Gadgets', keyboard: '2', mouse: '', controller: 'D-Pad Down' },
  { action: 'Spot / Ping', category: 'Intel', keyboard: 'Q', mouse: '', controller: 'RB / R1' },
  { action: 'Scoreboard', category: 'UI', keyboard: 'Tab', mouse: '', controller: 'View / Touchpad' },
  { action: 'Map', category: 'UI', keyboard: 'M', mouse: '', controller: 'Menu / Options' },
];

export const DEFAULT_TASKS: Omit<Task, 'id'>[] = [
  {
    title: 'Unlock first Assault weapon mastery',
    description: 'Reach mastery level 1 on any Assault primary.',
    category: 'Weapon Mastery',
    status: 'not_started',
    priority: 2,
    actionableTodo: 'Play 5 matches focusing on one Assault rifle and complete its challenges.',
  },
  {
    title: 'Complete Engineer vehicle destroy assignment',
    description: 'Destroy 10 enemy vehicles as Engineer.',
    category: 'Assignments',
    status: 'not_started',
    priority: 1,
    actionableTodo: 'Load AT launcher + repair tool and prioritise tanks/helis.',
  },
  {
    title: 'Reach Support class rank 5',
    description: 'Gain enough XP in Support to hit rank 5.',
    category: 'Class Progress',
    status: 'not_started',
    priority: 2,
    actionableTodo: 'Drop ammo and smoke regularly; play objective modes.',
  },
  {
    title: 'Calibrate sensitivity for 800 DPI',
    description: 'Tune hip and ADS curves to your preferred feel.',
    category: 'Settings',
    status: 'not_started',
    priority: 3,
    actionableTodo: 'Use Sensitivity Lab → test in training range → save preset.',
  },
  {
    title: 'Set up competitive keybinds',
    description: 'Remap for faster gadget access and lean if available.',
    category: 'Settings',
    status: 'not_started',
    priority: 2,
    actionableTodo: 'Open Keybinds view and apply Competitive preset or customise.',
  },
];
