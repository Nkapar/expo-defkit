import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Dimensions,
  PanResponder,
  useColorScheme,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutRight,
  SlideInLeft,
  SlideOutLeft,
} from "react-native-reanimated";
import { Text } from "@/components/Themed";
import { Colors } from "@/constants/Colors";
import ViewShot, { captureRef } from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Hafıza kütüphanesi

const { width } = Dimensions.get("window");

export default function NotesScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const viewShotRef = useRef<any>(null);

  // --- STATE YÖNETİMİ ---
  const [paths, setPaths] = useState<
    { d: string; color: string; width: number }[]
  >([]);
  const [currentPath, setCurrentPath] = useState<string>("");
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<"pencil" | "eraser">(
    "pencil",
  );
  const [brushColor, setBrushColor] = useState("#007AFF");

  // --- 💾 KALICI HAFIZA (PERSISTENCE) ---

  // Uygulama açıldığında eski çizimleri yükle
  useEffect(() => {
    const loadSavedDrawing = async () => {
      try {
        const savedData = await AsyncStorage.getItem("user_drawing");
        if (savedData !== null) {
          setPaths(JSON.parse(savedData));
        }
      } catch (e) {
        console.error("Yükleme hatası:", e);
      }
    };
    loadSavedDrawing();
  }, []);

  // Her çizim değiştiğinde otomatik kaydet
  useEffect(() => {
    const saveDrawingToStorage = async () => {
      try {
        await AsyncStorage.setItem("user_drawing", JSON.stringify(paths));
      } catch (e) {
        console.error("Kaydetme hatası:", e);
      }
    };
    saveDrawingToStorage();
  }, [paths]);

  // --- 🛠 FONKSİYONLAR ---

  const undo = () => {
    setPaths((prev) => prev.slice(0, -1)); // Son eklenen elemanı siler
  };

  const saveToGallery = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("İzin Gerekli", "Galeri erişimi reddedildi.");
        return;
      }
      const uri = await captureRef(viewShotRef, { format: "png", quality: 1 });
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Başarılı!", "Resim galeriye kaydedildi. ✨");
    } catch (error) {
      Alert.alert("Hata", "Görsel kaydedilemedi.");
    }
  };

  // --- 🖌 ÇİZİM MOTORU ---
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        setCurrentPath(`M${locationX},${locationY}`);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        setCurrentPath((prev) => `${prev} L${locationX},${locationY}`);
      },
      onPanResponderRelease: () => {
        if (currentPath) {
          setPaths((prev) => [
            ...prev,
            {
              d: currentPath,
              color: selectedTool === "eraser" ? theme.background : brushColor,
              width: selectedTool === "eraser" ? 50 : 5,
            },
          ]);
          setCurrentPath("");
        }
      },
    }),
  ).current;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      {/* ÜST BAR */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          onPress={() => setIsMenuOpen(true)}
          style={styles.headerBtn}
        >
          <Ionicons name="menu" size={28} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dijital Defter</Text>
        <TouchableOpacity onPress={() => setPaths([])} style={styles.headerBtn}>
          <Ionicons name="trash-outline" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      {/* ÇİZİM ALANI */}
      <View style={[styles.canvasWrapper, { borderColor: theme.border }]}>
        <ViewShot
          ref={viewShotRef}
          style={{ flex: 1, backgroundColor: theme.background }}
        >
          <View style={styles.canvas} {...panResponder.panHandlers}>
            <Svg style={StyleSheet.absoluteFill}>
              {paths.map((item, index) => (
                <Path
                  key={index}
                  d={item.d}
                  stroke={item.color}
                  strokeWidth={item.width}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {currentPath !== "" && (
                <Path
                  d={currentPath}
                  stroke={
                    selectedTool === "eraser" ? theme.background : brushColor
                  }
                  strokeWidth={selectedTool === "eraser" ? 50 : 5}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </Svg>
          </View>
        </ViewShot>

        {/* SAĞ ARAÇLAR */}
        <View style={styles.rightToolsContainer}>
          <TouchableOpacity
            onPress={() => setIsToolsOpen(!isToolsOpen)}
            style={[styles.mainToolToggle, { backgroundColor: theme.tint }]}
          >
            <Ionicons
              name={isToolsOpen ? "close" : "color-palette"}
              size={26}
              color="#FFF"
            />
          </TouchableOpacity>

          {isToolsOpen && (
            <Animated.View
              entering={SlideInRight}
              exiting={SlideOutRight}
              style={[styles.verticalToolBar, { backgroundColor: theme.card }]}
            >
              <ToolIcon
                icon="pencil"
                active={selectedTool === "pencil"}
                onPress={() => setSelectedTool("pencil")}
                theme={theme}
              />
              <ToolIcon
                icon="eraser"
                active={selectedTool === "eraser"}
                onPress={() => setSelectedTool("eraser")}
                theme={theme}
              />

              {/* GERİ AL BUTONU */}
              <TouchableOpacity onPress={undo} style={styles.vToolBtn}>
                <Ionicons
                  name="arrow-undo-outline"
                  size={24}
                  color={theme.text}
                />
              </TouchableOpacity>

              <View style={styles.vDivider} />

              {["#000000", "#FF3B30", "#32D74B", "#007AFF", "#FFD60A"].map(
                (color) => (
                  <TouchableOpacity
                    key={color}
                    onPress={() => {
                      setBrushColor(color);
                      setSelectedTool("pencil");
                    }}
                    style={[
                      styles.colorDot,
                      {
                        backgroundColor: color,
                        borderWidth: brushColor === color ? 2 : 0,
                        borderColor: theme.text,
                      },
                    ]}
                  />
                ),
              )}

              <View style={styles.vDivider} />
              <TouchableOpacity
                onPress={saveToGallery}
                style={[styles.vToolBtn, { backgroundColor: "#34C759" }]}
              >
                <Ionicons name="download-outline" size={22} color="#FFF" />
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      </View>

      {/* YAN MENÜ (BURGER) */}
      {isMenuOpen && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Animated.View
            entering={FadeIn}
            exiting={FadeOut}
            style={styles.overlay}
          >
            <Pressable
              style={{ flex: 1 }}
              onPress={() => setIsMenuOpen(false)}
            />
          </Animated.View>
          <Animated.View
            entering={SlideInLeft}
            exiting={SlideOutLeft}
            style={[styles.drawer, { backgroundColor: theme.card }]}
          >
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Menü</Text>
            </View>
            <DrawerItem icon="home-outline" label="Ana Sayfa" theme={theme} />
            <DrawerItem icon="image-outline" label="Çizimlerim" theme={theme} />
            <DrawerItem icon="settings-outline" label="Ayarlar" theme={theme} />
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

// Yardımcı Bileşenler
const ToolIcon = ({ icon, active, onPress, theme }: any) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.vToolBtn, active && { backgroundColor: theme.tint }]}
  >
    <Ionicons name={icon} size={22} color={active ? "#FFF" : theme.text} />
  </TouchableOpacity>
);

const DrawerItem = ({ icon, label, theme }: any) => (
  <TouchableOpacity style={styles.drawerItem}>
    <Ionicons name={icon} size={22} color={theme.text} style={{ width: 30 }} />
    <Text style={{ fontSize: 16, color: theme.text }}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  topHeader: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },
  headerTitle: { fontSize: 18, fontWeight: "800" },
  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  canvasWrapper: {
    flex: 1,
    marginHorizontal: 10,
    marginBottom: 85,
    borderRadius: 30,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  canvas: { flex: 1 },
  rightToolsContainer: {
    position: "absolute",
    top: 20,
    right: 15,
    alignItems: "center",
  },
  mainToolToggle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    zIndex: 10,
  },
  verticalToolBar: {
    marginTop: 10,
    padding: 10,
    borderRadius: 30,
    alignItems: "center",
    gap: 12,
    elevation: 6,
  },
  vToolBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  vDivider: { width: 25, height: 1, backgroundColor: "rgba(150,150,150,0.3)" },
  colorDot: { width: 24, height: 24, borderRadius: 12 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  drawer: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: width * 0.75,
    padding: 25,
    paddingTop: 50,
  },
  drawerHeader: { marginBottom: 40 },
  drawerTitle: { fontSize: 26, fontWeight: "900" },
  drawerItem: { flexDirection: "row", alignItems: "center", marginBottom: 30 },
});
