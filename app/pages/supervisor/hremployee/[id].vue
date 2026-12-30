<template>
  <div>

    <!-- ══════ Hero ══════ -->
    <div v-if="!loading && emp" class="emp-hero">
      <div class="emp-av">{{ initials(emp.name) }}</div>
      <div class="emp-info">
        <h2>{{ emp.name }}</h2>
        <div class="emp-sub">
          {{ emp.job_title || emp.role_label }}
          <span v-if="emp.department"> · قسم {{ emp.department.name }}</span>
          <span v-if="emp.national_id"> · رقم الهوية {{ emp.national_id }}</span>
          <span v-if="emp.service_text"> · {{ emp.service_text }} خدمة</span>
        </div>
      </div>
      <div class="emp-acts">
        <button class="btn btn-warning btn-sm" @click="openEvalModal">
          ⭐ تقييم {{ currentMonthLabel }}
        </button>
        <button class="btn btn-primary btn-sm" @click="openLeaveModal">
          + تسجيل إجازة
        </button>
        <button class="btn btn-ghost btn-sm" @click="openPermModal">
          ⏰ تسجيل استئذان
        </button>
      </div>
    </div>

    <!-- Back -->
    <div style="margin-bottom:14px;">
      <NuxtLink to="/supervisor/hr" class="btn btn-ghost btn-sm">‹ كل الموظفين</NuxtLink>
    </div>

    <!-- Loading / Error -->
    <div v-if="loading" style="text-align:center;padding:60px;color:var(--muted);">
      <div class="spinner" style="margin:0 auto 12px;"></div>
      <div>جارٍ تحميل بيانات الموظف...</div>
    </div>
    <div v-else-if="error" class="alert-err" style="max-width:600px;">{{ error }}</div>

    <template v-else-if="detail">

      <!-- Tabs -->
      <div class="pill-tabs" style="margin-bottom:16px;flex-wrap:wrap;">
        <button v-for="t in tabs" :key="t.key"
                class="pill-tab" :class="{ active: activeTab === t.key }"
                @click="activeTab = t.key">
          {{ t.label }}
          <span v-if="t.count != null" style="color:var(--muted);margin-inline-start:4px;">({{ t.count }})</span>
        </button>
      </div>

      <!-- ══ TAB: البيانات وعقد العمل ══ -->
      <template v-if="activeTab === 'file'">
        <div class="two-col">

          <!-- يمين: البيانات الوظيفية + رصيد الإجازات -->
          <div>
            <div class="card" style="margin-bottom:16px;">
              <h3>البيانات الوظيفية</h3>
              <div class="kv"><span>تاريخ المباشرة</span>
                <div class="kv-val"><input type="date" v-model="form.hire_date" class="kv-input" /></div>
              </div>
              <div class="kv"><span>المسمى الوظيفي</span>
                <div class="kv-val"><input v-model="form.job_title" class="kv-input" :placeholder="emp?.role_label" /></div>
              </div>
              <div class="kv"><span>القسم</span>
                <div class="kv-val">
                  <select v-model="form.department_id" class="kv-input">
                    <option value="">—</option>
                    <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
                  </select>
                </div>
              </div>
              <div class="kv"><span>الإجازة السنوية (يوم)</span>
                <div class="kv-val"><input type="number" min="0" v-model.number="form.annual_leave_days" class="kv-input" placeholder="21" /></div>
              </div>
              <div class="kv"><span>رصيد إجازات مرحّل (يوم)</span>
                <div class="kv-val"><input type="number" min="0" v-model.number="form.opening_leave_balance" class="kv-input" placeholder="0" /></div>
              </div>
            </div>

            <!-- رصيد الإجازات السنوية -->
            <div class="card">
              <h3>رصيد الإجازات السنوية</h3>
              <div v-if="!emp?.hire_date && !form.hire_date" class="note-warn">
                لم تُسجّل تاريخ المباشرة بعد — يُحتسب الرصيد بعد تسجيله من الموارد البشرية
              </div>
              <div class="balance-layout">
                <div class="ring-wrap">
                  <svg width="140" height="140" viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r="56" fill="none" stroke="var(--line)" stroke-width="12"/>
                    <circle cx="70" cy="70" r="56" fill="none"
                            :stroke="leaveBalance.remaining < 0 ? 'var(--danger)' : 'var(--success)'"
                            stroke-width="12" stroke-linecap="round"
                            :stroke-dasharray="ringC"
                            :stroke-dashoffset="ringOffset"
                            transform="rotate(-90 70 70)"/>
                  </svg>
                  <div class="ring-center">
                    <b>{{ Math.round(leaveBalance.remaining * 10) / 10 }}</b>
                    <small>يوم متبقٍ</small>
                  </div>
                </div>
                <div class="balance-details">
                  <div class="kv-sm"><span>الاستحقاق السنوي</span><b>{{ leaveBalance.entitlement }} يوم</b></div>
                  <div class="kv-sm"><span>المستحق حتى اليوم</span><b>{{ Math.round(leaveBalance.accrued * 10) / 10 }} يوم</b></div>
                  <div class="kv-sm" v-if="leaveBalance.opening"><span>رصيد مرحّل</span><b>{{ leaveBalance.opening }} يوم</b></div>
                  <div class="kv-sm"><span>المستخدم (معتمد)</span><b>{{ leaveBalance.used }} يوم</b></div>
                  <div class="kv-sm"><span>المتبقي</span>
                    <b :style="leaveBalance.remaining < 0 ? 'color:var(--danger)' : 'color:var(--success)'">
                      {{ Math.round(leaveBalance.remaining * 10) / 10 }} يوم
                    </b>
                  </div>
                </div>
              </div>
              <div class="note-law" style="margin-top:8px;">
                يُحتسب الرصيد تلقائيًا: 21 يومًا سنويًا، وترتفع إلى 30 يومًا بعد إكمال 5 سنوات خدمة.
              </div>
            </div>
          </div>

          <!-- يسار: عقد العمل -->
          <div>
            <div class="card contract-card">
              <div class="contract-header">
                <div>
                  <div class="contract-org">مؤسسة سعود علي السقامي للعقارات</div>
                  <h3 style="margin:4px 0 0;">عقد عمل</h3>
                </div>
              </div>

              <div class="kv"><span>الموظف</span><b>{{ emp?.name }}</b></div>
              <div class="kv"><span>المسمى الوظيفي</span><b>{{ form.job_title || emp?.role_label || '—' }}</b></div>
              <div class="kv"><span>القسم</span><b>{{ deptName }}</b></div>

              <div class="contract-row2">
                <div class="kv"><span>نوع العقد</span>
                  <select v-model="form.contract_type" class="kv-input">
                    <option value="">—</option>
                    <option v-for="(label, val) in CONTRACT_TYPES" :key="val" :value="val">{{ label }}</option>
                  </select>
                </div>
                <div class="kv"><span>فترة التجربة (يوم)</span>
                  <input type="number" min="0" v-model.number="form.probation_days" class="kv-input" />
                </div>
              </div>
              <div class="contract-row2">
                <div class="kv"><span>بداية العقد</span>
                  <input type="date" v-model="form.contract_start_date" class="kv-input" />
                </div>
                <div class="kv"><span>نهاية العقد</span>
                  <input type="date" v-model="form.contract_end_date" class="kv-input"
                         :disabled="form.contract_type === 'open'" />
                </div>
              </div>
              <div class="contract-row2">
                <div class="kv"><span>الراتب الأساسي</span>
                  <input type="number" min="0" v-model.number="form.basic_salary" class="kv-input" />
                </div>
                <div class="kv"><span>بدل السكن</span>
                  <input type="number" min="0" v-model.number="form.housing_allowance" class="kv-input" />
                </div>
              </div>
              <div class="contract-row2">
                <div class="kv"><span>بدل النقل</span>
                  <input type="number" min="0" v-model.number="form.transport_allowance" class="kv-input" />
                </div>
                <div class="kv"><span>بدلات أخرى</span>
                  <input type="number" min="0" v-model.number="form.other_allowances" class="kv-input" />
                </div>
              </div>
              <div class="kv">
                <span>إجمالي الراتب الشهري</span>
                <b style="color:var(--orange);font-size:15px;">
                  {{ totalSalary ? totalSalary.toLocaleString('en') + ' ر.س' : '—' }}
                </b>
              </div>
              <div class="kv"><span>ساعات العمل</span>
                <input v-model="form.working_hours" class="kv-input"
                       placeholder="مثال: 8 ساعات يوميًا، الأحد–الخميس" />
              </div>
              <div class="kv"><span>الإجازة السنوية</span>
                <b>{{ form.annual_leave_days ? form.annual_leave_days + ' يوم' : 'حسب النظام (' + leaveBalance.entitlement + ' يومًا)' }}</b>
              </div>
              <div style="margin-top:8px;">
                <label style="display:block;font-size:13px;color:var(--muted);font-weight:700;margin-bottom:4px;">بنود إضافية</label>
                <textarea v-model="form.contract_clauses" rows="3"
                          style="width:100%;padding:9px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);font-family:inherit;font-size:13px;resize:vertical;box-sizing:border-box;"
                          placeholder="يلتزم الموظف بلوائح المؤسسة..."></textarea>
              </div>

              <!-- نسخة العقد الموقّعة -->
              <div class="kv" style="margin-top:8px;">
                <span>نسخة العقد الموقّعة (PDF أو صورة)</span>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                    رفع<input type="file" accept="application/pdf,image/*" style="display:none;" @change="handleContractFile" />
                  </label>
                  <span v-if="contractFileName" class="badge-ok">✓ {{ contractFileName }}</span>
                  <span v-else class="muted" style="font-size:12px;">لا يوجد</span>
                </div>
              </div>

              <div v-if="saveError" class="alert-err" style="margin-top:8px;">{{ saveError }}</div>

              <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
                <button class="btn btn-primary" style="flex:2;"
                        :disabled="saving" @click="saveProfile">
                  {{ saving ? 'جارٍ الحفظ...' : 'حفظ بيانات الموظف وعقده' }}
                </button>
                <button class="btn btn-ghost btn-sm" @click="printContract">طباعة العقد</button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ══ TAB: الإجازات ══ -->
      <template v-else-if="activeTab === 'leaves'">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;">إجازات {{ emp?.name }}</h3>
          <button class="btn btn-primary btn-sm" @click="openLeaveModal">+ تسجيل إجازة</button>
        </div>
        <div v-if="(detail.leaves?.length ?? 0) > 0">
          <div v-for="l in detail.leaves" :key="l.id" class="req-row">
            <div class="req-ty"><span>{{ l.days }}</span><small>يوم</small></div>
            <div class="req-bd">
              <div class="t">إجازة {{ l.type_label }}</div>
              <div class="m">من {{ l.from_date_formatted }} إلى {{ l.to_date_formatted }}{{ l.reason ? ' · ' + l.reason : '' }}</div>
            </div>
            <span :class="statusClass(l.status)">{{ l.status_label }}</span>
            <div class="req-ac">
              <button v-if="l.status === 'pending'" class="btn btn-danger btn-sm" @click="deleteLeave(l.id)">حذف</button>
            </div>
          </div>
        </div>
        <div v-else class="card"><div class="empty-state"><b>لا توجد إجازات مسجلة</b></div></div>
      </template>

      <!-- ══ TAB: الاستئذانات ══ -->
      <template v-else-if="activeTab === 'perms'">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;">استئذانات {{ emp?.name }}</h3>
          <button class="btn btn-primary btn-sm" @click="openPermModal">+ تسجيل استئذان</button>
        </div>
        <div v-if="(detail.permissions?.length ?? 0) > 0">
          <div v-for="p in detail.permissions" :key="p.id" class="req-row">
            <div class="req-ty perm"><span>{{ p.duration_text }}</span><small>استئذان</small></div>
            <div class="req-bd">
              <div class="t">{{ p.type_label }}</div>
              <div class="m">{{ p.permission_date_formatted }} · {{ p.from_time }} – {{ p.to_time }}{{ p.reason ? ' · ' + p.reason : '' }}</div>
            </div>
            <span :class="statusClass(p.status)">{{ p.status_label }}</span>
            <div class="req-ac">
              <button v-if="p.status === 'pending'" class="btn btn-danger btn-sm" @click="deletePerm(p.id)">حذف</button>
            </div>
          </div>
        </div>
        <div v-else class="card"><div class="empty-state"><b>لا توجد استئذانات</b></div></div>
      </template>

      <!-- ══ TAB: التقييمات ══ -->
      <template v-else-if="activeTab === 'evals'">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;">تقييمات {{ emp?.name }}</h3>
          <button class="btn btn-primary btn-sm" @click="openEvalModal">+ تقييم جديد</button>
        </div>
        <div v-if="(detail.evaluations?.length ?? 0) > 0">
          <div v-for="ev in detail.evaluations" :key="ev.id" class="eval-row card">
            <div class="eval-left">
              <div :class="gradeClass(ev.percentage)"
                   style="border-radius:14px;padding:10px 14px;text-align:center;color:#fff;min-width:70px;">
                <b style="font-size:18px;">{{ ev.percentage }}%</b>
                <small style="display:block;font-size:11px;margin-top:2px;">{{ gradeLabel(ev.percentage) }}</small>
              </div>
              <div>
                <div style="font-weight:800;color:var(--charcoal);">{{ ev.month_label }}</div>
                <div class="muted" style="font-size:12px;">قيّمه {{ ev.created_by_name }}</div>
              </div>
            </div>
            <div class="eval-criteria">
              <div v-for="c in evalCriteria" :key="c.key" class="crit-mini">
                <span>{{ c.label }}</span>
                <div class="stars-mini">
                  <span v-for="i in 5" :key="i" :class="i <= (ev.scores?.[c.key] || 0) ? 'star-on' : 'star-off'">★</span>
                </div>
              </div>
            </div>
            <div v-if="ev.objection" class="obj-box"
                 :style="ev.objection.status === 'open' ? 'border-right-color:var(--warning)' : 'border-right-color:var(--success)'">
              <b>اعتراض:</b> {{ ev.objection.text }}
              <div v-if="ev.objection.reply" class="muted" style="font-size:12px;margin-top:4px;">
                الرد: {{ ev.objection.reply }}
              </div>
            </div>
          </div>
        </div>
        <div v-else class="card"><div class="empty-state"><b>لا توجد تقييمات بعد</b></div></div>
      </template>

    </template>

    <!-- MODAL: تسجيل إجازة -->
    <div v-if="showLeaveModal" class="modal-overlay" @mousedown.self="showLeaveModal=false">
      <div class="modal">
        <div class="modal-head"><h3>تسجيل إجازة — {{ emp?.name }}</h3><button class="modal-close" @click="showLeaveModal=false">×</button></div>
        <div v-if="leaveError" class="alert-err">{{ leaveError }}</div>
        <div class="field">
          <label>نوع الإجازة</label>
          <div class="radio-group">
            <div v-for="lt in LEAVE_TYPES" :key="lt.value"
                 class="radio-opt" :class="{sel: leaveForm.type === lt.value}"
                 @click="leaveForm.type = lt.value">{{ lt.label }}</div>
          </div>
        </div>
        <div class="row2">
          <div class="field"><label>من</label><input type="date" v-model="leaveForm.from_date" /></div>
          <div class="field"><label>إلى</label><input type="date" v-model="leaveForm.to_date" /></div>
        </div>
        <div class="note-info" v-if="leaveDays > 0">المدة: <b>{{ leaveDays }}</b> يوم</div>
        <div class="field"><label>السبب (اختياري)</label><textarea v-model="leaveForm.reason" rows="3"></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showLeaveModal=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="leaveBusy" @click="submitLeave">
            {{ leaveBusy ? 'جارٍ التسجيل...' : 'تسجيل الإجازة' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL: تسجيل استئذان -->
    <div v-if="showPermModal" class="modal-overlay" @mousedown.self="showPermModal=false">
      <div class="modal">
        <div class="modal-head"><h3>تسجيل استئذان — {{ emp?.name }}</h3><button class="modal-close" @click="showPermModal=false">×</button></div>
        <div v-if="permError" class="alert-err">{{ permError }}</div>
        <div class="field">
          <label>نوع الاستئذان</label>
          <div class="radio-group">
            <div v-for="pt in PERM_TYPES" :key="pt.value"
                 class="radio-opt" :class="{sel: permForm.type === pt.value}"
                 @click="permForm.type = pt.value">{{ pt.label }}</div>
          </div>
        </div>
        <div class="row2">
          <div class="field"><label>التاريخ</label><input type="date" v-model="permForm.permission_date" /></div>
        </div>
        <div class="row2">
          <div class="field"><label>من الساعة</label><input type="time" v-model="permForm.from_time" /></div>
          <div class="field"><label>إلى الساعة</label><input type="time" v-model="permForm.to_time" /></div>
        </div>
        <div class="field"><label>السبب</label><textarea v-model="permForm.reason" rows="3"></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showPermModal=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="permBusy" @click="submitPerm">
            {{ permBusy ? 'جارٍ التسجيل...' : 'تسجيل الاستئذان' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL: التقييم الشهري -->
    <div v-if="showEvalModal_" class="modal-overlay" @mousedown.self="showEvalModal_=false">
      <div class="modal">
        <div class="modal-head">
          <h3>تقييم {{ emp?.name }}</h3>
          <button class="modal-close" @click="showEvalModal_=false">×</button>
        </div>
        <div v-if="evalError" class="alert-err">{{ evalError }}</div>
        <div class="row2" style="margin-bottom:12px;">
          <div class="field"><label>الشهر</label><input type="month" v-model="evalForm.month" /></div>
          <div style="display:flex;align-items:center;">
            <div :class="gradeClass(evalTotalPct)"
                 style="border-radius:12px;padding:10px 14px;text-align:center;color:#fff;">
              <b style="font-size:20px;">{{ evalTotalPct }}%</b>
              <small style="display:block;font-size:11px;">{{ gradeLabel(evalTotalPct) }}</small>
            </div>
          </div>
        </div>
        <div v-for="c in evalCriteria" :key="c.key" class="crit-row">
          <span class="crit-lbl">{{ c.label }}</span>
          <div class="stars">
            <button v-for="i in 5" :key="i"
                    :class="{ on: i <= (evalForm.scores[c.key] || 0) }"
                    @click="evalForm.scores[c.key] = i">★</button>
          </div>
          <b style="min-width:28px;text-align:left;">{{ evalForm.scores[c.key] || 0 }}/5</b>
        </div>
        <div class="field" style="margin-top:10px;">
          <label>ملاحظات للموظف</label>
          <textarea v-model="evalForm.notes" rows="3"></textarea>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showEvalModal_=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="evalBusy" @click="submitEval">
            {{ evalBusy ? 'جارٍ الحفظ...' : 'اعتماد التقييم' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import {
  useHrApi,
  type HrEmployeeDetail,
  type HrLeave,
  type HrDepartment,
} from '~/composables/useApi'

definePageMeta({ middleware: 'auth' })

const route     = useRoute()
const id        = Number(route.params.id)
const showToast = inject<(m: string) => void>('showToast', () => {})
const supervisorSession = inject<any>('supervisorSession', ref({ role: 'general_manager' }))

const { makeHrApi } = useHrApi()
const hrApi = computed(() => makeHrApi(supervisorSession.value?.role || 'general_manager'))

// ── helpers ──
function initials(name: string) {
  const p = String(name || '?').trim().split(/\s+/)
  return (p[0]?.charAt(0) || '?') + (p[1]?.charAt(0) || '')
}
function monthKey() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
}
function diffDays(a: string, b: string) {
  return Math.max(0, Math.round((new Date(b + 'T12:00:00').getTime() - new Date(a + 'T12:00:00').getTime()) / 86400000) + 1)
}
function statusClass(s: string) {
  return { pending: 'hr-st pending', approved: 'hr-st approved', rejected: 'hr-st rejected', cancelled: 'hr-st cancelled' }[s] || 'hr-st pending'
}
function gradeClass(pct: number) {
  if (pct >= 90) return 'grade-bg g5'; if (pct >= 80) return 'grade-bg g4'
  if (pct >= 70) return 'grade-bg g3'; if (pct >= 60) return 'grade-bg g2'
  return 'grade-bg g1'
}
function gradeLabel(pct: number) {
  if (pct >= 90) return 'ممتاز'; if (pct >= 80) return 'جيد جدًا'
  if (pct >= 70) return 'جيد'; if (pct >= 60) return 'مقبول'; return 'ضعيف'
}

const CONTRACT_TYPES: Record<string, string> = {
  fixed: 'محدد المدة', open: 'غير محدد المدة', parttime: 'دوام جزئي', probation: 'تحت التجربة',
}
const LEAVE_TYPES = [
  { value: 'annual', label: 'سنوية' }, { value: 'sick', label: 'مرضية' },
  { value: 'emergency', label: 'اضطرارية' }, { value: 'marriage', label: 'زواج' },
  { value: 'newborn', label: 'مولود' }, { value: 'bereavement', label: 'وفاة قريب' },
  { value: 'unpaid', label: 'بدون راتب' }, { value: 'other', label: 'أخرى' },
]
const PERM_TYPES = [
  { value: 'late', label: 'تأخير صباحي' },
  { value: 'early', label: 'خروج مبكر' },
  { value: 'during', label: 'خروج أثناء الدوام' },
]
const evalCriteria = [
  { key: 'commit',  label: 'الالتزام والانضباط' },
  { key: 'quality', label: 'جودة العمل والدقة' },
  { key: 'prod',    label: 'الإنتاجية وتحقيق المستهدف' },
  { key: 'team',    label: 'التعاون والعمل الجماعي' },
  { key: 'conduct', label: 'السلوك والتعامل مع العملاء' },
]

// ══ State ══
const loading     = ref(true)
const error       = ref('')
const detail      = ref<HrEmployeeDetail | null>(null)
const emp         = computed(() => detail.value?.employee ?? null)
const departments = ref<HrDepartment[]>([])

const form = reactive({
  hire_date: '', job_title: '', department_id: '' as number | '',
  annual_leave_days: null as number | null, opening_leave_balance: null as number | null,
  contract_type: '', probation_days: null as number | null,
  contract_start_date: '', contract_end_date: '', basic_salary: null as number | null,
  housing_allowance: null as number | null, transport_allowance: null as number | null,
  other_allowances: null as number | null, working_hours: '', contract_clauses: '',
})
const contractFile     = ref<File | null>(null)
const contractFileName = ref('')
const saving    = ref(false)
const saveError = ref('')

function handleContractFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) { contractFile.value = f; contractFileName.value = f.name }
}

function fillForm() {
  const e = emp.value; if (!e) return
  form.hire_date              = e.hire_date || ''
  form.job_title              = e.job_title || ''
  form.department_id          = e.department?.id ?? ''
  form.annual_leave_days      = (e as any).annual_leave_days ?? null
  form.opening_leave_balance  = (e as any).opening_leave_balance ?? null
  const c = detail.value?.contract
  if (c) {
    form.contract_type        = c.contract_type || ''
    form.probation_days       = c.probation_days ?? null
    form.contract_start_date  = c.contract_start_date || ''
    form.contract_end_date    = c.contract_end_date || ''
    form.basic_salary         = c.basic_salary ?? null
    form.housing_allowance    = c.housing_allowance ?? null
    form.transport_allowance  = c.transport_allowance ?? null
    form.other_allowances     = c.other_allowances ?? null
    form.working_hours        = c.working_hours || ''
    form.contract_clauses     = c.contract_clauses || ''
    if (c.contract_file_name) contractFileName.value = c.contract_file_name
  }
}

const totalSalary = computed(() =>
  (Number(form.basic_salary) || 0) + (Number(form.housing_allowance) || 0) +
  (Number(form.transport_allowance) || 0) + (Number(form.other_allowances) || 0)
)
const deptName = computed(() =>
  departments.value.find(d => d.id === Number(form.department_id))?.name ||
  emp.value?.department?.name || '—'
)

// ── leave balance ──
const leaveBalance = computed(() => {
  const e = emp.value
  const lb = detail.value?.leave_balance as any
  if (lb && typeof lb === 'object' && lb.remaining != null) {
    return { entitlement: lb.entitlement ?? 21, accrued: lb.accrued ?? 0, used: lb.used ?? 0, opening: lb.opening ?? 0, remaining: lb.remaining }
  }
  const startDate   = form.hire_date || e?.hire_date || ''
  const entitlement = form.annual_leave_days || (e as any)?.annual_leave_days || 21
  const opening     = form.opening_leave_balance || (e as any)?.opening_leave_balance || 0
  if (!startDate) return { entitlement, accrued: 0, used: 0, opening, remaining: opening }
  const years   = Math.max(0, (Date.now() - new Date(startDate).getTime()) / (365 * 86400000))
  const ent2    = entitlement || (years >= 5 ? 30 : 21)
  const accrued = Math.round(years * ent2 * 10) / 10
  const usedDays = (detail.value?.leaves ?? []).filter((l: HrLeave) => l.type === 'annual' && l.status === 'approved').reduce((s: number, l: HrLeave) => s + l.days, 0)
  return { entitlement: ent2, accrued, used: usedDays, opening, remaining: Math.round((opening + accrued - usedDays) * 10) / 10 }
})
const ringC = 2 * Math.PI * 56
const ringOffset = computed(() => {
  const pct = Math.max(0, Math.min(1, leaveBalance.value.remaining / Math.max(1, leaveBalance.value.opening + leaveBalance.value.accrued)))
  return ringC * (1 - pct)
})

const currentMonthLabel = computed(() => {
  const mk = monthKey(); const [y, m] = mk.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('ar-SA-u-nu-latn', { month: 'long', year: 'numeric' })
})

// ── Tabs ──
const activeTab = ref('file')
const tabs = computed(() => [
  { key: 'file',   label: 'البيانات وعقد العمل', count: null },
  { key: 'leaves', label: 'الإجازات', count: detail.value?.leaves?.length ?? 0 },
  { key: 'perms',  label: 'الاستئذانات', count: detail.value?.permissions?.length ?? 0 },
  { key: 'evals',  label: 'التقييمات', count: detail.value?.evaluations?.length ?? 0 },
])

// ── load ──
async function loadData() {
  loading.value = true; error.value = ''
  try {
    const [det, opts] = await Promise.all([
      hrApi.value.showEmployee(id),
      hrApi.value.employeeOptions().catch(() => ({ departments: [] as HrDepartment[], system_users: [] })),
    ])
    detail.value = det
    departments.value = opts.departments ?? []
    fillForm()
  } catch (e: any) { error.value = e?.data?.message || 'تعذّر تحميل بيانات الموظف' }
  loading.value = false
}

// ── save ──
async function saveProfile() {
  saving.value = true; saveError.value = ''
  try {
    const fd = new FormData()
    const append = (k: string, v: any) => { if (v != null && v !== '') fd.append(k, String(v)) }
    append('department_id',         form.department_id)
    append('job_title',             form.job_title)
    append('hire_date',             form.hire_date)
    append('annual_leave_days',     form.annual_leave_days)
    append('opening_leave_balance', form.opening_leave_balance)
    append('contract_type',         form.contract_type)
    append('probation_days',        form.probation_days)
    append('contract_start_date',   form.contract_start_date)
    append('contract_end_date',     form.contract_end_date)
    append('basic_salary',          form.basic_salary)
    append('housing_allowance',     form.housing_allowance)
    append('transport_allowance',   form.transport_allowance)
    append('other_allowances',      form.other_allowances)
    append('working_hours',         form.working_hours)
    append('contract_clauses',      form.contract_clauses)
    if (contractFile.value) fd.append('contract_file', contractFile.value)
    await hrApi.value.updateEmployee(id, fd)
    showToast('تم حفظ بيانات الموظف وعقده')
    await loadData()
  } catch (e: any) {
    const d = e?.data
    saveError.value = d?.errors ? Object.values(d.errors).flat().join('، ') : (d?.message || 'تعذّر الحفظ')
  }
  saving.value = false
}

// ── print contract ──
function printContract() {
  const e = emp.value; if (!e) return
  const w = window.open('', '_blank'); if (!w) return
  w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>عقد عمل - ${e.name}</title>
  <style>body{font-family:Tajawal,Tahoma,sans-serif;padding:30px;color:#2E2B27}.kv{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #ccc}h3,p.org{text-align:center}p.org{color:#888;font-size:12px}.sig{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:60px;text-align:center}.line{border-top:1px solid #999;width:70%;margin:30px auto 0}</style></head><body>
  <h3>عقد عمل</h3><p class="org">مؤسسة سعود علي السقامي للعقارات</p>
  <div class="kv"><span>الموظف</span><b>${e.name}</b></div>
  <div class="kv"><span>المسمى الوظيفي</span><b>${form.job_title || e.role_label || '—'}</b></div>
  <div class="kv"><span>القسم</span><b>${deptName.value}</b></div>
  <div class="kv"><span>نوع العقد</span><b>${CONTRACT_TYPES[form.contract_type] || '—'}</b></div>
  <div class="kv"><span>بداية العقد</span><b>${form.contract_start_date || '—'}</b></div>
  <div class="kv"><span>نهاية العقد</span><b>${form.contract_type === 'open' ? 'غير محدد' : (form.contract_end_date || '—')}</b></div>
  <div class="kv"><span>الراتب الأساسي</span><b>${Number(form.basic_salary || 0).toLocaleString('en')} ر.س</b></div>
  <div class="kv"><span>بدل السكن</span><b>${Number(form.housing_allowance || 0).toLocaleString('en')} ر.س</b></div>
  <div class="kv"><span>بدل النقل</span><b>${Number(form.transport_allowance || 0).toLocaleString('en')} ر.س</b></div>
  <div class="kv"><span>الإجمالي الشهري</span><b style="color:#E1712F">${totalSalary.value.toLocaleString('en')} ر.س</b></div>
  <div class="kv"><span>الإجازة السنوية</span><b>${form.annual_leave_days ? form.annual_leave_days + ' يوم' : 'حسب النظام'}</b></div>
  ${form.contract_clauses ? `<p><b>بنود إضافية:</b> ${form.contract_clauses}</p>` : ''}
  <div class="sig"><div><p>توقيع الموظف</p><div class="line"></div></div><div><p>توقيع المؤسسة</p><div class="line"></div></div></div>
  <script>window.onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`)
  w.document.close()
}

// ── LEAVE ──
const showLeaveModal = ref(false)
const leaveBusy = ref(false); const leaveError = ref('')
const leaveForm = reactive({ type: 'annual', from_date: '', to_date: '', reason: '' })
const leaveDays = computed(() => leaveForm.from_date && leaveForm.to_date ? diffDays(leaveForm.from_date, leaveForm.to_date) : 0)

function openLeaveModal() {
  leaveError.value = ''
  Object.assign(leaveForm, { type: 'annual', from_date: '', to_date: '', reason: '' })
  showLeaveModal.value = true
}
async function submitLeave() {
  leaveError.value = ''
  if (!leaveDays.value) { leaveError.value = 'تأكد من التاريخين'; return }
  leaveBusy.value = true
  try {
    await hrApi.value.createEmployeeLeave(id, { type: leaveForm.type, from_date: leaveForm.from_date, to_date: leaveForm.to_date, reason: leaveForm.reason || undefined })
    showToast('تم تسجيل الإجازة'); showLeaveModal.value = false
    await loadData(); activeTab.value = 'leaves'
  } catch (e: any) { leaveError.value = e?.data?.message || 'تعذّر التسجيل' }
  leaveBusy.value = false
}
async function deleteLeave(leaveId: number) {
  if (!confirm('حذف هذه الإجازة؟')) return
  try { await hrApi.value.deleteEmployeeLeave(id, leaveId); showToast('تم الحذف'); await loadData() }
  catch (e: any) { showToast(e?.data?.message || 'تعذّر الحذف') }
}

// ── PERM ──
const showPermModal = ref(false)
const permBusy = ref(false); const permError = ref('')
const permForm = reactive({ type: 'early', permission_date: '', from_time: '', to_time: '', reason: '' })

function openPermModal() {
  permError.value = ''
  Object.assign(permForm, { type: 'early', permission_date: '', from_time: '', to_time: '', reason: '' })
  showPermModal.value = true
}
async function submitPerm() {
  permError.value = ''
  if (!permForm.permission_date || !permForm.from_time || !permForm.to_time) { permError.value = 'أكمل البيانات المطلوبة'; return }
  permBusy.value = true
  try {
    await hrApi.value.createEmployeePerm(id, { type: permForm.type, permission_date: permForm.permission_date, from_time: permForm.from_time, to_time: permForm.to_time, reason: permForm.reason || undefined })
    showToast('تم تسجيل الاستئذان'); showPermModal.value = false
    await loadData(); activeTab.value = 'perms'
  } catch (e: any) { permError.value = e?.data?.message || 'تعذّر التسجيل' }
  permBusy.value = false
}
async function deletePerm(permId: number) {
  if (!confirm('حذف هذا الاستئذان؟')) return
  try { await hrApi.value.deleteEmployeePerm(id, permId); showToast('تم الحذف'); await loadData() }
  catch (e: any) { showToast(e?.data?.message || 'تعذّر الحذف') }
}

// ── EVAL ──
const showEvalModal_ = ref(false)
const evalBusy = ref(false); const evalError = ref('')
const evalForm = reactive({ month: monthKey(), scores: {} as Record<string, number>, notes: '' })
const evalTotalPct = computed(() => {
  const vals = evalCriteria.map(c => Number(evalForm.scores[c.key] || 0)).filter(Boolean)
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / (vals.length * 5) * 100) : 0
})
function openEvalModal() {
  evalError.value = ''
  const existing = detail.value?.evaluations?.find(e => e.month === monthKey())
  Object.assign(evalForm, { month: monthKey(), notes: existing?.notes || '', scores: existing ? { ...existing.scores } : {} })
  showEvalModal_.value = true
}
async function submitEval() {
  evalError.value = ''
  if (evalCriteria.some(c => !(evalForm.scores[c.key] > 0))) { evalError.value = 'قيّم جميع المعايير'; return }
  evalBusy.value = true
  try {
    await hrApi.value.createEmployeeEval(id, { month: evalForm.month, scores: evalForm.scores, notes: evalForm.notes })
    showToast('تم حفظ التقييم'); showEvalModal_.value = false
    await loadData(); activeTab.value = 'evals'
  } catch (e: any) { evalError.value = e?.data?.message || 'تعذّر الحفظ' }
  evalBusy.value = false
}

onMounted(loadData)
</script>

<style scoped>
.emp-hero { display:flex; gap:16px; align-items:center; background:linear-gradient(135deg,var(--charcoal),#4A433C); color:#fff; border-radius:20px; padding:20px 22px; margin-bottom:16px; flex-wrap:wrap; position:relative; overflow:hidden; }
.emp-hero::after { content:''; position:absolute; left:-60px; top:-60px; width:220px; height:220px; border-radius:50%; background:radial-gradient(circle,rgba(225,113,47,.35),transparent 70%); }
.emp-av { width:64px; height:64px; border-radius:18px; background:var(--orange); display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:900; flex-shrink:0; position:relative; z-index:1; color:#fff; }
.emp-info { flex:1; position:relative; z-index:1; }
.emp-info h2 { margin:0; font-size:20px; color:#fff; }
.emp-sub { opacity:.8; font-size:12.5px; margin-top:4px; line-height:1.7; }
.emp-acts { margin-inline-start:auto; display:flex; gap:8px; flex-wrap:wrap; position:relative; z-index:1; }
.btn-warning { background:rgba(225,113,47,.2); color:#F3C7A6; border:1px solid rgba(225,113,47,.4); }
.btn-warning:hover { background:rgba(225,113,47,.35); color:#fff; }
.emp-hero .btn-primary { background:var(--orange); color:#fff; }
.emp-hero .btn-ghost { background:rgba(255,255,255,.1); color:#fff; border-color:rgba(255,255,255,.25); }
.two-col { display:grid; grid-template-columns:1fr 1fr; gap:16px; align-items:start; }
@media (max-width:900px) { .two-col { grid-template-columns:1fr; } }
.kv { display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px dashed var(--line); font-size:13px; gap:8px; }
.kv:last-of-type { border-bottom:0; }
.kv span { color:var(--muted); font-weight:600; min-width:110px; flex-shrink:0; font-size:12.5px; }
.kv b { font-weight:800; color:var(--charcoal); }
.kv-val { flex:1; }
.kv-input { width:100%; padding:7px 10px; border-radius:9px; border:1.5px solid var(--line); background:var(--bg); color:var(--ink); font-family:inherit; font-size:13px; outline:none; box-sizing:border-box; }
.kv-input:focus { border-color:var(--orange); background:var(--surface); }
.kv-sm { display:flex; justify-content:space-between; padding:5px 0; font-size:12.5px; border-bottom:1px dashed var(--line); }
.kv-sm:last-child { border-bottom:0; }
.kv-sm span { color:var(--muted); }
.kv-sm b { font-weight:800; }
.balance-layout { display:flex; gap:16px; align-items:center; }
.ring-wrap { position:relative; width:140px; height:140px; flex-shrink:0; }
.ring-center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
.ring-center b { font-size:26px; font-weight:900; color:var(--charcoal); line-height:1; }
.ring-center small { font-size:11px; color:var(--muted); font-weight:700; margin-top:3px; }
.balance-details { flex:1; min-width:0; }
.note-warn { background:var(--warning-tint); color:var(--warning); border-radius:10px; padding:8px 12px; font-size:12px; font-weight:700; margin-bottom:12px; line-height:1.7; }
.note-info  { background:var(--orange-tint); color:var(--orange-dark); border-radius:10px; padding:8px 12px; font-size:13px; font-weight:700; margin-bottom:10px; }
.note-law   { font-size:11px; color:var(--muted); line-height:1.7; }
.badge-ok   { background:var(--success-tint); color:var(--success); border-radius:20px; padding:3px 10px; font-size:12px; font-weight:700; }
.contract-card { padding:20px; }
.contract-header { display:flex; gap:12px; align-items:center; margin-bottom:14px; padding-bottom:14px; border-bottom:2px solid var(--orange); }
.contract-org { font-size:12px; color:var(--muted); font-weight:700; }
.contract-row2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
@media (max-width:600px) { .contract-row2 { grid-template-columns:1fr; } }
.req-row { display:flex; gap:12px; align-items:center; flex-wrap:wrap; border:1px solid var(--line); border-radius:12px; padding:12px 14px; margin-bottom:10px; background:var(--surface); }
.req-ty { width:46px; height:46px; border-radius:12px; display:flex; flex-direction:column; align-items:center; justify-content:center; font-weight:800; flex-shrink:0; background:var(--orange-tint); color:var(--orange-dark); font-size:17px; line-height:1; }
.req-ty small { font-size:9.5px; font-weight:700; margin-top:2px; }
.req-ty.perm { background:#E3ECF2; color:#2D6A8A; }
.req-bd { flex:1; min-width:160px; }
.req-bd .t { font-weight:800; color:var(--charcoal); font-size:14px; }
.req-bd .m { font-size:12px; color:var(--muted); margin-top:2px; line-height:1.6; }
.req-ac { display:flex; gap:6px; }
.hr-st { display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:800; border-radius:20px; padding:3px 10px; white-space:nowrap; }
.hr-st::before { content:''; width:7px; height:7px; border-radius:50%; background:currentColor; }
.hr-st.pending  { background:var(--warning-tint); color:var(--warning); }
.hr-st.approved { background:var(--success-tint); color:var(--success); }
.hr-st.rejected { background:var(--danger-tint);  color:var(--danger);  }
.hr-st.cancelled{ background:var(--bg);            color:var(--muted);   }
.eval-row { margin-bottom:12px; }
.eval-left { display:flex; gap:12px; align-items:center; margin-bottom:10px; }
.grade-bg.g5 { background:var(--success); } .grade-bg.g4 { background:#5B8C3A; }
.grade-bg.g3 { background:var(--orange); } .grade-bg.g2 { background:var(--warning); }
.grade-bg.g1 { background:var(--danger); }
.eval-criteria { display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:6px; margin-bottom:8px; }
.crit-mini { display:flex; align-items:center; gap:6px; font-size:12px; }
.crit-mini span:first-child { color:var(--muted); flex:1; }
.stars-mini { display:flex; gap:1px; direction:ltr; }
.star-on  { color:var(--orange); font-size:14px; }
.star-off { color:var(--line);   font-size:14px; }
.crit-row { display:grid; grid-template-columns:180px 1fr 36px; gap:10px; align-items:center; font-size:12.5px; margin:6px 0; }
.crit-lbl { color:var(--charcoal); font-weight:700; }
.stars { display:flex; gap:4px; direction:ltr; justify-content:flex-end; }
.stars button { border:0; background:none; font-size:22px; line-height:1; color:var(--line); padding:0 1px; cursor:pointer; }
.stars button.on { color:var(--orange); }
.obj-box { background:var(--bg); border-radius:10px; padding:10px 12px; font-size:13px; line-height:1.7; border-right:3px solid var(--warning); }
.card { background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:20px; }
.card h3 { margin:0 0 14px; font-size:15px; font-weight:800; color:var(--charcoal); }
.muted { color:var(--muted); }
.field { margin-bottom:14px; }
.field label { display:block; font-size:13px; color:var(--muted); margin-bottom:6px; font-weight:700; }
.field input, .field select, .field textarea { width:100%; padding:11px 13px; border-radius:10px; border:1.5px solid var(--line); background:var(--bg); color:var(--ink); outline:none; transition:.15s; font-family:inherit; font-size:15px; box-sizing:border-box; }
.field input:focus, .field select:focus, .field textarea:focus { border-color:var(--orange); background:var(--surface); }
.field textarea { resize:vertical; min-height:70px; }
.row2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
@media (max-width:520px) { .row2 { grid-template-columns:1fr; } }
.btn { border:none; border-radius:10px; padding:12px 18px; font-weight:800; font-size:14.5px; display:inline-flex; align-items:center; justify-content:center; gap:8px; transition:.15s; cursor:pointer; font-family:inherit; text-decoration:none; }
.btn-primary { background:var(--orange); color:#fff; }
.btn-primary:hover { background:var(--orange-dark); }
.btn-ghost { background:transparent; color:var(--charcoal); border:1.5px solid var(--line); }
.btn-ghost:hover { border-color:var(--charcoal); }
.btn-dark { background:var(--charcoal); color:#fff; }
.btn-success { background:var(--success-tint); color:var(--success); }
.btn-danger  { background:var(--danger-tint);  color:var(--danger);  }
.btn-sm { padding:7px 12px; font-size:12.5px; border-radius:8px; }
.btn:disabled { opacity:.6; cursor:not-allowed; }
.radio-group { display:flex; gap:8px; flex-wrap:wrap; }
.radio-opt { border:1.5px solid var(--line); border-radius:10px; padding:9px 14px; font-weight:700; font-size:13px; color:var(--muted); flex:1; text-align:center; cursor:pointer; min-width:80px; }
.radio-opt.sel { border-color:var(--orange); background:var(--orange-tint); color:var(--orange-dark); }
.pill-tabs { display:flex; gap:6px; background:var(--bg); padding:4px; border-radius:10px; margin-bottom:16px; width:fit-content; max-width:100%; flex-wrap:wrap; }
.pill-tab { border:none; background:transparent; padding:8px 16px; border-radius:8px; font-weight:700; font-size:13px; color:var(--muted); cursor:pointer; font-family:inherit; }
.pill-tab.active { background:#fff; color:var(--charcoal); box-shadow:0 1px 3px rgba(0,0,0,.08); }
.modal-overlay { position:fixed; inset:0; background:rgba(46,43,39,.5); display:flex; align-items:center; justify-content:center; z-index:100; padding:20px; }
.modal { background:var(--surface); border-radius:16px; padding:26px; width:100%; max-width:520px; max-height:88vh; overflow:auto; }
.modal-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; }
.modal-head h3 { margin:0; font-size:17px; font-weight:800; }
.modal-close { background:var(--bg); border:none; width:30px; height:30px; border-radius:50%; font-size:16px; color:var(--muted); cursor:pointer; }
.modal-actions { display:flex; gap:10px; margin-top:18px; justify-content:flex-end; }
.alert-err { background:var(--danger-tint); color:var(--danger); border-radius:9px; padding:10px 12px; font-size:13px; font-weight:700; margin-bottom:14px; }
.empty-state { text-align:center; padding:40px 20px; color:var(--muted); }
.empty-state b { display:block; color:var(--charcoal); font-size:14.5px; margin-bottom:4px; }
.spinner { width:34px; height:34px; border-radius:50%; border:3px solid var(--line); border-top-color:var(--orange); animation:spin .8s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
</style>
