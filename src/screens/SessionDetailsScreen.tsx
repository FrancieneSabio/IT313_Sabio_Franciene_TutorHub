import React, { useLayoutEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useBookings, useCancelBooking, useCheckIn } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';
import {
  cancelSessionReminder,
  getCurrentCoords,
  openAppSettings,
  scheduleSessionReminder,
} from '@/services/device';
import { distanceM } from '@/utils/distance';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [], isLoading } = useSessions();
  const { data: bookings = [] } = useBookings();
  const checkInMutation = useCheckIn();
  const cancelMutation = useCancelBooking();

  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);
  const [reminderId, setReminderId] = useState<string | null>(null);

  const session = sessions.find((s) => s.id === sessionId);
  const booking = bookings.find((b) => b.session_id === sessionId);

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: session.subject });
  }, [navigation, session]);

  if (isLoading || !session) return <StatusView loading />;

  const handleCheckIn = async () => {
    if (!booking) return;
    setCheckInMessage(null);

    const loc = await getCurrentCoords();
    if (loc.permission !== 'granted' || !loc.coords) {
      if (loc.permission === 'blocked') {
        Alert.alert('Location Blocked', 'Enable location permission in Settings to check in.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: openAppSettings },
        ]);
      } else {
        setCheckInMessage('Location permission is required to check in.');
      }
      return;
    }

    const meters = Math.round(
      distanceM(loc.coords.latitude, loc.coords.longitude, session.lat, session.lng)
    );

    if (meters > 200) {
      setCheckInMessage(`You are ${meters} m away. Move closer to check in.`);
      return;
    }

    try {
      await checkInMutation.mutateAsync(booking.id);
      setCheckInMessage(`Checked in (${meters} m from room)!`);
    } catch (err) {
      setCheckInMessage(err instanceof Error ? err.message : 'Check-in failed.');
    }
  };

  const handleToggleReminder = async () => {
    if (reminderId) {
      await cancelSessionReminder(reminderId);
      setReminderId(null);
      Alert.alert('Reminder Cancelled', `Removed reminder for ${session.subject}.`);
      return;
    }

    const id = await scheduleSessionReminder(session.subject, session.room, 5);
    if (!id) {
      Alert.alert('Permission Needed', 'Please allow notifications to set a reminder.');
      return;
    }
    setReminderId(id);
    Alert.alert('Reminder Set', `You will be notified in 5 seconds for ${session.subject}.`);
  };

  const handleCancelBooking = () => {
    if (!booking) return;
    Alert.alert('Cancel Booking', `Cancel your spot in ${session.subject}?`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Cancel Booking', style: 'destructive', onPress: () => cancelMutation.mutate(booking.id) },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerLetter}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>

      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.meta}>
        {session.category} · {session.seats} seats
      </Text>
      <Text style={styles.description}>{session.description}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Tutor</Text>
        <Text style={styles.infoValue}>{session.tutor}</Text>
        <Text style={styles.infoLabel}>When</Text>
        <Text style={styles.infoValue}>
          {session.day}, {session.start_time} – {session.end_time}
        </Text>
        <Text style={styles.infoLabel}>Where</Text>
        <Text style={styles.infoValue}>{session.room}</Text>
      </View>

      {!booking ? (
        <PrimaryButton
          title="Book this session"
          onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
        />
      ) : (
        <View style={styles.bookedSection}>
          <Text style={styles.bookedStatus}>
            {booking.checked_in ? 'You are checked in!' : 'You booked this session.'}
          </Text>
          <View style={styles.actionRow}>
            <View style={styles.actionHalf}>
              <PrimaryButton
                title={booking.checked_in ? 'Checked in' : 'Check in'}
                onPress={handleCheckIn}
                disabled={booking.checked_in}
                loading={checkInMutation.isPending}
              />
            </View>
            <View style={styles.actionHalf}>
              <PrimaryButton
                title={reminderId ? 'Cancel reminder' : 'Remind me'}
                variant="outline"
                onPress={handleToggleReminder}
              />
            </View>
          </View>
          {checkInMessage ? (
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>{checkInMessage}</Text>
            </View>
          ) : null}
          <PrimaryButton
            title="Cancel booking"
            variant="danger"
            onPress={handleCancelBooking}
            loading={cancelMutation.isPending}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#F8FAFC', flexGrow: 1 },
  banner: { height: 110, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  bannerLetter: { fontSize: 44, fontWeight: '800', color: '#FFFFFF' },
  subject: { fontSize: 24, fontWeight: '800', color: '#0F172A' },
  meta: { fontSize: 13, color: '#64748B', marginTop: 2, marginBottom: 10 },
  description: { fontSize: 15, color: '#334155', lineHeight: 22, marginBottom: 16 },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoLabel: { fontSize: 12, color: '#64748B', marginTop: 8 },
  infoValue: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  bookedSection: { gap: 12 },
  bookedStatus: { textAlign: 'center', color: '#15803D', fontWeight: '700', fontSize: 14 },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionHalf: { flex: 1 },
  noticeBox: { backgroundColor: '#FEF9C3', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#FACC15' },
  noticeText: { color: '#854D0E', fontSize: 13, textAlign: 'center', fontWeight: '600' },
});