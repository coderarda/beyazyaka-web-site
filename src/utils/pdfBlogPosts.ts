// Legacy compatibility shim. PDF posts have been retired in favor of
// Word-to-Markdown posts. Keep the same API surface to avoid breaking imports.
export { getWordBlogPost as getPDFBlogPost, getWordBlogPosts as getPDFBlogPosts } from './wordBlogPosts';
export type { WordBlogPost as PDFBlogPost } from './wordBlogPosts';
