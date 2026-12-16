import { http, HttpResponse } from 'msw'

const exams = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Ulangan Matematika Bab 2',
    subject: 'Matematika',
    class_name: '6A',
    status: 'draft',
    created_at: '2026-12-10T08:00:00Z',
    updated_at: '2026-12-10T08:00:00Z',
  },
]

export const handlers = [
  http.get('*/v1/exams', () => HttpResponse.json({ exams, limit: 100, offset: 0 })),
  http.post('*/v1/exams', async ({ request }: { request: Request }) => {
    const body = (await request.json()) as Record<string, unknown>
    const exam = {
      id: '22222222-2222-4222-8222-222222222222',
      title: String(body.title ?? ''),
      subject: typeof body.subject === 'string' ? body.subject : undefined,
      class_name: typeof body.class_name === 'string' ? body.class_name : undefined,
      status: 'draft',
      created_at: '2026-12-16T08:00:00Z',
      updated_at: '2026-12-16T08:00:00Z',
    }
    return HttpResponse.json(exam, { status: 201 })
  }),
  http.patch('*/v1/exams/:id', async ({ params, request }: { params: Record<string, string>; request: Request }) => {
    const body = (await request.json()) as Record<string, unknown>
    const base = exams.find((e) => e.id === params.id) ?? exams[0]
    return HttpResponse.json({ ...base, ...body, updated_at: '2026-12-16T09:00:00Z' })
  }),
  http.delete('*/v1/exams/:id', ({ params }: { params: Record<string, string> }) => {
    const base = exams.find((e) => e.id === params.id) ?? exams[0]
    return HttpResponse.json({ ...base, status: 'archived', updated_at: '2026-12-16T09:00:00Z' })
  }),
]
