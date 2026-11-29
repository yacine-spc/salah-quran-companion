import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useColors } from "@/hooks/useColors";
import { useWorship } from "@/context/WorshipContext";
import { getSkyPalette, type SkyPalette } from "@/lib/worship";

export function useSkyPalette(): SkyPalette {
  const { now } = useWorship();
  return getSkyPalette(now.getHours() + now.getMinutes() / 60);
}

export function SkyShell({
  children,
  scroll = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const palette = useSkyPalette();
  const webInsets =
    Platform.OS === "web" ? { paddingTop: 67, paddingBottom: 34 } : undefined;

  return (
    <LinearGradient
      colors={[palette.sky, palette.horizon]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={styles.fill}
    >
      <StatusBar style={palette.isNight ? "light" : "dark"} />
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={[styles.fill, webInsets]}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

export function ScreenHeading({
  title,
  subtitle,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  const palette = useSkyPalette();
  return (
    <View style={styles.heading}>
      {eyebrow ? (
      <Text style={[styles.eyebrow, { color: palette.secondaryText }]}>
          {eyebrow.toUpperCase()}
        </Text>
      ) : null}
      <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: palette.secondaryText }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function SkyCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = useSkyPalette();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.card, borderColor: palette.cardBorder },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  icon,
  testID,
  style,
}: {
  title: string;
  onPress: PressableProps["onPress"];
  disabled?: boolean;
  icon?: React.ComponentProps<typeof Feather>["name"];
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.primaryButton,
        { backgroundColor: colors.primary },
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      {icon ? (
        <Feather name={icon} size={17} color={colors.primaryForeground} />
      ) : null}
      <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function TextButton({
  title,
  onPress,
  testID,
}: {
  title: string;
  onPress: PressableProps["onPress"];
  testID?: string;
}) {
  const palette = useSkyPalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}
    >
      <Text style={[styles.textButtonText, { color: palette.accent }]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function BodyText({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const palette = useSkyPalette();
  return (
    <Text style={[styles.bodyText, { color: palette.text }, style]}>
      {children}
    </Text>
  );
}

export function MutedText({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const palette = useSkyPalette();
  return (
    <Text
      style={[
        styles.mutedText,
        { color: palette.secondaryText },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function LoadingState({ label }: { label: string }) {
  const palette = useSkyPalette();
  return (
    <View style={styles.state}>
      <ActivityIndicator color={palette.accent} />
      <MutedText>{label}</MutedText>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const palette = useSkyPalette();
  return (
    <View style={styles.state}>
      <Feather name="cloud-off" size={22} color={palette.accent} />
      <MutedText style={styles.centered}>{message}</MutedText>
      <TextButton title="حاول مرة أخرى" onPress={onRetry} />
    </View>
  );
}

export function InlineLabel({ children }: { children: React.ReactNode }) {
  const palette = useSkyPalette();
  return (
    <Text style={[styles.inlineLabel, { color: palette.secondaryText }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
    gap: 16,
  },
  heading: { gap: 6, marginTop: 8, marginBottom: 4, alignItems: "flex-start" },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 1.4 },
  title: { fontSize: 29, fontWeight: "700", letterSpacing: -0.6, textAlign: "right", writingDirection: "rtl" },
  subtitle: { fontSize: 14, lineHeight: 20, textAlign: "right", writingDirection: "rtl" },
  card: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    gap: 12,
  },
  primaryButton: {
    minHeight: 48,
    paddingHorizontal: 17,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  primaryButtonText: { fontSize: 14, fontWeight: "700", writingDirection: "rtl" },
  textButton: { paddingVertical: 8, alignSelf: "flex-start" },
  textButtonText: { fontSize: 14, fontWeight: "700" },
  pressed: { opacity: 0.76, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.48 },
  bodyText: { fontSize: 15, lineHeight: 22, textAlign: "right", writingDirection: "rtl" },
  mutedText: { fontSize: 13, lineHeight: 19, textAlign: "right", writingDirection: "rtl" },
  inlineLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8 },
  state: { minHeight: 112, alignItems: "center", justifyContent: "center", gap: 10 },
  centered: { textAlign: "center" },
});
