import axios from 'axios';
const API_BASE_URL = 'http://localhost:5000/api';
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
api.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
    }
    return Promise.reject(error);
});
export const authService = {
    login: (data) => api.post('/auth/login', data),
};
export const nhiemVuService = {
    getAll: (year, status) => api.get('/nhiem-vu', { params: { year, status } }),
    getById: (id) => api.get(`/nhiem-vu/${id}`),
    create: (data) => api.post('/nhiem-vu', data),
    update: (id, data) => api.put(`/nhiem-vu/${id}`, data),
    changeStatus: (id, data) => api.post(`/nhiem-vu/${id}/change-status`, data),
};
export const hoiDongService = {
    getAll: (loaiHoiDongId, nam) => api.get('/hoidong', { params: { loaiHoiDongId, nam } }),
    getById: (id) => api.get(`/hoidong/${id}`),
    create: (data) => api.post('/hoidong', data),
    addMember: (id, data) => api.post(`/hoidong/${id}/add-member`, data),
    removeMember: (id, memberId) => api.delete(`/hoidong/${id}/remove-member/${memberId}`),
    conclude: (id, data) => api.put(`/hoidong/${id}/conclude`, data),
    getVaiTroList: () => api.get('/hoidong/vai-tro'),
    getLoaiList: () => api.get('/hoidong/loai'),
};
export const baoCaoService = {
    getByNhiemVu: (nhiemVuId) => api.get(`/baocao/nhiem-vu/${nhiemVuId}`),
    getById: (id) => api.get(`/baocao/${id}`),
    create: (data) => api.post('/baocao', data),
    update: (id, data) => api.put(`/baocao/${id}`, data),
    submit: (id) => api.put(`/baocao/${id}/submit`),
    approve: (id) => api.put(`/baocao/${id}/approve`),
    delete: (id) => api.delete(`/baocao/${id}`),
};
export const caNhanService = {
    getAll: (hoTen) => api.get('/canhan', { params: { hoTen } }),
    getById: (id) => api.get(`/canhan/${id}`),
};
export const phieuChamDiemService = {
    getByHoiDong: (hoiDongId) => api.get(`/phieuchamdiem/hoi-dong/${hoiDongId}`),
    getById: (id) => api.get(`/phieuchamdiem/${id}`),
    create: (data) => api.post('/phieuchamdiem', data),
    update: (id, data) => api.put(`/phieuchamdiem/${id}`, data),
    delete: (id) => api.delete(`/phieuchamdiem/${id}`),
};
export const fileService = {
    getByEntity: (entityType, entityId) => api.get('/files', { params: { entityType, entityId } }),
    upload: (entityType, entityId, file, onProgress) => {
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
    download: async (id, fileName) => {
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
    delete: (id) => api.delete(`/files/${id}`),
};
export const auditLogService = {
    getByEntity: (entityType, entityId) => api.get('/audit-log', { params: { entityType, entityId } }),
};
export function getErrorMessage(err, fallback) {
    if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        if (typeof data === 'string')
            return data;
        if (data?.title)
            return data.title;
        if (data?.message)
            return data.message;
    }
    return fallback;
}
export const apiClient = api;
export default api;
