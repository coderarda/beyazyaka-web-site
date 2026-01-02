import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';

const DOCX_UPLOAD_DIR = path.join(process.cwd(), 'public', 'docs', 'uploads');
const HTML_OUTPUT_DIR = path.join(process.cwd(), 'src', 'data', 'html-uploads');
const METADATA_FILE = path.join(process.cwd(), 'src', 'data', 'doc-posts.json');
const IMAGES_OUTPUT_DIR = path.join(process.cwd(), 'public', 'images', 'uploads');

interface DocPostMetadata {
  filename: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  title: string;
  slug: string;
  htmlFile: string;
  excerpt: string;
  hasImages: boolean;
  imageDir?: string;
  category?: string;
}

function ensureDirectories() {
  [DOCX_UPLOAD_DIR, HTML_OUTPUT_DIR, path.dirname(METADATA_FILE), IMAGES_OUTPUT_DIR].forEach((dir) => {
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

function createExcerpt(html: string, limit = 200) {
  const cleaned = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= limit) return cleaned;
  return `${cleaned.slice(0, limit).trim()}...`;
}

function cleanupHtml(html: string): string {
  let cleaned = html;
  
  // Remove empty table cells (but keep cells with content or images)
  cleaned = cleaned.replace(/<td><\/td>/g, '');
  cleaned = cleaned.replace(/<td>\s*<\/td>/g, '');
  
  // Remove empty paragraphs
  cleaned = cleaned.replace(/<p><\/p>/g, '');
  cleaned = cleaned.replace(/<p>\s*<\/p>/g, '');
  
  // Add responsive table wrapper class
  cleaned = cleaned.replace(/<table class="table">/g, '<div class="table-responsive"><table class="table">');
  cleaned = cleaned.replace(/<\/table>/g, '</table></div>');
  
  // Clean up multiple consecutive line breaks
  cleaned = cleaned.replace(/(<br\s*\/?>\s*){3,}/g, '<br /><br />');
  
  return cleaned;
}

export async function POST({ request }: { request: Request }) {
  try {
    ensureDirectories();
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const category = formData.get('category') as string;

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

    // Create a directory for this document's images
    const docImageDir = path.join(IMAGES_OUTPUT_DIR, slug);
    if (!fs.existsSync(docImageDir)) {
      fs.mkdirSync(docImageDir, { recursive: true });
    }

    // Configure mammoth to convert images and save them
    const options = {
      convertImage: mammoth.images.imgElement(function(image) {
        return image.read("base64").then(function(imageBuffer) {
          // Generate a unique filename for the image using a counter and extension
          const imageCounter = Math.floor(Math.random() * 10000);
          const imageExtension = image.contentType.split('/')[1] || 'png';
          const imageFileName = `image_${imageCounter}.${imageExtension}`;
          const imagePath = path.join(docImageDir, imageFileName);
          const publicImagePath = `/images/uploads/${slug}/${imageFileName}`;
          
          // Save the image file
          fs.writeFileSync(imagePath, imageBuffer, 'base64');
          
          // Return the HTML image element with proper path
          return {
            src: publicImagePath
          };
        });
      }),
      styleMap: [
        "p[style-name='Heading 1] => h1:fresh",
        "p[style-name='Heading 2] => h2:fresh",
        "p[style-name='Heading 3] => h3:fresh",
        "p[style-name='Heading 4] => h4:fresh",
        "p[style-name='Heading 5] => h5:fresh",
        "p[style-name='Heading 6] => h6:fresh",
        "p[style-name='Title'] => h1.title:fresh",
        "p[style-name='Subtitle'] => h2.subtitle:fresh",
        "r[style-name='Strong'] => strong",
        "r[style-name='Emphasis'] => em",
        "table => table.table",
        "tr => tr.table-row",
        "td => td.table-cell",
        "th => th.table-header"
      ]
    };

    const { value: html } = await mammoth.convertToHtml({ buffer }, options);
    
    // Clean up the HTML to remove empty cells and improve structure
    const cleanedHtml = cleanupHtml(html);
    
    const htmlFile = `${slug}.html`;
    const htmlPath = path.join(HTML_OUTPUT_DIR, htmlFile);
    fs.writeFileSync(htmlPath, cleanedHtml);

    const excerpt = createExcerpt(cleanedHtml);
    
    // Check if the HTML contains images
    const hasImages = cleanedHtml.includes('<img');
    
    const metadata: DocPostMetadata = {
      filename,
      originalName: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      title: file.name.replace(/\.docx$/i, ''),
      slug,
      htmlFile,
      excerpt,
      hasImages,
      imageDir: hasImages ? `/images/uploads/${slug}` : undefined,
      category: category || 'General',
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
