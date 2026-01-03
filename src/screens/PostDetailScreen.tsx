import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, GitCommitVertical, MessageCircle, Send, ThumbsUp } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommentItem } from '../components/CommentItem';
import { useCreateComment, usePostComments, usePostDetail, useToggleLikePost } from '../hooks/useCommunity';
import { RootStackParamList } from '../types';

export const PostDetailScreen: React.FC = () => {
    const route = useRoute<any>();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { postId } = route.params;

    const { data: post, isLoading: isLoadingPost } = usePostDetail(postId);
    const {
        data: commentsData,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = usePostComments(postId);

    useEffect(() => {
        if (post) {
            console.log('POST', post)
        }
    }, [post])

    const { mutate: toggleLike } = useToggleLikePost();
    const { mutate: createComment, isPending: isAddingComment } = useCreateComment();

    const [newComment, setNewComment] = useState('');

    const comments = useMemo(() => {
        const rawComments = commentsData?.pages.flat() || [];
        return rawComments.map(c => ({
            id: c.id,
            postId: postId,
            authorName: c.fullName,
            authorAvatar: c.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.fullName)}`,
            content: c.content,
            timeCreation: c.timeCreation
        }));
    }, [commentsData, postId]);

    const sortedComments = useMemo(() => {
        return [...comments].sort((a, b) => {
            return new Date(b.timeCreation).getTime() - new Date(a.timeCreation).getTime();
        });
    }, [comments]);

    if (isLoadingPost) {
        return (
            <SafeAreaView className="flex-1 bg-white justify-center items-center">
                <ActivityIndicator size="large" color="#2596be" />
            </SafeAreaView>
        );
    }

    if (!post) {
        return (
            <SafeAreaView className="flex-1 bg-white justify-center items-center">
                <Text>Post não encontrado</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} className="mt-4">
                    <Text className="text-primary font-bold">Voltar</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const handleLikePost = () => {
        toggleLike(post.id);
    };

    const handleSendComment = () => {
        if (!newComment.trim()) return;

        createComment({ postId: post.id, content: newComment }, {
            onSuccess: () => {
                setNewComment('');
            },
            onError: (error) => {
                console.error("Failed to post comment", error);
            }
        });
    };

    const renderHeader = () => (
        <View className="bg-white p-5 border-b border-gray-100 mb-2">
            {/* Author Info */}
            <View className="flex-row items-center mb-4">
                <View className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden mr-3 items-center justify-center">
                    {post.isAnonymous ? (
                        <View className="bg-gray-300 w-full h-full items-center justify-center">
                            <Text className="text-xl">👻</Text>
                        </View>
                    ) : (
                        <Image source={{ uri: post.authorPhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.authorName)}` }} className="w-full h-full" />
                    )}
                </View>
                <View className="flex-1">
                    <Text className="text-gray-900 font-bold text-sm">
                        {post.isAnonymous ? 'Anônimo' : post.authorName}
                    </Text>
                    {
                        !post.isAnonymous && (
                            <Text className='text-gray-800 font-semibold text-xs'>
                                {post.authorCourse}
                            </Text>
                        )
                    }
                    <Text className="text-gray-400 text-xs">
                        {formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true, locale: ptBR })}
                    </Text>
                </View>
            </View>

            {/* Content */}
            <Text className="text-xl font-bold text-gray-900 mb-2">{post.content}</Text>

            {post.imageUrl && (
                <Image
                    source={{ uri: post.imageUrl }}
                    className="w-full h-64 rounded-xl mb-4 bg-gray-100"
                    resizeMode="cover"
                />
            )}

            {/* Tags */}
            <View className="flex-row flex-wrap gap-2 mb-4">
                {post.tags.map((tag, index) => (
                    <View key={index} className="bg-gray-100 px-3 py-1 rounded-full">
                        <Text className="text-gray-600 text-xs font-medium">#{tag}</Text>
                    </View>
                ))}
            </View>

            {/* Actions */}
            <View className="flex-row items-center justify-between pt-2">
                <View className="flex-row items-center space-x-6 gap-6">
                    <TouchableOpacity onPress={handleLikePost} className="flex-row items-center">
                        <ThumbsUp
                            size={22}
                            color={post.userReaction === 'like' ? '#2596be' : '#666'}
                            fill={post.userReaction === 'like' ? '#2596be' : 'transparent'}
                        />
                        <Text className={`font-bold ml-2 ${post.userReaction === 'like' ? 'text-primary' : 'text-gray-500'}`}>
                            {post.likeCount}
                        </Text>
                    </TouchableOpacity>

                    {
                        post.allowComments && (
                            <View className="flex-row items-center">
                                <MessageCircle size={22} color="#666" />
                                <Text className="text-gray-500 ml-2">{post.commentCount}</Text>
                            </View>
                        )
                    }
                </View>
            </View>

            {
                post.allowComments && (
                    <View className="mt-6 flex-row justify-between items-center border-t border-gray-100 pt-4">
                        <Text className="font-bold text-gray-900 text-lg">Comentários mais recentes</Text>
                    </View>
                )
            }


        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-4 py-2 flex-row items-center border-b border-gray-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4 p-1">
                    <ArrowLeft size={24} color="#333" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-gray-900">Postagem</Text>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
                className="flex-1"
            >
                <FlatList
                    data={post.allowComments && commentsData?.pages.flat() || []}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <View className="flex flex-col justify-start pl-4">
                            <CommentItem item={item} />
                        </View>
                    )}
                    ItemSeparatorComponent={() => <View className='ml-8'>
                        <GitCommitVertical size={22} color="#666" />
                    </View>}
                    ListHeaderComponent={renderHeader}
                    ListEmptyComponent={
                        <View className="py-10 items-center">
                            <Text className="text-gray-400">{post.allowComments ? 'Nenhum comentário ainda. Seja o primeiro!' : 'Este post não permite comentários.'}</Text>
                        </View>
                    }
                    onEndReached={() => {
                        if (hasNextPage) fetchNextPage();
                    }}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="py-4" /> : null}
                    contentContainerStyle={{ paddingBottom: 100 }}
                />

                {post.allowComments && (
                    <View className="p-4 border-t border-gray-100 bg-white flex-row items-center">
                        <TextInput
                            className="flex-1 bg-gray-100 rounded-full px-4 py-3 mr-3 text-gray-800"
                            placeholder="Escreva um comentário..."
                            value={newComment}
                            onChangeText={setNewComment}
                            multiline
                        />
                        <TouchableOpacity
                            onPress={handleSendComment}
                            className={`w-12 h-12 rounded-full items-center justify-center ${newComment.trim() ? 'bg-primary' : 'bg-gray-200'}`}
                            disabled={!newComment.trim()}
                        >
                            <Send size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};
