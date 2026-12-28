import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from './PrimaryButton';

type StatusViewProps = {
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  onRetry?: () => void;
};

export function StatusView({ loading, error, emptyMessage, onRetry }: StatusViewProps) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E1B4B" />
        <Text style={styles.message}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.message}>{error}</Text>
        {onRetry && <PrimaryButton title="Retry" onPress={onRetry} />}
      </View>
    );
  }

  if (emptyMessage) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>{emptyMessage}</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  errorTitle: { fontSize: 16, fontWeight: '700', color: '#DC2626' },
  message: { fontSize: 14, color: '#64748B', textAlign: 'center' },
});