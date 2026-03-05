import React from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Text, View } from '@/components/Themed';
import { Colors } from '@/constants/Colors';

export default function ProfileScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const menuItems = [
        { icon: 'bookmark-outline', label: 'Favori Alıntılar', color: '#007AFF' },
        { icon: 'notifications-outline', label: 'Okuma Hatırlatıcıları', color: '#FF9500' },
        { icon: 'color-palette-outline', label: 'Tema Değiştir', color: '#5856D6' },
        { icon: 'cloud-upload-outline', label: 'Verileri Yedekle', color: '#34C759' },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Profil Kartı */}
                <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={[styles.avatar, { backgroundColor: theme.tint }]}>
                        <Text style={styles.avatarText}>BT</Text>
                    </View>
                    <Text style={[styles.userName, { color: theme.text }]}>Kitap Tutkunu</Text>
                    <Text style={{ color: theme.secondaryText }}>Üye: Mart 2026</Text>
                </View>

                {/* Menü Listesi */}
                <View style={styles.menuContainer}>
                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, { borderBottomColor: theme.border }]}
                        >
                            <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
                                <Ionicons name={item.icon as any} size={22} color={item.color} />
                            </View>
                            <Text style={[styles.menuLabel, { color: theme.text }]}>{item.label}</Text>
                            <Ionicons name="chevron-forward" size={18} color={theme.secondaryText} />
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity style={styles.logoutButton}>
                    <Text style={{ color: '#FF3B30', fontWeight: '700' }}>Çıkış Yap</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 20 },
    profileCard: { padding: 30, borderRadius: 25, alignItems: 'center', borderWidth: 1, marginBottom: 30 },
    avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    avatarText: { color: '#FFF', fontSize: 28, fontWeight: '800' },
    userName: { fontSize: 22, fontWeight: '700', marginBottom: 5 },
    menuContainer: { backgroundColor: 'transparent' },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1 },
    iconBox: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    menuLabel: { flex: 1, fontSize: 16, fontWeight: '500' },
    logoutButton: { marginTop: 40, alignItems: 'center', padding: 15 },
});