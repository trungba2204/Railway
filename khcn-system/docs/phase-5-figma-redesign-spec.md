# Public Site Visual Redesign — Spec (Figma reference: role-adjust-53706339.figma.site)

Source of truth: 7 screenshots supplied by user (header, hero, news section, tasks section, search section, docs/notifications section, about+CTA+footer section). No live browser access was available; all values below are estimated from the screenshots at 3000px-wide resolution.

## Design tokens (extend `tailwind.config.ts`)

- `primary` (dark navy, backgrounds/logo/headings): keep existing `#0B2545` — matches reference closely.
- `primary-darkest` (utility bar, footer bg): `#0A1B33` (new).
- `secondary` (medium action blue — CTAs, active nav underline, links, buttons): `#2F5FA8` (new token; add `DEFAULT`, `hover: #244A87`, `light: #EAF1FA`). This replaces the current brick-red `accent` for all public-site usage — red does not appear anywhere in the reference.
- `background`: `#F5F7FA` (cooler light gray than current `#F7F6F5`, closer to reference's section backgrounds).
- `border`: keep `#E4E1DE` → adjust to `#E3E7EC` for public pages (cooler gray).
- Border radius: existing tight 2-6px scale already matches — no change.
- Keep the existing internal-app tokens (`accent` red etc.) untouched — they're still used by internal/admin pages; only add new tokens, don't repurpose old ones.

## Page structure (Home) — top to bottom

1. Utility bar: `bg-primary-darkest`, white text, hotline+email left, "Liên hệ / VN / EN" right.
2. Header: white bg, sticky. Circular navy logo mark "K" + 2-line title (name + org). Horizontal nav: Trang chủ · Giới thiệu · Khoa học & Công nghệ · Đề tài · Tin tức · Văn bản · Thông báo · Liên hệ. Active item: `secondary`-colored text + bottom border. "Đăng nhập" solid `secondary` button, right-aligned.
3. Hero: full-bleed dark photo background with navy overlay gradient (left darker → right lighter, photo shows through on the right). Left-aligned content: small uppercase label with a short leading dash, 3-line large bold white heading, white/light paragraph, two CTA buttons (solid `secondary` + white-outline "ghost" button). Below that, a 3-column stat row (large white numbers + small caption). The hero's bottom edge is overlapped by a white rounded card containing a 2×3 icon-grid of quick links (icon circle + label + short description each), which visually straddles the hero/next-section boundary.
4. "Tin tức & hoạt động" section: `bg-background`. Label + H2 left, "Xem tất cả tin tức →" link right. Below: 2-column (roughly 60/40) — left a large featured-article card (image, category badge, headline, excerpt, date), right a compact vertical list of 4 recent items (bullet + "TIN TỨC" label + headline + date, divided by thin borders).
5. "Nhiệm vụ khoa học & công nghệ" section: `bg-surface` (white). Label + H2 left, "Danh sách nhiệm vụ →" link right. Filter tabs row (Đang thực hiện / Đã nghiệm thu / Đã phê duyệt / Đang tuyển chọn / Tất cả — first tab active with underline). 3-column card grid: each card has a code (e.g. KHCN-2026-001) + status badge on top row, 2-line bold title, then a label:value meta list (Chủ nhiệm / Đơn vị / Lĩnh vực / Thời gian, each own line), "Xem chi tiết →" link at the bottom. Cards: white bg, thin border, no heavy shadow, small radius.
6. "Cổng tra cứu" (search/lookup) section: light blue-gray bg (`secondary-light`-ish). 2-column: left text block (label, large H2 "Tra cứu nhiệm vụ khoa học", paragraph, a quoted note with a `secondary`-colored left border bar), right a white card containing a search form (full-width text input + search icon-button beside it, 2 rows × 3 select dropdowns below, then a full-width solid `secondary` submit button "Tìm kiếm nhiệm vụ →").
7. "Văn bản – quy định" + "Thông báo mới" 2-column section: `bg-surface`. Each column has its own label+H2+"see all" link. Left: vertical list of document rows (file icon + title + meta line + trailing arrow, divided rows). Right: notification cards, each a bordered box with a date-badge (day number large + month abbreviation small, in a small blue-tinted square) beside a title + department line; the newest one has a `secondary`-colored left border accent.
8. "Về hệ thống" (about) band: full-bleed `bg-primary` (dark navy), white text. 2-column: left (label, H2, paragraph, a 2×2 checklist with checkmark icons, an outline white button "Tìm hiểu thêm →"), right a photo.
9. Final CTA band: light bg, centered content — label, H2 ("Kết nối tri thức – kiến tạo tương lai"), paragraph, two centered buttons (solid `secondary` + outline).
10. Footer: `bg-primary-darkest`, white/gray text, 4 columns (logo+tagline / "Liên kết" nav links / "Hỗ trợ" links / "Liên hệ" contact info), bottom thin-border copyright bar centered.

## Scope

- Rebuild `PublicLayout` (utility bar, header, nav) and `Footer` to match §Page structure items 1-2 and 10.
- Rebuild `HomePage` to match items 3-9, using REAL data where a matching public API already exists (News section → `baiVietService`; Documents section → `vanBanService`; the Q&A/Calendar-adjacent "Thông báo" concept has no dedicated backend entity — see Non-goals) and clearly-scoped static/placeholder content only where no backend concept exists yet (quick-link icon grid, stat counters, about band, search-form UI without wiring to a non-existent advanced filter endpoint).
- Apply the new token language (secondary blue, cooler backgrounds) consistently to the already-shipped public pages (News list/detail, Documents list/detail, Calendar, Policy Q&A, About) — lighter-touch pass, not full section-by-section reproduction (no screenshots exist for those pages; derive only the visual language, per user's explicit instruction).
- Do not touch internal/admin pages, `Layout.tsx` (internal shell), or any backend code.

## Non-goals / honest gaps (flag, don't silently invent)

- The reference's stat counters (1.248 / 326 / 89) and quick-link icon grid have no exact backend-computed equivalent yet — implement the icon grid as real navigation links to existing pages (Đề tài→`/nhiem-vu` requires login, so link public-appropriate targets: Tin tức, Văn bản, Thông báo→ no public announcements entity exists, Lịch→`/lich-cong-tac`, Cơ sở dữ liệu→no target, Liên hệ→`/gioi-thieu` or a mailto). Stat counters: either compute real counts via existing public list endpoints (e.g. count of published articles/documents) where feasible, or omit rather than fabricate numbers — no hardcoded "1.248" style fake statistics.
- "Thông báo" (Announcements/notifications) as a distinct entity does not exist in the backend (News/`BaiViet` is the closest concept). The homepage's "Thông báo mới" section will reuse published `BaiViet` items (or be visually present but sourced from real News data) rather than inventing a new content type — flagged explicitly, not silently faked.
- "Nhiệm vụ khoa học & công nghệ" section with status-tab filtering (Đang thực hiện/Đã nghiệm thu/etc.) references `NhiemVu` (tasks), which currently has NO public/anonymous read endpoint (it's an internal-only PrivateRoute module). Implementing this section with real data would require a new backend change out of this redesign's scope (visual-only task, per user's explicit "primarily a frontend visual redesign, do not modify backend unless absolutely required"). This section will be visually built but is the one section where real public data isn't available yet — flagged as a known gap requiring a future backend phase, not silently mocked as if real.
- The "Cổng tra cứu" advanced multi-select search form has no matching backend filter endpoint; the form will be built visually (inputs/selects present, matching the reference) but its submit action will route to the existing `/tim-kiếm` global search or the closest real equivalent rather than posting to a non-existent filtered-search API.

These three gaps are called out explicitly per the user's own rule: "If an API is unavailable, use temporary fallback/mock data only where necessary and clearly isolate it" — isolated here as visual-only sections with real navigation, not fake data pretending to be live content.
