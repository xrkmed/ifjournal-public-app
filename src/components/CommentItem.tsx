import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { PostCommunityCommentDto } from '../types/api.types';

interface CommentItemProps {
    item: PostCommunityCommentDto;
}

const formatName = (name: string) => {
    const names = name.split(' ').filter(n => n.length > 0);
    return names.slice(0, 2).map(n =>
        n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()
    ).join(' ');
};

export const CommentItem: React.FC<CommentItemProps> = ({ item }) => {
    const timeAgo = formatDistanceToNow(new Date(item.timeCreation), { addSuffix: true, locale: ptBR });

    return (
        <View className="flex-row py-4 px-2">
            <Image
                source={{ uri: item.profilePhoto }}
                className="w-10 h-10 rounded-full mr-3 bg-gray-100"
            />
            <View className='flex flex-1 flex-row justify-between items-center'>
                <View className='flex flex-1 flex-col'>
                    <View className='flex flex-row gap-x-2 items-center'>
                        <Text className="text-gray-900 font-semibold text-sm">{formatName(item.fullName)}</Text>
                        <Text className='text-gray-700 text-sm'>• {timeAgo}</Text>
                    </View>
                    <View className='flex flex-row gap-y-1 items-start'>
                        <Text className="text-gray-900 text-md">{item.content}</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};