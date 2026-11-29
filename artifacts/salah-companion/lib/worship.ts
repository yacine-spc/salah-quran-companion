export type PrayerTimes = {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

export type SkyPalette = {
  sky: string;
  horizon: string;
  text: string;
  secondaryText: string;
  card: string;
  cardBorder: string;
  accent: string;
  isNight: boolean;
};

const SKY_STOPS = [
  { hour: 0, sky: "#0a1931", horizon: "#183653" },
  { hour: 4.5, sky: "#112644", horizon: "#425476" },
  { hour: 6.5, sky: "#81badc", horizon: "#f3c49d" },
  { hour: 9, sky: "#91cdea", horizon: "#dff3f6" },
  { hour: 15.5, sky: "#abd9ed", horizon: "#eef7f7" },
  { hour: 18, sky: "#d89083", horizon: "#41567b" },
  { hour: 20.5, sky: "#111c39", horizon: "#263d61" },
  { hour: 24, sky: "#0a1931", horizon: "#183653" },
];

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}

function mixHex(start: string, end: string, amount: number): string {
  const from = hexToRgb(start);
  const to = hexToRgb(end);
  const channels = from.map((value, index) =>
    Math.round(value + (to[index] - value) * amount),
  );
  return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function getSkyPalette(hour: number): SkyPalette {
  const normalizedHour = Math.max(0, Math.min(24, hour));
  let start = SKY_STOPS[0];
  let end = SKY_STOPS[1];

  for (let index = 0; index < SKY_STOPS.length - 1; index += 1) {
    const current = SKY_STOPS[index];
    const next = SKY_STOPS[index + 1];
    if (normalizedHour >= current.hour && normalizedHour <= next.hour) {
      start = current;
      end = next;
      break;
    }
  }

  const progress =
    (normalizedHour - start.hour) / Math.max(end.hour - start.hour, 1);
  const sky = mixHex(start.sky, end.sky, progress);
  const horizon = mixHex(start.horizon, end.horizon, progress);
  const isNight = normalizedHour < 5.5 || normalizedHour >= 19.5;

  return {
    sky,
    horizon,
    text: isNight ? "#f5f8ff" : "#18394a",
    secondaryText: isNight ? "#c3d2e2" : "#526f7d",
    card: isNight ? "rgba(12, 24, 48, 0.66)" : "rgba(248, 253, 255, 0.72)",
    cardBorder: isNight ? "rgba(227, 239, 255, 0.16)" : "rgba(255, 255, 255, 0.75)",
    accent: isNight ? "#e8bd7b" : "#286f91",
    isNight,
  };
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDailyStreak(dates: string[], today: string): number {
  const completed = new Set(dates);
  let cursor = new Date(`${today}T00:00:00`);

  if (!completed.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let count = 0;
  while (completed.has(localDateKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function timeToMinutes(value: string): number {
  const [hours = "0", minutes = "0"] = value.split(":");
  return Number(hours) * 60 + Number(minutes);
}

export function localDayLabel(date: Date): string {
  return date.toLocaleDateString("ar-DZ", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}
