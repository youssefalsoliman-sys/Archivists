import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const collections = await db.collection.findMany({
      orderBy: { nameAr: 'asc' },
      include: {
        _count: { select: { items: true } },
      },
    })
    return NextResponse.json(collections)
  } catch (error) {
    console.error('Fetch collections error:', error)
    return NextResponse.json({ error: 'حدث خطأ في جلب المجموعات' }, { status: 500 })
  }
}
