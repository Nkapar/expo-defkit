import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { Ionicons } from '@expo/vector-icons';
import {
    useColorScheme,
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    useWindowDimensions,
    Platform
} from 'react-native';
import { Colors } from '@/constants/Colors';
import {
    DrawerContentScrollView,
    DrawerItemList,
    DrawerContentComponentProps
} from '@react-navigation/drawer';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- 1. MENÜ YAPILANDIRMASI (DATA) ---
// Menüye yeni bir sayfa eklemek için sadece bu listeyi güncellemeniz yeterlidir.
// 'name' özelliği, app klasörü altındaki KLASÖR veya DOSYA adıyla eşleşmelidir.
const drawerRoutes = [
    {
        name: '(tabs)',          // app/(tabs) klasörünü menüye bağlar
        label: 'Ana Sayfa',       // Menüde görünecek isim
        icon: 'home' as keyof typeof Ionicons.glyphMap, // İkon tiplemesi
    },
    {
        name: 'settings',         // app/settings.tsx dosyasını menüye bağlar
        label: 'Ayarlar',
        icon: 'settings' as keyof typeof Ionicons.glyphMap,
    },
];

// --- 2. ÖZEL MENÜ İÇERİĞİ BİLEŞENİ (CustomDrawerContent) ---
// Standart listenin üstüne profil, altına çıkış butonu ekler.
function CustomDrawerContent(props: DrawerContentComponentProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];
    const { width: windowWidth } = useWindowDimensions();

    // Responsive Kontrolü: Masaüstü/Büyük Tablet mi?
    const isLargeScreen = windowWidth >= 1024;

    // Profil resmi için örnek URL
    const userProfilePic = 'https://via.placeholder.com/150';

    return (
        // edges={['top', 'bottom']} ile içerik çentiklere veya alt barlara girmez.
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>

            {/* --- MENÜ ÜSTÜ (HEADER): Profil Alanı --- */}
            <View style={[
                styles.headerContainer,
                isLargeScreen && { alignItems: 'flex-start', paddingLeft: 25 } // Büyük ekranda sola yasla
            ]}>
                <Image source={{ uri: userProfilePic }} style={styles.profilePic} />
                <View style={isLargeScreen && { marginLeft: 0 }}>
                    <Text style={[styles.userName, { color: theme.text }]}>Ahmet Yılmaz</Text>
                    <Text style={styles.userEmail}>ahmet@ornek.com</Text>
                </View>
            </View>

            {/* --- STANDART MENÜ LİSTESİ --- */}
            {/* DrawerItemList, Drawer.Screen'leri otomatik buraya basar */}
            <DrawerContentScrollView
                {...props}
                contentContainerStyle={styles.drawerScrollViewContent}
                showsVerticalScrollIndicator={false}
            >
                <DrawerItemList {...props} />
            </DrawerContentScrollView>

            {/* --- MENÜ ALTI (FOOTER): Çıkış ve Sürüm --- */}
            <View style={[
                styles.footerContainer,
                { borderTopColor: theme.icon + '20' }, // Şeffaf ayırıcı çizgi
                isLargeScreen && { alignItems: 'flex-start', paddingLeft: 25 }
            ]}>
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={() => alert('Çıkış yapılıyor...')}
                    activeOpacity={0.7}
                >
                    <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
                    <Text style={styles.logoutText}>Çıkış Yap</Text>
                </TouchableOpacity>
                <Text style={styles.versionText}>v1.0.2</Text>
            </View>
        </SafeAreaView>
    );
}

// --- 3. ANA LAYOUT BİLEŞENİ (export default) ---
export default function Layout() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];
    const { width: windowWidth } = useWindowDimensions();

    // --- RESPONSIVE GENİŞLİK HESABI ---
    const getDrawerWidth = () => {
        if (windowWidth >= 1024) return 320;             // Masaüstü/Web
        if (windowWidth >= 768) return windowWidth * 0.35; // Tablet (%35)
        return 280;                                      // Telefon
    };

    const dynamicDrawerWidth = getDrawerWidth();
    const isTabletOrWeb = windowWidth >= 768;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Drawer
                // Özel içeriğimizi bağlıyoruz
                drawerContent={(props) => <CustomDrawerContent {...props} />}
                screenOptions={{
                    // --- Gelişmiş Görsel Stiller (drawerStyle) ---
                    drawerStyle: {
                        backgroundColor: theme.background,
                        width: dynamicDrawerWidth, // Dinamik genişlik

                        // Modern Oval Köşeler
                        borderTopRightRadius: 25,
                        // Responsive: Tablet/Web'de alt köşe de oval, telefonda düz
                        borderBottomRightRadius: isTabletOrWeb ? 25 : 0,

                        // Gölgelendirme (Elevation & Shadow)
                        elevation: Platform.OS === 'android' ? 10 : 0, // Android gölge
                        shadowColor: '#000',                           // iOS gölge
                        shadowOffset: { width: 2, height: 0 },
                        shadowOpacity: 0.1,
                        shadowRadius: 10,
                        borderWidth: Platform.OS === 'web' ? 1 : 0,    // Web için ince kenarlık
                        borderColor: theme.icon + '10',
                    },

                    // --- Menü Öğesi Stilleri (Item Styles) ---
                    drawerActiveTintColor: theme.tint,                 // Aktif yazı/ikon rengi
                    drawerInactiveTintColor: '#8E8E93',               // Pasif yazı/ikon rengi
                    drawerActiveBackgroundColor: theme.tint + '15',    // Aktif öğe arka planı (%15 opaklık)

                    drawerLabelStyle: {
                        marginLeft: -10, // İkon ve yazı arasındaki boşluğu optimize et
                        fontSize: 15,    // Yazı boyutu
                        fontWeight: '600',
                        fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium', // Platforma özgü font
                    },

                    drawerItemStyle: {
                        borderRadius: 12,   // Öğeleri oval yap
                        marginVertical: 4,  // Dikey boşluk
                        marginHorizontal: 12, // Yatay boşluk
                        paddingHorizontal: 5,
                    },

                    // Diğer Ayarlar
                    headerShown: false,      // Drawer'ın üst barını (ActionBar) gizle
                    drawerType: isTabletOrWeb ? 'permanent' : 'front', // Büyük ekranda hep açık kalabilir (isteğe bağlı)
                }}
            >
                {/* --- Menü Öğelerini Döngüyle Oluşturma --- */}
                {drawerRoutes.map((route) => (
                    <Drawer.Screen
                        key={route.name}
                        name={route.name} // app/[name] klasör/dosya yolu ile eşleşmeli
                        options={{
                            drawerLabel: route.label,
                            drawerIcon: ({ color, size }) => (
                                // İkonlar standart boyutta (size) ve temaya uygun renkte (color)
                                <Ionicons name={route.icon} size={size} color={color} />
                            ),
                        }}
                    />
                ))}
            </Drawer>
        </GestureHandlerRootView>
    );
}

// --- 4. STİLLER (StyleSheet) ---
const styles = StyleSheet.create({
    // Menü Üstü (Profil)
    headerContainer: {
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 20 : 10, // Android'de SafeAreaView bazen yetersiz kalabilir
        paddingBottom: 20,
        alignItems: 'center', // Varsayılan: Ortala (Telefon)
        borderBottomWidth: 0,
    },
    profilePic: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginBottom: 12,
        backgroundColor: '#E1E1E3', // Resim yüklenirken gri arka plan
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 2,
        textAlign: 'center', // Varsayılan: Ortala
    },
    userEmail: {
        fontSize: 13,
        color: '#8E8E93',
        marginBottom: 10,
        textAlign: 'center',
    },

    // Menü Listesi Scroll Alanı
    drawerScrollViewContent: {
        paddingTop: 10, // Profil altındaki ilk öğe ile boşluk
    },

    // Menü Altı (Footer)
    footerContainer: {
        padding: 20,
        borderTopWidth: 1, // Ayırıcı çizgi
        alignItems: 'center', // Varsayılan: Ortala
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        paddingVertical: 5,
    },
    logoutText: {
        color: '#FF3B30',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 10,
    },
    versionText: {
        fontSize: 11,
        color: '#C7C7CC',
        textAlign: 'center',
    },
});