# Phân tích nghiệp vụ — Hệ thống Quản lý Nhiệm vụ Khoa học và Công nghệ (TCT ĐSVN)

Nguồn: `QuyDinh_QuanLy_NhiemVuKHCN_TongCongTyDSVN.pdf` (158 trang, scanned PDF, đã đọc toàn bộ bằng vision qua 8 lô trang).
Quyết định số 123/QĐ-ĐS ngày 08/02/2018, hiệu lực từ 08/02/2018, thay thế QĐ 223/QĐ-ĐS (03/3/2016).
Cấu trúc văn bản: Chương I–VII, Điều 1–40 (trang 1–29) + Phụ lục 01–38B (trang 30–158, biểu mẫu).

Chú thích ký hiệu trong tài liệu này:
- **[PDF]** = lấy trực tiếp từ tài liệu quy định.
- **[ASSUMPTION]** = suy luận/đề xuất bổ sung cho hệ thống, không có trong PDF.
- **[TODO/NEED_CONFIRMATION]** = nghiệp vụ chưa rõ ràng/có mâu thuẫn nhỏ trong PDF, cần khách hàng xác nhận.

---

## 1. Tổng quan nghiệp vụ [PDF]

Quy định quản lý toàn bộ vòng đời một **Nhiệm vụ Khoa học và Công nghệ (KHCN)** của Tổng công ty Đường sắt Việt Nam (TCT ĐSVN): đề xuất → xác định danh mục → tuyển chọn/giao trực tiếp đơn vị chủ trì → ký hợp đồng → thực hiện → đánh giá nghiệm thu 2 cấp (cơ sở → Tổng công ty) → công nhận kết quả → thanh lý hợp đồng → xử lý nhiệm vụ không hoàn thành (nếu có) → phổ biến/chuyển giao kết quả.

Ba loại nhiệm vụ KHCN [PDF – Điều 2]:
1. **Đề tài khoa học và công nghệ** (đề tài nghiên cứu ứng dụng / đề tài triển khai thử nghiệm)
2. **Đề án khoa học và công nghệ**
3. **Dự án sản xuất thử nghiệm**

Thời hạn thực hiện: ≤24 tháng (nhiệm vụ liên quan an toàn chạy tàu) / ≤12 tháng (khác), tính từ ngày ký hợp đồng [PDF – Điều 2.10].

---

## 2. Danh sách Actor / Vai trò [PDF]

| Vai trò | Mô tả |
|---|---|
| Hội đồng thành viên TCT (HĐTV) | Ban hành quy định |
| Tổng Giám đốc / Phó Tổng Giám đốc | Ký quyết định thành lập hội đồng, phê duyệt danh mục, ký hợp đồng (Bên A), công nhận kết quả |
| **Ban Hợp tác quốc tế & Khoa học công nghệ (Ban HTQT&KHCN)** | Đầu mối chính xuyên suốt: thư ký hành chính các hội đồng, tổng hợp hồ sơ, tham mưu mọi quyết định, lưu trữ, phổ biến kết quả |
| Ban Tài chính Kế toán (TCKT) | Tài chính, xử lý tài sản, quyết toán kinh phí |
| Ban Kế hoạch Kinh doanh (KHKD) | Bố trí/điều chỉnh nguồn vốn |
| Ban Kế hoạch Đầu tư (KHĐT) | Xuất hiện ở hồ sơ Đề án |
| Ban Quản trị công nghệ (QTCN) | Lưu trữ hồ sơ, nhận văn bản (ký hiệu QT-QTCN-07 = mã quy trình nội bộ) |
| Ban Kiểm soát nội bộ | Giám sát thực hiện |
| Các Ban chuyên ngành | Đề xuất nhiệm vụ theo lĩnh vực, tham gia hội đồng |
| Văn phòng Tổng công ty | Thủ tục tài chính nội bộ các Ban TCT, đăng tải công khai |
| Đơn vị chủ trì (Tổ chức chủ trì) | Đăng ký, thực hiện, quản lý nhiệm vụ |
| Chủ nhiệm nhiệm vụ (Chủ nhiệm đề tài/đề án/dự án) | Cá nhân đứng đầu, xây dựng thuyết minh, triển khai, bảo vệ trước hội đồng |
| Thành viên tham gia (TV chính, Thư ký khoa học, TV1–TV6, KTV/Hỗ trợ) | Ban chủ nhiệm nhiệm vụ, tối đa 9 người (đặc biệt tối đa 11) |
| Tổ chức phối hợp thực hiện | Đơn vị đối tác (nếu có), ký Giấy xác nhận phối hợp |
| Hội đồng KHCN (5 loại — xem mục 6) | Chủ tịch, Phó chủ tịch, Ủy viên (phản biện/thường), Ủy viên thư ký, Thư ký hành chính, Thư ký khoa học, Đại biểu mời dự |
| Ban kiểm phiếu | Trưởng ban + 2 ủy viên, bầu ra trong mỗi cuộc họp hội đồng có bỏ phiếu |

---

## 3. Danh sách Entity nghiệp vụ chính [PDF + ASSUMPTION cho tên bảng]

- **NhiemVuKHCN** (Nhiệm vụ KHCN) — thực thể trung tâm, có LoaiNhiemVu (Đề tài/Đề án/Dự án SXTN)
- **DonViChuTri** (Tổ chức chủ trì) / **CaNhan** (bao gồm Chủ nhiệm, thành viên)
- **ToChucPhoiHop** (đơn vị phối hợp)
- **ThuyetMinhNhiemVu** (Thuyết minh Đề tài 09A / Đề án 09B / Dự án SXTN 09C — 3 mẫu khác biệt nhưng entity giống nhau ở phần lõi)
- **DuToanKinhPhi** — 7-9 khoản chi tiết theo mẫu (tiền công, vật tư, TSCĐ, hội thảo, khảo sát, họp hội đồng, chi khác, quản lý chung, [dự án SXTN thêm] kinh phí hỗ trợ công nghệ)
- **DeXuatNhiemVu** (Phiếu đề xuất, Phụ lục 01)
- **DanhMucNhiemVuKHCN** (theo năm/chuyên ngành, có 2 trạng thái: đưa ra tuyển chọn / giao chủ trì)
- **HoSoDangKyTuyenChon** (Đơn đăng ký chủ trì + Thuyết minh + Tóm tắt hoạt động KH tổ chức + Lý lịch khoa học cá nhân + Giấy xác nhận phối hợp)
- **HoiDongKHCN** (5 loại) / **ThanhVienHoiDong**
- **PhieuChamDiem** / **PhieuNhanXet** / **BienBanKiemPhieu**
- **BienBanHop** (nhiều loại: xác định danh mục, mở hồ sơ, tuyển chọn, đánh giá nghiệm thu cơ sở, đánh giá nghiệm thu TCT, điểm dừng kỹ thuật, xác nhận bổ sung hồ sơ, xác nhận giao nộp sản phẩm, thanh lý hợp đồng)
- **QuyetDinh** (nhiều loại: thành lập hội đồng, phê duyệt danh mục, phê duyệt trúng tuyển, công nhận kết quả, đình chỉ/dừng)
- **HopDongKHCN** (Bên A = TCT, Bên B = đơn vị chủ trì) / **PhuLucHopDong** (gia hạn)
- **BaoCaoTongKet** / **BaoCaoTomTat** / **BaoCaoDinhKy** (giữa kỳ, ứng dụng 6 tháng/lần)
- **KetQuaNghienCuu** (Mã đề tài, tên kết quả/giải pháp — có thể chuyển giao)
- **TaiSanNhiemVu** (tài sản hình thành/mua sắm từ kinh phí nhiệm vụ)
- **VanBan** — theo yêu cầu hệ thống, chỉ 6 field nghiệp vụ: Nam, SoHieuVanBan, TrichYeuVanBan, NguoiKy, NgayBanHanh, VanBanDinhKem (xem mục 9)
- **TaiLieuDinhKem** (file vật lý, 1-N với VanBan/HoSo/BaoCao...)
- **AuditLog** [ASSUMPTION – kỹ thuật]

---

## 4. Workflow tổng thể (State machine) [PDF]

```
ĐỀ XUẤT (Điều 5, trước 15/5 hàng năm)
   ↓ Hội đồng tư vấn xác định nhiệm vụ chấm điểm (≥50/100, ≥1/2 thành viên)
XÁC ĐỊNH DANH MỤC (Điều 9-10, TCT phê duyệt trước 01/7)
   ↓ Công khai 01/7–01/8
TUYỂN CHỌN / GIAO TRỰC TIẾP (Điều 11-17, hồ sơ chậm nhất 01/8)
   ↓ Mở hồ sơ → Hội đồng tuyển chọn chấm điểm (≥70/100) → xếp hạng
   ↓ Hoàn thành trước 15/11 → TCT phê duyệt trúng tuyển
KÝ HỢP ĐỒNG (Điều 18, nộp thuyết minh hoàn chỉnh trước 15/12)
   ↓
THỰC HIỆN (≤24 hoặc ≤12 tháng)
   ↓ (có thể: điều chỉnh/gia hạn Điều 36; kiểm tra định kỳ/đột xuất Điều 37;
   ↓  hoặc đình chỉ/dừng giữa chừng → Hội đồng điểm dừng kỹ thuật Điều 32)
ĐÁNH GIÁ NGHIỆM THU CẤP CƠ SỞ (Điều 19)
   ↓ "Đạt" → tiếp tục | "Không đạt" → hoàn thiện ≤60 ngày → đánh giá lại (tối đa 1 lần) → vẫn "Không đạt" = không hoàn thành
ĐÁNH GIÁ NGHIỆM THU CẤP TỔNG CÔNG TY (Điều 20-22)
   ↓ Phản biện xác nhận "Đủ điều kiện bảo vệ" → họp trong 15 ngày
   ↓ Xếp loại 4 mức: Xuất sắc(≥85) / Khá(70-84) / Đạt(50-69) / Không đạt(<50)
   ↓ "Không đạt" → có thể gia hạn 60 ngày (1 lần) → vẫn Không đạt = không hoàn thành → Điều 31 (xử lý)
HOÀN THIỆN HỒ SƠ (Điều 23) → GIAO NỘP KẾT QUẢ (Điều 24)
   ↓
CÔNG NHẬN KẾT QUẢ (Điều 25, trong 5 ngày kể từ đủ hồ sơ) — QĐ dạng 34A (Đạt) / 34B (Không đạt)
   ↓
THANH LÝ HỢP ĐỒNG (Điều 27) — 37A (hoàn thành) / 37B (không hoàn thành)
   ↓
[Không hoàn thành] → Chương V: xác định nguyên nhân khách quan/chủ quan (Điều 29-31)
   → hoàn trả kinh phí (khách quan: theo thực tế; chủ quan: tối thiểu 40% - tối đa 100%, theo NĐ 95/2014/NĐ-CP)
   → Chủ nhiệm bị cấm đăng ký chủ nhiệm 3 năm; đơn vị bị cấm tuyển chọn 24 tháng (hoặc 3 năm với "Không đạt" theo QĐ công nhận)
PHỔ BIẾN / NHÂN RỘNG KẾT QUẢ (Điều 38) — báo cáo hiệu quả 6 tháng/lần, 3 năm liên tục báo cáo (01/11 hàng năm) khi chuyển giao
```

**Trạng thái Nhiệm vụ KHCN (đề xuất NhiemVuKHCN.TrangThai)** [PDF, tổng hợp]:
`DeXuat → DuaVaoDanhMuc → DangTuyenChon → DaTrungTuyen → DaKyHopDong → DangThucHien → ChoNghiemThuCoSo → DaNghiemThuCoSo → ChoNghiemThuTCT → DaNghiemThuTCT → DaCongNhanKetQua → DaThanhLyHopDong → HoanThanh`
Nhánh lỗi: `DinhChiTamDung`, `KhongHoanThanh_KhachQuan`, `KhongHoanThanh_ChuQuan`.

---

## 5. Bảng điểm & ngưỡng đánh giá [PDF]

| Giai đoạn | Thang điểm | Ngưỡng đạt | Phụ lục |
|---|---|---|---|
| Đề xuất nhiệm vụ | 100 (Cấp thiết 20, Thực tiễn 30, Khoa học 20, Khả thi 30) | ≥50đ, ≥1/2 số thành viên | 04 |
| Tuyển chọn/giao trực tiếp | 100 (91 nội dung + 9 năng lực) | ≥70đ trung bình, không tiêu chí nào bị >1/3 ủy viên cho 0đ | 16 |
| Nghiệm thu cấp cơ sở | Đạt/Không đạt (không có thang điểm cụ thể) | Biểu quyết Đạt/Không đạt | 25 |
| Nghiệm thu cấp TCT | 100 (Phương pháp NC 10, Tiến độ 15, Sản phẩm 45, Hiệu quả 20, Hình thức 10) | Xuất sắc≥85 / Khá 70-84 / Đạt 50-69 / Không đạt<50 | 29 |

**[TODO/NEED_CONFIRMATION]**: Phụ lục 04 (điều kiện đưa vào danh mục) tính mẫu số là "thành viên có mặt", trong khi Biên bản Phụ lục 06 lại dùng "thành viên theo quyết định thành lập" và thêm điều kiện "≥2/3 số thành viên tại phiên họp đánh giá" — 2 đoạn văn bản không hoàn toàn nhất quán. Hệ thống sẽ áp dụng cách tính chặt hơn (theo QĐ thành lập) làm mặc định và đánh dấu để xác nhận thêm.

---

## 6. Hội đồng KHCN (5 loại) [PDF – Điều 3]

| # | Tên hội đồng | Số thành viên | Cấp thẩm quyền thành lập |
|---|---|---|---|
| 1 | Hội đồng tư vấn xác định nhiệm vụ KHCN | 7-9 | Tổng Giám đốc |
| 2 | Hội đồng tư vấn tuyển chọn, giao trực tiếp | 7-9 | Tổng Giám đốc |
| 3 | Hội đồng đánh giá, nghiệm thu cấp cơ sở | 5-7 | Thủ trưởng đơn vị chủ trì |
| 4 | Hội đồng đánh giá, nghiệm thu cấp Tổng công ty | 5-9 (thực tế mẫu có tới 11 cột thành viên) | Tổng Giám đốc |
| 5 | Hội đồng xác định điểm dừng kỹ thuật | 7-9 (mẫu Phụ lục 35 cho thấy 5: 1 CT+3 ỦV+1 ỦV thư ký) | Tổng Giám đốc |

Vai trò chuẩn trong mỗi hội đồng: Chủ tịch, Phó chủ tịch (không phải hội đồng nào cũng có), Ủy viên phản biện (2, với hội đồng tuyển chọn/nghiệm thu), Ủy viên (thường), Ủy viên thư ký/Thư ký hành chính, Thư ký khoa học (bầu tại chỗ), Đại biểu mời dự (không có quyền biểu quyết).
Chủ nhiệm nhiệm vụ và người tham gia thực hiện KHÔNG được là thành viên hội đồng đánh giá chính nhiệm vụ của mình [PDF – Điều 3].

---

## 7. Văn bản (VanBan) — theo yêu cầu bắt buộc [PDF đối chiếu + ASSUMPTION]

Theo yêu cầu hệ thống, entity `VanBan` **chỉ** gồm 6 trường nghiệp vụ: `Nam, SoHieuVanBan, TrichYeuVanBan, NguoiKy, NgayBanHanh, VanBanDinhKem`.

Đối chiếu với PDF: mọi văn bản cụ thể xuất hiện trong tài liệu (Quyết định `.../QĐ-ĐS`, Biên bản `.../BB-ĐS`, Hợp đồng `.../QTCN-HĐ`, Công văn) đều thể hiện đủ **Số hiệu, Trích yếu (tiêu đề), Người ký, Ngày ban hành**, và thường có **văn bản/tài liệu kèm theo** (danh mục, danh sách thành viên, phụ lục...). Không phát hiện mâu thuẫn với 6 field này.
- Trường "Năm" không xuất hiện như 1 field độc lập trên các mẫu văn bản — nó được ngụ ý qua Ngày ban hành hoặc "năm kế hoạch" của danh mục. Hệ thống dùng `Nam` = năm trích từ `NgayBanHanh` hoặc năm kế hoạch áp dụng (tuỳ ngữ cảnh dùng) — **[ASSUMPTION]**.
- Trường "Nơi nhận" (danh sách đơn vị nhận) xuất hiện phổ biến trên Quyết định/Biên bản nhưng KHÔNG nằm trong 6 field yêu cầu → theo đúng chỉ đạo "không tự ý thêm business field", hệ thống **không** thêm trường này vào `VanBan`; nếu cần, đây là **[TODO/NEED_CONFIRMATION]** cho việc bổ sung sau.
- `VanBan` là một entity "văn bản chung" dùng để mô tả các tài liệu tham chiếu (Quyết định/Biên bản/Công văn/Hợp đồng ở tầm vĩ mô); các nghiệp vụ chi tiết bên trong từng loại văn bản (danh sách thành viên hội đồng, bảng điểm, bảng kinh phí...) được model bằng các entity con riêng biệt (HoiDong, ThanhVienHoiDong, PhieuChamDiem, DuToanKinhPhi...) — **không** nhét toàn bộ nội dung nghiệp vụ vào `VanBan`.
- Mỗi `NhiemVuKHCN`, `HoSoDangKyTuyenChon`, `HoiDong`, `HopDong` có thể liên kết N `VanBan` (QĐ thành lập, biên bản họp, công văn...) → quan hệ N-N qua bảng trung gian (ví dụ `NhiemVuVanBan`), vì cùng 1 văn bản (vd 1 Quyết định) có thể liên quan nhiều nhiệm vụ (danh mục nhiều nhiệm vụ trong 1 QĐ phê duyệt).

---

## 8. Danh sách đầy đủ Phụ lục/Biểu mẫu (38 số hiệu, một số có A/B/C) [PDF]

| Số | Tên | Giai đoạn |
|---|---|---|
| 01 | Phiếu đề xuất nhiệm vụ KHCN | Đề xuất |
| 02 | Danh mục đề xuất nhiệm vụ KHCN | Đề xuất |
| 03 | QĐ thành lập Hội đồng tư vấn xác định nhiệm vụ + danh sách | Xác định nhiệm vụ |
| 04 | Phiếu chấm điểm đề xuất | Xác định nhiệm vụ |
| 05 | Biên bản kiểm phiếu đánh giá đề xuất | Xác định nhiệm vụ |
| 06 | Biên bản xác định danh mục nhiệm vụ + danh mục kèm theo | Xác định nhiệm vụ |
| 07 | QĐ phê duyệt danh mục (2 mẫu: tuyển chọn / giao chủ trì) | Phê duyệt danh mục |
| 08 | Đơn đăng ký chủ trì | Đăng ký tuyển chọn |
| 09A/09B/09C | Thuyết minh Đề tài / Đề án / Dự án SXTN (+ khoản chi 1-7, TMDA phụ lục 1–8) | Đăng ký tuyển chọn |
| 10 | Tóm tắt hoạt động KHCN của tổ chức đăng ký | Đăng ký tuyển chọn |
| 11A | Lý lịch khoa học cá nhân | Đăng ký tuyển chọn |
| 11B | Giấy xác nhận phối hợp thực hiện | Đăng ký tuyển chọn |
| 12 | Biên bản mở hồ sơ | Tuyển chọn |
| 13 | QĐ thành lập Hội đồng tuyển chọn + danh sách | Tuyển chọn |
| 14 | Bảng phân công phản biện | Tuyển chọn |
| 15 | Phiếu nhận xét của ủy viên | Tuyển chọn |
| 16 | Phiếu chấm điểm hồ sơ tuyển chọn | Tuyển chọn |
| 17 | Biên bản kiểm phiếu (tuyển chọn) | Tuyển chọn |
| 18 | Bảng tổng hợp kết quả chấm điểm | Tuyển chọn |
| 19 | Biên bản họp Hội đồng tuyển chọn + phụ lục hồ sơ cần bổ sung | Tuyển chọn |
| 20 | QĐ phê duyệt tổ chức/cá nhân trúng tuyển + danh mục | Phê duyệt kết quả |
| 21 | Hợp đồng thực hiện nhiệm vụ KHCN (10 Điều) | Ký hợp đồng |
| 22 | Công văn xin gia hạn | Thực hiện |
| 23 | Phụ lục hợp đồng (gia hạn) | Thực hiện |
| 24A/24B | Báo cáo tổng kết / Báo cáo tóm tắt (+ mẫu bìa) | Kết thúc nghiên cứu |
| 25 | Biên bản đánh giá nghiệm thu cấp cơ sở | Nghiệm thu cơ sở |
| 26 | Công văn đề nghị TCT tổ chức nghiệm thu | Chuyển cấp TCT |
| 27 | QĐ thành lập Hội đồng nghiệm thu cấp TCT | Nghiệm thu TCT |
| 28 | Phiếu đánh giá, nhận xét (phản biện/ủy viên) | Nghiệm thu TCT |
| 29 | Phiếu chấm điểm đánh giá (100đ) | Nghiệm thu TCT |
| 30 | Biên bản kiểm phiếu (nghiệm thu TCT) | Nghiệm thu TCT |
| 31 | Biên bản họp Hội đồng nghiệm thu TCT | Nghiệm thu TCT |
| 32 | Biên bản xác nhận bổ sung hoàn thiện hồ sơ | Hoàn thiện hồ sơ |
| 33 | Biên bản xác nhận giao nộp hồ sơ | Giao nộp |
| 34A/34B/34C | QĐ công nhận kết quả (Đạt/Không đạt) / QĐ đình chỉ-dừng | Công nhận kết quả |
| 35 | QĐ thành lập Hội đồng điểm dừng kỹ thuật | Xử lý không hoàn thành |
| 36A/36B | Biên bản họp Hội đồng điểm dừng kỹ thuật (thanh toán thêm / hoàn trả) | Xử lý không hoàn thành |
| 37A/37B | Biên bản thanh lý hợp đồng (hoàn thành / không hoàn thành) | Thanh lý |
| 38A/38B | Công văn đăng ký nhận kết quả / Biên bản chuyển giao kết quả | Phổ biến kết quả |

---

## 9. Business rules quan trọng [PDF]

- Tối đa **9 người** tham gia 1 nhiệm vụ (kể cả chủ nhiệm); trường hợp đặc biệt tối đa **11**.
- Đơn vị có nhiệm vụ chưa hoàn thành hoặc nghiệm thu chậm ≥12 tháng → cấm tuyển chọn **24 tháng**.
- Chủ nhiệm có nhiệm vụ "không hoàn thành" (nguyên nhân chủ quan) → cấm đăng ký chủ nhiệm **3 năm**.
- Nhiệm vụ "Không đạt" cấp TCT: tổ chức chủ trì cấm tham gia tuyển chọn cấp quốc gia **3 năm** kể từ ngày kết thúc hợp đồng.
- Gia hạn hoàn thiện tối đa **60 ngày**, chỉ **1 lần**, ở cả cấp cơ sở lẫn cấp TCT.
- Không điều chỉnh nhiệm vụ trong vòng **3 tháng** trước khi kết thúc hợp đồng.
- Tạm ứng đợt 1: **30%** tổng kinh phí (khoán chi đến sản phẩm cuối cùng).
- Mức thu hồi kinh phí khi không hoàn thành do nguyên nhân chủ quan: tối thiểu **40%**, tối đa **100%** kinh phí đã sử dụng (theo NĐ 95/2014/NĐ-CP); nguyên nhân khách quan: không phải hoàn trả phần đã sử dụng hợp lệ.
- Công nhận kết quả: trong **5 ngày làm việc** kể từ khi nhận đủ hồ sơ.
- Báo cáo hiệu quả ứng dụng: định kỳ **6 tháng/lần**; khi chuyển giao kết quả: báo cáo hàng năm vào **01/11**, liên tục trong **3 năm**.
- Báo cáo tổng kết ≤120 trang; báo cáo tóm tắt ≤10 trang (bản đăng web ≤3 trang, ≥3 ảnh minh họa).
- Mốc thời gian trong năm: thông báo trước 15/4 → đề xuất trước 15/5 → phê duyệt danh mục trước 01/7 → công khai 01/7-01/8 → hồ sơ tuyển chọn chậm nhất 01/8 → hoàn thành tuyển chọn trước 15/11 → nộp thuyết minh hoàn chỉnh trước 15/12.

---

## 10. Assumption bổ sung cho hệ thống [ASSUMPTION]

- `[ASSUMPTION]` Role hệ thống kỹ thuật (ADMIN/MANAGER/STAFF/REVIEWER/USER) không có trong PDF — dùng làm role kỹ thuật tối thiểu, ánh xạ theo Ban/chức danh thực tế qua bảng phân quyền.
- `[ASSUMPTION]` Trạng thái `NhiemVuKHCN.TrangThai` là state machine tổng hợp từ nhiều mốc rời rạc trong PDF (không có 1 bảng liệt kê trạng thái duy nhất trong văn bản gốc).
- `[ASSUMPTION]` Cần entity kỹ thuật `AuditLog` cho mọi thao tác Create/Update/Delete/Submit/Approve/Reject/RequestRevision/Resubmit/Assign/Evaluate/Accept.
- `[TODO/NEED_CONFIRMATION]` Ngưỡng "≥2/3 thành viên tại phiên họp" vs "≥1/2 theo QĐ thành lập" ở Phụ lục 04/06 (mục 5).
- `[TODO/NEED_CONFIRMATION]` Điều 3 nêu Hội đồng nghiệm thu cấp TCT "5-9 thành viên" nhưng mẫu Phụ lục 30 có cột đến "Thành viên 11" — hệ thống cho phép tối đa 11 để linh hoạt, đánh dấu xác nhận.
