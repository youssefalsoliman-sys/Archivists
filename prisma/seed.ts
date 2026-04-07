import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const collections = [
  { nameEn: "Mohamed Moustafa Nadim Collection", nameAr: "مجموعة محمد مصطفى نديم" },
  { nameEn: "Saad Nadim Collection", nameAr: "مجموعة سعد نديم" },
  { nameEn: "Assad Nadim Collection", nameAr: "مجموعة أسعد نديم" },
  { nameEn: "Nawal Elmessiri Collection", nameAr: "مجموعة نوال المسيري" },
  { nameEn: "Tarek Swelim Collection", nameAr: "مجموعة طارق سويلم" },
  { nameEn: "Nabil Swelim Collection", nameAr: "مجموعة نبيل سويلم" },
  { nameEn: "Fayza Heikal Collection", nameAr: "مجموعة فايزة هيكل" },
  { nameEn: "Nimat Abu Bakr Collection", nameAr: "مجموعة نعمت أبو بكر" },
  { nameEn: "Lorraine Killen Collection", nameAr: "مجموعة لورين كيلين" },
  { nameEn: "Mahmoud Afifi Collection", nameAr: "مجموعة محمود عفيفي" },
  { nameEn: "Talaat Harb Personal Collection", nameAr: "مقتنيات طلعت حرب" },
  { nameEn: "Bouthina ElNahry Collection", nameAr: "مجموعة بثينة النهري" },
  { nameEn: "Anan Nadim Collection", nameAr: "مجموعة عنان نديم" },
  { nameEn: "Assad Nadim & Nawal Elmessiri Family Collection", nameAr: "أسعد نديم ونوال المسيري" },
  { nameEn: "Amal Amer & Ashraf Ghorbal Family Collection", nameAr: "أشرف غربال وأمل عامر" },
  { nameEn: "Mona Fahmy & Mostafa Nabil Family Collection", nameAr: "منى فهمي ومصطفى نبيل" },
  { nameEn: "Fawzeya ElMaghraby & Mostafa Elnahas Family Collection", nameAr: "فوزية المغربي ومصطفى النحاس" },
  { nameEn: "Heba Hafez Family Collection (The Great-Granddaughter of Qasim Amin)", nameAr: "عائلة هبة حافظ (حفيدة حفيدة قاسم آمين)" },
  { nameEn: "Fateem Family Collection", nameAr: "عائلة فطيم" },
  { nameEn: "Ali Atif Family Collection", nameAr: "عائلة علي عاطف" },
  { nameEn: "Bayt Al-Suhaymi Area Conservation Project", nameAr: "مشروع ترميم منطقة بيت السحيمى" },
  { nameEn: "Haret Al-Sukariyya Project", nameAr: "مشروع حارة السكرية" },
  { nameEn: "Al-Mu'Izz Street Project", nameAr: "مشروع شارع المعز" },
  { nameEn: "Historic Doors Of Cairo Project", nameAr: "مشروع توثيق أبواب القاهرة" },
  { nameEn: "Traditional Arts & Crafts Project", nameAr: "مشروع الفنون والحِرَف التقليدية" },
  { nameEn: "Nubia Collection", nameAr: "مجموعة النوبة" },
  { nameEn: "Living Archive (Diana Market)", nameAr: "الأرشيف الحي (سوق ديانا)" },
  { nameEn: "Coptic Museum", nameAr: "المتحف القبطى" },
  { nameEn: "Egyptian Museum", nameAr: "المتحف المصرى" },
  { nameEn: "Museum Of Islamic Art", nameAr: "متحف الفن الإسلامى" },
  { nameEn: "National Museum Of Egyptian Civilization (NMEC)", nameAr: "متحف الحضارة المصري" },
  { nameEn: "Egyptian Antiquities Service", nameAr: "خدمة الآثار المصرية" },
  { nameEn: "NADIM Company Archive", nameAr: "أرشيف شركة نديم للصناعات الخشبية" },
  { nameEn: "Guidebook To The Woodwork Of Historic Cairo", nameAr: "دليل النجارة الخشبية في القاهرة التاريخية" },
  { nameEn: "GIS Mapping Of Historic Cairo", nameAr: "الرسم الخرائطي بنظم المعلومات الجغرافية للقاهرة التاريخية" },
  { nameEn: "Historic Cairo", nameAr: "القاهرة التاريخية" },
  { nameEn: "Ancient Egypt", nameAr: "مصر القديمة" },
  { nameEn: "Coptic", nameAr: "قبطى" },
  { nameEn: "Zay Aslu", nameAr: "زي أصله" },
  { nameEn: "Art D'Egypte Collaborations", nameAr: "آرت ديجيبت" },
  { nameEn: "Egyptian Mamluk Room: In Praise Of The Craftsman", nameAr: "قاعة المماليك المصرية - في مديح الصانع" },
  { nameEn: "Art Dubai 2024", nameAr: "معرض الفن بدبي 2024" },
  { nameEn: "Cairo Design Week: Zay Aslu Exhibition", nameAr: "أسبوع القاهرة للتصميم: معرض زي أصله" },
  { nameEn: "Annual Photography Competition", nameAr: "المسابقة السنوية للتصوير الفوتوغرافي لمؤسسة نديم" },
  { nameEn: "Public Talks And Scholarly Presentations", nameAr: "المحاضرات العامة والعروض الأكاديمية" },
  { nameEn: "Sanay'et Masr", nameAr: "صنايعية مصر" },
  { nameEn: "Samira Shokralla & Fayez Guindi Family Collection", nameAr: "سميرة شكرالله وفايز جنيدي" },
  { nameEn: "Adham Nadim Collection", nameAr: "مجموعة أدهم نديم" },
  { nameEn: "Kuwait War", nameAr: "حرب الكويت" },
  { nameEn: "Muhammad Ali Street", nameAr: "شارع محمد على" },
  { nameEn: "Al-Ghouriyya", nameAr: "الغورية" },
  { nameEn: "Woodworking (Arabesque Carpenters)", nameAr: "الأعمال الخشبية" },
  { nameEn: "Talli", nameAr: "التلي" },
]

async function main() {
  console.log('Seeding database...')

  // Create admin user
  await prisma.user.upsert({
    where: { email: 'admin@archive.com' },
    update: {},
    create: {
      name: 'مدير النظام',
      email: 'admin@archive.com',
      password: 'admin123',
      role: 'admin',
    },
  })
  console.log('✅ Admin user created')

  // Create collections
  for (const col of collections) {
    await prisma.collection.upsert({
      where: { id: `col-${col.nameEn.replace(/\s+/g, '-').toLowerCase()}` },
      update: {},
      create: {
        id: `col-${col.nameEn.replace(/\s+/g, '-').toLowerCase()}`,
        ...col,
      },
    })
  }
  console.log(`✅ ${collections.length} collections created`)

  // Create some sample archive items for dashboard testing
  const allCollections = await prisma.collection.findMany()
  const statuses = ['stored', 'stored', 'stored', 'checked_out', 'returned', 'stored', 'quarantined']
  const materialTypes = ['photo', 'paper']
  const storageLocations = ['الغرفة 1', 'الغرفة 2', 'الغرفة 3', 'الغرفة 4']
  const usagePurposes = ['escan', 'social_media', 'review']

  let seqNum = 1
  const now = new Date()
  
  for (let i = 0; i < allCollections.length; i++) {
    const col = allCollections[i]
    const numItems = 2 + Math.floor(Math.random() * 6)
    
    for (let j = 0; j < numItems; j++) {
      const date = new Date(now)
      date.setDate(date.getDate() - Math.floor(Math.random() * 90))
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
      const ticketNumber = `ARC-${dateStr}-${String(seqNum).padStart(4, '0')}`
      
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const materialType = materialTypes[Math.floor(Math.random() * materialTypes.length)]
      const storageLocation = storageLocations[Math.floor(Math.random() * storageLocations.length)]
      
      const item: any = {
        collectionId: col.id,
        fileBoxNumber: `FB-${String(i + 1).padStart(3, '0')}-${String(j + 1).padStart(3, '0')}`,
        materialType,
        storageLocation,
        ticketNumber,
        status,
        itemsCount: 1 + Math.floor(Math.random() * 10),
        notes: null,
      }

      if (status === 'checked_out') {
        item.usagePurpose = usagePurposes[Math.floor(Math.random() * usagePurposes.length)]
        item.checkoutDate = date
        item.checkoutBy = 'مدير النظام'
        item.usedBy = 'باحث'
        item.checkoutCondition = ['good', 'needs_followup', 'minor_damage'][Math.floor(Math.random() * 3)]
      } else if (status === 'returned') {
        item.usagePurpose = usagePurposes[Math.floor(Math.random() * usagePurposes.length)]
        item.checkoutDate = new Date(date.getTime() - 7 * 24 * 60 * 60 * 1000)
        item.checkoutBy = 'مدير النظام'
        item.usedBy = 'باحث'
        item.checkoutCondition = 'good'
        item.returnDate = date
        item.returnCondition = ['good', 'has_notes', 'has_damage'][Math.floor(Math.random() * 3)]
      }

      await prisma.archiveItem.create({ data: item })
      seqNum++
    }
  }
  console.log(`✅ Sample archive items created`)

  console.log('🎉 Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
