import service from '@/requestConfig/request';
import { unwrap, normalizePage } from '@/api/helper';
import type { PageResult, PostCardVO, PostDetailVO } from '@/api/blog';

export interface PostSaveRequest {
    slug: string;
    title: string;
    summary: string;
    content: string;
    coverUrl?: string;
    readingTime?: number;
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    featured?: boolean;
    pinned?: boolean;
    categoryId?: number | null;
    tagIds?: number[];
}

export const adminApi = {
    list: async (params: { keyword?: string; page?: number; pageSize?: number }) => {
        const raw = await unwrap<PageResult<PostCardVO>>(
            service.get<PageResult<PostCardVO>>('/admin/posts', { params }),
        );
        return normalizePage<PostCardVO>(raw);
    },

    detail: (id: number) =>
        unwrap<PostDetailVO>(service.get<PostDetailVO>(`/admin/posts/${id}`)),

    create: (payload: PostSaveRequest) =>
        unwrap<PostDetailVO>(service.post<PostDetailVO>('/admin/posts', payload)),

    update: (id: number, payload: PostSaveRequest) =>
        unwrap<PostDetailVO>(service.put<PostDetailVO>(`/admin/posts/${id}`, payload)),

    remove: (id: number) =>
        unwrap<void>(service.delete<void>(`/admin/posts/${id}`)),
};