import { Ionicons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import { Pressable } from 'react-native';

import { FitColors as T } from '@/constants/theme';

export default function MeasurementsLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: T.bg },
                headerTintColor: T.white,
                headerTitleStyle: { fontWeight: '800' },
                headerShadowVisible: false,
                contentStyle: { backgroundColor: T.bg },
                headerLeft: () => (
                    <Pressable onPress={() => router.replace('/(tabs)/progress')} style={{ marginRight: 8 }}>
                        <Ionicons name="arrow-back" size={24} color={T.white} />
                    </Pressable>
                ),
            }}
        />
    );
}
