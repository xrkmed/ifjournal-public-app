import { AlertTriangle } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from 'react-native';
import { useDeleteNews } from '../hooks/useNews';

interface DeleteNewsModalProps {
    visible: boolean;
    onClose: () => void;
    newsId?: string;
    onSuccess?: () => void;
}

export const DeleteNewsModal: React.FC<DeleteNewsModalProps> = ({ visible, onClose, newsId, onSuccess }) => {
    const deleteMutation = useDeleteNews();

    const handleConfirm = async () => {
        if (!newsId) return;
        try {
            await deleteMutation.mutateAsync(newsId);
            onSuccess?.();
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white rounded-t-3xl w-full p-6 pb-10 items-center">
                    <View className="bg-red-100 p-4 rounded-full mb-4">
                        <AlertTriangle size={32} color="#ef4444" />
                    </View>
                    <Text className="text-xl font-bold text-gray-900 mb-2 text-center">Excluir Notícia?</Text>
                    <Text className="text-gray-600 mb-6 text-center px-4">
                        Tem certeza que deseja excluir esta notícia? Esta ação não pode ser desfeita.
                    </Text>

                    <View className="flex-row gap-x-4">
                        <TouchableOpacity
                            onPress={onClose}
                            className="flex-1 py-3 bg-gray-100 rounded-xl items-center"
                        >
                            <Text className="text-gray-700 font-bold">Cancelar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleConfirm}
                            disabled={deleteMutation.isPending}
                            className="flex-1 py-3 bg-red-500 rounded-xl items-center"
                        >
                            {deleteMutation.isPending ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text className="text-white font-bold">Excluir</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};
