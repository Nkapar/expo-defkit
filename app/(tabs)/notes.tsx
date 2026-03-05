import React, { useState, useRef, useCallback } from "react"; // useCallback eklendi
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Dimensions,
  PanResponder,
  useColorScheme,
  Pressable,
  Alert,
  Platform,
  // HATA DÜZELTME: UIManager ve findNodeHandle import edildi
  UIManager,
  findNodeHandle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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

const { width } = Dimensions.get("window");
// TabBar yüksekliğini tanımlayın (Örnek: 80)
const bottomBarHeight = 85;

// Tanımlı Arka Plan Renkleri Rengi
const CANVAS_BACKGROUNDS = [
  { id: 'white', color: '#FFFFFF', name: 'Beyaz' },
  { id: 'black', color: '#000000', name: 'Siyah' },
  { id: 'cream', color: '#FDFDD0', name: 'Krem' },
  { id: 'grid', color: '#F0F0F0', name: 'Kareli' }, // Örnek özel renk
];

export default function NotesScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const viewShotRef = useRef<any>(null);

  // HATA DÜZELTME: Çizim alanının referansını tutacak yeni ref
  const canvasRef = useRef<View>(null);

  // --- STATE Tanımlamaları ---
  const [paths, setPaths] = useState<{ d: string; color: string; width: number }[]>([]);
  const [currentPath, setCurrentPath] = useState<string>("");
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<"pencil" | "eraser">("pencil");
  const [brushColor, setBrushColor] = useState("#007AFF");

  // Tuval Arka Plan Rengi State'i
  const [canvasBgColor, setCanvasBgColor] = useState(CANVAS_BACKGROUNDS[0].color);

  // HATA DÜZELTME: Çizim alanının sol üst köşesinin ekrandaki mutlak konumu (x, y)
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });

  const activePathRef = useRef<string>("");

  // --- HATA DÜZELTME: Çizim Alanının Konumunu Ölçme Fonksiyonu ---
  // Bu fonksiyon, çizim alanının ekrandaki gerçek (pageX, pageY) konumunu ölçer.
  // measure() fonksiyonu, onLayout'tan daha garantili mutlak koordinat verir.
  const measureCanvas = useCallback(() => {
    if (canvasRef.current) {
      // Android'de measure() bazen collapsable View'larda çalışmaz, 
      // bu yüzden collapsable={false} stilde açık olmalı.
      canvasRef.current.measure((x, y, width, height, pageX, pageY) => {
        // pageX ve pageY tüm ekranın (0,0) noktasına göre koordinatlardır.
        //console.log('Canvas Mutlak Konumu Ölçüldü:', pageX, pageY);
        setCanvasOffset({ x: pageX, y: pageY });
      });
    }
  }, []);

  // --- Kaydetme Fonksiyonu ---
  const saveDrawing = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") return Alert.alert("Hata", "Galeriye erişim izni yok");

      const uri = await captureRef(viewShotRef, {
        format: "png",
        quality: 1,
        result: 'tmpfile'
      });

      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Başarılı", "Çizim galeriye kaydedildi");
    } catch (e) {
      console.error("Kayıt hatası:", e);
      Alert.alert("Hata", "Çizim kaydedilemedi");
    }
  };

  // --- PanResponder (Çizim Mantığı) ---
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e, gestureState) => {
        // HATA DÜZELTME: locationX/Y yerine pageX/Y (mutlak ekran koordinatı) kullanıyoruz.
        // Bundan çizim alanının başlangıç noktasını (canvasOffset) çıkararak 
        // çizim alanına göre (0,0) noktasını buluyoruz.
        const locationX = e.nativeEvent.pageX - canvasOffset.x;
        const locationY = e.nativeEvent.pageY - canvasOffset.y;

        const startPoint = `M${locationX.toFixed(1)},${locationY.toFixed(1)}`;
        activePathRef.current = startPoint;
        setCurrentPath(startPoint);
      },
      onPanResponderMove: (e, gestureState) => {
        // HATA DÜZELTME: locationX/Y yerine pageX/Y kullanıyoruz.
        const locationX = e.nativeEvent.pageX - canvasOffset.x;
        const locationY = e.nativeEvent.pageY - canvasOffset.y;

        const nextPoint = ` L${locationX.toFixed(1)},${locationY.toFixed(1)}`;
        activePathRef.current += nextPoint;
        setCurrentPath(activePathRef.current);
      },
      onPanResponderRelease: () => {
        if (activePathRef.current) {
          const newPath = {
            d: activePathRef.current,
            color: selectedTool === "eraser" ? canvasBgColor : brushColor,
            width: selectedTool === "eraser" ? 40 : 5,
          };
          setPaths((prev) => [...prev, newPath]);
          activePathRef.current = "";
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
      {/* HEADER */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          onPress={() => setIsMenuOpen(true)}
          style={styles.menuTrigger}
        >
          <Ionicons name="apps-sharp" size={28} color={theme.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Dijital Defter</Text>
          <View
            style={[styles.statusIndicator, { backgroundColor: brushColor }]}
          />
        </View>
        <TouchableOpacity onPress={() => setPaths([])} style={styles.trashBtn}>
          <Ionicons name="refresh-circle" size={32} color="#2c05ec" />
        </TouchableOpacity>
      </View>

      {/* ÇİZİM ALANI */}
      <View style={[styles.canvasContainer, { borderColor: theme.border }]}>
        <ViewShot
          ref={viewShotRef}
          style={{ flex: 1, backgroundColor: canvasBgColor }}
          options={{ format: "png", quality: 1.0 }}
        >
          <View
            // HATA DÜZELTME: Referans buraya bağlandı
            ref={canvasRef}
            style={{ flex: 1 }}
            {...panResponder.panHandlers}
            // HATA DÜZELTME: collapsable={false} Android'de ölçüm için kritik
            collapsable={false}
            // HATA DÜZELTME: onLayout tetiklendiğinde ölçümü yapıyoruz.
            // Bu, bileşen render edildikten veya boyutu değiştikten sonra çalışır.
            onLayout={measureCanvas}
          >
            <Svg style={StyleSheet.absoluteFill}>
              <Rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill={canvasBgColor}
              />

              {paths.map((p, i) => (
                <Path
                  key={`path-${i}`}
                  d={p.d}
                  stroke={p.color}
                  strokeWidth={p.width}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {currentPath !== "" && (
                <Path
                  d={currentPath}
                  stroke={
                    selectedTool === "eraser" ? canvasBgColor : brushColor
                  }
                  strokeWidth={selectedTool === "eraser" ? 40 : 5}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </Svg>
          </View>
        </ViewShot>

        {/* SAĞ ARAÇLAR PANELİ - Floating Design */}
        <View style={styles.rightToolsWrapper} pointerEvents="box-none">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsToolsOpen(!isToolsOpen)}
            style={[
              styles.mainFab,
              { backgroundColor: theme.tint, shadowColor: theme.tint },
            ]}
          >
            <Ionicons
              name={isToolsOpen ? "close-outline" : "color-wand-outline"}
              size={28}
              color="#FFF"
            />
          </TouchableOpacity>

          {isToolsOpen && (
            <Animated.View
              entering={SlideInRight.springify()}
              exiting={SlideOutRight}
              style={[styles.expandedTools, { backgroundColor: theme.card }]}
            >
              {/* Kalem ve Silgi */}
              <View style={styles.toolGroup}>
                <TouchableOpacity
                  onPress={() => setSelectedTool("pencil")}
                  style={[
                    styles.toolIcon,
                    selectedTool === "pencil" && {
                      backgroundColor: theme.tint + "20",
                    },
                  ]}
                >
                  <Ionicons
                    name="pencil"
                    size={22}
                    color={selectedTool === "pencil" ? theme.tint : theme.text}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setSelectedTool("eraser")}
                  style={[
                    styles.toolIcon,
                    selectedTool === "eraser" && {
                      backgroundColor: theme.tint + "20",
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="eraser"
                    size={22}
                    color={selectedTool === "eraser" ? theme.tint : theme.text}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.toolDivider} />

              {/* Kalem Renkleri */}
              <View style={styles.colorPalette}>
                {["#000000", "#FF3B30", "#32D74B", "#007AFF", "#FFD60A"].map(
                  (c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => {
                        setBrushColor(c);
                        setSelectedTool("pencil"); // Renk seçince kaleme geç
                      }}
                      style={[
                        styles.colorCircle,
                        {
                          backgroundColor: c,
                          borderWidth: brushColor === c ? 3 : 1,
                          borderColor: brushColor === c ? theme.text : 'rgba(0,0,0,0.1)',
                        },
                      ]}
                    />
                  ),
                )}
              </View>

              <View style={styles.toolDivider} />

              {/* Tuval Arka Plan Renk Seçimi */}
              <Text style={styles.toolSectionTitle}>Zemin</Text>
              <View style={styles.colorPalette}>
                {CANVAS_BACKGROUNDS.map((bg) => (
                  <TouchableOpacity
                    key={bg.id}
                    onPress={() => {
                      setCanvasBgColor(bg.color);
                      setPaths((prevPaths) =>
                        prevPaths.map((path) => {
                          if (path.color === canvasBgColor) {
                            return { ...path, color: bg.color };
                          }
                          return path;
                        })
                      );
                    }}
                    style={[
                      styles.colorCircle,
                      {
                        backgroundColor: bg.color,
                        borderWidth: canvasBgColor === bg.color ? 3 : 1,
                        borderColor: canvasBgColor === bg.color ? theme.tint : 'rgba(0,0,0,0.2)',
                      },
                    ]}
                  />
                ))}
              </View>

              <View style={styles.toolDivider} />

              {/* Kaydet Butonu */}
              <TouchableOpacity
                onPress={saveDrawing}
                style={styles.saveActionBtn}
              >
                <Ionicons name="cloud-download" size={28} color={theme.tint} />
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      </View>

      {/* YAN MENÜ */}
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
            entering={SlideInLeft.duration(400)}
            exiting={SlideOutLeft}
            style={[styles.drawer, { backgroundColor: theme.card }]}
          >
            <Text style={styles.drwTitle}>Menü</Text>
            {["Ana Sayfa", "Çizimlerim", "Ayarlar", "Ana Sayfa", "Çizimlerim", "Ayarlar"].map((l) => (
              <TouchableOpacity key={l} style={styles.drwItem}>
                <Ionicons
                  name="chevron-forward-circle-outline"
                  size={20}
                  color={theme.tint}
                  style={{ marginRight: 10 }}
                />
                <Text
                  style={{ color: theme.text, fontSize: 18, fontWeight: "500" }}
                >
                  {l}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

// --- STİLLER (StyleSheet) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 0,
  },
  topHeader: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 10,
  },
  headerTitle: { fontSize: 20, fontWeight: "900", textAlign: "center" },
  statusIndicator: {
    height: 4,
    width: 70,
    alignSelf: "center",
    borderRadius: 2,
    marginTop: 2,
  },
  menuTrigger: { padding: 5 },
  trashBtn: { padding: 5 },
  canvasContainer: {
    flex: 1,
    marginHorizontal: 5,
    marginBottom: 85, // TabBar yüksekliğine göre ayarlı
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    // Android Shadow
    elevation: 5,
    // iOS Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  rightToolsWrapper: {
    position: "absolute",
    top: 10,
    right: 10,
    alignItems: "center",
    zIndex: 100,
  },
  mainFab: {
    width: 56,
    height: 56,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  expandedTools: {
    marginTop: 12,
    padding: 10,
    borderRadius: 22,
    alignItems: "center",
    width: 60, // Genişlik sabitlendi
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  toolGroup: {
    gap: 10,
    alignItems: 'center',
  },
  toolIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  toolDivider: {
    width: '80%',
    height: 1,
    backgroundColor: "rgba(150,150,150,0.2)",
    marginVertical: 10,
  },
  toolSectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    opacity: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  colorPalette: {
    gap: 6,
    alignItems: 'center',
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    // Android shadow
    elevation: 2,
  },
  saveActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,122,255,0.1)",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 999,
    bottom: 0, // Önceki bottom: bottomBarHeight silindi, tüm SafeArea'yı kapsasın
  },
  drawer: {
    position: "absolute",
    left: 0,
    top: 85, // Header + margin kadar aşağıdan başla
    bottom: 85, // TabBar margin kadar yukarıda bit
    width: width / 2, // Ekran genişliğinin yarısı
    padding: 25,
    paddingTop: Platform.OS === 'ios' ? 80 : 50,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 20,
    zIndex: 1000,
  },
  drwTitle: { fontSize: 28, fontWeight: "900", marginBottom: 40 },
  drwItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(150, 150, 150, 0.2)",
  },
});