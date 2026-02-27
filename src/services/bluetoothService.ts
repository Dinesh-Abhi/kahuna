import RNBluetoothClassic, { BluetoothDevice } from 'react-native-bluetooth-classic';

export interface BluetoothResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
}

class BluetoothService {
    private connectedDevice: BluetoothDevice | null = null;

    async checkBluetoothEnabled(): Promise<BluetoothResponse<boolean>> {
        try {
            const enabled = await RNBluetoothClassic.isBluetoothEnabled();
            return { success: true, data: enabled };
        } catch (error: any) {
            return { success: false, error: error.message || 'Failed to check Bluetooth status' };
        }
    }

    async enableBluetooth(): Promise<BluetoothResponse<boolean>> {
        try {
            const enabled = await RNBluetoothClassic.requestBluetoothEnabled();
            return { success: true, data: enabled };
        } catch (error: any) {
            return { success: false, error: error.message || 'Failed to enable Bluetooth' };
        }
    }

    async getPairedDevices(): Promise<BluetoothResponse<BluetoothDevice[]>> {
        try {
            const devices = await RNBluetoothClassic.getBondedDevices();
            return { success: true, data: devices };
        } catch (error: any) {
            return { success: false, error: error.message || 'Failed to retrieve paired devices' };
        }
    }

    async scanForDevices(): Promise<BluetoothResponse<BluetoothDevice[]>> {
        try {
            // Tries to discover new devices. Typically takes 10-15 seconds.
            const devices = await RNBluetoothClassic.startDiscovery();
            return { success: true, data: devices };
        } catch (error: any) {
            return { success: false, error: error.message || 'Failed to scan for devices' };
        }
    }

    async connectToDevice(address: string): Promise<BluetoothResponse<BluetoothDevice>> {
        try {
            // If we are already connected to a device, disconnect it.
            await this.disconnect();

            const device = await RNBluetoothClassic.connectToDevice(address);
            if (device) {
                this.connectedDevice = device;
                return { success: true, data: device };
            }
            return { success: false, error: 'Could not establish connection to the device' };
        } catch (error: any) {
            return { success: false, error: error.message || `Failed to connect to device ${address}` };
        }
    }

    async disconnect(): Promise<BluetoothResponse<boolean>> {
        try {
            if (this.connectedDevice) {
                const disconnected = await this.connectedDevice.disconnect();
                this.connectedDevice = null;
                return { success: true, data: disconnected };
            }
            return { success: true, data: true }; // Already disconnected
        } catch (error: any) {
            return { success: false, error: error.message || 'Failed to disconnect from device' };
        }
    }

    getConnectedDevice(): BluetoothDevice | null {
        return this.connectedDevice;
    }
}

export default new BluetoothService();
