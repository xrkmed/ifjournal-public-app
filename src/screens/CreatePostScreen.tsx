import { useNavigation } from '@react-navigation/native';
import { Ghost, Hash, Image as ImageIcon, InfoIcon, MessageCircleMore, MessageCirclePlus, ShieldAlert, Tag, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreatePost } from '../hooks/useCommunity';

export const CreatePostScreen: React.FC = () => {
    const navigation = useNavigation();
    const [content, setContent] = useState('');
    const [currentTag, setCurrentTag] = useState('');

    // Logic to manage tags from input
    // The previous code had `tags` variable computed from `currentTag`.
    // I will keep that logic but might need to refactor slightly if I replace the whole component or just the top part.
    // The instruction says "Replace handlePost". I will target the top part to inject hook and update handlePost.

    const tags =
        currentTag.split(',')
            .filter(tag => tag.trim() !== '')
            .filter((tag, index, self) => self.indexOf(tag) === index)
            .slice(0, 3);

    const [allowComments, setAllowComments] = useState(true);
    const [isAnonymous, setIsAnonymous] = useState(false);

    const { mutate: createPost, isPending } = useCreatePost();

    const getContentColor = (length: number) => {
        if (length >= 256) return 'text-red-500';
        if (length >= 200) return 'text-orange-500';
        return 'text-green-500';
    };

    const getTextInputColor = (length: number) => {
        if (length >= 257) return 'bg-red-200 border-red-500 border-2 text-red-800 font-semibold';
        return "";
    };

    const handlePost = () => {
        if (!content.trim()) {
            Alert.alert('Campos obrigatórios', 'Por favor, preencha o conteúdo.');
            return;
        }

        createPost({
            content,
            isAnonymous,
            tags
        }, {
            onSuccess: () => {
                Alert.alert('Sucesso', 'Postagem criada com sucesso!', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            },
            onError: (error) => {
                console.error(error);
                Alert.alert('Erro', 'Falha ao criar postagem.');
            }
        });
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-4 py-2 flex-row items-center justify-between border-b border-gray-100">
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text className={`font-bold text-md text-red-500`}>
                        Voltar
                    </Text>
                </TouchableOpacity>
                <MessageCirclePlus size={24} color="#333" />
                <TouchableOpacity onPress={handlePost} disabled={!content}>
                    <Text className={`font-bold ${content && content.length > 0 && content.length <= 256 ? 'text-primary' : 'text-gray-300'}`}>
                        Postar
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 p-5">
                <View className="flex flex-row gap-x-2 justify-center items-center">
                    <MessageCircleMore size={16} color="#333" />
                    <Text className="text-md font-bold text-gray-500 mb-1">No que está pensando?</Text>
                </View>
                <TextInput
                    className={`text-base p-2 rounded-2xl text-gray-900 h-32 mb-6 border border-gray-200 focus:border-slate-700 focus:ring-slate-700 focus:ring-1 focus:outline-none focus:placeholder-transparent leading-snug tracking-wider ${getTextInputColor(content.length)}`}
                    placeholder="Digite aqui..."
                    value={content.length > 256 ? content.substring(0, 256) : content}
                    onChangeText={(text) => {
                        setContent(text);
                    }}
                    multiline
                    textAlignVertical="top"
                    scrollEnabled={true}
                />
                <View className='flex-row self-end items-center'>
                    <Text className="text-sm font-bold text-gray-500 mb-2">Caracteres disponiveis: </Text>
                    <Text className={`text-sm font-bold mb-2 ${getContentColor(content.length)}`}>{256 - content.length}</Text>
                </View>

                <TouchableOpacity className="flex-row items-center justify-center p-4 border border-dashed border-gray-300 rounded-xl bg-gray-50 mb-6">
                    <ImageIcon size={24} color="#666" />
                    <Text className="ml-2 text-gray-600 font-medium">Anexar imagem na publicação</Text>
                </TouchableOpacity>

                <View className='w-full h-px bg-gray-200 my-6' />

                <View className="mb-6">
                    <View className='flex flex-row justify-between'>
                        <View className='flex flex-row items-center self-start gap-x-2 relative'>
                            <Hash size={16} color="#999" />
                            <Text className="text-sm font-bold text-gray-500">Tags</Text>
                            <TouchableOpacity onPress={() => Alert.alert('Tags', 'Tags ajudam a categorizar sua postagem para que outros alunos encontrem facilmente. Use palavras-chave curtas e relevantes.')}>
                                <InfoIcon size={16} color="#2596be" />
                            </TouchableOpacity>
                        </View>
                        <Text className={`text-sm font-bold text-gray-500 mb-2 ${tags.length >= 3 ? 'text-red-500' : tags.length === 2 ? 'text-orange-500' : 'text-green-500'}`}>{3 - tags.length} tags restantes</Text>
                    </View>
                    <View className="flex-row items-center border border-gray-200 rounded-xl px-3 bg-gray-50 mb-3">
                        <TextInput
                            className="flex-1 ml-2 py-3"
                            placeholder="Adicione tags separando-as por vírgula"
                            value={currentTag}
                            onChangeText={(text) => {
                                // nao permitir espacos ou pontos e cada tag deve
                                setCurrentTag(
                                    text.replace(/\s|\./g, '').split(',').map(tag => tag.substring(0, 6)).join(',')
                                );
                            }}
                            // se tiver mais de 3 tags, nao permitir mais tags
                            editable={currentTag.replace(/\s|\./g, '').split(',').length < 4}
                        />
                    </View>
                    <View className="flex-row flex-wrap gap-2">
                        {tags.length >= 1 && tags.map(tag => (
                            <TouchableOpacity
                                key={tag}
                                onPress={() => setCurrentTag(tags.filter(t => t !== tag).join(','))}
                                className="bg-slate-800/95 border border-slate-800 px-3 py-1 rounded-full flex-row items-center gap-x-2"
                            >
                                <Tag size={16} color="white" />
                                <Text className="text-slate-100 text-sm font-medium">{tag}</Text>
                                <X size={14} color="red" />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View className="border-t border-gray-100 pt-4">
                    <View className="flex-row justify-between items-center mb-4">
                        <View className='flex flex-row gap-x-2 items-center'>
                            <MessageCirclePlus size={32} color="#666" />
                            <View>
                                <Text className="text-base font-bold text-gray-800">Comentários</Text>
                                <Text className="text-xs text-gray-400">Outras pessoas poderão comentar</Text>
                            </View>
                        </View>
                        <Switch
                            value={allowComments}
                            onValueChange={setAllowComments}
                            trackColor={{ false: '#e2e8f0', true: '#2596be' }}
                        />
                    </View>

                    <View className="flex-row justify-between items-center">
                        <View className='flex flex-row gap-x-2 items-center'>
                            <Ghost size={32} color="#666" />
                            <View>
                                <Text className="text-base font-bold text-gray-800">Anônimo</Text>
                                <Text className="text-xs text-gray-400">Seu nome não será exibido na publicação</Text>
                            </View>
                        </View>
                        <Switch
                            value={isAnonymous}
                            onValueChange={setIsAnonymous}
                            trackColor={{ false: '#e2e8f0', true: '#64748b' }}
                        />
                    </View>
                </View>
                <View className='flex flex-col justify-start items-center mt-4 pl-4'>
                    <View className='flex flex-row gap-x-2 items-center'>
                        <View className='w-8 h-8 bg-gray-500/20 rounded-full overflow-hidden items-center justify-center'>
                            <ShieldAlert size={20} color="#666" />
                        </View>
                        <Text className='text-sm font-normal text-start text-gray-500'>
                            Suas postagens serão visíveis apenas para os alunos do seu Campus.
                        </Text>
                    </View>
                </View>
                <View className='flex flex-row justify-end items-center mt-12 flex-1'>
                    <TouchableOpacity onPress={handlePost} disabled={!content} className='px-8 py-2 bg-primary disabled:bg-gray-300 rounded-full shadow'>
                        <Text className={`font-bold text-md ${content && content.length > 0 && content.length <= 256 ? 'text-white' : 'text-gray-400'}`}>
                            Postar
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
