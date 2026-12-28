import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Linking } from 'react-native';

export type PermissionOutcome = 'granted' | 'denied' | 'blocked';

export async function pickProfileImage(
  source: 'camera' | 'library'
): Promise<{ uri?: string; permission: PermissionOutcome }> {
  if (source === 'camera') {
    const current = await ImagePicker.getCameraPermissionsAsync();
    let { status, canAskAgain } = current;
    if (status !== 'granted') {
      if (!canAskAgain) return { permission: 'blocked' };
      const req = await ImagePicker.requestCameraPermissionsAsync();
      status = req.status;
      canAskAgain = req.canAskAgain;
    }
    if (status !== 'granted') return { permission: canAskAgain ? 'denied' : 'blocked' };

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return { permission: 'granted' };
    return { uri: result.assets[0].uri, permission: 'granted' };
  }

  const req = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (req.status !== 'granted') return { permission: req.canAskAgain ? 'denied' : 'blocked' };

  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  if (result.canceled) return { permission: 'granted' };
  return { uri: result.assets[0].uri, permission: 'granted' };
}

export function openAppSettings() {
  Linking.openSettings();
}

export async function getCurrentCoords(): Promise<{
  coords?: { latitude: number; longitude: number };
  permission: PermissionOutcome;
}> {
  const req = await Location.requestForegroundPermissionsAsync();
  if (req.status !== 'granted') return { permission: req.canAskAgain ? 'denied' : 'blocked' };
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return {
    coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
    permission: 'granted',
  };
}

export async function scheduleSessionReminder(
  subject: string,
  room: string,
  seconds = 5
): Promise<string | null> {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `TutorHub Reminder: ${subject}`,
      body: `Your tutoring session starts soon in ${room}.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
    },
  });
}

export async function cancelSessionReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}