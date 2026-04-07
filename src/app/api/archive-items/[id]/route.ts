import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.archiveItem.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'المقتنية غير موجودة' }, { status: 404 })
    }

    const updateData: any = { ...body }
    if (updateData.checkoutDate) updateData.checkoutDate = new Date(updateData.checkoutDate)
    if (updateData.returnDate) updateData.returnDate = new Date(updateData.returnDate)
    
    // Remove fields that shouldn't be updated directly
    delete updateData.id
    delete updateData.createdAt
    delete updateData.updatedAt
    delete updateData.collection

    const item = await db.archiveItem.update({
      where: { id },
      data: updateData,
      include: { collection: true },
    })

    return NextResponse.json(item)
  } catch (error) {
    console.error('Update archive item error:', error)
    return NextResponse.json({ error: 'حدث خطأ في تحديث المقتنية' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.archiveItem.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'المقتنية غير موجودة' }, { status: 404 })
    }

    await db.archiveItem.delete({ where: { id } })

    return NextResponse.json({ message: 'تم حذف المقتنية بنجاح' })
  } catch (error) {
    console.error('Delete archive item error:', error)
    return NextResponse.json({ error: 'حدث خطأ في حذف المقتنية' }, { status: 500 })
  }
}
