import type { VehiclePreset, VehicleType } from './types';

export interface PresetField {
  key: string;
  label: string;
  kind: 'range' | 'select' | 'text';
  min?: number;
  max?: number;
  options?: string[];
}

const onOff = ['On', 'Off'];
const holdToggle = ['Hold', 'Toggle'];

export const PRESET_FIELDS: Record<VehicleType, PresetField[]> = {
  Ground: [
    { key: 'mouseAim', label: 'Vehicle Mouse Aim Sensitivity', kind: 'range', min: 1, max: 100 },
    { key: 'boostMode', label: 'Vehicle Boost', kind: 'select', options: holdToggle },
    { key: 'zoomMode', label: 'Vehicle Weapon Zoom', kind: 'select', options: holdToggle },
    { key: 'boostKey', label: 'Boost key', kind: 'text' },
    { key: 'exitKey', label: 'Exit vehicle key', kind: 'text' },
  ],
  Jet: [
    { key: 'flightSens', label: 'Aircraft Control Sensitivity', kind: 'range', min: 1, max: 100 },
    { key: 'invertFlight', label: 'Invert Vertical Flight', kind: 'select', options: onOff },
    { key: 'invertLook', label: 'Invert Vertical Look', kind: 'select', options: onOff },
    { key: 'cameraRoll', label: 'Third-Person Camera Roll', kind: 'select', options: onOff },
    { key: 'zoomMode', label: 'Vehicle Weapon Zoom', kind: 'select', options: holdToggle },
    { key: 'pitchUpKey', label: 'Pitch up key', kind: 'text' },
    { key: 'exitKey', label: 'Exit vehicle key', kind: 'text' },
  ],
  Helicopter: [
    { key: 'heliSens', label: 'Helicopter Control Sensitivity', kind: 'range', min: 1, max: 100 },
    { key: 'assists', label: 'Helicopter Control Assists', kind: 'select', options: onOff },
    { key: 'invertFlight', label: 'Invert Vertical Flight', kind: 'select', options: onOff },
    { key: 'cameraRoll', label: 'Third-Person Camera Roll', kind: 'select', options: onOff },
    { key: 'zoomMode', label: 'Vehicle Weapon Zoom', kind: 'select', options: holdToggle },
    { key: 'exitKey', label: 'Exit vehicle key', kind: 'text' },
  ],
};

export const VEHICLE_TYPES: VehicleType[] = ['Ground', 'Jet', 'Helicopter'];

export function defaultValues(type: VehicleType): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of PRESET_FIELDS[type]) {
    out[f.key] = f.kind === 'range' ? '50' : f.kind === 'select' ? (f.options?.[0] ?? '') : '';
  }
  return out;
}

type Starter = Pick<VehiclePreset, 'name' | 'vehicleType' | 'values' | 'notes'>;

/** Starting points taken from the guidance already shown on the Best Settings tab. */
export const STARTER_PRESETS: Starter[] = [
  {
    name: 'Ground starter',
    vehicleType: 'Ground',
    values: { mouseAim: '50', boostMode: 'Toggle', zoomMode: 'Hold', boostKey: 'Left Shift', exitKey: '\\' },
    notes: 'Start at 50 and lower if the vehicle feels twitchy.',
  },
  {
    name: 'Jet starter',
    vehicleType: 'Jet',
    values: { flightSens: '40', invertFlight: 'Off', invertLook: 'Off', cameraRoll: 'On', zoomMode: 'Hold', pitchUpKey: 'Space', exitKey: '\\' },
    notes: 'Lower sensitivity gives more precise turns. Invert is personal preference.',
  },
  {
    name: 'Helicopter starter',
    vehicleType: 'Helicopter',
    values: { heliSens: '40', assists: 'Off', invertFlight: 'Off', cameraRoll: 'On', zoomMode: 'Hold', exitKey: '\\' },
    notes: 'Assists off for full manual control. 40 to 50 is the usual range.',
  },
];
