import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { NewCommentDto, NewsDetailDto } from '../types/api.types';

export const useNewsDetail = (newsId: string) => {
    const queryClient = useQueryClient();

    const { data: news, isLoading, error } = useQuery<NewsDetailDto>({
        queryKey: ['newsDetail', newsId],
        queryFn: async () => {
            const { data } = await api.get<{ item: NewsDetailDto }>(`/news/${newsId}`);
            return data.item;
        },
        enabled: !!newsId,
    });

    const {
        data: commentsData,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading: isLoadingComments,
        refetch: refetchComments
    } = useInfiniteQuery({
        queryKey: ['newsDetail-comments', newsId],
        queryFn: async ({ pageParam = 0 }) => {
            // Using skip/take logic
            const take = 10;
            const skip = pageParam;
            const { data } = await api.get<{ items: NewCommentDto[] }>(`/news/${newsId}/comments`, {
                params: {
                    skip,
                    take
                }
            });
            return {
                items: data.items,
                nextSkip: data.items.length === take ? skip + take : undefined
            };
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextSkip,
        enabled: !!newsId
    });

    const addCommentMutation = useMutation({
        mutationFn: async (content: string) => {
            await api.post(`/news/${newsId}/comment`, { content: content });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['newsDetail-comments', newsId] });
            queryClient.invalidateQueries({ queryKey: ['newsDetail', newsId] });
        }
    });

    return {
        news,
        isLoading,
        error,
        commentsData,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoadingComments,
        refetchComments,
        addComment: addCommentMutation.mutateAsync,
        isAddingComment: addCommentMutation.isPending
    };
};
