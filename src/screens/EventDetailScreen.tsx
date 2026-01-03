import { useNavigation, useRoute } from '@react-navigation/native';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, Calendar, Check, MapPin, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEventDetail, useSubscribeEvent } from '../hooks/useEvents';

export const EventDetailScreen: React.FC = () => {
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { eventId } = route.params;
    const { data: item, isLoading } = useEventDetail(eventId);
    const { mutate: subscribe, isPending: isSubscribing } = useSubscribeEvent();
    const insets = useSafeAreaInsets();

    const [isSaved, setIsSaved] = useState(false);

    if (isLoading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2596be" />
            </View>
        );
    }

    if (!item) return <View><Text>Evento não encontrado</Text></View>;

    const toggleParticipate = () => {
        if (!item) return;

        subscribe(item.id, {
            onSuccess: (data) => {
                if (data.isSubscribed) {
                    Alert.alert("Inscrição confirmada!", "Você está participando deste evento.");
                } else {
                    Alert.alert("Inscrição cancelada", "Você não está mais participando deste evento.");
                }
            },
            onError: () => {
                Alert.alert("Erro", "Não foi possível atualizar sua inscrição. Tente novamente.");
            }
        });
    };

    return (
        <View className="flex-1 bg-white">
            <View className="relative h-72">
                <Image source={{ uri: item?.imageUrl || 'https://placehold.co/600x400' }} className="w-full h-full object-cover" />
                <View
                    className="absolute top-0 left-0 right-0 p-4 flex-row justify-between items-center bg-primary/20"
                    style={{ paddingTop: insets.top + 10 }}
                >
                    <TouchableOpacity onPress={() => navigation.goBack()} className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md items-center justify-center">
                        <ArrowLeft color="black" size={24} />
                    </TouchableOpacity>

                    {/* Estou desativando essa funcao por falta de tempo mesmo, mas dá para fazer isso aqui gerar uma URL para jogar direto para o app

                    <View className="flex-row">
                        <TouchableOpacity onPress={handleShare} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md items-center justify-center mr-3">
                            <Share2 color="white" size={20} />
                        </TouchableOpacity>
                    </View>
                    */}
                </View>
            </View>

            <ScrollView className="flex-1 -mt-6 bg-white rounded-t-3xl shadow-2xl px-6 pt-8">
                <Text className="text-primary font-bold text-sm uppercase mb-2">
                    {item?.startTime && format(new Date(item.startTime), "EEEE, d 'de' MMMM", { locale: ptBR })}
                </Text>

                <Text className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                    {item?.title}
                </Text>

                <View className="space-y-4 mb-6 border-l-2 border-l-black pl-4">
                    <View className="flex-row items-start">
                        <View className="w-10 h-10 items-center justify-center mr-3 mt-1">
                            <Calendar size={24} color="#000" />
                        </View>
                        <View>
                            <Text className="text-gray-900 font-bold text-base">Data e Horário</Text>
                            <Text className="text-gray-500">
                                {item?.startTime && format(new Date(item.startTime), "dd/MM HH:mm", { locale: ptBR })} até {item?.endTime && format(new Date(item.endTime), "dd/MM HH:mm", { locale: ptBR })}
                            </Text>
                        </View>
                    </View>

                    <View className="flex-row items-start mt-4">
                        <View className="w-10 h-10 items-center justify-center mr-3 mt-1">
                            <MapPin size={24} color="#000" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-gray-900 font-bold text-base">Localização</Text>
                            <Text className="text-gray-500">{item?.location}</Text>
                            <Text className="text-gray-400 text-xs mt-1">{item?.campusName}</Text>
                        </View>
                    </View>

                    {
                        item?.authorEvent && (
                            <View className="flex-row items-start mt-4">
                                <View className="w-10 h-10 items-center justify-center mr-3 mt-1">
                                    {
                                        item?.authorPhotoUrl ? (
                                            <Image
                                                source={{ uri: item.authorPhotoUrl }}
                                                className="w-10 h-10 rounded-full"
                                            />
                                        ) : (
                                            <User size={24} color="#000" />
                                        )
                                    }
                                </View>
                                <View className="flex-1">
                                    <Text className="text-gray-900 font-bold text-base">Criador deste evento</Text>
                                    <Text className="text-gray-500">{item?.authorEvent}</Text>
                                </View>
                            </View>
                        )
                    }
                    {
                        item.subscriberCount != null && (
                            <View className="flex-row items-start mt-4">
                                <View className="w-10 h-10 items-center justify-center mr-3 mt-1">
                                    <User size={24} color="#000" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-gray-900 font-bold text-base">Presenças confirmadas no IFJournal</Text>
                                    <Text className="text-gray-500 font-semibold">{item.subscriberCount}</Text>
                                </View>
                            </View>
                        )
                    }
                </View>

                <Text className="text-gray-900 font-bold text-lg mb-2">Sobre o evento</Text>
                <Text className="text-gray-600 text-base leading-relaxed mb-24">
                    {item.description}
                    {'\n\n'}
                    Participe deste evento para expandir seus conhecimentos e fazer networking com outros estudantes e profissionais da área.
                </Text>
            </ScrollView>

            <View className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 pb-10">
                <TouchableOpacity
                    className={`w-full py-4 rounded-xl flex-row items-center justify-center ${item?.isUserSubscribed ? 'bg-green-100' : 'bg-primary'}`}
                    onPress={toggleParticipate}
                    activeOpacity={0.8}
                    disabled={isSubscribing}
                >
                    {isSubscribing ? (
                        <ActivityIndicator size="small" color={item?.isUserSubscribed ? "#15803d" : "white"} />
                    ) : item?.isUserSubscribed ? (
                        <>
                            <Check size={20} color="#15803d" />
                            <Text className="text-green-700 font-bold text-lg ml-2">Inscrição Confirmada</Text>
                        </>
                    ) : (
                        <Text className="text-white font-bold text-lg">Confirmar Presença</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};
