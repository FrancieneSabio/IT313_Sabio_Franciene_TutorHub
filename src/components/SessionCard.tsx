import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { TutorSession } from '@/types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  checkedIn?: boolean;
  onPress: (sessionId: number) => void;
};

function SessionCardComponent({
  session,
  booked,
  conflict,
  checkedIn,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.avatarText}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {checkedIn ? (
            <View style={styles.checkedInBadge}>
              <Text style={styles.checkedInText}>Checked in</Text>
            </View>
          ) : booked ? (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>Booked</Text>
            </View>
          ) : conflict ? (
            <View style={styles.conflictBadge}>
              <Text style={styles.conflictText}>Conflict</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.meta}>
          {session.category} · {session.day} {session.start_time}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = React.memo(SessionCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  cardPressed: { opacity: 0.75, transform: [{ scale: 0.99 }] },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  content: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  subject: { fontSize: 16, fontWeight: '700', color: '#0F172A', flexShrink: 1 },
  bookedBadge: { backgroundColor: '#FACC15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  bookedText: { fontSize: 11, fontWeight: '700', color: '#1E1B4B' },
  checkedInBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  checkedInText: { fontSize: 11, fontWeight: '700', color: '#15803D' },
  conflictBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  conflictText: { fontSize: 11, fontWeight: '700', color: '#B91C1C' },
  meta: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  description: { fontSize: 13, color: '#334155', lineHeight: 18 },
});