import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';

const DOCX_UPLOAD_DIR = path.join(process.cwd(), 'public', 'docs', 'uploads');
const MARKDOWN_OUTPUT_DIR = path.join(process.cwd(), 'src', 'data', 'markdown-uploads');
const METADATA_FILE = path.join(process.cwd(), 'src', 'data', 'doc-posts.json');

interface DocPostMetadata {
  filename: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  title: string;
  slug: string;
  markdownFile: string;
  excerpt: string;
}

function ensureDirectories() {
  [DOCX_UPLOAD_DIR, MARKDOWN_OUTPUT_DIR, path.dirname(METADATA_FILE)].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

function loadMetadata(): DocPostMetadata[] {
  if (!fs.existsSync(METADATA_FILE)) {
    return [];
  }
  const content = fs.readFileSync(METADATA_FILE, 'utf-8');
  return JSON.parse(content) as DocPostMetadata[];
}

function saveMetadata(metadata: DocPostMetadata[]) {
  fs.writeFileSync(METADATA_FILE, JSON.stringify(metadata, null, 2));
}

function generateSlug(name: string): string {
  return name
    .replace(/\.docx$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createExcerpt(markdown: string, limit = 200) {
  const cleaned = markdown.replace(/[#*>`\-]/g, '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= limit) return cleaned;
  return `${cleaned.slice(0, limit).trim()}...`;
}

export async function POST({ request }: { request: Request }) {
  try {
    ensureDirectories();
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const isDocx = file.type.includes('word') || file.name.toLowerCase().endsWith('.docx');
    if (!isDocx) {
      return new Response(JSON.stringify({ error: 'Only Word (.docx) files are allowed' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return new Response(JSON.stringify({ error: 'File size exceeds 10MB limit' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const timestamp = Date.now();
    const filename = `${timestamp}_${sanitizedName}`;
    const slug = generateSlug(file.name);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Persist original docx for reference
    const docxPath = path.join(DOCX_UPLOAD_DIR, filename);
    fs.writeFileSync(docxPath, buffer);

    const { value: markdown } = await (mammoth as any).convertToMarkdown({ buffer });
    const markdownFile = `${slug}.md`;
    const markdownPath = path.join(MARKDOWN_OUTPUT_DIR, markdownFile);
    fs.writeFileSync(markdownPath, markdown);

    const excerpt = createExcerpt(markdown);
    const metadata: DocPostMetadata = {
      filename,
      originalName: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      title: file.name.replace(/\.docx$/i, ''),
      slug,
      markdownFile,
      excerpt,
    };

    const allMetadata = loadMetadata();
    const deduped = allMetadata.filter((entry) => entry.slug !== slug);
    deduped.push(metadata);
    saveMetadata(deduped);

    return new Response(JSON.stringify({ success: true, ...metadata }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return new Response(JSON.stringify({ error: 'Upload failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function GET() {
  try {
    ensureDirectories();
    const metadata = loadMetadata();
    return new Response(JSON.stringify(metadata), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('List error:', error);
    return new Response(JSON.stringify({ error: 'Failed to list files' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
