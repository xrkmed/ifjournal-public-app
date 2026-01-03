import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Clock, Cog, Heart, MapPin, MessageCircle, Trash } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useLikeNews } from '../hooks/useNews';
import { NewsItem } from '../types/api.types';

interface NewsCardProps {
    item: NewsItem;
    onPress: () => void;
    onEdit?: (item: NewsItem) => void;
    onDelete?: (item: NewsItem) => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ item, onPress, onEdit, onDelete }) => {
    const timeAgo = formatDistanceToNow(new Date(item.publishedAt), { addSuffix: true, locale: ptBR });
    const likeMutation = useLikeNews();

    return (
        <View
            className="bg-white rounded-2xl mb-4 shadow-sm border border-gray-100 overflow-hidden"
        >
            <View className="p-4">
                <View className="flex-row items-center mb-2 justify-between">
                    <View className='flex flex-row items-center'>
                        <View className="bg-primary/10 px-2 py-1 rounded-md mr-2">
                            <Text className="text-primary text-xs font-bold uppercase">{item.areaName}</Text>
                        </View>
                        <View className="flex-row items-center">
                            <MapPin size={12} color="#666" />
                            <Text className="text-gray-500 text-xs ml-1">{item.isGlobal ? 'Global' : item.campusName}</Text>
                        </View>
                    </View>
                    <View className="flex-row items-center gap-x-2">
                        {onEdit && (
                            <TouchableOpacity onPress={() => onEdit(item)}>
                                <Cog size={16} color="#999" />
                            </TouchableOpacity>
                        )}
                        {onDelete && (
                            <TouchableOpacity onPress={() => onDelete(item)}>
                                <Trash size={16} color="red" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <Text className="text-lg font-bold text-gray-900 mb-2 leading-tight" numberOfLines={2} onPress={onPress}>
                    {item.title}
                </Text>

                <View className="flex-row items-center justify-between mt-2">
                    <View className="flex-row items-center">
                        <Clock size={12} color="#999" />
                        <Text className="text-gray-400 text-xs ml-1">{timeAgo}</Text>
                    </View>

                    <View className="flex-row items-center space-x-3 gap-3">
                        <TouchableOpacity
                            className="flex-row items-center"
                            onPress={() => likeMutation.mutate(item.id)}
                            disabled={likeMutation.isPending}
                        >
                            <Heart
                                size={16}
                                color={item.userReaction === 'like' || likeMutation.isSuccess && likeMutation.data.isLiked ? '#2596be' : '#666'}
                                fill={item.userReaction === 'like' || likeMutation.isSuccess && likeMutation.data.isLiked ? '#2596be' : 'transparent'}
                            />
                            <Text className={`xs ml-1 ${item.userReaction === 'like' || likeMutation.isSuccess && likeMutation.data.isLiked ? 'text-primary font-bold' : 'text-gray-500'}`}>{item.likesCount}</Text>
                        </TouchableOpacity>
                        <View className="flex-row items-center">
                            <MessageCircle size={16} color="#666" />
                            <Text className="text-gray-500 text-xs ml-1">{item.commentsCount}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
};
