import { Router, type IRouter } from "express";
import {
  GetPrayerTimesQueryParams,
  GetPrayerTimesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const PRAYER_TIMES_API = "https://api.aladhan.com/v1";

type PrayerTimesEnvelope = {
  code?: number;
  data?: {
    timings?: Record<string, string>;
    date?: {
      readable?: string;
      hijri?: { date?: string };
    };
    meta?: { timezone?: string };
  };
};

function cleanTime(value: string | undefined): string {
  if (!value) throw new Error("Prayer service omitted a required time");
  return value.replace(/\s*\([^)]*\)/g, "").trim();
}

router.get("/prayer-times", async (req, res) => {
  const requestedDate = req.query.date;
  const query = GetPrayerTimesQueryParams.safeParse({
    ...req.query,
    date:
      typeof requestedDate === "string"
        ? new Date(`${requestedDate}T00:00:00.000Z`)
        : requestedDate,
    school:
      req.query.school === undefined
        ? undefined
        : Number(req.query.school),
  });
  if (!query.success) {
    res.status(400).json({ message: "Valid coordinates and date are required." });
    return;
  }

  const { latitude, longitude, date, method, school } = query.data;
  const datePath = `${String(date.getUTCDate()).padStart(2, "0")}-${String(
    date.getUTCMonth() + 1,
  ).padStart(2, "0")}-${date.getUTCFullYear()}`;
  const url = new URL(`${PRAYER_TIMES_API}/timings/${datePath}`);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("method", String(method));
  url.searchParams.set("school", String(school));

  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      throw new Error(`Prayer service returned HTTP ${response.status}`);
    }
    const envelope = (await response.json()) as PrayerTimesEnvelope;
    const data = envelope.data;
    if (
      envelope.code !== 200 ||
      !data?.timings ||
      !data.date?.readable ||
      !data.date.hijri?.date ||
      !data.meta?.timezone
    ) {
      throw new Error("Prayer service returned incomplete data");
    }

    const result = GetPrayerTimesResponse.parse({
      date: data.date.readable,
      hijriDate: data.date.hijri.date,
      timezone: data.meta.timezone,
      timings: {
        fajr: cleanTime(data.timings["Fajr"]),
        sunrise: cleanTime(data.timings["Sunrise"]),
        dhuhr: cleanTime(data.timings["Dhuhr"]),
        asr: cleanTime(data.timings["Asr"]),
        maghrib: cleanTime(data.timings["Maghrib"]),
        isha: cleanTime(data.timings["Isha"]),
      },
    });
    res.json(result);
  } catch (error) {
    req.log.error({ err: error }, "Prayer-times request failed");
    res.status(502).json({ message: "Prayer times are temporarily unavailable." });
  }
});

export default router;
