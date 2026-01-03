import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import { AlertTriangle } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { RootStackParamList } from '../types';

import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleLogo } from '../components/GoogleLogo';
import { useAuth } from '../context/AuthContext';

// Mock OAuth for now as we cannot easily set up real OAuth without credentials
WebBrowser.maybeCompleteAuthSession();

export const LoginScreen: React.FC = () => {
    const { loginWithGoogle, isAuthenticated } = useAuth();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [isLoading, setIsLoading] = useState(false);

    // Effect to navigate if authenticated
    React.useEffect(() => {
        if (isAuthenticated) {
            navigation.replace('MainTabs');
        }
    }, [isAuthenticated, navigation]);

    const handleLogin = async () => {
        setIsLoading(true);
        try {
            const data = await loginWithGoogle();

            // If user is registered, AuthContext will set isAuthenticated true, triggering the useEffect.
            // If not registered, we would normally navigate to Register screen.
            if (data?.isRegistered === false) {
                if (data.idToken) {
                    navigation.navigate('Register', {
                        tokenId: data.idToken,
                        email: data.email,
                        googleSubjectId: data.googleSubjectId
                    });
                } else {
                    console.error("Missing idToken for registration");
                }
            }
        } catch (error) {
            console.error(error);
            // Alert.alert('Error', 'Failed to login');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="flex-1 justify-center items-center px-8">
                <Image source={require('../../assets/images/logo.png')} className="w-36 h-36 object-contain mb-6" />

                <Text className="text-3xl font-extrabold text-gray-900 mb-2">IFJournal</Text>
                <Text className="text-gray-500 text-center mb-10 text-base">
                    Seja bem-vindo ao IFJournal, um aplicativo que conecta você com a comunidade do IFSC. Notícias, comunidade, avisos e muito mais!
                </Text>

                <View className="flex justify-center items-center w-full space-y-4">
                    <TouchableOpacity
                        onPress={handleLogin}
                        className='flex-row justify-center items-center w-full px-4 py-3 mt-4 border border-slate-200 rounded-full bg-white space-x-3 gap-x-3'>
                        <GoogleLogo size={24} />
                        <Text className="text-gray-700 text-base font-semibold">
                            Entrar com a conta da instituição
                        </Text>
                    </TouchableOpacity>

                    <View className="flex-row items-center justify-center mt-4">
                        <AlertTriangle size={14} color="#f59e0b" />
                        <Text className="text-amber-600 text-xs ml-2 font-medium">
                            Apenas emails da instituição
                        </Text>
                    </View>
                </View>
            </View>

            <View className="p-6 items-center">
                <Text className="text-gray-400 text-xs text-center">
                    Ao entrar, você concorda com nossos Termos de Uso e Política de Privacidade.
                </Text>
            </View>
        </SafeAreaView>
    );
};
