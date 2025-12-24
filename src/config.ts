// Blog configuration (seed empty; populated via converted uploads)
export interface BlogPostConfig {
	id: string;
	title: string;
	description: string;
	date: Date;
	author: string;
	slug: string;
}

export const BLOG_POSTS: BlogPostConfig[] = [];
