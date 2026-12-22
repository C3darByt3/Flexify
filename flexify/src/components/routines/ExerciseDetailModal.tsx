import React from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { Badge, Button } from "@/components/ui";

export interface ExerciseDetailData {
  name: string;
  gifUrl?: string;
  bodyPart?: string;
  targetMuscle?: string;
  secondaryMuscles?: string[];
  equipment?: string;
  instructions: string[];
}

interface ExerciseDetailModalProps {
  exercise: ExerciseDetailData | null;
  onClose: () => void;
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  onClose,
}) => {
  const { colors, radius } = useTheme();

  if (!exercise) return null;

  const steps = exercise.instructions.filter((s) => s.trim().length > 0);

  return (
    <Modal visible={!!exercise} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
              {exercise.name}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {exercise.gifUrl ? (
              <View style={[styles.gifBox, { backgroundColor: "#FFFFFF", borderRadius: radius.lg }]}>
                <Image
                  source={{ uri: exercise.gifUrl }}
                  style={styles.gif}
                  resizeMode="contain"
                />
              </View>
            ) : null}

            <View style={styles.badges}>
              {exercise.bodyPart ? <Badge label={exercise.bodyPart} tone="primary" /> : null}
              {exercise.targetMuscle ? (
                <Badge label={`Target: ${exercise.targetMuscle}`} tone="info" />
              ) : null}
              {exercise.equipment ? (
                <Badge label={exercise.equipment} tone="neutral" />
              ) : null}
            </View>

            {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                  Secondary Muscles
                </Text>
                <View style={styles.badges}>
                  {exercise.secondaryMuscles.map((m) => (
                    <Badge key={m} label={m} tone="neutral" />
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Form Instructions
              </Text>
              {steps.length === 0 ? (
                <Text style={{ color: colors.textMuted }}>
                  No instructions available for this exercise.
                </Text>
              ) : (
                steps.map((step, idx) => (
                  <View key={idx} style={styles.stepRow}>
                    <View style={[styles.stepNum, { backgroundColor: colors.primarySoft }]}>
                      <Text style={[styles.stepNumText, { color: colors.primary }]}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
                  </View>
                ))
              )}
            </View>
          </ScrollView>

          <Button title="Close" variant="secondary" fullWidth onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "86%",
    borderTopWidth: 1,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 19,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    gap: 14,
    paddingBottom: 10,
  },
  gifBox: {
    width: "100%",
    height: 210,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  gif: {
    width: 200,
    height: 200,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: "800",
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
