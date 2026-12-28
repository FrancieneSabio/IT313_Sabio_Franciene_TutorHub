import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionCard } from '@/components/SessionCard';
import { SessionsScreen } from '@/screens/SessionsScreen';
import * as bookingsApi from '@/services/bookingsApi';
import * as sessionsApi from '@/services/sessionsApi';
import { TutorSession } from '@/types/tutoring';
import { distanceM } from '@/utils/distance';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

const sampleSessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz, BSIT 4',
    category: 'Programming',
    description: 'Linked lists and trees.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'Lab 2',
    lat: 8.5878,
    lng: 124.7768,
    seats: 5,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos, BSCE 3',
    category: 'Math',
    description: 'Limits and derivatives.',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Room 201',
    lat: 8.5882,
    lng: 124.7772,
    seats: 8,
    color: '#7C3AED',
  },
];

test('1. filterSessions filters by query and category', () => {
  expect(filterSessions(sampleSessions, 'ana', 'All')).toHaveLength(1);
  expect(filterSessions(sampleSessions, '', 'Math')).toHaveLength(1);
  expect(filterSessions(sampleSessions, 'ana', 'Math')).toHaveLength(0);
});

test('2. hasConflict detects overlapping times on same day', () => {
  expect(hasConflict(sampleSessions[1], [sampleSessions[0]])?.id).toBe(1);
});

test('3. hasConflict allows touching times, different days, and empty list', () => {
  const touching: TutorSession = { ...sampleSessions[1], id: 3, start_time: '16:30', end_time: '18:00' };
  const diffDay: TutorSession = { ...sampleSessions[1], id: 4, day: 'Wed' };
  expect(hasConflict(touching, [sampleSessions[0]])).toBeNull();
  expect(hasConflict(diffDay, [sampleSessions[0]])).toBeNull();
  expect(hasConflict(sampleSessions[1], [])).toBeNull();
});

test('4. distanceM calculates accurate distance in meters', () => {
  expect(distanceM(8.5878, 124.7768, 8.5878, 124.7768)).toBe(0);
  const d = distanceM(8.5878, 124.7768, 8.5888, 124.7768);
  expect(d).toBeGreaterThan(100);
  expect(d).toBeLessThan(120);
});

test('5. SessionCard renders subject and Booked badge', () => {
  render(<SessionCard session={sampleSessions[0]} booked={true} onPress={jest.fn()} />);
  expect(screen.getByText('Data Structures')).toBeTruthy();
  expect(screen.getByText('Booked')).toBeTruthy();
});

test('6. SessionCard calls onPress with session id', () => {
  const onPress = jest.fn();
  render(<SessionCard session={sampleSessions[0]} booked={false} onPress={onPress} />);
  fireEvent.press(screen.getByText('Data Structures'));
  expect(onPress).toHaveBeenCalledWith(1);
});

test('7. SessionsScreen displays fetched sessions', async () => {
  jest.spyOn(sessionsApi, 'fetchSessions').mockResolvedValueOnce(sampleSessions);
  jest.spyOn(bookingsApi, 'fetchBookings').mockResolvedValueOnce([]);

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const nav = { navigate: jest.fn() } as never;

  render(
    <QueryClientProvider client={client}>
      <SessionsScreen navigation={nav} route={{ key: 's', name: 'Sessions' }} />
    </QueryClientProvider>
  );

  expect(await screen.findByText('Data Structures')).toBeTruthy();
  expect(screen.getByText('Calculus 1')).toBeTruthy();
});

test('8. SessionsScreen shows error view when service fails', async () => {
  jest.spyOn(sessionsApi, 'fetchSessions').mockRejectedValueOnce(new Error('Network offline'));
  jest.spyOn(bookingsApi, 'fetchBookings').mockResolvedValueOnce([]);

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const nav = { navigate: jest.fn() } as never;

  render(
    <QueryClientProvider client={client}>
      <SessionsScreen navigation={nav} route={{ key: 's', name: 'Sessions' }} />
    </QueryClientProvider>
  );

  expect(await screen.findByText('Network offline')).toBeTruthy();
});