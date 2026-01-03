import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CircleQuestionMark, Eye, Ghost, MessageCircle, MoreHorizontal, ThumbsUp } from 'lucide-react-native';
import React from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { CommunityPost } from '../types/api.types';

interface PostCardProps {
    item: CommunityPost;
    onPress: () => void;
    onLike: () => void;
    onReport: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({ item, onPress, onLike, onReport }) => {
    const timeAgo = formatDistanceToNow(new Date(item.publishedAt), { addSuffix: true, locale: ptBR });

    const [isRevealed, setIsRevealed] = React.useState(false);

    return (
        <TouchableOpacity
            className="bg-white rounded-xl mb-4 shadow-sm border border-gray-100 p-4"
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Header */}
            <View className="flex-row items-center mb-3">
                <View className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden mr-3 items-center justify-center">
                    {item.isAnonymous ? (
                        <View className="w-full h-full items-center justify-center bg-white">
                            <Ghost size={36} color="#666" />
                        </View>
                    ) : (
                        <Image source={{ uri: item.authorPhoto }} className="w-full h-full" />
                    )}
                </View>
                <View className="flex-1">
                    <View className='flex flex-row gap-x-1 items-center'>
                        <Text className="text-gray-900 font-bold text-md">
                            {item.isAnonymous ? 'Fantasminha do IF' : item.authorName}
                        </Text>
                        {
                            item.isAnonymous && (
                                <TouchableOpacity onPress={() => Alert.alert('Postagem anônima', 'O autor dessa postagem preferiu manter a identidade oculta.')}
                                    className='mt-1'
                                >
                                    <CircleQuestionMark size={16} color="#666" />
                                </TouchableOpacity>
                            )
                        }

                    </View>
                    {
                        !item.isAnonymous && (
                            <Text className='text-gray-800 font-semibold text-xs'>
                                {item.authorCourse}
                            </Text>
                        )
                    }
                    <Text className="text-gray-400 text-xs">{timeAgo}</Text>
                </View>
                <TouchableOpacity onPress={onReport}>
                    <MoreHorizontal size={20} color="#666" />
                </TouchableOpacity>
            </View>

            {/* Content */}
            <Text className="text-base font-semibold tracking-normal leading-5 text-gray-800 mb-1">{item.content}</Text>

            {item.imageUrl && (
                <View className="mb-3 rounded-lg overflow-hidden relative">
                    <Image
                        source={{ uri: item.imageUrl }}
                        className="w-full h-48 bg-gray-100"
                        blurRadius={isRevealed ? 0 : 30}
                    />
                    {!isRevealed && (
                        <View className="absolute inset-0 items-center justify-center bg-black/10">
                            <TouchableOpacity
                                onPress={() => setIsRevealed(true)}
                                className="bg-black/60 px-4 py-2 rounded-full flex-row items-center gap-2"
                            >
                                <Eye size={16} color="white" />
                                <Text className="text-white font-bold text-sm">Ver Imagem</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            )}

            {/* Tags */}
            <View className="flex-row flex-wrap gap-2 my-3">
                {item.tags.map((tag, index) => (
                    <View key={index} className="bg-gray-100 px-2 py-1 rounded-md">
                        <Text className="text-gray-500 text-xs font-medium">#{tag}</Text>
                    </View>
                ))}
            </View>

            {/* Actions */}
            <View className="flex-row items-center justify-between border-t border-gray-100 pt-3">
                <View className="flex-row items-center space-x-4 gap-4">
                    <View className="flex-row items-center bg-gray-50 rounded-full px-2 py-1">
                        <TouchableOpacity onPress={onLike} className="mr-2 p-1">
                            <ThumbsUp
                                size={18}
                                color={item.userReaction === 'like' ? '#2596be' : '#666'}
                                fill={item.userReaction === 'like' ? '#2596be' : 'transparent'}
                            />
                        </TouchableOpacity>
                        <Text className={`font-bold mr-3 ${item.userReaction === 'like' ? 'text-primary' : 'text-gray-500'}`}>
                            {item.likeCount}
                        </Text>

                        <View className="w-[1px] h-4 bg-gray-300 mr-2" />
                    </View>

                    {
                        item.allowComments && (
                            <TouchableOpacity className="flex-row items-center" onPress={onPress}>
                                <MessageCircle size={20} color="#666" />
                                <Text className="text-gray-500 text-sm ml-1">{item.commentCount}</Text>
                            </TouchableOpacity>
                        )
                    }
                </View>
            </View>
        </TouchableOpacity>
    );
};
