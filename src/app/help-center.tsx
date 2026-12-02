
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

export default function HelpCenterScreen() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = [
    { icon: "📅", title: "Bookings", subtitle: "Scheduling & managing services" },
    { icon: "💳", title: "Payments", subtitle: "Charges, refunds & payments" },
    { icon: "👷", title: "Workers", subtitle: "Professionals & service providers" },
    { icon: "👤", title: "Account", subtitle: "Profile & account settings" },
  ];

  const popularQuestions = [
    {
      category: "Bookings",
      question: "How do I book a service?",
      answer:
        "Select a service from the Home screen, choose your preferred professional or booking option, select your time and location, and confirm your booking.",
    },
    {
      category: "Bookings",
      question: "How can I cancel a booking?",
      answer:
        "Open My Bookings, select the booking you want to cancel, and use the cancellation option if available.",
    },
    {
      category: "Payments",
      question: "How does payment work?",
      answer:
        "Payment methods and processing will depend on the payment options enabled for your booking.",
    },
    {
      category: "Workers",
      question: "How do I contact my worker?",
      answer:
        "Open the Messages tab and select your active booking conversation to chat with your professional.",
    },
    {
      category: "Account",
      question: "How can I update my profile?",
      answer:
        "Go to the Profile tab and select Edit Profile to update your personal details.",
    },
    {
      category: "Account",
      question: "How do I manage notifications?",
      answer:
        "You can manage your notification preferences from the Profile section of the app.",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View>
            <Text style={styles.heading}>Help Center</Text>
            <Text style={styles.subtitle}>
              How can we help you today?
            </Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for help..."
            placeholderTextColor="#89958C"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Browse by Category</Text>

        <View style={styles.categoryGrid}>
          {categories.map((category, index) => (
            <Pressable
              key={index}
              style={styles.categoryCard}
              onPress={() => {
                setSelectedCategory(category.title);
                setSearch("");
                setExpandedQuestion(null);
              }}
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <Text style={styles.categorySubtitle}>
                {category.subtitle}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Popular Questions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Questions</Text>

          {selectedCategory !== null && (
            <Pressable
              onPress={() => {
                setSelectedCategory(null);
                setSearch("");
                setExpandedQuestion(null);
              }}
            >
              <Text style={styles.resetText}>All Questions</Text>
            </Pressable>
          )}
        </View>

        {/* FAQ List */}
        <View style={styles.questionsCard}>
          {popularQuestions
            .filter((item) => {
              const matchesSearch = item.question
                .toLowerCase()
                .includes(search.toLowerCase());

              const matchesCategory =
                selectedCategory === null ||
                item.category === selectedCategory;

              return matchesSearch && matchesCategory;
            })
            .map((item, index) => {
              const isExpanded = expandedQuestion === item.question;

              return (
                <Pressable
                  key={index}
                  style={styles.questionItem}
                  onPress={() =>
                    setExpandedQuestion(
                      isExpanded ? null : item.question
                    )
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.questionText}>
                      {item.question}
                    </Text>

                    {isExpanded && (
                      <Text style={styles.answerText}>
                        {item.answer}
                      </Text>
                    )}
                  </View>

                  <Text style={styles.questionArrow}>
                    {isExpanded ? "⌄" : "›"}
                  </Text>
                </Pressable>
              );
            })}

          {popularQuestions.filter((item) => {
            const matchesSearch = item.question
              .toLowerCase()
              .includes(search.toLowerCase());

            const matchesCategory =
              selectedCategory === null ||
              item.category === selectedCategory;

            return matchesSearch && matchesCategory;
          }).length === 0 && (
            <Text style={styles.emptyText}>
              No questions found. Try another search.
            </Text>
          )}
        </View>

        {/* Contact Support */}
        <View style={styles.contactCard}>
          <Text style={styles.contactIcon}>🎧</Text>
          <Text style={styles.contactTitle}>Still need help?</Text>
          <Text style={styles.contactSubtitle}>
            Our support team is here to help you.
          </Text>

          <Pressable
            style={styles.contactButton}
            onPress={() => alert("Contact Support coming soon!")}
          >
            <Text style={styles.contactButtonText}>Contact Support</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          QuickFix Support · We're here for you
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8F3",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    fontSize: 30,
    color: "#245C42",
    marginTop: -4,
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: "#245C42",
  },
  subtitle: {
    fontSize: 13,
    color: "#7B887F",
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    paddingHorizontal: 15,
    borderRadius: 15,
    height: 52,
    borderWidth: 1,
    borderColor: "#E6EDE5",
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#26352C",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#245C42",
    marginHorizontal: 20,
    marginTop: 26,
    marginBottom: 13,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginRight: 20,
  },
  resetText: {
    color: "#247451",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 13,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8EEE6",
  },
  categoryIcon: {
    fontSize: 25,
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#26352C",
  },
  categorySubtitle: {
    fontSize: 11,
    color: "#7B887F",
    marginTop: 5,
    lineHeight: 16,
  },
  questionsCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    borderRadius: 17,
    paddingHorizontal: 15,
  },
  questionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFF2ED",
  },
  questionText: {
    flex: 1,
    fontSize: 13,
    color: "#35443A",
  },
  questionArrow: {
    fontSize: 22,
    color: "#9AA69D",
    marginLeft: 10,
  },
  answerText: {
    fontSize: 12,
    color: "#7B887F",
    lineHeight: 19,
    marginTop: 10,
    paddingRight: 8,
  },
  emptyText: {
    fontSize: 13,
    color: "#7B887F",
    textAlign: "center",
    paddingVertical: 22,
  },
  contactCard: {
    backgroundColor: "#245C42",
    marginHorizontal: 20,
    marginTop: 25,
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
  },
  contactIcon: {
    fontSize: 32,
  },
  contactTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 10,
  },
  contactSubtitle: {
    color: "#D8E8DC",
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
  contactButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 17,
  },
  contactButtonText: {
    color: "#245C42",
    fontSize: 13,
    fontWeight: "800",
  },
  footer: {
    textAlign: "center",
    color: "#9AA49C",
    fontSize: 11,
    marginTop: 25,
    marginBottom: 25,
  },
});
