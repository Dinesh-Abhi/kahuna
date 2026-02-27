import './global.css';
import React, { useEffect } from 'react';
import BootSplash from 'react-native-bootsplash';
import AppNavigator from './src/navigation/AppNavigator';
import { requestBluetoothPermissions } from './src/utils/permissions';

function App(): React.JSX.Element {
  useEffect(() => {
    const init = async () => {
      await requestBluetoothPermissions();
    };

    init().finally(async () => {
      await BootSplash.hide({ fade: true });
    });
  }, []);

  return <AppNavigator />;
}

export default App;
