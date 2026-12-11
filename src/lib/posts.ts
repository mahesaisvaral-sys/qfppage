import { getCollection, type CollectionEntry } from 'astro:content';
import { countWords, readingMinutes } from './text';

export { formatDate, formatYearMonth } from './text';

/** Essays live in `posts`, rougher writing in `rambles`. Same fields, different URL. */
export type Kind = 'posts' | 'rambles';

export type Post = CollectionEntry<Kind> & { words: number; minutes: number };

const base: Record<Kind, string> = { posts: '/posts', rambles: '/ramble' };

/** Every published post of one kind, newest first. The only place drafts are filtered out. */
export const getPosts = async (kind: Kind = 'posts'): Promise<Post[]> =>
  (await getCollection(kind, ({ data }) => !data.draft))
    .map((entry) => {
      const words = countWords(entry.body ?? '');
      return { ...entry, words, minutes: readingMinutes(words) };
    })
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const listPath = (kind: Kind): string => base[kind];

export const postPath = (post: { id: string; collection: Kind }): string =>
  `${base[post.collection]}/${post.id}`;

/** Posts grouped by UTC year, newest year first. */
export const byYear = (posts: Post[]): [number, Post[]][] => {
  const years = new Map<number, Post[]>();
  for (const post of posts) {
    const year = post.data.date.getUTCFullYear();
    years.set(year, [...(years.get(year) ?? []), post]);
  }
  return [...years];
};
