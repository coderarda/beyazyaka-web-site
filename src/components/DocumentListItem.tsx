import React from "react";

export default function DocumentListItem({ doc }: { doc: ConvertedDoc }) {
  return (
    <div className="pdf-item">
      <div className="pdf-info">
        <div className="pdf-name">{doc.title}</div>
        <div className="pdf-meta">
          {formatFileSize(doc.size)} •{" "}
          {new Date(doc.uploadedAt).toLocaleDateString()}
        </div>
      </div>
      <div className="pdf-actions">
        <a href={`/blog/${doc.slug}`} target="_blank" rel="noopener noreferrer">
          View Post
        </a>
        <button type="button" onClick={() => deleteDoc(doc.slug)}>
          Delete
        </button>
      </div>
    </div>
  );
}

async function deleteDoc(slug: string): Promise<void> {
  if (!confirm("Are you sure you want to delete this converted document?"))
    return;

  try {
    const response = await fetch("/api/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Document deleted successfully");
      window.location.reload();
    } else {
      alert(data.error || "Delete failed");
    }
  } catch (error) {
    console.error("Delete error:", error);
    alert("Delete failed. Please try again.");
  }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}
