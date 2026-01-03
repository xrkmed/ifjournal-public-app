import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import { Calendar, FileText, Image as ImageIcon, MapPin, Trash2, Type, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCreateEvent, useEventDetail, useUpdateEvent } from '../hooks/useEvents';

interface CreateEditEventModalProps {
    visible: boolean;
    onClose: () => void;
    mode: 'create' | 'edit';
    eventId?: string;
}

export const CreateEditEventModal: React.FC<CreateEditEventModalProps> = ({ visible, onClose, mode, eventId }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [startTime, setStartTime] = useState(new Date());
    const [endTime, setEndTime] = useState(new Date());
    const [image, setImage] = useState<string | null>(null);

    // Pickers state
    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');

    const { data: eventDetail, isLoading: isLoadingDetail } = useEventDetail(eventId || '');
    const createMutation = useCreateEvent();
    const updateMutation = useUpdateEvent();

    useEffect(() => {
        if (mode === 'edit' && eventDetail) {
            setTitle(eventDetail.title);
            setDescription(eventDetail.description);
            setLocation(eventDetail.location);
            setStartTime(new Date(eventDetail.startTime));
            setEndTime(new Date(eventDetail.endTime));
            setImage(eventDetail.imageUrl || null);
        } else if (mode === 'create') {
            setTitle('');
            setDescription('');
            setLocation('');
            setStartTime(new Date());
            setEndTime(new Date(new Date().getTime() + 60 * 60 * 1000)); // +1 hour default
            setImage(null);
        }
    }, [mode, eventDetail, visible]);

    const handleSave = async () => {
        if (!title || !description || !location) {
            Alert.alert('Erro', 'Preencha todos os campos');
            return;
        }

        try {
            const payload = {
                title,
                description,
                location,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                imageBase64: image && image.startsWith('data:image') ? image : undefined
            };

            if (mode === 'create') {
                await createMutation.mutateAsync(payload);
            } else if (mode === 'edit' && eventId) {
                await updateMutation.mutateAsync({
                    id: eventId,
                    ...payload
                });
            }
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDateChange = (event: any, selectedDate?: Date, isStart: boolean = true) => {
        const currentDate = selectedDate || (isStart ? startTime : endTime);
        // On Android, dismissing the picker returns undefined date but we need to hide picker
        if (Platform.OS === 'android') {
            if (isStart) setShowStartPicker(false);
            else setShowEndPicker(false);
        }

        if (selectedDate) {
            if (isStart) {
                setStartTime(currentDate);
                // If picker was datetime or checks are simple, handling logic here
            } else {
                setEndTime(currentDate);
            }
        }
    };

    const openDatePicker = (isStart: boolean, mode: 'date' | 'time') => {
        setPickerMode(mode);
        if (isStart) {
            setShowStartPicker(true);
        } else {
            setShowEndPicker(true);
        }
    };

    const isLoading = createMutation.isPending || updateMutation.isPending || (mode === 'edit' && isLoadingDetail);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            const base64 = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
            setImage(base64);
        }
    };

    const removeImage = () => {
        setImage(null);
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white rounded-t-3xl h-[90%] w-full p-6">
                    <View className="flex-row justify-between items-center mb-6">
                        <Text className="text-2xl font-bold text-gray-900">
                            {mode === 'create' ? 'Novo Evento' : 'Editar Evento'}
                        </Text>
                        <TouchableOpacity onPress={onClose} className="p-2 bg-gray-100 rounded-full">
                            <X size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    {isLoading && mode === 'edit' && !eventDetail ? (
                        <View className="flex-1 justify-center items-center">
                            <ActivityIndicator size="large" color="#2596be" />
                        </View>
                    ) : (
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View className="mb-4">
                                <Text className="text-gray-700 font-semibold mb-2"><Text className='text-red-500 font-bold'>*</Text> Título</Text>
                                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                                    <Type size={20} color="#999" />
                                    <TextInput
                                        className="flex-1 ml-3 py-4 text-gray-800"
                                        placeholder="Nome do evento"
                                        value={title}
                                        onChangeText={setTitle}
                                    />
                                </View>
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-700 font-semibold mb-2">Banner</Text>
                                {image ? (
                                    <View className="relative rounded-xl overflow-hidden border border-gray-200">
                                        <Image source={{ uri: image }} className="w-full h-48 bg-gray-100 object-cover" />
                                        <TouchableOpacity
                                            onPress={removeImage}
                                            className="absolute top-2 right-2 bg-white/80 p-2 rounded-full"
                                        >
                                            <Trash2 size={20} color="#ef4444" />
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        onPress={pickImage}
                                        className="h-32 bg-gray-50 border border-gray-200 border-dashed rounded-xl justify-center items-center"
                                    >
                                        <ImageIcon size={32} color="#999" />
                                        <Text className="text-gray-500 mt-2 font-medium">Adicionar Imagem</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-700 font-semibold mb-2"><Text className='text-red-500 font-bold'>*</Text> Descrição</Text>
                                <View className="flex-row items-start bg-gray-50 border border-gray-200 rounded-xl px-4 py-2">
                                    <FileText size={20} color="#999" className="mt-2" />
                                    <TextInput
                                        className="flex-1 ml-3 text-gray-800 h-24"
                                        placeholder="Detalhes do evento..."
                                        value={description}
                                        onChangeText={setDescription}
                                        multiline
                                        textAlignVertical="top"
                                    />
                                </View>
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-700 font-semibold"><Text className='text-red-500 font-bold'>*</Text> Local</Text>
                                <Text className="text-gray-600 mb-2 text-start text-sm leading-snug">
                                    Informe a sala, auditório, bar XYZ, etc.
                                </Text>
                                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                                    <MapPin size={20} color="#999" />
                                    <TextInput
                                        className="flex-1 ml-3 py-4 text-gray-800"
                                        placeholder="Onde será o evento?"
                                        value={location}
                                        onChangeText={setLocation}
                                    />
                                </View>
                            </View>

                            <View className="flex-row gap-x-4 mb-4">
                                <View className="flex-1">
                                    <Text className="text-gray-700 font-semibold mb-2">Início</Text>
                                    <TouchableOpacity
                                        onPress={() => openDatePicker(true, 'date')}
                                        className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-2"
                                    >
                                        <Calendar size={18} color="#666" />
                                        <Text className="ml-2 text-gray-800">{format(startTime, 'dd/MM/yyyy')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => openDatePicker(true, 'time')}
                                        className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
                                    >
                                        <Calendar size={18} color="#666" />
                                        <Text className="ml-2 text-gray-800">{format(startTime, 'HH:mm')}</Text>
                                    </TouchableOpacity>
                                </View>

                                <View className="flex-1">
                                    <Text className="text-gray-700 font-semibold mb-2">Fim</Text>
                                    <TouchableOpacity
                                        onPress={() => openDatePicker(false, 'date')}
                                        className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-2"
                                    >
                                        <Calendar size={18} color="#666" />
                                        <Text className="ml-2 text-gray-800">{format(endTime, 'dd/MM/yyyy')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => openDatePicker(false, 'time')}
                                        className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
                                    >
                                        <Calendar size={18} color="#666" />
                                        <Text className="ml-2 text-gray-800">{format(endTime, 'HH:mm')}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Render Pickers for Android/iOS */}
                            {showStartPicker && (
                                <DateTimePicker
                                    value={startTime}
                                    mode={pickerMode}
                                    is24Hour={true}
                                    display="default"
                                    onChange={(event, date) => handleDateChange(event, date, true)}
                                />
                            )}
                            {showEndPicker && (
                                <DateTimePicker
                                    value={endTime}
                                    mode={pickerMode}
                                    is24Hour={true}
                                    display="default"
                                    onChange={(event, date) => handleDateChange(event, date, false)}
                                />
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
                                        {mode === 'create' ? 'Criar Evento' : 'Salvar Alterações'}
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
