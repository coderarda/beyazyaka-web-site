// PDF Loader utility
export async function loadPDF(filePath: string): Promise<ArrayBuffer> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load PDF: ${response.statusText}`);
    }
    return await response.arrayBuffer();
  } catch (error) {
    console.error('Error loading PDF:', error);
    throw error;
  }
}

export function getPDFInfo(filePath: string) {
  return {
    path: filePath,
    fileName: filePath.split('/').pop() || '',
    name: filePath.split('/').pop()?.replace('.pdf', '') || '',
  };
}

export const availablePDFs = [
  '/pdfs/sample-document.pdf',
  '/pdfs/guide.pdf',
];
