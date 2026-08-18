import { useQuery } from '@tanstack/react-query'
import { suKienService } from '@/services/api'
import type { SuKienDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, PageHeader } from '@/components/ui'
import { Reveal } from '@/components/Reveal'
import { CalendarDays, MapPin } from 'lucide-react'

function groupByMonth(events: SuKienDto[]): [string, SuKienDto[]][] {
  const groups = new Map<string, SuKienDto[]>()
  for (const ev of events) {
    const d = new Date(ev.thoiGianBatDau)
    const key = d.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
    groups.set(key, [...(groups.get(key) ?? []), ev])
  }
  return Array.from(groups.entries())
}

export function PublicCalendarPage() {
  const from = new Date()
  from.setHours(0, 0, 0, 0)
  const to = new Date(from)
  to.setMonth(to.getMonth() + 3)

  const { data: events, isLoading, isError } = useQuery({
    queryKey: ['public-su-kien', from.toISOString(), to.toISOString()],
    queryFn: () => suKienService.getEvents(from.toISOString(), to.toISOString()),
    select: (res) => [...res.data].sort((a, b) => new Date(a.thoiGianBatDau).getTime() - new Date(b.thoiGianBatDau).getTime()),
  })

  return (
    <div className="mx-auto max-w-3xl animate-fade-up px-8 py-8">
      <PageHeader title="Lịch công tác" description="Sự kiện, lịch họp và hoạt động của đơn vị trong 3 tháng tới" />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message="Không thể tải lịch công tác." />
      ) : !events || events.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Không có sự kiện nào sắp tới" />
      ) : (
        <Reveal className="space-y-8">
          {groupByMonth(events).map(([month, monthEvents]) => (
            <section key={month}>
              <h2 className="mb-3 text-h3 capitalize text-text-primary">{month}</h2>
              <div className="space-y-2">
                {monthEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="card p-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-body font-medium text-text-primary">{ev.tieuDe}</p>
                        {ev.moTa && <p className="mt-1 text-body-sm text-text-secondary">{ev.moTa}</p>}
                        <p className="mt-2 text-caption text-text-muted">
                          {ev.caNgay
                            ? new Date(ev.thoiGianBatDau).toLocaleDateString('vi-VN')
                            : new Date(ev.thoiGianBatDau).toLocaleString('vi-VN')}
                          {ev.diaDiem && (
                            <>
                              {' · '}
                              <MapPin size={12} className="inline" /> {ev.diaDiem}
                            </>
                          )}
                          {ev.phongBanTen && <> · {ev.phongBanTen}</>}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </Reveal>
      )}
    </div>
  )
}
