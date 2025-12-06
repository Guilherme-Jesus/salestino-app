import Constants from "expo-constants";

const ENV = {
  API_URL:
    Constants.expoConfig?.extra?.apiUrl ||
    process.env.EXPO_PUBLIC_API_URL ||
    "http://localhost:3000",
  API_TIMEOUT:
    Constants.expoConfig?.extra?.apiTimeout ||
    Number(process.env.EXPO_PUBLIC_API_TIMEOUT) ||
    10000,
  SYNC_INTERVAL:
    Constants.expoConfig?.extra?.syncInterval ||
    Number(process.env.EXPO_PUBLIC_SYNC_INTERVAL) ||
    30000,
};

export default ENV;
