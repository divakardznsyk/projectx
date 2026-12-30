import { useColorScheme } from 'react-native';

// Ink on off-white paper; the drawings and photos supply the rest of the colour.
const light = {
  bg: '#E4E4E3', card: '#F6F6F5', text: '#1B1A22', dim: '#575663',
  accent: '#1F06C8', onAccent: '#FFFFFF', soft: '#CBC7E0', scrim: 'rgba(20,18,30,0.35)',
  inks: ['#D10A45', '#E87A0C', '#1F06C8', '#0A8FDC', '#4E9406'],
};
const dark = {
  bg: '#111114', card: '#1E1E23', text: '#EFEEF4', dim: '#A9A7B8',
  accent: '#A699FF', onAccent: '#111114', soft: '#2E2A4A', scrim: 'rgba(0,0,0,0.6)',
  inks: ['#FF4D7D', '#FF9A3D', '#A699FF', '#45B8FF', '#7CCB2B'],
};
export const inkNames = ['red', 'orange', 'indigo', 'blue', 'green'];
export const mono = 'DMMono_400Regular';
export const monoBold = 'DMMono_500Medium';
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
// A small fixed lean per picture, so they sit like prints on a table.
export const tilt = (id) => [-2, 1.5, -1, 2, 0.5][id % 5];
