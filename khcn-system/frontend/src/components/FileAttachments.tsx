import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Archive,
  Paperclip,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { fileService, getErrorMessage } from '@/services/api';
import { EmptyState, LoadingState } from '@/components/ui';

interface FileAttachment {
  id: number;
  fileName: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

interface FileAttachmentsProps {
  entityType: 'NhiemVu' | 'BaoCao' | 'HoiDong' | 'VanBan';
  entityId: number;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ fileName }: { fileName: string }) {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const props = { size: 18, strokeWidth: 1.75 } as const;

  if (['xls', 'xlsx'].includes(ext)) return <FileSpreadsheet {...props} />;
  if (['jpg', 'jpeg', 'png'].includes(ext)) return <ImageIcon {...props} />;
  if (['zip', 'rar'].includes(ext)) return <Archive {...props} />;
  if (['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(ext)) return <FileText {...props} />;
  return <Paperclip {...props} />;
}

export function FileAttachments({ entityType, entityId }: FileAttachmentsProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const queryKey = ['files', entityType, entityId];

  const { data: files = [], isLoading } = useQuery<FileAttachment[]>({
    queryKey,
    queryFn: async () => {
      const res = await fileService.getByEntity(entityType, entityId);
      return res.data;
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      await fileService.upload(entityType, entityId, file, setUploadProgress);
    },
    onSuccess: () => {
      setUploadProgress(null);
      setError('');
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => {
      setUploadProgress(null);
      setError(getErrorMessage(err, 'Lỗi tải file lên'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fileService.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const handleDownload = async (file: FileAttachment) => {
    setDownloadingId(file.id);
    try {
      await fileService.download(file.id, file.fileName);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    uploadMutation.mutate(file);
    e.target.value = '';
  };

  return (
    <section className="card p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 className="text-h2 text-text-primary">Tài liệu đính kèm ({files.length})</h2>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.zip,.rar"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadMutation.isPending}
            className="btn-secondary btn-sm"
          >
            <Upload size={14} />
            {uploadMutation.isPending ? 'Đang tải lên...' : 'Tải file lên'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
          <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {uploadProgress !== null && (
        <div className="mb-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="mt-1 text-caption text-text-muted">{uploadProgress}%</p>
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Đang tải danh sách tài liệu..." />
      ) : files.length === 0 ? (
        <EmptyState icon={Paperclip} title="Chưa có tài liệu nào" />
      ) : (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between rounded border border-border px-4 py-3 hover:bg-background"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex-shrink-0 text-text-muted">
                  <FileIcon fileName={file.fileName} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-body-sm font-medium text-text-primary">{file.fileName}</p>
                  <p className="text-caption text-text-muted">{formatFileSize(file.fileSize)}</p>
                </div>
              </div>
              <div className="flex flex-shrink-0 items-center gap-4">
                <button
                  onClick={() => handleDownload(file)}
                  disabled={downloadingId === file.id}
                  className="text-body-sm font-medium text-primary hover:underline disabled:opacity-50"
                >
                  {downloadingId === file.id ? 'Đang tải...' : 'Tải xuống'}
                </button>
                <button
                  onClick={() => deleteMutation.mutate(file.id)}
                  disabled={deleteMutation.isPending}
                  className="text-body-sm font-medium text-danger hover:underline disabled:opacity-50"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
