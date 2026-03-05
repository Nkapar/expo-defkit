// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function AuthLayout() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    return (
        <Stack
            // Tüm auth ekranları için varsayılan seçenekler
            screenOptions={{
                // Arka plan rengini temaya göre ayarla
                contentStyle: { backgroundColor: theme.background },

                // Varsayılan olarak header'ı gizle (Login sayfasında genelde gizlenir)
                headerShown: false,

                // Header görünür olduğunda (örneğin Register'da) uygulanacak stiller
                headerTintColor: theme.text, // Başlık ve buton rengi
                headerStyle: {
                    backgroundColor: theme.background, // Header arka planı
                },
                headerTitleStyle: {
                    fontWeight: '700',
                },
                // HATA DÜZELTİLDİ: headerBackTitleVisible kaldırıldı
                // headerBackTitleVisible: false, 
            }}
        >
            {/* Bu gruptaki ekranları burada tanımlayabilirsiniz.
         Login sayfasında header'ı gizli tutuyoruz.
      */}
            <Stack.Screen
                name="login"
                options={{
                    title: 'Giriş Yap',
                    headerShown: false, // Login sayfasında header kesinlikle kapalı olsun
                }}
            />

            {/* Kayıt ol sayfasında header'ı açıp geri butonunu gösterebiliriz.
      */}
            <Stack.Screen
                name="register"
                options={{
                    title: 'Kayıt Ol',
                    headerShown: true, // Kayıt sayfasında üst bar ve geri butonu görünsün
                }}
            />
        </Stack>
    );
}