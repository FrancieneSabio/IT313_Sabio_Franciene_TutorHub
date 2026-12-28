import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { signOutUser } from '@/services/authApi';
import { openAppSettings, pickProfileImage } from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';

export function ProfileScreen() {
  const { session } = useAuth();
  const { data: bookings = [] } = useBookings();
  const photoUri = useProfileStore((s) => s.photoUri);
  const setPhotoUri = useProfileStore((s) => s.setPhotoUri);

  const [permissionMessage, setPermissionMessage] = useState<string | null>(null);
  const [permissionBlocked, setPermissionBlocked] = useState(false);

  const checkedInCount = bookings.filter((b) => b.checked_in).length;

  const handlePhoto = async (source: 'camera' | 'library') => {
    setPermissionMessage(null);
    setPermissionBlocked(false);

    const res = await pickProfileImage(source);
    if (res.permission === 'blocked') {
      setPermissionBlocked(true);
      setPermissionMessage(
        `${source === 'camera' ? 'Camera' : 'Photo library'} permission is blocked. Open Settings to allow it.`
      );
      return;
    }
    if (res.permission === 'denied') {
      setPermissionMessage(`${source === 'camera' ? 'Camera' : 'Photo library'} permission was denied.`);
      return;
    }
    if (res.uri) setPhotoUri(res.uri);
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarCircle}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatarImage} />
        ) : (
          <Text style={styles.noPhotoText}>No photo</Text>
        )}
      </View>

      <Text style={styles.email}>{session?.user.email}</Text>
      <Text style={styles.stats}>
        {bookings.length} bookings · {checkedInCount} checked in
      </Text>

      <View style={styles.buttonRow}>
        <View style={styles.buttonHalf}>
          <PrimaryButton title="Choose photo" onPress={() => handlePhoto('library')} />
        </View>
        <View style={styles.buttonHalf}>
          <PrimaryButton title="Take photo" variant="outline" onPress={() => handlePhoto('camera')} />
        </View>
      </View>

      {permissionMessage ? (
        <View style={styles.permissionBox}>
          <Text style={styles.permissionText}>{permissionMessage}</Text>
          {permissionBlocked ? (
            <PrimaryButton title="Open Settings" variant="outline" onPress={openAppSettings} />
          ) : null}
        </View>
      ) : null}

      <View style={styles.logoutWrap}>
        <PrimaryButton title="Log out" variant="danger" onPress={signOutUser} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24, backgroundColor: '#F8FAFC' },
  avatarCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2.5,
    borderColor: '#FACC15',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginTop: 16,
  },
  avatarImage: { width: '100%', height: '100%' },
  noPhotoText: { color: '#64748B', fontSize: 13 },
  email: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginTop: 14 },
  stats: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 20 },
  buttonRow: { flexDirection: 'row', gap: 10, width: '100%' },
  buttonHalf: { flex: 1 },
  permissionBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    gap: 10,
  },
  permissionText: { fontSize: 13, color: '#334155', fontWeight: '600' },
  logoutWrap: { width: '100%', marginTop: 28 },
});