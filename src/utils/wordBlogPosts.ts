import fs from 'fs';
import path from 'path';

const METADATA_FILE = path.join(process.cwd(), 'src', 'data', 'doc-posts.json');
const HTML_DIR = path.join(process.cwd(), 'src', 'data', 'html-uploads');

interface WordMetadataEntry {
  filename: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  title: string;
  slug: string;
  htmlFile: string;
  excerpt?: string;
  hasImages?: boolean;
  imageDir?: string;
  category?: string;
}

export interface WordBlogPost {
  id: string;
  slug: string;
  title: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  date: Date;
  htmlFile: string;
  author: string;
  description: string;
  content?: string;
  hasImages?: boolean;
  imageDir?: string;
  category?: string;
}

function ensureHtmlDir() {
  if (!fs.existsSync(HTML_DIR)) {
    fs.mkdirSync(HTML_DIR, { recursive: true });
  }
}

function loadMetadata(): WordMetadataEntry[] {
  try {
    if (!fs.existsSync(METADATA_FILE)) {
      return [];
    }

    const content = fs.readFileSync(METADATA_FILE, 'utf-8');
    const data = JSON.parse(content);
    
    // Ensure backward compatibility by adding missing fields
    return data.map((entry: any) => ({
      ...entry,
      hasImages: entry.hasImages || false,
      imageDir: entry.imageDir || undefined,
    })) as WordMetadataEntry[];
  } catch (error) {
    console.error('Failed to load Word metadata:', error);
    return [];
  }
}

function readHtml(htmlFile: string): string {
  try {
    if (!htmlFile) {
      return '';
    }
    
    const filePath = path.join(HTML_DIR, htmlFile);
    
    if (!fs.existsSync(filePath)) {
      return '';
    }
    
    return fs.readFileSync(filePath, 'utf-8');
  } catch (error) {
    console.error('Failed to read HTML content:', error);
    return '';
  }
}

function buildDescription(html: string, fallback: string, limit = 200): string {
  if (!html) return fallback;
  const cleaned = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= limit) return cleaned;
  return `${cleaned.slice(0, limit).trim()}...`;
}

export function getWordBlogPosts(): WordBlogPost[] {
  ensureHtmlDir();
  const metadata = loadMetadata();

  return metadata.map((entry) => {
    const content = readHtml(entry.htmlFile || '');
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
      htmlFile: entry.htmlFile,
      author: 'Beyazyaka Team',
      description,
      content,
      hasImages: entry.hasImages,
      imageDir: entry.imageDir,
      category: entry.category || 'General',
    } satisfies WordBlogPost;
  });
}

export function getWordBlogPost(slug: string): WordBlogPost | null {
  ensureHtmlDir();
  const metadata = loadMetadata();
  const entry = metadata.find((item) => item.slug === slug);

  if (!entry) return null;

  const content = readHtml(entry.htmlFile || '');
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
    htmlFile: entry.htmlFile,
    author: 'Beyazyaka Team',
    description,
    content,
    hasImages: entry.hasImages,
    imageDir: entry.imageDir,
    category: entry.category || 'General',
  } satisfies WordBlogPost;
}

export function getWordBlogPostsByCategory(category: string): WordBlogPost[] {
  const allPosts = getWordBlogPosts();
  return allPosts.filter((post) => post.category === category);
}

export function getAllCategories(): string[] {
  const metadata = loadMetadata();
  const categories = new Set(metadata.map((entry) => entry.category || 'General'));
  return Array.from(categories).sort();
}

