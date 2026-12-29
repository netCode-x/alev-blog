import service from '@/requestConfig/request';
import { unwrap, normalizePage } from '@/api/helper';

export interface PostCardVO {
    id: number;
    slug: string;
    title: string;
    summary: string;
    cover?: string | null;
    date: string;
    category?: string | null;
    tags: string[];
    views: number;
    readingTime: number;
    commentCount?: number;
    featured?: boolean;
    pinned?: boolean;
    authorName?: string | null;
    status?: string;
}

export interface PostDetailVO extends PostCardVO {
    content: string;
    categoryId?: number | null;
    tagIds?: number[];
}

export interface PageResult<T> {
    list: T[];
    total: number;
    page: number;
    pageSize: number;
}

export interface TagVO {
    id: number;
    name: string;
    slug: string;
    postCount: number;
}

export interface CategoryVO {
    id: number;
    slug: string;
    name: string;
    description?: string;
    icon?: string;
    sortOrder?: number;
}

export interface ProfileLinkVO {
    label: string;
    href: string;
    displayText?: string;
    scene?: string;
}

export interface ProfileVO {
    avatar?: string;
    title?: string;
    subtitle?: string;
    bio?: string;
    skills?: string[];
    links?: ProfileLinkVO[];
}

export const blogApi = {
    posts: async (params: {
        keyword?: string;
        tag?: string;
        page?: number;
        pageSize?: number;
    }) => {
        const raw = await unwrap<PageResult<PostCardVO>>(
            service.get<PageResult<PostCardVO>>('/blog/posts', { params }),
        );
        return normalizePage<PostCardVO>(raw);
    },

    postDetail: (slug: string) =>
        unwrap<PostDetailVO>(
            service.get<PostDetailVO>(`/blog/posts/${encodeURIComponent(slug)}`),
        ),

    increaseViews: (slug: string) =>
        unwrap<void>(
            service.post<void>(`/blog/posts/${encodeURIComponent(slug)}/views`),
        ),

    authorPicks: (limit = 4) =>
        unwrap<PostCardVO[]>(
            service.get<PostCardVO[]>('/blog/posts/picks/author', { params: { limit } }),
        ),

    randomPicks: (limit = 3) =>
        unwrap<PostCardVO[]>(
            service.get<PostCardVO[]>('/blog/posts/picks/random', { params: { limit } }),
        ),

    tags: () => unwrap<TagVO[]>(service.get<TagVO[]>('/blog/tags')),

    categories: () => unwrap<CategoryVO[]>(service.get<CategoryVO[]>('/blog/categories')),

    search: (q: string, limit = 20) =>
        unwrap<PostCardVO[]>(
            service.get<PostCardVO[]>('/blog/search', { params: { q, limit } }),
        ),

    profile: () => unwrap<ProfileVO>(service.get<ProfileVO>('/blog/profile')),
};