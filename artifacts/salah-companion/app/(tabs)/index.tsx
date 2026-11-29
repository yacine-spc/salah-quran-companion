import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useGetPrayerTimes, useGetQuranDailyVerse } from "@workspace/api-client-react";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  BodyText,
  ErrorState,
  LoadingState,
  MutedText,
  PrimaryButton,
  ScreenHeading,
  SkyCard,
  SkyShell,
  TextButton,
  useSkyPalette,
} from "@/components/SkyUi";
import { useWorship } from "@/context/WorshipContext";
import {
  getDailyStreak,
  localDayLabel,
  timeToMinutes,
  toArabicDigits,
  type PrayerTimes,
} from "@/lib/worship";

const PRAYER_ROWS: { key: keyof PrayerTimes; label: string }[] = [
  { key: "fajr", label: "الفجر" },
  { key: "dhuhr", label: "الظهر" },
  { key: "asr", label: "العصر" },
  { key: "maghrib", label: "المغرب" },
  { key: "isha", label: "العشاء" },
];

function StreakMetric({ label, value }: { label: string; value: number }) {
  const palette = useSkyPalette();
  return (
    <View style={styles.metric}>
      <Text style={[styles.metricValue, { color: palette.text }]}>
        {toArabicDigits(value)}
      </Text>
      <Text style={[styles.metricLabel, { color: palette.secondaryText }]}>
        {label}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const {
    now,
    today,
    progress,
    settings,
    hydrated,
    markFajrOnTime,
    markVerseRead,
    saveLocation,
  } = useWorship();
  const palette = useSkyPalette();
  const [permission, requestPermission] = Location.useForegroundPermissions();
  const [locationBusy, setLocationBusy] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const verseQuery = useGetQuranDailyVerse(
    { date: today },
    { query: { staleTime: 24 * 60 * 60 * 1000 } },
  );
  const prayerQuery = useGetPrayerTimes(
    {
      latitude: settings.location?.latitude ?? 0,
      longitude: settings.location?.longitude ?? 0,
      date: today,
      method: settings.calculationMethod,
      school: settings.asrSchool,
    },
    {
      query: {
        enabled: Boolean(settings.location),
        staleTime: 30 * 60 * 1000,
      },
    },
  );

  const chooseLocation = async () => {
    setLocationError(null);
    setLocationBusy(true);
    try {
      if (!permission || (!permission.granted && permission.canAskAgain)) {
        const result = await requestPermission();
        if (!result.granted) {
          setLocationError(
            "نحتاج إلى إذن الموقع لحساب مواقيت الصلاة.",
          );
          return;
        }
      } else if (!permission.granted && !permission.canAskAgain) {
        setLocationError("فعّل إذن الموقع من إعدادات الجهاز للمتابعة.");
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;
      let label = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      if (Platform.OS !== "web") {
        const places = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        const place = places[0];
        if (place) {
          label =
            [place.city, place.region, place.country]
              .filter(Boolean)
              .slice(0, 2)
              .join(", ") || label;
        }
      }
      await saveLocation({ latitude, longitude, label });
    } catch {
      setLocationError("تعذّر تحديد موقعك. تحقّق من إعدادات الجهاز ثم حاول مجدداً.");
    } finally {
      setLocationBusy(false);
    }
  };

  const openLocationSettings = async () => {
    if (Platform.OS !== "web") {
      await Linking.openSettings();
    }
  };

  const prayerTimes = prayerQuery.data?.timings;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const fajrMinutes = prayerTimes ? timeToMinutes(prayerTimes.fajr) : null;
  const sunriseMinutes = prayerTimes ? timeToMinutes(prayerTimes.sunrise) : null;
  const fajrIsOnTime =
    fajrMinutes !== null &&
    sunriseMinutes !== null &&
    currentMinutes >= fajrMinutes &&
    currentMinutes < sunriseMinutes;
  const fajrCompleted = progress.fajrOnTimeDates.includes(today);
  const adhkarCompletedDates = [
    ...new Set([
      ...progress.morningAdhkarDates,
      ...progress.eveningAdhkarDates,
    ]),
  ];
  const fajrStreak = getDailyStreak(progress.fajrOnTimeDates, today);
  const verseStreak = getDailyStreak(progress.verseDates, today);
  const adhkarStreak = getDailyStreak(adhkarCompletedDates, today);

  let nextPrayer: { label: string; time: string; minutesAway: number } | null =
    null;
  if (prayerTimes) {
    const upcoming = PRAYER_ROWS.map((row) => ({
      label: row.label,
      time: prayerTimes[row.key],
      minutes: timeToMinutes(prayerTimes[row.key]),
    })).find((row) => row.minutes > currentMinutes);
    const next = upcoming ?? {
      label: "الفجر",
      time: prayerTimes.fajr,
      minutes: timeToMinutes(prayerTimes.fajr),
    };
    nextPrayer = {
      label: next.label,
      time: next.time,
      minutesAway:
        next.minutes > currentMinutes
          ? next.minutes - currentMinutes
          : next.minutes + 1440 - currentMinutes,
    };
  }

  const recentPrayer = prayerTimes
    ? PRAYER_ROWS.map((row) => ({
        label: row.label,
        minutes: timeToMinutes(prayerTimes[row.key]),
      }))
        .filter((prayer) => prayer.minutes <= currentMinutes)
        .at(-1)
    : undefined;
  const quietMinutesLeft = recentPrayer
    ? settings.quietDurationMinutes - (currentMinutes - recentPrayer.minutes)
    : 0;
  const quietMessage =
    settings.quietModeEnabled && recentPrayer && quietMinutesLeft > 0
       ? `مرّت صلاة ${recentPrayer.label}. لم يُكتم صوت الهاتف تلقائياً؛ استخدم أزرار الجهاز لإسكاته خلال ${toArabicDigits(quietMinutesLeft)} دقيقة.`
      : null;

  return (
    <SkyShell>
      <View style={styles.topline}>
        <View>
          <Text style={[styles.greeting, { color: palette.secondaryText }]}>
            {localDayLabel(now)}
          </Text>
            <Text style={[styles.brand, { color: palette.text }]}>السلام عليكم</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="فتح الإعدادات"
          onPress={() => router.push("/(tabs)/settings")}
          style={styles.settingsButton}
          testID="home-settings"
        >
          <Feather name="sliders" size={19} color={palette.text} />
        </Pressable>
      </View>

      {!hydrated ? (
        <SkyCard>
          <LoadingState label="جارٍ تجهيز مساحتك اليومية…" />
        </SkyCard>
      ) : null}

      <SkyCard>
        <View style={styles.locationRow}>
          <View style={styles.locationText}>
            <Text style={[styles.eyebrow, { color: palette.secondaryText }]}>
              مواقيت الصلاة
            </Text>
            <Text style={[styles.locationName, { color: palette.text }]}>
              {settings.location?.label ?? "حدّد موقعك"}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="تحديث الموقع"
            onPress={chooseLocation}
            disabled={locationBusy}
            testID="home-location"
          >
            <Feather
              name={locationBusy ? "loader" : "crosshair"}
              size={20}
              color={palette.accent}
            />
          </Pressable>
        </View>

        {!settings.location ? (
          <>
            <MutedText>
              اسمح بالوصول إلى موقعك لحساب مواقيت الصلاة لهذا اليوم.
            </MutedText>
            <PrimaryButton
              title={locationBusy ? "جارٍ تحديد الموقع…" : "استخدم موقعي"}
              icon="map-pin"
              onPress={chooseLocation}
              disabled={locationBusy}
              testID="use-location"
            />
          </>
        ) : prayerQuery.isLoading ? (
          <LoadingState label="جارٍ تحميل مواقيت الصلاة…" />
        ) : prayerQuery.isError ? (
          <ErrorState
            message="تعذّر تحميل مواقيت الصلاة. تحقّق من اتصالك بالإنترنت."
            onRetry={() => {
              void prayerQuery.refetch();
            }}
          />
        ) : prayerTimes ? (
          <>
            <View style={styles.nextPrayer}>
              <View>
                <MutedText>الصلاة القادمة</MutedText>
                <Text style={[styles.nextPrayerName, { color: palette.text }]}>
                  {nextPrayer?.label}
                </Text>
              </View>
              <View style={styles.nextTime}>
                <Text style={[styles.nextPrayerTime, { color: palette.text }]}>
                  {toArabicDigits(nextPrayer?.time ?? "")}
                </Text>
                <MutedText>
                  {nextPrayer?.minutesAway
                    ? `${toArabicDigits(Math.floor(nextPrayer.minutesAway / 60))} س ${toArabicDigits(nextPrayer.minutesAway % 60)} د`
                    : "الآن"}
                </MutedText>
              </View>
            </View>
            <View style={[styles.prayerGrid, { borderTopColor: palette.cardBorder }]}>
              {PRAYER_ROWS.map((prayer) => {
                const isNext = nextPrayer?.label === prayer.label;
                return (
                  <View key={prayer.key} style={styles.prayerItem}>
                    <Text
                      style={[
                        styles.prayerLabel,
                        { color: isNext ? palette.accent : palette.secondaryText },
                      ]}
                    >
                      {prayer.label}
                    </Text>
                    <Text style={[styles.prayerTime, { color: palette.text }]}>
                      {toArabicDigits(prayerTimes[prayer.key])}
                    </Text>
                  </View>
                );
              })}
            </View>
            <MutedText>
              {toArabicDigits(prayerQuery.data?.hijriDate ?? "")} هـ · التوقيت المحلي
            </MutedText>
          </>
        ) : null}

        {locationError ? (
          <View style={styles.inlineError}>
            <MutedText>{locationError}</MutedText>
            {permission?.status === "denied" && !permission.canAskAgain ? (
              <TextButton
                title={Platform.OS === "web" ? "تحقّق من أذونات المتصفح" : "افتح الإعدادات"}
                onPress={() => {
                  void openLocationSettings();
                }}
              />
            ) : null}
          </View>
        ) : null}
      </SkyCard>

      {quietMessage ? (
        <SkyCard style={styles.quietCard}>
          <View style={styles.quietTitle}>
            <Feather name="volume-x" size={18} color={palette.accent} />
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              تذكيرات الهدوء مفعّلة
            </Text>
          </View>
          <MutedText>{quietMessage}</MutedText>
          <TextButton
            title="إدارة تذكيرات الهدوء"
            onPress={() => router.push("/(tabs)/settings")}
          />
        </SkyCard>
      ) : null}

      <SkyCard>
        <View style={styles.cardHeadingRow}>
          <View>
            <Text style={[styles.eyebrow, { color: palette.secondaryText }]}>
              يومك مع العبادة
            </Text>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              خطوات صغيرة كل يوم
            </Text>
          </View>
          <TextButton
            title="عرض الكل"
            onPress={() => router.push("/(tabs)/progress")}
          />
        </View>
        <View style={styles.metricsRow}>
          <StreakMetric label="الفجر في وقته" value={fajrStreak} />
          <StreakMetric label="آية اليوم" value={verseStreak} />
          <StreakMetric label="الأذكار اليومية" value={adhkarStreak} />
        </View>
      </SkyCard>

      <SkyCard>
        <View style={styles.cardHeadingRow}>
          <View>
            <Text style={[styles.eyebrow, { color: palette.secondaryText }]}>
              آية اليوم
            </Text>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              لحظة مع القرآن
            </Text>
          </View>
          <Feather name="book-open" size={19} color={palette.accent} />
        </View>
        {verseQuery.isLoading ? (
          <LoadingState label="جارٍ فتح آية اليوم…" />
        ) : verseQuery.isError ? (
          <ErrorState
            message="تعذّر تحميل آية اليوم."
            onRetry={() => {
              void verseQuery.refetch();
            }}
          />
        ) : verseQuery.data ? (
          <>
            <Text
              style={[styles.arabicVerse, { color: palette.text }]}
              accessibilityLabel="آية قرآنية"
            >
              {verseQuery.data.arabic}
            </Text>
            <MutedText>
              {verseQuery.data.surahName} · {toArabicDigits(verseQuery.data.surahNumber)}:
              {toArabicDigits(verseQuery.data.numberInSurah)}
            </MutedText>
            <MutedText>التفسير الميسّر</MutedText>
            <BodyText>{verseQuery.data.translation}</BodyText>
            {progress.verseDates.includes(today) ? (
              <View style={styles.completedLine}>
                <Feather name="check-circle" size={17} color={palette.accent} />
                <MutedText>تمّت قراءة آية اليوم</MutedText>
              </View>
            ) : (
              <PrimaryButton
                title="سجّلت قراءة آية اليوم"
                icon="check"
                onPress={() => {
                  void markVerseRead();
                }}
                testID="mark-verse-read"
              />
            )}
          </>
        ) : null}
        <TextButton
          title="افتح القرآن الكريم"
          onPress={() => router.push("/(tabs)/quran")}
        />
      </SkyCard>

      <SkyCard>
        <View style={styles.cardHeadingRow}>
          <View>
            <Text style={[styles.eyebrow, { color: palette.secondaryText }]}>
              صلاة الفجر
            </Text>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              ابدأ يومك بالفجر
            </Text>
          </View>
          <Feather name="sunrise" size={19} color={palette.accent} />
        </View>
        <MutedText>
          يُحتسب يومك في هذه السلسلة عند تأكيد الصلاة خلال وقت الفجر وقبل الشروق.
        </MutedText>
        {fajrCompleted ? (
          <View style={styles.completedLine}>
            <Feather name="check-circle" size={17} color={palette.accent} />
            <MutedText>احتُسب الفجر لهذا اليوم</MutedText>
          </View>
        ) : !settings.location ? (
          <MutedText>حدّد موقعك للتحقّق من وقت الفجر المحلي.</MutedText>
        ) : prayerQuery.isLoading || !prayerTimes ? (
          <MutedText>نحتاج إلى مواقيت الصلاة المحلية للتحقّق من وقت الفجر.</MutedText>
        ) : (
          <PrimaryButton
            title={
              fajrIsOnTime
                ? "صلّيت الفجر في وقته"
                : currentMinutes < (fajrMinutes ?? 0)
                  ? `يبدأ الفجر الساعة ${toArabicDigits(prayerTimes.fajr)}`
                  : "انتهى وقت الفجر"
            }
            icon={fajrIsOnTime ? "check" : "sunrise"}
            onPress={() => {
              void markFajrOnTime();
            }}
            disabled={!fajrIsOnTime}
            testID="mark-fajr-on-time"
          />
        )}
      </SkyCard>

      <SkyCard>
        <View style={styles.cardHeadingRow}>
          <View>
            <Text style={[styles.eyebrow, { color: palette.secondaryText }]}>
              أذكار الصباح والمساء
            </Text>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              خصّص وقتاً للأذكار
            </Text>
          </View>
          <Feather name="sun" size={19} color={palette.accent} />
        </View>
        <MutedText>
          سجّل قراءة إحدى جلسات الأذكار لمواصلة سلسلتك اليومية.
        </MutedText>
        <Link href="/(tabs)/adhkar" asChild>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.linkButton,
              { backgroundColor: palette.cardBorder },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.linkText, { color: palette.text }]}>
              افتح الأذكار
            </Text>
            <Feather name="arrow-up-right" size={17} color={palette.text} />
          </Pressable>
        </Link>
      </SkyCard>

      {progress.verseDates.length > 0 ||
      progress.fajrOnTimeDates.length > 0 ? null : (
        <MutedText style={styles.footerNote}>
          يُحفظ سجل عبادتك على هذا الجهاز فقط.
        </MutedText>
      )}
    </SkyShell>
  );
}

const styles = StyleSheet.create({
  topline: {
    marginTop: 4,
    marginBottom: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: { fontSize: 12, fontWeight: "600", marginBottom: 4 },
  brand: { fontSize: 24, fontWeight: "700", letterSpacing: -0.5 },
  settingsButton: { padding: 11 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  locationText: { flex: 1, gap: 4 },
  eyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 1.15 },
  locationName: { fontSize: 18, fontWeight: "700" },
  nextPrayer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
  },
  nextPrayerName: { fontSize: 25, fontWeight: "700", marginTop: 3 },
  nextTime: { alignItems: "flex-end", gap: 3 },
  nextPrayerTime: { fontSize: 21, fontWeight: "700" },
  prayerGrid: {
    borderTopWidth: 1,
    paddingTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 5,
  },
  prayerItem: { alignItems: "center", gap: 6, minWidth: 47 },
  prayerLabel: { fontSize: 11, fontWeight: "700" },
  prayerTime: { fontSize: 12, fontWeight: "600" },
  inlineError: { gap: 4 },
  cardHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  cardTitle: { fontSize: 17, fontWeight: "700", letterSpacing: -0.2 },
  metricsRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  metric: { flex: 1, alignItems: "center", gap: 4 },
  metricValue: { fontSize: 24, fontWeight: "700" },
  metricLabel: { fontSize: 10, textAlign: "center", lineHeight: 14 },
  arabicVerse: {
    fontSize: 28,
    lineHeight: 48,
    textAlign: "right",
    writingDirection: "rtl",
  },
  completedLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  quietCard: { gap: 9 },
  quietTitle: { flexDirection: "row", alignItems: "center", gap: 9 },
  linkButton: {
    minHeight: 44,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  linkText: { fontSize: 14, fontWeight: "700" },
  pressed: { opacity: 0.75 },
  footerNote: { textAlign: "center", marginTop: 2, marginBottom: 6 },
});
