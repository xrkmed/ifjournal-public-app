import { Flag, X } from 'lucide-react-native';
import React from 'react';
import { Modal, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

interface ReportModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (reason: string) => void;
}

const REPORT_REASONS = [
    'Conteúdo ofensivo ou discurso de ódio',
    'Assédio ou bullying',
    'Spam ou conteúdo enganoso',
    'Informação falsa',
    'Conteúdo sexual ou violento',
    'Outro motivo'
];

export const ReportModal: React.FC<ReportModalProps> = ({ visible, onClose, onSubmit }) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View className="flex-1 bg-black/50 justify-end">
                    <TouchableWithoutFeedback>
                        <View className="bg-white rounded-t-3xl p-6">
                            <View className="flex-row justify-between items-center mb-6">
                                <View className="flex-row items-center gap-2">
                                    <Flag size={24} color="#ef4444" />
                                    <Text className="text-xl font-bold text-gray-900">Denunciar Publicação</Text>
                                </View>
                                <TouchableOpacity onPress={onClose} className="p-1">
                                    <X size={24} color="#9ca3af" />
                                </TouchableOpacity>
                            </View>

                            <Text className="text-gray-500 mb-6">
                                Selecione o motivo que melhor descreve a violação das regras da comunidade.
                            </Text>

                            <View className="gap-3 mb-6">
                                {REPORT_REASONS.map((reason) => (
                                    <TouchableOpacity
                                        key={reason}
                                        className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex-row justify-between items-center active:bg-gray-100"
                                        onPress={() => onSubmit(reason)}
                                    >
                                        <Text className="text-gray-700 font-medium">{reason}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};
