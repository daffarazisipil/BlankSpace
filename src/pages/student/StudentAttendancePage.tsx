import { useEffect, useState } from 'react'
import { Badge, type BadgeVariant } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  fetchAttendanceRecords,
  fetchAttendanceSessions,
} from '../../services/attendanceService'
import type { AttendanceRecord, AttendanceSession, AttendanceStatus } from '../../types/domain'

const statusBadgeMap: Record<AttendanceStatus, { label: string; variant: BadgeVariant }> = {
  hadir: { label: 'Hadir', variant: 'green' },
  izin: { label: 'Izin', variant: 'amber' },
  alpa: { label: 'Alpa', variant: 'red' },
}

export function StudentAttendancePage() {
  const { profile } = useAuth()

  const [sessions, setSessions] = useState<AttendanceSession[]>([])
  const [myRecords, setMyRecords] = useState<AttendanceRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    Promise.all([fetchAttendanceSessions(), fetchAttendanceRecords()])
      .then(([loadedSessions, loadedRecords]) => {
        if (!active) return
        setSessions(loadedSessions)
        setMyRecords(loadedRecords)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat riwayat kehadiran.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const hadirCount = myRecords.filter((r) => r.status === 'hadir').length
  const izinCount = myRecords.filter((r) => r.status === 'izin').length
  const alpaCount = myRecords.filter((r) => r.status === 'alpa').length

  const relevantSessions = sessions.filter((ses) => {
    const hasRecord = myRecords.some((r) => r.sessionId === ses.id)
    if (hasRecord) return true
    if (ses.gradeLevel === 'Semua Kelas') return true
    return ses.gradeLevel === profile?.gradeLevel
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Kehadiran"
        description="Rekap kehadiran Anda pada setiap pertemuan yang dicatat oleh pengajar."
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Ringkasan Statistik Kehadiran */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Total Tercatat</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {isLoading ? '...' : myRecords.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-emerald-700">Hadir</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {isLoading ? '...' : hadirCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-amber-800">Izin</p>
          <p className="mt-1 text-2xl font-bold text-amber-800">
            {isLoading ? '...' : izinCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-red-700">Alpa</p>
          <p className="mt-1 text-2xl font-bold text-red-700">
            {isLoading ? '...' : alpaCount}
          </p>
        </Card>
      </div>

      {/* Tabel Riwayat Kehadiran */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-slate-600">
            Memuat riwayat kehadiran dari database...
          </div>
        ) : relevantSessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            Belum ada catatan pertemuan untuk kelas Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Pertemuan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Keterangan Pengajar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {relevantSessions.map((session) => {
                  const record = myRecords.find((r) => r.sessionId === session.id)
                  return (
                    <tr key={session.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {session.sessionDate}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{session.title}</p>
                        {session.notes && (
                          <p className="text-xs text-slate-500">{session.notes}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {record ? (
                          <Badge variant={statusBadgeMap[record.status].variant}>
                            {statusBadgeMap[record.status].label}
                          </Badge>
                        ) : (
                          <Badge variant="slate">Belum Dicatat</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {record?.note ? record.note : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
