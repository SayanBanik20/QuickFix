
import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';

import {
  QuickFixColors,
  Radius,
  Typography,
} from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline';

interface QuickFixButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export default function QuickFixButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: QuickFixButtonProps) {
  const isDisabled = disabled || loading;

  const buttonStyle = [
    styles.button,
    styles[variant],
    isDisabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.text,
    variant === 'secondary' && styles.secondaryText,
    variant === 'outline' && styles.outlineText,
  ];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        buttonStyle,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'primary'
              ? QuickFixColors.white
              : QuickFixColors.primary
          }
        />
      ) : (
        <Text style={textStyle}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  primary: {
    backgroundColor: QuickFixColors.primary,
  },

  secondary: {
    backgroundColor: QuickFixColors.accentLight,
  },

  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: QuickFixColors.primary,
  },

  text: {
    color: QuickFixColors.white,
    fontSize: Typography.subtitle,
    fontWeight: '600',
  },

  secondaryText: {
    color: QuickFixColors.primary,
  },

  outlineText: {
    color: QuickFixColors.primary,
  },

  disabled: {
    opacity: 0.5,
  },

  pressed: {
    opacity: 0.8,
  },
});
