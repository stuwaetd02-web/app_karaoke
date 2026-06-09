import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'app_karaoke_v1.0.1',
  webDir: 'www',

  plugins: {
    App: {
      scheme: 'karaoke'
    }
  }
};

export default config;