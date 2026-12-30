import { useColorScheme } from 'react-native';

// Off-white, one indigo accent; the drawing inks supply the rest.
const light = {
  bg: '#EBEBEB', card: '#F7F7F7', text: '#141414', dim: '#5F5F66',
  accent: '#1F06C8', onAccent: '#FFFFFF', soft: '#D3CFE8',
  inks: ['#D10A45', '#E87A0C', '#1F06C8', '#0A8FDC', '#4E9406'],
};
const dark = {
  bg: '#0F0F10', card: '#1C1C1F', text: '#F2F2F2', dim: '#A5A5AD',
  accent: '#9D8FFF', onAccent: '#0F0F10', soft: '#2C2849',
  inks: ['#FF4D7D', '#FF9A3D', '#9D8FFF', '#45B8FF', '#7CCB2B'],
};
export const inkNames = ['red', 'orange', 'indigo', 'blue', 'green'];
export const mono = 'monospace'; // Android's built-in monospace font
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
