import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  BodyText,
  MutedText,
  PrimaryButton,
  ScreenHeading,
  SkyCard,
  SkyShell,
  useSkyPalette,
} from "@/components/SkyUi";
import { useWorship } from "@/context/WorshipContext";

type AdhkarPeriod = "morning" | "evening";

const ADHKAR_GUIDE = [
  {
    title: "آية الكرسي",
    detail: "تُقرأ مرة واحدة · البقرة ٢:٢٥٥",
    surah: 2,
  },
  {
    title: "الإخلاص والفلق والناس",
    detail: "تُقرأ كل سورة ثلاث مرات · السور ١١٢–١١٤",
    surah: 112,
  },
  {
    title: "التسبيح",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    detail: "يُكرّر ١٠٠ مرة",
  },
];

export default function AdhkarScreen() {
  const { today, progress, toggleAdhkar } = useWorship();
  const palette = useSkyPalette();
  const [period, setPeriod] = useState<AdhkarPeriod>("morning");
  const completedDates =
    period === "morning"
      ? progress.morningAdhkarDates
      : progress.eveningAdhkarDates;
  const isComplete = completedDates.includes(today);

  return (
    <SkyShell>
      <ScreenHeading
        eyebrow="عبادة يومية"
        title="الأذكار"
        subtitle="مساحة لأذكار الصباح والمساء."
      />

      <View style={styles.periodSwitch}>
        {(["morning", "evening"] as const).map((value) => {
          const selected = period === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setPeriod(value)}
              style={[
                styles.periodButton,
                {
                  backgroundColor: selected
                    ? palette.card
                    : "rgba(255, 255, 255, 0.14)",
                  borderColor: selected ? palette.cardBorder : "transparent",
                },
              ]}
              testID={`adhkar-${value}`}
            >
              <Feather
                name={value === "morning" ? "sunrise" : "moon"}
                size={16}
                color={palette.text}
              />
              <Text style={[styles.periodText, { color: palette.text }]}>
                {value === "morning" ? "الصباح" : "المساء"}
              </Text>
              {completedDates.includes(today) && selected ? (
                <Feather name="check-circle" size={15} color={palette.accent} />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <SkyCard>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {period === "morning" ? "ابدأ يومك بذكر الله" : "اختم يومك بذكر الله"}
        </Text>
        <MutedText>
          تذكيرات بتلاوات قرآنية وأذكار مأثورة. افتح السورة لقراءة آياتها والتفسير الميسّر.
        </MutedText>
      </SkyCard>

      {ADHKAR_GUIDE.map((item) => (
        <SkyCard key={item.title}>
          <View style={styles.guideHeading}>
            <View style={[styles.guideIcon, { backgroundColor: palette.cardBorder }]}>
              <Feather
                name={item.surah ? "book-open" : "repeat"}
                size={17}
                color={palette.accent}
              />
            </View>
            <View style={styles.guideText}>
              <Text style={[styles.guideTitle, { color: palette.text }]}>
                {item.title}
              </Text>
              <MutedText>{item.detail}</MutedText>
            </View>
          </View>
          {item.arabic ? (
            <Text style={[styles.arabic, { color: palette.text }]}>
              {item.arabic}
            </Text>
          ) : null}
          {item.surah ? (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/quran",
                  params: { surah: String(item.surah) },
                })
              }
              style={styles.readButton}
            >
              <Text style={[styles.readButtonText, { color: palette.accent }]}>
                افتح في القرآن الكريم
              </Text>
              <Feather name="arrow-up-right" size={15} color={palette.accent} />
            </Pressable>
          ) : null}
        </SkyCard>
      ))}

      <SkyCard style={styles.finishCard}>
        <View style={styles.finishHeading}>
          <View style={styles.finishCopy}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              {period === "morning" ? "جلسة أذكار الصباح" : "جلسة أذكار المساء"}
            </Text>
            <MutedText>
              {isComplete
                ? "سُجّلت هذه الجلسة لهذا اليوم."
                : "سجّل إتمام الجلسة بعد الانتهاء."}
            </MutedText>
          </View>
          {isComplete ? (
            <Feather name="check-circle" size={21} color={palette.accent} />
          ) : null}
        </View>
        <PrimaryButton
          title={isComplete ? "إلغاء تسجيل الجلسة" : "إتمام الجلسة"}
          icon={isComplete ? "rotate-ccw" : "check"}
          onPress={() => {
            void toggleAdhkar(period);
          }}
          testID={`complete-${period}-adhkar`}
        />
        <BodyText style={styles.streakNote}>
          تستمر سلسلة الأذكار اليومية عند تسجيل قراءة جلسة واحدة على الأقل.
        </BodyText>
      </SkyCard>
      <MutedText style={styles.footer}>
        تفتح الإحالات القرآنية السورة كاملة للقراءة.
      </MutedText>
    </SkyShell>
  );
}

const styles = StyleSheet.create({
  periodSwitch: { flexDirection: "row", gap: 9 },
  periodButton: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  periodText: { fontSize: 14, fontWeight: "700" },
  cardTitle: { fontSize: 17, fontWeight: "700", lineHeight: 23 },
  guideHeading: { flexDirection: "row", alignItems: "center", gap: 12 },
  guideIcon: {
    width: 39,
    height: 39,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  guideText: { flex: 1, gap: 4 },
  guideTitle: { fontSize: 15, fontWeight: "700" },
  arabic: {
    fontSize: 24,
    lineHeight: 42,
    writingDirection: "rtl",
    textAlign: "right",
  },
  readButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingTop: 2,
  },
  readButtonText: { fontSize: 13, fontWeight: "700" },
  finishCard: { marginTop: 2 },
  finishHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  finishCopy: { flex: 1, gap: 5 },
  streakNote: { fontSize: 12, lineHeight: 18 },
  footer: { textAlign: "center", marginBottom: 4 },
});
