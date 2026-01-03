import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

export const useEvents = (params?: { expired?: boolean }) => {
    return useInfiniteQuery({
        queryKey: ['events', params?.expired],
        queryFn: async ({ pageParam = 1 }) => {
            const { data } = await api.get<import('../types/api.types').EventsResponse>('/events', {
                params: {
                    page: pageParam,
                    pageSize: 10,
                    expired: params?.expired
                }
            });
            return data;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            const nextParam = lastPage.page + 1;
            return (nextParam - 1) * lastPage.pageSize < lastPage.totalCount ? nextParam : undefined;
        }
    });
};

export const useEventDetail = (id: string) => {
    return useQuery({
        queryKey: ['event', id],
        queryFn: async () => {
            const { data } = await api.get<import('../types/api.types').EventItem>(`/events/${id}`);
            return data;
        },
        enabled: !!id
    });
};

export const useSubscribeEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const { data } = await api.post<{ isSubscribed: boolean }>(`/events/${id}/subscribe`);
            return data;
        },
        onSuccess: (data, id) => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
            queryClient.invalidateQueries({ queryKey: ['event', id] });
        }
    });
};

interface CreateEventDto {
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    location: string;
    imageBase64?: string;
}

interface UpdateEventDto {
    id: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    location: string;
    imageBase64?: string;
}

export const useCreateEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (eventData: CreateEventDto) => {
            const { data } = await api.post('/events', eventData);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
        }
    });
};

export const useUpdateEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (eventData: UpdateEventDto) => {
            const { id, ...dataToSend } = eventData;
            const { data } = await api.patch(`/events/${id}`, dataToSend);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
        }
    });
};

export const useDeleteEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/events/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
        }
    });
};
