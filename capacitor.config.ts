import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.oswald.focus',
  appName: 'Oswald Focus',
  webDir: 'dist',
  android: {
    backgroundColor: '#ECEFE9',
    allowMixedContent: false,
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#ECEFE9',
      style: 'LIGHT',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_oswald',
      iconColor: '#5E7E66',
    },
  },
};

export default config;
