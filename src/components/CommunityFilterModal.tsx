import { Check, Clock, Dot, Filter, Flame, Tag, ThumbsUp, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCommunityTrending } from '../hooks/useCommunity';

export interface CommunityFilterState {
    tags: string[];
    currentFilteredTag: string;
    sortBy: 'recent' | 'likes' | 'trending';
    dateRange: 'all' | 'today' | 'week' | 'month';
}

interface CommunityFilterModalProps {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: CommunityFilterState) => void;
    initialFilters: CommunityFilterState;
}


export const CommunityFilterModal: React.FC<CommunityFilterModalProps> = ({
    visible,
    onClose,
    onApply,
    initialFilters,
}) => {
    const [currentFilteredTag, setCurrentFilteredTag] = useState<string>(initialFilters.currentFilteredTag);
    const [sortBy, setSortBy] = useState<'recent' | 'likes' | 'trending'>(initialFilters.sortBy);
    const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>(initialFilters.dateRange);
    const tags =
        currentFilteredTag.split(',')
            .filter(tag => tag.trim() !== '')
            .filter((tag, index, self) => self.indexOf(tag) === index)
            .slice(0, 10);

    const handleApply = () => {
        onApply({
            tags: currentFilteredTag.split(','),
            currentFilteredTag,
            sortBy,
            dateRange
        });
        onClose();
    };

    const handleTagSelect = (tag: string) => {
        if (currentFilteredTag.includes(',' + tag)) {
            setCurrentFilteredTag(currentFilteredTag.replace(',' + tag, ''));
        } else if (currentFilteredTag.includes(tag)) {
            setCurrentFilteredTag(currentFilteredTag.replace(tag, ''));
        } else {
            setCurrentFilteredTag(currentFilteredTag.length > 0 ? currentFilteredTag + ',' + tag : tag);
        }
    };

    const translate = (sortBy: 'recent' | 'likes' | 'trending') => {
        switch (sortBy) {
            case 'recent':
                return 'Recentes';
            case 'likes':
                return 'Mais curtidos';
            case 'trending':
                return 'Em alta';
        }
    };

    const { data: trendingTags = [] } = useCommunityTrending();

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white rounded-t-3xl h-[80%]">
                    <View className="flex-row justify-between items-center p-5 border-b border-gray-100">
                        <View className='flex flex-row items-center gap-x-2'>
                            <Filter size={24} color="#333" />
                            <Text className="text-xl font-bold text-gray-900">Filtrar e Ordenar</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} className="p-1">
                            <X size={24} color="#333" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView className="flex-1 p-5">
                        {/* Sort By Section */}
                        <View className='flex flex-row justify-between items-center my-3'>
                            <View className='flex flex-row gap-x-2 items-center'>
                                <Text className="text-base font-bold text-gray-800">Ordenar por:</Text>
                                <Text className="text-md font-normal text-gray-800">{translate(sortBy)}</Text>
                            </View>
                            <View className="flex-row gap-3">
                                <TouchableOpacity
                                    onPress={() => setSortBy('recent')}
                                >
                                    <Clock size={20} color={sortBy === 'recent' ? '#2596be' : '#666'} />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => setSortBy('likes')}
                                >
                                    <ThumbsUp size={20} color={sortBy === 'likes' ? '#2596be' : '#666'} />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => setSortBy('trending')}
                                >
                                    <Flame size={20} color={sortBy === 'trending' ? '#2596be' : '#666'} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Date Range Section */}
                        <Text className="text-base font-bold text-gray-800 mb-3">Data de publicação</Text>
                        <View className="flex-row flex-wrap gap-2 mb-6">
                            {[
                                { label: 'Qualquer data', value: 'all' },
                                { label: 'Hoje', value: 'today' },
                                { label: 'Esta semana', value: 'week' },
                                { label: 'Este mês', value: 'month' }
                            ].map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    className={`px-4 py-2 rounded-full border ${dateRange === option.value ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
                                    onPress={() => setDateRange(option.value as any)}
                                >
                                    <Text className={`font-medium ${dateRange === option.value ? 'text-white' : 'text-gray-600'}`}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Tags Section */}
                        <View className="flex-row items-center gap-2 mb-3">
                            <Tag size={18} color="#333" />
                            <Text className="text-base font-bold text-gray-800">Filtrar por Tags</Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2 w-full">
                            <View className="flex-row items-center border border-gray-200 rounded-xl px-3 w-full">
                                <Dot size={18} color="#999" />
                                <TextInput
                                    className="flex-1 ml-2 py-3 w-full"
                                    placeholder="Digite até 3 tags"
                                    value={currentFilteredTag}
                                    onChangeText={(text) => {
                                        setCurrentFilteredTag(
                                            text.replace(/\s|\./g, '').split(',').map(tag => tag.substring(0, 6)).join(',')
                                        );
                                    }}
                                    editable={currentFilteredTag?.replace(/\s|\./g, '').split(',').length < 4}
                                />
                            </View>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                            {tags.length >= 1 && tags.map(tag => (
                                <TouchableOpacity
                                    key={tag}
                                    onPress={() => setCurrentFilteredTag(tags.filter(t => t !== tag).join(','))}
                                    className="bg-slate-800/95 border border-slate-800 px-3 py-1 rounded-full flex-row items-center gap-x-2"
                                >
                                    <Tag size={16} color="white" />
                                    <Text className="text-slate-100 text-sm font-medium">{tag}</Text>
                                    <X size={14} color="red" />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View className="flex-col items-start gap-2">
                            <View className='flex flex-row items-center gap-x-2 mt-1'>
                                <Flame size={18} color="#333" />
                                <Text className="text-base font-bold text-gray-800">Em alta:</Text>
                            </View>
                            <View className="flex-row flex-1 flex-wrap items-center gap-2">
                                {
                                    trendingTags
                                        .filter((tag) => !tags.includes(tag.name))
                                        .slice(0, Math.max(0, 10 - tags.length))
                                        .map((tag) => (
                                            <TouchableOpacity
                                                key={tag.id}
                                                className={`flex gap-x-2 flex-row items-center px-4 py-2 rounded-full border border-gray-200 ${currentFilteredTag.includes(tag.name) ? 'bg-primary/50 text-primary' : tags.length >= 10 ? 'bg-red-400/50 text-gray-600' : 'text-gray-600'}`}
                                                onPress={() => handleTagSelect(tag.name)}
                                            >
                                                {
                                                    currentFilteredTag.includes(tag.name) ? (
                                                        <Check size={16} color="green" />
                                                    ) : (
                                                        <Tag size={16} color="#333" />
                                                    )
                                                }
                                                <Text className="font-medium text-sm">{tag.name}</Text>
                                            </TouchableOpacity>
                                        ))
                                }
                            </View>

                        </View>
                    </ScrollView>

                    <View className="p-5 border-t border-gray-100 bg-white shadow-lg">
                        <TouchableOpacity
                            className="bg-primary py-4 rounded-xl items-center"
                            onPress={handleApply}
                        >
                            <Text className="text-white font-bold text-lg">Aplicar Filtros</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};
