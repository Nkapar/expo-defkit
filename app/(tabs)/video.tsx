import React, { useState } from "react";
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    ImageBackground,
    FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import Animated, { FadeInUp, FadeInDown } from "react-native-reanimated";
import { Text } from "@/components/Themed";

const { width } = Dimensions.get("window");

// Örnek Veri Yapısı
const MY_VIDEOS = [
    { id: '1', title: 'Kitap İncelemesi: Huzur', views: '1.2k', thumbnail: 'https://picsum.photos/id/101/400/600' },
    { id: '2', title: 'Not Alma Teknikleri', views: '850', thumbnail: 'https://picsum.photos/id/102/400/600' },
    { id: '3', title: 'Sabah Rutinim', views: '2.1k', thumbnail: 'https://picsum.photos/id/103/400/600' },
    { id: '4', title: 'Ders Çalışma Günlüğü', views: '500', thumbnail: 'https://picsum.photos/id/104/400/600' },
];

export default function VideoScreen() {
    const [activeTab, setActiveTab] = useState('saved'); // 'saved' veya 'mine'

    return (
        <SafeAreaView style={styles.container}>
            {/* --- HEADER --- */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Video Atölyesi</Text>
                <TouchableOpacity style={styles.iconButton}>
                    <Feather name="video" size={24} color="#E67E22" />
                </TouchableOpacity>
            </View>

            {/* --- ÜST SEKMELER --- */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    onPress={() => setActiveTab('saved')}
                    style={[styles.tab, activeTab === 'saved' && styles.activeTab]}
                >
                    <Text style={[styles.tabText, activeTab === 'saved' && styles.activeTabText]}>Kaydedilenler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => setActiveTab('mine')}
                    style={[styles.tab, activeTab === 'mine' && styles.activeTab]}
                >
                    <Text style={[styles.tabText, activeTab === 'mine' && styles.activeTabText]}>Videolarım</Text>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* --- YENİ VİDEO OLUŞTUR KARTI --- */}
                <Animated.View entering={FadeInUp.duration(600)} style={styles.createCard}>
                    <ImageBackground
                        source={{ uri: 'https://images.unsplash.com/photo-1492619334760-22c0217e33fc?q=80&w=500' }}
                        style={styles.bgImage}
                        imageStyle={{ borderRadius: 20 }}
                    >
                        <View style={styles.overlay}>
                            <Text style={styles.createTitle}>Anını Kaydet</Text>
                            <Text style={styles.createSub}>Okuduğun kitaptan bir kesit paylaş veya notlarını anlat.</Text>
                            <TouchableOpacity style={styles.startButton}>
                                <Ionicons name="camera" size={20} color="#FFF" />
                                <Text style={styles.startButtonText}>Kayda Başla</Text>
                            </TouchableOpacity>
                        </View>
                    </ImageBackground>
                </Animated.View>

                {/* --- VİDEO IZGARASI (GRID) --- */}
                <View style={styles.gridSection}>
                    <Text style={styles.sectionTitle}>Son Videolar</Text>
                    <View style={styles.grid}>
                        {MY_VIDEOS.map((item, index) => (
                            <Animated.View
                                key={item.id}
                                entering={FadeInDown.delay(index * 100)}
                                style={styles.videoThumbnail}
                            >
                                <ImageBackground
                                    source={{ uri: item.thumbnail }}
                                    style={styles.thumbImage}
                                    imageStyle={{ borderRadius: 12 }}
                                >
                                    <View style={styles.thumbOverlay}>
                                        <View style={styles.viewBadge}>
                                            <Ionicons name="play" size={10} color="#FFF" />
                                            <Text style={styles.viewText}>{item.views}</Text>
                                        </View>
                                    </View>
                                </ImageBackground>
                                <Text style={styles.videoTitle} numberOfLines={1}>{item.title}</Text>
                            </Animated.View>
                        ))}
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F8F3' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: { fontSize: 24, fontWeight: '900', color: '#333' },
    iconButton: {
        backgroundColor: '#FFF',
        padding: 10,
        borderRadius: 12,
        elevation: 2,
        shadowOpacity: 0.1,
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 20,
        gap: 15,
    },
    tab: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
    },
    activeTab: {
        backgroundColor: '#E67E22',
    },
    tabText: {
        fontWeight: '600',
        color: '#999',
    },
    activeTabText: {
        color: '#FFF',
    },
    createCard: {
        marginHorizontal: 20,
        height: 180,
        marginBottom: 25,
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.2,
    },
    bgImage: { flex: 1, justifyContent: 'center' },
    overlay: {
        backgroundColor: 'rgba(0,0,0,0.4)',
        flex: 1,
        borderRadius: 20,
        padding: 20,
        justifyContent: 'center',
    },
    createTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
    createSub: { color: '#EEE', fontSize: 13, marginTop: 5, marginBottom: 15 },
    startButton: {
        flexDirection: 'row',
        backgroundColor: '#E67E22',
        alignSelf: 'flex-start',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        alignItems: 'center',
        gap: 8,
    },
    startButtonText: { color: '#FFF', fontWeight: 'bold' },
    gridSection: { paddingHorizontal: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 15, color: '#333' },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    videoThumbnail: {
        width: (width - 50) / 2,
        marginBottom: 20,
    },
    thumbImage: {
        width: '100%',
        height: 220,
        justifyContent: 'flex-end',
    },
    thumbOverlay: {
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 12,
    },
    viewBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    viewText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
    videoTitle: {
        marginTop: 8,
        fontSize: 14,
        fontWeight: '600',
        color: '#444',
    },
});