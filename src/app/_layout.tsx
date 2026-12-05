import { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  View,
  Image,
  useColorScheme,
} from "react-native";
import { Stack } from "expo-router";
import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";

function AnimatedSplash() {
  const [visible, setVisible] = useState(true);

  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const splashOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();

    const exitAnimation = Animated.sequence([
      Animated.delay(2200),
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]);

    exitAnimation.start(({ finished }) => {
      if (finished) {
        setVisible(false);
      }
    });

    return () => {
      exitAnimation.stop();
      logoScale.stopAnimation();
      logoOpacity.stopAnimation();
    };
  }, []);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.splash, { opacity: splashOpacity }]}>
      <Animated.View
        style={{
          alignItems: "center",
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }}
      >
        <Image
          source={require("../../assets/images/quickfix-logo.png")}
          style={styles.brandLogo}
          resizeMode="contain"
        />
      </Animated.View>

      <View style={styles.bottomContainer}>
        <View style={styles.loadingTrack}>
          <Animated.View
            style={[
              styles.loadingBar,
              {
                transform: [
                  {
                    scaleX: logoOpacity.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.1, 1],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>

        <Text style={styles.bottomText}>MADE FOR YOUR COMFORT</Text>
      </View>
    </Animated.View>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{ headerShown: false }}
          // initialRouteName="role-selection"
        >
          <Stack.Screen name="role-selection" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(worker)" />
          <Stack.Screen name="service/[name]" />
        </Stack>

        <AnimatedSplash />
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#245C42",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },

  brandLogo: {
    width: 340,
    height: 340,
  },

  bottomContainer: {
    position: "absolute",
    bottom: 65,
    alignItems: "center",
    width: "100%",
  },

  loadingTrack: {
    width: 85,
    height: 3,
    backgroundColor: "#527B63",
    borderRadius: 5,
    overflow: "hidden",
  },

  loadingBar: {
    flex: 1,
    backgroundColor: "#F7F8F3",
    borderRadius: 5,
  },

  bottomText: {
    color: "#B8CCBD",
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 16,
    fontWeight: "600",
  },
});
