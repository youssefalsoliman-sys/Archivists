import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import ExcelJS from 'exceljs'

const STATUS_LABELS: Record<string, string> = {
  stored: 'مخزنة',
  checked_out: 'مخرجة',
  returned: 'مرتجعة',
  quarantined: 'معزولة',
}

const MATERIAL_LABELS: Record<string, string> = {
  photo: 'صور',
  paper: 'أوراق',
}

const CONDITION_LABELS: Record<string, string> = {
  good: 'سليمة',
  needs_followup: 'تحتاج متابعة',
  minor_damage: 'بها تلف بسيط',
  has_notes: 'بها ملاحظات',
  has_damage: 'بها تلف',
}

const PURPOSE_LABELS: Record<string, string> = {
  escan: 'اسكان',
  social_media: 'سوشيال ميديا',
  review: 'مراجعة',
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const collectionId = searchParams.get('collectionId')
    const status = searchParams.get('status')
    const materialType = searchParams.get('materialType')
    const storageLocation = searchParams.get('storageLocation')
    const search = searchParams.get('search')

    const where: Record<string, unknown> = {}

    if (collectionId && collectionId !== 'all') where.collectionId = collectionId
    if (status && status !== 'all') where.status = status
    if (materialType && materialType !== 'all') where.materialType = materialType
    if (storageLocation && storageLocation !== 'all') where.storageLocation = storageLocation
    if (search) {
      where.OR = [
        { ticketNumber: { contains: search } },
        { fileBoxNumber: { contains: search } },
      ]
    }

    const items = await db.archiveItem.findMany({
      where,
      include: { collection: { select: { nameAr: true, nameEn: true } } },
      orderBy: { updatedAt: 'desc' },
    })

    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'نظام إدارة الأرشيف'
    workbook.created = new Date()

    const sheet = workbook.addWorksheet('المقتنيات', {
      properties: { defaultColWidth: 18, rtlMode: true },
    })

    // Header styling
    const headerFill = {
      type: 'pattern' as const,
      pattern: 'solid' as const,
      fgColor: { argb: 'FF06444C' },
    }
    const headerFont = {
      name: 'Arial',
      size: 11,
      bold: true,
      color: { argb: 'FFFFFFFF' },
    }
    const headerAlignment = { horizontal: 'center' as const, vertical: 'middle' as const, wrapText: true }
    const dataFont = { name: 'Arial', size: 10, color: { argb: 'FF06444C' } }
    const dataAlignment = { horizontal: 'right' as const, vertical: 'middle' as const, wrapText: true }

    // Title row
    sheet.mergeCells('B2:N2')
    const titleCell = sheet.getCell('B2')
    titleCell.value = 'تقرير مقتنيات الأرشيف'
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FF06444C' } }
    titleCell.alignment = { horizontal: 'center' as const, vertical: 'middle' as const }
    sheet.getRow(2).height = 36

    // Date row
    sheet.mergeCells('B3:N3')
    const dateCell = sheet.getCell('B3')
    dateCell.value = `تاريخ التصدير: ${new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })} | إجمالي السجلات: ${items.length}`
    dateCell.font = { name: 'Arial', size: 10, color: { argb: 'FF4A5A5C' } }
    dateCell.alignment = { horizontal: 'center' as const, vertical: 'middle' as const }
    sheet.getRow(3).height = 22

    // Headers
    const headers = [
      'م',
      'Ticket Number',
      'اسم الكولكشن',
      'رقم الفايل/البوكس/الوثيقة',
      'نوع المادة',
      'مكان الحفظ',
      'الحالة',
      'غرض الاستخدام',
      'تاريخ الإخراج',
      'اسم من أخرج الوثيقة',
      'اسم المستخدم للوثيقة',
      'عدد العناصر',
      'حالة المادة عند الخروج',
      'حالة المادة عند الإرجاع',
      'تاريخ الإرجاع',
      'ملاحظات',
    ]

    const headerRow = sheet.getRow(5)
    headerRow.height = 32
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 2)
      cell.value = header
      cell.fill = headerFill
      cell.font = headerFont
      cell.alignment = headerAlignment
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFC8C5B8' } },
        bottom: { style: 'thin', color: { argb: 'FFC8C5B8' } },
        left: { style: 'thin', color: { argb: 'FFC8C5B8' } },
        right: { style: 'thin', color: { argb: 'FFC8C5B8' } },
      }
    })

    // Data rows
    items.forEach((item, index) => {
      const row = sheet.getRow(index + 6)
      row.height = 24

      const values = [
        index + 1,
        item.ticketNumber,
        item.collection.nameAr,
        item.fileBoxNumber,
        MATERIAL_LABELS[item.materialType] || item.materialType,
        item.storageLocation,
        STATUS_LABELS[item.status] || item.status,
        PURPOSE_LABELS[item.usagePurpose || ''] || item.usagePurpose || '-',
        item.checkoutDate ? new Date(item.checkoutDate).toLocaleDateString('ar-EG') : '-',
        item.checkoutBy || '-',
        item.usedBy || '-',
        item.itemsCount,
        CONDITION_LABELS[item.checkoutCondition || ''] || item.checkoutCondition || '-',
        CONDITION_LABELS[item.returnCondition || ''] || item.returnCondition || '-',
        item.returnDate ? new Date(item.returnDate).toLocaleDateString('ar-EG') : '-',
        item.notes || '-',
      ]

      values.forEach((value, colIndex) => {
        const cell = row.getCell(colIndex + 2)
        cell.value = value
        cell.font = dataFont
        cell.alignment = dataAlignment
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE0DDD0' } },
          bottom: { style: 'thin', color: { argb: 'FFE0DDD0' } },
          left: { style: 'thin', color: { argb: 'FFE0DDD0' } },
          right: { style: 'thin', color: { argb: 'FFE0DDD0' } },
        }
        // Alternating row colors
        if (index % 2 === 1) {
          cell.fill = {
            type: 'pattern' as const,
            pattern: 'solid' as const,
            fgColor: { argb: 'FFF5F4EC' },
          }
        }
      })
    })

    // Summary sheet
    const summarySheet = workbook.addWorksheet('ملخص', {
      properties: { defaultColWidth: 20, rtlMode: true },
    })

    // Title
    summarySheet.mergeCells('B2:D2')
    const sTitle = summarySheet.getCell('B2')
    sTitle.value = 'ملخص المقتنيات'
    sTitle.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FF06444C' } }
    sTitle.alignment = { horizontal: 'center' as const, vertical: 'middle' as const }
    summarySheet.getRow(2).height = 36

    // Status summary
    const statusCounts: Record<string, number> = {}
    const collectionCounts: Record<string, number> = {}
    const materialCounts: Record<string, number> = {}

    items.forEach((item) => {
      const statusLabel = STATUS_LABELS[item.status] || item.status
      statusCounts[statusLabel] = (statusCounts[statusLabel] || 0) + 1
      collectionCounts[item.collection.nameAr] = (collectionCounts[item.collection.nameAr] || 0) + 1
      const matLabel = MATERIAL_LABELS[item.materialType] || item.materialType
      materialCounts[matLabel] = (materialCounts[matLabel] || 0) + 1
    })

    // Status table
    const sHeaderRow = summarySheet.getRow(4)
    sHeaderRow.height = 28
    ;['الحالة', 'العدد'].forEach((h, i) => {
      const c = sHeaderRow.getCell(i + 2)
      c.value = h
      c.fill = headerFill
      c.font = headerFont
      c.alignment = headerAlignment
    })

    Object.entries(statusCounts).forEach(([key, val], i) => {
      const row = summarySheet.getRow(i + 5)
      row.getCell(2).value = key
      row.getCell(2).font = dataFont
      row.getCell(2).alignment = dataAlignment
      row.getCell(3).value = val
      row.getCell(3).font = dataFont
      row.getCell(3).alignment = { horizontal: 'center' as const, vertical: 'middle' as const }
      if (i % 2 === 1) {
        row.getCell(2).fill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FFF5F4EC' } }
        row.getCell(3).fill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FFF5F4EC' } }
      }
    })

    // Collection summary
    const collStartRow = Object.keys(statusCounts).length + 7
    summarySheet.mergeCells(`B${collStartRow}:D${collStartRow}`)
    const collTitle = summarySheet.getCell(`B${collStartRow}`)
    collTitle.value = 'المقتنيات حسب الكولكشن'
    collTitle.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FF06444C' } }
    collTitle.alignment = { horizontal: 'center' as const, vertical: 'middle' as const }
    summarySheet.getRow(collStartRow).height = 30

    const collHeaderRow = summarySheet.getRow(collStartRow + 1)
    collHeaderRow.height = 28
    ;['اسم الكولكشن', 'عدد المقتنيات'].forEach((h, i) => {
      const c = collHeaderRow.getCell(i + 2)
      c.value = h
      c.fill = headerFill
      c.font = headerFont
      c.alignment = headerAlignment
    })

    const sortedCollections = Object.entries(collectionCounts).sort((a, b) => b[1] - a[1])
    sortedCollections.forEach(([key, val], i) => {
      const row = summarySheet.getRow(collStartRow + 2 + i)
      row.getCell(2).value = key
      row.getCell(2).font = dataFont
      row.getCell(2).alignment = dataAlignment
      row.getCell(3).value = val
      row.getCell(3).font = dataFont
      row.getCell(3).alignment = { horizontal: 'center' as const, vertical: 'middle' as const }
      if (i % 2 === 1) {
        row.getCell(2).fill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FFF5F4EC' } }
        row.getCell(3).fill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FFF5F4EC' } }
      }
    })

    // Column widths
    sheet.getColumn(2).width = 6
    sheet.getColumn(3).width = 24
    sheet.getColumn(4).width = 36
    sheet.getColumn(5).width = 24
    sheet.getColumn(6).width = 14
    sheet.getColumn(7).width = 16
    sheet.getColumn(8).width = 12
    sheet.getColumn(9).width = 18
    sheet.getColumn(10).width = 16
    sheet.getColumn(11).width = 22
    sheet.getColumn(12).width = 22
    sheet.getColumn(13).width = 12
    sheet.getColumn(14).width = 20
    sheet.getColumn(15).width = 20
    sheet.getColumn(16).width = 16
    sheet.getColumn(17).width = 28

    const buffer = await workbook.xlsx.writeBuffer()

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="archive-items-${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'فشل في تصدير الملف' }, { status: 500 })
  }
}
