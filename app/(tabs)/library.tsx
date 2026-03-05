import React, { useState, useCallback } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, useColorScheme, Dimensions, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import { Text, View } from '@/components/Themed';
import { Colors } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';

const { width } = Dimensions.get('window');
// Padding ve Gap değerlerini tam kapsayan hassas hesaplama
const COLUMN_WIDTH = (width - 48) / 2;

interface Book {
    id: string;
    title: string;
    author: string;
    progress: number;
    cover_color: string;
}

export default function LibraryScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchLibrary = async () => {
        try {
            const { data, error } = await supabase
                .from('books')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            if (data) setBooks(data as Book[]);
        } catch (error: any) {
            Alert.alert("Hata", "Kitaplar yüklenirken bir sorun oluştu.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchLibrary();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchLibrary();
    };

    // Kitap Silme Fonksiyonu (Gelişmiş Özellik)
    const confirmDelete = (id: string, title: string) => {
        Alert.alert(
            "Kitabı Sil",
            `"${title}" kütüphanenden silinecek. Emin misin?`,
            [
                { text: "Vazgeç", style: "cancel" },
                {
                    text: "Sil",
                    style: "destructive",
                    onPress: async () => {
                        const { error } = await supabase.from('books').delete().eq('id', id);
                        if (!error) {
                            setBooks(prev => prev.filter(b => b.id !== id));
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.tint} />
                }
            >
                {/* Header Bölümü */}
                <View style={styles.header}>
                    <View style={{ backgroundColor: 'transparent' }}>
                        <Text style={[styles.title, { color: theme.text }]}>Kitaplığım</Text>
                        <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
                            {books.length} Eser Kayıtlı
                        </Text>
                    </View>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        style={[styles.addButton, { backgroundColor: theme.tint }]}
                    >
                        <Ionicons name="add" size={28} color="#FFF" />
                    </TouchableOpacity>
                </View>

                {/* Gelişmiş Filtreleme (Görsel Olarak) */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    <TouchableOpacity style={[styles.filterChip, { backgroundColor: theme.tint }]}>
                        <Text style={styles.filterChipTextActive}>Tümü</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.filterChip, { backgroundColor: theme.card }]}>
                        <Text style={[styles.filterChipText, { color: theme.text }]}>Okunuyor</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.filterChip, { backgroundColor: theme.card }]}>
                        <Text style={[styles.filterChipText, { color: theme.text }]}>Bitenler</Text>
                    </TouchableOpacity>
                </ScrollView>

                {/* Kitap Izgarası */}
                <View style={styles.grid}>
                    {loading && !refreshing ? (
                        <ActivityIndicator color={theme.tint} style={styles.loader} />
                    ) : books.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="library-outline" size={64} color={theme.tabIconDefault} opacity={0.3} />
                            <Text style={{ marginTop: 10, opacity: 0.5 }}>Henüz kitap eklemedin.</Text>
                        </View>
                    ) : (
                        books.map((book, index) => (
                            <Animated.View
                                key={book.id}
                                entering={FadeInUp.delay(index * 50)}
                                layout={Layout.springify()}
                                style={[styles.bookCard, { backgroundColor: theme.card, shadowColor: '#000' }]}
                            >
                                <TouchableOpacity
                                    activeOpacity={0.9}
                                    onLongPress={() => confirmDelete(book.id, book.title)}
                                >
                                    <View style={[styles.coverPlaceholder, { backgroundColor: book.cover_color || '#E1E1E1' }]}>
                                        <Ionicons name="book" size={44} color="rgba(255,255,255,0.7)" />
                                        {book.progress === 100 && (
                                            <View style={styles.completedBadge}>
                                                <Ionicons name="checkmark-done" size={16} color="#34C759" />
                                            </View>
                                        )}
                                    </View>

                                    <View style={styles.bookInfo}>
                                        <Text numberOfLines={2} style={[styles.bookTitle, { color: theme.text }]}>
                                            {book.title}
                                        </Text>
                                        <Text numberOfLines={1} style={[styles.bookAuthor, { color: theme.tabIconDefault }]}>
                                            {book.author || 'Belirsiz Yazarlar'}
                                        </Text>

                                        <View style={styles.progressContainer}>
                                            <View style={[styles.progressBarBg, { backgroundColor: colorScheme === 'dark' ? '#333' : '#F0F0F0' }]}>
                                                <View style={[styles.progressBarFill, { backgroundColor: theme.tint, width: `${book.progress}%` }]} />
                                            </View>
                                            <Text style={[styles.progressText, { color: theme.tabIconDefault }]}>%{book.progress}</Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </Animated.View>
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 40 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: 'transparent'
    },
    title: { fontSize: 34, fontWeight: '900', letterSpacing: -1 },
    subtitle: { fontSize: 15, fontWeight: '500', marginTop: -2 },
    addButton: {
        width: 50,
        height: 50,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8
    },
    filterScroll: { marginBottom: 25, flexDirection: 'row' },
    filterChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 10,
        elevation: 2
    },
    filterChipTextActive: { color: '#FFF', fontWeight: '700', fontSize: 14 },
    filterChipText: { fontWeight: '600', fontSize: 14 },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        width: '100%'
    },
    bookCard: {
        width: COLUMN_WIDTH,
        borderRadius: 24,
        marginBottom: 16,
        overflow: 'hidden',
        elevation: 4,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    coverPlaceholder: {
        height: 210,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    completedBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: '#FFF',
        borderRadius: 10,
        padding: 4,
    },
    bookInfo: { padding: 14 },
    bookTitle: {
        fontSize: 15,
        fontWeight: '800',
        lineHeight: 19,
        height: 38 // 2 satır için sabit yükseklik
    },
    bookAuthor: { fontSize: 12, marginTop: 4, fontWeight: '600' },
    progressContainer: { marginTop: 12, gap: 5 },
    progressBarBg: { width: '100%', height: 6, borderRadius: 3, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 3 },
    progressText: { fontSize: 10, fontWeight: '800', alignSelf: 'flex-end' },
    loader: { marginTop: 100, width: '100%' },
    emptyContainer: { width: '100%', alignItems: 'center', marginTop: 80, opacity: 0.8 }
});