import React, { useState } from "react";
import {
  Dimensions,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
  TextInput,
  Image,
  Alert,
  Platform,
  StyleSheet, // HATA DÜZELTME: StyleSheet eklendi
  useColorScheme, // HATA DÜZELTME: useColorScheme eklendi
  useWindowDimensions, // HATA DÜZELTME: useWindowDimensions eklendi
} from "react-native";
// Expo Router ve Navigasyon bileşenleri
import { useRouter, Href } from 'expo-router';
// HATA DÜZELTME: GestureHandlerRootView import edildi
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";
import { SafeAreaView } from "react-native-safe-area-context";
import { DrawerContentScrollView, DrawerItemList, DrawerContentComponentProps } from "@react-navigation/drawer";

// İkonlar ve Animasyon
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, {
  FadeInRight,
  SlideInLeft,
  SlideOutLeft,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";

// Projeye özgü sabitler ve bileşenler
import { Colors } from "@/constants/Colors";
import { Text } from "@/components/Themed";

const { width } = Dimensions.get("window");

// --- 1. MENÜ YAPILANDIRMASI (DATA) ---
// Standart Drawer içinde gösterilecek rotalar
const drawerRoutes = [
  {
    name: "index", // expo-router dosya adı (app/index.tsx)
    label: "Dashboard",
    icon: "grid-outline" as keyof typeof Ionicons.glyphMap, // Tipleme güçlendirildi
  },
  {
    name: "settings", // expo-router dosya adı (app/settings.tsx)
    label: "Ayarlar",
    icon: "settings-outline" as keyof typeof Ionicons.glyphMap,
  },
];

// --- 2. YENİDEN KULLANILABİLİR BİLEŞENLER ---

// Geliştirilmiş Özel DrawerItem Bileşeni (Yönlendirme destekli)
interface CustomDrawerItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  isAuth?: boolean; // Auth sayfasıysa farklı stil verilebilir
}

const CustomDrawerItem = ({ icon, label, onPress, isAuth }: CustomDrawerItemProps) => (
  <TouchableOpacity style={styles.customDrawerItem} onPress={onPress}>
    <Ionicons name={icon} size={22} color={isAuth ? "#555" : "#444"} />
    <Text style={[styles.drawerItemLabel, { color: isAuth ? "#333" : "#444" }]}>
      {label}
    </Text>
    <Ionicons name="chevron-forward" size={16} color="#ccc" style={styles.chevronIcon} />
  </TouchableOpacity>
);

// Eski DrawerItem (Geriye dönük uyumluluk için, yönlendirme yapmaz)
const LegacyDrawerItem = ({ icon, label }: { icon: any; label: string }) => (
  <TouchableOpacity style={styles.legacyDrawerItem}>
    <Ionicons name={icon} size={22} color="#0d6809" />
    <Text style={styles.drawerItemLabel}>{label}</Text>
  </TouchableOpacity>
);

// --- 3. ÖZEL MENÜ İÇERİĞİ BİLEŞENİ (CustomDrawerContent) ---
// Standart listenin üstüne profil, altına çıkış butonu ekler.
function CustomDrawerContent(props: DrawerContentComponentProps) {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { width: windowWidth } = useWindowDimensions();
  // HATA DÜZELTME: useRouter hook'unu bileşen içinde çağırın
  const router = useRouter();

  // Responsive Kontrolü
  const isLargeScreen = windowWidth >= 1024;
  const userProfilePic = "https://via.placeholder.com/150";

  // Sayfaya yönlendirme fonksiyonu (Menüyü kapatıp yönlendirir)
  const navigateToPage = (path: String) => {
    props.navigation.closeDrawer(); // Menüyü kapat
    // HATA DÜZELTME: path string'ini 'any' olarak işaretleyerek TypeScript hatasını gideriyoruz.
    router.replace(path as any);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      {/* --- MENÜ ÜSTÜ (HEADER): Profil Alanı --- */}
      <View style={[styles.drawerHeaderContainer, isLargeScreen && { alignItems: "flex-start", paddingLeft: 25 }]}>
        {/* HATA DÜZELTME: styles.profilePic -> styles.profileImg (StyleSheet ismiyle eşleşti) */}
        <Image source={{ uri: userProfilePic }} style={styles.profileImg} />
        <View style={isLargeScreen && { marginLeft: 0 }}>
          <Text style={[styles.userName, { color: theme.text }]}>Ahmet Yılmaz</Text>
          <Text style={styles.userEmail}>ahmet@ornek.com</Text>
        </View>

        {!isLargeScreen && (
          <TouchableOpacity onPress={() => props.navigation.closeDrawer()} style={styles.closeMenuButton}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        )}
      </View>

      {/* --- STANDART VE ÖZEL MENÜ LİSTESİ --- */}
      <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerScrollViewContent} showsVerticalScrollIndicator={false}>
        {/* --- TABS Klasörü Sayfaları --- */}
        <Text style={styles.sectionHeader}>ANA SAYFA</Text>
        <CustomDrawerItem icon="library-outline" label="Kütüphanem" onPress={() => navigateToPage("/(tabs)/index")} />
        <CustomDrawerItem icon="search-outline" label="Keşfet (Ara)" onPress={() => navigateToPage("/(tabs)/search")} />

        <View style={styles.drawerDivider} />

        {/* --- AUTH Klasörü Sayfaları --- */}
        <Text style={styles.sectionHeader}>HESAP</Text>
        <CustomDrawerItem icon="person-outline" label="Profilim" onPress={() => navigateToPage("/(auth)/profile")} isAuth />
        <CustomDrawerItem icon="log-in-outline" label="Giriş Yap" onPress={() => navigateToPage("/(auth)/login")} isAuth />
        <CustomDrawerItem icon="person-add-outline" label="Kayıt Ol" onPress={() => navigateToPage("/(auth)/register")} isAuth />

        <View style={styles.drawerDivider} />
        {/* Standart drawerRoutes buraya basılır */}
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* --- MENÜ ALTI (FOOTER): Çıkış --- */}
      <View style={[styles.footerContainer, { borderTopColor: theme.icon + "20" }, isLargeScreen && { alignItems: "flex-start", paddingLeft: 25 }]}>
        <TouchableOpacity style={styles.logoutButton} onPress={() => alert("Çıkış yapılıyor...")} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>v1.0.2</Text>
      </View>
    </SafeAreaView>
  );
}

// --- 4. ANA EKRAN BİLEŞENİ (HomeScreen) ---
export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { width: windowWidth } = useWindowDimensions();

  // Menü ve Profil Drop-down durumları
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Toggle fonksiyonları
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleProfile = () => setIsProfileOpen(!isProfileOpen);

  // Responsive Genişlik Hesabı
  const getDrawerWidth = () => {
    if (windowWidth >= 1024) return 320;
    if (windowWidth >= 768) return windowWidth * 0.35;
    return 280;
  };

  const dynamicDrawerWidth = getDrawerWidth();
  const isTabletOrWeb = windowWidth >= 768;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Bu bileşen hem özel bir 'Half-Screen' Drawer'ı (Senaryo 2) 
        hem de standart Expo Router Drawer'ı (Root Layout) simüle etmektedir.
        Genellikle ikisi aynı dosyada olmaz. İsteğinize göre birleştirildi.
      */}

      <SafeAreaView style={styles.container}>
        {/* --- A. MODERN CUSTOM DRAWER (YARIM EKRAN - Senaryo 2) --- */}
        {isMenuOpen && (
          <View style={styles.customDrawerOverlay}>
            <Pressable style={styles.drawerBackdrop} onPress={toggleMenu} />
            <Animated.View
              entering={SlideInLeft.springify().damping(15)}
              exiting={SlideOutLeft}
              style={styles.customDrawerSheet}
            >
              <View style={styles.customDrawerHeader}>
                <View style={styles.logoCircle}>
                  <Text style={styles.logoText}>D</Text>
                </View>
                <View>
                  <Text style={styles.drawerBrand}>DefKit</Text>
                  <Text style={styles.drawerSlogan}>Pro Workspace</Text>
                </View>
              </View>
              <View style={styles.drawerItemsContainer}>
                {/* Bu kısım statiktir, yönlendirme yapmaz */}
                <LegacyDrawerItem icon="grid-outline" label="Dashboard" />
                <LegacyDrawerItem icon="library-outline" label="Koleksiyonlar" />
                <LegacyDrawerItem icon="flash-outline" label="Hızlı Erişim" />
                <LegacyDrawerItem icon="grid-outline" label="Dashboard" />
                <LegacyDrawerItem icon="library-outline" label="Koleksiyonlar" />
                <LegacyDrawerItem icon="flash-outline" label="Hızlı Erişim" />
                <View style={styles.drawerDivider} />
                <LegacyDrawerItem icon="settings-outline" label="Ayarlar" />
                <LegacyDrawerItem icon="help-circle-outline" label="Yardım" />
                <LegacyDrawerItem icon="settings-outline" label="Ayarlar" />
                <LegacyDrawerItem icon="help-circle-outline" label="Yardım" />
              </View>
              <TouchableOpacity style={styles.logoutBtnCustom}>
                <Ionicons name="log-out-outline" size={20} color="#03030d" />
                <Text style={styles.logoutTextCustom}>Oturumu Kapat</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}

        {/* --- B. HEADER & PREMIUM SEARCHBAR --- */}
        <View style={styles.topBar}>
          {/* Burger Menü Butonu (Custom Drawer'ı açar) */}
          <TouchableOpacity onPress={toggleMenu} style={styles.menuIconBtn}>
            <View style={styles.menuBar} />
            <View style={[styles.menuBar, { width: 24 }]} />
            <View style={styles.menuBar} />
          </TouchableOpacity>

          <View style={styles.searchWrapper}>
            <View style={styles.searchInner}>
              <Ionicons name="search-outline" size={20} color="#E67E22" style={{ marginLeft: 15 }} />
              <TextInput placeholder="Keşfet..." style={styles.searchInput} placeholderTextColor="#A0A0A0" />
              <View style={styles.dividerVertical} />
              <TouchableOpacity onPress={() => Alert.alert("Sesli Arama")} style={styles.micCircle}>
                <Ionicons name="mic" size={28} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Profil Butonu (Dropdown'ı açar) */}
          <TouchableOpacity onPress={toggleProfile} style={styles.profileBtnWrapper}>
            <Image source={{ uri: "https://i.pravatar.cc/150?u=11" }} style={styles.profileImg} />
            <View style={styles.onlineBadge} />
          </TouchableOpacity>
        </View>

        {/* --- C. PROFILE DROP-DOWN (Yönlendirme Destekli) --- */}
        {isProfileOpen && (
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut} style={styles.profilePopCard}>
            <Text style={styles.popHeader}>HESAP</Text>

            <TouchableOpacity
              style={styles.popActionMain}
              onPress={() => {
                toggleProfile(); // Menüyü kapat
                router.push('/(auth)/profile'); // Yönlendir
              }}
            >
              <View style={styles.popIconBox}>
                <Ionicons name="person-outline" size={18} color="#333" />
              </View>
              <Text style={styles.popActionText}>Profilim</Text>
            </TouchableOpacity>

            <View style={styles.popDivider} />

            <View style={styles.popVerticalAuth}>
              <TouchableOpacity
                style={[styles.fullBtn, styles.btnRegister]}
                onPress={() => {
                  toggleProfile();
                  router.push('/(auth)/register');
                }}
              >
                <Ionicons name="person-add-outline" size={18} color="#333" style={{ marginRight: 4 }} />
                <Text style={styles.btnRegisterText}>Kayıt Ol</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.fullBtn, styles.btnLogin]}
                onPress={() => {
                  toggleProfile();
                  router.push('/(auth)/login');
                }}
              >
                <Ionicons name="log-in-outline" size={18} color="#FFF" style={{ marginRight: 4 }} />
                <Text style={styles.btnLoginText}>Giriş Yap</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* --- D. ANA İÇERİK (SCROLLVIEW) --- */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* BÖLÜM I: KİTAPLIK */}
          <View style={styles.mainSection}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.mainSectionTitle}>Kitaplık</Text>
              <TouchableOpacity><Text style={styles.seeAllText}>Tümü</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
              {[...Array(12)].map((_, i) => (
                <Animated.View key={i} entering={FadeInRight.delay(i * 100)} style={styles.bookWrapper}>
                  <View style={[styles.bookCover, { backgroundColor: i % 2 === 0 ? "#2C3E50" : "#E67E22" }]}>
                    <View style={styles.spine} />
                    <MaterialCommunityIcons name="book-open-page-variant" size={35} color="#FFF" />
                  </View>
                  <Text style={styles.itemLabel}>Kitap Analizi {i}</Text>
                </Animated.View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.sectionDividerContent} />

          {/* BÖLÜM II: DEFTERLER */}
          <View style={styles.mainSection}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.mainSectionTitle}>Defterler</Text>
              <TouchableOpacity><Text style={styles.seeAllText}>Tümü</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
              {["Strateji Notları", "Haftalık Plan", "Fikir Deposu", "Tasarım", "Bütçe Takibi"].map((note, idx) => (
                <Animated.View key={idx} entering={FadeInRight.delay(idx * 150)} style={styles.notebookWrapper}>
                  <TouchableOpacity style={[styles.notebookCard, { backgroundColor: idx % 2 === 0 ? '#F1C40F' : '#E74C3C' }]}>
                    <View style={styles.notebookSpiral}>
                      {[...Array(12)].map((_, i) => <View key={i} style={styles.spiralRing} />)}
                    </View>
                    <MaterialCommunityIcons name="notebook-edit" size={32} color="#FFF" />
                    <View style={styles.notebookCardInfo}>
                      <Text style={styles.notebookCardTitle} numberOfLines={2}>{note}</Text>
                    </View>
                  </TouchableOpacity>
                  <Text style={styles.itemLabel}>Güncelleme: 14:20</Text>
                </Animated.View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.sectionDividerContent} />

          {/* BÖLÜM III: VİDEO EĞİTİMLER */}
          <View style={styles.mainSection}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.mainSectionTitle}>Video Eğitimler</Text>
              <TouchableOpacity><Text style={styles.seeAllText}>Tümü</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
              {[...Array(12)].map((_, v) => (
                <View key={v} style={styles.videoCard}>
                  <View style={styles.videoThumbnail}>
                    <View style={styles.playOverlay}><Ionicons name="play" size={30} color="#FFF" /></View>
                  </View>
                  <View style={styles.videoInfo}>
                    <Text style={styles.videoTitle}>Masterclass Seviye {v}</Text>
                    <Text style={styles.videoSub}>12:45 Süre</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* --- E. STANDART EXPO ROUTER DRAWER LAYOUT (Simülasyon) --- */}
      {/* Normalde bu kısım app/(tabs)/_layout.tsx içinde olur. 
        HomeScreen bileşeninin TAMLAYICI parçası değildir. İsteğinize göre birleştirildi.
      */}
      <View style={styles.standartDrawerSimContainer}>
        <Drawer
          drawerContent={(props) => <CustomDrawerContent {...props} />}
          screenOptions={{
            drawerStyle: {
              backgroundColor: theme.background,
              width: dynamicDrawerWidth,
              borderTopRightRadius: 25,
              borderBottomRightRadius: isTabletOrWeb ? 25 : 0,
              elevation: Platform.OS === "android" ? 10 : 0,
              shadowColor: "#000",
              shadowOffset: { width: 2, height: 0 },
              shadowOpacity: 0.1,
              shadowRadius: 10,
              borderWidth: Platform.OS === "web" ? 1 : 0,
              borderColor: theme.icon + "10",
            },
            drawerActiveTintColor: theme.tint,
            drawerInactiveTintColor: "#8E8E93",
            drawerActiveBackgroundColor: theme.tint + "15",
            drawerLabelStyle: styles.standartDrawerLabel,
            drawerItemStyle: styles.standartDrawerItem,
            headerShown: false,
            drawerType: isTabletOrWeb ? "permanent" : "front",
          }}
        >
          {drawerRoutes.map((route) => (
            <Drawer.Screen
              key={route.name}
              name={route.name}
              options={{
                drawerLabel: route.label,
                drawerIcon: ({ color, size }) => <Ionicons name={route.icon} size={size} color={color} />,
              }}
            />
          ))}
        </Drawer>
      </View>
    </GestureHandlerRootView>
  );
}

// --- 5. STİLLER (StyleSheet) ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ecf2de"},

  // --- Ortak Drawer Stilleri (Custom & Standart) ---
  drawerItemLabel: {
    fontSize: 18,
    color: "#040101",
    fontWeight: "600",
    marginLeft: 12,
    flex: 1, // Yazıyı yay
  },
  drawerDivider: {
    height: 1,
    backgroundColor: "#050a98",
    marginVertical: 10,
    marginHorizontal: 20,
  },
  chevronIcon: {
    marginLeft: 10,
  },

  // --- A. CUSTOM DRAWER (Senaryo 2) STİLLERİ ---
  customDrawerOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 2000 },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  customDrawerSheet: {
    width: width * 0.62,
    height: "86%",
    backgroundColor: "#dbeabc",
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    padding: 30,
    elevation: 10,
    position: 'absolute', // HomeScreen içinde absolute durmalı
    left: 0,
    top: 33,
    color: "#0e0909",
  },
  customDrawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 40,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#04049a",
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: { color: "#42e5ed", fontSize: 20, fontWeight: "900" },
  drawerBrand: { fontSize: 20, fontWeight: "900", color: "#010000" },
  drawerSlogan: { fontSize: 11, color: "#070101" },
  drawerItemsContainer: { flex: 1 },
  // Legacy DrawerItem (Custom Drawer içindeki statik öğeler)
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  legacyDrawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  logoutBtnCustom: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 'auto' },
  logoutTextCustom: { color: "#FF5252", fontWeight: "700" },

  // --- B. HEADER & TOP BAR STİLLERİ ---
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    height: 100,
    zIndex: 100,
  },
  menuIconBtn: { width: 40, height: 40, justifyContent: "center", gap: 5 },
  menuBar: { height: 3, width: 24, backgroundColor: "#333", borderRadius: 2 },

  // Search Bar
  searchWrapper: { flex: 1, marginHorizontal: 10 },
  searchInner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2e7e7",
    height: 60,
    borderRadius: 23,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  searchInput: { flex: 1, paddingHorizontal: 10, height: 40, fontSize: 14, color: "#333" },
  dividerVertical: { width: 1, height: 30, backgroundColor: "#ccc", marginHorizontal: 5 },
  micCircle: {
    width: 39,
    height: 39,
    borderRadius: 16,
    backgroundColor: "#8de8ed",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  // Profile Button & Online Badge
  profileBtnWrapper: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: "#FFF",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  // HATA DÜZELTME: profilePic -> profileImg (TypeScript declaresi)
  profileImg: { width: "100%", height: "100%", borderRadius: 22 },
  onlineBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: "#FFF",
  },

  // --- C. PROFILE DROP-DOWN STİLLERİ ---
  profilePopCard: {
    position: 'absolute',
    top: 112, // TopBar yüksekliğine göre ayarlandı
    right: 16,
    width: 200,
    backgroundColor: 'rgba(230, 230, 230, 0.95)', // Hafif transparan gri
    borderRadius: 20,
    padding: 15,
    elevation: 25, // Android gölge
    zIndex: 3000, // Custom Drawer'ın üstünde olması için
    shadowColor: '#000', // iOS gölge
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  popHeader: {
    fontSize: 10,
    color: "#555",
    fontWeight: "800",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
    textAlign: 'center',
  },
  popActionMain: {
    width: '100%',
    height: 45,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)', // Transparan beyaz
    borderRadius: 12,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  popIconBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  popActionText: {
    fontWeight: "700",
    color: "#333",
    fontSize: 14,
  },
  popDivider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: 12
  },
  popVerticalAuth: {
    flexDirection: 'column',
    gap: 10,
  },
  fullBtn: {
    width: '100%',
    height: 45,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  btnRegister: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  btnLogin: {
    backgroundColor: '#08a6be', // Premium mavi tonu
  },
  btnRegisterText: {
    fontWeight: '700',
    color: '#333',
    fontSize: 14,
  },
  btnLoginText: {
    fontWeight: '700',
    color: '#FFF',
    fontSize: 14,
  },

  // --- D. ANA İÇERİK (SCROLLVIEW) STİLLERİ ---
  mainSection: { paddingVertical: 15 },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  mainSectionTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#1A1A1A",
  },
  seeAllText: { color: "#E67E22", fontWeight: "700" },
  horizontalScroll: { paddingLeft: 20, paddingRight: 20 },
  sectionDividerContent: { height: 1, backgroundColor: "#EEE", marginHorizontal: 20, marginVertical: 10 },

  // Kitap Öğesi
  bookWrapper: { marginRight: 15, width: 100, alignItems: "center" },
  bookCover: {
    width: 100,
    height: 140,
    borderRadius: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    justifyContent: "center",
    alignItems: "center",
    overflow: 'hidden',
  },
  spine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: "rgba(0,0,0,0.1)",
  },

  // Defter Öğesi
  notebookWrapper: {
    marginRight: 15,
    width: 100,
    alignItems: 'center'
  },
  notebookCard: {
    width: 100,
    height: 140,
    borderRadius: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    overflow: 'hidden',
  },
  notebookSpiral: {
    position: 'absolute',
    left: 4,
    top: 10,
    bottom: 10,
    justifyContent: 'space-between',
  },
  spiralRing: {
    width: 8,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 2,
  },
  notebookCardInfo: {
    marginTop: 10,
    alignItems: 'center',
  },
  notebookCardTitle: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 14,
  },

  // Ortak Alt Etiket (Label)
  itemLabel: {
    marginTop: 8,
    fontWeight: '700',
    color: '#666',
    fontSize: 10,
    textAlign: 'center',
    width: 100,
  },

  // Video Kartı Öğesi
  videoCard: {
    marginRight: 15,
    width: 220,
    backgroundColor: "#FFF",
    borderRadius: 15,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  videoThumbnail: { width: "100%", height: 120, backgroundColor: "#2C3E50" },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  videoInfo: { padding: 12 },
  videoTitle: { fontWeight: "700", fontSize: 13, color: "#333", marginBottom: 4 },
  videoSub: { fontSize: 10, color: "#999" },

  // --- E. STANDART DRAWER (Simülasyon) STİLLERİ ---
  standartDrawerSimContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1, // HomeScreen'in arkasında kalmalı, sadece layout'u sağlasın diye
  },
  // CustomDrawerContent içindeki bileşenler için stiller
  drawerHeaderContainer: {
    paddingHorizontal: 20,
    // HATA DÜZELTME: userName, userEmail, closeMenuButton eklendi
    paddingTop: Platform.OS === "ios" ? 10 : 30, // Çentikli telefonlar için SafeAreaView çakışmasını önle
    paddingBottom: 20,
    alignItems: "center", // Varsayılan: Ortala (Telefon)
    borderBottomWidth: 0,
    position: "relative",
  },
  // HATA DÜZELTME: userName, userEmail, closeMenuButton eklendi
  userName: { fontSize: 18, fontWeight: '700', marginBottom: 2, textAlign: 'center' },
  userEmail: { fontSize: 13, color: '#8E8E93', marginBottom: 10, textAlign: 'center' },
  closeMenuButton: { position: 'absolute', right: 15, top: 15, padding: 5 },

  // Geliştirilmiş DrawerItem (Custom Content içindeki yönlendirmeli öğeler)
  customDrawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    marginVertical: 4,
    marginHorizontal: 12,
  },
  // HATA DÜZELTME: drawerScrollViewContent eklendi
  drawerScrollViewContent: { paddingTop: 10 },

  // Menü Bölüm Başlığı
  sectionHeader: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ccc",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  footerContainer: {
    padding: 20,
    borderTopWidth: 1, // Ayırıcı çizgi
    alignItems: "center", // Varsayılan: Ortala
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    paddingVertical: 5,
  },
  
  logoutText: {
    color: "#3d0603",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
  },
  versionText: {
    fontSize: 11,
    color: "#C7C7CC",
    textAlign: "center",
  },
  // Standart DrawerItem etiket stili (screenOptions içindeki)
  standartDrawerLabel: {
    marginLeft: -10, // İkon ve yazı arasındaki boşluğu optimize et
    fontSize: 15, // Yazı boyutu
    fontWeight: "600",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
  },
  standartDrawerItem: {
    borderRadius: 12, // Öğeleri oval yap
    marginVertical: 4, // Dikey boşluk
    marginHorizontal: 12, // Yatay boşluk
    paddingHorizontal: 5,
  },
});