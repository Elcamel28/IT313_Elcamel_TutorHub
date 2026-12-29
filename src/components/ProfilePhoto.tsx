import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../services/supabase';

type Props = {
  userId: string;
};

export default function ProfilePhoto({
  userId,
}: Props) {
  const { data } = supabase.storage
    .from('avatars')
    .getPublicUrl(`${userId}/avatar`);

  const [photoUrl, setPhotoUrl] =
    useState(data.publicUrl);

  const [hasPhoto, setHasPhoto] =
    useState(true);

  const [loading, setLoading] =
    useState(false);

  const pickPhoto = async () => {
    try {
      const permission =
        await ImagePicker
          .requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Please allow access to your photos.'
        );
        return;
      }

      const result =
        await ImagePicker
          .launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
          });

      if (result.canceled) return;

      setLoading(true);

      const asset = result.assets[0];

      const response = await fetch(asset.uri);

      if (!response.ok) {
        throw new Error('Could not read the photo.');
      }

      const imageData =
        await response.arrayBuffer();

      const path = `${userId}/avatar`;

      const { error } = await supabase.storage
        .from('avatars')
        .upload(path, imageData, {
          contentType:
            asset.mimeType ?? 'image/jpeg',
          upsert: true,
          cacheControl: '0',
        });

      if (error) throw error;

      const { data: updated } = supabase.storage
        .from('avatars')
        .getPublicUrl(path);

      setPhotoUrl(
        `${updated.publicUrl}?t=${Date.now()}`
      );

      setHasPhoto(true);

      Alert.alert(
        'Success',
        'Profile photo updated!'
      );
    } catch (error: unknown) {
      Alert.alert(
        'Upload failed',
        error instanceof Error
          ? error.message
          : 'Could not upload your photo.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={styles.avatar}
      onPress={pickPhoto}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#8156B5" />
      ) : hasPhoto ? (
        <Image
          key={photoUrl}
          source={{ uri: photoUrl }}
          style={styles.image}
          onError={() => setHasPhoto(false)}
        />
      ) : (
        <Text style={styles.placeholder}>
          +
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F8F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: 10,
  },
  image: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  placeholder: {
    color: '#8156B5',
    fontSize: 25,
    fontWeight: 'bold',
  },
});