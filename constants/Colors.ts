// constants/Colors.ts

const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#000',          // Açık temada metin rengi (Siyah)
    background: '#fff',    // Açık temada arka plan rengi (Beyaz)
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
    // Kendi eklediğiniz özel renkler:
    card: '#f9f9f9',
    border: '#eee',
    secondaryText: '#666',
  },
  dark: {
    text: '#fff',          // Koyu temada metin rengi (Beyaz)
    background: '#000',    // Koyu temada arka plan rengi (Siyah)
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
    // Kendi eklediğiniz özel renkler:
    card: '#1a1a1a',
    border: '#333',
    secondaryText: '#aaa',
  },
};