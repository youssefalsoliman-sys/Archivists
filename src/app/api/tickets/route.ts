import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const tickets = await db.ticket.findMany({
      include: {
        archiveItem: {
          include: { collection: { select: { nameAr: true, nameEn: true } } },
        },
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Fetch tickets error:', error)
    return NextResponse.json({ error: 'حدث خطأ في جلب التذاكر' }, { status: 500 })
  }
}
