import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Contact, LogOut, MapPin, Settings } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { RootStackParamList } from '../types';
import { UserProfile } from '../types/api.types';

type ProfileScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList>;
};

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
    const { user: googleUser, logout } = useAuth();

    const { data: profile, isLoading, refetch } = useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const { data } = await api.get<UserProfile>('/profile');
            console.log(data);
            return data;
        },
        enabled: !!googleUser // Only fetch if authenticated
    });

    const handleLogout = async () => {
        await logout();
        navigation.replace('Login');
    };

    const handleRefresh = () => {
        refetch();
    };

    useEffect(() => {
        refetch();
    }, []);

    if (isLoading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2596be" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white h-full">
            <View className="px-6 flex-row justify-start items-center mb-6">
                <View className="justify-start pt-4 pb-2 bg-white border-b border-gray-100">
                    <View className='flex flex-row justify-start items-center gap-x-2'>
                        <Contact size={22} color="#333" />
                        <Text className="text-2xl font-bold text-gray-900">Meu Perfil</Text>
                    </View>
                </View>
                <TouchableOpacity onPress={() => {
                    Alert.alert('Ainda em desenvolvimento por aqui', 'Eu prometo que na próxima vez que você clicar aqui as coisas vão estar melhores');
                }} className='absolute right-4 mt-4'>
                    <Settings size={24} color="#333" />
                </TouchableOpacity>
            </View>

            <ScrollView>
                <View className="items-center mb-8">
                    <View className="w-24 h-24 bg-gray-200 rounded-full mb-3 items-center justify-center overflow-hidden">
                        <Image
                            source={{ uri: profile?.photoUrl || (googleUser as any)?.user?.photo || 'https://picsum.photos/200' }}
                            className="w-full h-full"
                        />
                    </View>
                    <Text className="text-xl font-bold text-gray-900">{profile?.fullName || (googleUser as any)?.user?.name || 'Estudante'}</Text>
                    <Text className="text-gray-500">{profile?.courseName || 'Curso não informado'}</Text>
                    <View className='flex flex-row gap-x-4 items-center mt-2'>
                        <MapPin size={16} color="#666" />
                        <Text className="text-gray-500">{profile?.campusName || 'Campus não informado'}</Text>
                    </View>
                </View>

                <View className="px-6">
                    <TouchableOpacity
                        className="flex-row items-center p-4 bg-red-50 rounded-xl justify-center mt-4"
                        onPress={handleLogout}
                    >
                        <LogOut size={20} color="#ef4444" />
                        <Text className="text-red-500 font-bold ml-2">Sair da Conta</Text>
                    </TouchableOpacity>

                    <View className='flex flex-col justify-center items-center mt-4'>
                        <Text className="text-gray-500 text-sm">© 2026 IFJournal. Todos os direitos reservados.</Text>
                        <Text className="text-gray-500 text-sm">Feito de aluno para aluno.</Text>
                        <Text className="text-gray-500 text-sm text-center">Algumas informações são vinculadas ao Google e podem ser alteradas apenas pela instituição.</Text>
                        <Text className="text-gray-500 text-sm">v1.0@2025</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
