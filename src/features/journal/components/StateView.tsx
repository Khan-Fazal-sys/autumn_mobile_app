import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import AuthButton from '@/components/AuthButton';
import LeafIcon from '@/components/LeafIcon';
import { AutumnColors, AutumnFonts } from '@/constants/autumn';

type StateViewProps =
  | { kind: 'loading'; message?: string }
  | { kind: 'error'; message: string; onRetry: () => void }
  | {
      kind: 'empty';
      title: string;
      message: string;
      actionLabel?: string;
      onAction?: () => void;
    };

/** Shared loading, error and empty states for the journal screens. */
export default function StateView(props: StateViewProps) {
  if (props.kind === 'loading') {
    return (
      <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel="Loading">
        <ActivityIndicator color={AutumnColors.primary} size="large" />
        {props.message ? <Text style={styles.message}>{props.message}</Text> : null}
      </View>
    );
  }

  if (props.kind === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message} accessibilityRole="alert">
          {props.message}
        </Text>
        <AuthButton label="Try Again" variant="secondary" onPress={props.onRetry} style={styles.action} />
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <LeafIcon shape="maple" size={48} color={AutumnColors.secondary} rotate={-12} />
      <Text style={styles.title}>{props.title}</Text>
      <Text style={styles.message}>{props.message}</Text>
      {props.actionLabel && props.onAction ? (
        <AuthButton label={props.actionLabel} onPress={props.onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 48,
    paddingHorizontal: 16,
  },
  title: {
    marginTop: 8,
    fontFamily: AutumnFonts.heading,
    fontSize: 26,
    color: AutumnColors.text,
    textAlign: 'center',
  },
  message: {
    maxWidth: 360,
    fontSize: 15,
    lineHeight: 22,
    color: AutumnColors.muted,
    textAlign: 'center',
  },
  action: {
    marginTop: 12,
    minWidth: 200,
  },
});
