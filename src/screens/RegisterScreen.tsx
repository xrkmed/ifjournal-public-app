import { RouteProp, useRoute } from '@react-navigation/native';
import { Blend, Building2, Check, ChevronDown, ChevronLeft, Github, HandHeart, MapPin, Notebook, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { RootStackParamList } from '../types';
import { InviteVerifyResponse } from '../types/api.types';

type RegisterScreenRouteProp = RouteProp<RootStackParamList, 'Register'>;

export const RegisterScreen: React.FC = () => {
    const route = useRoute<RegisterScreenRouteProp>();
    const { completeRegistration } = useAuth();
    const { tokenId } = route.params || {};

    // Steps: 1 = Invite Code, 2 = Details
    const [step, setStep] = useState(1);

    // Step 1 State
    const [inviteCode, setInviteCode] = useState('');
    const [failCount, setFailCount] = useState(0);
    const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);

    // Step 2 Data
    const [inviteData, setInviteData] = useState<InviteVerifyResponse | null>(null);
    const [selectedCampusId, setSelectedCampusId] = useState<number | null>(null);
    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Modals Control
    const [isCampusModalVisible, setIsCampusModalVisible] = useState(false);
    const [isCourseModalVisible, setIsCourseModalVisible] = useState(false);

    useEffect(() => {
        if (!tokenId) {
            Alert.alert('Erro', 'Token de registro inválido. Tente fazer login novamente.');
        }
    }, [tokenId]);

    const handleVerifyInvite = async () => {
        if (lockoutUntil) {
            if (Date.now() < lockoutUntil) {
                const secondsLeft = Math.ceil((lockoutUntil - Date.now()) / 1000);
                Alert.alert('Bloqueado', `Muitas tentativas. Tente novamente em ${secondsLeft} segundos.`);
                return;
            } else {
                setLockoutUntil(null);
                setFailCount(0);
            }
        }

        if (inviteCode.length < 6) {
            Alert.alert('Erro', 'O código deve ter 6 caracteres.');
            return;
        }

        setIsVerifying(true);
        try {
            console.log('Verifying invite code...');
            const response = await api.post<InviteVerifyResponse>('/auth/invite/verify', {
                InviteCode: inviteCode,
                IdToken: tokenId
            });

            console.log('Invite Verified:', response.data);
            setInviteData(response.data);
            setStep(2);
        } catch (error: any) {
            console.error('Invite verification failed:', error);
            const newFailCount = failCount + 1;
            setFailCount(newFailCount);

            if (newFailCount >= 3) {
                const lockoutTime = Date.now() + 60 * 1000;
                setLockoutUntil(lockoutTime);
                Alert.alert('Bloqueado', 'Você errou o código 3 vezes. Aguarde 1 minuto para tentar novamente.');
            } else {
                Alert.alert('Erro', 'Código de convite inválido ou expirado.');
            }
        } finally {
            setIsVerifying(false);
        }
    };

    const handleRegister = async () => {
        if (!selectedCampusId || !selectedCourseId) {
            Alert.alert('Erro', 'Por favor, preencha todos os campos.');
            return;
        }

        setIsSubmitting(true);
        try {
            await completeRegistration({
                idToken: tokenId,
                inviteCode,
                institutionId: inviteData?.institution.id,
                campusId: selectedCampusId,
                courseId: selectedCourseId
            });
            Alert.alert('Sucesso', 'Cadastro concluído!');
        } catch (error: any) {
            console.error(error);
            Alert.alert('Erro', error.message || 'Falha ao completar cadastro.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const availableCourses = inviteData?.courses.filter(c => c.campusId === selectedCampusId) || [];

    // Get Selected Names for Display
    const selectedCampusName = inviteData?.campuses.find(c => c.id === selectedCampusId)?.name;
    const selectedCourseName = availableCourses.find(c => c.id === selectedCourseId)?.name;

    const renderCodeInput = () => {
        return (
            <View className="mb-8 relative">
                <View className="flex-row justify-between mb-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => {
                        const char = inviteCode[index] || '';
                        const isFocused = inviteCode.length === index;
                        return (
                            <View
                                key={index}
                                className={`w-12 h-14 border-2 rounded-lg flex items-center justify-center bg-gray-50
                                    ${isFocused ? 'border-primary' : 'border-gray-200'}
                                    ${char ? 'bg-white' : ''}
                                `}
                            >
                                <Text className="text-2xl font-bold text-gray-800">
                                    {char.toUpperCase()}
                                </Text>
                            </View>
                        );
                    })}
                </View>
                <TextInput
                    className="absolute inset-0 w-full h-full opacity-0"
                    value={inviteCode}
                    onChangeText={(text) => setInviteCode(text.toUpperCase())}
                    maxLength={6}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    keyboardType="visible-password"
                />
            </View>
        );
    };

    // Reusable Modal Component
    const SelectionModal = ({ visible, onClose, title, data, onSelect, selectedId }: any) => (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View className="flex-1 justify-end bg-black/50">
                    <TouchableWithoutFeedback>
                        <View className="bg-white rounded-t-3xl h-[60%] flex w-full">
                            <View className="p-4 border-b border-gray-100 flex-row justify-between items-center">
                                <Text className="text-lg font-bold text-gray-800">{title}</Text>
                                <TouchableOpacity onPress={onClose} className="p-2 bg-gray-100 rounded-full">
                                    <X size={20} color="#6b7280" />
                                </TouchableOpacity>
                            </View>
                            <ScrollView contentContainerStyle={{ padding: 16 }}>
                                {data.length === 0 ? (
                                    <Text className="text-gray-400 text-center mt-8">Nenhuma opção disponível</Text>
                                ) : (
                                    data.map((item: any) => (
                                        <TouchableOpacity
                                            key={item.id}
                                            onPress={() => onSelect(item)}
                                            className={`p-4 mb-3 rounded-xl border flex-row justify-between items-center ${selectedId === item.id
                                                ? 'bg-blue-50 border-primary'
                                                : 'bg-white border-gray-100'
                                                }`}
                                        >
                                            <Text className={`text-base font-medium flex-1 ${selectedId === item.id ? 'text-primary' : 'text-gray-700'
                                                }`}>
                                                {item.name}
                                            </Text>
                                            {selectedId === item.id && (
                                                <View className="bg-primary/10 p-1 rounded-full">
                                                    <Check size={16} color="#2596be" />
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    ))
                                )}
                            </ScrollView>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: step === 1 ? 'center' : 'flex-start' }}>

                {step === 1 ? (
                    <View className="items-center w-full">
                        <Text className="text-3xl font-bold text-gray-900 mb-2 text-center">
                            Código de Convite
                        </Text>
                        <Text className="text-gray-500 mb-10 text-center px-4">
                            Insira o código de convite para se vincular a instituição e finalizar o seu cadastro.
                        </Text>

                        {/* Split Input */}
                        <View className="w-full">
                            {renderCodeInput()}
                        </View>

                        <TouchableOpacity
                            className={`w-full py-4 rounded-xl flex items-center justify-center shadow-sm ${isVerifying || (lockoutUntil && Date.now() < lockoutUntil) || inviteCode.length < 6
                                ? 'bg-gray-300'
                                : 'bg-primary'
                                }`}
                            onPress={handleVerifyInvite}
                            disabled={isVerifying || (lockoutUntil !== null && Date.now() < lockoutUntil) || inviteCode.length < 6}
                        >
                            <Text className="text-white font-bold text-lg">
                                {isVerifying ? 'Verificando...' : 'Verificar Código'}
                            </Text>
                        </TouchableOpacity>

                        {lockoutUntil && Date.now() < lockoutUntil && (
                            <Text className="text-red-500 text-center mt-4">
                                Aguarde alguns segundos para tentar novamente.
                            </Text>
                        )}
                    </View>
                ) : (
                    // Step 2 Content: Modern Layout with Modal Selectors
                    <View className="flex justify-center h-full">
                        <TouchableOpacity onPress={() => setStep(1)} className='absolute top-12 left-0'>
                            <ChevronLeft size={32} color="#6b7280" />
                        </TouchableOpacity>
                        {/* Header Section */}
                        <View className="items-center mb-12">
                            <View className="w-20 h-20 items-center justify-center mb-4">
                                <HandHeart size={40} color="#ef4444" />
                            </View>
                            <Text className="text-2xl font-bold text-gray-900">Que bom te ver por aqui!</Text>
                            <Text className="text-gray-500 text-center px-8 mt-1">
                                Confirme alguns dados de cadastro para finalizar seu cadastro
                            </Text>
                        </View>

                        <View className='flex flex-row justify-between items-center'>
                            <View className="flex-row flex-1 items-center">
                                <Building2 size={20} color="#6b7280" style={{ marginRight: 10 }} />
                                <Text className="flex-1 text-gray-700 font-medium text-lg">
                                    {inviteData?.institution.name}
                                </Text>
                            </View>
                            <Check size={20} color="#22c55e" />
                        </View>

                        <View className='flex flex-row gap-x-4 items-center mr-8 mb-6'>
                            <Blend size={20} color="#6b7280" />
                            <Text className="text-gray-400 text-left text-sm tracking-wider">A sua instituição é definida automaticamente.</Text>
                        </View>

                        {/* Campus Selection Trigger */}
                        <View className="mb-8">
                            <View className='flex flex-row gap-x-2 items-center mb-2'>
                                <MapPin size={20} color="#6b7280" />
                                <Text className="text-gray-700 font-semibold ml-1">Qual é o seu campus?</Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => setIsCampusModalVisible(true)}
                                className="flex-row items-center justify-between border-b-2 border-slate-500/50 rounded-2xl bg-white px-4 py-2"
                            >
                                <Text className={`text-base flex-1 tracking-wider ${selectedCampusId ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {selectedCampusName || 'Selecione o Campus'}
                                </Text>
                                <ChevronDown size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>

                        {/* Course Selection Trigger */}
                        <View className="mb-8">
                            <View className='flex flex-row gap-x-2 items-center mb-2'>
                                <Notebook size={20} color="#6b7280" />
                                <Text className="text-gray-700 font-semibold ml-1">Qual é o seu curso?</Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => {
                                    if (!selectedCampusId) {
                                        Alert.alert('Atenção', 'Selecione o campus primeiro.');
                                        return;
                                    }
                                    setIsCourseModalVisible(true);
                                }}
                                className={`flex-row items-center justify-between bg-white border-b-2 border-slate-500/50 rounded-2xl px-4 py-4 ${!selectedCampusId ? 'opacity-50' : ''}`}
                                disabled={!selectedCampusId}
                            >
                                <Text className={`text-base flex-1 tracking-wider ${selectedCourseId ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {selectedCourseName || 'Selecione o Curso'}
                                </Text>
                                <ChevronDown size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>

                        <View className='mb-8 flex-row justify-center items-center gap-x-2 max-w-[90%] mx-auto'>
                            <Github size={20} color="#6b7280" style={{ marginRight: 10 }} />
                            <Text className="text-gray-400 text-left text-sm">Seu curso ou campus não aparecem aqui? Solicite a inclusão através do nosso GitHub.</Text>
                        </View>

                        <TouchableOpacity
                            className={`py-4 rounded-full flex items-center justify-center shadow-md ${isSubmitting ? 'bg-gray-300' : 'bg-primary'}`}
                            onPress={handleRegister}
                            disabled={isSubmitting}
                            style={{ elevation: 2 }}
                        >
                            <Text className="text-white font-bold text-lg">
                                {isSubmitting ? 'Finalizando...' : 'Concluir Cadastro'}
                            </Text>
                        </TouchableOpacity>

                        {/* Modals */}
                        <SelectionModal
                            visible={isCampusModalVisible}
                            onClose={() => setIsCampusModalVisible(false)}
                            title="Selecione o Campus"
                            data={inviteData?.campuses || []}
                            selectedId={selectedCampusId}
                            onSelect={(item: any) => {
                                setSelectedCampusId(item.id);
                                setSelectedCourseId(null); // Reset course
                                setIsCampusModalVisible(false);
                            }}
                        />

                        <SelectionModal
                            visible={isCourseModalVisible}
                            onClose={() => setIsCourseModalVisible(false)}
                            title="Selecione o Curso"
                            data={availableCourses}
                            selectedId={selectedCourseId}
                            onSelect={(item: any) => {
                                setSelectedCourseId(item.id);
                                setIsCourseModalVisible(false);
                            }}
                        />
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};
