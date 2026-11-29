import { Feather } from "@expo/vector-icons";
import {
  useGetQuranSurah,
  useGetQuranSurahs,
} from "@workspace/api-client-react";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ErrorState,
  LoadingState,
  MutedText,
  ScreenHeading,
  SkyCard,
  SkyShell,
  useSkyPalette,
} from "@/components/SkyUi";
import { toArabicDigits } from "@/lib/worship";

export default function QuranScreen() {
  const params = useLocalSearchParams<{ surah?: string }>();
  const initialNumber =
    typeof params.surah === "string" ? Number(params.surah) : null;
  const [selectedSurah, setSelectedSurah] = useState<number | null>(
    Number.isInteger(initialNumber) && initialNumber !== null
      ? initialNumber
      : null,
  );
  const [translationLanguage, setTranslationLanguage] = useState<"arabic" | "english">("arabic");
  const palette = useSkyPalette();
  const surahsQuery = useGetQuranSurahs({
    query: { staleTime: 7 * 24 * 60 * 60 * 1000 },
  });
  const surahQuery = useGetQuranSurah(selectedSurah ?? 1, {
    query: {
      enabled: selectedSurah !== null,
      staleTime: 24 * 60 * 60 * 1000,
    },
  });

  useEffect(() => {
    if (typeof params.surah !== "string") return;
    const routeNumber = Number(params.surah);
    if (Number.isInteger(routeNumber) && routeNumber >= 1 && routeNumber <= 114) {
      setSelectedSurah(routeNumber);
    }
  }, [params.surah]);

  return (
    <SkyShell scroll={false}>
      <View style={styles.container}>
        <View style={styles.headingWrap}>
          {selectedSurah !== null ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="العودة إلى قائمة السور"
              onPress={() => setSelectedSurah(null)}
              style={styles.backButton}
              testID="quran-back"
            >
              <Feather name="arrow-right" size={19} color={palette.text} />
            </Pressable>
          ) : null}
          <ScreenHeading
            eyebrow="المصحف الشريف"
            title={selectedSurah === null ? "القرآن الكريم" : "قراءة سورة"}
            subtitle={
              selectedSurah === null
                ? "اختر سورة للبدء بالقراءة."
                : "النص العربي مع التفسير الميسّر."
            }
          />
        </View>

        {selectedSurah === null ? (
          surahsQuery.isLoading ? (
            <SkyCard>
              <LoadingState label="جارٍ تحميل قائمة السور…" />
            </SkyCard>
          ) : surahsQuery.isError ? (
            <SkyCard>
              <ErrorState
                message="تعذّر تحميل قائمة السور."
                onRetry={() => {
                  void surahsQuery.refetch();
                }}
              />
            </SkyCard>
          ) : (
            <>
              <MutedText style={styles.sourceNote}>
                ١١٤ سورة · النص العربي والتفسير الميسّر
              </MutedText>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
              >
                {surahsQuery.data?.map((surah) => (
                  <Pressable
                    key={surah.number}
                    accessibilityRole="button"
                    onPress={() => setSelectedSurah(surah.number)}
                    style={({ pressed }) => [
                      styles.surahRow,
                      {
                        backgroundColor: palette.card,
                        borderColor: palette.cardBorder,
                      },
                      pressed && styles.pressed,
                    ]}
                    testID={`surah-${surah.number}`}
                  >
                    <View style={styles.surahNumber}>
                      <Text
                        style={[styles.surahNumberText, { color: palette.accent }]}
                      >
                        {toArabicDigits(surah.number)}
                      </Text>
                    </View>
                    <View style={styles.surahText}>
                      <Text style={[styles.surahTitle, { color: palette.text }]}>
                        {surah.name}
                      </Text>
                      <MutedText>
                        {toArabicDigits(surah.numberOfAyahs)} آية ·{" "}
                        {surah.revelationType === "Meccan" ? "مكّية" : "مدنيّة"}
                      </MutedText>
                    </View>
                    <Feather
                      name="chevron-left"
                      size={17}
                      color={palette.secondaryText}
                    />
                  </Pressable>
                ))}
                <MutedText style={styles.attribution}>
                  نص القرآن والتفسير الميسّر عبر خدمة القرآن الكريم.
                </MutedText>
              </ScrollView>
            </>
          )
        ) : surahQuery.isLoading ? (
          <SkyCard>
              <LoadingState label="جارٍ فتح السورة…" />
          </SkyCard>
        ) : surahQuery.isError ? (
          <SkyCard>
            <ErrorState
                message="تعذّر تحميل السورة. تحقّق من اتصالك بالإنترنت."
              onRetry={() => {
                void surahQuery.refetch();
              }}
            />
          </SkyCard>
        ) : surahQuery.data ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.readerContent}
          >
            <SkyCard style={styles.surahIntro}>
              <Text style={[styles.readerSurahName, { color: palette.text }]}>
                {surahQuery.data.name}
              </Text>
              <MutedText>
                {toArabicDigits(surahQuery.data.number)} ·{" "}
                {toArabicDigits(surahQuery.data.numberOfAyahs)} آية ·{" "}
                {surahQuery.data.revelationType === "Meccan" ? "مكّية" : "مدنيّة"}
              </MutedText>
            </SkyCard>
            <View style={styles.translationToggle}>
              {([
                ["arabic", "التفسير الميسّر"],
                ["english", "الإنجليزية"],
              ] as const).map(([language, label]) => {
                const selected = translationLanguage === language;
                return (
                  <Pressable
                    key={language}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    accessibilityLabel={
                      language === "arabic"
                        ? "عرض التفسير الميسّر"
                        : "عرض الترجمة الإنجليزية"
                    }
                    onPress={() => setTranslationLanguage(language)}
                    style={[
                      styles.translationOption,
                      {
                        backgroundColor: selected ? palette.card : "transparent",
                        borderColor: selected ? palette.accent : palette.cardBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.translationOptionText, { color: palette.text }]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {surahQuery.data.ayahs.map((ayah) => (
              <View
                key={ayah.number}
                style={[styles.ayahBlock, { borderBottomColor: palette.cardBorder }]}
              >
                <View style={styles.ayahNumber}>
                  <Text style={[styles.ayahNumberText, { color: palette.accent }]}>
                    {toArabicDigits(ayah.numberInSurah)}
                  </Text>
                </View>
                <Text style={[styles.arabicAyah, { color: palette.text }]}>
                  {ayah.text}
                </Text>
                <Text style={[styles.translation, { color: palette.secondaryText }]}>
                  {translationLanguage === "arabic"
                    ? ayah.translation
                    : ayah.englishTranslation}
                </Text>
              </View>
            ))}
            <MutedText style={styles.attribution}>
              التفسير الميسّر والنص القرآني عبر خدمة القرآن الكريم. الترجمة الإنجليزية:
              Saheeh International.
            </MutedText>
          </ScrollView>
        ) : null}
      </View>
    </SkyShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },
  headingWrap: { flexDirection: "row", alignItems: "center", gap: 10 },
  backButton: { padding: 8, marginRight: -8 },
  sourceNote: { marginBottom: 4 },
  listContent: { gap: 9, paddingBottom: 120 },
  surahRow: {
    minHeight: 72,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  surahNumber: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(125, 181, 207, 0.16)",
  },
  surahNumberText: { fontWeight: "700", fontSize: 13 },
  surahText: { flex: 1, gap: 3 },
  surahTitle: { fontSize: 16, fontWeight: "700", textAlign: "right", writingDirection: "rtl" },
  readerContent: { gap: 2, paddingBottom: 120 },
  surahIntro: { alignItems: "center", marginBottom: 8 },
  readerSurahName: {
    fontSize: 27,
    textAlign: "center",
    writingDirection: "rtl",
  },
  ayahBlock: { paddingVertical: 20, borderBottomWidth: StyleSheet.hairlineWidth, gap: 10 },
  ayahNumber: {
    alignSelf: "flex-start",
    minWidth: 28,
    height: 28,
    paddingHorizontal: 7,
    borderRadius: 10,
    backgroundColor: "rgba(125, 181, 207, 0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  ayahNumberText: { fontSize: 12, fontWeight: "700" },
  arabicAyah: {
    fontSize: 27,
    lineHeight: 48,
    textAlign: "right",
    writingDirection: "rtl",
  },
  translation: { fontSize: 15, lineHeight: 24, textAlign: "right", writingDirection: "rtl" },
  translationToggle: { flexDirection: "row", gap: 8 },
  translationOption: { flex: 1, minHeight: 40, borderRadius: 13, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  translationOptionText: { fontSize: 13, fontWeight: "700", writingDirection: "rtl" },
  attribution: { textAlign: "center", paddingVertical: 18 },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
});
