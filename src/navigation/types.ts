import { BluetoothDevice } from 'react-native-bluetooth-classic';

export type RootStackParamList = {
    Home: undefined;
    Devices: undefined;
    Control: { device: BluetoothDevice };
};
