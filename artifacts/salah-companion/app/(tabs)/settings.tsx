import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import {
  MutedText,
  ScreenHeading,
  SkyCard,
  SkyShell,
  useSkyPalette,
} from "@/components/SkyUi";
import { useWorship } from "@/context/WorshipContext";

const CALCULATION_METHODS = [
  { value: 3, label: "رابطة العالم الإسلامي" },
  { value: 4, label: "أم القرى" },
  { value: 5, label: "الهيئة المصرية العامة للمساحة" },
];

const QUIET_DURATIONS = [15, 30, 45] as const;

export default function SettingsScreen() {
  const {
    settings,
    saveCalculationMethod,
    saveAsrSchool,
    saveQuietSettings,
  } = useWorship();
  const palette = useSkyPalette();

  return (
    <SkyShell>
      <ScreenHeading
        eyebrow="تخصيص"
        title="الإعدادات"
        subtitle="اختر الإعدادات التي تناسب روتينك اليومي."
      />

      <SkyCard>
        <View style={styles.sectionHeading}>
          <Feather name="map-pin" size={18} color={palette.accent} />
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            موقع الصلاة
          </Text>
        </View>
        <Text style={[styles.valueText, { color: palette.text }]}>
          {settings.location?.label ?? "لم يُحدّد"}
        </Text>
        <MutedText>
          تُحسب المواقيت باستخدام موقعك المحفوظ. لتحديثه، استخدم زر الموقع في الشاشة الرئيسية.
        </MutedText>
      </SkyCard>

      <SkyCard>
        <View style={styles.sectionHeading}>
          <Feather name="clock" size={18} color={palette.accent} />
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            حساب المواقيت
          </Text>
        </View>
        <MutedText>طريقة الحساب</MutedText>
        <View style={styles.choiceList}>
          {CALCULATION_METHODS.map((method) => {
            const selected = settings.calculationMethod === method.value;
            return (
              <Pressable
                key={method.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => {
                  void saveCalculationMethod(method.value);
                }}
                style={[
                  styles.choice,
                  {
                    backgroundColor: selected
                      ? palette.cardBorder
                      : "transparent",
                    borderColor: selected ? palette.accent : palette.cardBorder,
                  },
                ]}
                testID={`calculation-${method.value}`}
              >
                <Text style={[styles.choiceText, { color: palette.text }]}>
                  {method.label}
                </Text>
                {selected ? (
                  <Feather name="check" size={16} color={palette.accent} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <MutedText>حساب صلاة العصر</MutedText>
        <View style={styles.schoolRow}>
          {([
            [0, "شافعي"],
            [1, "حنفي"],
          ] as const).map(([value, label]) => {
            const selected = settings.asrSchool === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => {
                  void saveAsrSchool(value);
                }}
                style={[
                  styles.schoolChoice,
                  {
                    backgroundColor: selected
                      ? palette.cardBorder
                      : "transparent",
                    borderColor: selected ? palette.accent : palette.cardBorder,
                  },
                ]}
                testID={`asr-school-${value}`}
              >
                <Text style={[styles.choiceText, { color: palette.text }]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SkyCard>

      <SkyCard>
        <View style={styles.switchRow}>
          <View style={styles.quietIcon}>
            <Feather name="volume-x" size={18} color={palette.accent} />
          </View>
          <View style={styles.switchCopy}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              تذكيرات الهدوء
            </Text>
            <MutedText>
              عرض تذكير داخل التطبيق بعد كل صلاة أثناء استخدامه.
            </MutedText>
          </View>
          <Switch
            value={settings.quietModeEnabled}
            onValueChange={(enabled) => {
              void saveQuietSettings(enabled, settings.quietDurationMinutes);
            }}
            trackColor={{ false: palette.cardBorder, true: palette.accent }}
            testID="quiet-mode-switch"
          />
        </View>
        {settings.quietModeEnabled ? (
          <>
            <View style={styles.notice}>
              <Feather name="info" size={16} color={palette.accent} />
              <MutedText style={styles.noticeText}>
                هذا التذكير لا يكتم صوت الهاتف تلقائياً. لا يسمح iOS للتطبيقات بتغيير وضع الصامت أو التركيز، كما أن هذه النسخة لا تغيّر صوت الجهاز. استخدم أزرار الهاتف بعد ظهور التذكير.
              </MutedText>
            </View>
            <MutedText>مدة التذكير</MutedText>
            <View style={styles.durationRow}>
              {QUIET_DURATIONS.map((minutes) => {
                const selected = settings.quietDurationMinutes === minutes;
                return (
                  <Pressable
                    key={minutes}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      void saveQuietSettings(
                        settings.quietModeEnabled,
                        minutes,
                      );
                    }}
                    style={[
                      styles.durationChoice,
                      {
                        backgroundColor: selected
                          ? palette.cardBorder
                          : "transparent",
                        borderColor: selected
                          ? palette.accent
                          : palette.cardBorder,
                      },
                    ]}
                    testID={`quiet-duration-${minutes}`}
                  >
                    <Text style={[styles.choiceText, { color: palette.text }]}>
                      {minutes} دقيقة
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
      </SkyCard>

      <SkyCard>
        <View style={styles.sectionHeading}>
          <Feather name="shield" size={18} color={palette.accent} />
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            خصوصيتك
          </Text>
        </View>
        <MutedText>
          يُحفظ سجلّ عبادتك وموقعك داخل التطبيق على جهازك. لا يُطلب الموقع إلا عند اختيارك تحديده أو تحديثه.
        </MutedText>
      </SkyCard>
      <MutedText style={styles.footer}>رفيق الصلاة</MutedText>
    </SkyShell>
  );
}

const styles = StyleSheet.create({
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 9 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  valueText: { fontSize: 15, fontWeight: "600" },
  choiceList: { gap: 7 },
  choice: {
    minHeight: 43,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  choiceText: { fontSize: 13, fontWeight: "600" },
  schoolRow: { flexDirection: "row", gap: 9 },
  schoolChoice: {
    flex: 1,
    minHeight: 43,
    borderWidth: 1,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  quietIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  switchCopy: { flex: 1, gap: 4 },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  noticeText: { flex: 1 },
  durationRow: { flexDirection: "row", gap: 8 },
  durationChoice: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: { textAlign: "center", marginBottom: 8 },
});
