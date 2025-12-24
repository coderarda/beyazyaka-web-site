import fs from 'fs';
import path from 'path';

const DOCX_UPLOAD_DIR = path.join(process.cwd(), 'public', 'docs', 'uploads');
const MARKDOWN_OUTPUT_DIR = path.join(process.cwd(), 'src', 'data', 'markdown-uploads');
const METADATA_FILE = path.join(process.cwd(), 'src', 'data', 'doc-posts.json');

function ensureDirectories() {
  [DOCX_UPLOAD_DIR, MARKDOWN_OUTPUT_DIR, path.dirname(METADATA_FILE)].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

function loadMetadata(): any[] {
  if (!fs.existsSync(METADATA_FILE)) {
    return [];
  }
  const content = fs.readFileSync(METADATA_FILE, 'utf-8');
  return JSON.parse(content);
}

function saveMetadata(metadata: any[]) {
  fs.writeFileSync(METADATA_FILE, JSON.stringify(metadata, null, 2));
}

export async function DELETE({ request }: { request: Request }) {
  try {
    ensureDirectories();
    const { slug } = await request.json();

    if (!slug) {
      return new Response(JSON.stringify({ error: 'No slug provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const metadata = loadMetadata();
    const entry = metadata.find((item) => item.slug === slug);

    if (!entry) {
      return new Response(JSON.stringify({ error: 'Document not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const docxPath = path.join(DOCX_UPLOAD_DIR, entry.filename);
    const markdownPath = path.join(MARKDOWN_OUTPUT_DIR, entry.markdownFile);

    if (fs.existsSync(docxPath)) {
      fs.unlinkSync(docxPath);
    }

    if (fs.existsSync(markdownPath)) {
      fs.unlinkSync(markdownPath);
    }

    const updatedMetadata = metadata.filter((item) => item.slug !== slug);
    saveMetadata(updatedMetadata);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delete error:', error);
    return new Response(JSON.stringify({ error: 'Delete failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
