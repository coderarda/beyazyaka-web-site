import { useState, type FormEvent } from 'react';
import { CATEGORIES } from '../config';

interface UploadFormProps {
  onUploadSuccess?: () => void;
}

export default function UploadForm({ onUploadSuccess }: UploadFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get('file') as File;
    
    if (!file) {
      setMessage({ text: 'Please select a file', type: 'error' });
      return;
    }

    setIsUploading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ text: '✅ File converted successfully!', type: 'success' });
        form.reset();
        
        // Reload the page after a short delay to show the new document
        setTimeout(() => {
          window.location.reload();
        }, 1000);
        
        onUploadSuccess?.();
      } else {
        setMessage({ 
          text: `❌ Error: ${result.error || 'Upload failed'}`, 
          type: 'error' 
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      setMessage({ text: '❌ Upload failed. Please try again.', type: 'error' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-group">
          <label htmlFor="docFile">Choose Word file (.docx):</label>
          <input
            type="file"
            id="docFile"
            name="file"
            accept=".docx"
            required
            disabled={isUploading}
          />
          <small>Maximum file size: 10MB</small>
        </div>
        
        <div className="form-group">
          <label htmlFor="category">Category:</label>
          <select
            id="category"
            name="category"
            required
            disabled={isUploading}
            className="w3-select w3-border w3-round"
          >
            <option value="">Select a category...</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        
        <button 
          type="submit" 
          className="w3-button w3-blue w3-round"
          disabled={isUploading}
        >
          {isUploading ? 'Converting...' : 'Convert to HTML'}
        </button>
      </form>

      {message && (
        <div className={`upload-status ${message.type}`}>
          {message.text}
        </div>
      )}
    </>
  );
}
