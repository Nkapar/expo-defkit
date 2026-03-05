// app/(auth)/register.tsx
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    useColorScheme
} from 'react-native';
import { useState } from 'react';
import { Link, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegisterScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];
    const router = useRouter();

    // Form Durumları
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Kayıt İşlemi Fonksiyonu
    const handleRegister = async () => {
        // Temel doğrulama
        if (!name || !email || !password || !confirmPassword) {
            setError('Lütfen tüm alanları doldurun.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Şifreler eşleşmiyor.');
            return;
        }
        setError('');
        setIsLoading(true);

        try {
            // --- BURADA GERÇEK API İSTEĞİ YAPILACAK ---
            // Örnek simülasyon:
            await new Promise(resolve => setTimeout(resolve, 2000));

            console.log('Kayıt başarılı:', email);
            // Kayıt başarılıysa Login sayfasına yönlendir:
            // router.replace('/(auth)/login'); 
        } catch (err) {
            setError('Kayıt başarısız. Lütfen tekrar deneyin.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Üst Bar Ayarları */}
            {/* HATA DÜZELTİLDİ: headerBackgroundColor kaldırıldı, headerStyle eklendi */}
            <Stack.Screen options={{
                title: 'Kayıt Ol',
                headerShown: true,
                headerTintColor: theme.text,
                headerStyle: { backgroundColor: theme.background } // Düzeltme burası
            }} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                    {/* --- BAŞLIK VE LOGO --- */}
                    <View style={styles.headerContainer}>
                        <Ionicons name="person-add" size={50} color={theme.tint} />
                        <Text style={[styles.title, { color: theme.text }]}>Hesap Oluştur</Text>
                        <Text style={[styles.subtitle, { color: theme.icon }]}>Kütüphanene erişmek için kayıt ol.</Text>
                    </View>

                    {/* --- KAYIT FORMU --- */}
                    <View style={styles.formContainer}>

                        {/* Hata Mesajı */}
                        {error ? <Text style={styles.errorText}>{error}</Text> : null}

                        {/* Ad Soyad Alanı */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.icon + '10', borderColor: theme.icon + '20' }]}>
                            <Ionicons name="person-outline" size={20} color={theme.icon} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Ad Soyad"
                                placeholderTextColor={theme.icon + '80'}
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                            />
                        </View>

                        {/* E-posta Alanı */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.icon + '10', borderColor: theme.icon + '20' }]}>
                            <Ionicons name="mail-outline" size={20} color={theme.icon} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="E-posta Adresi"
                                placeholderTextColor={theme.icon + '80'}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>

                        {/* Şifre Alanı */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.icon + '10', borderColor: theme.icon + '20' }]}>
                            <Ionicons name="lock-closed-outline" size={20} color={theme.icon} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Şifre"
                                placeholderTextColor={theme.icon + '80'}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.icon} />
                            </TouchableOpacity>
                        </View>

                        {/* Şifre Tekrar Alanı */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.icon + '10', borderColor: theme.icon + '20' }]}>
                            {/* HATA DÜZELTİLDİ: lock-check-outline yerine mevcut bir ikon kullanıldı */}
                            <Ionicons name="shield-checkmark-outline" size={20} color={theme.icon} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Şifre Tekrar"
                                placeholderTextColor={theme.icon + '80'}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                            />
                        </View>

                        {/* Kayıt Butonu */}
                        <TouchableOpacity
                            style={[styles.registerButton, { backgroundColor: theme.tint }]}
                            onPress={handleRegister}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.registerButtonText}>Kayıt Ol</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* --- GİRİŞ YAP YÖNLENDİRMESİ --- */}
                    <View style={styles.footerContainer}>
                        <Text style={[styles.footerText, { color: theme.text }]}>Zaten hesabınız var mı?</Text>
                        {/* HATA DÜZELTİLDİ: href tam yolu gösterecek şekilde güncellendi */}
                        <Link href="/(auth)/login" asChild>
                            <TouchableOpacity>
                                <Text style={[styles.loginLink, { color: theme.tint }]}> Giriş Yapın</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// ... stiller aynı kalabilir ...
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 25,
        paddingVertical: 20,
        justifyContent: 'center',
    },
    // Header
    headerContainer: {
        alignItems: 'center',
        marginBottom: 35,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        marginTop: 15,
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 15,
        fontWeight: '400',
        textAlign: 'center',
    },
    // Form
    formContainer: {
        marginBottom: 25,
    },
    errorText: {
        color: '#FF3B30',
        textAlign: 'center',
        marginBottom: 15,
        fontSize: 14,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        height: 55,
        paddingHorizontal: 15,
        marginBottom: 15,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: '100%',
    },
    eyeIcon: {
        padding: 5,
    },
    registerButton: {
        height: 55,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    registerButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    // Footer
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    footerText: {
        fontSize: 15,
    },
    loginLink: {
        fontSize: 15,
        fontWeight: '700',
    },
});