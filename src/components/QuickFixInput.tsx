
import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';

import {
  QuickFixColors,
  Radius,
  Typography,
} from '@/constants/theme';

interface QuickFixInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export default function QuickFixInput({
  label,
  error,
  style,
  ...inputProps
}: QuickFixInputProps) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <TextInput
        {...inputProps}
        placeholderTextColor={QuickFixColors.textMuted}
        style={[
          styles.input,
          error && styles.inputError,
          style,
        ]}
      />

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },

  label: {
    fontSize: Typography.body,
    fontWeight: '600',
    color: QuickFixColors.text,
    marginBottom: 8,
  },

  input: {
    minHeight: 50,
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    borderRadius: Radius.medium,
    paddingHorizontal: 14,
    fontSize: Typography.body,
    color: QuickFixColors.text,
  },

  inputError: {
    borderColor: QuickFixColors.error,
  },

  error: {
    color: QuickFixColors.error,
    fontSize: Typography.caption,
    marginTop: 5,
  },
});
