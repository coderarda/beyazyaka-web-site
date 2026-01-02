// Blog categories
export const CATEGORIES = [
	'General',
	'Technology',
	'Science',
	'Education',
	'Health',
	'Business',
	'Other'
] as const;

export type Category = typeof CATEGORIES[number];

// Blog configuration (seed empty; populated via converted uploads)
export interface BlogPostConfig {
	id: string;
	title: string;
	description: string;
	date: Date;
	author: string;
	slug: string;
	category?: Category;
}

export const BLOG_POSTS: BlogPostConfig[] = [];
