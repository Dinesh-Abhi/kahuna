import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import theme from '../utils/theme';

interface CustomModalProps {
    visible: boolean;
    title: string;
    message: string;
    type?: 'error' | 'info' | 'success' | 'warning';
    primaryButtonText?: string;
    onPrimaryPress?: () => void;
    secondaryButtonText?: string;
    onSecondaryPress?: () => void;
}

const CustomModal: React.FC<CustomModalProps> = ({
    visible,
    title,
    message,
    type = 'info',
    primaryButtonText = 'OK',
    onPrimaryPress,
    secondaryButtonText,
    onSecondaryPress,
}) => {
    if (!visible) return null;

    const iconName = type === 'error' ? 'error-outline' : type === 'success' ? 'check-circle-outline' : type === 'warning' ? 'warning-amber' : 'info-outline';
    const iconColor = type === 'error' ? theme.colors.danger : type === 'success' ? theme.colors.success : theme.colors.primary;

    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={onSecondaryPress || onPrimaryPress}>
            <View className="flex-1 justify-center items-center px-6" style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)' }}>
                <View className="bg-surface w-full rounded-3xl p-6 shadow-2xl border border-slate-700/50 items-center">
                    <View className="mb-4 bg-background p-4 rounded-full border border-slate-700/50">
                        <Icon name={iconName} size={48} color={iconColor} />
                    </View>
                    <Text className="text-white text-2xl font-extrabold mb-3 text-center tracking-tight">{title}</Text>
                    <Text className="text-slate-400 text-center text-base leading-relaxed mb-8 px-2">{message}</Text>

                    <View className="w-full flex-row justify-center space-x-4">
                        {secondaryButtonText && (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={onSecondaryPress}
                                className="flex-1 bg-slate-800 py-3.5 rounded-xl border border-slate-700/50 items-center justify-center mr-2"
                            >
                                <Text className="text-white font-bold text-base">{secondaryButtonText}</Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={onPrimaryPress}
                            className={`flex-1 py-3.5 rounded-xl items-center justify-center ${secondaryButtonText ? 'ml-2' : ''}`}
                            style={{ backgroundColor: iconColor }}
                        >
                            <Text className="text-background font-bold text-base">{primaryButtonText}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default CustomModal;
