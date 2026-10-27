import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import { fetchAttemptSummaries, type AttemptSummary } from '../../services/quizzesService'

export function StudentScoresHistoryPage() {
  const { isConfigured } = useAuth()

  const [myAttempts, setMyAttempts] = useState<AttemptSummary[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    fetchAttemptSummaries()
      .then((rows) => {
        if (!active) return
        setMyAttempts(rows)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat riwayat nilai.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  return (
    <div>
      <PageHeader
        title="Riwayat Nilai Kuis"
        description="Setiap percobaan kuis disimpan secara terpisah sehingga perkembangan latihan Anda dapat dipantau."
        action={
          <Link to="/siswa/kuis">
            <Button variant="primary" size="sm">
              Kerjakan Kuis
            </Button>
          </Link>
        }
      />

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Memuat riwayat nilai dari database...</p>
        </Card>
      ) : myAttempts.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">
            Anda belum memiliki riwayat pengerjaan kuis. Klik tombol <strong>Kerjakan Kuis</strong>{' '}
            untuk memulai latihan.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">Judul Kuis</th>
                  <th className="px-4 py-3">Percobaan</th>
                  <th className="px-4 py-3">Waktu Selesai</th>
                  <th className="px-4 py-3">Benar</th>
                  <th className="px-4 py-3">Skor</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {myAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{att.quizTitle}</p>
                      <p className="text-xs text-slate-500">{att.gradeLevel}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">Ke-{att.attemptNumber}</td>
                    <td className="px-4 py-3.5 text-slate-600">{att.submittedAt}</td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {att.correctCount} / {att.totalQuestions}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={att.score >= 75 ? 'green' : 'amber'}>{att.score}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link to={`/siswa/kuis/hasil/${att.id}`}>
                        <Button variant="secondary" size="sm">
                          Lihat Pembahasan
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
