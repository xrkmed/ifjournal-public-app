import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { CommunityPost, CommunityPostDto, PostCommunityCommentDto } from '../types/api.types';

interface GetPostsResponse {
    items: CommunityPost[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
}

interface CreatePostData {
    content: string;
    isAnonymous: boolean;
    tags: string[];
}

interface CommunityFilters {
    search?: string;
    tags?: string[];
    sortBy?: 'recent' | 'likes' | 'trending';
    dateRange?: 'all' | 'today' | 'week' | 'month';
}

export const useCommunityFeed = (filters: CommunityFilters = {}) => {
    return useInfiniteQuery({
        queryKey: ['community', filters],
        queryFn: async ({ pageParam = 1 }) => {
            const params = {
                page: pageParam,
                pageSize: 15,
                search: filters.search,
                tags: filters.tags?.join(','),
                sortBy: filters.sortBy,
                dateRange: filters.dateRange
            };
            console.log('Fetching community posts with params:', JSON.stringify(params, null, 2));

            const { data } = await api.get<GetPostsResponse>('/community/posts', {
                params,
                paramsSerializer: {
                    indexes: null // to handle arrays as tags[]=value&tags[]=value
                }
            });
            return data;
        },
        getNextPageParam: (lastPage) => {
            return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
        },
        initialPageParam: 1
    });
};

export const useCommunityTrending = () => {
    return useQuery({
        queryKey: ['communityTrending'],
        queryFn: async () => {
            const { data } = await api.get<{ items: { id: number; name: string }[] }>('/community/posts/trending');
            return data.items;
        }
    });
};

export const useCreatePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (postData: CreatePostData) => {
            const { data } = await api.post<CommunityPost>('/community/posts', postData);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['community'] });
        }
    });
};

export const useToggleLikePost = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await api.post(`/community/posts/${id}/like`);
            return id;
        },
        onSuccess: (id) => {
            queryClient.invalidateQueries({ queryKey: ['community'] });
            queryClient.invalidateQueries({ queryKey: ['post', id] });
        }
    })
}

export const usePostDetail = (postId: string) => {
    return useQuery({
        queryKey: ['post', postId],
        queryFn: async () => {
            console.log('postId', postId)
            // @ts-ignore
            const { data } = await api.get<{ item: CommunityPostDto }>(`/community/posts/${postId}`);
            console.log('data', data)
            return data.item;
        },
        enabled: !!postId
    });
};

export const usePostComments = (postId: string) => {
    return useInfiniteQuery({
        queryKey: ['post-comments', postId],
        queryFn: async ({ pageParam = 0 }) => {
            console.log('postId for comments', postId)
            // @ts-ignore
            const { data } = await api.get<{ items: PostCommunityCommentDto[] }>(`/community/posts/${postId}/comments`, {
                params: { skip: pageParam, take: 10 }
            });
            console.log('data for comments', data)
            return data.items;
        },
        getNextPageParam: (lastPage, allPages) => {
            return lastPage.length === 10 ? allPages.length * 10 : undefined;
        },
        initialPageParam: 0
    });
};

export const useCreateComment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
            const { data } = await api.post(`/community/posts/${postId}/comments`, { Content: content, PostId: postId });
            return data;
        },
        onSuccess: (_, { postId }) => {
            queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
            queryClient.invalidateQueries({ queryKey: ['post', postId] });
            queryClient.invalidateQueries({ queryKey: ['community'] });
        }
    });
};
