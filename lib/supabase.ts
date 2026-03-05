import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const supabaseUrl = 'https://blaubabodnjvorbvsugm.supabase.co';
const supabaseAnonKey = 'sb_publishable_wIqaSbC4tG5GvrVDMz3f5w_fxqbO3Iw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Sadece tarayıcı dışı ortamlarda (iOS/Android) AsyncStorage kullan
    storage: Platform.OS !== 'web' ? AsyncStorage : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});