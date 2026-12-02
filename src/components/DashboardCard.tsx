import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AutumnColors, AutumnRadius, AutumnShadows } from '@/constants/autumn';

interface DashboardCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Rounded white surface used for every block on the dashboard. */
export default function DashboardCard({ children, style }: DashboardCardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: AutumnRadius.card,
    backgroundColor: AutumnColors.card,
    boxShadow: AutumnShadows.soft,
    overflow: 'hidden',
  },
});
