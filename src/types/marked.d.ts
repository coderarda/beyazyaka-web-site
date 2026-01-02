declare module 'marked' {
  export function parse(markdown: string, options?: unknown): string;
}

interface ConvertedDoc {
  slug: string;
  title: string;
  originalName: string;
  size: number;
  uploadedAt: string;
  id?: string;
  date?: Date;
  htmlFile?: string;
  author?: string;
  description?: string;
  content?: string;
}
