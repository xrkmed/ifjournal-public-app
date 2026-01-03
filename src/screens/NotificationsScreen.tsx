import { useNavigation } from '@react-navigation/native';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertTriangle, ArrowLeft, Bell, CheckCircle, Info } from 'lucide-react-native';
import React, { useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_NOTIFICATIONS } from '../data/mockData';

export const NotificationsScreen: React.FC = () => {
    const navigation = useNavigation();
    const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'alert': return <AlertTriangle size={20} color="#eab308" />;
            case 'success': return <CheckCircle size={20} color="#22c55e" />;
            default: return <Info size={20} color="#2596be" />;
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-5 pt-4 pb-2 flex-row items-center border-b border-gray-100 mb-2">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <ArrowLeft size={24} color="#333" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900">Notificações</Text>
            </View>

            <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        className={`mx-5 mb-3 p-4 rounded-xl border flex-row items-start ${item.read ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-100'
                            }`}
                        onPress={() => markAsRead(item.id)}
                    >
                        <View className={`p-2 rounded-full mr-3 ${item.read ? 'bg-gray-100' : 'bg-white'}`}>
                            {getIcon(item.type)}
                        </View>
                        <View className="flex-1">
                            <View className="flex-row justify-between items-start mb-1">
                                <Text className={`text-sm font-bold ${item.read ? 'text-gray-700' : 'text-gray-900'}`}>{item.title}</Text>
                                <Text className="text-xs text-gray-400 ml-2">
                                    {formatDistanceToNow(new Date(item.timeCreation), { addSuffix: true, locale: ptBR })}
                                </Text>
                            </View>
                            <Text className={`text-sm leading-snug ${item.read ? 'text-gray-500' : 'text-gray-800'}`}>
                                {item.message}
                            </Text>
                        </View>
                        {!item.read && (
                            <View className="w-2 h-2 bg-primary rounded-full absolute top-4 right-4" />
                        )}
                    </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingVertical: 10 }}
                ListEmptyComponent={
                    <View className="items-center mt-20 px-10">
                        <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
                            <Bell size={32} color="#ccc" />
                        </View>
                        <Text className="text-gray-900 font-bold text-lg mb-1">Tudo limpo por aqui!</Text>
                        <Text className="text-gray-500 text-center">Você não tem novas notificações no momento.</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};
