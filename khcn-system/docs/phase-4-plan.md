# Phase 4 (Policy Q&A) Implementation Plan

**Spec:** `docs/phase-4-spec.md`

**Goal:** Extend the public site with read-only Policy Q&A, reusing `CauHoiChinhSach`/`CauTraLoiChinhSach` exactly as-is. The one non-mechanical risk versus Phase 1-3: `Create`/`Delete` currently rely on the controller's class-level `[Authorize]` for their authentication gate (no attribute of their own), so removing that class-level attribute requires adding `[Authorize]` back onto those two actions explicitly, or Ask/Delete silently become anonymous — a real regression, not a cosmetic one.

## Global Constraints

- No new visibility/status field on `CauHoiChinhSach`/`CauTraLoiChinhSach`.
- No new database tables, columns, or migrations.
- `AddAnswer` keeps its exact `[Authorize(Roles = "STAFF,REVIEWER,MANAGER,ADMIN")]`, byte-for-byte unchanged.
- `Create`/`Delete` must end up requiring authentication exactly as they do today (any authenticated user) — verified explicitly, not assumed.
- No public ask/answer UI — public pages are read-only.
- Do not modify Phase 1/2/3 files except the shared `App.tsx`/`AdminLayout.tsx`/`Layout.tsx` touch points those phases already established the pattern for.

---

### Task 1: Backend — public Q&A reads, explicit auth on Create/Delete

**Files:**
- Modify: `backend/src/API/Controllers/CauHoiChinhSachController.cs`

- [ ] **Step 1: Update the controller**

```csharp
[ApiController]
[Route("api/cau-hoi-chinh-sach")]
public class CauHoiChinhSachController : ControllerBase
{
    private readonly ICauHoiChinhSachService _service;
    private readonly ICurrentUserService _currentUserService;

    public CauHoiChinhSachController(ICauHoiChinhSachService service, ICurrentUserService currentUserService)
    {
        _service = service;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status) => Ok(await _service.GetAllAsync(status));

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _service.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CauHoiCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var dto = await _service.CreateAsync(request, userId.Value);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPost("{id:long}/cau-tra-loi")]
    [Authorize(Roles = "STAFF,REVIEWER,MANAGER,ADMIN")]
    public async Task<IActionResult> AddAnswer(long id, [FromBody] CauTraLoiCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var (success, error, dto) = await _service.AddAnswerAsync(id, request, userId.Value);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(dto);
    }

    [HttpDelete("{id:long}")]
    [Authorize]
    public async Task<IActionResult> Delete(long id)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var isAdmin = User.IsInRole("ADMIN");
        var (success, forbidden) = await _service.DeleteAsync(id, userId.Value, isAdmin);

        if (!success)
            return forbidden ? Forbid() : NotFound();

        return NoContent();
    }
}
```

(Only 3 changes from the current file: the class-level `[Authorize]` is removed, and `[Authorize]` is added directly above `Create` and directly above `Delete`. `GetAll`/`GetById`/`AddAnswer` bodies are untouched.)

- [ ] **Step 2: Build**

Run: `cd backend && dotnet build`
Expected: 0 errors.

- [ ] **Step 3: Run the full backend test suite**

Run: `cd backend && dotnet test`
Expected: 38 passed (baseline from Phase 3), 0 failed — no new test file needed since no service-layer logic changed; this task is verified via the E2E script in Step 4, matching Phase 3's Task 1 convention for a pure-authorization change.

- [ ] **Step 4: Real E2E verification against the running backend — including the critical regression check**

With the backend running, using real seeded credentials from `database/seed.sql`:

```bash
TOKEN_STAFF=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"staff.httqt","password":"staff123"}' | jq -r .token)
TOKEN_USER=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"<a plain USER-role account>","password":"<password>"}' | jq -r .token)

# 1. Anonymous GET collection/detail work
curl -s -o /dev/null -w "anon GET collection: %{http_code}\n" http://localhost:5000/api/cau-hoi-chinh-sach
ID=$(curl -s http://localhost:5000/api/cau-hoi-chinh-sach | jq -r '.[0].id')
curl -s -o /dev/null -w "anon GET detail: %{http_code}\n" http://localhost:5000/api/cau-hoi-chinh-sach/$ID
curl -s -o /dev/null -w "anon GET nonexistent id: %{http_code}\n" http://localhost:5000/api/cau-hoi-chinh-sach/999999

# 2. CRITICAL: anonymous Create/Delete must be 401, not silently succeed
curl -s -o /dev/null -w "anon Create (expect 401): %{http_code}\n" -X POST http://localhost:5000/api/cau-hoi-chinh-sach -H "Content-Type: application/json" -d '{"tieuDe":"x","noiDung":"x"}'
curl -s -o /dev/null -w "anon Delete (expect 401): %{http_code}\n" -X DELETE http://localhost:5000/api/cau-hoi-chinh-sach/$ID

# 3. Authenticated Create still works exactly as before (any role)
NEWID=$(curl -s -X POST http://localhost:5000/api/cau-hoi-chinh-sach -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"tieuDe":"Phase 4 test question","noiDung":"Test content"}' | jq -r .id)
echo "Created id=$NEWID"
curl -s http://localhost:5000/api/cau-hoi-chinh-sach/$NEWID | jq '.tieuDe, .trangThai'   # anonymous can see it -- no visibility gate exists

# 4. AddAnswer role restriction unchanged: STAFF succeeds, plain USER gets 403
curl -s -o /dev/null -w "STAFF answer: %{http_code}\n" -X POST http://localhost:5000/api/cau-hoi-chinh-sach/$NEWID/cau-tra-loi -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" -d '{"noiDung":"An answer"}'
curl -s -o /dev/null -w "USER answer (expect 403): %{http_code}\n" -X POST http://localhost:5000/api/cau-hoi-chinh-sach/$NEWID/cau-tra-loi -H "Authorization: Bearer $TOKEN_USER" -H "Content-Type: application/json" -d '{"noiDung":"An answer"}'
curl -s http://localhost:5000/api/cau-hoi-chinh-sach/$NEWID | jq '.trangThai'  # expect "DA_TRA_LOI" now, visible anonymously

# 5. Delete: owner can delete (if still unanswered use a fresh question), non-owner cannot
NEWID2=$(curl -s -X POST http://localhost:5000/api/cau-hoi-chinh-sach -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" -d '{"tieuDe":"delete test","noiDung":"x"}' | jq -r .id)
curl -s -o /dev/null -w "non-owner USER delete (expect 403): %{http_code}\n" -X DELETE http://localhost:5000/api/cau-hoi-chinh-sach/$NEWID2 -H "Authorization: Bearer $TOKEN_USER"
curl -s -o /dev/null -w "owner STAFF delete (expect 204): %{http_code}\n" -X DELETE http://localhost:5000/api/cau-hoi-chinh-sach/$NEWID2 -H "Authorization: Bearer $TOKEN_STAFF"
```

If a plain `USER`-role seeded account isn't available in `database/seed.sql`, substitute any role known to be outside `STAFF,REVIEWER,MANAGER,ADMIN` for the negative checks, or note precisely why none exists and adjust the check to use the closest available non-privileged account, reporting the substitution explicitly.

Report every status code — Step 2 (the 401 checks) is the most important part of this report.

- [ ] **Step 5: Inspect `git diff`**

Confirm exactly 3 attribute-related changes (class-level `[Authorize]` removed, `[Authorize]` added above `Create`, `[Authorize]` added above `Delete`) and nothing else in the file changed.

- [ ] **Step 6: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add backend/src/API/Controllers/CauHoiChinhSachController.cs
git commit -m "feat: make Policy Q&A read endpoints public, preserve Create/Delete auth explicitly"
```

---

### Task 2: Frontend — relocate internal Policy Q&A management under `/quan-tri/hoi-dap-chinh-sach`

**Files:**
- Create: `frontend/src/pages/Admin/PolicyQuestions/ListPage.tsx` (moved, renamed `AdminPolicyQuestionsListPage`)
- Create: `frontend/src/pages/Admin/PolicyQuestions/DetailPage.tsx` (moved, renamed `AdminPolicyQuestionsDetailPage`)
- Delete: `frontend/src/pages/PolicyQuestions/{ListPage,DetailPage}.tsx`
- Modify: `frontend/src/pages/Admin/AdminLayout.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/components/Layout.tsx`

- [ ] **Step 1: Create `frontend/src/pages/Admin/PolicyQuestions/ListPage.tsx`**

Copy `frontend/src/pages/PolicyQuestions/ListPage.tsx` verbatim except:
- Rename exported function `PolicyQuestionsListPage` → `AdminPolicyQuestionsListPage`.
- Strip the outer `<div className="mx-auto max-w-5xl px-8 py-8">` wrapper down to its children (`AdminLayout`'s own container supplies width/padding, matching the established `AdminUsersPage`/`AdminNewsListPage`/etc. pattern).
- `` navigate(`/hoi-dap-chinh-sach/${q.id}`) `` → `` navigate(`/quan-tri/hoi-dap-chinh-sach/${q.id}`) ``

- [ ] **Step 2: Create `frontend/src/pages/Admin/PolicyQuestions/DetailPage.tsx`**

Copy `frontend/src/pages/PolicyQuestions/DetailPage.tsx` verbatim except:
- Rename exported function `PolicyQuestionsDetailPage` → `AdminPolicyQuestionsDetailPage`.
- `<BackLink to="/hoi-dap-chinh-sach" label="Danh sách câu hỏi" />` → `<BackLink to="/quan-tri/hoi-dap-chinh-sach" label="Danh sách câu hỏi" />`
- Keep the `max-w-3xl` wrapper as-is (a detail/reading page, same reasoning as News/Documents detail pages).

- [ ] **Step 3: Delete the old files**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git rm frontend/src/pages/PolicyQuestions/ListPage.tsx frontend/src/pages/PolicyQuestions/DetailPage.tsx
```

- [ ] **Step 4: Add "Hỏi đáp chính sách" to `AdminLayout.tsx`'s nav**

```tsx
import { NavLink, Outlet } from 'react-router-dom'
import { Users2, Building2, Landmark, Newspaper, FileText, CalendarDays, MessageCircleQuestion } from 'lucide-react'

const adminNav = [
  { label: 'Tin tức', path: '/quan-tri/tin-tuc', icon: Newspaper },
  { label: 'Văn bản', path: '/quan-tri/van-ban', icon: FileText },
  { label: 'Lịch công tác', path: '/quan-tri/lich-cong-tac', icon: CalendarDays },
  { label: 'Hỏi đáp chính sách', path: '/quan-tri/hoi-dap-chinh-sach', icon: MessageCircleQuestion },
  { label: 'Người dùng', path: '/quan-tri/nguoi-dung', icon: Users2 },
  { label: 'Phòng ban', path: '/quan-tri/phong-ban', icon: Building2 },
  { label: 'Đảng ủy / Chi bộ', path: '/quan-tri/chi-bo', icon: Landmark },
]
```

- [ ] **Step 5: Update `App.tsx` routing**

Remove the two top-level `/hoi-dap-chinh-sach*` `PrivateRoute` blocks. Replace the imports:

```tsx
import { PolicyQuestionsListPage } from '@/pages/PolicyQuestions/ListPage'
import { PolicyQuestionsDetailPage } from '@/pages/PolicyQuestions/DetailPage'
```

with:

```tsx
import { AdminPolicyQuestionsListPage } from '@/pages/Admin/PolicyQuestions/ListPage'
import { AdminPolicyQuestionsDetailPage } from '@/pages/Admin/PolicyQuestions/DetailPage'
```

Add nested routes under `/quan-tri`:

```tsx
        <Route path="hoi-dap-chinh-sach" element={<AdminPolicyQuestionsListPage />} />
        <Route path="hoi-dap-chinh-sach/:id" element={<AdminPolicyQuestionsDetailPage />} />
```

- [ ] **Step 6: Remove "Hỏi đáp chính sách" from `Layout.tsx`'s internal top-nav**

Remove the `{ label: 'Hỏi đáp chính sách', path: '/hoi-dap-chinh-sach', icon: MessageCircleQuestion }` entry from `navItems`, and remove the now-unused `MessageCircleQuestion` import if it's not used elsewhere in the file (check first).

- [ ] **Step 7: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: 0 errors. `grep -rn "pages/PolicyQuestions/" frontend/src` should return nothing.

- [ ] **Step 8: Functional verification through the dev proxy**

With backend and dev server running, log in as STAFF, confirm `/quan-tri/hoi-dap-chinh-sach`'s data source works through the `:5173` proxy (authenticated `GET /api/cau-hoi-chinh-sach`), confirm the AdminLayout nav shows the new tab, confirm the old top-level `/hoi-dap-chinh-sach` route is gone from `App.tsx`'s table, confirm the ask-question flow still works end-to-end (POST as STAFF, retrievable via GET).

- [ ] **Step 9: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Admin/PolicyQuestions frontend/src/pages/Admin/AdminLayout.tsx frontend/src/App.tsx frontend/src/components/Layout.tsx
git commit -m "refactor: move internal Policy Q&A management under /quan-tri/hoi-dap-chinh-sach"
```

---

### Task 3: Frontend — public Policy Q&A list and detail pages

**Files:**
- Create: `frontend/src/pages/Public/PolicyQuestionsListPage.tsx`
- Create: `frontend/src/pages/Public/PolicyQuestionsDetailPage.tsx`
- Modify: `frontend/src/App.tsx`

- [ ] **Step 1: Create `frontend/src/pages/Public/PolicyQuestionsListPage.tsx`**

```tsx
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { cauHoiChinhSachService } from '@/services/api'
import type { CauHoiListDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, PageHeader, StatusBadge } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'
import { MessageCircleQuestion } from 'lucide-react'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  MO: { label: 'Chờ trả lời', tone: 'warning' },
  DA_TRA_LOI: { label: 'Đã trả lời', tone: 'success' },
}

export function PublicPolicyQuestionsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''

  const { data: questions, isLoading, isError } = useQuery({
    queryKey: ['public-cau-hoi-chinh-sach', status],
    queryFn: () => cauHoiChinhSachService.getAll(status || undefined),
    select: (res) => res.data,
  })

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <PageHeader title="Hỏi đáp chính sách" description="Câu hỏi và giải đáp về chính sách, quy định của đơn vị" />

      <div className="mb-4 flex gap-2">
        {[
          { value: '', label: 'Tất cả' },
          { value: 'MO', label: 'Chờ trả lời' },
          { value: 'DA_TRA_LOI', label: 'Đã trả lời' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSearchParams(tab.value ? { status: tab.value } : {})}
            className={`rounded px-3 py-1.5 text-body-sm font-medium transition-colors ${
              status === tab.value ? 'bg-primary text-white' : 'border border-border text-text-secondary hover:bg-background'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message="Không thể tải danh sách câu hỏi." />
      ) : !questions || questions.length === 0 ? (
        <EmptyState icon={MessageCircleQuestion} title="Chưa có câu hỏi nào" />
      ) : (
        <div className="space-y-2">
          {questions.map((q: CauHoiListDto) => {
            const meta = statusMeta[q.trangThai] ?? { label: q.trangThai, tone: 'neutral' as BadgeTone }
            return (
              <Link key={q.id} to={`/hoi-dap-chinh-sach/${q.id}`} className="card flex items-center justify-between gap-4 p-4 hover:border-primary">
                <div className="min-w-0">
                  <p className="truncate text-body font-medium text-text-primary">{q.tieuDe}</p>
                  <p className="mt-1 text-caption text-text-muted">
                    {q.nguoiHoiHoTen ?? 'Ẩn danh'} · {new Date(q.createdAt).toLocaleDateString('vi-VN')} · {q.soCauTraLoi} trả lời
                  </p>
                </div>
                <StatusBadge label={meta.label} tone={meta.tone} />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/src/pages/Public/PolicyQuestionsDetailPage.tsx`**

```tsx
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { cauHoiChinhSachService } from '@/services/api'
import type { CauHoiDto } from '@/types/api'
import { LoadingState, ErrorState, StatusBadge, SectionCard } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  MO: { label: 'Chờ trả lời', tone: 'warning' },
  DA_TRA_LOI: { label: 'Đã trả lời', tone: 'success' },
}

export function PublicPolicyQuestionsDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: question, isLoading, error } = useQuery<CauHoiDto>({
    queryKey: ['public-cau-hoi-chinh-sach', id],
    queryFn: async () => (await cauHoiChinhSachService.getById(Number(id))).data,
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )

  if (error || !question)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không tìm thấy câu hỏi." />
        <Link to="/hoi-dap-chinh-sach" className="mt-4 inline-block text-body-sm font-medium text-primary hover:underline">
          ← Quay lại danh sách câu hỏi
        </Link>
      </div>
    )

  const meta = statusMeta[question.trangThai] ?? { label: question.trangThai, tone: 'neutral' as BadgeTone }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <Link to="/hoi-dap-chinh-sach" className="mb-4 inline-block text-body-sm font-medium text-primary hover:underline">
        ← Danh sách câu hỏi
      </Link>

      <div className="flex items-start justify-between gap-4">
        <h1 className="text-display text-text-primary">{question.tieuDe}</h1>
        <StatusBadge label={meta.label} tone={meta.tone} />
      </div>
      <p className="mt-2 text-body-sm text-text-muted">
        {question.nguoiHoiHoTen ?? 'Ẩn danh'} · {new Date(question.createdAt).toLocaleDateString('vi-VN')}
      </p>

      <div className="mt-6 space-y-5">
        <SectionCard title="Nội dung câu hỏi">
          <p className="whitespace-pre-line text-body text-text-primary">{question.noiDung}</p>
        </SectionCard>

        <SectionCard title={`Câu trả lời (${question.cauTraLoi.length})`}>
          {question.cauTraLoi.length === 0 ? (
            <p className="text-body-sm text-text-muted">Chưa có câu trả lời nào.</p>
          ) : (
            <div className="space-y-4">
              {question.cauTraLoi.map((a) => (
                <div key={a.id} className="rounded border border-border p-4">
                  <p className="whitespace-pre-line text-body text-text-primary">{a.noiDung}</p>
                  <p className="mt-2 text-caption text-text-muted">
                    {a.nguoiTraLoiHoTen ?? '—'} · {new Date(a.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Wire routes in `App.tsx`**

```tsx
      <Route
        path="/hoi-dap-chinh-sach"
        element={
          <PublicRoute>
            <PublicPolicyQuestionsListPage />
          </PublicRoute>
        }
      />
      <Route
        path="/hoi-dap-chinh-sach/:id"
        element={
          <PublicRoute>
            <PublicPolicyQuestionsDetailPage />
          </PublicRoute>
        }
      />
```

Add imports:

```tsx
import { PublicPolicyQuestionsListPage } from '@/pages/Public/PolicyQuestionsListPage'
import { PublicPolicyQuestionsDetailPage } from '@/pages/Public/PolicyQuestionsDetailPage'
```

- [ ] **Step 4: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: 0 errors.

- [ ] **Step 5: Full real E2E through the dev proxy**

```bash
curl -s http://localhost:5173/api/cau-hoi-chinh-sach | jq 'length'                     # anonymous, real data
curl -s http://localhost:5173/api/cau-hoi-chinh-sach/$NEWID | jq '.tieuDe, .cauTraLoi'  # detail with answers, via proxy
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:5173/api/cau-hoi-chinh-sach -H "Content-Type: application/json" -d '{}'  # still 401 through the proxy
```

- [ ] **Step 6: Full Phase 4 regression pass**

Run fresh: `cd backend && dotnet build && dotnet test` (confirm no drift), confirm `/quan-tri/hoi-dap-chinh-sach` still resolves, confirm Phase 1-3's endpoints still respond (`GET /api/bai-viet`, `GET /api/van-ban`, `GET /api/su-kien` all anonymous 200 through the proxy), confirm their admin routes (`/quan-tri/tin-tuc`, `/quan-tri/van-ban`, `/quan-tri/lich-cong-tac`) are still present in `App.tsx`.

- [ ] **Step 7: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Public/PolicyQuestionsListPage.tsx frontend/src/pages/Public/PolicyQuestionsDetailPage.tsx frontend/src/App.tsx
git commit -m "feat: public policy Q&A list/detail pages with real data"
```

---

## Self-Review

**Spec coverage:** §5 backend (incl. the Create/Delete explicit-auth fix) → Task 1. §6 frontend route relocation + public pages → Tasks 2-3. §12 test cases → Task 1 Step 4 (all 8 covered). §13 E2E scenarios → Task 1 Step 4 + Task 3 Step 5. §14 acceptance criteria → covered across all tasks' verification steps, consolidated in the final report.

**Placeholder scan:** `<a plain USER-role account>` in Task 1 Step 4 is a deliberate fill-from-seed-data placeholder (same convention as prior phases' credential placeholders), with an explicit fallback instruction if none exists — not a design gap.

**Type consistency:** `CauHoiListDto`/`CauHoiDto`/`CauTraLoiDto` fields used in Task 3 match `frontend/src/types/api.ts` exactly (unchanged). `cauHoiChinhSachService.getAll(status?)`/`getById(id)` signatures used identically to the existing internal pages. Component names (`AdminPolicyQuestionsListPage`, `AdminPolicyQuestionsDetailPage`, `PublicPolicyQuestionsListPage`, `PublicPolicyQuestionsDetailPage`) each defined once, referenced identically in `App.tsx`.

No gaps found requiring new tasks.
