import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Animated, Easing, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BluetoothDevice } from 'react-native-bluetooth-classic';

import { RootStackParamList } from '../navigation/types';
import bluetoothService from '../services/bluetoothService';
import theme from '../utils/theme';
import CustomModal from '../components/CustomModal';

// Animated loader component internal to Devices Screen
const ScanLoader = () => {
    const spinAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(spinAnim, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true
            })
        ).start();
    }, []);

    const spin = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    return (
        <View className="items-center justify-center p-8 bg-surface rounded-3xl border border-surfaceLight mx-4 mt-4">
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <Icon name="radar" size={48} color={theme.colors.primary} />
            </Animated.View>
            <Text className="text-primary font-bold tracking-widest mt-4 uppercase text-xs">Awaiting Signal</Text>
            <Text className="text-textMuted text-xs text-center mt-2 px-4">Scanning local sector for compatible Bluetooth signatures...</Text>
        </View>
    );
};

const DevicesScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const [activeTab, setActiveTab] = useState<'available' | 'paired'>('paired');
    const [availableDevices, setAvailableDevices] = useState<BluetoothDevice[]>([]);
    const [pairedDevices, setPairedDevices] = useState<BluetoothDevice[]>([]);
    const [isScanning, setIsScanning] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [connectingAddress, setConnectingAddress] = useState<string | null>(null);

    const [modalConfig, setModalConfig] = useState<{ visible: boolean; title: string; message: string; type: 'error' | 'info' | 'success' }>({
        visible: false, title: '', message: '', type: 'error'
    });

    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
        fetchPairedDevices();
        startScan();
    }, []);

    const fetchPairedDevices = async () => {
        const res = await bluetoothService.getPairedDevices();
        if (res.success && res.data) {
            setPairedDevices(res.data);
        }
    };

    const startScan = async () => {
        setIsScanning(true);
        setAvailableDevices([]);
        const res = await bluetoothService.scanForDevices();
        setIsScanning(false);

        if (res.success && res.data) {
            setAvailableDevices(res.data);
        }
    };

    const onRefresh = async () => {
        setIsRefreshing(true);
        if (activeTab === 'paired') {
            await fetchPairedDevices();
            startScan();
        } else {
            await startScan();
        }
        setIsRefreshing(false);
    };

    const handleDevicePress = async (device: BluetoothDevice) => {
        if (connectingAddress) return;

        setConnectingAddress(device.address);
        const res = await bluetoothService.connectToDevice(device.address);
        setConnectingAddress(null);

        if (res.success && res.data) {
            navigation.navigate('Control', { device: res.data });
        } else {
            let friendlyError = res.error || `Failed to establish connection to ${device.address}.`;

            // Mask raw Android Java exceptions with a helpful user prompt
            if (friendlyError.includes('java.io.IOException') || friendlyError.includes('read failed') || friendlyError.includes('socket')) {
                friendlyError = `Unable to connect to ${device.name || 'device'}. Please ensure the device is powered on, in range, and not currently connected to another controller.`;
            }

            setModalConfig({
                visible: true,
                title: 'Connection Failed',
                message: friendlyError,
                type: 'error'
            });
        }
    };

    const renderItem = ({ item }: { item: BluetoothDevice }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => handleDevicePress(item)}
            className="bg-surface p-5 mb-4 rounded-3xl border border-surfaceLight flex-row items-center justify-between shadow-sm"
        >
            <View className="flex-row items-center flex-1">
                <View className="bg-surface p-3 rounded-2xl mr-4 border border-surfaceLight shadow-sm">
                    <Icon name="robot-outline" size={26} color={theme.colors.secondary} />
                </View>
                <View className="flex-1 pr-4">
                    <Text className="text-textMain text-lg font-bold tracking-wide" numberOfLines={1}>
                        {item.name ? item.name.toUpperCase() : 'UNKNOWN // ENDPOINT'}
                    </Text>
                    <Text className="text-primary text-[10px] font-bold tracking-[0.2em] mt-1">{item.address}</Text>
                </View>
            </View>

            <View className="flex-row items-center justify-center bg-background rounded-full w-12 h-12 border border-surfaceLight">
                {connectingAddress === item.address ? (
                    <ActivityIndicator size="small" color={theme.colors.action} />
                ) : (
                    <Icon name="chevron-right" size={24} color={theme.colors.primary} />
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>

            {/* Clean Header */}
            <View className="flex-row items-center justify-between px-6 py-4 mb-6">
                <View className="flex-row items-center">
                    <TouchableOpacity
                        onPress={() => {
                            if (navigation.canGoBack()) {
                                navigation.goBack();
                            } else {
                                navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
                            }
                        }}
                        className="mr-4"
                    >
                        <Icon name="arrow-left" size={28} color={theme.colors.textMain} />
                    </TouchableOpacity>
                    <View>
                        <Text className="text-textMain text-2xl font-bold">Devices</Text>
                    </View>
                </View>
                {isScanning ? (
                    <ActivityIndicator size="small" color={theme.colors.action} />
                ) : (
                    <View className="w-2 h-2 rounded-full bg-success" />
                )}
            </View>

            <Animated.View style={{ opacity: fadeAnim, flex: 1 }} className="px-6">

                {/* Clean Tabs */}
                <View className="flex-row mb-8 p-1 bg-surface rounded-xl border border-surfaceLight shadow-sm">
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setActiveTab('paired')}
                        className={`flex-1 py-3 items-center rounded-lg ${activeTab === 'paired' ? 'bg-primary' : ''}`}
                    >
                        <Text className={`font-bold tracking-widest text-xs uppercase ${activeTab === 'paired' ? 'text-surface' : 'text-textMuted'}`}>
                            Paired
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setActiveTab('available')}
                        className={`flex-1 py-3 items-center rounded-lg ${activeTab === 'available' ? 'bg-secondary' : ''}`}
                    >
                        <Text className={`font-bold tracking-widest text-xs uppercase ${activeTab === 'available' ? 'text-surface' : 'text-textMuted'}`}>
                            Available
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Content Area */}
                {activeTab === 'available' && isScanning && availableDevices.length === 0 ? (
                    <ScanLoader />
                ) : (
                    <FlatList
                        data={activeTab === 'available' ? availableDevices : pairedDevices}
                        keyExtractor={(item, index) => `${item.address}-${index}`}
                        renderItem={renderItem}
                        contentContainerStyle={{ paddingBottom: 40 }}
                        showsVerticalScrollIndicator={false}
                        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} colors={[theme.colors.primary]} progressBackgroundColor={theme.colors.surface} />}
                        ListEmptyComponent={() => (
                            <View className="flex-1 items-center justify-center pt-16">
                                <Icon name="sim-alert" size={56} color={theme.colors.surfaceLight} className="mb-4" />
                                <Text className="text-textMuted text-sm font-bold tracking-widest uppercase text-center">No Endpoints Detected</Text>
                            </View>
                        )}
                    />
                )}

            </Animated.View>

            <CustomModal
                visible={modalConfig.visible}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
                primaryButtonText="Retry"
                onPrimaryPress={() => setModalConfig({ ...modalConfig, visible: false })}
            />

        </SafeAreaView>
    );
};

export default DevicesScreen;
