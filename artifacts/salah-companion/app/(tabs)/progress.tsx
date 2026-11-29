import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  MutedText,
  ScreenHeading,
  SkyCard,
  SkyShell,
  useSkyPalette,
} from "@/components/SkyUi";
import { useWorship } from "@/context/WorshipContext";
import { getDailyStreak, localDateKey, toArabicDigits } from "@/lib/worship";

function makeRecentDays(today: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
}

function StreakCard({
  title,
  description,
  count,
  icon,
  dates,
  today,
}: {
  title: string;
  description: string;
  count: number;
  icon: React.ComponentProps<typeof Feather>["name"];
  dates: string[];
  today: Date;
}) {
  const palette = useSkyPalette();
  const completed = new Set(dates);
  const week = makeRecentDays(today);
  return (
    <SkyCard>
      <View style={styles.streakHeader}>
        <View style={[styles.iconWrap, { backgroundColor: palette.cardBorder }]}>
          <Feather name={icon} size={18} color={palette.accent} />
        </View>
        <View style={styles.streakCopy}>
          <Text style={[styles.streakTitle, { color: palette.text }]}>{title}</Text>
          <MutedText>{description}</MutedText>
        </View>
        <View style={styles.streakCount}>
          <Text style={[styles.countNumber, { color: palette.text }]}>
            {toArabicDigits(count)}
          </Text>
          <MutedText>يوم</MutedText>
        </View>
      </View>
      <View style={styles.weekRow}>
        {week.map((date) => {
          const isDone = completed.has(localDateKey(date));
          return (
            <View key={localDateKey(date)} style={styles.dayCell}>
              <View
                style={[
                  styles.dayDot,
                  {
                    backgroundColor: isDone
                      ? palette.accent
                      : "rgba(255, 255, 255, 0.2)",
                  },
                ]}
              >
                {isDone ? (
                  <Feather name="check" size={12} color={palette.isNight ? "#17253b" : "#ffffff"} />
                ) : null}
              </View>
              <Text style={[styles.dayLetter, { color: palette.secondaryText }]}>
                {date.toLocaleDateString("ar-DZ", { weekday: "narrow" })}
              </Text>
            </View>
          );
        })}
      </View>
    </SkyCard>
  );
}

export default function ProgressScreen() {
  const { now, today, progress } = useWorship();
  const palette = useSkyPalette();
  const adhkarDates = [
    ...new Set([
      ...progress.morningAdhkarDates,
      ...progress.eveningAdhkarDates,
    ]),
  ];
  const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    <SkyShell>
      <ScreenHeading
        eyebrow="مواظبتك"
        title="الإنجاز"
        subtitle="سجلّ لطيف للعبادات التي تحرص عليها."
      />

      <SkyCard style={styles.summaryCard}>
        <Text style={[styles.summaryMark, { color: palette.accent }]}>
          بِسْمِ اللَّهِ
        </Text>
        <Text style={[styles.summaryTitle, { color: palette.text }]}>
          يوماً بعد يوم
        </Text>
        <MutedText style={styles.summaryText}>
          تنمو السلاسل بتسجيلك اليومي. يُحتسب الفجر عند تأكيده قبل الشروق، وتكفي جلسة أذكار واحدة لليوم.
        </MutedText>
      </SkyCard>

      <StreakCard
        title="صلاة الفجر في وقتها"
        description="تأكيد قبل الشروق"
        count={getDailyStreak(progress.fajrOnTimeDates, today)}
        icon="sunrise"
        dates={progress.fajrOnTimeDates}
        today={currentDate}
      />
      <StreakCard
        title="آية اليوم"
        description="تُقرأ وتُسجّل كل يوم"
        count={getDailyStreak(progress.verseDates, today)}
        icon="book-open"
        dates={progress.verseDates}
        today={currentDate}
      />
      <StreakCard
        title="الأذكار اليومية"
        description="إتمام جلسة واحدة على الأقل"
        count={getDailyStreak(adhkarDates, today)}
        icon="sun"
        dates={adhkarDates}
        today={currentDate}
      />
      <MutedText style={styles.privacyNote}>
        يبقى سجلّك محفوظاً على هذا الجهاز.
      </MutedText>
    </SkyShell>
  );
}

const styles = StyleSheet.create({
  summaryCard: { alignItems: "center", paddingVertical: 22 },
  summaryMark: {
    fontSize: 23,
    textAlign: "center",
    writingDirection: "rtl",
  },
  summaryTitle: { fontSize: 19, fontWeight: "700" },
  summaryText: { textAlign: "center", maxWidth: 320 },
  streakHeader: { flexDirection: "row", alignItems: "center", gap: 11 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  streakCopy: { flex: 1, gap: 4 },
  streakTitle: { fontSize: 15, fontWeight: "700" },
  streakCount: { alignItems: "center", minWidth: 42 },
  countNumber: { fontSize: 22, fontWeight: "700" },
  weekRow: { flexDirection: "row", justifyContent: "space-between", paddingTop: 7 },
  dayCell: { alignItems: "center", gap: 5 },
  dayDot: {
    width: 25,
    height: 25,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dayLetter: { fontSize: 10, fontWeight: "600" },
  privacyNote: { textAlign: "center", marginBottom: 8 },
});
