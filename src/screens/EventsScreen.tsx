import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, PartyPopper, Search } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EventCard } from '../components/EventCard';
import { useEvents } from '../hooks/useEvents';
import { RootStackParamList } from '../types';

import { CreateEditEventModal } from '../components/CreateEditEventModal';
import { DeleteEventModal } from '../components/DeleteEventModal';

export const EventsScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState<'Upcoming' | 'Past'>('Upcoming');

    // Admin state
    const [isCreateEditModalVisible, setIsCreateEditModalVisible] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [selectedEventId, setSelectedEventId] = useState<string | undefined>(undefined);

    const {
        data: eventsData,
        isLoading,
        refetch,
        isRefetching,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useEvents({ expired: filter === 'Past' });

    const filteredEvents = useMemo(() => {
        if (!eventsData) return [];

        const allEvents = eventsData.pages.flatMap(page => page.items);

        if (searchQuery) {
            return allEvents.filter(e =>
                e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                e.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return allEvents;
    }, [eventsData, searchQuery]);

    const onRefresh = () => {
        refetch();
    };

    const loadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };

    const handleCreateEvent = () => {
        setModalMode('create');
        setSelectedEventId(undefined);
        setIsCreateEditModalVisible(true);
    };

    const handleEditEvent = (item: any) => {
        setModalMode('edit');
        setSelectedEventId(item.id);
        setIsCreateEditModalVisible(true);
    };

    const handleDeleteEvent = (item: any) => {
        setSelectedEventId(item.id);
        setIsDeleteModalVisible(true);
    };

    if (isLoading && !isRefetching) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2596be" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white h-full">
            <View className='px-6'>
                <View className="justify-center items-center px-5 pt-4 pb-2 bg-white border-b border-gray-100">
                    <View className='flex flex-row justify-start items-center gap-x-2'>
                        <View className='w-12 h-12 rounded-full overflow-hidden bg-green-500 justify-center items-center'>
                            <PartyPopper size={28} color="white" />
                        </View>
                        <Text className="text-2xl font-bold text-gray-900 tracking-widest">Eventos</Text>
                    </View>
                </View>

                <View className="flex-row items-center bg-gray-100 rounded-xl px-4 mb-2">
                    <Search size={20} color="#999" />
                    <TextInput
                        placeholder="Buscar eventos recentes no IFSC"
                        className="flex-1 ml-2 text-base text-gray-800"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View className="flex-row mb-4">
                    <TouchableOpacity
                        onPress={() => setFilter('Upcoming')}
                        className={`mr-4 border-b-2 pb-1 ${filter === 'Upcoming' ? 'border-primary' : 'border-transparent'}`}
                    >
                        <Text className={`font-semibold ${filter === 'Upcoming' ? 'text-primary' : 'text-gray-400'}`}>Próximos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setFilter('Past')}
                        className={`mr-4 border-b-2 pb-1 ${filter === 'Past' ? 'border-primary' : 'border-transparent'}`}
                    >
                        <Text className={`font-semibold ${filter === 'Past' ? 'text-primary' : 'text-gray-400'}`}>Passados</Text>
                    </TouchableOpacity>
                </View>


                {/* Adicionar evento TODO: Apenas usuários com a policie Events.Create */}
                <View className='flex flex-row justify-center items-center mt-2 mb-2' style={{
                    display: filter === 'Past' ? 'none' : 'flex'
                }}>
                    <TouchableOpacity onPress={handleCreateEvent} className='bg-green-500 rounded-xl px-8 py-1 flex flex-row items-center gap-x-2'>
                        <Calendar size={20} color="#fff" />
                        <Text className="text-lg font-semibold text-white">Adicionar Evento</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={filteredEvents}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View className="px-5">
                        <EventCard
                            item={{
                                ...item,
                                startDate: item.startTime,
                                endDate: item.endTime,
                                campus: item.campusName,
                                date: item.startTime
                            } as any}
                            onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
                            onEdit={handleEditEvent}
                            onDelete={handleDeleteEvent}
                        />
                    </View>
                )}
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} tintColor="#2596be" />}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="py-4" color="#2596be" /> : null}
                ListEmptyComponent={
                    <View className="items-center mt-10">
                        <Calendar size={40} color="#ccc" />
                        <Text className="text-gray-400 mt-2">Nenhum evento encontrado.</Text>
                    </View>
                }
            />

            <CreateEditEventModal
                visible={isCreateEditModalVisible}
                onClose={() => setIsCreateEditModalVisible(false)}
                mode={modalMode}
                eventId={selectedEventId}
            />
            <DeleteEventModal
                visible={isDeleteModalVisible}
                onClose={() => setIsDeleteModalVisible(false)}
                eventId={selectedEventId}
                onSuccess={() => setSelectedEventId(undefined)}
            />
        </SafeAreaView >
    );
};
