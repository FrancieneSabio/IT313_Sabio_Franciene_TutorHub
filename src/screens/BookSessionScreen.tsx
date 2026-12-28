import React, { useLayoutEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';
import { hasConflict } from '@/utils/hasConflict';

type Props = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

export function BookSessionScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<{ studentId?: string; topic?: string; form?: string }>({});

  const session = sessions.find((s) => s.id === sessionId);

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: `Book ${session.subject}` });
  }, [navigation, session]);

  const conflictingSession = useMemo(() => {
    if (!session) return null;
    const bookedIds = new Set(bookings.map((b) => b.session_id));
    const bookedSessions = sessions.filter((s) => bookedIds.has(s.id));
    return hasConflict(session, bookedSessions);
  }, [session, sessions, bookings]);

  const handleSubmit = async () => {
    const nextErrors: typeof errors = {};
    if (!/^\d{10}$/.test(studentId.trim())) {
      nextErrors.studentId = 'A student ID has 10 digits.';
    }
    if (topic.trim().length < 5) {
      nextErrors.topic = 'Describe the topic in at least 5 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await bookMutation.mutateAsync({
        session_id: sessionId,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });
      navigation.goBack();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Could not complete booking.' });
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {conflictingSession ? (
          <View style={styles.conflictBox}>
            <Text style={styles.conflictTitle}>Schedule conflict</Text>
            <Text style={styles.conflictBody}>
              You already booked {conflictingSession.subject} on {conflictingSession.day}{' '}
              {conflictingSession.start_time} – {conflictingSession.end_time}.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Student ID"
          value={studentId}
          onChangeText={setStudentId}
          placeholder="2023301234"
          keyboardType="number-pad"
          maxLength={10}
          error={errors.studentId}
        />

        <FormField
          label="What do you need help with?"
          value={topic}
          onChangeText={setTopic}
          placeholder="e.g., Linked list insertion and deletion"
          multiline
          numberOfLines={3}
          style={styles.textArea}
          error={errors.topic || errors.form}
        />

        <PrimaryButton
          title={conflictingSession ? 'Book anyway' : 'Confirm booking'}
          onPress={handleSubmit}
          loading={bookMutation.isPending}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { padding: 20, flexGrow: 1 },
  conflictBox: {
    backgroundColor: '#FEF9C3',
    borderColor: '#FACC15',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  conflictTitle: { fontWeight: '700', color: '#854D0E', fontSize: 14 },
  conflictBody: { color: '#854D0E', fontSize: 13, marginTop: 2 },
  textArea: { height: 90, textAlignVertical: 'top' },
});