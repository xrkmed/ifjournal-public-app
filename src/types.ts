export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'alert' | 'success';
    read: boolean;
    timeCreation: string;
}


export interface Comment {
    id: string;
    postId: string;
    authorName: string;
    authorAvatar: string;
    content: string;
    timeCreation: string;
    likes: number;
    userLiked: boolean;
}

export interface Post {
    id: string;
    content: string;
    image?: string;
    tags: string[];
    authorName: string;
    authorAvatar?: string; // Optional if anonymous
    isAnonymous: boolean;
    timeCreation: string;
    likes: number;
    dislikes: number;
    userReaction: 'like' | 'dislike' | null;
    commentsCount: number;
    allowComments: boolean;
}

export type RootStackParamList = {
    MainTabs: undefined;
    NewsDetail: { newsId: string };
    EventDetail: { eventId: string };
    Notifications: undefined;
    PostDetail: { postId: string };
    CreatePost: undefined;
    Login: undefined;
    Register: { tokenId: string; email?: string; googleSubjectId?: string; };
};


export type MainTabParamList = {
    Home: undefined;
    Community: undefined;
    Events: undefined;
    Profile: undefined;
};
