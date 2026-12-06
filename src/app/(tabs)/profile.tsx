
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Image,
  Switch,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { logoutUser } from "@/utils/authStorage";
export default function ProfileScreen() {
  const router = useRouter();

  const [name, setName] = useState("Sayan Banik");
  const [email, setEmail] = useState("sayan@example.com");
  const [phone, setPhone] = useState("+91 98765 43210");

  const [editVisible, setEditVisible] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [tempEmail, setTempEmail] = useState(email);
  const [tempPhone, setTempPhone] = useState(phone);

  const [notifications, setNotifications] = useState(true);

  const saveProfile = () => {
    if (!tempName.trim() || !tempEmail.trim() || !tempPhone.trim()) {
      Alert.alert("Missing information", "Please fill in all your details.");
      return;
    }

    setName(tempName.trim());
    setEmail(tempEmail.trim());
    setPhone(tempPhone.trim());
    setEditVisible(false);
    Alert.alert("Profile updated", "Your profile details have been updated.");
  };

  const openEditProfile = () => {
    setTempName(name);
    setTempEmail(email);
    setTempPhone(phone);
    setEditVisible(true);
  };

  const showComingSoon = (feature: string) => {
    Alert.alert(feature, `${feature} will be available soon.`);
  };

  const confirmLogout = () => {
  Alert.alert(
    "Log out",
    "Are you sure you want to log out?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          try {
            await logoutUser();
            router.replace("/(auth)" as any);
          } catch (error) {
            Alert.alert(
              "Error",
              "Unable to log out. Please try again."
            );
          }
        },
      },
    ]
  );
};

  const MenuItem = ({
    icon,
    title,
    subtitle,
    onPress,
    danger = false,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress: () => void;
    danger?: boolean;
  }) => (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <View
        style={[
          styles.menuIcon,
          danger && styles.dangerIcon,
        ]}
      >
        <Text style={styles.menuEmoji}>{icon}</Text>
      </View>

      <View style={styles.menuTextContainer}>
        <Text style={[styles.menuTitle, danger && styles.dangerText]}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.menuSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      <Text style={styles.arrow}>›</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>My Profile</Text>
            <Text style={styles.headerSubtitle}>
              Manage your account
            </Text>
          </View>

          <Pressable
            style={styles.settingsButton}
            onPress={() => showComingSoon("Settings")}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </Pressable>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.onlineDot} />
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{name}</Text>
              <Text style={styles.profileEmail}>{email}</Text>
              <Text style={styles.profilePhone}>{phone}</Text>
              <View style={styles.memberBadge}>
                <Text style={styles.memberBadgeText}>
                  QuickFix Member
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            style={styles.editProfileButton}
            onPress={openEditProfile}
          >
            <Text style={styles.editProfileText}>
              ✏️  Edit Profile
            </Text>
          </Pressable>
        </View>

        {/* Account Overview */}
        <Text style={styles.sectionTitle}>My Account</Text>

        <View style={styles.menuCard}>
          <MenuItem
            icon="📋"
            title="My Bookings"
            subtitle="View and manage your bookings"
            onPress={() => router.push("/(tabs)/bookings")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon="📍"
            title="My Addresses"
            subtitle="Manage your saved locations"
            onPress={() => showComingSoon("My Addresses")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon="💳"
            title="Payment Methods"
            subtitle="Manage payment options"
            onPress={() => showComingSoon("Payment Methods")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon="💬"
            title="Messages"
            subtitle="Chat with your professionals"
            onPress={() => router.push("/(tabs)/messages")}
          />
        </View>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.menuCard}>
          <View style={styles.preferenceItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuEmoji}>🔔</Text>
            </View>

            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Notifications</Text>
              <Text style={styles.menuSubtitle}>
                Receive booking updates and alerts
              </Text>
            </View>

            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{
                false: "#D5DCD5",
                true: "#A5CEB1",
              }}
              thumbColor={notifications ? "#245C42" : "#F4F4F4"}
            />
          </View>

          <View style={styles.menuDivider} />

          <MenuItem
            icon="⚙️"
            title="App Settings"
            subtitle="Manage app preferences"
            onPress={() => showComingSoon("App Settings")}
          />
        </View>

        {/* Support */}
        <Text style={styles.sectionTitle}>Help & Support</Text>

        <View style={styles.menuCard}>
          <MenuItem
            icon="🎧"
            title="Help Center"
            subtitle="Get help with your bookings"
            onPress={() => router.push("/help-center")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon="📞"
            title="Contact Us"
            subtitle="Reach our support team"
            onPress={() => showComingSoon("Contact Us")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon="ℹ️"
            title="About QuickFix"
            subtitle="Learn more about QuickFix"
            onPress={() => showComingSoon("About QuickFix")}
          />
        </View>

        {/* Logout */}
        <Pressable style={styles.logoutButton} onPress={confirmLogout}>
          <Text style={styles.logoutText}>↪  Log Out</Text>
        </Pressable>

        <Text style={styles.version}>QuickFix v1.0.0</Text>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable onPress={() => setEditVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Enter your name"
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={tempEmail}
              onChangeText={setTempEmail}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={tempPhone}
              onChangeText={setTempPhone}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />

            <Pressable style={styles.saveButton} onPress={saveProfile}>
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </Pressable>

            <Pressable
              style={styles.cancelEditButton}
              onPress={() => setEditVisible(false)}
            >
              <Text style={styles.cancelEditText}>Cancel</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8F3",
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#245C42",
  },

  headerSubtitle: {
    color: "#68766C",
    fontSize: 14,
    marginTop: 5,
  },

  settingsButton: {
    height: 44,
    width: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  settingsIcon: {
    fontSize: 21,
  },

  profileCard: {
    backgroundColor: "#245C42",
    borderRadius: 22,
    padding: 20,
    marginBottom: 28,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatarContainer: {
    position: "relative",
  },

  avatar: {
    height: 72,
    width: 72,
    borderRadius: 36,
    backgroundColor: "#E4F0E7",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },

  avatarText: {
    fontSize: 30,
    fontWeight: "800",
    color: "#245C42",
  },

  onlineDot: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: "#63D68B",
    borderWidth: 2,
    borderColor: "#245C42",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },

  profileName: {
    fontSize: 19,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  profileEmail: {
    color: "#D8E8DC",
    fontSize: 12,
    marginTop: 4,
  },

  profilePhone: {
    color: "#D8E8DC",
    fontSize: 12,
    marginTop: 3,
  },

  memberBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#3C7658",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 9,
  },

  memberBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },

  editProfileButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },

  editProfileText: {
    color: "#245C42",
    fontWeight: "700",
    fontSize: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#245C42",
    marginBottom: 12,
    marginTop: 4,
  },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 15,
    marginBottom: 25,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },

  menuIcon: {
    height: 42,
    width: 42,
    borderRadius: 13,
    backgroundColor: "#EDF4ED",
    justifyContent: "center",
    alignItems: "center",
  },

  menuEmoji: {
    fontSize: 19,
  },

  menuTextContainer: {
    flex: 1,
    marginLeft: 13,
  },

  menuTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#26352C",
  },

  menuSubtitle: {
    fontSize: 11,
    color: "#849087",
    marginTop: 4,
  },

  arrow: {
    fontSize: 25,
    color: "#9AA69D",
    marginLeft: 8,
  },

  menuDivider: {
    height: 1,
    backgroundColor: "#EFF1ED",
    marginLeft: 55,
  },

  preferenceItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },

  logoutButton: {
    backgroundColor: "#FCEEEE",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F5DADA",
  },

  logoutText: {
    color: "#C34C4C",
    fontSize: 15,
    fontWeight: "700",
  },

  version: {
    textAlign: "center",
    color: "#9AA49C",
    fontSize: 11,
    marginTop: 22,
  },

  dangerIcon: {
    backgroundColor: "#FCEEEE",
  },

  dangerText: {
    color: "#C34C4C",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },

  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#245C42",
  },

  closeButton: {
    fontSize: 20,
    color: "#777",
    padding: 5,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#45564A",
    marginBottom: 7,
    marginTop: 12,
  },

  input: {
    backgroundColor: "#F7F8F3",
    borderWidth: 1,
    borderColor: "#E3E9E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: "#26352C",
    fontSize: 14,
  },

  saveButton: {
    backgroundColor: "#245C42",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  cancelEditButton: {
    padding: 12,
    alignItems: "center",
    marginTop: 5,
  },

  cancelEditText: {
    color: "#68766C",
    fontWeight: "600",
  },
});
