export interface AuthResponse {
    accessToken: string;
    refreshToken?: string;
    isRegistered?: boolean;
    googleSubjectId?: string;
    email?: string;
    idToken?: string;
    policies?: string[];
    profile?: import('./api.types').UserProfile;
}

export interface NewsItem {
    id: string;
    title: string;
    summary: string;
    areaName: string;
    publishedAt: string;
    viewCount: number;
    campusName: string;
    likesCount: number;
    commentsCount: number;
    isGlobal: boolean;
    userReaction: 'like' | null;
}

export interface CommunityPost {
    id: string;
    content: string;
    imageUrl: string;
    authorName: string;
    authorPhoto: string;
    authorCourse: string;
    isAnonymous: boolean;
    likeCount: number;
    commentCount: number;
    publishedAt: string;
    tags: string[];
    allowComments: boolean;
    userReaction: 'like' | null;
}

export interface EventItem {
    id: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    isActive: boolean;
    campusName: string;
    authorEvent: string;
    authorPhotoUrl?: string;
    location: string;
    imageUrl?: string;
    subscriberCount: number;
    isUserSubscribed?: boolean;
}

export interface EventsResponse {
    items: EventItem[];
    totalCount: number;
    page: number;
    pageSize: number;
}

export interface UserProfile {
    id: string;
    fullName: string;
    email: string;
    bio?: string;
    photoUrl?: string;
    courseName?: string;
    campusName?: string;
    course?: import('./api.types').SimpleCourseDto;
    campus?: import('./api.types').SimpleCampusDto;
}

export interface SimpleInstitutionDto {
    id: number;
    name: string;
}

export interface SimpleCampusDto {
    id: number;
    name: string;
    institutionId: number;
}

export interface SimpleCourseDto {
    id: number;
    name: string;
    campusId: number;
}

export interface InviteVerifyResponse {
    institution: SimpleInstitutionDto;
    campuses: SimpleCampusDto[];
    courses: SimpleCourseDto[];
}

export interface CommunityPostDto {
    id: string;
    content: string;
    imageUrl?: string;
    isAnonymous: boolean;
    authorName: string;
    authorPhoto?: string;
    authorCourse?: string;
    publishedAt: string;
    likeCount: number;
    commentCount: number;
    tags: string[];
    allowComments: boolean;
    userReaction: 'like' | null;
}

export interface PostCommunityCommentDto {
    id: string;
    content: string;
    fullName: string;
    profilePhoto?: string;
    timeCreation: string;
}

export interface NewsDetailDto {
    id: string;
    title: string;
    content: string;
    publishedAt: string;
    viewCount: number;
    campusName: string;
    createdBy: string;
    createdByPhotoUrl: string;
    likesCount: number;
    commentsCount: number;
    isGlobal: boolean;
    userReaction: 'like' | null;
    areaId: number;
    areaName: string;
}

export interface NewCommentDto {
    id: string;
    content: string;
    fullName: string;
    profilePhoto?: string;
    timeCreation: string;
}

export interface NewsCategory {
    id: number;
    name: string;
}

export interface NewsCategoriesResponse {
    items: NewsCategory[];
}
export interface TrendingTag {
    id: number;
    name: string;
}

export interface TrendingTagsResponse {
    items: TrendingTag[];
}
