import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, MapPin, AlertCircle } from 'lucide-react'
import { suKienService, getErrorMessage } from '@/services/api'
import type { SuKienDto } from '@/types/api'
import { PageHeader, Modal, Button } from '@/components/ui'

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

function startOfMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1)
  const start = new Date(first)
  start.setDate(first.getDate() - first.getDay())
  return start
}

export function CalendarPage() {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [showCreate, setShowCreate] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ tieuDe: '', moTa: '', ngay: '', gioBatDau: '09:00', gioKetThuc: '10:00', diaDiem: '' })

  const queryClient = useQueryClient()

  const monthStart = new Date(viewYear, viewMonth, 1)
  const monthEnd = new Date(viewYear, viewMonth + 1, 0, 23, 59, 59)
  const gridStart = startOfMonthGrid(viewYear, viewMonth)
  const days = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart)
    d.setDate(gridStart.getDate() + i)
    return d
  })

  const { data: events = [] } = useQuery({
    queryKey: ['su-kien', viewYear, viewMonth],
    queryFn: () => suKienService.getEvents(monthStart.toISOString(), monthEnd.toISOString()),
    select: (res) => res.data,
  })

  const eventsByDay = new Map<string, SuKienDto[]>()
  for (const ev of events) {
    const key = new Date(ev.thoiGianBatDau).toDateString()
    eventsByDay.set(key, [...(eventsByDay.get(key) ?? []), ev])
  }

  const createMutation = useMutation({
    mutationFn: () =>
      suKienService.create({
        tieuDe: form.tieuDe,
        moTa: form.moTa || undefined,
        thoiGianBatDau: `${form.ngay}T${form.gioBatDau}:00`,
        thoiGianKetThuc: `${form.ngay}T${form.gioKetThuc}:00`,
        caNgay: false,
        diaDiem: form.diaDiem || undefined,
      }),
    onSuccess: () => {
      setShowCreate(false)
      setForm({ tieuDe: '', moTa: '', ngay: '', gioBatDau: '09:00', gioKetThuc: '10:00', diaDiem: '' })
      setError('')
      queryClient.invalidateQueries({ queryKey: ['su-kien'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tạo sự kiện')),
  })

  const handleCreate = () => {
    setError('')
    if (!form.tieuDe || !form.ngay) {
      setError('Vui lòng điền tiêu đề và ngày sự kiện')
      return
    }
    createMutation.mutate()
  }

  const monthLabel = monthStart.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Lịch công tác"
        description="Sự kiện, lịch họp và hoạt động của đơn vị"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={15} />
            Tạo sự kiện
          </Button>
        }
      />

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <button
            onClick={() => {
              const m = viewMonth === 0 ? 11 : viewMonth - 1
              setViewMonth(m)
              setViewYear(viewMonth === 0 ? viewYear - 1 : viewYear)
            }}
            className="rounded p-1.5 text-text-secondary hover:bg-background"
          >
            <ChevronLeft size={18} />
          </button>
          <p className="text-h3 capitalize text-text-primary">{monthLabel}</p>
          <button
            onClick={() => {
              const m = viewMonth === 11 ? 0 : viewMonth + 1
              setViewMonth(m)
              setViewYear(viewMonth === 11 ? viewYear + 1 : viewYear)
            }}
            className="rounded p-1.5 text-text-secondary hover:bg-background"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-border">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-2 py-2 text-center text-label text-text-muted">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((d) => {
            const inMonth = d.getMonth() === viewMonth
            const isToday = d.toDateString() === today.toDateString()
            const dayEvents = eventsByDay.get(d.toDateString()) ?? []
            return (
              <div
                key={d.toISOString()}
                className={`min-h-[90px] border-b border-r border-border p-1.5 last:border-r-0 ${inMonth ? '' : 'bg-background'}`}
              >
                <p className={`mb-1 text-body-sm ${isToday ? 'font-semibold text-primary' : inMonth ? 'text-text-secondary' : 'text-text-muted'}`}>
                  {d.getDate()}
                </p>
                {dayEvents.map((ev) => (
                  <div key={ev.id} className="mb-1 truncate rounded bg-primary-light px-1.5 py-0.5 text-caption text-primary" title={ev.tieuDe}>
                    {ev.tieuDe}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      {events.length === 0 ? null : (
        <div className="mt-6">
          <h2 className="mb-3 text-h3 text-text-primary">Sự kiện trong tháng</h2>
          <div className="space-y-2">
            {events.map((ev) => (
              <div key={ev.id} className="card flex items-start justify-between p-4">
                <div>
                  <p className="text-body font-medium text-text-primary">{ev.tieuDe}</p>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    {new Date(ev.thoiGianBatDau).toLocaleString('vi-VN')}
                    {ev.diaDiem && (
                      <>
                        {' · '}
                        <MapPin size={12} className="inline" /> {ev.diaDiem}
                      </>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Tạo sự kiện mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreate(false)}>
              Hủy
            </Button>
            <Button loading={createMutation.isPending} onClick={handleCreate}>
              Tạo sự kiện
            </Button>
          </>
        }
      >
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}
        <div className="space-y-4">
          <div>
            <label className="label">Tiêu đề</label>
            <input type="text" value={form.tieuDe} onChange={(e) => setForm({ ...form, tieuDe: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Ngày</label>
            <input type="date" value={form.ngay} onChange={(e) => setForm({ ...form, ngay: e.target.value })} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Giờ bắt đầu</label>
              <input type="time" value={form.gioBatDau} onChange={(e) => setForm({ ...form, gioBatDau: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Giờ kết thúc</label>
              <input type="time" value={form.gioKetThuc} onChange={(e) => setForm({ ...form, gioKetThuc: e.target.value })} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Địa điểm</label>
            <input type="text" value={form.diaDiem} onChange={(e) => setForm({ ...form, diaDiem: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Mô tả</label>
            <textarea value={form.moTa} onChange={(e) => setForm({ ...form, moTa: e.target.value })} className="input" rows={2} />
          </div>
        </div>
      </Modal>
    </div>
  )
}
