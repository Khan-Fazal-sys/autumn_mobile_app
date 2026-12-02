import { useState, type Ref } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { AutumnColors, AutumnRadius } from '@/constants/autumn';

interface AuthInputProps extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  label: string;
  error?: string;
  /** Masks the value and adds a Show/Hide button. */
  secure?: boolean;
  /** Helper text under the field (e.g. a character counter), hidden while an error shows. */
  hint?: string;
  ref?: Ref<TextInputInstance>;
}

export default function AuthInput({
  label,
  error,
  secure = false,
  hint,
  ref,
  onFocus,
  onBlur,
  ...inputProps
}: AuthInputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}>
        <TextInput
          ref={ref}
          {...inputProps}
          accessibilityLabel={label}
          accessibilityHint={error}
          secureTextEntry={secure && hidden}
          placeholderTextColor="#B5A496"
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, inputProps.multiline && styles.multiline]}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? `Show ${label.toLowerCase()}` : `Hide ${label.toLowerCase()}`}
            hitSlop={8}
            style={styles.toggle}>
            <Text style={styles.toggleText}>{hidden ? 'Show' : 'Hide'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: AutumnColors.border,
    borderRadius: AutumnRadius.input,
    backgroundColor: AutumnColors.inputBackground,
  },
  inputFocused: {
    borderColor: AutumnColors.secondary,
    backgroundColor: AutumnColors.card,
  },
  inputError: {
    borderColor: AutumnColors.error,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: AutumnColors.text,
  },
  multiline: {
    minHeight: 200,
    textAlignVertical: 'top',
    lineHeight: 24,
  },
  hint: {
    marginTop: 6,
    fontSize: 12,
    color: AutumnColors.muted,
    textAlign: 'right',
  },
  toggle: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
  error: {
    marginTop: 6,
    fontSize: 13,
    color: AutumnColors.error,
  },
});
