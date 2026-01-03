import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Bell, Cog, Filter, Search } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import logo_ifsc from '../../assets/images/logo.png';
import { CreateEditNewsModal } from '../components/CreateEditNewsModal';
import { DeleteNewsModal } from '../components/DeleteNewsModal';
import { FilterModal } from '../components/FilterModal';
import { NewsCard } from '../components/NewsCard';
import { useNewsCategories, useNewsFeed } from '../hooks/useNews';
import { RootStackParamList } from '../types';

type HomeScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList>;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
    const [activeTab, setActiveTab] = useState<'All' | 'Trending' | 'Latest' | 'ForYou'>('All');
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [isFilterVisible, setIsFilterVisible] = useState(false);

    // Admin actions state
    const [isCreateEditModalVisible, setIsCreateEditModalVisible] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [selectedNewsId, setSelectedNewsId] = useState<string | undefined>(undefined);

    const [filters, setFilters] = useState<import('../components/FilterModal').FilterState>({
        topics: [],
        dateRange: 'all',
    });

    const getOrderByParam = (tab: string) => {
        switch (tab) {
            case 'Trending': return 'trending';
            case 'Latest': return 'latest';
            case 'ForYou': return 'foryou';
            default: return 'all';
        }
    };

    const {
        data,
        isLoading,
        isFetchingNextPage,
        fetchNextPage,
        hasNextPage,
        refetch,
        isRefetching
    } = useNewsFeed({
        search: appliedSearch,
        category: activeCategory !== 'all' ? activeCategory : undefined,
        orderBy: getOrderByParam(activeTab),
        dateRange: filters.dateRange !== 'all' ? filters.dateRange : undefined
    });

    const { data: categories = [] } = useNewsCategories();

    // Flatten data from pages
    const newsItems = data?.pages.flatMap(page => page.items) || [];

    const onRefresh = React.useCallback(() => {
        refetch();
    }, [refetch]);

    const handleRefresh = () => {
        refetch();
    };

    const loadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };

    const handleCreateNews = () => {
        setModalMode('create');
        setSelectedNewsId(undefined);
        setIsCreateEditModalVisible(true);
    };

    const handleEditNews = (item: any) => {
        setModalMode('edit');
        setSelectedNewsId(item.id);
        setIsCreateEditModalVisible(true);
    };

    const handleDeleteNews = (item: any) => {
        setSelectedNewsId(item.id);
        setIsDeleteModalVisible(true);
    };

    const getTabText = (tab: string) => {
        switch (tab) {
            case 'Trending':
                return 'Em alta';
            case 'Latest':
                return 'Novos';
            case 'ForYou':
                return 'Para você';
            case 'All':
                return 'Tudo';
            default:
                return tab;
        }
    };

    const renderHeader = () => (
        <View className="px-5 pt-2 pb-4 bg-white z-10">
            <View className="flex-row items-center justify-center mb-4">
                <View className="flex-row items-center">
                    <Image
                        source={logo_ifsc}
                        className="w-12 h-16 object-contain mr-3 space-x-4"
                    />
                    <View>
                        <Text className="text-gray-900 font-bold text-2xl tracking-widest">IFJournal</Text>
                    </View>
                </View>
                <View className='absolute top-0 right-0 mt-2'>
                    <TouchableOpacity
                        className="w-10 h-10 bg-gray-50 rounded-full items-center justify-center border border-gray-100 relative"
                        onPress={() => navigation.navigate('Notifications')}
                    >
                        <Bell size={20} color="#333" />
                        <View className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
                    </TouchableOpacity>
                </View>
            </View>

            <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3 mb-4">
                <TouchableOpacity onPress={() => setAppliedSearch(searchQuery)}>
                    <Search size={20} color="#999" />
                </TouchableOpacity>
                <TextInput
                    placeholder="Digite aqui para buscar notícias"
                    className="flex-1 ml-2 text-base text-gray-800"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    returnKeyType="search"
                    onSubmitEditing={() => setAppliedSearch(searchQuery)}
                />
                <TouchableOpacity onPress={() => setIsFilterVisible(true)}>
                    <Filter size={20} color={filters.topics.length > 0 ? "#2596be" : "#999"} />
                </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                <TouchableOpacity
                    onPress={() => setActiveCategory('all')}
                    className={`px-5 py-2 rounded-full mr-2 border ${activeCategory === 'all' ? 'bg-gray-900 border-gray-900' : 'bg-white border-gray-200'}`}
                >
                    <Text className={`font-medium ${activeCategory === 'all' ? 'text-white' : 'text-gray-600'}`}>Tudo</Text>
                </TouchableOpacity>
                {categories.map(cat => (
                    <TouchableOpacity
                        key={cat.id}
                        onPress={() => setActiveCategory(cat.id.toString())}
                        className={`px-5 py-2 rounded-full mr-2 border ${activeCategory === cat.id.toString() ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
                    >
                        <Text className={`font-medium ${activeCategory === cat.id.toString() ? 'text-white' : 'text-gray-600'}`}>{cat.name}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View className="flex-row justify-between items-center mb-2">
                <Text className="text-lg font-bold text-gray-900">Notícias {activeTab !== 'All' && getTabText(activeTab).toLowerCase()}</Text>
                <View className="flex-row space-x-4 gap-x-4">
                    {['Trending', 'Latest', 'ForYou', 'All'].map((tab) => (
                        <TouchableOpacity key={tab} onPress={() => setActiveTab(tab as any)}>
                            <Text className={`text-sm ${activeTab === tab ? 'text-primary font-bold' : 'text-gray-400'}`}>
                                {getTabText(tab)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Adicionar noticia TODO: Apenas usuários com a policie News.Create */}
            <View className='flex flex-row justify-center items-center mt-2'>
                <TouchableOpacity onPress={handleCreateNews} className='bg-green-500 rounded-xl px-8 py-1 flex flex-row items-center gap-x-2'>
                    <Cog size={20} color="#fff" />
                    <Text className="text-lg font-semibold text-white">Adicionar Notícia</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <FlatList
                data={newsItems}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View className="px-5">
                        {/* Cast item to any if types mismatch slightly, or ensure NewsCard accepts NewsItem */}
                        <NewsCard
                            item={item as any}
                            onPress={() => navigation.navigate('NewsDetail', { newsId: item.id })}
                            onEdit={handleEditNews}
                            onDelete={handleDeleteNews}
                        />
                    </View>
                )}
                ListHeaderComponent={renderHeader()}
                ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="py-4" color="#2596be" /> : null}
                refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} tintColor="#2596be" />}
                ListEmptyComponent={
                    <View className='flex flex-1 flex-col justify-start items-center gap-y-2'>
                        <Text className="text-gray-600">Nenhuma notícia encontrada.</Text>
                        <TouchableOpacity onPress={() => handleRefresh()}>
                            <Text className="text-primary font-bold">Buscar novamente</Text>
                        </TouchableOpacity>
                    </View>
                }
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
            />
            <FilterModal
                visible={isFilterVisible}
                onClose={() => setIsFilterVisible(false)}
                onApply={setFilters}
                initialFilters={filters}
            />
            <CreateEditNewsModal
                visible={isCreateEditModalVisible}
                onClose={() => setIsCreateEditModalVisible(false)}
                mode={modalMode}
                newsId={selectedNewsId}
            />
            <DeleteNewsModal
                visible={isDeleteModalVisible}
                onClose={() => setIsDeleteModalVisible(false)}
                newsId={selectedNewsId}
                onSuccess={() => setSelectedNewsId(undefined)}
            />
        </SafeAreaView>
    );
};
