import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
  ImageBackground,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import { getUnreadNotificationCount } from "../../utils/notificationsStorage";

const services = [
  {
    name: "Electrician",
    icon: "⚡",
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600",
  },
  {
    name: "Plumber",
    icon: "🔧",
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600",
  },
  {
    name: "Carpenter",
    icon: "🪚",
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600",
  },
  {
    name: "Cleaning",
    icon: "🧹",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
  },
  {
    name: "Painting",
    icon: "🎨",
    image:
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600",
  },
  {
    name: "Appliance",
    icon: "🔌",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600",
  },
];

export default function HomeScreen() {
  const router = useRouter();

  const [unreadCount, setUnreadCount] = useState(0);
  const [isServicesLoading, setIsServicesLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter services based on search input
  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  // Pull-to-refresh
  const onRefresh = async () => {
    setIsRefreshing(true);
    setIsServicesLoading(true);

    try {
      const count = await getUnreadNotificationCount();
      setUnreadCount(count);

      // Simulate service reloading until backend integration.
      await new Promise((resolve) => setTimeout(resolve, 900));
    } catch (error) {
      console.error("Failed to refresh Home screen:", error);
    } finally {
      setIsServicesLoading(false);
      setIsRefreshing(false);
    }
  };

  // Temporary loading simulation until services come from the backend.
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsServicesLoading(false);
    }, 900);

    return () => clearTimeout(timer);
  }, []);

  // Refresh unread notification count when Home screen gets focus.
  useFocusEffect(
    useCallback(() => {
      const loadUnreadCount = async () => {
        try {
          const count = await getUnreadNotificationCount();
          setUnreadCount(count);
        } catch (error) {
          console.error("Failed to load notifications:", error);
        }
      };

      loadUnreadCount();
    }, []),
  );

  // Navigate to selected service.
  const openService = (serviceName: string) => {
    router.push({
      pathname: "/service/[name]",
      params: { name: serviceName },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={["#247451"]}
            tintColor="#247451"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning 👋</Text>
            <Text style={styles.username}>Hi, Suravi</Text>
            <Text style={styles.location}>
              📍 West Bengal, Kolkata
            </Text>
          </View>

          <Pressable
            style={styles.notification}
            onPress={() => router.push("/notifications")}
          >
            <Text style={styles.bell}>🔔</Text>

            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="What service do you need today?"
            placeholderTextColor="#999999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
          />

          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Text style={styles.clearSearch}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Promotional Offer */}
        <View style={styles.offerBanner}>
          <View style={styles.offerContent}>
            <Text style={styles.offerLabel}>LIMITED OFFER</Text>

            <Text style={styles.offerTitle}>
              20% off your first
              {"\n"}home service booking
            </Text>

            <Pressable style={styles.claimButton}>
              <Text style={styles.claimText}>Claim offer →</Text>
            </Pressable>
          </View>

          <Text style={styles.offerEmoji}>🏠</Text>
        </View>

        {/* Booking Options */}
        <View style={styles.bookingSection}>
          <Text style={styles.bookingSectionTitle}>
            How would you like to book?
          </Text>

          <View style={styles.bookingOptions}>
            {/* Instant Booking */}
            <Pressable
              style={styles.instantCard}
              onPress={() => router.push("/instant-booking")}
            >
              <Text style={styles.bookingIcon}>⚡</Text>
              <Text style={styles.instantTitle}>Book in</Text>
              <Text style={styles.instantTitle}>10 mins</Text>

              <Text style={styles.instantSubtitle}>
                Nearest worker assigned
              </Text>

              <Text style={styles.bookingArrow}>→</Text>
            </Pressable>

            {/* Scheduled Booking */}
            <Pressable
              style={styles.scheduleCard}
              onPress={() => router.push("/schedule-workers")}
            >
              <Text style={styles.bookingIcon}>📅</Text>
              <Text style={styles.scheduleTitle}>Schedule</Text>
              <Text style={styles.scheduleTitle}>for later</Text>

              <Text style={styles.scheduleSubtitle}>
                Choose date & time
              </Text>

              <Text style={styles.bookingArrowGreen}>→</Text>
            </Pressable>
          </View>
        </View>

        {/* Services Section */}
        <View style={styles.servicesSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Our Services</Text>
              <Text style={styles.serviceSubtitle}>
                What can we help you with?
              </Text>
            </View>

            <Pressable onPress={() => router.push("/explore")}>
              <Text style={styles.seeAll}>See all →</Text>
            </Pressable>
          </View>

          {/* Loading Skeleton */}
          {isServicesLoading ? (
            <View style={styles.servicesGrid}>
              {services.map((service) => (
                <View key={service.name} style={styles.skeletonCard}>
                  <View style={styles.skeletonIcon} />

                  <View style={styles.skeletonBottom}>
                    <View style={styles.skeletonTitle} />
                    <View style={styles.skeletonArrow} />
                  </View>
                </View>
              ))}
            </View>
          ) : filteredServices.length > 0 ? (
            /* Service Cards */
            <View style={styles.servicesGrid}>
              {filteredServices.map((service) => (
                <Pressable
                  key={service.name}
                  style={styles.serviceCard}
                  onPress={() => openService(service.name)}
                >
                  <ImageBackground
                    source={{ uri: service.image }}
                    style={styles.serviceImage}
                    imageStyle={styles.serviceImageRadius}
                    resizeMode="cover"
                  >
                    <View style={styles.serviceImageOverlay} />

                    <View style={styles.serviceIconBadge}>
                      <Text style={styles.serviceIcon}>
                        {service.icon}
                      </Text>
                    </View>

                    <View style={styles.serviceCardBottom}>
                      <Text style={styles.serviceName}>
                        {service.name}
                      </Text>
                      <Text style={styles.serviceArrow}>↗</Text>
                    </View>
                  </ImageBackground>
                </Pressable>
              ))}
            </View>
          ) : (
            /* Empty Search State */
            <View style={styles.emptySearchContainer}>
              <Text style={styles.emptySearchIcon}>🔍</Text>

              <Text style={styles.emptySearchTitle}>
                No services found
              </Text>

              <Text style={styles.emptySearchMessage}>
                We couldn't find "{searchQuery}".
                {"\n"}Try searching for another service.
              </Text>

              <Pressable
                style={styles.clearSearchButton}
                onPress={() => setSearchQuery("")}
              >
                <Text style={styles.clearSearchButtonText}>
                  Clear Search
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F8F5",
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 30,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  greeting: {
    fontSize: 13,
    color: "#777777",
  },

  username: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#252525",
    marginTop: 3,
  },

  location: {
    fontSize: 12,
    color: "#245C42",
    marginTop: 7,
    fontWeight: "500",
  },

  notification: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },

  bell: {
    fontSize: 23,
    color: "#245C42",
  },

  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#D58A37",
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },

  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "bold",
  },

  // Search
  searchContainer: {
    height: 46,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    elevation: 2,
  },

  searchIcon: {
    fontSize: 23,
    color: "#777777",
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#333333",
  },

  clearSearch: {
    fontSize: 17,
    color: "#777777",
    paddingLeft: 8,
    paddingRight: 3,
  },

  // Promotional Banner
  offerBanner: {
    backgroundColor: "#247451",
    borderRadius: 17,
    padding: 17,
    marginTop: 16,
    minHeight: 125,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },

  offerContent: {
    flex: 1,
  },

  offerLabel: {
    color: "#D6E9DC",
    fontSize: 10,
    fontWeight: "600",
    marginBottom: 5,
  },

  offerTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    lineHeight: 20,
  },

  claimButton: {
    backgroundColor: "#D58A37",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginTop: 9,
  },

  claimText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
  },

  offerEmoji: {
    fontSize: 43,
    marginHorizontal: 10,
  },

  // Booking Options
  bookingSection: {
    marginTop: 22,
  },

  bookingSectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#252525",
    marginBottom: 12,
  },

  bookingOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  instantCard: {
    width: "48.5%",
    backgroundColor: "#247451",
    borderRadius: 17,
    padding: 14,
    minHeight: 142,
    justifyContent: "center",
    elevation: 2,
  },

  scheduleCard: {
    width: "48.5%",
    backgroundColor: "#EAF5EF",
    borderRadius: 17,
    padding: 14,
    minHeight: 142,
    justifyContent: "center",
    elevation: 2,
  },

  bookingIcon: {
    fontSize: 21,
    marginBottom: 8,
  },

  instantTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  scheduleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#245C42",
  },

  instantSubtitle: {
    fontSize: 10,
    color: "#E2F0E7",
    marginTop: 6,
    lineHeight: 14,
  },

  scheduleSubtitle: {
    fontSize: 10,
    color: "#547360",
    marginTop: 6,
    lineHeight: 14,
  },

  bookingArrow: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    position: "absolute",
    right: 12,
    bottom: 12,
  },

  bookingArrowGreen: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#245C42",
    position: "absolute",
    right: 12,
    bottom: 12,
  },

  // Services
  servicesSection: {
    marginTop: 25,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#252525",
  },

  serviceSubtitle: {
    fontSize: 11,
    color: "#888888",
    marginTop: 4,
  },

  seeAll: {
    fontSize: 12,
    fontWeight: "600",
    color: "#245C42",
  },

  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 13,
  },

  serviceCard: {
    width: "48.5%",
    height: 125,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#E5E5E5",
    elevation: 3,
  },

  // Skeleton Loading Cards
  skeletonCard: {
    width: "48.5%",
    height: 125,
    borderRadius: 16,
    padding: 10,
    justifyContent: "space-between",
    backgroundColor: "#E4E9E5",
    overflow: "hidden",
  },

  skeletonIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#D2DAD4",
  },

  skeletonBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  skeletonTitle: {
    width: "58%",
    height: 13,
    borderRadius: 6,
    backgroundColor: "#D2DAD4",
  },

  skeletonArrow: {
    width: 17,
    height: 17,
    borderRadius: 5,
    backgroundColor: "#D2DAD4",
  },

  serviceImage: {
    flex: 1,
    justifyContent: "space-between",
    padding: 10,
  },

  serviceImageRadius: {
    borderRadius: 16,
  },

  serviceImageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.28)",
  },

  serviceIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },

  serviceIcon: {
    fontSize: 20,
  },

  serviceCardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  serviceName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  serviceArrow: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
  },

  // Empty Search State
  emptySearchContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 35,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
  },

  emptySearchIcon: {
    fontSize: 35,
    marginBottom: 12,
  },

  emptySearchTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#252525",
    marginBottom: 7,
  },

  emptySearchMessage: {
    fontSize: 12,
    color: "#888888",
    textAlign: "center",
    lineHeight: 19,
  },

  clearSearchButton: {
    backgroundColor: "#247451",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 16,
  },

  clearSearchButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
});