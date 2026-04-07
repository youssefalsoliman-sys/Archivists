'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import {
  LayoutDashboard, Archive, FileText, Users, LogOut, Menu, X,
  Search, Plus, Edit, Trash2, Eye, ChevronLeft, ChevronRight,
  Package, AlertTriangle, CheckCircle, Clock, Shield,
  Building2, DoorOpen, Undo2, Filter, Download
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

// ============= TYPES =============
type Page = 'dashboard' | 'items' | 'checkout' | 'tickets' | 'users'

interface User {
  id: string; name: string; email: string; role: string;
  createdAt: string; _count?: { tickets: number };
}

interface Collection {
  id: string; nameEn: string; nameAr: string; description: string | null;
  _count: { items: number };
}

interface ArchiveItem {
  id: string; collectionId: string; fileBoxNumber: string; materialType: string;
  storageLocation: string; ticketNumber: string; status: string; usagePurpose: string | null;
  checkoutDate: string | null; checkoutBy: string | null; usedBy: string | null;
  itemsCount: number; checkoutCondition: string | null; returnDate: string | null;
  returnCondition: string | null; notes: string | null; createdAt: string; updatedAt: string;
  collection: { id: string; nameAr: string; nameEn: string };
}

interface DashboardStats {
  totalItems: number; checkedOutItems: number; returnedItems: number;
  storedItems: number; quarantinedItems: number;
  itemsByCollection: { name: string; count: number }[];
  itemsByStatus: { name: string; value: number }[];
  itemsByMaterialType: { name: string; value: number }[];
  itemsByStorageLocation: { name: string; count: number }[];
  itemsByCondition: { name: string; value: number }[];
  itemsByUsagePurpose: { name: string; count: number }[];
  recentActivity: (ArchiveItem & { collection: { nameAr: string } })[];
}

// ============= COLOR CONSTANTS =============
const CHART_COLORS = ['#06444C', '#E1A93E', '#4A121C', '#ADCAC9', '#7A9E9D', '#06444C', '#E1A93E', '#4A121C', '#ADCAC9', '#7A9E9D']
const STATUS_COLORS: Record<string, string> = {
  stored: 'bg-[#ADCAC9]/30 text-[#06444C] border-[#ADCAC9]',
  checked_out: 'bg-[#E1A93E]/20 text-[#06444C] border-[#E1A93E]',
  returned: 'bg-[#7A9E9D]/20 text-[#06444C] border-[#7A9E9D]',
  quarantined: 'bg-[#4A121C]/10 text-[#4A121C] border-[#4A121C]/30',
}
const STATUS_LABELS: Record<string, string> = {
  stored: 'مخزنة', checked_out: 'مخرجة', returned: 'مرتجعة', quarantined: 'معزولة',
}
const MATERIAL_LABELS: Record<string, string> = { photo: 'صور', paper: 'أوراق' }

// ============= MAIN APP =============
export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // Login
  const [loginEmail, setLoginEmail] = useState('admin@archive.com')
  const [loginPassword, setLoginPassword] = useState('admin123')
  const [loginLoading, setLoginLoading] = useState(false)

  const handleLogin = async () => {
    setLoginLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })
      const data = await res.json()
      if (res.ok) {
        setUser(data)
        setIsLoggedIn(true)
        toast.success(`مرحباً ${data.name}`)
      } else {
        toast.error(data.error)
      }
    } catch {
      toast.error('خطأ في الاتصال بالخادم')
    }
    setLoginLoading(false)
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#EAE8D8] flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-[#C8C5B8]/50">
          <CardHeader className="text-center space-y-4 pb-2">
            <div className="mx-auto w-20 h-20 rounded-full bg-[#06444C]/10 flex items-center justify-center overflow-hidden p-2">
              <img src="/logo-nadim.png" alt="Nadim Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <CardTitle className="text-2xl text-[#06444C]">نظام إدارة الأرشيف</CardTitle>
              <CardDescription className="text-[#4A5A5C] mt-1">تسجيل الدخول للمتابعة</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>البريد الإلكتروني</Label>
              <Input
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@archive.com"
                className="text-right"
              />
            </div>
            <div className="space-y-2">
              <Label>كلمة المرور</Label>
              <Input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••"
                className="text-right"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <Button
              onClick={handleLogin}
              disabled={loginLoading}
              className="w-full bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8] h-11"
            >
              {loginLoading ? 'جاري الدخول...' : 'تسجيل الدخول'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'items', label: 'المقتنيات', icon: <Package className="w-5 h-5" /> },
    { id: 'checkout', label: 'إخراج / إرجاع', icon: <DoorOpen className="w-5 h-5" /> },
    { id: 'tickets', label: 'Tickets', icon: <FileText className="w-5 h-5" /> },
    { id: 'users', label: 'المستخدمين', icon: <Users className="w-5 h-5" /> },
  ]

  return (
    <div className="min-h-screen bg-[#EAE8D8] flex">
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-gradient-to-b from-[#06444C] via-[#06444C] to-[#06444C] text-white transform transition-transform duration-300 lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 space-y-2">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <img src="/logo-nadim.png" alt="Nadim Logo" className="w-10 h-10 rounded-lg object-contain" />
              <div>
                <h1 className="font-bold text-lg leading-tight">نظام الأرشيف</h1>
                <p className="text-[#ADCAC9] text-xs">إدارة متكاملة</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-white hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setCurrentPage(item.id); setSidebarOpen(false) }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentPage === item.id
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-[#ADCAC9] hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-[#E1A93E] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#06444C]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-[#ADCAC9] truncate">{user?.role === 'admin' ? 'مدير النظام' : 'مستخدم'}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full text-[#ADCAC9] hover:bg-white/10 hover:text-white justify-start"
            onClick={() => { setIsLoggedIn(false); setUser(null) }}
          >
            <LogOut className="w-4 h-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#EAE8D8]/90 backdrop-blur-md border-b border-[#C8C5B8] px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div>
                <h2 className="text-lg font-bold text-[#06444C]">
                  {navItems.find((n) => n.id === currentPage)?.label}
                </h2>
                <p className="text-xs text-[#4A5A5C] hidden sm:block">
                  {currentPage === 'dashboard' && 'نظرة عامة على حالة الأرشيف'}
                  {currentPage === 'items' && 'إدارة وتتبع جميع المقتنيات'}
                  {currentPage === 'checkout' && 'إخراج وإرجاع المواد من الأرشيف'}
                  {currentPage === 'tickets' && 'سجل التذاكر والعمليات'}
                  {currentPage === 'users' && 'إدارة حسابات المستخدمين'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <img src="/logo-nadim.png" alt="Nadim Logo" className="h-9 w-auto object-contain" />
              <Badge variant="outline" className="bg-[#06444C]/10 text-[#06444C] border-[#06444C]/20 hidden sm:flex">
                <Clock className="w-3 h-3 ml-1" />
                {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </Badge>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          {currentPage === 'dashboard' && <DashboardPage />}
          {currentPage === 'items' && <ItemsPage onNavigate={(p: Page) => setCurrentPage(p)} />}
          {currentPage === 'checkout' && <CheckoutPage />}
          {currentPage === 'tickets' && <TicketsPage />}
          {currentPage === 'users' && <UsersPage />}
        </main>
      </div>
    </div>
  )
}

// ============= DASHBOARD PAGE =============
function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await fetch('/api/export')
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `archive-items-${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      toast.success('تم تحميل ملف Excel بنجاح')
    } catch {
      toast.error('خطأ في تصدير الملف')
    }
    setExporting(false)
  }

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false) })
      .catch(() => { setLoading(false); toast.error('خطأ في جلب الإحصائيات') })
  }, [])

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
        <Skeleton className="h-80 rounded-xl col-span-2" />
        <Skeleton className="h-80 rounded-xl col-span-2" />
      </div>
    )
  }

  const summaryCards = [
    { label: 'إجمالي المقتنيات', value: stats.totalItems, icon: <Package className="w-5 h-5" />, color: 'bg-[#06444C]', lightColor: 'bg-[#06444C]/10 text-[#06444C]' },
    { label: 'مخزنة', value: stats.storedItems, icon: <CheckCircle className="w-5 h-5" />, color: 'bg-[#ADCAC9]', lightColor: 'bg-[#ADCAC9]/30 text-[#06444C]' },
    { label: 'مخرجة', value: stats.checkedOutItems, icon: <Clock className="w-5 h-5" />, color: 'bg-[#E1A93E]', lightColor: 'bg-[#E1A93E]/20 text-[#06444C]' },
    { label: 'مرتجعة', value: stats.returnedItems, icon: <Undo2 className="w-5 h-5" />, color: 'bg-[#7A9E9D]', lightColor: 'bg-[#7A9E9D]/20 text-[#06444C]' },
    { label: 'معزولة', value: stats.quarantinedItems, icon: <AlertTriangle className="w-5 h-5" />, color: 'bg-[#4A121C]', lightColor: 'bg-[#4A121C]/10 text-[#4A121C]' },
  ]

  return (
    <div className="space-y-6">
      {/* Export Button */}
      <div className="flex justify-start">
        <Button
          onClick={handleExport}
          disabled={exporting}
          className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8] gap-2"
        >
          <Download className="w-4 h-4" />
          {exporting ? 'جاري التصدير...' : 'تحميل ملف Excel'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-[#C8C5B8]/60 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#4A5A5C]">{card.label}</span>
                <div className={`w-8 h-8 rounded-lg ${card.lightColor} flex items-center justify-center`}>
                  {card.icon}
                </div>
              </div>
              <p className="text-2xl font-bold text-[#06444C]">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Items by Collection - Bar */}
        <Card className="border-[#C8C5B8]/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#06444C]">المقتنيات حسب الكولكشن (أعلى 10)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.itemsByCollection} layout="vertical" margin={{ top: 0, right: 0, left: 100, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#C8C5B8" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ direction: 'rtl', textAlign: 'right', fontFamily: 'inherit' }}
                    formatter={(value: number) => [`${value}`, 'عدد المقتنيات']}
                  />
                  <Bar dataKey="count" fill="#06444C" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Items by Status - Pie */}
        <Card className="border-[#C8C5B8]/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#06444C]">المقتنيات حسب الحالة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.itemsByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {stats.itemsByStatus.map((_, index) => (
                      <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value}`, 'عدد']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Material Type */}
        <Card className="border-[#C8C5B8]/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#06444C]">حسب نوع المادة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.itemsByMaterialType}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {stats.itemsByMaterialType.map((_, index) => (
                      <Cell key={index} fill={['#06444C', '#E1A93E'][index % 2]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value}`, 'عدد']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Storage Location */}
        <Card className="border-[#C8C5B8]/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#06444C]">حسب مكان الحفظ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.itemsByStorageLocation} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#C8C5B8" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip formatter={(value: number) => [`${value}`, 'عدد المقتنيات']} />
                  <Bar dataKey="count" fill="#E1A93E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Usage Purpose */}
        <Card className="border-[#C8C5B8]/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#06444C]">حسب غرض الاستخدام</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.itemsByUsagePurpose} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#C8C5B8" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip formatter={(value: number) => [`${value}`, 'عدد المقتنيات']} />
                  <Bar dataKey="count" fill="#4A121C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="border-[#C8C5B8]/60">
        <CardHeader className="pb-2">
          <CardTitle className="text-base text-[#06444C]">آخر العمليات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket Number</TableHead>
                  <TableHead>الكولكشن</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>آخر تحديث</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentActivity.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-sm">{item.ticketNumber}</TableCell>
                    <TableCell className="text-sm">{item.collection.nameAr}</TableCell>
                    <TableCell>
                      <Badge className={`${STATUS_COLORS[item.status] || ''} text-xs`} variant="outline">
                        {STATUS_LABELS[item.status] || item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[#4A5A5C]">
                      {new Date(item.updatedAt).toLocaleDateString('ar-EG')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============= ARCHIVE ITEMS PAGE =============
function ItemsPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [items, setItems] = useState<ArchiveItem[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCollection, setFilterCollection] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterMaterial, setFilterMaterial] = useState('all')
  const [filterStorage, setFilterStorage] = useState('all')
  const limit = 20

  // Edit dialog
  const [editItem, setEditItem] = useState<ArchiveItem | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editForm, setEditForm] = useState<any>({})

  // View dialog
  const [viewItem, setViewItem] = useState<ArchiveItem | null>(null)
  const [viewOpen, setViewOpen] = useState(false)

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('limit', String(limit))
    if (search) params.set('search', search)
    if (filterCollection !== 'all') params.set('collectionId', filterCollection)
    if (filterStatus !== 'all') params.set('status', filterStatus)
    if (filterMaterial !== 'all') params.set('materialType', filterMaterial)
    if (filterStorage !== 'all') params.set('storageLocation', filterStorage)

    try {
      const res = await fetch(`/api/archive-items?${params}`)
      const data = await res.json()
      setItems(data.items || [])
      setTotal(data.total || 0)
    } catch {
      toast.error('خطأ في جلب المقتنيات')
    }
    setLoading(false)
  }, [page, search, filterCollection, filterStatus, filterMaterial, filterStorage])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchItems()
  }, [fetchItems])

  useEffect(() => {
    fetch('/api/collections')
      .then((r) => r.json())
      .then(setCollections)
      .catch(() => toast.error('خطأ في جلب المجموعات'))
  }, [])

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const res = await fetch(`/api/archive-items/${deleteId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('تم حذف المقتنية بنجاح')
        fetchItems()
      } else {
        toast.error('خطأ في حذف المقتنية')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
    setDeleteOpen(false)
    setDeleteId(null)
  }

  const handleEditSave = async () => {
    if (!editItem) return
    try {
      const res = await fetch(`/api/archive-items/${editItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (res.ok) {
        toast.success('تم تحديث المقتنية بنجاح')
        fetchItems()
        setEditOpen(false)
      } else {
        toast.error('خطأ في التحديث')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
  }

  const openEdit = (item: ArchiveItem) => {
    setEditItem(item)
    setEditForm({
      fileBoxNumber: item.fileBoxNumber,
      materialType: item.materialType,
      storageLocation: item.storageLocation,
      status: item.status,
      usagePurpose: item.usagePurpose || '',
      checkoutDate: item.checkoutDate ? item.checkoutDate.slice(0, 10) : '',
      checkoutBy: item.checkoutBy || '',
      usedBy: item.usedBy || '',
      itemsCount: item.itemsCount,
      checkoutCondition: item.checkoutCondition || '',
      returnDate: item.returnDate ? item.returnDate.slice(0, 10) : '',
      returnCondition: item.returnCondition || '',
      notes: item.notes || '',
    })
    setEditOpen(true)
  }

  const handleCheckout = async (item: ArchiveItem) => {
    onNavigate('checkout')
    // We pass the item via sessionStorage
    sessionStorage.setItem('checkout-item', JSON.stringify(item))
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="border-[#C8C5B8]/60">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A5A5C]" />
              <Input
                placeholder="بحث بTicket Number أو الفايل..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="pr-9 text-right"
              />
            </div>
            <Select value={filterCollection} onValueChange={(v) => { setFilterCollection(v); setPage(1) }}>
              <SelectTrigger className="text-right"><SelectValue placeholder="كل المجموعات" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل المجموعات</SelectItem>
                {collections.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.nameAr}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setPage(1) }}>
              <SelectTrigger className="text-right"><SelectValue placeholder="كل الحالات" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الحالات</SelectItem>
                <SelectItem value="stored">مخزنة</SelectItem>
                <SelectItem value="checked_out">مخرجة</SelectItem>
                <SelectItem value="returned">مرتجعة</SelectItem>
                <SelectItem value="quarantined">معزولة</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterMaterial} onValueChange={(v) => { setFilterMaterial(v); setPage(1) }}>
              <SelectTrigger className="text-right"><SelectValue placeholder="نوع المادة" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="photo">صور</SelectItem>
                <SelectItem value="paper">أوراق</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStorage} onValueChange={(v) => { setFilterStorage(v); setPage(1) }}>
              <SelectTrigger className="text-right"><SelectValue placeholder="مكان الحفظ" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="الغرفة 1">الغرفة 1</SelectItem>
                <SelectItem value="الغرفة 2">الغرفة 2</SelectItem>
                <SelectItem value="الغرفة 3">الغرفة 3</SelectItem>
                <SelectItem value="الغرفة 4">الغرفة 4</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Info + Export */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm text-[#4A5A5C]">إجمالي النتائج: {total}</p>
        <Button
          onClick={async () => {
            try {
              const params = new URLSearchParams()
              if (search) params.set('search', search)
              if (filterCollection !== 'all') params.set('collectionId', filterCollection)
              if (filterStatus !== 'all') params.set('status', filterStatus)
              if (filterMaterial !== 'all') params.set('materialType', filterMaterial)
              if (filterStorage !== 'all') params.set('storageLocation', filterStorage)
              const res = await fetch(`/api/export?${params}`)
              if (!res.ok) throw new Error()
              const blob = await res.blob()
              const url = window.URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `archive-items-${new Date().toISOString().slice(0, 10)}.xlsx`
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
              window.URL.revokeObjectURL(url)
              toast.success('تم تحميل ملف Excel بنجاح')
            } catch {
              toast.error('خطأ في تصدير الملف')
            }
          }}
          className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8] gap-2 text-sm"
        >
          <Download className="w-4 h-4" />
          تحميل Excel
        </Button>
      </div>

      {/* Table */}
      <Card className="border-[#C8C5B8]/60">
        <CardContent className="p-0">
          <div className="max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-white z-10">
                <TableRow>
                  <TableHead>Ticket Number</TableHead>
                  <TableHead>الكولكشن</TableHead>
                  <TableHead>رقم الفايل</TableHead>
                  <TableHead className="hidden md:table-cell">نوع المادة</TableHead>
                  <TableHead className="hidden lg:table-cell">مكان الحفظ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead className="hidden sm:table-cell">التاريخ</TableHead>
                  <TableHead>إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-[#4A5A5C]">
                      لا توجد نتائج
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-[#ADCAC9]/10">
                      <TableCell className="font-mono text-sm font-medium">{item.ticketNumber}</TableCell>
                      <TableCell className="text-sm max-w-[150px] truncate">{item.collection.nameAr}</TableCell>
                      <TableCell className="text-sm">{item.fileBoxNumber}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{MATERIAL_LABELS[item.materialType] || item.materialType}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">{item.storageLocation}</TableCell>
                      <TableCell>
                        <Badge className={`${STATUS_COLORS[item.status] || ''} text-xs`} variant="outline">
                          {STATUS_LABELS[item.status] || item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-xs text-[#4A5A5C]">
                        {new Date(item.createdAt).toLocaleDateString('ar-EG')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setViewItem(item); setViewOpen(true) }} title="عرض">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(item)} title="تعديل">
                            <Edit className="w-4 h-4" />
                          </Button>
                          {item.status === 'stored' && (
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-[#E1A93E]" onClick={() => handleCheckout(item)} title="إخراج">
                              <DoorOpen className="w-4 h-4" />
                            </Button>
                          )}
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => { setDeleteId(item.id); setDeleteOpen(true) }} title="حذف">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#4A5A5C]">صفحة {page} من {Math.max(1, Math.ceil(total / limit))}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronRight className="w-4 h-4 ml-1" />
            السابق
          </Button>
          <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage(page + 1)}>
            التالي
            <ChevronLeft className="w-4 h-4 mr-1" />
          </Button>
        </div>
      </div>

      {/* View Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل المقتنية</DialogTitle>
          </DialogHeader>
          {viewItem && (
            <div className="space-y-3">
              <ViewRow label="Ticket Number" value={viewItem.ticketNumber} />
              <ViewRow label="الكولكشن" value={viewItem.collection.nameAr} />
              <ViewRow label="رقم الفايل/البوكس" value={viewItem.fileBoxNumber} />
              <ViewRow label="نوع المادة" value={MATERIAL_LABELS[viewItem.materialType] || viewItem.materialType} />
              <ViewRow label="مكان الحفظ" value={viewItem.storageLocation} />
              <ViewRow label="الحالة" value={
                <Badge className={`${STATUS_COLORS[viewItem.status] || ''}`} variant="outline">
                  {STATUS_LABELS[viewItem.status] || viewItem.status}
                </Badge>
              } />
              <ViewRow label="عدد العناصر" value={String(viewItem.itemsCount)} />
              {viewItem.usagePurpose && <ViewRow label="غرض الاستخدام" value={viewItem.usagePurpose} />}
              {viewItem.checkoutDate && <ViewRow label="تاريخ الإخراج" value={new Date(viewItem.checkoutDate).toLocaleDateString('ar-EG')} />}
              {viewItem.checkoutBy && <ViewRow label="أخرج بواسطة" value={viewItem.checkoutBy} />}
              {viewItem.usedBy && <ViewRow label="المستخدم" value={viewItem.usedBy} />}
              {viewItem.checkoutCondition && <ViewRow label="حالة الخروج" value={viewItem.checkoutCondition} />}
              {viewItem.returnDate && <ViewRow label="تاريخ الإرجاع" value={new Date(viewItem.returnDate).toLocaleDateString('ar-EG')} />}
              {viewItem.returnCondition && <ViewRow label="حالة الإرجاع" value={viewItem.returnCondition} />}
              {viewItem.notes && <ViewRow label="ملاحظات" value={viewItem.notes} />}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تعديل المقتنية</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>رقم الفايل/البوكس</Label>
              <Input value={editForm.fileBoxNumber || ''} onChange={(e) => setEditForm({ ...editForm, fileBoxNumber: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>نوع المادة</Label>
              <Select value={editForm.materialType} onValueChange={(v) => setEditForm({ ...editForm, materialType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="photo">صور</SelectItem>
                  <SelectItem value="paper">أوراق</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>مكان الحفظ</Label>
              <Select value={editForm.storageLocation} onValueChange={(v) => setEditForm({ ...editForm, storageLocation: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="الغرفة 1">الغرفة 1 (فرز ومعالجة)</SelectItem>
                  <SelectItem value="الغرفة 2">الغرفة 2 (عمل فني وإداري)</SelectItem>
                  <SelectItem value="الغرفة 3">الغرفة 3 (تخزين وتنظيم)</SelectItem>
                  <SelectItem value="الغرفة 4">الغرفة 4 (عزل)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>الحالة</Label>
              <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="stored">مخزنة</SelectItem>
                  <SelectItem value="checked_out">مخرجة</SelectItem>
                  <SelectItem value="returned">مرتجعة</SelectItem>
                  <SelectItem value="quarantined">معزولة</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>عدد العناصر</Label>
              <Input type="number" value={editForm.itemsCount || 1} onChange={(e) => setEditForm({ ...editForm, itemsCount: parseInt(e.target.value) || 1 })} />
            </div>
            <div className="space-y-1">
              <Label>غرض الاستخدام</Label>
              <Select value={editForm.usagePurpose || 'none'} onValueChange={(v) => setEditForm({ ...editForm, usagePurpose: v === 'none' ? '' : v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">---</SelectItem>
                  <SelectItem value="escan">اسكان</SelectItem>
                  <SelectItem value="social_media">سوشيال ميديا</SelectItem>
                  <SelectItem value="review">مراجعة</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>اسم من أخرج الوثيقة</Label>
              <Input value={editForm.checkoutBy || ''} onChange={(e) => setEditForm({ ...editForm, checkoutBy: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>اسم المستخدم</Label>
              <Input value={editForm.usedBy || ''} onChange={(e) => setEditForm({ ...editForm, usedBy: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>تاريخ الإخراج</Label>
              <Input type="date" value={editForm.checkoutDate || ''} onChange={(e) => setEditForm({ ...editForm, checkoutDate: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>تاريخ الإرجاع</Label>
              <Input type="date" value={editForm.returnDate || ''} onChange={(e) => setEditForm({ ...editForm, returnDate: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>حالة المادة عند الخروج</Label>
              <Select value={editForm.checkoutCondition || 'none'} onValueChange={(v) => setEditForm({ ...editForm, checkoutCondition: v === 'none' ? '' : v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">---</SelectItem>
                  <SelectItem value="good">سليمة</SelectItem>
                  <SelectItem value="needs_followup">تحتاج متابعة</SelectItem>
                  <SelectItem value="minor_damage">بها تلف بسيط</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>حالة المادة عند الإرجاع</Label>
              <Select value={editForm.returnCondition || 'none'} onValueChange={(v) => setEditForm({ ...editForm, returnCondition: v === 'none' ? '' : v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">---</SelectItem>
                  <SelectItem value="good">سليمة</SelectItem>
                  <SelectItem value="has_notes">بها ملاحظات</SelectItem>
                  <SelectItem value="has_damage">بها تلف</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>ملاحظات</Label>
              <Textarea value={editForm.notes || ''} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>إلغاء</Button>
            <Button className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8]" onClick={handleEditSave}>حفظ التعديلات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
            <DialogDescription>هل أنت متأكد من حذف هذه المقتنية؟ لا يمكن التراجع عن هذا الإجراء.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>إلغاء</Button>
            <Button variant="destructive" onClick={handleDelete}>حذف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============= CHECKOUT / RETURN PAGE =============
function CheckoutPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    collectionId: '',
    fileBoxNumber: '',
    materialType: 'photo',
    storageLocation: 'الغرفة 1',
    usagePurpose: '',
    checkoutDate: new Date().toISOString().slice(0, 10),
    checkoutBy: '',
    usedBy: '',
    itemsCount: 1,
    ticketNumber: '',
    checkoutCondition: 'good',
    returnCondition: '',
    returnDate: '',
    notes: '',
    status: 'checked_out',
  })
  const [existingItems, setExistingItems] = useState<ArchiveItem[]>([])
  const [existingSearch, setExistingSearch] = useState('')
  const [returnItem, setReturnItem] = useState<ArchiveItem | null>(null)
  const [returnOpen, setReturnOpen] = useState(false)
  const [returnForm, setReturnForm] = useState({
    returnDate: new Date().toISOString().slice(0, 10),
    returnCondition: 'good',
    notes: '',
  })

  useEffect(() => {
    fetch('/api/collections')
      .then((r) => r.json())
      .then(setCollections)
  }, [])

  const [prefilled] = useState(() => {
    try {
      const prefill = sessionStorage.getItem('checkout-item')
      if (prefill) {
        sessionStorage.removeItem('checkout-item')
        return JSON.parse(prefill)
      }
    } catch {}
    return null
  })

  useEffect(() => {
    if (prefilled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm((prev) => ({
        ...prev,
        collectionId: prefilled.collectionId,
        fileBoxNumber: prefilled.fileBoxNumber,
        materialType: prefilled.materialType,
        storageLocation: prefilled.storageLocation,
        ticketNumber: prefilled.ticketNumber,
        status: 'checked_out',
      }))
    }
  }, [prefilled])

  const [initialTicket] = useState(() => {
    const today = new Date()
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '')
    return `ARC-${dateStr}-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}`
  })

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm((prev) => ({
      ...prev,
      ticketNumber: prev.ticketNumber || initialTicket,
    }))
  }, [initialTicket])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.collectionId || !form.fileBoxNumber) {
      toast.error('يرجى ملء الحقول المطلوبة')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/archive-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success('تم إنشاء المقتنية وإخراجها بنجاح')
        setForm({
          collectionId: '', fileBoxNumber: '', materialType: 'photo', storageLocation: 'الغرفة 1',
          usagePurpose: '', checkoutDate: new Date().toISOString().slice(0, 10),
          checkoutBy: '', usedBy: '', itemsCount: 1, ticketNumber: '', checkoutCondition: 'good',
          returnCondition: '', returnDate: '', notes: '', status: 'checked_out',
        })
      } else {
        toast.error('خطأ في إنشاء المقتنية')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
    setLoading(false)
  }

  const searchCheckedOut = async () => {
    if (!existingSearch) return
    try {
      const res = await fetch(`/api/archive-items?status=checked_out&search=${encodeURIComponent(existingSearch)}&limit=50`)
      const data = await res.json()
      setExistingItems(data.items || [])
    } catch {
      toast.error('خطأ في البحث')
    }
  }

  const handleReturn = async () => {
    if (!returnItem) return
    setLoading(true)
    try {
      const res = await fetch(`/api/archive-items/${returnItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'returned',
          returnDate: returnForm.returnDate || new Date().toISOString(),
          returnCondition: returnForm.returnCondition,
          notes: returnForm.notes || returnItem.notes,
        }),
      })
      if (res.ok) {
        toast.success('تم إرجاع المقتنية بنجاح')
        setReturnOpen(false)
        setReturnItem(null)
        setExistingItems([])
        setExistingSearch('')
      } else {
        toast.error('خطأ في إرجاع المقتنية')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
    setLoading(false)
  }

  const openReturnDialog = (item: ArchiveItem) => {
    setReturnItem(item)
    setReturnForm({
      returnDate: new Date().toISOString().slice(0, 10),
      returnCondition: 'good',
      notes: item.notes || '',
    })
    setReturnOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Checkout Form */}
      <Card className="border-[#C8C5B8]/60">
        <CardHeader>
          <CardTitle className="text-lg text-[#06444C]">نموذج إخراج مواد من الأرشيف</CardTitle>
          <CardDescription>قم بملء جميع البيانات المطلوبة لإخراج مادة من الأرشيف</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 1. Collection */}
              <div className="space-y-1">
                <Label>اسم الكولكشن *</Label>
                <Select value={form.collectionId} onValueChange={(v) => setForm({ ...form, collectionId: v })}>
                  <SelectTrigger><SelectValue placeholder="اختر الكولكشن" /></SelectTrigger>
                  <SelectContent>
                    {collections.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.nameAr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 2. File/Box Number */}
              <div className="space-y-1">
                <Label>رقم الفايل / البوكس / الوثيقة *</Label>
                <Input
                  value={form.fileBoxNumber}
                  onChange={(e) => setForm({ ...form, fileBoxNumber: e.target.value })}
                  placeholder="مثال: FB-001-001"
                />
              </div>

              {/* 3. Material Type */}
              <div className="space-y-1">
                <Label>نوع المادة</Label>
                <Select value={form.materialType} onValueChange={(v) => setForm({ ...form, materialType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photo">صور (Photo)</SelectItem>
                    <SelectItem value="paper">ورق (Paper)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 4. Storage Location */}
              <div className="space-y-1">
                <Label>مكان الحفظ</Label>
                <Select value={form.storageLocation} onValueChange={(v) => setForm({ ...form, storageLocation: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="الغرفة 1">الغرفة 1 (فرز ومعالجة)</SelectItem>
                    <SelectItem value="الغرفة 2">الغرفة 2 (عمل فني وإداري)</SelectItem>
                    <SelectItem value="الغرفة 3">الغرفة 3 (تخزين وتنظيم)</SelectItem>
                    <SelectItem value="الغرفة 4">الغرفة 4 (عزل)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 5. Usage Purpose */}
              <div className="space-y-1">
                <Label>غرض الاستخدام</Label>
                <Select value={form.usagePurpose || 'none'} onValueChange={(v) => setForm({ ...form, usagePurpose: v === 'none' ? '' : v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">---</SelectItem>
                    <SelectItem value="escan">اسكان</SelectItem>
                    <SelectItem value="social_media">سوشيال ميديا</SelectItem>
                    <SelectItem value="review">مراجعة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 6. Date */}
              <div className="space-y-1">
                <Label>التاريخ</Label>
                <Input
                  type="date"
                  value={form.checkoutDate}
                  onChange={(e) => setForm({ ...form, checkoutDate: e.target.value })}
                />
              </div>

              {/* 7. Checkout By */}
              <div className="space-y-1">
                <Label>اسم من قام بإخراج الوثيقة</Label>
                <Input
                  value={form.checkoutBy}
                  onChange={(e) => setForm({ ...form, checkoutBy: e.target.value })}
                  placeholder="اسم الموظف"
                />
              </div>

              {/* 8. Used By */}
              <div className="space-y-1">
                <Label>اسم المستخدم للوثيقة</Label>
                <Input
                  value={form.usedBy}
                  onChange={(e) => setForm({ ...form, usedBy: e.target.value })}
                  placeholder="اسم المستفيد"
                />
              </div>

              {/* 9. Items Count */}
              <div className="space-y-1">
                <Label>عدد العناصر التي تم إخراجها</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.itemsCount}
                  onChange={(e) => setForm({ ...form, itemsCount: parseInt(e.target.value) || 1 })}
                />
              </div>

              {/* 10. Ticket Number */}
              <div className="space-y-1">
                <Label>Ticket Number</Label>
                <Input
                  value={form.ticketNumber}
                  onChange={(e) => setForm({ ...form, ticketNumber: e.target.value })}
                  placeholder="يتم التوليد تلقائياً"
                />
              </div>

              {/* 11. Checkout Condition */}
              <div className="space-y-1">
                <Label>حالة المادة عند الخروج</Label>
                <Select value={form.checkoutCondition} onValueChange={(v) => setForm({ ...form, checkoutCondition: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="good">سليمة</SelectItem>
                    <SelectItem value="needs_followup">تحتاج متابعة</SelectItem>
                    <SelectItem value="minor_damage">بها تلف بسيط</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 12. Return Condition (for new items, may not apply) */}
              <div className="space-y-1">
                <Label>حالة المادة عند الإرجاع</Label>
                <Select value={form.returnCondition || 'none'} onValueChange={(v) => setForm({ ...form, returnCondition: v === 'none' ? '' : v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">---</SelectItem>
                    <SelectItem value="good">سليمة</SelectItem>
                    <SelectItem value="has_notes">بها ملاحظات</SelectItem>
                    <SelectItem value="has_damage">بها تلف</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 13. Notes */}
            <div className="space-y-1">
              <Label>ملاحظات</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="أي ملاحظات إضافية..."
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8] px-8"
              >
                {loading ? 'جاري الحفظ...' : 'حفظ وإخراج'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Separator className="my-6" />

      {/* Return Section */}
      <Card className="border-[#C8C5B8]/60">
        <CardHeader>
          <CardTitle className="text-lg text-[#06444C]">إرجاع مواد إلى الأرشيف</CardTitle>
          <CardDescription>ابحث عن المواد المخرجة وأرجعها</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A5A5C]" />
              <Input
                placeholder="بحث بTicket Number أو الفايل..."
                value={existingSearch}
                onChange={(e) => setExistingSearch(e.target.value)}
                className="pr-9"
                onKeyDown={(e) => e.key === 'Enter' && searchCheckedOut()}
              />
            </div>
            <Button variant="outline" onClick={searchCheckedOut} className="bg-[#06444C]/10 text-[#06444C] border-[#06444C]/20">
              <Search className="w-4 h-4 ml-2" />
              بحث
            </Button>
          </div>

          {existingItems.length > 0 && (
            <div className="max-h-80 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket Number</TableHead>
                    <TableHead>الكولكشن</TableHead>
                    <TableHead>المستخدم</TableHead>
                    <TableHead>تاريخ الخروج</TableHead>
                    <TableHead>إجراء</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {existingItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-sm">{item.ticketNumber}</TableCell>
                      <TableCell className="text-sm">{item.collection.nameAr}</TableCell>
                      <TableCell className="text-sm">{item.usedBy || '-'}</TableCell>
                      <TableCell className="text-xs text-[#4A5A5C]">
                        {item.checkoutDate ? new Date(item.checkoutDate).toLocaleDateString('ar-EG') : '-'}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => openReturnDialog(item)}>
                          <Undo2 className="w-4 h-4 ml-1" />
                          إرجاع
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Return Dialog */}
      <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إرجاع المقتنية</DialogTitle>
            <DialogDescription>{returnItem?.ticketNumber} - {returnItem?.collection.nameAr}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>تاريخ الإرجاع</Label>
              <Input
                type="date"
                value={returnForm.returnDate}
                onChange={(e) => setReturnForm({ ...returnForm, returnDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>حالة المادة عند الإرجاع</Label>
              <Select value={returnForm.returnCondition} onValueChange={(v) => setReturnForm({ ...returnForm, returnCondition: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">سليمة</SelectItem>
                  <SelectItem value="has_notes">بها ملاحظات</SelectItem>
                  <SelectItem value="has_damage">بها تلف</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>ملاحظات</Label>
              <Textarea
                value={returnForm.notes}
                onChange={(e) => setReturnForm({ ...returnForm, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReturnOpen(false)}>إلغاء</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleReturn} disabled={loading}>
              {loading ? 'جاري الإرجاع...' : 'تأكيد الإرجاع'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============= TICKETS PAGE =============
function TicketsPage() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    fetch('/api/tickets')
      .then((r) => r.json())
      .then((data) => { setTickets(data || []); setLoading(false) })
      .catch(() => { setLoading(false); toast.error('خطأ في جلب التذاكر') })
  }, [])

  const filtered = filterStatus === 'all' ? tickets : tickets.filter((t: any) => t.action === filterStatus)

  return (
    <div className="space-y-4">
      <Card className="border-[#C8C5B8]/60">
        <CardContent className="p-4">
          <div className="flex gap-2 items-center">
            <Filter className="w-4 h-4 text-[#4A5A5C]" />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48 text-right"><SelectValue placeholder="تصفية" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="checkout">إخراج</SelectItem>
                <SelectItem value="return">إرجاع</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#C8C5B8]/60">
        <CardContent className="p-0">
          <div className="max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-white z-10">
                <TableRow>
                  <TableHead>Ticket Number</TableHead>
                  <TableHead>الإجراء</TableHead>
                  <TableHead>المستخدم</TableHead>
                  <TableHead className="hidden md:table-cell">الكولكشن</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead className="hidden sm:table-cell">ملاحظات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-[#4A5A5C]">
                      لا توجد تذاكر
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((ticket: any) => (
                    <TableRow key={ticket.id} className="hover:bg-[#ADCAC9]/10">
                      <TableCell className="font-mono text-sm font-medium">{ticket.ticketNumber}</TableCell>
                      <TableCell>
                        <Badge className={ticket.action === 'checkout' ? 'bg-[#E1A93E]/20 text-[#06444C]' : 'bg-[#ADCAC9]/30 text-[#06444C]'} variant="outline">
                          {ticket.action === 'checkout' ? 'إخراج' : 'إرجاع'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{ticket.user?.name || '-'}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{ticket.archiveItem?.collection?.nameAr || '-'}</TableCell>
                      <TableCell className="text-xs text-[#4A5A5C]">
                        {new Date(ticket.createdAt).toLocaleDateString('ar-EG')}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-[#4A5A5C] max-w-[200px] truncate">
                        {ticket.notes || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============= USERS PAGE =============
function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' })
  const [saving, setSaving] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      setUsers(data || [])
    } catch {
      toast.error('خطأ في جلب المستخدمين')
    }
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchUsers()
  }, [])

  const handleAdd = async () => {
    if (!form.name || !form.email || !form.password) {
      toast.error('يرجى ملء جميع الحقول')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success('تم إنشاء المستخدم بنجاح')
        setAddOpen(false)
        setForm({ name: '', email: '', password: '', role: 'user' })
        fetchUsers()
      } else {
        const data = await res.json()
        toast.error(data.error || 'خطأ في الإنشاء')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
    setSaving(false)
  }

  const handleEdit = async () => {
    if (!selectedUser) return
    setSaving(true)
    try {
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success('تم تحديث المستخدم بنجاح')
        setEditOpen(false)
        fetchUsers()
      } else {
        toast.error('خطأ في التحديث')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!selectedUser) return
    setSaving(true)
    try {
      const res = await fetch(`/api/users/${selectedUser.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('تم حذف المستخدم بنجاح')
        setDeleteOpen(false)
        fetchUsers()
      } else {
        toast.error('خطأ في الحذف')
      }
    } catch {
      toast.error('خطأ في الاتصال')
    }
    setSaving(false)
  }

  const openEdit = (user: User) => {
    setSelectedUser(user)
    setForm({ name: user.name, email: user.email, password: '', role: user.role })
    setEditOpen(true)
  }

  const openDelete = (user: User) => {
    setSelectedUser(user)
    setDeleteOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-[#4A5A5C]">عدد المستخدمين: {users.length}</p>
        <Button className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8]" onClick={() => { setForm({ name: '', email: '', password: '', role: 'user' }); setAddOpen(true) }}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة مستخدم
        </Button>
      </div>

      <Card className="border-[#C8C5B8]/60">
        <CardContent className="p-0">
          <div className="max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-white z-10">
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>الدور</TableHead>
                  <TableHead className="hidden sm:table-cell">عدد التذاكر</TableHead>
                  <TableHead>تاريخ الانضمام</TableHead>
                  <TableHead>إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-[#4A5A5C]">
                      لا يوجد مستخدمين
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id} className="hover:bg-[#ADCAC9]/10">
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell className="text-sm text-[#06444C]">{user.email}</TableCell>
                      <TableCell>
                        <Badge className={user.role === 'admin' ? 'bg-[#06444C]/10 text-[#06444C]' : 'bg-[#ADCAC9]/30 text-[#06444C]'} variant="outline">
                          {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm">{user._count?.tickets || 0}</TableCell>
                      <TableCell className="text-xs text-[#4A5A5C]">
                        {new Date(user.createdAt).toLocaleDateString('ar-EG')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(user)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => openDelete(user)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة مستخدم جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>الاسم</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>البريد الإلكتروني</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>كلمة المرور</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>الدور</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">مستخدم</SelectItem>
                  <SelectItem value="admin">مدير</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>إلغاء</Button>
            <Button className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8]" onClick={handleAdd} disabled={saving}>
              {saving ? 'جاري الحفظ...' : 'إضافة'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل المستخدم</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>الاسم</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>البريد الإلكتروني</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>كلمة المرور الجديدة (اتركها فارغة للإبقاء)</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>الدور</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">مستخدم</SelectItem>
                  <SelectItem value="admin">مدير</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>إلغاء</Button>
            <Button className="bg-[#06444C] hover:bg-[#06444C]/90 text-[#EAE8D8]" onClick={handleEdit} disabled={saving}>
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
            <DialogDescription>هل أنت متأكد من حذف المستخدم "{selectedUser?.name}"؟</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>إلغاء</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>حذف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============= HELPER COMPONENTS =============
function ViewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start gap-4 py-2 border-b border-[#C8C5B8] last:border-0">
      <span className="text-sm font-medium text-[#4A5A5C] min-w-[120px]">{label}</span>
      <span className="text-sm text-[#06444C] text-left">{value as React.ReactNode}</span>
    </div>
  )
}
