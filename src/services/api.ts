import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { navigate } from './navigationRef';

export const BASE_URL = 'http://10.0.2.2:5229/api/v1'; // Android Emulator loopback
// export const BASE_URL = 'http://192.168.2.108:5229/api/v1'; // Physical Device / LAN

export const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor de Request: Adiciona o Token
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Callback para logout forçado
let logoutCallback: (() => void) | null = null;

export const registerLogoutCallback = (callback: () => void) => {
    logoutCallback = callback;
};

const triggerLogout = async () => {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
    if (logoutCallback) {
        logoutCallback();
    }
    navigate('Login');
};

// Interceptor de Response: Refresh Token automático
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        // Se receber 401 e não for uma tentativa de refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const fetchRefreshToken = await AsyncStorage.getItem('refresh_token');
                const fetchAccessToken = await AsyncStorage.getItem('access_token');

                if (!fetchRefreshToken || !fetchAccessToken) {
                    await triggerLogout();
                    return Promise.reject(error);
                }

                // Chama endpoint de Refresh
                const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, {
                    accessToken: fetchAccessToken,
                    refreshToken: fetchRefreshToken
                });

                await AsyncStorage.setItem('access_token', data.accessToken);
                if (data.refreshToken) {
                    await AsyncStorage.setItem('refresh_token', data.refreshToken);
                }

                // Refaz a requisição original com o novo token
                originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
                // Fix: Ensure BASE_URL is correct for the retry request if needed, 
                // though axios usually respects the instance baseURL, originalRequest already has the full url.
                // We just need to return api(originalRequest);
                return api(originalRequest);
            } catch (err) {
                // Logout forçado se o refresh falhar
                await triggerLogout();
                // Aqui você poderia disparar um evento ou usar um contexto para redirecionar para login
                // window.location.href = '/login'; // Não funciona em RN direto, precisa de Nav
                return Promise.reject(error);
            }
        }
        return Promise.reject(error);
    }
);
