import axios, { AxiosInstance, AxiosError } from 'axios'
import type { LoginRequest, LoginResponse, BaiVietListDto, BaiVietDto, BaiVietCreateRequest, DanhMucBaiVietDto, VanBanListDto, VanBanDto, VanBanCreateRequest, SuKienDto, SuKienCreateRequest, CauHoiListDto, CauHoiDto, CauHoiCreateRequest, CauTraLoiDto, UserListDto, UserDto, UserCreateRequest, RoleDto, PhongBanDto, PhongBanCreateRequest, DangUyDto, ChiBoListDto, ChiBoDto, GlobalSearchResultDto, MediaAlbumListDto, MediaAlbumDto, MediaItemDto } from '@/types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export const authService = {
  login: (data: LoginRequest) => api.post<LoginResponse>('/auth/login', data),
}

export const nhiemVuService = {
  getAll: (year?: number, status?: string) =>
    api.get('/nhiem-vu', { params: { year, status } }),
  getById: (id: number) => api.get(`/nhiem-vu/${id}`),
  create: (data: Record<string, unknown>) => api.post('/nhiem-vu', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/nhiem-vu/${id}`, data),
  changeStatus: (id: number, data: Record<string, unknown>) =>
    api.post(`/nhiem-vu/${id}/change-status`, data),
}

export const hoiDongService = {
  getAll: (loaiHoiDongId?: string, nam?: string) =>
    api.get('/hoidong', { params: { loaiHoiDongId, nam } }),
  getById: (id: number) => api.get(`/hoidong/${id}`),
  create: (data: Record<string, unknown>) => api.post('/hoidong', data),
  addMember: (id: number, data: Record<string, unknown>) =>
    api.post(`/hoidong/${id}/add-member`, data),
  removeMember: (id: number, memberId: number) =>
    api.delete(`/hoidong/${id}/remove-member/${memberId}`),
  conclude: (id: number, data: Record<string, unknown>) =>
    api.put(`/hoidong/${id}/conclude`, data),
  getVaiTroList: () => api.get('/hoidong/vai-tro'),
  getLoaiList: () => api.get('/hoidong/loai'),
}

export const baoCaoService = {
  getByNhiemVu: (nhiemVuId: number) =>
    api.get(`/baocao/nhiem-vu/${nhiemVuId}`),
  getById: (id: number) => api.get(`/baocao/${id}`),
  create: (data: Record<string, unknown>) => api.post('/baocao', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/baocao/${id}`, data),
  submit: (id: number) => api.put(`/baocao/${id}/submit`),
  approve: (id: number) => api.put(`/baocao/${id}/approve`),
  delete: (id: number) => api.delete(`/baocao/${id}`),
}

export const caNhanService = {
  getAll: (hoTen?: string) =>
    api.get('/canhan', { params: { hoTen } }),
  getById: (id: number) => api.get(`/canhan/${id}`),
}

export const phieuChamDiemService = {
  getByHoiDong: (hoiDongId: number) =>
    api.get(`/phieuchamdiem/hoi-dong/${hoiDongId}`),
  getById: (id: number) => api.get(`/phieuchamdiem/${id}`),
  create: (data: Record<string, unknown>) => api.post('/phieuchamdiem', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/phieuchamdiem/${id}`, data),
  delete: (id: number) => api.delete(`/phieuchamdiem/${id}`),
}

export const fileService = {
  getByEntity: (entityType: string, entityId: number) =>
    api.get('/files', { params: { entityType, entityId } }),
  upload: (entityType: string, entityId: number, file: File, onProgress?: (percent: number) => void) => {
    const formData = new FormData();
    formData.append('entityType', entityType);
    formData.append('entityId', String(entityId));
    formData.append('file', file);
    return api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
  },
  download: async (id: number, fileName: string) => {
    const res = await api.get(`/files/${id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  delete: (id: number) => api.delete(`/files/${id}`),
}

export const auditLogService = {
  getByEntity: (entityType: string, entityId: number) =>
    api.get('/audit-log', { params: { entityType, entityId } }),
}

export const baiVietService = {
  getAll: (danhMucId?: number, status?: string) =>
    api.get<BaiVietListDto[]>('/bai-viet', { params: { danhMucId, status } }),
  getById: (id: number) => api.get<BaiVietDto>(`/bai-viet/${id}`),
  getCategories: () => api.get<DanhMucBaiVietDto[]>('/bai-viet/danh-muc'),
  create: (data: BaiVietCreateRequest) => api.post<BaiVietDto>('/bai-viet', data),
  update: (id: number, data: BaiVietCreateRequest) => api.put(`/bai-viet/${id}`, data),
  submit: (id: number) => api.post(`/bai-viet/${id}/submit`),
  approve: (id: number) => api.post(`/bai-viet/${id}/approve`),
  reject: (id: number, lyDo: string) => api.post(`/bai-viet/${id}/reject`, { lyDo }),
}

export const vanBanService = {
  getAll: (nam?: number, status?: string) => api.get<VanBanListDto[]>('/van-ban', { params: { nam, status } }),
  getById: (id: number) => api.get<VanBanDto>(`/van-ban/${id}`),
  create: (data: VanBanCreateRequest) => api.post<VanBanDto>('/van-ban', data),
  update: (id: number, data: VanBanCreateRequest) => api.put(`/van-ban/${id}`, data),
  submit: (id: number) => api.post(`/van-ban/${id}/submit`),
  approve: (id: number) => api.post(`/van-ban/${id}/approve`),
  reject: (id: number, lyDo: string) => api.post(`/van-ban/${id}/reject`, { lyDo }),
}

export const suKienService = {
  getEvents: (from: string, to: string, phongBanId?: number) =>
    api.get<SuKienDto[]>('/su-kien', { params: { from, to, phongBanId } }),
  getById: (id: number) => api.get<SuKienDto>(`/su-kien/${id}`),
  create: (data: SuKienCreateRequest) => api.post<SuKienDto>('/su-kien', data),
  update: (id: number, data: SuKienCreateRequest) => api.put(`/su-kien/${id}`, data),
  delete: (id: number) => api.delete(`/su-kien/${id}`),
}

export const cauHoiChinhSachService = {
  getAll: (status?: string) => api.get<CauHoiListDto[]>('/cau-hoi-chinh-sach', { params: { status } }),
  getById: (id: number) => api.get<CauHoiDto>(`/cau-hoi-chinh-sach/${id}`),
  create: (data: CauHoiCreateRequest) => api.post<CauHoiDto>('/cau-hoi-chinh-sach', data),
  addAnswer: (id: number, noiDung: string) => api.post<CauTraLoiDto>(`/cau-hoi-chinh-sach/${id}/cau-tra-loi`, { noiDung }),
  delete: (id: number) => api.delete(`/cau-hoi-chinh-sach/${id}`),
}

export const userService = {
  getAll: (q?: string) => api.get<UserListDto[]>('/users', { params: { q } }),
  getById: (id: number) => api.get<UserDto>(`/users/${id}`),
  create: (data: UserCreateRequest) => api.post<UserDto>('/users', data),
  updateRoles: (id: number, roleIds: number[]) => api.put(`/users/${id}/roles`, { roleIds }),
  lock: (id: number) => api.post(`/users/${id}/lock`),
  unlock: (id: number) => api.post(`/users/${id}/unlock`),
}

export const roleService = {
  getAll: () => api.get<RoleDto[]>('/roles'),
}

export const phongBanService = {
  getAll: () => api.get<PhongBanDto[]>('/phong-ban'),
  create: (data: PhongBanCreateRequest) => api.post<PhongBanDto>('/phong-ban', data),
  update: (id: number, data: PhongBanCreateRequest) => api.put(`/phong-ban/${id}`, data),
  delete: (id: number) => api.delete(`/phong-ban/${id}`),
}

export const dangUyService = {
  getAll: () => api.get<DangUyDto[]>('/dang-uy'),
  create: (ten: string) => api.post<DangUyDto>('/dang-uy', { ten }),
}

export const chiBoService = {
  getAll: (dangUyId?: number) => api.get<ChiBoListDto[]>('/chi-bo', { params: { dangUyId } }),
  getById: (id: number) => api.get<ChiBoDto>(`/chi-bo/${id}`),
  create: (ten: string, dangUyId: number) => api.post<ChiBoDto>('/chi-bo', { ten, dangUyId }),
  addMember: (id: number, userId: number, vaiTro: string) => api.post(`/chi-bo/${id}/thanh-vien`, { userId, vaiTro }),
  removeMember: (id: number, userId: number) => api.delete(`/chi-bo/${id}/thanh-vien/${userId}`),
}

export const searchService = {
  search: (q: string) => api.get<GlobalSearchResultDto>('/search', { params: { q } }),
}

export function mediaFileUrl(id: number): string {
  return `${API_BASE_URL}/media/items/${id}/file`
}

export interface PublicAttachmentDto {
  id: number
  fileName: string
  contentType: string
  fileSize: number
  createdAt: string
}

export const publicVanBanAttachments = (vanBanId: number) =>
  api.get<PublicAttachmentDto[]>(`/van-ban/${vanBanId}/dinh-kem`)

export function vanBanAttachmentUrl(vanBanId: number, fileId: number): string {
  return `${API_BASE_URL}/van-ban/${vanBanId}/dinh-kem/${fileId}/download`
}

export const mediaService = {
  getAlbums: () => api.get<MediaAlbumListDto[]>('/media/albums'),
  getAlbumById: (id: number) => api.get<MediaAlbumDto>(`/media/albums/${id}`),
  createAlbum: (ten: string, moTa?: string) => api.post<MediaAlbumListDto>('/media/albums', { ten, moTa }),
  uploadItem: (albumId: number, file: File, caption?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (caption) formData.append('caption', caption)
    return api.post<MediaItemDto>(`/media/albums/${albumId}/items`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  deleteItem: (id: number) => api.delete(`/media/items/${id}`),
}

export function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data
    if (typeof data === 'string') return data
    if (data?.title) return data.title as string
    if (data?.message) return data.message as string
  }
  return fallback
}

export const apiClient = api

export default api
