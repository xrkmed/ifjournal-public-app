import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Check, ChevronRight, Cog, MapPin, Trash, Users } from 'lucide-react-native';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { EventItem } from '../types/api.types';

interface EventCardProps {
    item: EventItem;
    onPress: () => void;
    onEdit?: (item: EventItem) => void;
    onDelete?: (item: EventItem) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ item, onPress, onEdit, onDelete }) => {
    return (
        <TouchableOpacity
            className="bg-white rounded-xl mb-4 p-4 shadow-sm border border-gray-100 flex-row justify-center items-center relative"
            onPress={item.isActive ? onPress : () => {
                alert('Esse evento já expirou.');
            }}
            activeOpacity={0.7}
        >
            <Image
                source={{ uri: item.imageUrl }}
                className="w-24 h-24 object-cover rounded-lg bg-gray-200"
            />

            <View className="flex-1 ml-4 justify-between">
                <View>
                    <View className="flex-row justify-between items-start">
                        <View>
                            {
                                item.isUserSubscribed && (
                                    <View className="flex-row items-center self-start gap-x-2 mb-1">
                                        <Check size={14} color="green" />
                                        <Text className="text-green-500 text-sm font-semibold mr-1 uppercase">{item.isActive ? 'INSCRICAO CONFIRMADA' : 'VOCÊ PARTICIPOU DESTE EVENTO'}</Text>
                                    </View>
                                )
                            }

                            {
                                item.isActive && (
                                    <View className='flex flex-row gap-x-2 items-center'>
                                        <Text className="text-primary font-bold text-xs uppercase">
                                            {format(new Date(item.startTime), "d 'de' MMM • HH:mm", { locale: ptBR })}
                                        </Text>
                                        {
                                            item.endTime && (
                                                <View className='flex-row items-center gap-x-2'>
                                                    <ChevronRight size={12} color="#666" />
                                                    <Text className="text-primary font-bold text-xs uppercase">
                                                        {format(new Date(item.endTime), "d 'de' MMM • HH:mm", { locale: ptBR })}
                                                    </Text>
                                                </View>
                                            )
                                        }
                                    </View>
                                )
                            }
                        </View>
                    </View>


                    <Text className="text-gray-900 font-bold text-base leading-snug" numberOfLines={2}>
                        {!item.isActive && 'Finalizado - '}{item.title}
                    </Text>

                    {
                        item.isActive && (
                            <Text className="text-gray-700 font-normal text-sm leading-snug" numberOfLines={4}>
                                {item.description}
                            </Text>
                        )
                    }
                </View>

                {
                    item.isActive ? (
                        <View className="flex-row items-end justify-between mt-2">
                            <View className="flex-row items-center flex-1 mr-2">
                                <MapPin size={12} color="#666" />
                                <Text className="text-gray-500 text-xs ml-1 flex-1" numberOfLines={1}>
                                    {item.location}
                                </Text>
                            </View>
                            <View className="flex-row gap-x-3">
                                {onEdit && (
                                    <TouchableOpacity onPress={() => onEdit(item)}>
                                        <Cog size={16} color="#666" />
                                    </TouchableOpacity>
                                )}
                                {onDelete && (
                                    <TouchableOpacity onPress={() => onDelete(item)}>
                                        <Trash size={16} color="red" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ) : (
                        <View className="flex-col items-start mt-2 flex-1">
                            <View className='flex flex-row items-center gap-x-1'>
                                <MapPin size={12} color="#666" />
                                <Text className="text-gray-500 font-bold text-sm ml-1" numberOfLines={1}>
                                    {item.location}
                                </Text>
                            </View>
                            {
                                item.subscriberCount > -1 && (
                                    <View className='flex flex-row gap-x-1 items-center'>
                                        <Users size={12} color="#666" />
                                        <Text className="text-gray-500 text-sm ml-1" numberOfLines={1}>
                                            {item.subscriberCount} inscritos pelo IFJournal
                                        </Text>
                                    </View>
                                )
                            }
                            <View className='w-full h-[1px] bg-gray-200 my-2' />
                            <View className='flex flex-row flex-wrap items-center gap-x-1'>
                                <Text className="text-gray-500 text-sm ml-1" numberOfLines={1}>
                                    {format(new Date(item.startTime), "HH:mm • d 'de' MMM 'de' yyyy", { locale: ptBR })}
                                </Text>
                                <Text className='text-gray-900 font-semibold text-xs ml-1'>
                                    até
                                </Text>
                                <Text className="text-gray-500 text-sm ml-1" numberOfLines={1}>
                                    {format(new Date(item.endTime), "HH:mm • d 'de' MMM 'de' yyyy", { locale: ptBR })}
                                </Text>
                            </View>

                            <View className="flex-row gap-x-3 mt-2 self-end">
                                {onEdit && (
                                    <TouchableOpacity onPress={() => onEdit(item)}>
                                        <Text className="text-xs font-bold text-gray-500">Editar</Text>
                                    </TouchableOpacity>
                                )}
                                {onDelete && (
                                    <TouchableOpacity onPress={() => onDelete(item)}>
                                        <Text className="text-xs font-bold text-red-500">Excluir</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                        </View>
                    )
                }
            </View>
        </TouchableOpacity>
    );
};
