import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const totalItems = await db.archiveItem.count()
    const checkedOutItems = await db.archiveItem.count({ where: { status: 'checked_out' } })
    const returnedItems = await db.archiveItem.count({ where: { status: 'returned' } })
    const storedItems = await db.archiveItem.count({ where: { status: 'stored' } })
    const quarantinedItems = await db.archiveItem.count({ where: { status: 'quarantined' } })

    // Items by collection
    const itemsByCollectionRaw = await db.archiveItem.groupBy({
      by: ['collectionId'],
      _count: { id: true },
    })
    const collections = await db.collection.findMany({
      select: { id: true, nameAr: true },
    })
    const collectionMap = Object.fromEntries(collections.map((c) => [c.id, c.nameAr]))
    const itemsByCollection = itemsByCollectionRaw
      .map((item) => ({
        name: collectionMap[item.collectionId] || 'غير معروف',
        count: item._count.id,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    // Items by status
    const itemsByStatusRaw = await db.archiveItem.groupBy({
      by: ['status'],
      _count: { id: true },
    })
    const statusLabels: Record<string, string> = {
      stored: 'مخزنة',
      checked_out: 'مخرجة',
      returned: 'مرتجعة',
      quarantined: 'معزولة',
    }
    const itemsByStatus = itemsByStatusRaw.map((item) => ({
      name: statusLabels[item.status] || item.status,
      value: item._count.id,
    }))

    // Items by material type
    const itemsByMaterialTypeRaw = await db.archiveItem.groupBy({
      by: ['materialType'],
      _count: { id: true },
    })
    const materialLabels: Record<string, string> = {
      photo: 'صور',
      paper: 'أوراق',
    }
    const itemsByMaterialType = itemsByMaterialTypeRaw.map((item) => ({
      name: materialLabels[item.materialType] || item.materialType,
      value: item._count.id,
    }))

    // Items by storage location
    const itemsByStorageLocationRaw = await db.archiveItem.groupBy({
      by: ['storageLocation'],
      _count: { id: true },
    })
    const itemsByStorageLocation = itemsByStorageLocationRaw.map((item) => ({
      name: item.storageLocation,
      count: item._count.id,
    }))

    // Items by checkout condition
    const itemsByConditionRaw = await db.archiveItem.groupBy({
      by: ['checkoutCondition'],
      _count: { id: true },
      where: { checkoutCondition: { not: null } },
    })
    const conditionLabels: Record<string, string> = {
      good: 'سليمة',
      needs_followup: 'تحتاج متابعة',
      minor_damage: 'بها تلف بسيط',
    }
    const itemsByCondition = itemsByConditionRaw.map((item) => ({
      name: conditionLabels[item.checkoutCondition!] || item.checkoutCondition,
      value: item._count.id,
    }))

    // Items by usage purpose
    const itemsByUsagePurposeRaw = await db.archiveItem.groupBy({
      by: ['usagePurpose'],
      _count: { id: true },
      where: { usagePurpose: { not: null } },
    })
    const purposeLabels: Record<string, string> = {
      escan: 'اسكان',
      social_media: 'سوشيال ميديا',
      review: 'مراجعة',
    }
    const itemsByUsagePurpose = itemsByUsagePurposeRaw.map((item) => ({
      name: purposeLabels[item.usagePurpose!] || item.usagePurpose,
      count: item._count.id,
    }))

    // Recent activity
    const recentActivity = await db.archiveItem.findMany({
      include: { collection: { select: { nameAr: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    })

    return NextResponse.json({
      totalItems,
      checkedOutItems,
      returnedItems,
      storedItems,
      quarantinedItems,
      itemsByCollection,
      itemsByStatus,
      itemsByMaterialType,
      itemsByStorageLocation,
      itemsByCondition,
      itemsByUsagePurpose,
      recentActivity,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json({ error: 'حدث خطأ في جلب الإحصائيات' }, { status: 500 })
  }
}
