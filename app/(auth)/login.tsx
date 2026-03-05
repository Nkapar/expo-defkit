// app/(auth)/login.tsx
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

export default function LoginScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];
    const router = useRouter();

    // Form Durumları
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Giriş İşlemi Fonksiyonu
    const handleLogin = async () => {
        // Temel doğrulama
        if (!email || !password) {
            setError('Lütfen tüm alanları doldurun.');
            return;
        }
        setError('');
        setIsLoading(true);

        try {
            // --- BURADA GERÇEK API İSTEĞİ YAPILACAK ---
            // Örnek simülasyon:
            await new Promise(resolve => setTimeout(resolve, 1500));

            console.log('Giriş başarılı:', email);
            // Başarılı girişten sonra ana sayfaya (örneğin Tabs) yönlendir:
            // router.replace('/(tabs)'); 
        } catch (err) {
            setError('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Üst Bar Ayarları (Stack Navigator varsa) */}
            <Stack.Screen options={{ title: 'Giriş Yap', headerShown: false }} />

            {/* Klavyenin Giriş Alanlarını Kapatmasını Önler */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                    {/* --- BAŞLIK VE LOGO --- */}
                    <View style={styles.headerContainer}>
                        <Ionicons name="book" size={60} color={theme.tint} />
                        <Text style={[styles.title, { color: theme.text }]}>Hoş Geldiniz</Text>
                        <Text style={[styles.subtitle, { color: theme.icon }]}>Hesabınıza giriş yapın.</Text>
                    </View>

                    {/* --- GİRİŞ FORMU --- */}
                    <View style={styles.formContainer}>

                        {/* Hata Mesajı */}
                        {error ? <Text style={styles.errorText}>{error}</Text> : null}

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
                                autoCorrect={false}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.icon} />
                            </TouchableOpacity>
                        </View>

                        {/* Şifremi Unuttum */}
                        <TouchableOpacity style={styles.forgotPassword}>
                            <Text style={[styles.forgotPasswordText, { color: theme.tint }]}>Şifremi Unuttum?</Text>
                        </TouchableOpacity>

                        {/* Giriş Butonu */}
                        <TouchableOpacity
                            style={[styles.loginButton, { backgroundColor: theme.tint }]}
                            onPress={handleLogin}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.loginButtonText}>Giriş Yap</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* --- KAYIT OL YÖNLENDİRMESİ --- */}
                    <View style={styles.footerContainer}>
                        <Text style={[styles.footerText, { color: theme.text }]}>Hesabınız yok mu?</Text>
                        {/* HATA DÜZELTİLDİ: href tam yolu gösterecek şekilde güncellendi */}
                        <Link href="/(auth)/register" asChild>
                            <TouchableOpacity>
                                <Text style={[styles.registerLink, { color: theme.tint }]}> Kayıt Olun</Text>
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
        justifyContent: 'center',
        paddingBottom: 40,
    },
    // Header
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        marginTop: 20,
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '400',
    },
    // Form
    formContainer: {
        marginBottom: 30,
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
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 25,
    },
    forgotPasswordText: {
        fontSize: 14,
        fontWeight: '600',
    },
    loginButton: {
        height: 55,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3, // Android gölge
        shadowColor: '#000', // iOS gölge
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    // Footer
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 'auto', // En alta yaslar
    },
    footerText: {
        fontSize: 15,
    },
    registerLink: {
        fontSize: 15,
        fontWeight: '700',
    },
});