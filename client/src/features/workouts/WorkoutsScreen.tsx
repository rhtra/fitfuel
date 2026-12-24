import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { api, type Plan } from "../../api";

const goals = [
  { label: "Build Muscle", value: "muscle" },
  { label: "Lose Fat", value: "fat_loss" },
  { label: "General Fitness", value: "fitness" },
];

const levels = ["beginner", "intermediate", "advanced"];
const trainingDays = [3, 4, 5, 6];
const equipmentOptions = [
  { label: "Full Gym", value: "full gym" },
  { label: "Home", value: "home" },
];
export default function WorkoutsScreen() {
  const [goal, setGoal] = useState("muscle");
  const [level, setLevel] = useState("beginner");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [equipment, setEquipment] = useState("full gym");

  const [previousPlanIds, setPreviousPlanIds] = useState<string[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await api.recommend({
        goal,
        level,
        daysPerWeek,
        equipment,
        excludePlanIds: previousPlanIds,
      });

      setPlan(result);
      setPreviousPlanIds((previous) => [...previous, result.id]);
    } catch (err) {
      console.error("Workout recommendation failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate workout plan. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Workout Plan Results */}
      {plan ? (
        <View style={styles.results}>
          <Text style={styles.resultsHeading}>Your Workout Plan</Text>

          <View style={styles.planCard}>
            <Text style={styles.planName}>{plan.name}</Text>

            <Text style={styles.planDescription}>{plan.description}</Text>

            <View style={styles.planInfo}>
              <Text style={styles.infoText}>Goal: {plan.goal}</Text>
              <Text style={styles.infoText}>Level: {plan.level}</Text>
              <Text style={styles.infoText}>
                {plan.daysPerWeek} days per week
              </Text>
            </View>
          </View>

          {plan.schedule?.map((day, index) => (
            <View key={`${day.day}-${index}`} style={styles.dayCard}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{day.day}</Text>
                <Text style={styles.dayFocus}>{day.focus}</Text>
              </View>

              {day.exercises?.map((exercise, exerciseIndex) => (
                <View
                  key={`${exercise.name}-${exerciseIndex}`}
                  style={styles.exercise}
                >
                  <View style={styles.exerciseNumber}>
                    <Text style={styles.exerciseNumberText}>
                      {exerciseIndex + 1}
                    </Text>
                  </View>

                  <View style={styles.exerciseDetails}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>

                    <Text style={styles.exerciseInfo}>
                      {exercise.sets} sets × {exercise.reps} reps
                    </Text>

                    <Text style={styles.exerciseRest}>
                      Rest: {exercise.restSeconds} seconds
                    </Text>
                  </View>
                </View>
              ))}

              {(!day.exercises || day.exercises.length === 0) && (
                <Text style={styles.emptyText}>
                  No exercises assigned for this day.
                </Text>
              )}
            </View>
          ))}

          <View style={styles.buttonRow}>
            <Pressable
              style={styles.secondaryButton}
              onPress={handleGenerate}
              disabled={loading}
            >
              <Text style={styles.secondaryButtonText}>
                Generate Another Plan
              </Text>
            </Pressable>

            <Pressable
              style={styles.backButton}
              onPress={() => setPlan(null)}
              disabled={loading}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          {" "}
          <Text style={styles.heading}>Workout Planner</Text>
          <Text style={styles.subtitle}>
            Create a workout plan based on your fitness goals and available
            training equipment.
          </Text>
          {/* Fitness Goal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              1. What's your fitness goal?
            </Text>

            <View style={styles.optionList}>
              {goals.map((item) => (
                <OptionButton
                  key={item.value}
                  label={item.label}
                  selected={goal === item.value}
                  onPress={() => setGoal(item.value)}
                />
              ))}
            </View>
          </View>
          {/* Experience Level */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. Experience Level</Text>

            <View style={styles.optionRow}>
              {levels.map((item) => (
                <OptionButton
                  key={item}
                  label={item.charAt(0).toUpperCase() + item.slice(1)}
                  selected={level === item}
                  onPress={() => setLevel(item)}
                />
              ))}
            </View>
          </View>
          {/* Training Days */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3. Training Days Per Week</Text>

            <View style={styles.optionRow}>
              {trainingDays.map((day) => (
                <OptionButton
                  key={day}
                  label={`${day} Days`}
                  selected={daysPerWeek === day}
                  onPress={() => setDaysPerWeek(day)}
                />
              ))}
            </View>
          </View>
          {/* Equipment */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>4. Available Equipment</Text>

            <View style={styles.optionRow}>
              {equipmentOptions.map((item) => (
                <OptionButton
                  key={item.value}
                  label={item.label}
                  selected={equipment === item.value}
                  onPress={() => setEquipment(item.value)}
                />
              ))}
            </View>
          </View>
          {/* Generate Button */}
          <Pressable
            style={[styles.generateButton, loading && styles.disabledButton]}
            onPress={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.generateButtonText}>
                Generate My Workout Plan
              </Text>
            )}
          </Pressable>
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

// Reusable selection component
function OptionButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.optionButton, selected && styles.selectedOption]}
    >
      <Text style={[styles.optionText, selected && styles.selectedOptionText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7f5",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#17251b",
  },
  subtitle: {
    color: "#647067",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
    marginBottom: 24,
  },
  section: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#17251b",
    marginBottom: 14,
  },
  optionList: {
    gap: 10,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionButton: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 9,
    paddingVertical: 11,
    paddingHorizontal: 13,
    backgroundColor: "#ffffff",
  },
  selectedOption: {
    backgroundColor: "#dcfce7",
    borderColor: "#16a34a",
  },
  optionText: {
    color: "#4b5563",
    fontWeight: "600",
    fontSize: 13,
  },
  selectedOptionText: {
    color: "#166534",
  },
  generateButton: {
    backgroundColor: "#16a34a",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  generateButtonText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  errorBox: {
    backgroundColor: "#fee2e2",
    padding: 14,
    borderRadius: 10,
    marginTop: 16,
  },
  errorText: {
    color: "#b91c1c",
  },
  results: {
    marginTop: 28,
  },
  resultsHeading: {
    fontSize: 23,
    fontWeight: "800",
    color: "#17251b",
    marginBottom: 14,
  },
  planCard: {
    backgroundColor: "#166534",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  planName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
  },
  planDescription: {
    color: "#dcfce7",
    lineHeight: 21,
    marginTop: 8,
  },
  planInfo: {
    marginTop: 16,
    gap: 6,
  },
  infoText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },
  dayCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
  },
  dayHeader: {
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 12,
  },
  dayTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#17251b",
  },
  dayFocus: {
    color: "#16a34a",
    fontWeight: "600",
    marginTop: 4,
  },
  exercise: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  exerciseNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#dcfce7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  exerciseNumberText: {
    color: "#166534",
    fontWeight: "800",
  },
  exerciseDetails: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#17251b",
  },
  exerciseInfo: {
    color: "#4b5563",
    marginTop: 4,
  },
  exerciseRest: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 3,
  },
  emptyText: {
    color: "#647067",
  },

  secondaryButtonText: {
    color: "#15803d",
    fontWeight: "700",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },

  secondaryButton: {
    flex: 2,
    borderWidth: 1,
    borderColor: "#16a34a",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  backButton: {
    flex: 1,
    backgroundColor: "#e5e7eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  backButtonText: {
    color: "#374151",
    fontWeight: "700",
  },
});
