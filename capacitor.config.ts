import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.forge.fitness',
	appName: 'FORGE',
	webDir: 'build',
	server: {
		androidScheme: 'https'
	},
	plugins: {
		SplashScreen: {
			launchShowDuration: 2000,
			backgroundColor: '#1f2937', // Dark theme background
			showSpinner: false
		}
	}
};

export default config;
