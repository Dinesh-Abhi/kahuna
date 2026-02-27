import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNBluetoothClassic from 'react-native-bluetooth-classic';

import { RootStackParamList } from '../navigation/types';
import { requestBluetoothPermissions } from '../utils/permissions';
import theme from '../utils/theme';
import CustomModal from '../components/CustomModal';

const HomeScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const isFocused = useIsFocused();

    const [isBluetoothEnabled, setIsBluetoothEnabled] = useState(false);
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const [modalConfig, setModalConfig] = useState<{
        visible: boolean; title: string; message: string; type: 'error' | 'warning' | 'info';
        primaryText: string; secondaryText?: string; onPrimary?: () => void; onSecondary?: () => void;
    }>({
        visible: false, title: '', message: '', type: 'info', primaryText: 'OK'
    });

    useEffect(() => {
        // Entry animations
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true })
        ]).start();

        // Pulse animation logic
        if (isBluetoothEnabled) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.2, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isBluetoothEnabled]);

    const checkBluetoothState = async () => {
        try {
            const enabled = await RNBluetoothClassic.isBluetoothEnabled();
            setIsBluetoothEnabled(enabled);
        } catch (err) {
            setIsBluetoothEnabled(false);
        }
    };

    useEffect(() => {
        if (isFocused) {
            checkBluetoothState();
        }
    }, [isFocused]);

    useEffect(() => {
        const subscription = RNBluetoothClassic.onBluetoothEnabled(() => setIsBluetoothEnabled(true));
        const subscriptionOff = RNBluetoothClassic.onBluetoothDisabled(() => setIsBluetoothEnabled(false));
        return () => {
            subscription.remove();
            subscriptionOff.remove();
        };
    }, []);

    const handleScanPress = async () => {
        const granted = await requestBluetoothPermissions();
        if (!granted) {
            setModalConfig({
                visible: true,
                title: 'Permission Denied',
                message: 'System requires Bluetooth access to initiate network discovery protocol.',
                type: 'error',
                primaryText: 'Abort',
                onPrimary: () => setModalConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        try {
            const enabled = await RNBluetoothClassic.isBluetoothEnabled();
            if (!enabled) {
                setModalConfig({
                    visible: true,
                    title: 'Adapter Offline',
                    message: 'Hardware bluetooth adapter is currently powered down. Initialize adapter?',
                    type: 'warning',
                    primaryText: 'Initialize',
                    secondaryText: 'Cancel',
                    onPrimary: async () => {
                        setModalConfig(prev => ({ ...prev, visible: false }));
                        try {
                            await RNBluetoothClassic.requestBluetoothEnabled();
                        } catch (e) {
                            console.log(e);
                        }
                    },
                    onSecondary: () => setModalConfig(prev => ({ ...prev, visible: false }))
                });
                return;
            }
            navigation.navigate('Devices');
        } catch (err) {
            console.log('Error handling scan press', err);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right', 'bottom']}>
            <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

            {/* Soft Header Background */}
            <View className="absolute top-0 w-full h-96 bg-primary opacity-5 rounded-b-full shadow-[0_0_100px_rgba(15,82,186,0.1)]" style={{ transform: [{ scaleX: 1.5 }] }} />

            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], flex: 1, paddingHorizontal: 28, justifyContent: 'space-between', paddingBottom: 40, paddingTop: 40 }}>

                {/* Header / Brand */}
                <View className="items-center mt-12">
                    <Animated.View style={{ transform: [{ scale: pulseAnim }], shadowColor: theme.colors.primary, shadowOpacity: isBluetoothEnabled ? 0.3 : 0, shadowRadius: 20, shadowOffset: { width: 0, height: 0 } }}>
                        <View className={`w-28 h-28 rounded-full border-[3px] items-center justify-center mb-6 bg-surface shadow-lg ${isBluetoothEnabled ? 'border-primary' : 'border-surfaceLight'}`}>
                            <Icon name={isBluetoothEnabled ? "bluetooth-connect" : "bluetooth-off"} size={48} color={isBluetoothEnabled ? theme.colors.primary : theme.colors.textMuted} />
                        </View>
                    </Animated.View>
                    <Text className="text-5xl font-black text-textMain tracking-widest">{theme.brand.name}</Text>
                    <Text className="text-secondary text-sm font-bold tracking-[0.3em] mt-3 uppercase">{theme.brand.tagline}</Text>
                </View>

                {/* Central Dashboard Widget */}
                <View className="mt-auto mb-16">
                    <View className="bg-surface rounded-3xl p-6 border border-surfaceLight" style={{ shadowColor: theme.colors.textMuted, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 }}>
                        {/* Status Indicator */}
                        <View className="flex-row items-center justify-between mb-8 pb-6 border-b border-surfaceLight">
                            <View>
                                <Text className="text-textMuted text-[10px] font-bold tracking-widest uppercase mb-1">Bluetooth</Text>
                                <Text className={`text-xl font-bold ${isBluetoothEnabled ? 'text-primary' : 'text-textMain'}`}>
                                    {isBluetoothEnabled ? 'ACTIVE' : 'OFFLINE'}
                                </Text>
                            </View>
                            <View className={`w-12 h-12 rounded-2xl items-center justify-center ${isBluetoothEnabled ? 'bg-primary/10' : 'bg-surfaceLight'}`}>
                                <Icon name="bluetooth" size={24} color={isBluetoothEnabled ? theme.colors.primary : theme.colors.textMuted} />
                            </View>
                        </View>

                        {/* Primary Action Button */}
                        {!isBluetoothEnabled && (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={async () => {
                                    try {
                                        await RNBluetoothClassic.requestBluetoothEnabled();
                                    } catch (e) { console.log(e); }
                                }}
                                className="w-full bg-primary rounded-2xl py-4 flex-row justify-center items-center mb-4"
                                style={{ shadowColor: theme.colors.primary, shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
                            >
                                <Icon name="bluetooth-settings" size={20} color={theme.colors.surface} className="mr-3" />
                                <Text className="text-surface text-base font-black tracking-widest uppercase">Enable Bluetooth</Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            activeOpacity={0.8}
                            disabled={!isBluetoothEnabled}
                            onPress={handleScanPress}
                            className={`w-full bg-action rounded-2xl py-5 flex-row justify-center items-center ${!isBluetoothEnabled ? 'opacity-40' : 'opacity-100'}`}
                            style={isBluetoothEnabled ? { shadowColor: theme.colors.action, shadowOpacity: 0.4, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, elevation: 8 } : {}}
                        >
                            <Icon name="radar" size={24} color={theme.colors.surface} className="mr-3" />
                            <Text className="text-surface text-lg font-black tracking-widest uppercase">Scan Devices</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Text className="text-center text-textMuted text-[10px] font-bold tracking-[0.2em] uppercase">SECURE CONNECTION PROTOCOL V1.0</Text>

            </Animated.View>

            <CustomModal
                visible={modalConfig.visible}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
                primaryButtonText={modalConfig.primaryText}
                secondaryButtonText={modalConfig.secondaryText}
                onPrimaryPress={modalConfig.onPrimary}
                onSecondaryPress={modalConfig.onSecondary}
            />
        </SafeAreaView>
    );
};

export default HomeScreen;
