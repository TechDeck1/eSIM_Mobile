import { API_ENDPOINTS, BACKEND_URL } from '@/config/api';
import { get } from './request';

export type BlogPost = {
  id: number;
  title: string;
  author: string;
  content: string;
  imagePath?: string | null;
  tags?: string | null;
  publishedDate: string;
};

export type BlogPage = {
  items: BlogPost[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages?: number;
};

export async function getBlogPage(pageNumber = 1, pageSize = 9): Promise<BlogPage> {
  const response = await get<BlogPage>(API_ENDPOINTS.blogs.page(pageNumber, pageSize), null);
  return response.data;
}

export async function getBlogPost(id: number): Promise<BlogPost> {
  const response = await get<BlogPost>(API_ENDPOINTS.blogs.byId(id), null);
  return response.data;
}

export function blogImageUrl(path?: string | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const normalizedPath = path.replace(/\\/g, '/').replace(/^\/+/, '');
  if (normalizedPath.toLowerCase().startsWith('blogimages/')) {
    return API_ENDPOINTS.blogs.image(normalizedPath.slice('blogimages/'.length));
  }
  return `${BACKEND_URL}/${normalizedPath}`;
}

export function blogExcerpt(content: string, maxLength = 165): string {
  const text = (content ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength).trim()}…` : text;
}

export function formatBlogDate(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
