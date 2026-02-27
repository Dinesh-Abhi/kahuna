import React from 'react';
import { View, Text, ActivityIndicator, Modal } from 'react-native';
import theme from '../utils/theme';

interface LoaderOverlayProps {
    visible: boolean;
    message?: string;
}

const LoaderOverlay: React.FC<LoaderOverlayProps> = ({ visible, message = 'Loading...' }) => {
    if (!visible) return null;

    return (
        <Modal transparent animationType="fade" visible={visible}>
            <View className="flex-1 justify-center items-center" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)' }}>
                <View className="bg-surface px-8 py-6 rounded-3xl shadow-2xl border border-slate-700/50 items-center">
                    <ActivityIndicator size="large" color={theme.colors.primary} className="mb-4" />
                    <Text className="text-white font-bold text-lg tracking-wide">{message}</Text>
                </View>
            </View>
        </Modal>
    );
};

export default LoaderOverlay;
