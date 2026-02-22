import { useState, useRef } from 'react';
import { Upload, Download, FileText, CheckCircle, XCircle } from 'lucide-react';
import { ApiService } from '../../services/api';

interface FileManagerProps {
  sessionId: string;
}

export function FileManager({ sessionId }: FileManagerProps) {
  const [uploading, setUploading] = useState(false);
  const [downloadPath, setDownloadPath] = useState('/tmp/');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const result = await ApiService.uploadFile(sessionId, file);
      showNotification('success', `File uploaded to ${result.path}`);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      showNotification('error', `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Reset file input even on error
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    if (!downloadPath.trim()) {
      showNotification('error', 'Please enter a file path');
      return;
    }

    try {
      const blob = await ApiService.downloadFile(sessionId, downloadPath);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${downloadPath.split('/').pop()}.tar`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotification('success', 'File downloaded successfully');
    } catch (error) {
      showNotification('error', `Download failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="bg-black/90 backdrop-blur-xl border-t border-white/10 p-6 relative">
      {/* Notification Toast */}
      {notification && (
        <div className={`absolute top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg backdrop-blur-sm border animate-slide-in-right ${
          notification.type === 'success' 
            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
            : 'bg-red-500/20 border-red-500/50 text-red-400'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <XCircle className="w-5 h-5" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}
      
      <div className="flex items-center gap-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold text-white">File Operations</span>
        </div>
        
        <div className="h-6 w-px bg-white/10"></div>
        
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="group flex items-center gap-2 px-5 py-2.5 text-sm bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 rounded-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            <Upload className="w-4 h-4 text-emerald-400 group-hover:translate-y-[-2px] transition-transform" />
            <span className="font-medium text-white">
              {uploading ? 'Uploading...' : 'Upload'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3 flex-1">
          <input
            type="text"
            value={downloadPath}
            onChange={(e) => setDownloadPath(e.target.value)}
            placeholder="/path/to/file"
            className="flex-1 px-4 py-2.5 text-sm bg-white/5 border border-white/10 focus:border-emerald-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all font-mono"
          />
          <button
            onClick={handleDownload}
            className="group flex items-center gap-2 px-5 py-2.5 text-sm bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/30 border border-emerald-500/50"
          >
            <Download className="w-4 h-4 text-white group-hover:translate-y-[2px] transition-transform" />
            <span className="font-medium text-white">Download</span>
          </button>
        </div>
      </div>
    </div>
  );
}
