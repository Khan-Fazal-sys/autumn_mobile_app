import { StyleSheet, Text, View } from 'react-native';

import { AutumnColors } from '@/constants/autumn';

interface FormMessageProps {
  message: string | null | undefined;
  tone?: 'error' | 'success' | 'info';
}

/** Inline banner for form-level errors and confirmations. Announced to screen readers. */
export default function FormMessage({ message, tone = 'error' }: FormMessageProps) {
  if (!message) return null;

  return (
    <View style={[styles.box, styles[tone]]} accessibilityLiveRegion="polite" accessibilityRole="alert">
      <Text style={[styles.text, tone === 'error' && styles.errorText]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  error: {
    borderColor: '#F1C4BF',
    backgroundColor: '#FDF0EE',
  },
  success: {
    borderColor: '#CFE1C3',
    backgroundColor: '#F2F8EE',
  },
  info: {
    borderColor: '#F3D9B8',
    backgroundColor: '#FFF3E3',
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    color: AutumnColors.text,
  },
  errorText: {
    color: AutumnColors.error,
  },
});
