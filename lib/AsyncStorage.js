// /lib/AsyncStorage.js
import AsyncStorageLib from '@react-native-async-storage/async-storage';

const AsyncStorage = {
	async getItem(key) {
		return await AsyncStorageLib.getItem(key);
	},

	async setItem(key, value) {
		return await AsyncStorageLib.setItem(key, value);
	},

	async removeItem(key) {
		return await AsyncStorageLib.removeItem(key);
	},

	async clear() {
		return await AsyncStorageLib.clear();
	},

	async getAllKeys() {
		return await AsyncStorageLib.getAllKeys();
	},
};

export default AsyncStorage;
