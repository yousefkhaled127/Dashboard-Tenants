<template>
  <div>
    <div class="page-title">
      <div><h2>استيراد عبر إكسل</h2><p>أضف المستأجرين أو مطالبات الاستحقاق لمحافظ المحصلين دفعة واحدة</p></div>
    </div>

    <!-- Tabs -->
    <div class="pill-tabs" style="margin-bottom:16px;">
      <button class="pill-tab" :class="{ active: activeTab==='tenants' }" @click="activeTab='tenants'; resetAll()">استيراد المستأجرين</button>
      <button class="pill-tab" :class="{ active: activeTab==='dues' }" @click="activeTab='dues'; resetAll()">استيراد المطالبات (الاستحقاقات)</button>
    </div>

    <div class="grid grid-2">
      <!-- LEFT: upload + preview -->
      <div class="card">
        <h3>رفع ملف {{ activeTab==='tenants' ? 'مستأجرين جدد' : 'مطالبات' }}</h3>

        <p v-if="activeTab==='tenants'" class="hint" style="margin-bottom:12px;">
          أعمدة الملف: <b>رقم المستأجر</b>، <b>اسم المستأجر</b>، <b>رقم الجوال</b>، <b>العقار والوحدة</b>، <b>تاريخ الاستحقاق</b> (YYYY-MM-DD)، <b>المحصل</b>، <b>المالك</b> (اختياري)، <b>الهدف الشهري</b>، <b>ملاحظات</b>.
        </p>
        <p v-else class="hint" style="margin-bottom:12px;">
          أعمدة الملف: <b>اسم المستأجر</b>، <b>الفترة</b> (مثال 2026-09)، <b>تاريخ الاستحقاق</b> (YYYY-MM-DD)، <b>المبلغ</b>.
        </p>

        <!-- File picker -->
        <div class="filepick" :class="{ has: !!selectedFile }" @click="fileInput?.click()">
          <span v-if="parsing">⏳ جارٍ قراءة الملف...</span>
          <span v-else-if="selectedFile">تم اختيار: {{ fileName }} ✓ (اضغط للتغيير)</span>
          <span v-else>اضغط لاختيار ملف إكسل (.xlsx, .xls, .csv)</span>
        </div>
        <input ref="fileInput" type="file" accept=".xlsx,.xls,.csv" style="display:none;" @change="handleFile" />

        <!-- Buttons -->
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" @click="downloadTemplate">⬇ تحميل نموذج فارغ</button>
          <button v-if="selectedFile" class="btn btn-ghost btn-sm" style="color:var(--danger);" @click="resetAll">إلغاء</button>
        </div>

        <!-- Preview table -->
        <template v-if="previewRows.length">
          <div style="margin-top:16px;">
            <div style="font-weight:800;font-size:13.5px;margin-bottom:8px;color:var(--charcoal);">
              معاينة البيانات ({{ previewRows.length }} صف)
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr v-if="activeTab==='tenants'">
                    <th>رقم المستأجر</th><th>اسم المستأجر</th><th>الجوال</th>
                    <th>العقار/الوحدة</th><th>الاستحقاق</th><th>المحصل</th>
                    <th>المالك</th><th>الهدف الشهري</th><th>الحالة</th>                  </tr>
                  <tr v-else>
                    <th>المستأجر</th><th>الفترة</th><th>الاستحقاق</th><th>المبلغ</th><th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, i) in previewRows" :key="i">
                    <template v-if="activeTab==='tenants'">
                      <td>{{ row.tenant_number||'—' }}</td>
                      <td><b>{{ row.name }}</b></td>
                      <td>{{ row.phone||'—' }}</td>
                      <td>{{ row.property_unit||'—' }}</td>
                      <td>{{ row.due_date||'—' }}</td>
                      <td>{{ row.collector_name||'—' }}</td>
                      <td>{{ row.owner_name||'—' }}</td>
                      <td>{{ row.monthly_target||0 }} ر.س</td>
                      <td>
                        <span class="badge"
                              :class="row._failed     ? 'badge-rejected'
                                    : row._valid && row._newOwner ? 'badge-new-owner'
                                    : row._valid      ? 'badge-approved'
                                    : row._unitTaken  ? 'badge-pending'
                                    : row._phoneTaken ? 'badge-pending'
                                    : 'badge-rejected'">
                          {{
                            row._failed       ? translateError(row._error || 'فشل الاستيراد')
                            : row._valid && row._newOwner ? `جاهز (مالك جديد: ${row.owner_name})`
                            : row._valid      ? 'جاهز'
                            : row._unitTaken  ? 'الوحدة مستأجرة بالفعل'
                            : row._phoneTaken ? 'رقم الجوال مكرر'
                            : translateError(row._error || 'خطأ')
                          }}
                        </span>
                      </td>
                    </template>
                    <template v-else>
                      <td><b>{{ row.name }}</b></td>
                      <td>{{ row.period||'—' }}</td>
                      <td>{{ row.due_date||'—' }}</td>
                      <td>{{ row.amount||0 }} ر.س</td>
                      <td>
                        <span class="badge" :class="row._valid ? 'badge-approved' : 'badge-rejected'">
                          {{ row._valid ? 'جاهز' : row._error||'خطأ' }}
                        </span>
                      </td>
                    </template>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Confirm button -->
            <div style="display:flex;gap:10px;margin-top:14px;align-items:center;">
              <button class="btn btn-primary" :disabled="!validRows.length || importing" @click="doImport" style="flex:1;">
                {{ importing ? 'جارٍ الاستيراد...' : `تأكيد إضافة (${validRows.length} ${activeTab==='tenants'?'مستأجر':'مطالبة'})` }}
              </button>
              <button class="btn btn-ghost btn-sm" @click="resetAll">إلغاء</button>
            </div>
            <div v-if="errorRows.length" style="margin-top:8px;font-size:12px;color:var(--danger);font-weight:700;">
              ⚠ {{ errorRows.length }} صف لن يتم استيرادها بسبب بيانات ناقصة
            </div>
            <div v-if="newOwnerNames.length" style="margin-top:8px;font-size:12px;color:#7c5cfc;font-weight:700;background:#f3eeff;border-radius:8px;padding:8px 12px;">
              ✦ سيتم إضافة {{ newOwnerNames.length }} مالك جديد تلقائياً:
              <span v-for="(n, i) in newOwnerNames" :key="i" style="display:inline-block;margin:2px 4px;background:#e8dfff;border-radius:4px;padding:1px 8px;">{{ n }}</span>
            </div>
          </div>
        </template>

        <!-- Result -->
        <template v-if="importResult">
          <div style="margin-top:16px;background:var(--bg);border-radius:12px;padding:14px;">
            <div style="font-weight:800;font-size:14px;margin-bottom:10px;color:var(--charcoal);">نتيجة الاستيراد</div>
            <div class="kv"><span class="k">إجمالي الصفوف</span><span class="v">{{ importResult.total }}</span></div>
            <div class="kv"><span class="k">تمت الإضافة</span><span class="v" style="color:var(--success);">{{ importResult.imported }}</span></div>
            <div class="kv"><span class="k">تم التحديث</span><span class="v">{{ importResult.updated }}</span></div>
            <div class="kv" :style="importResult.errors?.length ? '' : 'border-bottom:none;'">
              <span class="k">فشل</span>
              <span class="v" :style="importResult.failed > 0 ? 'color:var(--danger);' : ''">{{ importResult.failed }}</span>
            </div>
            <!-- أسباب الفشل مفصّلة -->
            <template v-if="importResult.errors?.length">
              <div style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px;">
                <div style="font-weight:800;font-size:12.5px;color:var(--danger);margin-bottom:6px;">
                  أسباب الفشل ({{ importResult.errors.length }}):
                </div>
                <div v-for="(e, i) in importResult.errors" :key="i"
                     style="display:flex;gap:6px;align-items:flex-start;font-size:12.5px;color:var(--danger);padding:5px 0;border-bottom:1px solid var(--danger-tint);">
                  <span style="flex-shrink:0;font-weight:900;min-width:18px;">{{ i + 1 }}.</span>
                  <span>{{ translateError(e) }}</span>
                </div>
              </div>
            </template>
          </div>
        </template>
      </div>

      <!-- RIGHT: notes -->
      <div class="card">
        <h3>ملاحظات هامة</h3>
        <p class="hint" style="line-height:1.9;">
          <template v-if="activeTab==='tenants'">
            • عمود «المحصل» يجب أن يطابق الاسم المسجل بالنظام تمامًا.<br>
            • عمود «المالك» اختياري — يربط المستأجر بمالك مسجل.<br>
            • إذا كان اسم المالك غير موجود في النظام، سيتم إضافته تلقائياً ضمن قائمة الملاك.<br>
            • في حال عدم تطابق اسم المحصل سيظهر الصف كـ «خطأ» في المعاينة.<br>
            • يمكن ترك «الهدف الشهري» و«الملاحظات» فارغين وتعديلهما لاحقًا.<br>
            • تتم إضافة المستأجرين كصفوف جديدة — لا يتم استبدال أي مستأجر موجود.<br>
            • الحد الأقصى لحجم الملف 5MB.
          </template>
          <template v-else>
            • يجب أن يتطابق اسم المستأجر مع الاسم المسجل بالنظام.<br>
            • في حال عدم العثور على مستأجر مطابق سيتم تجاهل الصف.<br>
            • تُضاف المطالبات إلى الشهر (الفترة) المحدد في الملف.<br>
            • لا تُستبدل المطالبات السابقة — تُضاف فقط مطالبات جديدة.
          </template>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi, type ImportResult } from '~/composables/useApi'

const { manager: supervisor } = useApi()
const showToast = inject<(m: string) => void>('showToast', () => {})

// ── state ──
const activeTab    = ref<'tenants'|'dues'>('tenants')
const selectedFile = ref<File | null>(null)
const fileInput    = ref<HTMLInputElement>()
const parsing      = ref(false)
const importing    = ref(false)
const previewRows  = ref<any[]>([])
const importResult = ref<ImportResult | null>(null)

// قوائم المحصلين والملاك للتحقق من الأسماء
const collectorsList  = ref<{id: number; name: string}[]>([])
const ownersList      = ref<{id: number; name: string}[]>([])
const occupiedUnits   = ref<Set<string>>(new Set())   // الوحدات المستأجرة حالياً
const existingPhones  = ref<Set<string>>(new Set())   // أرقام الجوال المسجّلة حالياً

onMounted(async () => {
  try {
    const { auth } = useApi()
    const [cols, owns, tenantsData] = await Promise.all([
      auth.usersByType('collector'),
      auth.usersByType('owner'),
      supervisor.tenants({ page: 1 }).catch(() => ({ tenants: [], pagination: { total:0, per_page:50, current_page:1, last_page:1 } })),
    ])
    collectorsList.value = cols.map(c => ({ id: c.id, name: c.name }))
    ownersList.value     = owns.map(o => ({ id: o.id, name: o.name }))

    // جمع كل الوحدات المستأجرة حالياً (property_unit غير فارغة)
    const units = new Set<string>()
    tenantsData.tenants.forEach(t => {
      if (t.property_unit) units.add(t.property_unit.trim().toLowerCase())
    })
    // لو في صفحات إضافية — جيبها كلها
    if (tenantsData.pagination.last_page > 1) {
      const pages = []
      for (let p = 2; p <= tenantsData.pagination.last_page; p++) {
        pages.push(supervisor.tenants({ page: p }).catch(() => ({ tenants: [] })))
      }
      const rest = await Promise.all(pages)
      rest.forEach((d: any) => d.tenants?.forEach((t: any) => {
        if (t.property_unit) units.add(t.property_unit.trim().toLowerCase())
      }))
    }
    occupiedUnits.value = units

    // جمع أرقام الجوال الموجودة حالياً في النظام
    const phones = new Set<string>()
    tenantsData.tenants.forEach(t => {
      if (t.phone) phones.add(t.phone.trim().replace(/\s/g,''))
    })
    if (tenantsData.pagination.last_page > 1) {
      const pages = []
      for (let p = 2; p <= tenantsData.pagination.last_page; p++) {
        pages.push(supervisor.tenants({ page: p }).catch(() => ({ tenants: [] })))
      }
      const rest2 = await Promise.all(pages)
      rest2.forEach((d: any) => d.tenants?.forEach((t: any) => {
        if (t.phone) phones.add(t.phone.trim().replace(/\s/g,''))
      }))
    }
    existingPhones.value = phones
  } catch { /* تجاهل */ }
})

const validRows = computed(() => previewRows.value.filter(r => r._valid))
const errorRows = computed(() => previewRows.value.filter(r => !r._valid))
const fileName  = computed(() => selectedFile.value?.name ?? '')

// الملاك الجدد الذين سيتم إنشاؤهم تلقائياً
const newOwnerNames = computed(() => {
  const names = new Set<string>()
  previewRows.value.forEach(r => {
    if (r._valid && r._newOwner && r.owner_name) names.add(r.owner_name)
  })
  return [...names]
})

function resetAll() {
  selectedFile.value = null
  previewRows.value  = []
  importResult.value = null
  parsing.value      = false
  if (fileInput.value) fileInput.value.value = ''
}

// ── file pick ──
function handleFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) { showToast('حجم الملف كبير جدًا (الحد الأقصى 5MB)'); return }
  selectedFile.value = file
  importResult.value = null
  previewRows.value  = []
  // معاينة تلقائية فور اختيار الملف
  nextTick(() => parseFile())
}

// ── parse Excel for preview ──
async function parseFile() {
  if (!selectedFile.value) return
  parsing.value = true
  try {
    // قراءة الملف كـ ArrayBuffer
    const buffer = await selectedFile.value.arrayBuffer()
    // استخدام XLSX من الـ window (محمّل عبر CDN أو نستخدم dynamic import)
    let XLSX: any
    try {
      XLSX = (await import('xlsx')).default || (await import('xlsx'))
    } catch {
      // fallback: إرسال مباشر للـ API بدون preview
      showToast('مكتبة XLSX غير متاحة — سيتم الإرسال مباشرة')
      parsing.value = false
      await doImport()
      return
    }

    // cellDates: true → XLSX يحول serial numbers لـ JS Date objects تلقائياً
    const wb   = XLSX.read(buffer, { type: 'array', cellDates: true })
    const ws   = wb.Sheets[wb.SheetNames[0]]
    // raw: true مع cellDates: true → التواريخ ترجع كـ JS Date objects، باقي القيم raw
    const json = XLSX.utils.sheet_to_json(ws, { defval: '', raw: true })
    // DEBUG: اطبع أول صف عشان نشوف صيغة التاريخ
    if (json.length) {
      const first = json[0] as any
      const dateVal = first['تاريخ الاستحقاق'] || first['الاستحقاق']
      console.log('[Import Debug] raw date value:', dateVal, '| type:', typeof dateVal, '| isDate:', dateVal instanceof Date)
    }

    /**
     * تحويل أي قيمة تاريخ إلى صيغة YYYY-MM-DD
     * مع cellDates:true، التواريخ تيجي إما كـ JS Date أو كـ string "MM/DD/YY" أو "YYYY-MM-DD"
     */
    function parseDateCell(val: any): string {
      if (!val && val !== 0) {
        // لو التاريخ فارغ، استخدم تاريخ اليوم
        const now = new Date()
        const y = now.getFullYear()
        const mo = String(now.getMonth() + 1).padStart(2, '0')
        const d  = String(now.getDate()).padStart(2, '0')
        return `${y}-${mo}-${d}`
      }

      // JS Date object (من cellDates:true)
      if (val instanceof Date) {
        if (isNaN(val.getTime())) return ''
        const y = val.getFullYear()
        const m = String(val.getMonth() + 1).padStart(2, '0')
        const d = String(val.getDate()).padStart(2, '0')
        return `${y}-${m}-${d}`
      }

      const s = String(val).trim()
      if (!s) return ''

      // صيغة YYYY-MM-DD مباشرة — مقبولة
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s

      // رقم serial خام (لو raw:true وصله كـ number)
      if (typeof val === 'number' && val > 1000) {
        // Excel serial: يناير 1 1900 = 1
        // الخطأ الشهير في Excel بخصوص 1900 كسنة كبيسة مصحّح هنا
        const serial = Math.floor(val)
        const utcDays = serial - 1 - (serial >= 60 ? 1 : 0) // تصحيح خطأ Excel لـ 1900
        const epoch   = new Date(Date.UTC(1899, 11, 31) + utcDays * 86400000)
        if (isNaN(epoch.getTime())) return ''
        const y = epoch.getUTCFullYear()
        const m = String(epoch.getUTCMonth() + 1).padStart(2, '0')
        const d = String(epoch.getUTCDate()).padStart(2, '0')
        return `${y}-${m}-${d}`
      }

      // أي فاصل: / أو - أو .
      const sep = s.includes('/') ? '/' : s.includes('-') ? '-' : s.includes('.') ? '.' : null
      if (!sep) return s

      const parts = s.split(sep).map(p => p.trim())
      if (parts.length !== 3) return s

      let [a, b, c] = parts

      // إكمال السنة المختصرة: 26 → 2026
      const fixYear = (y: string) => y.length <= 2 ? '20' + y.padStart(2, '0') : y

      let dd: string, mm: string, yyyy: string

      if (a.length === 4) {
        // YYYY-MM-DD أو YYYY/MM/DD
        yyyy = a; mm = b; dd = c
      } else {
        yyyy = fixYear(c)
        const na = parseInt(a), nb = parseInt(b)
        // لو الأول > 12 → يوم (DD/MM)
        // لو الثاني > 12 → يوم (MM/DD)
        // غير كده → نفترض MM/DD (Excel الأمريكي الافتراضي)
        if (na > 12)      { dd = a; mm = b }
        else if (nb > 12) { mm = a; dd = b }
        else              { mm = a; dd = b }
      }

      // تحقق من صحة القيم
      const yNum = parseInt(yyyy), mNum = parseInt(mm), dNum = parseInt(dd)
      if (isNaN(yNum) || isNaN(mNum) || isNaN(dNum)) return s
      if (mNum < 1 || mNum > 12 || dNum < 1 || dNum > 31) return s

      return `${yyyy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`
    }

    if (activeTab.value === 'tenants') {
      const seenPhonesInFile = new Set<string>()   // لكشف تكرار الجوال داخل الملف
      previewRows.value = json.map((r: any) => {
        const name     = String(r['اسم المستأجر'] || r['المستأجر'] || r['name'] || '').trim()
        const colName  = String(r['المحصل'] || r['collector'] || '').trim()
        const ownName  = String(r['المالك'] || '').trim()

        // التحقق من وجود المحصل في النظام
        const colFound = !colName || collectorsList.value.some(
          c => c.name.trim() === colName
        )
        // التحقق من وجود المالك (اختياري — فقط لو كتب اسم)
        const ownFound = !ownName || ownersList.value.some(
          o => o.name.trim() === ownName
        )
        // مالك غير موجود في النظام → سيتم إضافته تلقائياً
        const isNewOwner = !!ownName && !ownFound

        // التحقق من إن الوحدة مش مستأجرة بالفعل
        const unitVal   = String(r['العقار والوحدة'] || r['الوحدة'] || '').trim()
        const unitTaken = !!unitVal && occupiedUnits.value.has(unitVal.toLowerCase())

        // التحقق من تكرار رقم الجوال في النظام
        const phoneVal    = String(r['رقم الجوال'] || r['الجوال'] || '').trim().replace(/\s/g,'')
        const phoneTaken  = !!phoneVal && existingPhones.value.has(phoneVal)

        // التحقق من تكرار الجوال داخل الملف نفسه
        const phoneDupInFile = !!phoneVal && seenPhonesInFile.has(phoneVal)
        if (phoneVal) seenPhonesInFile.add(phoneVal)

        let error = ''
        if (!name)             error = 'الاسم مطلوب'
        else if (!colName)     error = 'المحصل مطلوب'
        else if (!colFound)    error = `لم يتم العثور على اسم المحصل: ${colName}`
        else if (unitTaken)    error = 'الوحدة مستأجرة بالفعل'
        else if (phoneTaken)   error = 'رقم الجوال مكرر'
        else if (phoneDupInFile) error = 'رقم الجوال مكرر في الملف'

        return {
          tenant_number:  String(r['رقم المستأجر'] || r['رقم'] || '').trim(),
          name,
          phone:          phoneVal,
          property_unit:  unitVal,
          due_date:       parseDateCell(r['تاريخ الاستحقاق'] || r['الاستحقاق'] || ''),
          collector_name: colName,
          owner_name:     ownName,
          monthly_target: Number(r['الهدف الشهري'] || r['الهدف'] || 0),
          _valid: !!name && !!colName && colFound && !unitTaken && !phoneTaken && !phoneDupInFile,
          _error: error,
          _unitTaken: unitTaken,
          _phoneTaken: phoneTaken || phoneDupInFile,
          _newOwner: isNewOwner,
          _notes: String(r['ملاحظات'] || r['notes'] || '').trim(),
        }
      })
    } else {
      previewRows.value = json.map((r: any) => {
        const name   = String(r['اسم المستأجر'] || r['المستأجر'] || '').trim()
        const period = String(r['الفترة'] || '').trim()
        const amount = Number(r['المبلغ'] || 0)
        const valid  = !!name && !!period && amount > 0
        return {
          name,
          period,
          due_date: parseDateCell(r['تاريخ الاستحقاق'] || ''),
          amount,
          _valid: valid,
          _error: !name ? 'الاسم مطلوب' : !period ? 'الفترة مطلوبة' : !amount ? 'المبلغ مطلوب' : '',
        }
      })
    }

    if (!previewRows.value.length) showToast('الملف فارغ أو لا توجد بيانات مقروءة')

  } catch {
    showToast('تعذّر قراءة الملف — تأكد من الصيغة')
  } finally {
    parsing.value = false
  }
}

// ── تحويل رسائل الخطأ إلى عربي مفهوم ──
function translateError(msg: any): string {
  // لو object → حاول تحوّله لـ string أولاً
  if (msg && typeof msg === 'object') {
    const vals = Object.values(msg).flat()
    msg = vals.join(' — ')
  }
  const s = String(msg || '')
  if (/phone.*(?:taken|duplicate|unique|مكرر)|(?:has already been taken)/i.test(s)) return 'رقم الجوال مكرر'
  if (/(?:phone|جوال).*(?:already|exists|موجود)/i.test(s))                          return 'رقم الجوال مكرر'
  if (/unit.*(?:taken|occupied|مستأجر)|الوحدة.*مستأجر/i.test(s))                    return 'الوحدة مستأجرة بالفعل'
  if (/name.*required|الاسم.*مطلوب/i.test(s))                                       return 'الاسم مطلوب'
  if (/collector.*(?:not found|غير موجود)/i.test(s))                                return 'المحصل غير موجود'
  return s || 'خطأ في الاستيراد'
}
async function doImport() {
  if (!selectedFile.value) return
  importing.value = true
  importResult.value = null
  try {
    // ── إضافة الملاك الجدد تلقائياً قبل الاستيراد ──
    if (newOwnerNames.value.length) {
      const { manager: mgr } = useApi()
      const createResults = await Promise.allSettled(
        newOwnerNames.value.map(ownerName =>
          mgr.createOwner({
            name:        ownerName,
            national_id: 'AUTO-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            password:    Math.random().toString(36).slice(2, 10) + 'A1!',
          })
        )
      )
      // أضف الملاك الذين أُنشئوا بنجاح لـ ownersList
      createResults.forEach((res, i) => {
        if (res.status === 'fulfilled') {
          const created = res.value as any
          ownersList.value.push({ id: created.id, name: created.name || newOwnerNames.value[i] })
        }
      })
      const failed = createResults.filter(r => r.status === 'rejected').length
      if (failed > 0) {
        showToast(`تعذّر إنشاء ${failed} مالك — تحقق من البيانات`)
        importing.value = false
        return
      }
      showToast(`تم إضافة ${newOwnerNames.value.length} مالك جديد بنجاح`)
    }

    const fd = new FormData()
    fd.append('file', selectedFile.value)
    const result = await supervisor.importExcel(fd)
    importResult.value = result

    // ربط أسباب الفشل بالصفوف في الجدول
    if (result.errors && result.errors.length) {
      result.errors.forEach((errMsg: string) => {
        // تحويل رسائل الخطأ الشائعة إلى عربي مفهوم
        const friendlyMsg = translateError(errMsg)

        // صيغة 1: "الصف 3: ..." أو "Row 3: ..."
        const rowMatch = errMsg.match(/(?:الصف|row)\s*(\d+)/i)
        if (rowMatch) {
          const rowIdx = parseInt(rowMatch[1]) - 1
          if (previewRows.value[rowIdx]) {
            previewRows.value[rowIdx]._valid   = false
            previewRows.value[rowIdx]._failed  = true
            previewRows.value[rowIdx]._error   = friendlyMsg !== errMsg
              ? friendlyMsg
              : errMsg.replace(/(?:الصف|row)\s*\d+\s*[:：]\s*/i, '').trim()
            previewRows.value[rowIdx]._phoneTaken = /جوال|phone/i.test(errMsg)
          }
          return
        }
        // صيغة 2: ابحث بالاسم داخل رسالة الخطأ
        const matchedRow = previewRows.value.find(r => r.name && errMsg.includes(r.name))
        if (matchedRow) {
          matchedRow._valid      = false
          matchedRow._failed     = true
          matchedRow._error      = friendlyMsg !== errMsg ? friendlyMsg : errMsg
          matchedRow._phoneTaken = /جوال|phone/i.test(errMsg)
        }
      })
    }

    // الصفوف اللي نجحت — نمسح فقط اللي لم تفشل
    if (result.failed === 0) {
      showToast(`تم الاستيراد بنجاح — أُضيف ${result.imported} مستأجر`)

      // ── إضافة ملاحظات الملف للمستأجرين المُضافين ──
      const rowsWithNotes = validRows.value.filter(r => r._notes?.trim())
      if (rowsWithNotes.length) {
        try {
          // جيب المستأجرين الجدد من الـ API عشان نعرف الـ IDs
          const allTenants = await supervisor.tenants({ page: 1 })
          const found = allTenants.tenants
          for (const row of rowsWithNotes) {
            const match = found.find((t: any) =>
              t.name?.trim() === row.name?.trim() ||
              t.tenant_number === row.tenant_number
            )
            if (match?.id) {
              await supervisor.addNote(match.id, { content: row._notes })
            }
          }
        } catch { /* تجاهل لو فشل إضافة الملاحظات */ }
      }

      setTimeout(() => {
        previewRows.value = []
        selectedFile.value = null
        if (fileInput.value) fileInput.value.value = ''
      }, 3000)
    } else {
      showToast(`تم الاستيراد: ${result.imported} نجح، ${result.failed} فشل`)
    }

  } catch (e: any) {
    const data = e?.data
    let msg = 'تعذّر استيراد الملف'
    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0]
      const raw = data.errors[firstKey]
      msg = translateError(Array.isArray(raw) ? raw[0] : raw) || data.message || msg
    } else if (data?.message) {
      msg = data.message
    } else if (e?.message) {
      msg = e.message
    }
    showToast(msg)
  } finally {
    importing.value = false
  }
}

// ── download template ──
async function downloadTemplate() {
  try {
    // بناء النموذج محلياً بـ SheetJS مع معادلة =TODAY() لتاريخ الاستحقاق
    const XLSX = await import('xlsx')

    // صف العناوين
    const headers = [
      'رقم العقد', 'رقم المستأجر', 'اسم المستأجر', 'رقم الجوال',
      'العقار والوحدة', 'تاريخ الاستحقاق', 'المحصل', 'المالك (اختياري)',
      'الهدف الشهري', 'ملاحظات'
    ]

    // صف مثال — تاريخ الاستحقاق كـ formula =TODAY()
    const example = [
      '5454', '121212', 'محمد عبدالله', '0500000000',
      'برج الأمل - وحدة 12', null, // سيُستبدل بالمعادلة
      'المحصل الأول', 'المالك الأول',
      '2000', 'ملاحظات تجريبية'
    ]

    const wb = XLSX.utils.book_new()
    // نضيف الصفين كـ AOA
    const ws = XLSX.utils.aoa_to_sheet([headers, example])

    // نضع معادلة =TODAY() في خلية F2 (تاريخ الاستحقاق — العمود السادس، الصف الثاني)
    ws['F2'] = { t: 'n', f: 'TODAY()', z: 'YYYY-MM-DD' }

    // تنسيق العمود
    ws['!cols'] = headers.map((h, i) => ({
      wch: [8, 12, 18, 14, 22, 16, 16, 16, 12, 20][i] || 14
    }))

    // RTL direction
    if (!wb.Workbook) wb.Workbook = {}
    if (!wb.Workbook.Views) wb.Workbook.Views = []
    wb.Workbook.Views[0] = { RTL: true }

    XLSX.utils.book_append_sheet(wb, ws, 'Worksheet')
    XLSX.writeFile(wb, 'نموذج_استيراد_المستأجرين.xlsx')
  } catch (e) {
    // fallback: تحميل من الـ API لو XLSX مش شغال
    const token = useCookie<string>('tahsilat-token')
    const link  = supervisor.importTemplate()
    fetch(link, {
      headers: {
        Authorization: `Bearer ${token.value}`,
        'ngrok-skip-browser-warning': 'true',
        Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json',
      },
    })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob() })
      .then(blob => {
        const url = URL.createObjectURL(blob)
        const a   = document.createElement('a')
        a.href = url; a.download = 'نموذج_استيراد_المستأجرين.xlsx'
        document.body.appendChild(a); a.click()
        document.body.removeChild(a); URL.revokeObjectURL(url)
      })
      .catch(() => showToast('تعذّر تحميل النموذج'))
  }
}
</script>

<style scoped>
.badge-new-owner {
  background: #ede8ff;
  color: #6d3ff0;
  border: 1px solid #c5b4ff;
}
</style>
