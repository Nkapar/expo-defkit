// app/(drawer)/index.tsx (Güncellenmiş)
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router'; // Bunu ekleyin
import { DrawerActions } from '@react-navigation/native'; // Bunu ekleyin

export default function LibraryScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];
    const navigation = useNavigation(); // Navigasyon nesnesini alın

    // Menüyü açma fonksiyonu
    const openMenu = () => {
        navigation.dispatch(DrawerActions.openDrawer());
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Özel Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={openMenu} style={styles.menuButton}>
                    <Ionicons name="menu" size={28} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Kütüphanem</Text>
                <View style={{ width: 28 }} /> {/* Dengeleme için boşluk */}
            </View>

            {/* İçerik */}
            <View style={styles.content}>
                <Text style={[styles.text, { color: theme.text }]}>Kütüphanem İçeriği</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingTop: 50, // SafeArea boşluğu
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    menuButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        fontSize: 20,
        fontWeight: 'bold',
    },
});