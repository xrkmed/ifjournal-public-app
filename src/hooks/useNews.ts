import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { NewsItem } from '../types/api.types';

interface GetNewsResponse {
    items: NewsItem[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
}

interface NewsFilters {
    search?: string;
    category?: string;
    orderBy?: string;
    dateRange?: string;
}

export const useNewsFeed = (filters: NewsFilters = {}) => {
    return useInfiniteQuery({
        queryKey: ['news', filters],
        queryFn: async ({ pageParam = 1 }) => {
            const { data } = await api.get<GetNewsResponse>('/news', {
                params: {
                    page: pageParam,
                    pageSize: 10,
                    ...filters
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

export const useNewsCategories = () => {
    return useQuery({
        queryKey: ['newsCategories'],
        queryFn: async () => {
            const { data } = await api.get<{ items: { id: number; name: string }[] }>('/news/categories');
            return data.items;
        }
    });
};

export const useLikeNews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const { data } = await api.post<{ isLiked: boolean }>(`/news/${id}/like`);
            return data;
        },
        onSuccess: (_, id) => {
            // Invalidate or update query data
            queryClient.invalidateQueries({ queryKey: ['news'] });
            queryClient.invalidateQueries({ queryKey: ['newsDetail', id] });
        }
    });
};

export const useNewsDetail = (id: string) => {
    return useQuery({
        queryKey: ['newsDetail', id],
        queryFn: async () => {
            const { data } = await api.get<{ item: import('../types/api.types').NewsDetailDto }>(`/news/${id}`);
            return data.item;
        },
        enabled: !!id
    });
};

interface CreateNewsDto {
    title: string;
    content: string;
    areaId: number;
    isGlobal: boolean;
}

interface UpdateNewsDto {
    id: string;
    title: string;
    content: string;
    areaId: number;
}

export const useCreateNews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newsData: CreateNewsDto) => {
            const { data } = await api.post('/news', newsData);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['news'] });
        }
    });
};

export const useUpdateNews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newsData: UpdateNewsDto) => {
            const { id, ...dataToSend } = newsData;
            const { data } = await api.patch(`/news/${id}`, dataToSend);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['news'] });
        }
    });
};

export const useDeleteNews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/news/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['news'] });
        }
    });
};
