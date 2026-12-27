<template>
  <div>
    <div class="page-title">
      <div>
        <h2>سندات القبض والصرف</h2>
        <p>إصدار السندات المعتمدة بالختم، وطباعتها أو حفظها PDF، مع سجل كامل لكل سند</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-success btn-sm" @click="openNew('receipt')">+ سند قبض</button>
        <button class="btn btn-pay btn-sm"     @click="openNew('payment')">+ سند صرف</button>
        <button v-if="isAdmin" class="btn btn-ghost btn-sm" @click="openSettingsModal">الختم والإعدادات</button>
      </div>
    </div>

    <div v-if="!apiSettings?.has_stamp" class="notice-bar">
      لم يُرفع ختم المؤسسة بعد{{ isAdmin ? ' — ارفعه من «الختم والإعدادات»' : ' — يرفعه المشرف العام' }}
    </div>

    <div v-if="loading" style="text-align:center;padding:40px;color:var(--muted);">
      <div class="spinner" style="margin:0 auto 12px;"></div>
      <div>جارٍ تحميل السندات...</div>
    </div>

    <template v-else>
      <div class="grid grid-4" style="margin-bottom:18px;">
        <div class="card stat-card stat-success">
          <div class="lbl">المقبوضات · {{ kpis?.period_formatted }}</div>
          <div class="val">{{ fmtMoney(kpis?.receipts_total ?? 0) }}</div>
        </div>
        <div class="card stat-card stat-danger">
          <div class="lbl">المصروفات · {{ kpis?.period_formatted }}</div>
          <div class="val">{{ fmtMoney(kpis?.payments_total ?? 0) }}</div>
        </div>
        <div class="card stat-card" :class="(kpis?.net_total ?? 0) >= 0 ? 'stat-success' : 'stat-danger'">
          <div class="lbl">الصافي</div>
          <div class="val">{{ fmtMoney(kpis?.net_total ?? 0) }}</div>
        </div>
        <div class="card stat-card">
          <div class="lbl">سند صادر هذا الشهر</div>
          <div class="val">{{ kpis?.issued_count_this_month ?? 0 }}</div>
        </div>
      </div>

      <div class="pill-tabs">
        <button v-for="t in tabsList" :key="t.key"
                class="pill-tab" :class="{active: activeTab===t.key}"
                @click="activeTab=t.key; fetchList()">
          {{ t.label }} ({{ tabs[t.key] ?? 0 }})
        </button>
      </div>

      <div class="search-bar">
        <input v-model="searchQ" placeholder="ابحث برقم السند، الاسم، البيان، الوحدة..."
               @input="onSearchInput" />
        <input type="month" v-model="filterMonth" class="month-inp" @change="fetchList()" />
        <label class="check-label" :class="{sel: monthOnly}">
          <input type="checkbox" v-model="monthOnly" @change="fetchList()" /> هذا الشهر فقط
        </label>
      </div>

      <div v-if="listError" class="alert-err">{{ listError }}</div>

      <div v-if="vouchers.length" class="card" style="padding:0;overflow:auto;">
        <table class="vch-table">
          <thead>
            <tr>
              <th>رقم السند</th><th>النوع</th><th>التاريخ</th><th>الاسم</th>
              <th>البيان</th><th>الطريقة</th><th>المبلغ</th><th>أصدره</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="v in vouchers" :key="v.id"
                class="clickable" :style="v.is_void ? 'opacity:.55;' : ''"
                @click="viewVoucher(v)">
              <td><b dir="ltr">{{ v.voucher_number }}</b></td>
              <td>
                <span v-if="v.is_void"               class="badge badge-rejected">ملغى</span>
                <span v-else-if="v.kind==='receipt'"  class="badge badge-approved">قبض</span>
                <span v-else                          class="badge badge-warning">صرف</span>
              </td>
              <td>{{ v.voucher_date_formatted }}</td>
              <td>
                <b>{{ v.party.name }}</b>
                <div class="muted" style="font-size:11px;">{{ v.party.type_label }}</div>
              </td>
              <td>
                {{ v.purpose }}
                <div v-if="v.category" class="muted" style="font-size:11px;">{{ v.category }}</div>
              </td>
              <td>{{ v.payment_method_label }}</td>
              <td style="text-align:left;font-weight:800;"
                  :style="v.kind==='receipt' ? 'color:var(--success)' : 'color:var(--danger)'">
                {{ v.kind==='receipt' ? '+' : '−' }} {{ fmtMoney(v.amount) }}
                <div v-if="v.remaining_amount && v.remaining_amount > 0"
                     style="font-size:11px;color:var(--danger);font-weight:700;">
                  متبقي {{ fmtMoney(v.remaining_amount) }}
                </div>
              </td>
              <td style="font-size:12px;">{{ v.created_by.name }}</td>
              <td @click.stop>
                <button class="btn btn-ghost btn-sm" @click.stop="printVoucher(v)">طباعة</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="card">
        <div class="empty-state"><b>لا توجد سندات</b>أصدر أول سند من الأزرار بالأعلى</div>
      </div>

      <div v-if="pagination && pagination.last_page > 1"
           style="display:flex;justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap;">
        <button v-for="p in pagination.last_page" :key="p"
                class="btn btn-sm" :class="p===pagination.current_page ? 'btn-dark' : 'btn-ghost'"
                @click="currentPage=p; fetchList()">{{ p }}</button>
      </div>
    </template>

    <!-- Modal: New Voucher -->
    <div v-if="showNewModal" class="modal-overlay" @mousedown.self="showNewModal=false">
      <div class="modal modal-wide">
        <div class="modal-head">
          <h3 :style="newForm.kind==='receipt' ? 'color:var(--success)' : 'color:var(--danger)'">
            {{ newForm.kind==='receipt' ? 'إصدار سند قبض' : 'إصدار سند صرف' }}
          </h3>
          <button class="modal-close" @click="showNewModal=false">×</button>
        </div>
        <div v-if="newError" class="alert-err">{{ newError }}</div>
        <div class="row2">
          <div class="field"><label>التاريخ</label><input type="date" v-model="newForm.date" /></div>
          <div class="field">
            <label>المبلغ (ر.س) <span class="req">*</span></label>
            <input type="number" min="0" step="0.01" v-model.number="newForm.amount" @input="onAmountInput" />
          </div>
        </div>
        <div class="vch-words" v-if="newForm.amount > 0">{{ tafqeet(newForm.amount) }}</div>
        <div class="vch-words muted" v-else>يظهر المبلغ كتابةً هنا</div>
        <div class="field">
          <label>{{ newForm.kind==='receipt' ? 'استلمنا من' : 'صُرف إلى' }}</label>
          <div class="radio-group">
            <div v-for="pt in (options?.party_types ?? [])" :key="pt.value"
                 class="radio-opt" :class="{sel: newForm.partyType===pt.value}"
                 @click="newForm.partyType=pt.value; newForm.partyRef=''; newForm.partyName=''">
              {{ pt.label }}
            </div>
          </div>
        </div>
        <div class="row2">
          <div class="field" v-if="currentPartyOptions.length">
            <label>اختر {{ partyTypeLabel(newForm.partyType) }}</label>
            <select v-model="newForm.partyRef" @change="onPartySelect">
              <option value="">—</option>
              <option v-for="o in currentPartyOptions" :key="o.id" :value="String(o.id)">
                {{ o.name }}{{ (o as any).property_unit ? ' — ' + (o as any).property_unit : '' }}
              </option>
            </select>
          </div>
          <div class="field">
            <label>الاسم <span class="req">*</span></label>
            <input v-model="newForm.partyName" />
          </div>
          <div class="field" v-if="!currentPartyOptions.length">
            <label>رقم الهوية (اختياري)</label>
            <input v-model="newForm.partyId" />
          </div>
        </div>
        <div class="field" v-if="newForm.kind==='receipt' && newForm.partyType==='tenant'">
          <label>المبلغ المتبقي على المستأجر بعد هذا السند (ر.س)</label>
          <input type="number" min="0" step="0.01" v-model.number="newForm.remaining" />
          <div class="hint">
            {{ newForm.partyRef ? `المتبقي المحسوب: ${fmtMoney(autoRemaining ?? 0)}` : 'اختر المستأجر ليظهر المتبقي' }}
          </div>
        </div>
        <div class="row2">
          <div class="field">
            <label>البند</label>
            <select v-model="newForm.category">
              <option v-for="c in currentCategories" :key="c">{{ c }}</option>
            </select>
          </div>
          <div class="field">
            <label>العقار / الوحدة (اختياري)</label>
            <input v-model="newForm.unit" />
          </div>
        </div>
        <div class="field">
          <label>البيان (وذلك عن) <span class="req">*</span></label>
          <input v-model="newForm.purpose"
                 :placeholder="newForm.kind==='receipt' ? 'مثال: إيجار شهر يناير 2027' : 'مثال: صيانة تكييف'" />
        </div>
        <div class="field">
          <label>طريقة {{ newForm.kind==='receipt' ? 'الدفع' : 'الصرف' }}</label>
          <div class="radio-group">
            <div v-for="m in (options?.payment_methods ?? [])" :key="m.value"
                 class="radio-opt" :class="{sel: newForm.method===m.value}"
                 @click="newForm.method=m.value">{{ m.label }}</div>
          </div>
        </div>
        <div v-if="newForm.method !== 'cash'">
          <div class="row2">
            <div class="field">
              <label>{{ newForm.method==='cheque' ? 'رقم الشيك' : 'رقم العملية' }}</label>
              <input v-model="newForm.refNo" />
            </div>
            <div class="field"><label>البنك</label><input v-model="newForm.bank" /></div>
          </div>
          <div class="field" v-if="newForm.method==='cheque'">
            <label>تاريخ الشيك</label><input type="date" v-model="newForm.chequeDate" />
          </div>
        </div>
        <div class="field"><label>ملاحظات</label><textarea v-model="newForm.notes" rows="2"></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showNewModal=false">إلغاء</button>
          <button class="btn" :class="newForm.kind==='receipt' ? 'btn-success' : 'btn-pay'"
                  :disabled="submitting" @click="issueVoucher">
            {{ submitting ? 'جارٍ الإصدار...' : 'إصدار السند ومعاينته' }}
          </button>
        </div>
      </div>
    </div>

    
    <!-- Modal: View Voucher -->
    <div v-if="showViewModal && viewingVoucher" class="modal-overlay" @mousedown.self="showViewModal=false">
      <div class="modal modal-wide" style="max-width:900px;">
        <div class="modal-head">
          <h3>{{ viewingVoucher.kind_label }} <span class="vch-no" dir="ltr">{{ viewingVoucher.voucher_number }}</span></h3>
          <button class="modal-close" @click="showViewModal=false">×</button>
        </div>
        <div class="vch-preview-wrap">
          <div v-html="voucherDocHTML(viewingVoucher)" class="vch-preview"></div>
        </div>
        <div v-if="viewingVoucher.is_void" class="void-bar">
          أُلغي بواسطة {{ viewingVoucher.void_by_name }} — السبب: {{ viewingVoucher.void_reason }}
        </div>
        <div class="hint" style="margin-top:8px;">أُصدر بواسطة {{ viewingVoucher.created_by?.name }}</div>
        <div class="modal-actions" style="flex-wrap:wrap;">
          <button v-if="!viewingVoucher.is_void && viewingVoucher.can_void"
                  class="btn btn-danger btn-sm" @click="startVoid(viewingVoucher)">إلغاء السند</button>
          <button class="btn btn-ghost btn-sm" @click="downloadImage(viewingVoucher)">تنزيل صورة</button>
          <button class="btn btn-dark btn-sm" @click="printVoucher(viewingVoucher)">طباعة / حفظ PDF</button>
        </div>
      </div>
    </div>

    <!-- Modal: Void -->
    <div v-if="showVoidModal" class="modal-overlay" @mousedown.self="showVoidModal=false">
      <div class="modal">
        <div class="modal-head"><h3>إلغاء السند</h3><button class="modal-close" @click="showVoidModal=false">×</button></div>
        <p class="hint">لا يُحذف السند — يبقى في السجل بعلامة «ملغى».</p>
        <div class="field"><label>سبب الإلغاء</label><textarea v-model="voidReason" rows="3"></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showVoidModal=false">رجوع</button>
          <button class="btn btn-danger" :disabled="voidBusy" @click="confirmVoid">
            {{ voidBusy ? 'جارٍ الإلغاء...' : 'تأكيد الإلغاء' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Settings -->
    <div v-if="showSettings" class="modal-overlay" @mousedown.self="showSettings=false">
      <div class="modal modal-wide">
        <div class="modal-head"><h3>الختم وبيانات السندات</h3><button class="modal-close" @click="showSettings=false">×</button></div>
        <div class="grid grid-2">
          <div>
            <div class="field">
              <label>ختم المؤسسة (PNG بخلفية شفافة أفضل)</label>
              <div style="display:flex;gap:12px;align-items:center;">
                <div class="stamp-prev">
                  <!-- نعرض الختم من الـ previewStamp (base64 لو موجود، أو URL من الـ API) -->
                  <img v-if="previewStamp" :src="previewStamp" alt="" style="max-width:100%;max-height:100%;object-fit:contain;" />
                  <img v-else src="~/assets/image/download.png" alt="لا يوجد ختم" style="max-width:100%;max-height:100%;object-fit:contain;" />
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  <label class="btn btn-ghost btn-sm" style="display:inline-flex;cursor:pointer;">
                    رفع الختم<input type="file" accept="image/*" style="display:none;" @change="e => uploadFile(e,'stamp')" />
                  </label>
                  <button v-if="previewStamp" class="btn btn-ghost btn-sm"
                          :disabled="settingsBusy" @click="removeFile('stamp')">إزالة</button>
                </div>
              </div>
            </div>
            <label class="check-label" :class="{sel: settingsForm.show_stamp}">
              <input type="checkbox" v-model="settingsForm.show_stamp" /> إظهار الختم على السندات
            </label>
            <div class="field" style="margin-top:12px;">
              <label>توقيع المدير (اختياري)</label>
              <div style="display:flex;gap:12px;align-items:center;">
                <div class="stamp-prev">
                  <img v-if="previewSig" :src="previewSig" alt="" style="max-width:100%;max-height:100%;object-fit:contain;" />
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  <label class="btn btn-ghost btn-sm" style="display:inline-flex;cursor:pointer;">
                    رفع التوقيع<input type="file" accept="image/*" style="display:none;" @change="e => uploadFile(e,'signature')" />
                  </label>
                  <button v-if="previewSig" class="btn btn-ghost btn-sm"
                          :disabled="settingsBusy" @click="removeFile('signature')">إزالة</button>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div class="row2">
              <div class="field"><label>السجل التجاري</label><input v-model="settingsForm.cr" /></div>
              <div class="field"><label>الرقم الضريبي</label><input v-model="settingsForm.vat" /></div>
            </div>
            <div class="field"><label>العنوان</label><input v-model="settingsForm.address" /></div>
            <div class="field"><label>الهاتف</label><input v-model="settingsForm.phone" /></div>
            <div class="field">
              <label>تذييل السند (اختياري)</label>
              <input v-model="settingsForm.footer" placeholder="مثال: هذا السند لا يعتبر صالحًا إلا بالختم" />
            </div>
          </div>
        </div>
        <div v-if="settingsError" class="alert-err">{{ settingsError }}</div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showSettings=false">إغلاق</button>
          <button class="btn btn-primary" :disabled="settingsBusy" @click="saveSettings">
            {{ settingsBusy ? 'جارٍ الحفظ...' : 'حفظ' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  useVouchersApi,
  type VoucherItem,
  type VoucherOptions,
  type VoucherSettings,
  type VoucherKPIs,
  type VoucherTabsCounts,
} from '~/composables/useApi'

const showToast         = inject<(m: string) => void>('showToast', () => {})
const supervisorSession = inject<any>('supervisorSession', ref({ id: '', name: '', role: '' }))

const { makeVouchersApi } = useVouchersApi()
const vApi = computed(() => makeVouchersApi(supervisorSession.value?.role))

// ── State ──
const loading    = ref(true)
const listError  = ref('')
const vouchers   = ref<VoucherItem[]>([])
const kpis       = ref<VoucherKPIs | null>(null)
const tabs       = ref<VoucherTabsCounts>({ all: 0, receipt: 0, payment: 0, void: 0 })
const pagination = ref<any>(null)
const options    = ref<VoucherOptions | null>(null)
const apiSettings = ref<VoucherSettings | null>(null)

// ── Stamp preview ──
// previewStamp/previewSig: base64 لو تم رفع صورة جديدة، وإلا stamp_url من الـ API
// بيتحفظ في localStorage عشان يبقى بعد الـ reload
const LS_STAMP = 'vch-stamp-src'
const LS_SIG   = 'vch-sig-src'

const previewStamp = ref('')
const previewSig   = ref('')

function loadFromLS() {
  if (!import.meta.client) return
  previewStamp.value = localStorage.getItem(LS_STAMP) || ''
  previewSig.value   = localStorage.getItem(LS_SIG)   || ''
}
function setStamp(src: string) {
  previewStamp.value = src
  if (import.meta.client) {
    if (src) localStorage.setItem(LS_STAMP, src)
    else     localStorage.removeItem(LS_STAMP)
  }
}
function setSig(src: string) {
  previewSig.value = src
  if (import.meta.client) {
    if (src) localStorage.setItem(LS_SIG, src)
    else     localStorage.removeItem(LS_SIG)
  }
}

// ── Helpers ──
const isAdmin = computed(() => {
  const role = supervisorSession.value?.role || ''
  return ['general_manager', 'general_director', 'supervisor', ''].includes(role)
})

const tabsList = [
  { key: 'all',     label: 'كل السندات' },
  { key: 'receipt', label: 'سندات القبض' },
  { key: 'payment', label: 'سندات الصرف' },
  { key: 'void',    label: 'الملغاة' },
]

function fmtMoney(n: number) {
  return (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س'
}
function fmtDate(iso: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('ar-SA-u-nu-latn', { year: 'numeric', month: 'short', day: 'numeric' })
}
function fmtDateTime(iso?: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  return fmtDate(iso) + ' · ' + d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' })
}
function todayISO()  { return new Date().toISOString().slice(0, 10) }
function monthKey()  { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') }
function amountFmt(n: number) { return (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
function hijri(iso: string) {
  try { return new Date(iso).toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }) }
  catch { return '' }
}
function partyTypeLabel(t: string) {
  return { tenant: 'مستأجر', owner: 'مالك', employee: 'موظف', other: 'جهة / شخص آخر' }[t] || t
}

// ── Tafqeet ──
const ONES  = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر']
const TENS  = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون']
const HUND  = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة']
const SCALES = [['ألف', 'ألفان', 'آلاف', 'ألفًا'], ['مليون', 'مليونان', 'ملايين', 'مليونًا'], ['مليار', 'ملياران', 'مليارات', 'مليارًا']]
function below1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100, parts: string[] = []
  if (h) parts.push(HUND[h])
  if (r) {
    if (r < 20) parts.push(ONES[r])
    else { const o = r % 10, t = Math.floor(r / 10); parts.push(o ? ONES[o] + ' و' + TENS[t] : TENS[t]) }
  }
  return parts.join(' و')
}
function intWords(n: number): string {
  n = Math.floor(Math.abs(n)); if (!n) return 'صفر'
  const groups: number[] = []; while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000) }
  const parts: string[] = []
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i]; if (!g) continue
    if (i === 0) { parts.push(below1000(g)); continue }
    const sc = SCALES[i - 1] || SCALES[2], r = g % 100
    if (g === 1) parts.push(sc[0])
    else if (g === 2) parts.push(sc[1])
    else if (r >= 3 && r <= 10) parts.push(below1000(g) + ' ' + sc[2])
    else parts.push(below1000(g) + ' ' + sc[0])
  }
  return parts.join(' و')
}
function tafqeet(amount: number): string {
  const a = Math.round((Number(amount) || 0) * 100)
  const riyal = Math.floor(a / 100), hal = a % 100
  let s = intWords(riyal) + ' ريال سعودي'
  if (hal) s += ' و' + intWords(hal) + ' هللة'
  return 'فقط ' + s + ' لا غير'
}

// ── Filters ──
const activeTab   = ref('all')
const searchQ     = ref('')
const filterMonth = ref(monthKey())
const monthOnly   = ref(false)
const currentPage = ref(1)
let searchTimer: ReturnType<typeof setTimeout> | null = null
function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { currentPage.value = 1; fetchList() }, 400)
}

// ── Load Data ──
async function fetchList() {
  listError.value = ''
  try {
    const params: Record<string, any> = {
      tab:        activeTab.value,
      month:      filterMonth.value,
      month_only: monthOnly.value ? 1 : 0,
      per_page:   20,
      page:       currentPage.value,
    }
    if (searchQ.value.trim()) params.search = searchQ.value.trim()
    const data = await vApi.value.list(params)
    vouchers.value   = data.vouchers
    kpis.value       = data.kpis
    tabs.value       = data.tabs_counts
    pagination.value = data.pagination
  } catch (e: any) {
    listError.value = e?.data?.message || 'تعذّر جلب السندات'
  }
}

async function fetchOptions() {
  try { options.value = await vApi.value.options() } catch { /* silent */ }
}

async function fetchSettings() {
  try {
    apiSettings.value = await vApi.value.getSettings()
    // لو ما فيش preview محفوظ → استخدم الـ URL من الـ API مباشرة
    if (apiSettings.value?.stamp_url && !previewStamp.value) {
      setStamp(apiSettings.value.stamp_url)
    }
    if (apiSettings.value?.signature_url && !previewSig.value) {
      setSig(apiSettings.value.signature_url)
    }
  } catch { /* silent */ }
}

onMounted(async () => {
  loadFromLS()      // أول حاجة: حمّل الختم من localStorage
  loading.value = true
  await Promise.all([fetchList(), fetchOptions(), fetchSettings()])
  loading.value = false
})

// ── New Form ──
const showNewModal  = ref(false)
const submitting    = ref(false)
const newError      = ref('')
const autoRemaining = ref<number | null>(null)

const CATS: Record<string, string[]> = {
  receipt: ['إيجار', 'عربون', 'تأمين', 'رسوم إدارية', 'عمولة', 'أخرى'],
  payment: ['مستحقات ملاك', 'صيانة', 'رواتب', 'عمولات', 'كهرباء ومياه', 'مصاريف إدارية', 'مشتريات', 'أخرى'],
}

const newForm = reactive({
  kind: 'receipt' as 'receipt' | 'payment',
  date: todayISO(), amount: 0,
  partyType: 'tenant', partyRef: '', partyName: '', partyId: '', partyPhone: '',
  remaining: null as number | null,
  category: 'إيجار', unit: '', purpose: '',
  method: 'cash', refNo: '', bank: '', chequeDate: '', notes: '',
})

const currentCategories   = computed(() => CATS[newForm.kind] || [])
const currentPartyOptions = computed(() => {
  if (!options.value) return []
  if (newForm.partyType === 'tenant')   return options.value.tenants
  if (newForm.partyType === 'owner')    return options.value.owners
  if (newForm.partyType === 'employee') return options.value.employees
  return []
})

function openNew(kind: 'receipt' | 'payment') {
  newError.value = ''; autoRemaining.value = null
  Object.assign(newForm, {
    kind, date: todayISO(), amount: 0,
    partyType: kind === 'receipt' ? 'tenant' : 'owner',
    partyRef: '', partyName: '', partyId: '', partyPhone: '', remaining: null,
    category: CATS[kind][0], unit: '', purpose: '',
    method: 'cash', refNo: '', bank: '', chequeDate: '', notes: '',
  })
  showNewModal.value = true
}

function onAmountInput() {
  if (newForm.kind === 'receipt' && newForm.partyType === 'tenant' && newForm.partyRef) {
    const t = options.value?.tenants.find(x => String(x.id) === newForm.partyRef)
    if (t) { autoRemaining.value = Math.max(0, t.remaining_amount - newForm.amount); newForm.remaining = autoRemaining.value }
  }
}

function onPartySelect() {
  const o = (currentPartyOptions.value as any[]).find(x => String(x.id) === newForm.partyRef)
  if (o) { newForm.partyName = o.name; newForm.partyId = o.national_id || ''; newForm.partyPhone = o.phone || ''; if (o.property_unit && !newForm.unit) newForm.unit = o.property_unit }
  if (newForm.kind === 'receipt' && newForm.partyType === 'tenant') {
    const t = options.value?.tenants.find(x => String(x.id) === newForm.partyRef)
    if (t) { autoRemaining.value = Math.max(0, t.remaining_amount - newForm.amount); newForm.remaining = autoRemaining.value }
  }
}

async function issueVoucher() {
  newError.value = ''
  if (!(newForm.amount > 0))         { newError.value = 'أدخل المبلغ'; return }
  if (!newForm.partyName.trim())     { newError.value = 'أدخل الاسم'; return }
  if (!newForm.purpose.trim())       { newError.value = 'اكتب البيان (وذلك عن)'; return }
  submitting.value = true
  try {
    const body: Record<string, any> = {
      kind: newForm.kind, voucher_date: newForm.date, amount: newForm.amount,
      party_type: newForm.partyType, party_name: newForm.partyName.trim(),
      category: newForm.category, property_unit: newForm.unit.trim(),
      purpose: newForm.purpose.trim(), payment_method: newForm.method,
      notes: newForm.notes.trim() || undefined,
    }
    if (newForm.partyRef) {
      if (newForm.partyType === 'tenant')   body.tenant_id   = Number(newForm.partyRef)
      if (newForm.partyType === 'owner')    body.owner_id    = Number(newForm.partyRef)
      if (newForm.partyType === 'employee') body.employee_id = Number(newForm.partyRef)
    }
    if (newForm.kind === 'receipt' && newForm.partyType === 'tenant' && newForm.remaining !== null)
      body.remaining_amount = Math.max(0, Number(newForm.remaining))
    if (newForm.method !== 'cash') {
      if (newForm.refNo)      body.reference_number = newForm.refNo
      if (newForm.bank)       body.bank_name        = newForm.bank
      if (newForm.chequeDate) body.cheque_date       = newForm.chequeDate
    }
    const res = await vApi.value.create(body as any)
    showNewModal.value = false
    showToast(`تم إصدار ${res.voucher.kind_label} ${res.voucher.voucher_number}`)
    await fetchList()
    viewVoucher(res.voucher)
  } catch (e: any) {
    const d = e?.data
    if (d?.errors) {
      const k = Object.keys(d.errors)[0]
      newError.value = Array.isArray(d.errors[k]) ? d.errors[k][0] : d.errors[k]
    } else { newError.value = d?.message || 'تعذّر إصدار السند' }
  } finally { submitting.value = false }
}

// ── View ──
const showViewModal  = ref(false)
const viewingVoucher = ref<VoucherItem | null>(null)
function viewVoucher(v: VoucherItem) { viewingVoucher.value = v; showViewModal.value = true }

// ── Void ──
const showVoidModal = ref(false)
const voidReason    = ref('')
const voidingId     = ref(0)
const voidBusy      = ref(false)
function startVoid(v: VoucherItem) { voidingId.value = v.id; voidReason.value = ''; showVoidModal.value = true }
async function confirmVoid() {
  if (!voidReason.value.trim()) { showToast('اكتب سبب الإلغاء'); return }
  voidBusy.value = true
  try {
    const updated = await vApi.value.void(voidingId.value, { void_reason: voidReason.value.trim() })
    showVoidModal.value = false
    showToast('تم إلغاء السند')
    const idx = vouchers.value.findIndex(x => x.id === voidingId.value)
    if (idx >= 0) vouchers.value[idx] = { ...vouchers.value[idx], ...updated }
    if (viewingVoucher.value?.id === voidingId.value) viewingVoucher.value = { ...viewingVoucher.value, ...updated }
    await fetchList()
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر إلغاء السند')
  } finally { voidBusy.value = false }
}

// ── Settings ──
const showSettings  = ref(false)
const settingsBusy  = ref(false)
const settingsError = ref('')
const settingsForm  = reactive({ show_stamp: true, cr: '', vat: '', address: '', phone: '', footer: '' })

async function openSettingsModal() {
  settingsError.value = ''
  try {
    apiSettings.value = await vApi.value.getSettings()
    if (apiSettings.value) {
      settingsForm.show_stamp = apiSettings.value.show_stamp
      settingsForm.cr         = apiSettings.value.commercial_register || ''
      settingsForm.vat        = apiSettings.value.tax_number           || ''
      settingsForm.address    = apiSettings.value.address              || ''
      settingsForm.phone      = apiSettings.value.phone                || ''
      settingsForm.footer     = apiSettings.value.footer_text          || ''
      // لو مفيش preview ومعاه stamp_url → استخدمه
      if (!previewStamp.value && apiSettings.value.stamp_url) setStamp(apiSettings.value.stamp_url)
      if (!previewSig.value   && apiSettings.value.signature_url) setSig(apiSettings.value.signature_url)
    }
  } catch { /* silent */ }
  showSettings.value = true
}

async function saveSettings() {
  settingsError.value = ''; settingsBusy.value = true
  try {
    const fd = new FormData()
    fd.append('organization_name', 'مؤسسة سعود علي السقامي للعقارات')
    fd.append('commercial_register', settingsForm.cr)
    fd.append('tax_number',          settingsForm.vat)
    fd.append('address',             settingsForm.address)
    fd.append('phone',               settingsForm.phone)
    fd.append('footer_text',         settingsForm.footer)
    fd.append('show_stamp',          settingsForm.show_stamp ? '1' : '0')
    apiSettings.value = await vApi.value.saveSettings(fd)
    showSettings.value = false
    showToast('تم حفظ بيانات السندات')
  } catch (e: any) { settingsError.value = e?.data?.message || 'تعذّر الحفظ'
  } finally { settingsBusy.value = false }
}

async function uploadFile(e: Event, field: 'stamp' | 'signature') {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  settingsBusy.value = true
  try {
    // حوّل الصورة لـ base64 من الملف مباشرة (يظهر فوراً وبعد الـ reload)
    const b64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload  = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
    // اعرض الصورة فوراً
    if (field === 'stamp')     setStamp(b64)
    if (field === 'signature') setSig(b64)
    // ارفع للـ API
    const fd = new FormData()
    fd.append(field, file)
    fd.append('show_stamp', settingsForm.show_stamp ? '1' : '0')
    fd.append('organization_name', 'مؤسسة سعود علي السقامي للعقارات')
    apiSettings.value = await vApi.value.saveSettings(fd)
    showToast(field === 'stamp' ? 'تم رفع الختم' : 'تم رفع التوقيع')
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر الرفع')
  } finally { settingsBusy.value = false }
}

async function removeFile(field: 'stamp' | 'signature') {
  settingsBusy.value = true
  try {
    if (field === 'stamp') { await vApi.value.deleteStamp(); setStamp('') }
    else                   { await vApi.value.deleteSignature(); setSig('') }
    apiSettings.value = await vApi.value.getSettings()
    showToast(field === 'stamp' ? 'تمت إزالة الختم' : 'تمت إزالة التوقيع')
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر الإزالة')
  } finally { settingsBusy.value = false }
}

// ── Print / HTML ──
function voucherDocHTML(v: VoucherItem): string {
  const st      = apiSettings.value
  const rec     = v.kind === 'receipt'
  const voided  = v.is_void
  // الختم: نستخدم base64 من localStorage لو موجود (يشتغل في الطباعة)، وإلا الـ URL
  const stampSrc  = previewStamp.value || ''
  const sigSrc    = previewSig.value   || ''
  const showStamp = (st?.show_stamp ?? true) && !voided
  const cr     = st?.commercial_register || ''
  const vat    = st?.tax_number || ''
  const addr   = st?.address || ''
  const phone  = st?.phone || ''
  const footer = st?.footer_text || ''
  const org    = st?.organization_name || 'مؤسسة سعود علي السقامي للعقارات'

  return `
  <div class="vch-doc ${rec ? 'rec' : 'pay'} ${voided ? 'void' : ''}">
    <div class="vch-top">
      <div class="vch-org-info">
        <b>${org}</b>
        <div class="vch-org-sub">${[cr ? 'س.ت ' + cr : '', vat ? 'الرقم الضريبي ' + vat : ''].filter(Boolean).join(' · ')}</div>
        <div class="vch-org-sub">${[addr, phone ? 'هاتف ' + phone : ''].filter(Boolean).join(' · ')}</div>
      </div>
      <div class="vch-title">
        <div class="t">${v.kind_label}</div>
        <div class="e">${rec ? 'RECEIPT VOUCHER' : 'PAYMENT VOUCHER'}</div>
      </div>
      <div class="vch-meta">
        <div><span>رقم السند</span><b dir="ltr">${v.voucher_number}</b></div>
        <div><span>التاريخ</span><b>${v.voucher_date_formatted}</b></div>
        <div><span>الموافق</span><b>${v.hijri_date || hijri(v.voucher_date)}</b></div>
      </div>
    </div>
    <div class="vch-amount">
      <div class="box"><span>المبلغ</span><b dir="ltr">${v.amount_formatted || amountFmt(v.amount)}</b><small>ريال سعودي</small></div>
      <div class="words">${v.amount_in_words || tafqeet(v.amount)}</div>
    </div>
    <div class="vch-lines">
      <div class="ln"><span>${rec ? 'استلمنا من السيد / السادة' : 'صُرف إلى السيد / السادة'}</span>
        <b>${v.party.name}${v.party.national_id ? ` &nbsp;<em>هوية ${v.party.national_id}</em>` : ''}</b></div>
      <div class="ln"><span>وذلك عن</span><b>${v.purpose}${v.category ? ` <em>(${v.category})</em>` : ''}</b></div>
      ${v.remaining_amount !== null && v.remaining_amount !== undefined
        ? (Number(v.remaining_amount) > 0
            ? `<div class="ln rem"><span>المبلغ المتبقي</span><b>${amountFmt(v.remaining_amount)} ريال</b></div>`
            : `<div class="ln"><span>المبلغ المتبقي</span><b>لا يوجد — سُدد المستحق بالكامل</b></div>`) : ''}
      ${v.property_unit ? `<div class="ln"><span>العقار / الوحدة</span><b>${v.property_unit}</b></div>` : ''}
      <div class="ln two">
        <div><span>طريقة ${rec ? 'الدفع' : 'الصرف'}</span><b>${v.payment_method_label}</b></div>
        ${v.payment_method !== 'cash' && (v.bank_name || v.reference_number)
          ? `<div><span>${v.payment_method === 'cheque' ? 'رقم الشيك / البنك' : 'رقم العملية / البنك'}</span>
             <b>${[v.reference_number, v.bank_name].filter(Boolean).join(' — ')}</b></div>` : ''}
      </div>
      ${v.notes ? `<div class="ln"><span>ملاحظات</span><b>${v.notes}</b></div>` : ''}
    </div>
    <div class="vch-sign">
      <div><span>${rec ? 'المستلم (أمين الصندوق)' : 'توقيع المستلم'}</span>
        <b>${rec ? v.created_by.name : v.party.name}</b><i></i></div>
      <div><span>${rec ? 'المدير' : 'أعدّه'}</span><b>${rec ? '' : v.created_by.name}</b><i></i></div>
      <div class="stampbox"><span>الختم والاعتماد</span>
        ${sigSrc   ? `<img class="sig"   src="${sigSrc}"   alt="" />` : ''}
        ${stampSrc && showStamp ? `<img class="stamp" src="${stampSrc}" alt="" />` : ''}
        <i></i></div>
    </div>
    ${footer ? `<div class="vch-foot">${footer}</div>` : ''}
    ${voided ? `<div class="vch-voidmark">ملغى</div>` : ''}
  </div>`
}

function printCSS(): string {
  return `
  @page{size:A5 landscape;margin:8mm}
  body{margin:0;padding:10px;background:#fff;font-family:'Tajawal',Tahoma,sans-serif;}
  .vch-doc{position:relative;background:#fff;color:#2E2B27;border:1.5px solid #2E2B27;border-radius:10px;padding:18px 22px;overflow:hidden;max-width:100%;}
  .vch-doc::before{content:'';position:absolute;inset:5px;border:1px solid #d9cfc2;border-radius:7px;pointer-events:none;}
  .vch-doc.rec{--vc:#3F7D52;}.vch-doc.pay{--vc:#B8432F;}
  .vch-top{display:grid;grid-template-columns:1.4fr 1fr 1.1fr;gap:12px;align-items:center;border-bottom:2px solid var(--vc);padding-bottom:12px;}
  .vch-org-info b{font-size:14px;font-weight:800;}.vch-org-sub{font-size:10px;color:#7a7065;margin-top:1px;}
  .vch-title{text-align:center;}.vch-title .t{font-size:24px;font-weight:800;color:var(--vc);}.vch-title .e{font-size:10px;letter-spacing:2px;color:#7a7065;font-weight:700;}
  .vch-meta{display:flex;flex-direction:column;gap:4px;font-size:11px;}.vch-meta div{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #d9cfc2;padding-bottom:2px;}.vch-meta span{color:#7a7065;}
  .vch-amount{display:grid;grid-template-columns:170px 1fr;gap:12px;align-items:center;margin:14px 0;}
  .vch-amount .box{border:2px solid var(--vc);border-radius:10px;padding:7px 10px;text-align:center;}.vch-amount .box span{display:block;font-size:10px;color:#7a7065;font-weight:700;}.vch-amount .box b{font-size:20px;color:var(--vc);display:block;}.vch-amount .box small{font-size:9.5px;color:#7a7065;}
  .vch-amount .words{background:#F6F1EA;border-radius:8px;padding:10px 12px;font-weight:800;font-size:13px;line-height:1.7;}
  .vch-lines .ln{display:flex;gap:10px;align-items:baseline;padding:8px 0;border-bottom:1px dotted #bfb3a3;font-size:13px;}.vch-lines .ln span{color:#7a7065;font-size:11.5px;white-space:nowrap;min-width:140px;}.vch-lines .ln b{flex:1;}.vch-lines em{font-style:normal;color:#7a7065;font-size:11px;font-weight:600;}
  .vch-lines .ln.rem b{color:#B8432F;}.vch-lines .ln.two{gap:18px;}.vch-lines .ln.two>div{flex:1;display:flex;gap:10px;align-items:baseline;}
  .vch-sign{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:16px;margin-top:18px;text-align:center;font-size:11px;}
  .vch-sign>div{position:relative;min-height:110px;display:flex;flex-direction:column;align-items:center;}.vch-sign span{color:#7a7065;font-weight:700;}.vch-sign b{margin-top:3px;font-size:12px;}.vch-sign i{display:block;width:80%;border-bottom:1px solid #2E2B27;margin-top:auto;}
  .vch-sign .stamp{position:absolute;top:16px;left:50%;transform:translateX(-50%) rotate(-4deg);width:150px;height:84px;object-fit:contain;opacity:.92;mix-blend-mode:multiply;}
  .vch-sign .sig{position:absolute;top:18px;left:50%;transform:translateX(-50%);height:46px;object-fit:contain;mix-blend-mode:multiply;}
  .vch-foot{margin-top:12px;font-size:9.5px;color:#7a7065;text-align:center;border-top:1px solid #e6ddd0;padding-top:7px;}
  .vch-voidmark{position:absolute;top:44%;left:50%;transform:translate(-50%,-50%) rotate(-20deg);font-size:80px;font-weight:900;color:rgba(184,67,47,.22);border:7px solid rgba(184,67,47,.22);border-radius:16px;padding:0 24px;pointer-events:none;}`
}

function printVoucher(v: VoucherItem) {
  const w = window.open('', '_blank')
  if (!w) { showToast('اسمح بالنوافذ المنبثقة'); return }
  w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
    <title>${v.kind_label} ${v.voucher_number}</title>
    <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800;900&display=swap" rel="stylesheet">
    <style>${printCSS()}</style></head>
    <body>${voucherDocHTML(v)}<script>window.onload=()=>setTimeout(()=>print(),450)<\/script></body></html>`)
  w.document.close()
}

async function downloadImage(v: VoucherItem) {
  const h2c = (window as any).html2canvas
  if (!h2c) { showToast('تعذّر إنشاء الصورة — استخدم طباعة / حفظ PDF'); return }
  const holder = document.createElement('div')
  holder.style.cssText = 'position:fixed;left:-12000px;top:0;width:820px;background:#fff;padding:12px;'
  holder.innerHTML = `<style>${printCSS()}</style>${voucherDocHTML(v)}`
  document.body.appendChild(holder)
  try {
    const canvas = await h2c(holder, { scale: 2, backgroundColor: '#ffffff' })
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = `${v.voucher_number}.png`; a.click()
  } catch { showToast('تعذّر إنشاء الصورة') }
  holder.remove()
}
</script>

<style scoped>
.page-title{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:22px;flex-wrap:wrap;gap:10px;}
.page-title h2{margin:0;font-size:21px;font-weight:800;color:var(--charcoal);}
.page-title p{margin:2px 0 0;color:var(--muted);font-size:13px;}
.notice-bar{background:var(--warning-tint);color:var(--warning);border-radius:12px;padding:10px 14px;font-weight:700;font-size:13px;margin-bottom:14px;}
.grid{display:grid;gap:16px;}.grid-2{grid-template-columns:1fr 1fr;}.grid-4{grid-template-columns:repeat(4,1fr);}
@media(max-width:1050px){.grid-4{grid-template-columns:repeat(2,1fr);}.grid-2{grid-template-columns:1fr;}}
@media(max-width:600px){.grid-4{grid-template-columns:1fr 1fr;}}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:20px;}
.stat-card{border-right:4px solid var(--orange);}.stat-card.stat-success{border-right-color:var(--success);}.stat-card.stat-danger{border-right-color:var(--danger);}
.stat-card .lbl{color:var(--muted);font-size:12.5px;font-weight:700;}.stat-card .val{font-size:24px;font-weight:900;color:var(--charcoal);margin-top:6px;}
.pill-tabs{display:flex;gap:6px;background:var(--bg);padding:4px;border-radius:10px;margin-bottom:16px;width:fit-content;flex-wrap:wrap;}
.pill-tab{border:none;background:transparent;padding:8px 16px;border-radius:8px;font-weight:700;font-size:13px;color:var(--muted);cursor:pointer;}
.pill-tab.active{background:var(--surface);color:var(--charcoal);box-shadow:0 1px 3px rgba(0,0,0,.08);}
.search-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;}
.search-bar input{flex:1;min-width:220px;padding:11px 15px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);outline:none;font-family:inherit;font-size:14px;}
.search-bar input:focus{border-color:var(--orange);}
.month-inp{padding:11px 13px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font-family:inherit;font-size:14px;outline:none;}
.check-label{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);border-radius:9px;padding:8px 11px;font-size:12.5px;font-weight:700;cursor:pointer;color:var(--charcoal);background:var(--bg);user-select:none;white-space:nowrap;}
.check-label input{width:16px;height:16px;accent-color:var(--orange);margin:0;}
.check-label.sel{border-color:var(--orange);background:var(--orange-tint);color:var(--orange-dark);}
.vch-table{width:100%;border-collapse:collapse;font-size:13.5px;}
.vch-table th{text-align:right;color:var(--muted);font-weight:700;font-size:12px;padding:9px 12px;border-bottom:1.5px solid var(--line);background:var(--bg);white-space:nowrap;}
.vch-table td{padding:11px 12px;border-bottom:1px solid var(--line);vertical-align:middle;}
.vch-table tr:last-child td{border-bottom:none;}
.vch-table tr.clickable:hover td{background:var(--bg);cursor:pointer;}
.badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11.5px;font-weight:800;}
.badge-approved{background:var(--success-tint);color:var(--success);}
.badge-rejected{background:var(--danger-tint);color:var(--danger);}
.badge-warning{background:var(--warning-tint);color:var(--warning);}
.muted{color:var(--muted);}
.empty-state{text-align:center;padding:40px 20px;color:var(--muted);}
.empty-state b{display:block;color:var(--charcoal);font-size:14.5px;margin-bottom:4px;}
.modal-overlay{position:fixed;inset:0;background:rgba(46,43,39,.5);display:flex;align-items:center;justify-content:center;z-index:100;padding:20px;}
.modal{background:var(--surface);border-radius:16px;padding:26px;width:100%;max-width:520px;max-height:88vh;overflow:auto;}
.modal-wide{max-width:860px;}
.modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;}
.modal-head h3{margin:0;font-size:17px;font-weight:800;}
.modal-close{background:var(--bg);border:none;width:30px;height:30px;border-radius:50%;font-size:16px;color:var(--muted);cursor:pointer;}
.modal-actions{display:flex;gap:10px;margin-top:18px;justify-content:flex-end;flex-wrap:wrap;}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
@media(max-width:520px){.row2{grid-template-columns:1fr;}}
.field{margin-bottom:14px;}
.field label{display:block;font-size:13px;color:var(--muted);margin-bottom:6px;font-weight:700;}
.field input,.field select{width:100%;padding:11px 13px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);outline:none;font-family:inherit;font-size:14px;box-sizing:border-box;}
.field input:focus,.field select:focus{border-color:var(--orange);background:var(--surface);}
textarea{width:100%;padding:11px 13px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);resize:vertical;min-height:70px;outline:none;font-family:inherit;font-size:14px;color:var(--ink);}
textarea:focus{border-color:var(--orange);}
.hint{font-size:11.5px;color:var(--muted);margin-top:5px;}
.req{color:var(--danger);font-weight:900;}
.radio-group{display:flex;gap:8px;flex-wrap:wrap;}
.radio-opt{border:1.5px solid var(--line);border-radius:10px;padding:9px 14px;font-weight:700;font-size:13px;color:var(--muted);cursor:pointer;user-select:none;}
.radio-opt.sel{border-color:var(--orange);background:var(--orange-tint);color:var(--orange-dark);}
.vch-words{background:var(--bg);border-radius:12px;padding:10px 12px;font-weight:800;font-size:13.5px;margin-bottom:12px;color:var(--charcoal);}
.vch-no{font-size:14px;font-weight:700;color:var(--muted);}
.void-bar{background:var(--danger-tint);color:var(--danger);border-radius:12px;padding:10px 14px;font-weight:700;font-size:13px;margin-top:10px;}
.vch-preview-wrap{overflow:auto;padding:4px;}
.vch-preview{font-family:'Tajawal',Tahoma,sans-serif;}
.vch-preview :deep(.vch-doc){position:relative;background:#fff;color:#2E2B27;border:1.5px solid #2E2B27;border-radius:14px;padding:22px 24px;overflow:hidden;}
.vch-preview :deep(.vch-doc::before){content:'';position:absolute;inset:6px;border:1px solid #d9cfc2;border-radius:10px;pointer-events:none;}
.vch-preview :deep(.vch-doc.rec){--vc:#3F7D52;}.vch-preview :deep(.vch-doc.pay){--vc:#B8432F;}
.vch-preview :deep(.vch-top){display:grid;grid-template-columns:1.4fr 1fr 1.1fr;gap:14px;align-items:center;border-bottom:2px solid var(--vc);padding-bottom:14px;}
.vch-preview :deep(.vch-org-info b){font-size:14px;font-weight:800;}
.vch-preview :deep(.vch-org-sub){font-size:10.5px;color:#7a7065;margin-top:2px;}
.vch-preview :deep(.vch-title){text-align:center;}
.vch-preview :deep(.vch-title .t){font-size:26px;font-weight:800;color:var(--vc);}
.vch-preview :deep(.vch-title .e){font-size:10.5px;letter-spacing:2px;color:#7a7065;font-weight:700;}
.vch-preview :deep(.vch-meta){display:flex;flex-direction:column;gap:5px;font-size:12px;}
.vch-preview :deep(.vch-meta div){display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #d9cfc2;padding-bottom:3px;}
.vch-preview :deep(.vch-meta span){color:#7a7065;}
.vch-preview :deep(.vch-amount){display:grid;grid-template-columns:190px 1fr;gap:14px;align-items:center;margin:16px 0;}
.vch-preview :deep(.vch-amount .box){border:2px solid var(--vc);border-radius:12px;padding:8px 12px;text-align:center;}
.vch-preview :deep(.vch-amount .box span){display:block;font-size:11px;color:#7a7065;font-weight:700;}
.vch-preview :deep(.vch-amount .box b){font-size:24px;color:var(--vc);display:block;}
.vch-preview :deep(.vch-amount .box small){font-size:10.5px;color:#7a7065;}
.vch-preview :deep(.vch-amount .words){background:#F6F1EA;border-radius:10px;padding:12px 14px;font-weight:800;font-size:14px;line-height:1.7;}
.vch-preview :deep(.vch-lines .ln){display:flex;gap:10px;align-items:baseline;padding:9px 0;border-bottom:1px dotted #bfb3a3;font-size:14px;}
.vch-preview :deep(.vch-lines .ln span){color:#7a7065;font-size:12.5px;white-space:nowrap;min-width:150px;}
.vch-preview :deep(.vch-lines .ln b){flex:1;}
.vch-preview :deep(.vch-lines em){font-style:normal;color:#7a7065;font-size:12px;font-weight:600;}
.vch-preview :deep(.vch-lines .ln.rem b){color:#B8432F;}
.vch-preview :deep(.vch-lines .ln.two){gap:20px;}
.vch-preview :deep(.vch-lines .ln.two>div){flex:1;display:flex;gap:10px;align-items:baseline;}
.vch-preview :deep(.vch-sign){display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:18px;margin-top:22px;text-align:center;font-size:12px;}
.vch-preview :deep(.vch-sign>div){position:relative;min-height:124px;display:flex;flex-direction:column;align-items:center;}
.vch-preview :deep(.vch-sign span){color:#7a7065;font-weight:700;}
.vch-preview :deep(.vch-sign b){margin-top:4px;font-size:13px;}
.vch-preview :deep(.vch-sign i){display:block;width:80%;border-bottom:1px solid #2E2B27;margin-top:auto;}
.vch-preview :deep(.vch-sign .stamp){position:absolute;top:20px;left:50%;transform:translateX(-50%) rotate(-4deg);width:170px;height:96px;object-fit:contain;opacity:.92;mix-blend-mode:multiply;}
.vch-preview :deep(.vch-sign .sig){position:absolute;top:22px;left:50%;transform:translateX(-50%);height:52px;object-fit:contain;mix-blend-mode:multiply;}
.vch-preview :deep(.vch-foot){margin-top:14px;font-size:10.5px;color:#7a7065;text-align:center;border-top:1px solid #e6ddd0;padding-top:8px;}
.vch-preview :deep(.vch-voidmark){position:absolute;top:44%;left:50%;transform:translate(-50%,-50%) rotate(-20deg);font-size:90px;font-weight:900;color:rgba(184,67,47,.22);border:8px solid rgba(184,67,47,.22);border-radius:20px;padding:0 30px;pointer-events:none;}
@media(max-width:640px){.vch-preview :deep(.vch-top){grid-template-columns:1fr;}.vch-preview :deep(.vch-amount){grid-template-columns:1fr;}.vch-preview :deep(.vch-sign){grid-template-columns:1fr 1fr;}}
.stamp-prev{width:160px;height:100px;border:1.5px dashed var(--line);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--muted);background:var(--bg);overflow:hidden;}
.btn{border:none;border-radius:10px;padding:12px 18px;font-weight:800;font-size:14px;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;transition:.15s;font-family:inherit;}
.btn:disabled{opacity:.6;cursor:not-allowed;}
.btn-primary{background:var(--orange);color:#fff;}.btn-primary:hover:not(:disabled){background:var(--orange-dark);}
.btn-ghost{background:transparent;color:var(--charcoal);border:1.5px solid var(--line);}.btn-ghost:hover:not(:disabled){border-color:var(--charcoal);}
.btn-dark{background:var(--charcoal);color:#fff;}
.btn-success{background:var(--success-tint);color:var(--success);}
.btn-danger{background:var(--danger-tint);color:var(--danger);}
.btn-pay{background:var(--warning-tint);color:var(--warning);}
.btn-sm{padding:7px 12px;font-size:12.5px;border-radius:8px;}
.alert-err{background:var(--danger-tint);color:var(--danger);border-radius:9px;padding:10px 12px;font-size:13px;font-weight:700;margin-bottom:14px;text-align:center;}
.spinner{width:34px;height:34px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--orange);animation:spin .8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg);}}
</style>
