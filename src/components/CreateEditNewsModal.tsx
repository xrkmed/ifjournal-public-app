import { Check, FileText, Globe, Tag, Type, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCreateNews, useNewsCategories, useNewsDetail, useUpdateNews } from '../hooks/useNews';

interface CreateEditNewsModalProps {
    visible: boolean;
    onClose: () => void;
    mode: 'create' | 'edit';
    newsId?: string;
}

export const CreateEditNewsModal: React.FC<CreateEditNewsModalProps> = ({ visible, onClose, mode, newsId }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [areaId, setAreaId] = useState<number | null>(null);
    const [isGlobal, setIsGlobal] = useState(false);

    const { data: categories } = useNewsCategories();
    const { data: newsDetail, isLoading: isLoadingDetail } = useNewsDetail(newsId || '');

    const createMutation = useCreateNews();
    const updateMutation = useUpdateNews();

    useEffect(() => {
        if (mode === 'edit') {
            console.log(newsDetail || 'newsDetail is undefined');
            if (!newsDetail) return;
            console.log("Detalhes da noticia: ", newsDetail);

            setTitle(newsDetail.title);
            setContent(newsDetail.content);
            setIsGlobal(newsDetail.isGlobal);

            // Try to set areaId from newsDetail if available
            if (newsDetail.areaId) {
                setAreaId(newsDetail.areaId);
            } else if (newsDetail.areaName && categories) {
                // Fallback: match by name
                const category = categories.find(c => c.name === newsDetail.areaName);
                if (category) {
                    setAreaId(category.id);
                }
            }
        } else if (mode === 'create') {
            setTitle('');
            setContent('');
            setAreaId(null);
            setIsGlobal(false);
        }
    }, [mode, newsDetail, visible, categories]);

    const handleSave = async () => {
        if (!title || !content || !areaId) {
            return;
        }

        try {
            if (mode === 'create') {
                await createMutation.mutateAsync({
                    title,
                    content,
                    areaId,
                    isGlobal
                });
            } else if (mode === 'edit' && newsId) {
                await updateMutation.mutateAsync({
                    id: newsId,
                    title,
                    content,
                    areaId
                });
            }
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    const isLoading = createMutation.isPending || updateMutation.isPending || (mode === 'edit' && isLoadingDetail);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white rounded-t-3xl h-[85%] w-full p-6">
                    <View className="flex-row justify-between items-center mb-6">
                        <Text className="text-2xl font-bold text-gray-900">
                            {mode === 'create' ? 'Nova Notícia' : 'Editar Notícia'}
                        </Text>
                        <TouchableOpacity onPress={onClose} className="p-2 bg-gray-100 rounded-full">
                            <X size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    {isLoading && mode === 'edit' && !newsDetail ? (
                        <View className="flex-1 justify-center items-center">
                            <ActivityIndicator size="large" color="#2596be" />
                        </View>
                    ) : (
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View className="mb-4">
                                <Text className="text-gray-700 font-semibold mb-2">Título</Text>
                                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                                    <Type size={20} color="#999" />
                                    <TextInput
                                        className="flex-1 ml-3 py-4 text-gray-800"
                                        placeholder="Digite o título da notícia"
                                        value={title}
                                        onChangeText={setTitle}
                                    />
                                </View>
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-700 font-semibold mb-2">Conteúdo</Text>
                                <View className="flex-row items-start bg-gray-50 border border-gray-200 rounded-xl px-4 py-2">
                                    <FileText size={20} color="#999" className="mt-2" />
                                    <TextInput
                                        className="flex-1 ml-3 text-gray-800 h-32"
                                        placeholder="Conteúdo da notícia..."
                                        value={content}
                                        onChangeText={setContent}
                                        multiline
                                        textAlignVertical="top"
                                    />
                                </View>
                            </View>

                            <View className="mb-4">
                                <View className="flex-row items-center mb-2 gap-x-2">
                                    <Tag size={16} color="#4b5563" />
                                    <Text className="text-gray-700 font-semibold">Categoria</Text>
                                </View>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row pb-2">
                                    {categories?.map((cat) => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            onPress={() => setAreaId(cat.id)}
                                            className={`mr-3 px-4 py-2 rounded-full border flex-row items-center ${areaId === cat.id ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
                                        >
                                            {areaId === cat.id && <Check size={14} color="white" className="mr-2" />}
                                            <Text className={`${areaId === cat.id ? 'text-white' : 'text-gray-600'}`}>
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>

                            {mode === 'create' && (
                                <View className="mb-6 flex-row items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <View className="flex-row items-center gap-x-3">
                                        <View className="bg-blue-100 p-2 rounded-full">
                                            <Globe size={20} color="#2563eb" />
                                        </View>
                                        <View>
                                            <Text className="text-gray-900 font-semibold">Notícia Global</Text>
                                            <Text className="text-gray-500 text-xs">Visível para todos os campus</Text>
                                        </View>
                                    </View>
                                    <Switch
                                        value={isGlobal}
                                        onValueChange={setIsGlobal}
                                        trackColor={{ false: "#e0e0e0", true: "#bfdbfe" }}
                                        thumbColor={isGlobal ? "#2596be" : "#f4f3f4"}
                                    />
                                </View>
                            )}

                            <TouchableOpacity
                                onPress={handleSave}
                                disabled={isLoading}
                                className={`w-full py-4 rounded-xl items-center mb-6 shadow-sm ${isLoading ? 'bg-gray-300' : 'bg-primary'}`}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text className="text-white font-bold text-lg">
                                        {mode === 'create' ? 'Publicar Notícia' : 'Salvar Alterações'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    )}
                </View>
            </View>
        </Modal>
    );
};
