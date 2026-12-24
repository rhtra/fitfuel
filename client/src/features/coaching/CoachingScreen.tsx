import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { api, type Coach } from "../../api";

export default function CoachingScreen() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [imageErrors, setImageErrors] = useState<string[]>([]);

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [scheduledTime, setScheduledTime] = useState<Date | null>(null);

  const [pickerMode, setPickerMode] = useState<"date" | "time" | null>(null);
  const [notes, setNotes] = useState("");

  const [booking, setBooking] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api.coaches();
        setCoaches(data);
      } catch (err) {
        console.error("Failed to fetch coaches:", err);
        setError("Unable to load coaches. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCoaches();
  }, []);

  const handleBooking = async () => {
    if (!selectedCoach) return;

    if (
      !customerName.trim() ||
      !email.trim() ||
      !scheduledDate ||
      !scheduledTime
    ) {
      setBookingError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setBookingError("Please enter a valid email address.");
      return;
    }

    const bookingDate = new Date(scheduledDate);
    bookingDate.setHours(
      scheduledTime.getHours(),
      scheduledTime.getMinutes(),
      0,
      0
    );

    if (bookingDate <= new Date()) {
      setBookingError("Please select a future date and time.");
      return;
    }

    try {
      setBooking(true);
      setBookingError("");

      await api.book({
        coachId: selectedCoach.id,
        customerName: customerName.trim(),
        email: email.trim(),
        scheduledAt: bookingDate.toISOString(),
        notes: notes.trim(),
      });

      setBookingMessage(
        `Your booking request with ${selectedCoach.name} was submitted!`
      );

      setCustomerName("");
      setEmail("");
      setNotes("");
      setScheduledDate(null);
      setScheduledTime(null);
      setModalVisible(false);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Unable to submit booking."
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={styles.muted}>Loading coaches...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => {
            setLoading(true);
            setError("");
            api
              .coaches()
              .then(setCoaches)
              .catch(() => setError("Unable to load coaches."))
              .finally(() => setLoading(false));
          }}
        >
          <Text style={styles.buttonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Find Your Coach</Text>
      <Text style={styles.subtitle}>
        Work with experienced fitness professionals to reach your goals.
      </Text>

      {bookingMessage ? (
        <View style={styles.successBox}>
          <Text style={styles.successText}>{bookingMessage}</Text>
        </View>
      ) : null}

      {coaches.length === 0 ? (
        <Text style={styles.muted}>No coaches are available right now.</Text>
      ) : (
        coaches.map((coach) => {
          const hasImageError = imageErrors.includes(coach.id);

          return (
            <View key={coach.id} style={styles.card}>
              {coach.imageUrl && !hasImageError ? (
                <Image
                  source={{ uri: coach.imageUrl }}
                  style={styles.coachImage}
                  resizeMode="cover"
                  onError={() =>
                    setImageErrors((current) =>
                      current.includes(coach.id)
                        ? current
                        : [...current, coach.id]
                    )
                  }
                />
              ) : (
                <View style={styles.imageFallback}>
                  <Text style={styles.initials}>
                    {coach.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </Text>
                </View>
              )}

              <View style={styles.cardBody}>
                <Text style={styles.coachName}>{coach.name}</Text>
                <Text style={styles.coachTitle}>{coach.title}</Text>

                <Text style={styles.rating}>
                  ★ {Number(coach.rating).toFixed(1)} Rating
                </Text>

                <Text style={styles.description}>{coach.bio}</Text>

                <View style={styles.specialties}>
                  {coach.specialties?.map((specialty) => (
                    <View key={specialty} style={styles.tag}>
                      <Text style={styles.tagText}>{specialty}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.details}>
                  <Text style={styles.detailText}>
                    Experience: {coach.experienceYears} years
                  </Text>
                  <Text style={styles.rate}>
                    ₱{Number(coach.hourlyRate).toLocaleString("en-PH")}
                    <Text style={styles.rateUnit}> / session</Text>
                  </Text>
                </View>

                <Pressable
                  style={styles.primaryButton}
                  onPress={() => {
                    setSelectedCoach(coach);
                    setBookingError("");
                    setBookingMessage("");
                    setScheduledDate(null);
                    setScheduledTime(null);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.buttonText}>Book a Session</Text>
                </Pressable>

                {selectedCoach?.id === coach.id && (
                  <View style={styles.bookingForm}>
                    <Text style={styles.formHeading}>
                      Book with {coach.name}
                    </Text>

                    <Text style={styles.label}>Full Name *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your full name"
                      value={customerName}
                      onChangeText={setCustomerName}
                    />

                    <Text style={styles.label}>Email Address *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="you@example.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                    />

                    <Text style={styles.label}>Preferred Date *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD"
                      value={scheduledDate}
                      onChangeText={setScheduledDate}
                    />

                    <Text style={styles.label}>Preferred Time *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="HH:mm (24-hour format)"
                      value={scheduledTime}
                      onChangeText={setScheduledTime}
                    />

                    <Text style={styles.label}>Additional Notes</Text>
                    <TextInput
                      style={[styles.input, styles.notesInput]}
                      placeholder="Tell your coach about your fitness goals..."
                      multiline
                      value={notes}
                      onChangeText={setNotes}
                    />

                    {bookingError ? (
                      <Text style={styles.error}>{bookingError}</Text>
                    ) : null}

                    <Pressable
                      style={[
                        styles.primaryButton,
                        booking && styles.disabledButton,
                      ]}
                      onPress={handleBooking}
                      disabled={booking}
                    >
                      <Text style={styles.buttonText}>
                        {booking ? "Submitting..." : "Confirm Booking"}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Book a Session</Text>
                  <Text style={styles.modalSubtitle}>
                    {selectedCoach?.name}
                  </Text>
                </View>

                <Pressable onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.modalRate}>
                ₱
                {Number(selectedCoach?.hourlyRate ?? 0).toLocaleString("en-PH")}
                {" / session"}
              </Text>

              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                value={customerName}
                onChangeText={setCustomerName}
              />

              <Text style={styles.label}>Email Address *</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Text style={styles.label}>Preferred Date *</Text>

              <Pressable
                style={styles.pickerButton}
                onPress={() => setPickerMode("date")}
              >
                <Text style={styles.pickerIcon}>📅</Text>
                <Text style={styles.pickerText}>
                  {scheduledDate
                    ? scheduledDate.toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Select booking date"}
                </Text>
              </Pressable>

              <Text style={styles.label}>Preferred Time *</Text>

              <Pressable
                style={styles.pickerButton}
                onPress={() => setPickerMode("time")}
              >
                <Text style={styles.pickerIcon}>🕒</Text>
                <Text style={styles.pickerText}>
                  {scheduledTime
                    ? scheduledTime.toLocaleTimeString("en-PH", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Select booking time"}
                </Text>
              </Pressable>

              {pickerMode && (
                <View style={styles.datePickerContainer}>
                  <DateTimePicker
                    value={
                      pickerMode === "date"
                        ? scheduledDate ?? new Date()
                        : scheduledTime ?? new Date()
                    }
                    mode={pickerMode}
                    display="default"
                    minimumDate={pickerMode === "date" ? new Date() : undefined}
                    onChange={(
                      event: DateTimePickerEvent,
                      selectedValue?: Date
                    ) => {
                      if (event.type === "dismissed") {
                        setPickerMode(null);
                        return;
                      }

                      if (selectedValue) {
                        if (pickerMode === "date") {
                          setScheduledDate(selectedValue);
                        } else {
                          setScheduledTime(selectedValue);
                        }
                      }

                      setPickerMode(null);
                    }}
                  />
                </View>
              )}

              <Text style={styles.label}>Additional Notes</Text>
              <TextInput
                style={[styles.input, styles.notesInput]}
                placeholder="Tell your coach about your fitness goals..."
                multiline
                value={notes}
                onChangeText={setNotes}
              />

              {bookingError ? (
                <Text style={styles.error}>{bookingError}</Text>
              ) : null}

              <Pressable
                style={[styles.primaryButton, booking && styles.disabledButton]}
                onPress={handleBooking}
                disabled={booking}
              >
                <Text style={styles.buttonText}>
                  {booking ? "Submitting..." : "Confirm Booking"}
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
                disabled={booking}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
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
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#17251b",
  },
  subtitle: {
    color: "#647067",
    fontSize: 15,
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    marginBottom: 20,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  coachImage: {
    width: "100%",
    height: 210,
    backgroundColor: "#e5e7eb",
  },
  imageFallback: {
    width: "100%",
    height: 210,
    backgroundColor: "#dcebe0",
    justifyContent: "center",
    alignItems: "center",
  },
  initials: {
    fontSize: 48,
    fontWeight: "800",
    color: "#166534",
  },
  cardBody: {
    padding: 18,
  },
  coachName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#17251b",
  },
  coachTitle: {
    fontSize: 14,
    color: "#647067",
    marginTop: 3,
  },
  rating: {
    color: "#b7791f",
    fontWeight: "700",
    marginTop: 10,
  },
  description: {
    color: "#526057",
    lineHeight: 21,
    marginTop: 12,
  },
  specialties: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  tag: {
    backgroundColor: "#e9f5ec",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tagText: {
    color: "#166534",
    fontSize: 12,
    fontWeight: "600",
  },
  details: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 18,
    marginBottom: 16,
  },
  detailText: {
    color: "#647067",
    fontSize: 13,
  },
  rate: {
    color: "#15803d",
    fontSize: 19,
    fontWeight: "800",
  },
  rateUnit: {
    fontSize: 12,
    fontWeight: "400",
    color: "#647067",
  },
  primaryButton: {
    backgroundColor: "#16a34a",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  bookingForm: {
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    marginTop: 20,
    paddingTop: 18,
  },
  formHeading: {
    fontSize: 19,
    fontWeight: "800",
    color: "#17251b",
    marginBottom: 14,
  },
  label: {
    fontWeight: "600",
    color: "#374151",
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 9,
    padding: 12,
    fontSize: 15,
    backgroundColor: "#ffffff",
  },
  notesInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  muted: {
    color: "#647067",
    marginTop: 8,
  },
  error: {
    color: "#dc2626",
    marginVertical: 10,
  },
  successBox: {
    backgroundColor: "#dcfce7",
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  successText: {
    color: "#166534",
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 16,
  },

  modalContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    maxHeight: "90%",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  modalTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#17251b",
  },

  modalSubtitle: {
    fontSize: 14,
    color: "#647067",
    marginTop: 4,
  },

  closeButton: {
    fontSize: 23,
    color: "#647067",
    padding: 8,
  },

  modalRate: {
    fontSize: 20,
    fontWeight: "800",
    color: "#15803d",
    marginBottom: 12,
  },

  pickerButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 9,
    padding: 14,
    marginBottom: 8,
  },

  pickerIcon: {
    fontSize: 18,
    marginRight: 12,
  },

  pickerText: {
    color: "#374151",
    fontSize: 15,
  },

  datePickerContainer: {
    backgroundColor: "#f5f7f5",
    borderRadius: 10,
    marginVertical: 8,
    alignItems: "center",
  },

  cancelButton: {
    padding: 14,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },

  cancelButtonText: {
    color: "#647067",
    fontWeight: "700",
    fontSize: 15,
  },
});
