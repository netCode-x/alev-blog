import type { BaseResponse } from '@/requestConfig/apid';

export async function unwrap<T>(promise: Promise<BaseResponse<T>>): Promise<T> {
    const res = await promise;
    return res.data;
}

export function normalizePage<T>(raw: any): {
    list: T[];
    total: number;
    page: number;
    pageSize: number;
} {
    if (!raw) return { list: [], total: 0, page: 1, pageSize: 10 };
    const list = raw.list ?? raw.records ?? raw.items ?? raw.content ?? [];
    const total = raw.total ?? raw.totalElements ?? list.length;
    const page = raw.page ?? raw.pageNumber ?? raw.number ?? 1;
    const pageSize = raw.pageSize ?? raw.size ?? 10;
    return { list, total, page, pageSize };
}