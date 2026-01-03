import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Filter, MessageCircleHeart, MessageCirclePlus, Plus, Search, SlidersHorizontal } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommunityFilterModal, CommunityFilterState } from '../components/CommunityFilterModal';
import { PostCard } from '../components/PostCard';
import { ReportModal } from '../components/ReportModal';
import { RootStackParamList } from '../types';

import { useAuth } from '../context/AuthContext';
import { useCommunityFeed, useToggleLikePost } from '../hooks/useCommunity';
import { CommunityPost } from '../types/api.types';


export const CommunityScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { user: googleUser } = useAuth();

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');

    // Filter State
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const [filters, setFilters] = useState<CommunityFilterState>({
        tags: [],
        sortBy: 'recent',
        dateRange: 'all',
        currentFilteredTag: '',
    });

    // Report State
    const [isReportVisible, setIsReportVisible] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

    // Queries
    const {
        data,
        isLoading,
        isFetchingNextPage,
        fetchNextPage,
        hasNextPage,
        refetch,
        isRefetching
    } = useCommunityFeed({
        search: appliedSearch,
        tags: filters.tags,
        sortBy: filters.sortBy,
        dateRange: filters.dateRange !== 'all' ? filters.dateRange : undefined
    });

    const { mutate: toggleLike } = useToggleLikePost();

    const onRefresh = async () => {
        refetch();
    };

    const handleReport = (postId: string) => {
        setSelectedPostId(postId);
        setIsReportVisible(true);
    };

    const submitReport = (reason: string) => {
        Alert.alert('Denúncia Recebida', `Sua denúncia foi enviada. Obrigado por tornar a comunidade melhor!`);
        setIsReportVisible(false);
        setSelectedPostId(null);
    };

    const newsItems = data?.pages.flatMap(page => page.items) || [];

    const filteredPosts = newsItems;

    useEffect(() => {
        console.log(filteredPosts)
    }, [filteredPosts])

    const handleLike = (postId: string) => {
        toggleLike(postId);
    };

    const loadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <View className="justify-center items-center px-5 pt-4 pb-2 bg-white border-b border-gray-100">
                <View className='flex flex-row justify-start items-center gap-x-2'>
                    <View className='w-12 h-12 rounded-full overflow-hidden bg-orange-500 justify-center items-center'>
                        <MessageCircleHeart size={28} color="white" />
                    </View>
                    <Text className="text-2xl font-bold text-gray-900 tracking-widest">Comunidade </Text>
                </View>
            </View>

            <View className="bg-white px-5 py-3 border-b border-gray-100 flex-row items-center space-x-3 gap-3">
                <View className="flex-1 flex-row items-center bg-gray-50 rounded-full px-4 border border-gray-200">
                    <TextInput
                        className="flex-1 py-2 text-gray-800"
                        placeholder="Buscar post"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={() => setAppliedSearch(searchQuery)}
                        returnKeyType="search"
                    />
                    <TouchableOpacity onPress={() => setAppliedSearch(searchQuery)}>
                        <Search size={20} color="#2596be" />
                    </TouchableOpacity>
                    {/* {searchQuery.length > 0 ? (
 
                    ) : (
                        <TouchableOpacity onPress={() => navigation.navigate('CreatePost')}>
                            <Text className="text-gray-400 text-xs">Criar</Text>
                        </TouchableOpacity>
                    )} */}
                </View>

                <TouchableOpacity
                    onPress={() => setIsFilterVisible(true)}
                    className={`h-10 w-10 items-center justify-center rounded-full border ${filters.tags.length > 0 || filters.sortBy !== 'recent' ? 'bg-primary/10 border-primary' : 'bg-gray-50 border-gray-200'}`}
                >
                    <SlidersHorizontal size={20} color={filters.tags.length > 0 || filters.sortBy !== 'recent' ? '#2596be' : '#666'} />
                </TouchableOpacity>
            </View>

            <CreatePostCard
                onPress={() => navigation.navigate('CreatePost')}
            />

            {/* Dynamic Label */}


            <FlatList
                data={filteredPosts}
                keyExtractor={item => item.id}
                ListHeaderComponent={
                    <View className='flex flex-row justify-start items-center gap-x-1 text-gray-900 text-center text-xs'>
                        <Filter size={16} color="#666" />
                        <Text>Mostrando publicações</Text>
                        <Text className="font-semibold">
                            {filters.sortBy === 'likes' && 'mais curtidas'}
                            {filters.sortBy === 'trending' && 'em alta'}
                            {filters.sortBy === 'recent' && 'recentes'}
                            {filters.dateRange !== 'all' && (
                                filters.dateRange === 'today' ? 'de hoje' :
                                    filters.dateRange === 'week' ? 'desta semana' :
                                        filters.dateRange === 'month' ? 'deste mês' : ''
                            )}
                            {appliedSearch ? ` contendo "${appliedSearch}"` : ''}
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <PostCard
                        item={item as CommunityPost}
                        onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
                        onLike={() => handleLike(item.id)}
                        onReport={() => handleReport(item.id)}
                    />
                )}
                contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} tintColor="#2596be" />}
                ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="py-4" color="#2596be" /> : <Text className="text-gray-400 text-center">Está na hora de sair para tomar um café! :P</Text>}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListEmptyComponent={
                    <View className="items-center py-10">
                        <Text className="text-gray-400">Nenhum post encontrado.</Text>
                    </View>
                }
            />

            <CommunityFilterModal
                visible={isFilterVisible}
                onClose={() => setIsFilterVisible(false)}
                onApply={setFilters}
                initialFilters={filters}
            />

            <ReportModal
                visible={isReportVisible}
                onClose={() => setIsReportVisible(false)}
                onSubmit={submitReport}
            />
        </SafeAreaView>
    );
};

const CreatePostCard = ({ onPress }: { onPress: () => void }) => {
    return (
        <TouchableOpacity
            className="bg-slate-400/10 border border-gray-200 rounded-full mx-2 px-4 py-2"
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* DEIXA ISSO AQUI MAIS BONITO FUTURAMENTE POR FAVOR */}
            <View className="flex-row items-center bg-transparent">
                <View className="w-10 h-10 rounded-full overflow-hidden items-center justify-center">
                    <MessageCirclePlus size={20} color="#2596be" />
                </View>

                <View className="flex-1 flex-col justify-start">
                    <Text className="text-gray-600 font-bold text-lg">
                        O que você está pensando agora?
                    </Text>
                </View>
                <TouchableOpacity>
                    <Plus size={20} color="#2596be" />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
};