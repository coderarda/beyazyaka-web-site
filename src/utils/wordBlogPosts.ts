import fs from 'fs';
import path from 'path';

const METADATA_FILE = path.join(process.cwd(), 'src', 'data', 'doc-posts.json');
const MARKDOWN_DIR = path.join(process.cwd(), 'src', 'data', 'markdown-uploads');

interface WordMetadataEntry {
  filename: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  title: string;
  slug: string;
  markdownFile: string;
  excerpt?: string;
}

export interface WordBlogPost {
  id: string;
  slug: string;
  title: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  date: Date;
  markdownFile: string;
  author: string;
  description: string;
  content?: string;
}

function ensureMarkdownDir() {
  if (!fs.existsSync(MARKDOWN_DIR)) {
    fs.mkdirSync(MARKDOWN_DIR, { recursive: true });
  }
}

function loadMetadata(): WordMetadataEntry[] {
  try {
    if (!fs.existsSync(METADATA_FILE)) {
      return [];
    }

    const content = fs.readFileSync(METADATA_FILE, 'utf-8');
    return JSON.parse(content) as WordMetadataEntry[];
  } catch (error) {
    console.error('Failed to load Word metadata:', error);
    return [];
  }
}

function readMarkdown(markdownFile: string): string {
  try {
    const filePath = path.join(MARKDOWN_DIR, markdownFile);
    if (!fs.existsSync(filePath)) {
      return '';
    }
    return fs.readFileSync(filePath, 'utf-8');
  } catch (error) {
    console.error('Failed to read markdown content:', error);
    return '';
  }
}

function buildDescription(markdown: string, fallback: string, limit = 200): string {
  if (!markdown) return fallback;
  const cleaned = markdown.replace(/[#*>`\-]/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= limit) return cleaned;
  return `${cleaned.slice(0, limit).trim()}...`;
}

export function getWordBlogPosts(): WordBlogPost[] {
  ensureMarkdownDir();
  const metadata = loadMetadata();

  return metadata.map((entry) => {
    const content = readMarkdown(entry.markdownFile);
    const date = new Date(entry.uploadedAt);
    const description = entry.excerpt || buildDescription(content, entry.title);

    return {
      id: entry.slug,
      slug: entry.slug,
      title: entry.title,
      originalName: entry.originalName,
      size: entry.size,
      uploadedAt: entry.uploadedAt,
      date,
      markdownFile: entry.markdownFile,
      author: 'Beyazyaka Team',
      description,
    } satisfies WordBlogPost;
  });
}

export function getWordBlogPost(slug: string): WordBlogPost | null {
  ensureMarkdownDir();
  const metadata = loadMetadata();
  const entry = metadata.find((item) => item.slug === slug);

  if (!entry) return null;

  const content = readMarkdown(entry.markdownFile);
  const date = new Date(entry.uploadedAt);
  const description = entry.excerpt || buildDescription(content, entry.title);

  return {
    id: entry.slug,
    slug: entry.slug,
    title: entry.title,
    originalName: entry.originalName,
    size: entry.size,
    uploadedAt: entry.uploadedAt,
    date,
    markdownFile: entry.markdownFile,
    author: 'Beyazyaka Team',
    description,
    content,
  } satisfies WordBlogPost;
}
