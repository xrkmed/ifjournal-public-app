import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import './global.css';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { navigationRef } from './src/services/navigationRef';

// Initialize React Query Client
const queryClient = new QueryClient();

const AppContent = () => {
    const { isLoading, isAuthenticated, user } = useAuth();

    if (isLoading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2596be" />
            </View>
        );
    }

    return <AppNavigator initialRouteName={isAuthenticated && user !== null && user !== undefined ? 'MainTabs' : 'Login'} />;
}

export default function App() {
    return (
        <SafeAreaProvider>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <NavigationContainer ref={navigationRef}>
                        <StatusBar style="dark" />
                        <AppContent />
                    </NavigationContainer>
                </AuthProvider>
            </QueryClientProvider>
        </SafeAreaProvider>
    );
}
