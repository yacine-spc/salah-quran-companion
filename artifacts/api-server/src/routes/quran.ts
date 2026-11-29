import { Router, type IRouter } from "express";
import {
  GetQuranDailyVerseQueryParams,
  GetQuranDailyVerseResponse,
  GetQuranSurahParams,
  GetQuranSurahResponse,
  GetQuranSurahsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const QURAN_API = "https://api.alquran.cloud/v1";
const TOTAL_AYAHS = 6236;

type QuranEnvelope = {
  code?: number;
  data?: unknown;
};

type ProviderAyah = {
  number: number;
  numberInSurah: number;
  text: string;
};

type ProviderSurah = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: "Meccan" | "Medinan";
  ayahs: ProviderAyah[];
};

async function fetchQuranData(path: string): Promise<unknown> {
  const response = await fetch(`${QURAN_API}${path}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    throw new Error(`Qur'an service returned HTTP ${response.status}`);
  }

  const envelope = (await response.json()) as QuranEnvelope;
  if (envelope.code !== 200 || envelope.data === undefined) {
    throw new Error("Qur'an service returned an invalid response");
  }
  return envelope.data;
}

router.get("/quran/surahs", async (req, res) => {
  try {
    const data = await fetchQuranData("/surah");
    res.json(GetQuranSurahsResponse.parse(data));
  } catch (error) {
    req.log.error({ err: error }, "Qur'an catalogue request failed");
    res.status(502).json({ message: "The Qur'an catalogue is temporarily unavailable." });
  }
});

router.get("/quran/surahs/:surahNumber", async (req, res) => {
  const params = GetQuranSurahParams.safeParse({
    surahNumber: req.params.surahNumber,
  });
  if (!params.success) {
    res.status(400).json({ message: "Choose a surah number from 1 to 114." });
    return;
  }

  try {
    const data = await fetchQuranData(
      `/surah/${params.data.surahNumber}/editions/quran-uthmani,ar.muyassar,en.sahih`,
    );
    if (!Array.isArray(data) || data.length !== 3) {
      throw new Error("Qur'an service returned unexpected surah data");
    }

    const arabic = data[0] as ProviderSurah;
    const tafsir = data[1] as ProviderSurah;
    const english = data[2] as ProviderSurah;
    if (
      !Array.isArray(arabic.ayahs) ||
      !Array.isArray(tafsir.ayahs) ||
      !Array.isArray(english.ayahs) ||
      arabic.ayahs.length !== tafsir.ayahs.length ||
      arabic.ayahs.length !== english.ayahs.length
    ) {
      throw new Error("Qur'an editions did not align");
    }

    const surah = GetQuranSurahResponse.parse({
      number: arabic.number,
      name: arabic.name,
      englishName: arabic.englishName,
      englishNameTranslation: arabic.englishNameTranslation,
      numberOfAyahs: arabic.numberOfAyahs,
      revelationType: arabic.revelationType,
      ayahs: arabic.ayahs.map((ayah, index) => ({
        number: ayah.number,
        numberInSurah: ayah.numberInSurah,
        text: ayah.text,
        translation: tafsir.ayahs[index]?.text,
        englishTranslation: english.ayahs[index]?.text,
      })),
    });
    res.json(surah);
  } catch (error) {
    req.log.error(
      { err: error, surahNumber: params.data.surahNumber },
      "Qur'an surah request failed",
    );
    res.status(502).json({ message: "This surah is temporarily unavailable." });
  }
});

router.get("/quran/daily-verse", async (req, res) => {
  const requestedDate = req.query.date;
  const query = GetQuranDailyVerseQueryParams.safeParse({
    ...req.query,
    date:
      typeof requestedDate === "string"
        ? new Date(`${requestedDate}T00:00:00.000Z`)
        : requestedDate,
  });
  if (!query.success) {
    res.status(400).json({ message: "A valid date is required." });
    return;
  }

  try {
    const date = query.data.date;
    const firstDayOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
    const selectedDay = Math.floor(
      (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
        firstDayOfYear) /
        86400000,
    );
    const daysInYear =
      new Date(Date.UTC(date.getUTCFullYear(), 1, 29)).getUTCDate() === 29
        ? 366
        : 365;
    const ayahNumber =
      Math.floor((selectedDay * TOTAL_AYAHS) / daysInYear) + 1;
    const data = await fetchQuranData(
      `/ayah/${ayahNumber}/editions/quran-uthmani,ar.muyassar,en.sahih`,
    );
    if (!Array.isArray(data) || data.length !== 3) {
      throw new Error("Qur'an service returned unexpected verse data");
    }

    const arabic = data[0] as ProviderAyah & {
      surah: { number: number; name: string; englishName: string };
    };
    const tafsir = data[1] as ProviderAyah;
    const english = data[2] as ProviderAyah;
    const verse = GetQuranDailyVerseResponse.parse({
      ayahNumber: arabic.number,
      surahNumber: arabic.surah.number,
      numberInSurah: arabic.numberInSurah,
      surahName: arabic.surah.name,
      surahEnglishName: arabic.surah.englishName,
      arabic: arabic.text,
      translation: tafsir.text,
      englishTranslation: english.text,
    });
    res.json(verse);
  } catch (error) {
    req.log.error({ err: error }, "Daily Qur'an verse request failed");
    res.status(502).json({ message: "The daily verse is temporarily unavailable." });
  }
});

export default router;
