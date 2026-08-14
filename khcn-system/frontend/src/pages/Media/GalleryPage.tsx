import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Plus, Images, X, ChevronLeft, ChevronRight, AlertCircle, Upload } from 'lucide-react'
import { mediaService, mediaFileUrl, getErrorMessage } from '@/services/api'
import type { MediaItemDto } from '@/types/api'
import { PageHeader, EmptyState, LoadingState, Button, Modal } from '@/components/ui'

export function MediaGalleryPage() {
  const queryClient = useQueryClient()
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [showCreateAlbum, setShowCreateAlbum] = useState(false)
  const [newAlbumTen, setNewAlbumTen] = useState('')
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: albums = [], isLoading } = useQuery({
    queryKey: ['media-albums'],
    queryFn: () => mediaService.getAlbums(),
    select: (res) => res.data,
  })

  const { data: albumDetail } = useQuery({
    queryKey: ['media-album', selectedAlbumId],
    queryFn: async () => (await mediaService.getAlbumById(selectedAlbumId!)).data,
    enabled: selectedAlbumId != null,
  })

  const createAlbumMutation = useMutation({
    mutationFn: () => mediaService.createAlbum(newAlbumTen),
    onSuccess: () => {
      setShowCreateAlbum(false)
      setNewAlbumTen('')
      queryClient.invalidateQueries({ queryKey: ['media-albums'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tạo album')),
  })

  const uploadMutation = useMutation({
    mutationFn: (file: File) => mediaService.uploadItem(selectedAlbumId!, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media-album', selectedAlbumId] })
      queryClient.invalidateQueries({ queryKey: ['media-albums'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tải ảnh lên')),
  })

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadMutation.mutate(file)
    e.target.value = ''
  }

  const items: MediaItemDto[] = albumDetail?.items ?? []

  if (selectedAlbumId && albumDetail) {
    return (
      <div className="mx-auto max-w-6xl px-8 py-8">
        <button onClick={() => setSelectedAlbumId(null)} className="mb-4 text-body-sm font-medium text-primary hover:underline">
          ← Danh sách album
        </button>
        <PageHeader
          title={albumDetail.ten}
          description={`${albumDetail.soAnh} ảnh/video`}
          action={
            <Button onClick={() => fileInputRef.current?.click()} loading={uploadMutation.isPending}>
              <Upload size={15} />
              Tải lên
            </Button>
          }
        />
        <input ref={fileInputRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFileSelected} />

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <EmptyState icon={Images} title="Album chưa có ảnh nào" />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item, i) => (
              <button key={item.id} onClick={() => setLightboxIndex(i)} className="aspect-square overflow-hidden rounded border border-border">
                <img src={mediaFileUrl(item.id)} alt={item.caption ?? item.fileName} className="h-full w-full object-cover transition-transform hover:scale-105" />
              </button>
            ))}
          </div>
        )}

        {lightboxIndex != null && items[lightboxIndex] && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
            <button onClick={() => setLightboxIndex(null)} className="absolute right-6 top-6 text-white hover:text-primary-light">
              <X size={28} />
            </button>
            {lightboxIndex > 0 && (
              <button
                onClick={() => setLightboxIndex(lightboxIndex - 1)}
                className="absolute left-4 text-white hover:text-primary-light"
              >
                <ChevronLeft size={36} />
              </button>
            )}
            <img
              src={mediaFileUrl(items[lightboxIndex].id)}
              alt={items[lightboxIndex].caption ?? ''}
              className="max-h-[85vh] max-w-[85vw] rounded object-contain"
            />
            {lightboxIndex < items.length - 1 && (
              <button
                onClick={() => setLightboxIndex(lightboxIndex + 1)}
                className="absolute right-4 text-white hover:text-primary-light"
              >
                <ChevronRight size={36} />
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Thư viện"
        description="Album ảnh và video hoạt động của đơn vị"
        action={
          <Button onClick={() => setShowCreateAlbum(true)}>
            <Plus size={15} />
            Tạo album
          </Button>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : albums.length === 0 ? (
        <EmptyState icon={Images} title="Chưa có album nào" />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {albums.map((album) => (
            <button
              key={album.id}
              onClick={() => setSelectedAlbumId(album.id)}
              className="card overflow-hidden text-left transition-colors hover:border-primary"
            >
              <div className="flex aspect-video items-center justify-center bg-background">
                {album.coverItemId ? (
                  <img src={mediaFileUrl(album.coverItemId)} alt={album.ten} className="h-full w-full object-cover" />
                ) : (
                  <Images size={28} className="text-text-muted" />
                )}
              </div>
              <div className="p-3">
                <p className="text-body-sm font-medium text-text-primary">{album.ten}</p>
                <p className="text-caption text-text-muted">{album.soAnh} ảnh/video</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal
        open={showCreateAlbum}
        onClose={() => setShowCreateAlbum(false)}
        title="Tạo album mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateAlbum(false)}>
              Hủy
            </Button>
            <Button loading={createAlbumMutation.isPending} onClick={() => createAlbumMutation.mutate()}>
              Tạo
            </Button>
          </>
        }
      >
        <label className="label">Tên album</label>
        <input type="text" value={newAlbumTen} onChange={(e) => setNewAlbumTen(e.target.value)} className="input" />
      </Modal>
    </div>
  )
}
