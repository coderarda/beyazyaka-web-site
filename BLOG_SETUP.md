# Blog & Word Conversion Guide

## Overview
Your Beyazyaka website now includes a blog structure with Word-to-Markdown conversion. This guide explains how to use and customize it.

## File Structure

```
src/
├── pages/
│   ├── index.astro (home page with blog posts)
│   └── blog/
│       └── sample.astro (blog post template)
├── components/
│   └── BlogPostCard.astro (blog post card component)
├── utils/
│   └── pdfLoader.ts (legacy PDF utilities, now superseded by Word conversion)
└── config.ts (blog configuration)

public/
└── pdfs/ (place your PDF files here)
```

## Adding Blog Posts

1. **Create a new blog post page:**
   - Create a new `.astro` file in `src/pages/blog/`
   - Use the template from `sample.astro` as a reference
   - The file name becomes the URL slug (e.g., `my-post.astro` → `/blog/my-post`)

2. **Update the blog configuration:**
   - Edit `src/config.ts` to add your post metadata to `BLOG_POSTS` array
   - Include: id, title, description, date, author, and slug

## Word → Markdown Conversion

### Basic Setup
1. Visit `/cms` and use the upload form to add `.docx` files.
2. Files are converted to Markdown automatically and listed on the home page under blog posts.
3. Converted content is stored in `src/data/markdown-uploads/` with metadata in `src/data/doc-posts.json`.

### Programmatic Access
```typescript
import { getWordBlogPosts, getWordBlogPost } from '../utils/wordBlogPosts';

const posts = getWordBlogPosts();
const single = getWordBlogPost('my-slug');
```

### Rendering Content
Use Astro's Markdown component to render stored Markdown:

```astro
import { Markdown } from 'astro/components';
const post = getWordBlogPost('my-slug');

<Markdown content={post?.content ?? ''} />
```

## Customization

### Styling
- Blog card styles can be modified in `src/pages/index.astro` under the `<style>` tag
- Dark mode support is already built-in
- Colors are coordinated with the navbar button scheme

### Blog Post Content
- Edit individual blog post pages in `src/pages/blog/`
- Customize the article container width and styling as needed
- Add markdown or HTML content directly

### Blog List
- Modify the blog posts display on the home page by editing `src/config.ts`
- Update styles in `src/pages/index.astro`

## Features

✅ Responsive blog layout
✅ Dark mode support
✅ PDF loader utilities
✅ Blog post card components
✅ Resource download section
✅ Easy to extend and customize

## Next Steps

1. Add your first blog post to `src/pages/blog/`
2. Place PDF files in `public/pdfs/`
3. Update `src/config.ts` with your blog posts
4. Customize colors and styling to match your brand

Happy blogging! 📝
