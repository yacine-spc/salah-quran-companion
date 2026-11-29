import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { localDateKey } from "@/lib/worship";

type SavedLocation = {
  latitude: number;
  longitude: number;
  label: string;
};

type ProgressState = {
  fajrOnTimeDates: string[];
  verseDates: string[];
  morningAdhkarDates: string[];
  eveningAdhkarDates: string[];
};

type SettingsState = {
  location: SavedLocation | null;
  calculationMethod: number;
  asrSchool: 0 | 1;
  quietModeEnabled: boolean;
  quietDurationMinutes: 15 | 30 | 45;
};

type WorshipContextValue = {
  now: Date;
  today: string;
  hydrated: boolean;
  progress: ProgressState;
  settings: SettingsState;
  storageError: string | null;
  markFajrOnTime: () => Promise<void>;
  markVerseRead: () => Promise<void>;
  toggleAdhkar: (period: "morning" | "evening") => Promise<void>;
  saveLocation: (location: SavedLocation) => Promise<void>;
  saveCalculationMethod: (method: number) => Promise<void>;
  saveAsrSchool: (school: 0 | 1) => Promise<void>;
  saveQuietSettings: (
    enabled: boolean,
    duration: 15 | 30 | 45,
  ) => Promise<void>;
};

const PROGRESS_KEY = "@salah-companion/progress-v1";
const SETTINGS_KEY = "@salah-companion/settings-v1";

const INITIAL_PROGRESS: ProgressState = {
  fajrOnTimeDates: [],
  verseDates: [],
  morningAdhkarDates: [],
  eveningAdhkarDates: [],
};

const INITIAL_SETTINGS: SettingsState = {
  location: null,
  calculationMethod: 3,
  asrSchool: 0,
  quietModeEnabled: false,
  quietDurationMinutes: 15,
};

const WorshipContext = createContext<WorshipContextValue | null>(null);

export function WorshipProvider({ children }: { children: React.ReactNode }) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<ProgressState>(INITIAL_PROGRESS);
  const [settings, setSettings] = useState<SettingsState>(INITIAL_SETTINGS);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(PROGRESS_KEY),
      AsyncStorage.getItem(SETTINGS_KEY),
    ])
      .then(([savedProgress, savedSettings]) => {
        if (!active) return;
        if (savedProgress) {
          setProgress({ ...INITIAL_PROGRESS, ...JSON.parse(savedProgress) });
        }
        if (savedSettings) {
          setSettings({ ...INITIAL_SETTINGS, ...JSON.parse(savedSettings) });
        }
      })
      .catch(() => {
        if (active) {
          setStorageError("تعذّر تحميل الإعدادات المحفوظة على هذا الجهاز.");
        }
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistProgress = useCallback(async (next: ProgressState) => {
    setProgress(next);
    try {
      await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      setStorageError(null);
    } catch {
      setStorageError("تعذّر حفظ آخر تحديث لسجلّك على هذا الجهاز.");
    }
  }, []);

  const persistSettings = useCallback(async (next: SettingsState) => {
    setSettings(next);
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      setStorageError(null);
    } catch {
      setStorageError("تعذّر حفظ الإعدادات على هذا الجهاز.");
    }
  }, []);

  const markFajrOnTime = useCallback(async () => {
    const date = localDateKey(now);
    if (progress.fajrOnTimeDates.includes(date)) return;
    await persistProgress({
      ...progress,
      fajrOnTimeDates: [...progress.fajrOnTimeDates, date],
    });
  }, [now, persistProgress, progress]);

  const markVerseRead = useCallback(async () => {
    const date = localDateKey(now);
    if (progress.verseDates.includes(date)) return;
    await persistProgress({
      ...progress,
      verseDates: [...progress.verseDates, date],
    });
  }, [now, persistProgress, progress]);

  const toggleAdhkar = useCallback(
    async (period: "morning" | "evening") => {
      const date = localDateKey(now);
      const key =
        period === "morning" ? "morningAdhkarDates" : "eveningAdhkarDates";
      const existing = progress[key];
      const nextDates = existing.includes(date)
        ? existing.filter((completedDate) => completedDate !== date)
        : [...existing, date];
      await persistProgress({ ...progress, [key]: nextDates });
    },
    [now, persistProgress, progress],
  );

  const saveLocation = useCallback(
    async (location: SavedLocation) => {
      await persistSettings({ ...settings, location });
    },
    [persistSettings, settings],
  );

  const saveCalculationMethod = useCallback(
    async (calculationMethod: number) => {
      await persistSettings({ ...settings, calculationMethod });
    },
    [persistSettings, settings],
  );

  const saveAsrSchool = useCallback(
    async (asrSchool: 0 | 1) => {
      await persistSettings({ ...settings, asrSchool });
    },
    [persistSettings, settings],
  );

  const saveQuietSettings = useCallback(
    async (quietModeEnabled: boolean, quietDurationMinutes: 15 | 30 | 45) => {
      await persistSettings({
        ...settings,
        quietModeEnabled,
        quietDurationMinutes,
      });
    },
    [persistSettings, settings],
  );

  const value = useMemo(
    () => ({
      now,
      today: localDateKey(now),
      hydrated,
      progress,
      settings,
      storageError,
      markFajrOnTime,
      markVerseRead,
      toggleAdhkar,
      saveLocation,
      saveCalculationMethod,
      saveAsrSchool,
      saveQuietSettings,
    }),
    [
      now,
      hydrated,
      progress,
      settings,
      storageError,
      markFajrOnTime,
      markVerseRead,
      toggleAdhkar,
      saveLocation,
      saveCalculationMethod,
      saveAsrSchool,
      saveQuietSettings,
    ],
  );

  return (
    <WorshipContext.Provider value={value}>{children}</WorshipContext.Provider>
  );
}

export function useWorship(): WorshipContextValue {
  const context = useContext(WorshipContext);
  if (!context) {
    throw new Error("يجب استخدام useWorship داخل WorshipProvider.");
  }
  return context;
}
