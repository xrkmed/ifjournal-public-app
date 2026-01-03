import { useNavigation, useRoute } from '@react-navigation/native';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, Heart, MessageCircle, Send } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLikeNews } from '../hooks/useNews';
import { useNewsDetail } from '../hooks/useNewsDetail';

export const NewsDetailScreen: React.FC = () => {
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { newsId } = route.params;
    const insets = useSafeAreaInsets();

    const likeMutation = useLikeNews();

    // Fetch Data
    const {
        news: item,
        isLoading,
        commentsData,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        addComment,
        isAddingComment
    } = useNewsDetail(newsId);

    const [isSaved, setIsSaved] = useState(false);
    const [commentText, setCommentText] = useState('');

    if (isLoading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2596be" />
            </View>
        );
    }

    if (!item) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <Text className="text-gray-500">Notícia não encontrada</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} className="mt-4 p-2 bg-gray-100 rounded">
                    <Text className="text-primary">Voltar</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const handlePostComment = async () => {
        if (!commentText.trim()) return;
        try {
            await addComment(commentText);
            setCommentText('');
        } catch (error) {
            console.error("Failed to post comment", error);
        }
    };

    const comments = commentsData?.pages.flatMap(page => page.items) || [];

    const renderHeader = () => (
        <View className="bg-white rounded-t-3xl px-6 pt-6 pb-4 shadow-2xl">
            <Text className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                {item.title}
            </Text>

            <View className="h-[1px] bg-gray-100 w-full" />

            <Text className="text-gray-800 text-base leading-relaxed mb-8">
                {item.content}
            </Text>

            <View className="flex-row gap-x-2 items-center justify-start">
                <Text className="text-gray-500 text-sm">Publicado por </Text>
                <Image
                    source={{ uri: item.createdByPhotoUrl || `https://ui-avatars.com/api/?name=${item.createdBy}` }}
                    className="w-6 h-6 rounded-full"
                />
                <Text className="font-bold text-gray-900">{item.createdBy}</Text>
                <Text className="text-gray-500 text-sm">
                    há {formatDistanceToNow(new Date(item.publishedAt), { locale: ptBR })}.
                </Text>
            </View>

            <View className="flex-row items-center justify-between py-4 border-t border-gray-100">
                <View className="flex-row items-center gap-4">
                    <TouchableOpacity
                        className="flex-row items-center"
                        onPress={() => likeMutation.mutate(item.id)}
                        disabled={likeMutation.isPending}
                    >
                        <Heart
                            size={20}
                            color={item.userReaction === 'like' ? '#2596be' : '#666'}
                            fill={item.userReaction === 'like' ? '#2596be' : 'transparent'}
                        />
                        <Text className={`ml-2 ${item.userReaction === 'like' ? 'text-primary font-bold' : 'text-gray-600'}`}>
                            {item.likesCount}
                        </Text>
                    </TouchableOpacity>
                    <View className="flex-row items-center">
                        <MessageCircle size={20} color="#666" />
                        <Text className="ml-2 text-gray-600">{item.commentsCount}</Text>
                    </View>
                </View>
            </View>

            <Text className="text-lg font-bold text-gray-900 mb-4 mt-4">Comentários</Text>
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
            className="flex-1"
        >
            <View className="flex-1 bg-slate-900">
                {/* Header Image Part */}
                <View className="relative h-72 w-full">
                    <Image source={{ uri: item.imageUrl }} className="w-full h-full object-cover" />
                    <View
                        style={{ paddingTop: insets.top }}
                        className="absolute top-0 left-0 right-0 p-4 flex-row justify-between items-center bg-black/30 w-full"
                    >
                        <TouchableOpacity onPress={() => navigation.goBack()} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md items-center justify-center">
                            <ArrowLeft color="white" size={24} />
                        </TouchableOpacity>
                    </View>
                </View>

                <FlatList
                    data={comments}
                    keyExtractor={(item) => item.id}
                    ListHeaderComponent={renderHeader}
                    renderItem={({ item }) => (
                        <View className="px-6 py-3 border-b border-gray-50 bg-white">
                            <View className="flex-row items-start">
                                <Image
                                    source={{ uri: item.profilePhoto || 'https://ui-avatars.com/api/?name=' + item.fullName }}
                                    className="w-8 h-8 rounded-full mr-3"
                                />
                                <View className="flex-1">
                                    <View className="flex-row justify-between items-center mb-1">
                                        <Text className="font-bold text-gray-800 text-sm">{item.fullName}</Text>
                                        <Text className="text-gray-400 text-xs">
                                            {format(new Date(item.timeCreation), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                        </Text>
                                    </View>
                                    <Text className="text-gray-600 text-sm">{item.content}</Text>
                                </View>
                            </View>
                        </View>
                    )}
                    ListEmptyComponent={
                        <View className="bg-white p-6 items-center pb-20">
                            <Text className="text-gray-400">Seja o primeiro a comentar!</Text>
                        </View>
                    }
                    ListFooterComponent={
                        isFetchingNextPage ?
                            <View className="bg-white py-4"><ActivityIndicator color="#2596be" /></View> :
                            <View className="bg-white h-10" />
                    }
                    onEndReached={() => {
                        if (hasNextPage) fetchNextPage();
                    }}
                    onEndReachedThreshold={0.5}
                    className="flex-1 bg-white"
                    contentContainerStyle={{ flexGrow: 1 }}
                />

                {/* Comment Input */}
                <View className="bg-white px-4 py-3 border-t border-gray-100 flex-row items-center">
                    <TextInput
                        className="flex-1 bg-gray-50 rounded-full px-4 py-3 mr-3 text-gray-800"
                        placeholder="Escreva um comentário..."
                        value={commentText}
                        onChangeText={setCommentText}
                        multiline
                        maxLength={500}
                    />
                    <TouchableOpacity
                        onPress={handlePostComment}
                        disabled={isAddingComment || !commentText.trim()}
                        className={`w-10 h-10 rounded-full items-center justify-center ${!commentText.trim() ? 'bg-gray-200' : 'bg-primary'}`}
                    >
                        {isAddingComment ? <ActivityIndicator size="small" color="white" /> : <Send size={20} color="white" />}
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
