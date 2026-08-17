export interface NhiemVuListDto {
  id: number
  maNhiemVu: string | null
  tenNhiemVu: string
  namKeHoach: number
  trangThai: string
  donViChuTriId: number | null
  chuNhiemId: number | null
  chuNhiemHoTen?: string | null
  donViChuTriTen?: string | null
  linhVucTen?: string | null
  ngayBatDau?: string | null
  ngayKetThuc?: string | null
}

export interface NhiemVuDto extends NhiemVuListDto {
  loaiNhiemVuId: number
  linhVucId: number
  mucTieu: string | null
  noiDungChinh: string | null
  thoiGianThang: number | null
  tongKinhPhi: number | null
  ngayBatDau: string | null
  ngayKetThuc: string | null
  xepLoaiNghiemThu: string | null
  createdAt: string
  updatedAt: string
}

export interface NhiemVuCreateRequest {
  tenNhiemVu: string
  loaiNhiemVuId: number
  linhVucId: number
  namKeHoach: number
  mucTieu?: string
  noiDungChinh?: string
  thoiGianThang?: number
  tongKinhPhi?: number
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  expiresIn: number
}

export interface ApiResponse<T> {
  data?: T
  message?: string
  errors?: string[]
}

export interface BaiVietListDto {
  id: number
  tieuDe: string
  tomTat: string
  danhMucTen: string | null
  trangThai: string
  ngayDang: string | null
}

export interface BaiVietDto extends BaiVietListDto {
  noiDung: string
  danhMucId: number
  tacGiaId: number
  tacGiaHoTen: string | null
  lyDoTuChoi: string | null
  createdAt: string
  updatedAt: string
}

export interface BaiVietCreateRequest {
  tieuDe: string
  danhMucId: number
  tomTat: string
  noiDung: string
}

export interface DanhMucBaiVietDto {
  id: number
  ten: string
  slug: string
}

export interface VanBanListDto {
  id: number
  nam: number
  soHieuVanBan: string
  trichYeuVanBan: string
  nguoiKy: string
  ngayBanHanh: string
  trangThai: string
}

export interface VanBanDto extends VanBanListDto {
  nguoiDuyetHoTen: string | null
  ngayDuyet: string | null
  lyDoTuChoi: string | null
  createdAt: string
  updatedAt: string
}

export interface VanBanCreateRequest {
  nam: number
  soHieuVanBan: string
  trichYeuVanBan: string
  nguoiKy: string
  ngayBanHanh: string
}

export interface SuKienDto {
  id: number
  tieuDe: string
  moTa: string | null
  thoiGianBatDau: string
  thoiGianKetThuc: string
  caNgay: boolean
  diaDiem: string | null
  phongBanId: number | null
  phongBanTen: string | null
  nguoiTaoId: number
  nguoiTaoHoTen: string | null
}

export interface SuKienCreateRequest {
  tieuDe: string
  moTa?: string
  thoiGianBatDau: string
  thoiGianKetThuc: string
  caNgay: boolean
  diaDiem?: string
  phongBanId?: number
}

export interface CauTraLoiDto {
  id: number
  noiDung: string
  nguoiTraLoiId: number
  nguoiTraLoiHoTen: string | null
  createdAt: string
}

export interface CauHoiListDto {
  id: number
  tieuDe: string
  trangThai: string
  nguoiHoiHoTen: string | null
  createdAt: string
  soCauTraLoi: number
}

export interface CauHoiDto extends CauHoiListDto {
  noiDung: string
  nguoiHoiId: number
  cauTraLoi: CauTraLoiDto[]
}

export interface CauHoiCreateRequest {
  tieuDe: string
  noiDung: string
}

export interface UserListDto {
  id: number
  username: string
  hoTen: string
  email: string
  phongBanTen: string | null
  roles: string[]
  isActive: boolean
}

export interface UserDto extends UserListDto {
  dienThoai: string | null
  hocHamHocVi: string | null
  phongBanId: number | null
  roleIds: number[]
  createdAt: string
}

export interface UserCreateRequest {
  username: string
  email: string
  hoTen: string
  initialPassword: string
  phongBanId?: number
  roleIds: number[]
}

export interface RoleDto {
  id: number
  code: string
  name: string
}

export interface PhongBanDto {
  id: number
  maPhongBan: string
  tenPhongBan: string
  moTa: string | null
  parentPhongBanId: number | null
}

export interface PhongBanCreateRequest {
  maPhongBan: string
  tenPhongBan: string
  moTa?: string
  parentPhongBanId?: number
}

export interface DangUyDto {
  id: number
  ten: string
  moTa: string | null
  soChiBo: number
}

export interface ChiBoThanhVienDto {
  id: number
  userId: number
  userHoTen: string | null
  vaiTro: string
}

export interface ChiBoListDto {
  id: number
  ten: string
  dangUyId: number
  dangUyTen: string | null
  soThanhVien: number
}

export interface ChiBoDto extends ChiBoListDto {
  thanhVien: ChiBoThanhVienDto[]
}

export interface MediaItemDto {
  id: number
  albumId: number | null
  fileName: string
  contentType: string
  fileSize: number
  caption: string | null
  createdAt: string
}

export interface MediaAlbumListDto {
  id: number
  ten: string
  moTa: string | null
  soAnh: number
  coverItemId: number | null
  coverFileName: string | null
}

export interface MediaAlbumDto extends MediaAlbumListDto {
  items: MediaItemDto[]
}

export interface GlobalSearchResultDto {
  news: { items: BaiVietListDto[]; totalCount: number }
  documents: { items: VanBanListDto[]; totalCount: number }
  tasks: { items: NhiemVuListDto[]; totalCount: number }
  policyQuestions: { items: CauHoiListDto[]; totalCount: number }
}
