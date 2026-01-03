import { Check, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface FilterModalProps {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: FilterState) => void;
    initialFilters: FilterState;
}

export interface FilterState {
    topics: string[];
    dateRange: 'all' | 'today' | 'week' | 'month';
}

export const FilterModal: React.FC<FilterModalProps> = ({ visible, onClose, onApply, initialFilters }) => {
    const [filters, setFilters] = useState<FilterState>(initialFilters);

    const toggleTopic = (topic: string) => {
        setFilters(prev => {
            const exists = prev.topics.includes(topic);
            if (exists) {
                return { ...prev, topics: prev.topics.filter(t => t !== topic) };
            }
            return { ...prev, topics: [...prev.topics, topic] };
        });
    };

    const handleApply = () => {
        onApply(filters);
        onClose();
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-end bg-black/50">
                <View className="bg-white rounded-t-3xl h-[80%] w-full p-6">
                    <View className="flex-row justify-between items-center mb-6">
                        <Text className="text-xl font-bold text-gray-900">Filtrar</Text>
                        <TouchableOpacity onPress={onClose} className="p-2 bg-gray-100 rounded-full">
                            <X size={20} color="#333" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                        {/* Date Range */}
                        <Text className="text-base font-bold text-gray-800 mb-3">Data</Text>
                        <View className="space-y-2 mb-6">
                            {[
                                { id: 'all', label: 'Todas as datas' },
                                { id: 'today', label: 'Hoje' },
                                { id: 'week', label: 'Esta semana' },
                                { id: 'month', label: 'Este mês' },
                            ].map((option) => (
                                <TouchableOpacity
                                    key={option.id}
                                    onPress={() => setFilters({ ...filters, dateRange: option.id as any })}
                                    className="flex-row items-center justify-between py-3 border-b border-gray-50"
                                >
                                    <Text className={`text-base ${filters.dateRange === option.id ? 'text-primary font-bold' : 'text-gray-600'}`}>
                                        {option.label}
                                    </Text>
                                    {filters.dateRange === option.id && <Check size={18} color="#2596be" />}
                                </TouchableOpacity>
                            ))}
                        </View>

                    </ScrollView>

                    <TouchableOpacity
                        className="bg-primary w-full py-4 rounded-xl items-center mt-4"
                        onPress={handleApply}
                    >
                        <Text className="text-white font-bold text-lg">Aplicar Filtros</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};
