import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing, BackHandler, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootStackParamList } from '../navigation/types';
import bluetoothService from '../services/bluetoothService';
import theme from '../utils/theme';
import RNBluetoothClassic from 'react-native-bluetooth-classic';

type ControlScreenRouteProp = RouteProp<RootStackParamList, 'Control'>;

const ControlScreen = () => {
    const route = useRoute<ControlScreenRouteProp>();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const { device } = route.params;
    const [isDisconnecting, setIsDisconnecting] = useState(false);

    const glitchAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Prevent hardware back button from closing the control screen
        const onBackPress = () => {
            // Return true to prevent default back navigation
            return true;
        };
        const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

        // Watch for external disconnections (e.g device turned off)
        const disconnectSubscription = RNBluetoothClassic.onDeviceDisconnected((event: any) => {
            if (event.device && event.device.address === device.address) {
                Alert.alert('Connection Lost', `The endpoint ${device.name || device.address} has gone offline.`);
                navigation.reset({
                    index: 1,
                    routes: [{ name: 'Home' }, { name: 'Devices' }],
                });
            }
        });

        // Subtle Cyber Glitch effect on terminal text
        Animated.loop(
            Animated.sequence([
                Animated.timing(glitchAnim, { toValue: 0.8, duration: 50, useNativeDriver: true }),
                Animated.timing(glitchAnim, { toValue: 1, duration: 50, useNativeDriver: true }),
                Animated.timing(glitchAnim, { toValue: 1, duration: 3000, useNativeDriver: true })
            ])
        ).start();

        return () => {
            backHandler.remove();
            disconnectSubscription.remove();
        };
    }, [device, navigation, glitchAnim]);

    const handleDisconnect = async () => {
        setIsDisconnecting(true);
        await bluetoothService.disconnect();
        setIsDisconnecting(false);

        // Explicitly returning to Device screen instead of Home screen because the app is just disconnected from the active robot
        navigation.reset({
            index: 1,
            routes: [{ name: 'Home' }, { name: 'Devices' }],
        });
    };

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom', 'left', 'right']}>

            {/* Clean Header */}
            <View className="flex-row items-center justify-between px-6 py-4 mb-4">
                <View className="flex-row items-center flex-1 pr-4">
                    <View>
                        <Text className="text-textMain text-2xl font-black tracking-widest uppercase">{device.name || device.address}</Text>
                    </View>
                </View>

                {/* Top Right Disconnect Node */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={isDisconnecting}
                    onPress={handleDisconnect}
                    className={`bg-surface px-4 py-3 rounded-xl flex-row items-center shadow-sm border border-danger/30 ${isDisconnecting ? 'opacity-50' : 'opacity-100'}`}
                >
                    <Icon name="power" size={16} color={theme.colors.danger} className="mr-2" />
                    <Text className="text-danger text-xs font-bold tracking-widest uppercase">
                        {isDisconnecting ? 'Wait...' : 'Disconnect'}
                    </Text>
                </TouchableOpacity>
            </View>

            <View className="flex-1 px-6 justify-center pb-8 border-t border-surfaceLight pt-8">

                {/* Ivory Dashboard Center Area */}
                <View className="items-center justify-center bg-surface rounded-3xl p-8 border border-surfaceLight mb-8 shadow-sm">
                    <View className="relative w-32 h-32 items-center justify-center mb-8">
                        {/* Spinning Reticle */}
                        <View className="absolute w-full h-full rounded-full border border-secondary/30 border-dashed" style={{ transform: [{ rotate: '45deg' }] }} />
                        <View className="bg-surfaceLight p-6 rounded-full border border-secondary/50">
                            <Icon name="gamepad-variant-outline" size={56} color={theme.colors.primary} />
                        </View>
                    </View>

                    <Animated.Text style={{ opacity: glitchAnim }} className="text-2xl font-black text-textMain mb-2 text-center tracking-[0.2em] uppercase">
                        Control Node Active
                    </Animated.Text>

                    <Text className="text-primary font-bold text-center text-[10px] tracking-[0.3em] uppercase mb-6 px-4 py-1 border border-primary/30 rounded">
                        Target: {device.name || device.address}
                    </Text>

                    <Text className="text-textMuted text-center text-xs px-2 leading-relaxed font-medium">
                        (Future update will include multi-directional control pads and logic systems here)
                    </Text>
                </View>

            </View>
        </SafeAreaView>
    );
};

export default ControlScreen;
