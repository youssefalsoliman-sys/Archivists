import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const collectionId = searchParams.get('collectionId')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const materialType = searchParams.get('materialType')
    const storageLocation = searchParams.get('storageLocation')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: any = {}
    if (collectionId) where.collectionId = collectionId
    if (status) where.status = status
    if (materialType) where.materialType = materialType
    if (storageLocation) where.storageLocation = storageLocation
    if (search) {
      where.OR = [
        { ticketNumber: { contains: search } },
        { fileBoxNumber: { contains: search } },
        { notes: { contains: search } },
        { usedBy: { contains: search } },
      ]
    }

    const [items, total] = await Promise.all([
      db.archiveItem.findMany({
        where,
        include: { collection: { select: { id: true, nameAr: true, nameEn: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.archiveItem.count({ where }),
    ])

    return NextResponse.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('Fetch archive items error:', error)
    return NextResponse.json({ error: 'حدث خطأ في جلب المقتنيات' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Auto-generate ticket number
    const today = new Date()
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '')
    
    const lastItem = await db.archiveItem.findFirst({
      where: { ticketNumber: { startsWith: `ARC-${dateStr}` } },
      orderBy: { ticketNumber: 'desc' },
    })
    
    let seq = 1
    if (lastItem) {
      const parts = lastItem.ticketNumber.split('-')
      seq = parseInt(parts[2]) + 1
    }
    
    const ticketNumber = body.ticketNumber || `ARC-${dateStr}-${String(seq).padStart(4, '0')}`

    const item = await db.archiveItem.create({
      data: {
        collectionId: body.collectionId,
        fileBoxNumber: body.fileBoxNumber,
        materialType: body.materialType,
        storageLocation: body.storageLocation,
        ticketNumber,
        status: body.status || 'stored',
        usagePurpose: body.usagePurpose || null,
        checkoutDate: body.checkoutDate ? new Date(body.checkoutDate) : null,
        checkoutBy: body.checkoutBy || null,
        usedBy: body.usedBy || null,
        itemsCount: body.itemsCount || 1,
        checkoutCondition: body.checkoutCondition || null,
        returnDate: body.returnDate ? new Date(body.returnDate) : null,
        returnCondition: body.returnCondition || null,
        notes: body.notes || null,
      },
      include: { collection: true },
    })

    return NextResponse.json(item)
  } catch (error) {
    console.error('Create archive item error:', error)
    return NextResponse.json({ error: 'حدث خطأ في إنشاء المقتنية' }, { status: 500 })
  }
}
