import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Images, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { mediaService, mediaFileUrl } from '@/services/api'
import type { MediaItemDto } from '@/types/api'
import { LoadingState, EmptyState, ErrorState } from '@/components/ui'
import { Reveal } from '@/components/Reveal'

export function MediaGalleryPage() {
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const { data: albums = [], isLoading, isError } = useQuery({
    queryKey: ['public-media-albums'],
    queryFn: () => mediaService.getAlbums(),
    select: (res) => res.data,
  })

  const {
    data: albumDetail,
    isLoading: isAlbumLoading,
    isError: isAlbumError,
  } = useQuery({
    queryKey: ['public-media-album', selectedAlbumId],
    queryFn: async () => (await mediaService.getAlbumById(selectedAlbumId!)).data,
    enabled: selectedAlbumId != null,
  })

  const items: MediaItemDto[] = albumDetail?.items ?? []
  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId)

  return (
    <Reveal>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          <nav className="flex items-center gap-2 text-body-sm text-text-muted">
            <Link to="/" className="hover:text-secondary">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-secondary">Thư viện</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">Thư viện</h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          {selectedAlbumId == null ? (
            <>
              {isLoading ? (
                <LoadingState />
              ) : isError ? (
                <ErrorState message="Không thể tải danh sách album." />
              ) : albums.length === 0 ? (
                <EmptyState icon={Images} title="Chưa có album nào" />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {albums.map((album) => (
                    <button
                      key={album.id}
                      onClick={() => setSelectedAlbumId(album.id)}
                      className="card group overflow-hidden text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary hover:shadow-sm"
                    >
                      <div className="flex aspect-video items-center justify-center bg-surface">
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
            </>
          ) : (
            <div>
              <button
                onClick={() => setSelectedAlbumId(null)}
                className="mb-4 text-body-sm font-medium text-secondary hover:underline"
              >
                ← Danh sách album
              </button>
              <h2 className="mb-1 text-h2 text-text-primary">{selectedAlbum?.ten ?? albumDetail?.ten}</h2>
              <p className="mb-6 text-body-sm text-text-muted">
                {(albumDetail?.soAnh ?? selectedAlbum?.soAnh ?? 0)} ảnh/video
              </p>

              {isAlbumLoading ? (
                <LoadingState />
              ) : isAlbumError ? (
                <ErrorState message="Không thể tải album." />
              ) : items.length === 0 ? (
                <EmptyState icon={Images} title="Album chưa có ảnh nào" />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {items.map((item, i) => (
                    <button
                      key={item.id}
                      onClick={() => setLightboxIndex(i)}
                      className="aspect-square overflow-hidden rounded border border-border"
                    >
                      <img
                        src={mediaFileUrl(item.id)}
                        alt={item.caption ?? item.fileName}
                        className="h-full w-full object-cover transition-transform hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              )}

              {lightboxIndex != null && items[lightboxIndex] && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
                  <button
                    onClick={() => setLightboxIndex(null)}
                    className="absolute right-6 top-6 text-white hover:text-primary-light"
                  >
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
          )}
        </div>
      </div>
    </Reveal>
  )
}
