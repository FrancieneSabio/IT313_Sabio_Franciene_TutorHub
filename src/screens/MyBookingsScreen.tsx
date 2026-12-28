import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { AppTabParamList, RootStackParamList } from '@/navigation/types';
import { TutorSession } from '@/types/tutoring';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'MyBookings'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MyBookingsScreen({ navigation }: Props) {
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { data: bookings = [], isLoading: loadingBookings, isError, error, refetch, isRefetching } = useBookings();

  const bookedItems = useMemo(() => {
    return bookings
      .map((booking) => {
        const session = sessions.find((s) => s.id === booking.session_id);
        return session ? { session, checkedIn: booking.checked_in } : null;
      })
      .filter((item): item is { session: TutorSession; checkedIn: boolean } => item !== null);
  }, [bookings, sessions]);

  const handleOpen = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation]
  );

  if (loadingSessions || loadingBookings) return <StatusView loading />;
  if (isError) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load bookings.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookedItems}
        keyExtractor={(item) => String(item.session.id)}
        contentContainerStyle={styles.listContent}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => (
          <SessionCard session={item.session} booked checkedIn={item.checkedIn} onPress={handleOpen} />
        )}
        ListEmptyComponent={<StatusView emptyMessage="You have not booked any sessions yet." />}
        ListFooterComponent={
          bookedItems.length > 0 ? (
            <Text style={styles.rlsNote}>Only your own bookings appear here (RLS).</Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  listContent: { padding: 16, flexGrow: 1 },
  rlsNote: { textAlign: 'center', fontSize: 12, fontStyle: 'italic', color: '#64748B', marginTop: 8 },
});