import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp, Layout, ZoomIn } from "react-native-reanimated";

import { Text } from "@/components/Themed";
import { Colors } from "@/constants/Colors";
import { supabase } from "@/lib/supabase";

const { width } = Dimensions.get("window");

type ContentType = "book" | "video" | "notebook";

export default function CreateScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const [type, setType] = useState<ContentType>("book");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Hata", "Lütfen bir başlık girin.");
      return;
    }
    setLoading(true);
    try {
      const tableMap = { book: 'books', video: 'videos', notebook: 'notebooks' };
      const { error } = await supabase
        .from(tableMap[type])
        .insert([{
          title: title.trim(),
          [type === 'book' ? 'author' : 'description']: detail.trim(),
          cover_color: type === 'notebook' ? '#F1C40F' : (type === 'video' ? '#FF4757' : '#E67E22')
        }]);

      if (error) throw error;
      Alert.alert("Başarılı", "Koleksiyona eklendi!");
      setTitle(""); setDetail("");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F9F8F3' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          <Animated.Text entering={FadeInUp} style={styles.mainTitle}>Yeni Ekle</Animated.Text>

          {/* 3'LÜ TÜR SEÇİCİ (KİTAP - VİDEO - DEFTER) */}
          <View style={styles.tabContainer}>
            {([
              { id: "book", label: "Kitap", icon: "book-outline" },
              { id: "video", label: "Video", icon: "videocam-outline" },
              { id: "notebook", label: "Defter", icon: "journal-outline" }
            ] as const).map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setType(item.id)}
                style={[
                  styles.tab,
                  type === item.id && {
                    backgroundColor: item.id === 'video' ? '#FF4757' : (item.id === 'notebook' ? '#F1C40F' : '#E67E22')
                  }
                ]}
              >
                <Ionicons name={item.icon as any} size={18} color={type === item.id ? "#FFF" : "#999"} />
                <Text style={[styles.tabText, { color: type === item.id ? "#FFF" : "#999" }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* --- DEFTER / SRATE TARZI ÖZEL TASARIM PANELİ --- */}
          {type === "notebook" && (
            <Animated.View entering={ZoomIn.duration(500)} style={styles.notebookPanel}>
              <View style={styles.panelHeader}>
                <View>
                  <Text style={styles.panelTitle}>Yaratıcı Tuval</Text>
                  <Text style={styles.panelSub}>Fikirlerini görselleştir ve analiz et.</Text>
                </View>
                <MaterialCommunityIcons name="drawing" size={30} color="#F1C40F" />
              </View>

              <View style={styles.statsPreviewRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>12</Text>
                  <Text style={styles.statLabel}>Taslak</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>%85</Text>
                  <Text style={styles.statLabel}>Verimlilik</Text>
                </View>
                <View style={[styles.statBox, { borderRightWidth: 0 }]}>
                  <Feather name="trending-up" size={20} color="#2ECC71" />
                  <Text style={styles.statLabel}>Artış</Text>
                </View>
              </View>

              <View style={styles.sketchMockup}>
                <View style={styles.mockupLine} />
                <View style={[styles.mockupLine, { width: '60%' }]} />
                <View style={styles.mockupCircle} />
              </View>
            </Animated.View>
          )}

          {/* --- VİDEO ÖNİZLEME PANELİ --- */}
          {type === "video" && (
            <Animated.View entering={FadeInDown} style={[styles.notebookPanel, { borderColor: '#FF4757' }]}>
              <View style={styles.videoPreview}>
                <Ionicons name="play" size={40} color="#FF4757" />
                <Text style={{ color: '#FF4757', fontWeight: 'bold', marginTop: 10 }}>Video Analiz Modu Aktif</Text>
              </View>
            </Animated.View>
          )}

          {/* FORM ALANI */}
          <Animated.View key={type} layout={Layout.springify()} style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {type === 'book' ? 'Kitap Adı' : (type === 'video' ? 'Video Başlığı' : 'Defter Başlığı')}
              </Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="İsim verin..."
                placeholderTextColor="#BBB"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {type === 'book' ? 'Yazar' : (type === 'video' ? 'Kısa Açıklama' : 'Kategori/Tema')}
              </Text>
              <TextInput
                style={styles.input}
                value={detail}
                onChangeText={setDetail}
                placeholder="Detay girin..."
                placeholderTextColor="#BBB"
              />
            </View>

            <TouchableOpacity
              onPress={handleSave}
              disabled={loading}
              style={[
                styles.saveButton,
                { backgroundColor: type === 'video' ? '#FF4757' : (type === 'notebook' ? '#F1C40F' : '#E67E22') }
              ]}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <Text style={styles.saveButtonText}>Koleksiyona Ekle</Text>
              )}
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 25, paddingBottom: 120 },
  mainTitle: { fontSize: 32, fontWeight: '900', color: '#333', marginBottom: 20 },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 6,
    borderRadius: 20,
    marginBottom: 25,
    elevation: 3, shadowOpacity: 0.1
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 15,
    gap: 6
  },
  tabText: { fontWeight: '700', fontSize: 12 },

  // --- Defter/Srate Paneli Tasarımı ---
  notebookPanel: {
    backgroundColor: '#FFF',
    borderRadius: 25,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#EEE',
    shadowColor: '#000', shadowOpacity: 0.05, elevation: 2
  },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  panelTitle: { fontSize: 18, fontWeight: '800', color: '#333' },
  panelSub: { fontSize: 12, color: '#999' },
  statsPreviewRow: {
    flexDirection: 'row',
    backgroundColor: '#F9F8F3',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15
  },
  statBox: { flex: 1, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#EEE' },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 10, color: '#999', marginTop: 2 },
  sketchMockup: { height: 60, justifyContent: 'center', gap: 8 },
  mockupLine: { height: 6, backgroundColor: '#F1C40F33', borderRadius: 3, width: '100%' },
  mockupCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#F1C40F22', position: 'absolute', right: 10 },

  videoPreview: { height: 120, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF5F5', borderRadius: 20 },

  form: { gap: 18 },
  inputGroup: { gap: 8 },
  label: { fontSize: 13, fontWeight: '800', color: '#666', marginLeft: 5 },
  input: {
    height: 60,
    backgroundColor: '#FFF',
    borderRadius: 18,
    paddingHorizontal: 20,
    fontSize: 16,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: '#EEE'
  },
  saveButton: {
    height: 65,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    elevation: 4, shadowOpacity: 0.2
  },
  saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: '900' }
});