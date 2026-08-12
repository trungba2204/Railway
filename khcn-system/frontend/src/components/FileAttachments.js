import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { FileText, FileSpreadsheet, Image as ImageIcon, Archive, Paperclip, Upload, AlertCircle, } from 'lucide-react';
import { fileService, getErrorMessage } from '@/services/api';
import { EmptyState, LoadingState } from '@/components/ui';
function formatFileSize(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function FileIcon({ fileName }) {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const props = { size: 18, strokeWidth: 1.75 };
    if (['xls', 'xlsx'].includes(ext))
        return _jsx(FileSpreadsheet, { ...props });
    if (['jpg', 'jpeg', 'png'].includes(ext))
        return _jsx(ImageIcon, { ...props });
    if (['zip', 'rar'].includes(ext))
        return _jsx(Archive, { ...props });
    if (['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(ext))
        return _jsx(FileText, { ...props });
    return _jsx(Paperclip, { ...props });
}
export function FileAttachments({ entityType, entityId }) {
    const queryClient = useQueryClient();
    const fileInputRef = useRef(null);
    const [uploadProgress, setUploadProgress] = useState(null);
    const [error, setError] = useState('');
    const [downloadingId, setDownloadingId] = useState(null);
    const queryKey = ['files', entityType, entityId];
    const { data: files = [], isLoading } = useQuery({
        queryKey,
        queryFn: async () => {
            const res = await fileService.getByEntity(entityType, entityId);
            return res.data;
        },
    });
    const uploadMutation = useMutation({
        mutationFn: async (file) => {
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
        mutationFn: async (id) => {
            await fileService.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey });
        },
    });
    const handleDownload = async (file) => {
        setDownloadingId(file.id);
        try {
            await fileService.download(file.id, file.fileName);
        }
        finally {
            setDownloadingId(null);
        }
    };
    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        setError('');
        uploadMutation.mutate(file);
        e.target.value = '';
    };
    return (_jsxs("section", { className: "card p-6", children: [_jsxs("div", { className: "mb-5 flex items-start justify-between gap-4", children: [_jsxs("h2", { className: "text-h2 text-text-primary", children: ["T\u00E0i li\u1EC7u \u0111\u00EDnh k\u00E8m (", files.length, ")"] }), _jsxs("div", { children: [_jsx("input", { ref: fileInputRef, type: "file", onChange: handleFileSelect, className: "hidden", accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.zip,.rar" }), _jsxs("button", { onClick: () => fileInputRef.current?.click(), disabled: uploadMutation.isPending, className: "btn-secondary btn-sm", children: [_jsx(Upload, { size: 14 }), uploadMutation.isPending ? 'Đang tải lên...' : 'Tải file lên'] })] })] }), error && (_jsxs("div", { className: "mb-4 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 15, className: "mt-0.5 flex-shrink-0" }), error] })), uploadProgress !== null && (_jsxs("div", { className: "mb-4", children: [_jsx("div", { className: "h-1.5 w-full overflow-hidden rounded-full bg-background", children: _jsx("div", { className: "h-full bg-primary transition-all", style: { width: `${uploadProgress}%` } }) }), _jsxs("p", { className: "mt-1 text-caption text-text-muted", children: [uploadProgress, "%"] })] })), isLoading ? (_jsx(LoadingState, { label: "\u0110ang t\u1EA3i danh s\u00E1ch t\u00E0i li\u1EC7u..." })) : files.length === 0 ? (_jsx(EmptyState, { icon: Paperclip, title: "Ch\u01B0a c\u00F3 t\u00E0i li\u1EC7u n\u00E0o" })) : (_jsx("div", { className: "space-y-2", children: files.map((file) => (_jsxs("div", { className: "flex items-center justify-between rounded border border-border px-4 py-3 hover:bg-background", children: [_jsxs("div", { className: "flex min-w-0 items-center gap-3", children: [_jsx("span", { className: "flex-shrink-0 text-text-muted", children: _jsx(FileIcon, { fileName: file.fileName }) }), _jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "truncate text-body-sm font-medium text-text-primary", children: file.fileName }), _jsx("p", { className: "text-caption text-text-muted", children: formatFileSize(file.fileSize) })] })] }), _jsxs("div", { className: "flex flex-shrink-0 items-center gap-4", children: [_jsx("button", { onClick: () => handleDownload(file), disabled: downloadingId === file.id, className: "text-body-sm font-medium text-primary hover:underline disabled:opacity-50", children: downloadingId === file.id ? 'Đang tải...' : 'Tải xuống' }), _jsx("button", { onClick: () => deleteMutation.mutate(file.id), disabled: deleteMutation.isPending, className: "text-body-sm font-medium text-danger hover:underline disabled:opacity-50", children: "X\u00F3a" })] })] }, file.id))) }))] }));
}
