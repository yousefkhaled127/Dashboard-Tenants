<template>
  <div class="myhr-page">

    <!-- ══════════════════════════════════════════
         HERO BANNER  (الغلاف الداكن)
    ══════════════════════════════════════════ -->
    <div class="hero-banner">

      <!-- Loading skeleton inside banner -->
      <div v-if="loading" class="hero-loading">
        <div class="spinner" style="border-color:rgba(255,255,255,.3);border-top-color:#fff;"></div>
        <span>جارٍ تحميل بياناتك...</span>
      </div>

      <template v-else>
        <!-- Top row: avatar + name + buttons -->
        <div class="hero-top">
          <!-- Buttons (right side in RTL) -->
    

          <!-- Name + role (left in RTL = text align end) -->
          <div class="hero-identity">
            <div class="hero-avatar">{{ initials }}</div>
            <div>
              <div class="hero-name">{{ session?.value?.name || session?.name || 'المستخدم' }}</div>
              <div class="hero-role">{{ roleSubLabel }} · باشر {{ hireDateLabel }}</div>
            </div>
          </div>


                <div class="hero-btns">
            <button class="hero-btn-outline" @click="openPermModal">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              طلب استئذان
            </button>
            <button class="hero-btn-solid" @click="openLeaveModal">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              طلب إجازة
            </button>
          </div>
        </div>

        <!-- Notifications strip -->
        <div v-if="unreadNotifs.length" class="notif-strip">
          <div v-for="n in unreadNotifs.slice(0,2)" :key="n.id" class="notif-item-sm">
            <span class="notif-dot-sm"></span>
            <span>{{ n.text }}</span>
            <button @click="markNotifRead(n.id)">✕</button>
          </div>
          <button v-if="unreadNotifs.length > 2" class="notif-all-btn" @click="markAllRead">
            تحديد الكل ({{ unreadNotifs.length }}) كمقروء
          </button>
        </div>


      </template>
    </div><!-- /hero-banner -->

    <!-- ══ KPI Row — خارج البانر ══ -->
    <div v-if="!loading" class="kpi-strip">
      <!-- رصيد الإجازات -->
      <div class="kpi-flat-card">
        <div class="kfc-left">
          <div class="kfc-val">{{ page?.kpis?.leave_balance ?? 0 }}</div>
          <div class="kfc-lbl">رصيد الإجازات (يوم)</div>
        </div>
        <div class="kfc-ic kfc-green">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
      </div>
      <!-- إجازات مستخدمة -->
      <div class="kpi-flat-card">
        <div class="kfc-left">
          <div class="kfc-val">{{ page?.kpis?.used_leaves ?? 0 }}</div>
          <div class="kfc-lbl">إجازات مستخدمة</div>
        </div>
        <div class="kfc-ic kfc-blue">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
      </div>
      <!-- استئذانات -->
      <div class="kpi-flat-card">
        <div class="kfc-left">
          <div class="kfc-val">{{ page?.kpis?.perm_used_hours ?? '0 دقيقة' }}</div>
          <div class="kfc-lbl">استئذانات هذا الشهر (من 8 س)</div>
        </div>
        <div class="kfc-ic kfc-orange">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
      </div>
      <!-- آخر تقييم -->
      <div class="kpi-flat-card">
        <div class="kfc-left">
          <div class="kfc-val">
            <template v-if="page?.kpis?.last_eval_pct != null">{{ page.kpis.last_eval_pct }}%</template>
            <template v-else>—</template>
          </div>
          <div class="kfc-lbl">لا يوجد تقييم بعد</div>
        </div>
        <div class="kfc-ic kfc-star">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════
         TABS
    ══════════════════════════════════════════ -->
    <div class="pill-tabs" style="margin:16px 0 14px;flex-wrap:wrap;">
      <button v-for="t in dynamicTabs" :key="t.key"
              class="pill-tab" :class="{ active: activeTab === t.key }"
              @click="switchTab(t.key)">
        {{ t.label }}
      </button>
    </div>

    <!-- ══════════════════════════════════════════
         TAB CONTENT
    ══════════════════════════════════════════ -->
    <template v-if="!loading">

      <!-- ── نظرة عامة ── -->
      <template v-if="activeTab === 'overview'">
        <div class="overview-grid">

          <!-- رصيد الإجازات السنوية -->
          <div class="card balance-card">
            <h3 class="card-title">رصيد الإجازات السنوية</h3>

            <div class="alert-warn" v-if="!page?.kpis?.leave_balance && page?.kpis?.leave_balance !== 0">
              لم يُسجَّل تاريخ المباشرة بعد — يُحتسب الرصيد بعد تسجيله من الموارد البشرية
            </div>
            <div v-else class="alert-warn">
              لم يُسجَّل تاريخ المباشرة بعد — يُحتسب الرصيد بعد تسجيله من الموارد البشرية
            </div>

            <!-- Circular progress + rows -->
            <div class="balance-body">
              <!-- rows -->
              <div class="balance-rows">
                <div class="balance-row">
                  <span>الاستحقاق السنوي</span>
                  <b>21 يوم</b>
                </div>
                <div class="balance-row">
                  <span>المستحق حتى اليوم</span>
                  <b>{{ page?.kpis?.leave_balance ?? 0 }} يوم</b>
                </div>
                <div class="balance-row">
                  <span>المستخدم (مُحتسَب)</span>
                  <b>{{ page?.kpis?.used_leaves ?? 0 }} يوم</b>
                </div>
              </div>

              <!-- Circular -->
              <div class="circle-wrap">
                <svg viewBox="0 0 80 80" class="circle-svg">
                  <circle cx="40" cy="40" r="30" fill="none" stroke="var(--line)" stroke-width="9"/>
                  <circle cx="40" cy="40" r="30" fill="none"
                          stroke="#6b7280"
                          stroke-width="9"
                          stroke-dasharray="188.4"
                          :stroke-dashoffset="188.4 - (188.4 * balancePct / 100)"
                          stroke-linecap="round"
                          transform="rotate(-90 40 40)"
                          style="transition:.6s;"/>
                </svg>
                <div class="circle-inner">
                  <span class="circle-num">{{ page?.kpis?.leave_balance ?? 0 }}</span>
                  <span class="circle-sub">يوم متبقي</span>
                </div>
              </div>
            </div>

            <div class="balance-note">
              يُحتسب الرصيد 21 يوماً سنوياً، ويرتفع إلى 30 يوم بعد اكتمال 5 سنوات خدمة
            </div>
          </div>

          <!-- آخر طلباتي -->
          <div class="card">
            <h3 class="card-title">آخر طلباتي</h3>
            <div v-if="page?.latest_requests?.length">
              <div v-for="req in page.latest_requests" :key="(req as any).id" class="req-item">
                <template v-if="isLeave(req)">
                  <div class="req-badge leave-badge">
                    <span>{{ (req as HrLeave).days }}</span>
                    <small>يوم</small>
                  </div>
                  <div class="req-info">
                    <div class="req-title">إجازة {{ (req as HrLeave).type_label }}</div>
                    <div class="req-sub">{{ (req as HrLeave).from_date_formatted }} → {{ (req as HrLeave).to_date_formatted }}</div>
                  </div>
                  <span :class="stClass((req as HrLeave).status)">{{ (req as HrLeave).status_label }}</span>
                  <button v-if="(req as HrLeave).status === 'pending'" class="btn-mini" @click="cancelLeave((req as HrLeave).id)">إلغاء</button>
                </template>
                <template v-else>
                  <div class="req-badge perm-badge">
                    <span>{{ (req as HrPerm).duration_text }}</span>
                    <small>استئذان</small>
                  </div>
                  <div class="req-info">
                    <div class="req-title">{{ (req as HrPerm).type_label }}</div>
                    <div class="req-sub">{{ (req as HrPerm).permission_date_formatted }} · {{ (req as HrPerm).from_time }}–{{ (req as HrPerm).to_time }}</div>
                  </div>
                  <span :class="stClass((req as HrPerm).status)">{{ (req as HrPerm).status_label }}</span>
                  <button v-if="(req as HrPerm).status === 'pending'" class="btn-mini" @click="cancelPerm((req as HrPerm).id)">إلغاء</button>
                </template>
              </div>
            </div>
            <div v-else class="empty-state"><b>لا توجد طلبات بعد</b></div>
          </div>

        </div>
      </template>

      <!-- ── الإجازات ── -->
      <template v-else-if="activeTab === 'leaves'">
        <div class="tab-bar">
          <h3>إجازاتي</h3>
          <button class="btn btn-primary btn-sm" @click="openLeaveModal">+ طلب إجازة جديدة</button>
        </div>
        <div v-if="leavesLoading" class="loading-row">جارٍ التحميل...</div>
        <template v-else>
          <div v-for="l in leaves" :key="l.id" class="card req-card">
            <div class="req-item">
              <div class="req-badge leave-badge"><span>{{ l.days }}</span><small>يوم</small></div>
              <div class="req-info">
                <div class="req-title">إجازة {{ l.type_label }}</div>
                <div class="req-sub">{{ l.from_date_formatted }} → {{ l.to_date_formatted }}{{ l.reason ? ' · ' + l.reason : '' }}</div>
                <div v-if="l.decision_note" class="req-sub" style="color:var(--orange);">ملاحظة: {{ l.decision_note }}</div>
              </div>
              <span :class="stClass(l.status)">{{ l.status_label }}</span>
              <button v-if="l.status === 'pending'" class="btn-mini" @click="cancelLeave(l.id)">إلغاء</button>
            </div>
          </div>
          <div v-if="!leaves.length" class="card"><div class="empty-state"><b>لا توجد إجازات بعد</b></div></div>
        </template>
      </template>

      <!-- ── الاستئذانات ── -->
      <template v-else-if="activeTab === 'perms'">
        <div class="tab-bar">
          <h3>استئذاناتي</h3>
          <button class="btn btn-secondary btn-sm" @click="openPermModal">+ طلب استئذان جديد</button>
        </div>
        <div v-if="permsLoading" class="loading-row">جارٍ التحميل...</div>
        <template v-else>
          <div v-for="p in perms" :key="p.id" class="card req-card">
            <div class="req-item">
              <div class="req-badge perm-badge"><span>{{ p.duration_text }}</span><small>استئذان</small></div>
              <div class="req-info">
                <div class="req-title">{{ p.type_label }}</div>
                <div class="req-sub">{{ p.permission_date_formatted }} · {{ p.from_time }} – {{ p.to_time }}{{ p.reason ? ' · ' + p.reason : '' }}</div>
              </div>
              <span :class="stClass(p.status)">{{ p.status_label }}</span>
              <button v-if="p.status === 'pending'" class="btn-mini" @click="cancelPerm(p.id)">إلغاء</button>
            </div>
          </div>
          <div v-if="!perms.length" class="card"><div class="empty-state"><b>لا توجد استئذانات بعد</b></div></div>
        </template>
      </template>

      <!-- ── التقييم الشهري ── -->
      <template v-else-if="activeTab === 'evals'">
        <div class="tab-bar"><h3>تقييماتي الشهرية</h3></div>
        <div v-if="evalsLoading" class="loading-row">جارٍ التحميل...</div>
        <template v-else>
          <div v-for="e in evals" :key="e.id" class="card" style="margin-bottom:12px;">
            <div class="eval-head">
              <div>
                <b>{{ e.month_label }}</b>
                <span :class="gradeClass(e.percentage)"
                      style="margin-right:10px;padding:3px 10px;border-radius:8px;color:#fff;font-size:12px;">
                  {{ e.percentage }}% · {{ gradeLabel(e.percentage) }}
                </span>
              </div>
              <div>
                <span v-if="e.objection" :class="objStClass(e.objection.status)"
                      style="font-size:12px;padding:3px 8px;border-radius:8px;">
                  اعتراض: {{ objStLabel(e.objection.status) }}
                </span>
                <button v-else class="btn btn-ghost btn-sm" @click="openObjModal(e)">تقديم اعتراض</button>
              </div>
            </div>
            <div class="scores-row">
              <div v-for="c in evalCriteria" :key="c.key" class="score-chip">
                <div class="sc-lbl">{{ c.label }}</div>
                <div class="sc-stars">
                  <span v-for="i in 5" :key="i" :class="i <= (e.scores[c.key]||0) ? 'st-on' : 'st-off'">★</span>
                </div>
                <div class="sc-num">{{ e.scores[c.key]||0 }}/5</div>
              </div>
            </div>
            <div v-if="e.notes" class="eval-note">{{ e.notes }}</div>
            <div v-if="e.objection" class="obj-box" style="margin-top:8px;">
              <div style="font-size:13px;">{{ e.objection.text }}</div>
              <div v-if="e.objection.reply" style="font-size:12px;color:var(--muted);margin-top:5px;padding-top:5px;border-top:1px solid var(--line);">
                رد المدير: {{ e.objection.reply }}
              </div>
            </div>
          </div>
          <div v-if="!evals.length" class="card"><div class="empty-state"><b>لا توجد تقييمات بعد</b></div></div>
        </template>
      </template>

      <!-- ── عقد العمل ── -->
      <template v-else-if="activeTab === 'contract'">
        <div v-if="contractLoading" class="loading-row">جارٍ التحميل...</div>
        <div v-else-if="contract" class="card" style="max-width:640px;">
          <h3 style="margin-top:0;">عقد العمل الخاص بي</h3>
          <div class="kv-pair"><span>نوع العقد</span><b>{{ CONTRACT_TYPES[contract.contract_type] || contract.contract_type || '—' }}</b></div>
          <div class="kv-pair"><span>بداية العقد</span><b>{{ contract.contract_start_date || '—' }}</b></div>
          <div class="kv-pair"><span>نهاية العقد</span><b>{{ contract.contract_type === 'open' ? 'غير محدد' : (contract.contract_end_date || '—') }}</b></div>
          <div class="kv-pair"><span>الراتب الأساسي</span><b>{{ fmtMoney(contract.basic_salary) }}</b></div>
          <div class="kv-pair"><span>بدل السكن</span><b>{{ fmtMoney(contract.housing_allowance) }}</b></div>
          <div class="kv-pair"><span>بدل النقل</span><b>{{ fmtMoney(contract.transport_allowance) }}</b></div>
          <div class="kv-pair"><span>بدلات أخرى</span><b>{{ fmtMoney(contract.other_allowances) }}</b></div>
          <div class="kv-pair" style="border-top:2px solid var(--line);padding-top:10px;margin-top:4px;">
            <span>الإجمالي الشهري</span>
            <b style="color:var(--orange);font-size:15px;">
              {{ fmtMoney(Number(contract.basic_salary||0)+Number(contract.housing_allowance||0)+Number(contract.transport_allowance||0)+Number(contract.other_allowances||0)) }}
            </b>
          </div>
          <div v-if="contract.working_hours" class="kv-pair"><span>ساعات العمل</span><b>{{ contract.working_hours }}</b></div>
          <div v-if="contract.contract_file_url" style="margin-top:14px;">
            <a :href="contract.contract_file_url" target="_blank" class="btn btn-ghost btn-sm">📄 تنزيل نسخة العقد</a>
          </div>
        </div>
        <div v-else class="card"><div class="empty-state"><b>لم يُرفع عقد العمل بعد</b></div></div>
      </template>

    </template>

    <!-- ══ MODAL: طلب إجازة ══ -->
    <div v-if="showLeaveModal" class="modal-overlay" @mousedown.self="showLeaveModal=false">
      <div class="modal">
        <div class="modal-head">
          <h3>طلب إجازة جديدة</h3>
          <button class="modal-close" @click="showLeaveModal=false">×</button>
        </div>
        <div v-if="leaveError" class="alert-err">{{ leaveError }}</div>
        <div class="field">
          <label>نوع الإجازة</label>
          <select v-model="leaveForm.type">
            <option v-for="lt in leaveTypes" :key="lt.value" :value="lt.value">{{ lt.label }}</option>
          </select>
        </div>
        <div class="row2">
          <div class="field"><label>من</label><input type="date" v-model="leaveForm.from_date"/></div>
          <div class="field"><label>إلى</label><input type="date" v-model="leaveForm.to_date"/></div>
        </div>
        <div class="field">
          <label>بديل أثناء الإجازة (اختياري)</label>
          <select v-model="leaveForm.substitute_employee_id">
            <option :value="null">— بدون بديل —</option>
            <option v-for="c in colleagues" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="field"><label>السبب (اختياري)</label><textarea v-model="leaveForm.reason" rows="3"></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showLeaveModal=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="leaveBusy" @click="submitLeave">
            {{ leaveBusy ? 'جارٍ الإرسال...' : 'تقديم الطلب' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ══ MODAL: طلب استئذان ══ -->
    <div v-if="showPermModal" class="modal-overlay" @mousedown.self="showPermModal=false">
      <div class="modal">
        <div class="modal-head">
          <h3>طلب استئذان جديد</h3>
          <button class="modal-close" @click="showPermModal=false">×</button>
        </div>
        <div v-if="permError" class="alert-err">{{ permError }}</div>
        <div class="field">
          <label>نوع الاستئذان</label>
          <select v-model="permForm.type">
            <option v-for="pt in permTypes" :key="pt.value" :value="pt.value">{{ pt.label }}</option>
          </select>
        </div>
        <div class="field"><label>تاريخ الاستئذان</label><input type="date" v-model="permForm.permission_date"/></div>
        <div class="row2">
          <div class="field"><label>من الساعة</label><input type="time" v-model="permForm.from_time"/></div>
          <div class="field"><label>إلى الساعة</label><input type="time" v-model="permForm.to_time"/></div>
        </div>
        <div class="field"><label>السبب (اختياري)</label><textarea v-model="permForm.reason" rows="3"></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showPermModal=false">إلغاء</button>
          <button class="btn btn-dark" :disabled="permBusy" @click="submitPerm">
            {{ permBusy ? 'جارٍ الإرسال...' : 'تقديم الطلب' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ══ MODAL: اعتراض ══ -->
    <div v-if="showObjModal" class="modal-overlay" @mousedown.self="showObjModal=false">
      <div class="modal">
        <div class="modal-head">
          <h3>اعتراض على تقييم {{ objForm.month_label }}</h3>
          <button class="modal-close" @click="showObjModal=false">×</button>
        </div>
        <div v-if="objError" class="alert-err">{{ objError }}</div>
        <div class="field">
          <label>نص الاعتراض</label>
          <textarea v-model="objForm.text" rows="4" placeholder="اشرح سبب اعتراضك..."></textarea>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showObjModal=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="objBusy" @click="submitObjection">
            {{ objBusy ? 'جارٍ الإرسال...' : 'تقديم الاعتراض' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { useHrApi, type HrLeave, type HrPerm, type HrEval, type MyHrPage } from '~/composables/useApi'
import { useFormat } from '~/composables/useFormat'

const { myHr } = useHrApi()
const { fmtMoney } = useFormat()
const showToast = inject<(m: string) => void>('showToast', () => {})
const session   = inject<any>('supervisorSession')

// ── role label ──
const roleSubLabel = computed(() => {
  const r = session?.value?.role || session?.role || ''
  const map: Record<string, string> = {
    general_manager:        'مشرف عام',
    real_estate_supervisor: 'مشرف عقارات',
    collection_supervisor:  'مشرف تحصيل',
    maintenance_supervisor: 'مشرف صيانة',
  }
  return map[r] || 'مشرف'
})

const empName = computed(() => session?.value?.name || session?.name || '')
const initials = computed(() => {
  const n = empName.value
  if (!n) return 'م'
  const parts = n.trim().split(' ')
  return parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0].slice(0,2)
})
const hireDateLabel = computed(() => '(—)')

// ── State ──
const loading  = ref(true)
const page     = ref<MyHrPage | null>(null)
const activeTab = ref('overview')

const leaves          = ref<HrLeave[]>([])
const perms           = ref<HrPerm[]>([])
const evals           = ref<HrEval[]>([])
const contract        = ref<any>(null)
const leavesLoading   = ref(false)
const permsLoading    = ref(false)
const evalsLoading    = ref(false)
const contractLoading = ref(false)

// options fallback
const leaveTypes = computed(() =>
  page.value?.options?.leave_types ?? [
    { value: 'annual',    label: 'سنوية' },
    { value: 'sick',      label: 'مرضية' },
    { value: 'emergency', label: 'طارئة' },
    { value: 'other',     label: 'أخرى' },
  ]
)
const permTypes = computed(() =>
  page.value?.options?.perm_types ?? [
    { value: 'during', label: 'خلال الدوام' },
    { value: 'early',  label: 'مغادرة مبكرة' },
    { value: 'late',   label: 'تأخر' },
  ]
)
const colleagues = computed(() => page.value?.options?.colleagues ?? [])

// ── Derived ──
const balancePct = computed(() => {
  const bal = page.value?.kpis?.leave_balance ?? 0
  return Math.min(100, Math.round((bal / 21) * 100))
})

const unreadNotifs = computed(() => (page.value?.notifications ?? []).filter(n => !n.read))

const dynamicTabs = computed(() => [
  { key: 'overview', label: 'نظرة عامة' },
  { key: 'leaves',   label: `الإجازات (${leaves.value.length})` },
  { key: 'perms',    label: `الاستئذانات (${perms.value.length})` },
  { key: 'evals',    label: `التقييم الشهري (${evals.value.length})` },
  { key: 'contract', label: 'عقد العمل' },
])

// ── Helpers ──
const CONTRACT_TYPES: Record<string, string> = {
  fixed: 'محدد المدة', open: 'غير محدد المدة', parttime: 'دوام جزئي', probation: 'تجريبي',
}
const evalCriteria = [
  { key: 'commit',  label: 'الالتزام' },
  { key: 'quality', label: 'جودة العمل' },
  { key: 'prod',    label: 'الإنتاجية' },
  { key: 'team',    label: 'العمل الجماعي' },
  { key: 'conduct', label: 'السلوك المهني' },
]
const isLeave   = (r: any) => r.kind === 'leave' || r.from_date !== undefined
const stClass   = (s: string) => s === 'approved' ? 'st approved' : s === 'rejected' ? 'st rejected' : 'st pending'
const gradeClass = (p: number) => p >= 90 ? 'g-ex' : p >= 75 ? 'g-gd' : p >= 60 ? 'g-av' : 'g-pw'
const gradeLabel = (p: number) => p >= 90 ? 'ممتاز' : p >= 75 ? 'جيد' : p >= 60 ? 'مقبول' : 'ضعيف'
const objStClass = (s: string) => s === 'open' ? 'st pending' : s === 'accepted' ? 'st approved' : 'st rejected'
const objStLabel = (s: string) => s === 'open' ? 'قيد المراجعة' : s === 'accepted' ? 'تم القبول' : 'مرفوض'

// ── Fetch ──
async function fetchPage() {
  loading.value = true
  try { page.value = await myHr.page() }
  catch (e: any) { showToast('تعذّر التحميل: ' + (e?.data?.message || '')) }
  finally { loading.value = false }
}
async function fetchLeaves()   { leavesLoading.value=true;  try { leaves.value = (await myHr.leaves()).leaves ?? [] }   catch{} finally { leavesLoading.value=false } }
async function fetchPerms()    { permsLoading.value=true;   try { perms.value = (await myHr.permissions()).permissions ?? [] } catch{} finally { permsLoading.value=false } }
async function fetchEvals()    { evalsLoading.value=true;   try { evals.value = (await myHr.evaluations()).evaluations ?? [] } catch{} finally { evalsLoading.value=false } }
async function fetchContract() { contractLoading.value=true; try { contract.value = await myHr.contract() } catch{} finally { contractLoading.value=false } }

function switchTab(key: string) {
  activeTab.value = key
  if (key === 'leaves'   && !leaves.value.length)  fetchLeaves()
  if (key === 'perms'    && !perms.value.length)    fetchPerms()
  if (key === 'evals'    && !evals.value.length)    fetchEvals()
  if (key === 'contract' && !contract.value)        fetchContract()
}

// ── Notifications ──
async function markNotifRead(id: number) {
  try { await myHr.readNotif(id); if (page.value) { const n = page.value.notifications.find(x => x.id===id); if(n) n.read=true } } catch {}
}
async function markAllRead() {
  try { await myHr.readAllNotifs(); if (page.value) page.value.notifications.forEach(n => n.read=true); showToast('تم تحديد الكل كمقروء') } catch {}
}

// ── Leave Modal ──
const showLeaveModal = ref(false)
const leaveError     = ref('')
const leaveBusy      = ref(false)
const leaveForm      = ref({ type: 'annual', from_date: '', to_date: '', substitute_employee_id: null as number|null, reason: '' })

function openLeaveModal() { leaveForm.value = { type:'annual', from_date:'', to_date:'', substitute_employee_id:null, reason:'' }; leaveError.value=''; showLeaveModal.value=true }
async function submitLeave() {
  leaveError.value = ''
  if (!leaveForm.value.from_date || !leaveForm.value.to_date) { leaveError.value='الرجاء تحديد تاريخ البداية والنهاية'; return }
  leaveBusy.value = true
  try {
    const created = await myHr.createLeave(leaveForm.value)
    leaves.value.unshift(created)
    page.value?.latest_requests?.unshift(created)
    showLeaveModal.value = false
    showToast('تم تقديم طلب الإجازة بنجاح')
  } catch (e: any) { leaveError.value = e?.data?.message || 'حدث خطأ' }
  finally { leaveBusy.value = false }
}
async function cancelLeave(id: number) {
  if (!confirm('هل تريد إلغاء هذا الطلب؟')) return
  try {
    await myHr.cancelLeave(id)
    leaves.value = leaves.value.filter(l => l.id !== id)
    if (page.value) page.value.latest_requests = page.value.latest_requests.filter((r:any) => r.id !== id)
    showToast('تم إلغاء الطلب')
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر الإلغاء') }
}

// ── Perm Modal ──
const showPermModal = ref(false)
const permError     = ref('')
const permBusy      = ref(false)
const permForm      = ref({ type: 'during', permission_date: '', from_time: '', to_time: '', reason: '' })

function openPermModal() { permForm.value = { type:'during', permission_date:'', from_time:'', to_time:'', reason:'' }; permError.value=''; showPermModal.value=true }
async function submitPerm() {
  permError.value = ''
  if (!permForm.value.permission_date || !permForm.value.from_time || !permForm.value.to_time) { permError.value='الرجاء تعبئة جميع الحقول'; return }
  permBusy.value = true
  try {
    const created = await myHr.createPerm(permForm.value)
    perms.value.unshift(created)
    page.value?.latest_requests?.unshift(created)
    showPermModal.value = false
    showToast('تم تقديم طلب الاستئذان بنجاح')
  } catch (e: any) { permError.value = e?.data?.message || 'حدث خطأ' }
  finally { permBusy.value = false }
}
async function cancelPerm(id: number) {
  if (!confirm('هل تريد إلغاء هذا الطلب؟')) return
  try {
    await myHr.cancelPerm(id)
    perms.value = perms.value.filter(p => p.id !== id)
    if (page.value) page.value.latest_requests = page.value.latest_requests.filter((r:any) => r.id !== id)
    showToast('تم إلغاء الطلب')
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر الإلغاء') }
}

// ── Objection Modal ──
const showObjModal = ref(false)
const objError     = ref('')
const objBusy      = ref(false)
const objForm      = ref({ eval_id: 0, month_label: '', text: '' })

function openObjModal(e: HrEval) { objForm.value = { eval_id:e.id, month_label:e.month_label, text:'' }; objError.value=''; showObjModal.value=true }
async function submitObjection() {
  objError.value = ''
  if (!objForm.value.text.trim()) { objError.value='الرجاء كتابة نص الاعتراض'; return }
  objBusy.value = true
  try {
    await myHr.submitObjection(objForm.value.eval_id, { text: objForm.value.text })
    const ev = evals.value.find(e => e.id === objForm.value.eval_id)
    if (ev) ev.objection = { text: objForm.value.text, status: 'open' }
    showObjModal.value = false
    showToast('تم تقديم الاعتراض بنجاح')
  } catch (e: any) { objError.value = e?.data?.message || 'حدث خطأ' }
  finally { objBusy.value = false }
}

onMounted(async () => {
  await fetchPage()
  fetchLeaves()
  fetchPerms()
  fetchEvals()
})
</script>

<style scoped>
/* ══ Page ══ */
.myhr-page { }

/* ══ Hero Banner ══ */
.hero-banner {
  background: #2d2b28;
  border-radius: 18px;
  padding: 22px 24px 18px;
  margin-bottom: 4px;
  color: #fff;
  min-height: 80px;
}
.hero-loading {
  display: flex; align-items: center; gap: 12px;
  color: rgba(255,255,255,.7); font-size: 14px; padding: 20px 0;
}

/* Top row */
.hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.hero-identity {
  display: flex; align-items: center; gap: 12px;
}
.hero-avatar {
  width: 50px; height: 50px; border-radius: 50%;
  background: var(--orange);
  display: flex; align-items: center; justify-content: center;
  font-size: 17px; font-weight: 900; color: #fff;
  flex-shrink: 0;
}
.hero-name { font-size: 20px; font-weight: 900; }
.hero-role { font-size: 12.5px; color: rgba(255,255,255,.65); margin-top: 2px; }

.hero-btns { display: flex; gap: 8px; }
.hero-btn-outline {
  display: flex; align-items: center; gap: 6px;
  background: rgba(255,255,255,.1); border: 1.5px solid rgba(255,255,255,.25);
  color: #fff; padding: 8px 14px; border-radius: 10px;
  font-weight: 700; font-size: 13px; cursor: pointer;
  font-family: inherit; transition: .15s;
}
.hero-btn-outline:hover { background: rgba(255,255,255,.18); }
.hero-btn-solid {
  display: flex; align-items: center; gap: 6px;
  background: var(--orange); border: none;
  color: #fff; padding: 8px 16px; border-radius: 10px;
  font-weight: 700; font-size: 13px; cursor: pointer;
  font-family: inherit; transition: .15s;
}
.hero-btn-solid:hover { background: var(--orange-dark, #c9601f); }

/* Notifications strip */
.notif-strip {
  background: rgba(255,255,255,.07);
  border-radius: 10px;
  padding: 8px 12px;
  margin-bottom: 12px;
  display: flex; flex-direction: column; gap: 4px;
}
.notif-item-sm {
  display: flex; align-items: center; gap: 8px;
  font-size: 12.5px; color: rgba(255,255,255,.85);
}
.notif-dot-sm {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--orange); flex-shrink: 0;
}
.notif-item-sm button {
  margin-right: auto; border: none; background: none;
  color: rgba(255,255,255,.5); cursor: pointer; font-size: 12px;
}
.notif-all-btn {
  border: none; background: none; color: rgba(255,255,255,.5);
  font-size: 12px; cursor: pointer; text-align: start; padding: 2px 0;
  font-family: inherit;
}

/* ══ Overview Grid ══ */
.overview-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
@media (max-width: 800px) { .overview-grid { grid-template-columns: 1fr; } }

.card-title { margin-top: 0; margin-bottom: 10px; font-size: 15px; }

.alert-warn {
  background: #fef3c7; color: #92400e;
  border-radius: 9px; padding: 8px 12px;
  font-size: 12px; font-weight: 700; margin-bottom: 10px;
}

/* Balance card */
.balance-body {
  display: flex; align-items: center;
  justify-content: space-between; gap: 10px;
  flex-wrap: wrap;
}
.balance-rows { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.balance-row {
  display: flex; justify-content: space-between;
  font-size: 13px; padding: 6px 10px;
  background: var(--bg); border-radius: 8px;
}
.balance-row span { color: var(--muted); }

.circle-wrap {
  position: relative; width: 100px; height: 100px; flex-shrink: 0;
}
.circle-svg { width: 100%; height: 100%; }
.circle-inner {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.circle-num { font-size: 22px; font-weight: 900; color: var(--charcoal); line-height: 1; }
.circle-sub { font-size: 10px; color: var(--muted); }

.balance-note {
  font-size: 11px; color: var(--muted);
  text-align: center; margin-top: 10px;
}

/* ══ Request items ══ */
.req-card { padding: 12px 14px; margin-bottom: 10px; }
.req-item {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.req-badge {
  min-width: 46px; text-align: center;
  border-radius: 10px; padding: 7px 10px;
  font-weight: 900; line-height: 1.2; flex-shrink: 0; color: #fff;
}
.req-badge span { font-size: 15px; display: block; }
.req-badge small { font-size: 9px; opacity: .85; }
.leave-badge { background: var(--orange); }
.perm-badge  { background: #6366f1; }
.req-info { flex: 1; min-width: 0; }
.req-title { font-weight: 700; font-size: 13.5px; }
.req-sub   { font-size: 12px; color: var(--muted); margin-top: 2px; }

.st {
  padding: 3px 10px; border-radius: 20px;
  font-size: 11.5px; font-weight: 700; flex-shrink: 0;
}
.st.approved { background: #d1fae5; color: #065f46; }
.st.pending  { background: #fef3c7; color: #92400e; }
.st.rejected { background: #fee2e2; color: #991b1b; }

.btn-mini {
  border: 1.5px solid var(--line); background: none; color: var(--muted);
  padding: 4px 10px; border-radius: 8px; font-size: 12px; font-weight: 700;
  cursor: pointer; font-family: inherit; transition: .15s;
}
.btn-mini:hover { border-color: var(--danger); color: var(--danger); }

/* ══ Tab bar ══ */
.tab-bar {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 14px; flex-wrap: wrap; gap: 8px;
}
.tab-bar h3 { margin: 0; }
.loading-row { text-align: center; padding: 30px; color: var(--muted); }

/* ══ Evaluations ══ */
.eval-head {
  display: flex; justify-content: space-between; align-items: center;
  flex-wrap: wrap; gap: 8px; margin-bottom: 12px;
}
.scores-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.score-chip {
  background: var(--bg); border-radius: 8px; padding: 7px 10px;
  min-width: 90px; flex: 1;
  display: flex; flex-direction: column; align-items: center; gap: 2px;
}
.sc-lbl  { font-size: 11px; color: var(--muted); }
.sc-num  { font-size: 11px; font-weight: 700; }
.sc-stars { display: flex; gap: 1px; }
.st-on  { color: #f59e0b; font-size: 14px; }
.st-off { color: var(--line); font-size: 14px; }
.eval-note { font-size: 12.5px; color: var(--muted); background: var(--bg); padding: 8px 10px; border-radius: 8px; }
.obj-box { background: var(--bg); border-radius: 10px; padding: 10px 12px; }
.g-ex { background: #065f46; }
.g-gd { background: #1d4ed8; }
.g-av { background: #92400e; }
.g-pw { background: #991b1b; }

/* ══ Contract ══ */
.kv-pair {
  display: flex; justify-content: space-between; align-items: center;
  padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 13.5px;
}
.kv-pair span { color: var(--muted); }
.kv-pair:last-child { border-bottom: none; }

/* ══ KPI Strip (below banner) ══ */
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin: 14px 0;
}
@media (max-width: 800px) { .kpi-strip { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px) { .kpi-strip { grid-template-columns: 1fr; } }

.kpi-flat-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-direction: row-reverse;
}
.kfc-left { text-align: right; }
.kfc-val  {
  font-size: 22px; font-weight: 900;
  color: var(--charcoal); line-height: 1; margin-bottom: 4px;
}
.kfc-lbl  { font-size: 11.5px; color: var(--muted); line-height: 1.3; }

.kfc-ic {
  width: 40px; height: 40px; border-radius: 11px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
}
.kfc-green  { background: #d1fae5; color: #059669; }
.kfc-blue   { background: #dbeafe; color: #2563eb; }
.kfc-orange { background: #ffedd5; color: var(--orange); }
.kfc-star   { background: #fef3c7; color: #d97706; }

/* ══ Secondary btn ══ */
.btn-secondary {
  background: var(--bg); color: var(--charcoal);
  border: 1.5px solid var(--line); padding: 8px 14px;
  border-radius: 10px; font-weight: 700; font-size: 13px;
  cursor: pointer; transition: .15s; font-family: inherit;
}
.btn-secondary:hover { background: var(--line); }
</style>
