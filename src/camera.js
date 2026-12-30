import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// Resolves to the photo's uri, or null if the user backed out.
export async function takePhoto() {
  try {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      Alert.alert('Camera is off', 'You can allow it in Settings. You can still draw or write.');
      return null;
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    return res.canceled ? null : res.assets[0].uri;
  } catch (e) {
    Alert.alert("Couldn't open the camera", String(e.message || e));
    return null;
  }
}

// Android may restart the app while the camera is open; this recovers that shot.
export async function recoverPhoto() {
  const res = await ImagePicker.getPendingResultAsync();
  return res && !res.canceled && res.assets ? res.assets[0].uri : null;
}

// Goal pictures come from the gallery, through Android's own picker (no permission needed).
export async function pickPicture() {
  try {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    return res.canceled ? null : res.assets[0].uri;
  } catch (e) {
    Alert.alert("Couldn't open your pictures", String(e.message || e));
    return null;
  }
}
