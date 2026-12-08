import { useEffect, useState, useCallback } from 'react';
import type {
  AppState,
  Profile,
  ClassLoadout,
  Loadout,
  SensitivityProfile,
  Keybind,
  Task,
  ProfileVersion,
  ViewId,
  RecoilPattern,
  VehiclePreset,
} from './types';
import {
  DEFAULT_CLASSES,
  DEFAULT_HIP_CURVE,
  DEFAULT_ADS_CURVE,
  DEFAULT_KEYBINDS,
  DEFAULT_TASKS,
} from './types';

const STORAGE_KEY = 'bf6-apex-manager-v1';

function uid(): string {
  return crypto.randomUUID();
}

function createDefaultSensitivity(): SensitivityProfile {
  return {
    id: uid(),
    name: 'Default',
    hipCurve: [...DEFAULT_HIP_CURVE],
    adsCurve: [...DEFAULT_ADS_CURVE],
    scopedCurves: {
      '1x': [...DEFAULT_ADS_CURVE],
      '2x': [
        { x: 0, y: 0 },
        { x: 0.4, y: 0.3 },
        { x: 1, y: 1 },
      ],
      '4x': [
        { x: 0, y: 0 },
        { x: 0.5, y: 0.35 },
        { x: 1, y: 1 },
      ],
    },
    globalMultiplier: 1.0,
    perWeaponOverrides: {},
  };
}

function createDefaultProfile(name = 'Main Profile'): Profile {
  const now = Date.now();
  const classes: ClassLoadout[] = DEFAULT_CLASSES.map((c) => ({
    ...c,
    id: uid(),
    loadouts: c.loadouts.map((l) => ({ ...l, id: uid() })),
  }));

  const profile: Profile = {
    id: uid(),
    name,
    gameVersion: 'BF6 (Launch)',
    createdAt: now,
    updatedAt: now,
    isActive: true,
    notes: '',
    classes,
    sensitivity: createDefaultSensitivity(),
    keybinds: DEFAULT_KEYBINDS.map((k) => ({ ...k, id: uid() })),
    tasks: DEFAULT_TASKS.map((t) => ({ ...t, id: uid() })),
    versions: [],
  };

  // Initial version
  profile.versions.push({
    id: uid(),
    version: 1,
    snapshot: JSON.stringify(profile),
    createdAt: now,
    changeSummary: 'Initial profile created',
  });

  return profile;
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.profiles?.length) return parsed;
    }
  } catch {
    // ignore
  }
  const profile = createDefaultProfile();
  return {
    profiles: [profile],
    activeProfileId: profile.id,
    currentView: 'dashboard',
    sidebarCollapsed: false,
  };
}

function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state', e);
  }
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeProfile = state.profiles.find((p) => p.id === state.activeProfileId) ?? null;

  const setView = useCallback((view: ViewId) => {
    setState((s) => ({ ...s, currentView: view }));
  }, []);

  const toggleSidebar = useCallback(() => {
    setState((s) => ({ ...s, sidebarCollapsed: !s.sidebarCollapsed }));
  }, []);

  const createProfile = useCallback((name: string) => {
    setState((s) => {
      const profile = createDefaultProfile(name);
      const profiles = s.profiles.map((p) => ({ ...p, isActive: false }));
      return {
        ...s,
        profiles: [...profiles, profile],
        activeProfileId: profile.id,
      };
    });
  }, []);

  const setActiveProfile = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      activeProfileId: id,
      profiles: s.profiles.map((p) => ({ ...p, isActive: p.id === id })),
    }));
  }, []);

  const updateProfile = useCallback(
    (updater: (p: Profile) => Profile, changeSummary = 'Profile updated') => {
      setState((s) => {
        if (!s.activeProfileId) return s;
        const profiles = s.profiles.map((p) => {
          if (p.id !== s.activeProfileId) return p;
          const updated = updater({ ...p, updatedAt: Date.now() });
          // Snapshots must not contain the version list itself, otherwise every
          // save nests all earlier snapshots inside it and storage balloons.
          const version: ProfileVersion = {
            id: uid(),
            version: (p.versions[p.versions.length - 1]?.version ?? 0) + 1,
            snapshot: JSON.stringify({ ...updated, versions: [] }),
            createdAt: Date.now(),
            changeSummary,
          };
          // Keep last 30 versions
          const versions = [...updated.versions, version].slice(-30);
          return { ...updated, versions };
        });
        return { ...s, profiles };
      });
    },
    []
  );

  const rollbackToVersion = useCallback((versionId: string) => {
    setState((s) => {
      if (!s.activeProfileId) return s;
      const profiles = s.profiles.map((p) => {
        if (p.id !== s.activeProfileId) return p;
        const ver = p.versions.find((v) => v.id === versionId);
        if (!ver) return p;
        try {
          const restored = JSON.parse(ver.snapshot) as Profile;
          restored.id = p.id;
          restored.versions = p.versions;
          restored.updatedAt = Date.now();
          // Add rollback entry
          const newVer: ProfileVersion = {
            id: uid(),
            version: (p.versions[p.versions.length - 1]?.version ?? 0) + 1,
            snapshot: JSON.stringify({ ...restored, versions: [] }),
            createdAt: Date.now(),
            changeSummary: `Rolled back to v${ver.version}`,
          };
          restored.versions = [...p.versions, newVer].slice(-30);
          return restored;
        } catch {
          return p;
        }
      });
      return { ...s, profiles };
    });
  }, []);

  const updateLoadout = useCallback(
    (classId: string, loadout: Loadout) => {
      updateProfile((p) => ({
        ...p,
        classes: p.classes.map((c) =>
          c.id === classId
            ? {
                ...c,
                loadouts: c.loadouts.map((l) => (l.id === loadout.id ? loadout : l)),
              }
            : c
        ),
      }), `Updated loadout: ${loadout.name}`);
    },
    [updateProfile]
  );

  const addLoadout = useCallback(
    (classId: string) => {
      updateProfile((p) => ({
        ...p,
        classes: p.classes.map((c) =>
          c.id === classId
            ? {
                ...c,
                loadouts: [
                  ...c.loadouts,
                  {
                    id: uid(),
                    name: `New Loadout ${c.loadouts.length + 1}`,
                    primary: '',
                    secondary: '',
                    gadgets: [],
                    specializations: [],
                    notes: '',
                  },
                ],
              }
            : c
        ),
      }), 'Added new loadout');
    },
    [updateProfile]
  );

  const updateSensitivity = useCallback(
    (sens: SensitivityProfile) => {
      updateProfile((p) => ({ ...p, sensitivity: sens }), 'Updated sensitivity curves');
    },
    [updateProfile]
  );

  const updateKeybind = useCallback(
    (kb: Keybind) => {
      updateProfile(
        (p) => ({
          ...p,
          keybinds: p.keybinds.map((k) => (k.id === kb.id ? kb : k)),
        }),
        `Updated keybind: ${kb.action}`
      );
    },
    [updateProfile]
  );

  const updateTask = useCallback(
    (task: Task) => {
      updateProfile(
        (p) => ({
          ...p,
          tasks: p.tasks.map((t) => (t.id === task.id ? task : t)),
        }),
        `Task status: ${task.title} → ${task.status}`
      );
    },
    [updateProfile]
  );

  const addTask = useCallback(
    (partial: Omit<Task, 'id'>) => {
      updateProfile(
        (p) => ({
          ...p,
          tasks: [...p.tasks, { ...partial, id: uid() }],
        }),
        `Added task: ${partial.title}`
      );
    },
    [updateProfile]
  );

  const saveRecoilPattern = useCallback(
    (pattern: RecoilPattern) => {
      updateProfile((p) => {
        const list = p.recoilPatterns ?? [];
        const exists = list.some((r) => r.id === pattern.id);
        return {
          ...p,
          recoilPatterns: exists ? list.map((r) => (r.id === pattern.id ? pattern : r)) : [...list, pattern],
        };
      }, `Saved recoil pattern: ${pattern.name}`);
    },
    [updateProfile]
  );

  const deleteRecoilPattern = useCallback(
    (id: string) => {
      updateProfile(
        (p) => ({ ...p, recoilPatterns: (p.recoilPatterns ?? []).filter((r) => r.id !== id) }),
        'Deleted recoil pattern'
      );
    },
    [updateProfile]
  );

  const saveVehiclePreset = useCallback(
    (preset: VehiclePreset) => {
      updateProfile((p) => {
        const list = p.vehiclePresets ?? [];
        const exists = list.some((v) => v.id === preset.id);
        return {
          ...p,
          vehiclePresets: exists ? list.map((v) => (v.id === preset.id ? preset : v)) : [...list, preset],
        };
      }, `Saved vehicle preset: ${preset.name}`);
    },
    [updateProfile]
  );

  const deleteVehiclePreset = useCallback(
    (id: string) => {
      updateProfile(
        (p) => ({ ...p, vehiclePresets: (p.vehiclePresets ?? []).filter((v) => v.id !== id) }),
        'Deleted vehicle preset'
      );
    },
    [updateProfile]
  );

  const setVehiclePresetInUse = useCallback(
    (id: string) => {
      updateProfile((p) => {
        const list = p.vehiclePresets ?? [];
        const target = list.find((v) => v.id === id);
        if (!target) return p;
        return {
          ...p,
          vehiclePresets: list.map((v) =>
            v.vehicleType === target.vehicleType ? { ...v, inUse: v.id === id } : v
          ),
        };
      }, 'Changed in-use vehicle preset');
    },
    [updateProfile]
  );

  const replaceProfiles = useCallback((profiles: Profile[]) => {
    setState((s) => {
      if (!profiles.length) return s;
      const keep = profiles.some((p) => p.id === s.activeProfileId) ? s.activeProfileId : profiles[0].id;
      return {
        ...s,
        profiles: profiles.map((p) => ({ ...p, isActive: p.id === keep })),
        activeProfileId: keep,
      };
    });
  }, []);

  const exportProfile = useCallback(() => {
    if (!activeProfile) return null;
    const data = JSON.stringify(activeProfile, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bf6-profile-${activeProfile.name.replace(/\s+/g, '-')}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return data;
  }, [activeProfile]);

  const importProfile = useCallback((json: string) => {
    try {
      const imported = JSON.parse(json) as Profile;
      imported.id = uid();
      imported.isActive = false;
      imported.createdAt = Date.now();
      imported.updatedAt = Date.now();
      // Ensure versions array exists
      if (!imported.versions) imported.versions = [];
      setState((s) => ({
        ...s,
        profiles: [...s.profiles, imported],
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setState((s) => {
      if (s.profiles.length <= 1) return s;
      const profiles = s.profiles.filter((p) => p.id !== id);
      const activeProfileId =
        s.activeProfileId === id ? profiles[0]?.id ?? null : s.activeProfileId;
      return { ...s, profiles, activeProfileId };
    });
  }, []);

  return {
    state,
    activeProfile,
    setView,
    toggleSidebar,
    createProfile,
    setActiveProfile,
    updateProfile,
    rollbackToVersion,
    updateLoadout,
    addLoadout,
    updateSensitivity,
    updateKeybind,
    updateTask,
    addTask,
    saveRecoilPattern,
    deleteRecoilPattern,
    saveVehiclePreset,
    deleteVehiclePreset,
    setVehiclePresetInUse,
    replaceProfiles,
    exportProfile,
    importProfile,
    deleteProfile,
  };
}

export type AppStore = ReturnType<typeof useAppStore>;
