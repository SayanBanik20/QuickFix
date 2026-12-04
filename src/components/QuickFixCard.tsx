
import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import {
  QuickFixColors,
  Radius,
  Shadows,
} from '@/constants/theme';

interface QuickFixCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
}

export default function QuickFixCard({
  children,
  style,
  padding = 16,
}: QuickFixCardProps) {
  return (
    <View
      style={[
        styles.card,
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    ...Shadows.small,
  },
});
