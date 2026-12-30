<template>
  <div>
    <!-- Page Title -->
    <div class="page-title">
      <div>
        <h2>الموارد البشرية</h2>
        <p>ملفات الموظفين، الإجازات والاستئذانات، التقييم الشهري، وعقود العمل</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="pill-tabs" style="margin-bottom:16px;flex-wrap:wrap;">
      <button v-for="t in tabs" :key="t.key"
              class="pill-tab" :class="{ active: activeTab === t.key }"
              @click="switchTab(t.key)">
        {{ t.label }}
        <span v-if="t.badge" class="nav-badge">{{ t.badge }}</span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" style="text-align:center;padding:60px;color:var(--muted);">
      <div class="spinner" style="margin:0 auto 12px;"></div>
      <div>جارٍ تحميل البيانات...</div>
    </div>

    <template v-else>

      <!-- ══════ TAB: لوحة الموارد البشرية ══════ -->
      <template v-if="activeTab === 'dash'">

        <!-- KPI Row 1 — 5 بطاقات -->
        <div class="kpi-row-5" style="margin-bottom:12px;">
          <div class="kpi-card">
            <div class="kpi-right">
              <div class="kpi-val">{{ dash?.kpis.active_employees_count ?? 0 }}</div>
              <div class="kpi-lbl">موظف نشط</div>
            </div>
            <div class="kpi-ic">👥</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-right">
              <div class="kpi-val">{{ dash?.kpis.on_leave_today_count ?? 0 }}</div>
              <div class="kpi-lbl">في إجازة اليوم</div>
            </div>
            <div class="kpi-ic">🏠</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-right">
              <div class="kpi-val">{{ dash?.kpis.pending_requests_count ?? 0 }}</div>
              <div class="kpi-lbl">طلبات بانتظار الاعتماد</div>
            </div>
            <div class="kpi-ic">⏰</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-right">
              <div class="kpi-val">{{ dash?.kpis.open_objections_count ?? 0 }}</div>
              <div class="kpi-lbl">اعتراضات مفتوحة</div>
            </div>
            <div class="kpi-ic">🚩</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-right">
              <div class="kpi-val">
                {{ dash?.kpis.monthly_evaluation.average_percentage
                  ? dash.kpis.monthly_evaluation.average_percentage + '%'
                  : '—' }}
              </div>
              <div class="kpi-lbl">
                متوسط تقييم {{ dash?.kpis.monthly_evaluation.period_formatted }}
                ({{ dash?.kpis.monthly_evaluation.evaluated_count ?? 0 }}/{{ dash?.kpis.monthly_evaluation.total_count ?? 0 }})
              </div>
            </div>
            <div class="kpi-ic">⭐</div>
          </div>
        </div>

        <!-- KPI Row 2 — الأقسام -->
        <div class="kpi-row-3" style="margin-bottom:16px;">
          <div v-for="d in dash?.departments_summary ?? []" :key="d.id" class="kpi-card">
            <div class="kpi-right">
              <div class="kpi-val">{{ d.employees_count }}</div>
              <div class="kpi-lbl">موظفو {{ d.name }} · {{ d.on_leave_today_count }} في إجازة</div>
            </div>
            <div class="kpi-ic">🏠</div>
          </div>
        </div>

        <!-- تقويم الغياب + بانتظار قرارك -->
        <div class="dash-grid">

          <!-- يسار: تقويم الغياب -->
     

          <!-- يمين: بانتظار قرارك -->
          <div class="card pending-col">
            <h3 style="margin-top:0;">بانتظار قرارك</h3>

            <div v-if="dash?.pending_requests?.length">
              <div v-for="req in dash.pending_requests" :key="(req as any).id" class="req-row">
                <!-- إجازة -->
                <template v-if="isLeave(req)">
                  <div class="req-ty">
                    <span>{{ (req as HrLeave).days }}</span><small>يوم</small>
                  </div>
                  <div class="req-bd">
                    <div class="t">إجازة {{ (req as HrLeave).type_label }} — {{ (req as HrLeave).employee_name }}</div>
                    <div class="m">من {{ (req as HrLeave).from_date_formatted }} إلى {{ (req as HrLeave).to_date_formatted }}</div>
                    <div class="m" v-if="(req as HrLeave).reason">{{ (req as HrLeave).reason }}</div>
                  </div>
                  <span class="hr-st pending">بانتظار</span>
                  <div class="req-ac">
                    <button class="btn btn-success btn-sm" @click="quickApproveLeave(req as HrLeave)">اعتماد</button>
                    <button class="btn btn-danger btn-sm"  @click="openDecide('leave', (req as HrLeave).id, 'rejected')">رفض</button>
                  </div>
                </template>
                <!-- استئذان -->
                <template v-else>
                  <div class="req-ty perm">
                    <span>{{ (req as HrPerm).duration_text }}</span><small>استئذان</small>
                  </div>
                  <div class="req-bd">
                    <div class="t">{{ (req as HrPerm).type_label }} — {{ (req as HrPerm).employee_name }}</div>
                    <div class="m">{{ (req as HrPerm).permission_date_formatted }} · {{ (req as HrPerm).from_time }} – {{ (req as HrPerm).to_time }}</div>
                  </div>
                  <span class="hr-st pending">بانتظار</span>
                  <div class="req-ac">
                    <button class="btn btn-success btn-sm" @click="quickApprovePerm(req as HrPerm)">اعتماد</button>
                    <button class="btn btn-danger btn-sm"  @click="openDecide('perm', (req as HrPerm).id, 'rejected')">رفض</button>
                  </div>
                </template>
              </div>
            </div>
            <p v-else class="muted" style="font-size:12.5px;">🤌 لا توجد طلبات معلقة</p>

            <!-- اعتراضات مفتوحة -->
            <template v-if="dash?.open_objections?.length">
              <h3 style="margin:16px 0 10px;font-size:14px;">اعتراضات بانتظار الرد</h3>
              <div v-for="e in dash.open_objections" :key="e.id" class="card" style="margin-bottom:8px;padding:12px;border-right:3px solid var(--warning);">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <b>{{ e.employee_name }} — {{ e.month_label }}</b>
                  <span class="hr-st pending">قيد المراجعة</span>
                </div>
                <div class="obj-box">{{ e.objection?.text }}</div>
                <button class="btn btn-dark btn-sm" style="margin-top:8px;" @click="openObjReply(e)">الرد</button>
              </div>
            </template>
          </div>

               <div>
            <div class="card">
              <h3 style="margin-top:0;">تقويم الغياب — {{ dash?.absence_calendar.month_label }}</h3>
              <div class="cal-week-header">
                <span v-for="d in weekDays" :key="d">{{ d }}</span>
              </div>
              <div class="cal-grid">
                <span v-for="n in firstDayOffset" :key="'e'+n" class="cal-cell empty"></span>
                <span v-for="day in calDays" :key="day.day"
                      class="cal-cell"
                      :class="{
                        today: day.is_today,
                        'has-leave': day.leaves_count > 0,
                        'has-perm': day.permissions_count > 0,
                      }"
                      :title="calTooltip(day)">
                  {{ day.day }}
                </span>
              </div>
              <div class="cal-legend">
                <span class="dot-leave"></span> إجازة
                <span class="dot-perm"></span> استئذان
              </div>
            </div>

            <!-- في إجازة اليوم -->
            <div class="card" style="margin-top:14px;">
              <h3 style="margin-top:0;">في إجازة اليوم</h3>
              <div v-if="dash?.on_leave_today?.length">
                <div v-for="e in dash.on_leave_today" :key="e.employee_id" class="who-row" style="margin-bottom:8px;">
                  <span class="avatar-sm">{{ initials(e.name) }}</span>
                  <div>
                    <div class="n">{{ e.name }}</div>
                    <div class="r">{{ e.leave_type_label }} حتى {{ e.to_date_formatted }}</div>
                  </div>
                </div>
              </div>
              <p v-else class="muted" style="font-size:12.5px;">الجميع على رأس العمل</p>
            </div>
          </div>
        </div>
      </template>

      <!-- ══════ TAB: الموظفون ══════ -->
      <template v-else-if="activeTab === 'emps'">
        <!-- dept filter -->
        <div class="pill-tabs" style="margin-bottom:10px;flex-wrap:wrap;">
          <button class="pill-tab" :class="{ active: !deptFilter }" @click="deptFilter=''; fetchEmployees()">
            كل الأقسام ({{ employees.length }})
          </button>
          <button v-for="d in deptList" :key="d.id"
                  class="pill-tab" :class="{ active: deptFilter === d.slug }"
                  @click="deptFilter = d.slug; fetchEmployees()">
            {{ d.name }} ({{ d.employees_count }})
          </button>
        </div>

        <div class="search-bar" style="margin-bottom:12px;">
          <input v-model="empSearch" placeholder="ابحث باسم الموظف أو المسمى الوظيفي..."
                 @input="debounceFetchEmps" />
          <button v-if="isManager" class="btn btn-dark btn-sm" @click="openAddEmpModal()">+ إضافة موظف</button>
        </div>

        <div v-if="empsLoading" style="text-align:center;padding:30px;color:var(--muted);">جارٍ التحميل...</div>
        <div v-else class="card" style="padding:0;overflow:auto;">
          <table class="hr-table">
            <thead>
              <tr>
                <th>الموظف</th><th>القسم</th><th>تاريخ المباشرة</th><th>مدة الخدمة</th>
                <th>رصيد الإجازات</th><th>آخر تقييم</th><th>الحالة</th><th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in employees" :key="e.id" class="clickable" @click="navigateTo('/supervisor/hremployee/' + e.id)">
                <td>
                  <div class="who-row">
                    <span class="avatar-sm">{{ initials(e.name) }}</span>
                    <div>
                      <div class="n">{{ e.name }}</div>
                      <div class="r">{{ e.job_title || e.role_label }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="e.department" class="dept-chip">{{ e.department.name }}</span>
                  <span v-else class="muted">—</span>
                </td>
                <td>{{ e.hire_date_formatted || '—' }}</td>
                <td>{{ e.service_text || '—' }}</td>
                <td>
                  <div class="bal-row">
                    <b>{{ leaveBalanceValue(e) }}</b>
                    <div class="bal-bar">
                      <i :style="`width:${Math.min(100, Math.round((leaveBalanceNum(e) / (e.annual_leave_days || 21)) * 100))}%`"></i>
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="e.last_evaluation">
                    <b>{{ e.last_evaluation.percentage }}%</b>
                    <span class="muted" style="font-size:11px;"> {{ e.last_evaluation.month_label }}</span>
                  </span>
                  <span v-else class="muted">—</span>
                </td>
                <td>
                  <span :class="e.status === 'on_leave' ? 'hr-st pending' : 'hr-st approved'">{{ e.status_label }}</span>
                </td>
                <td @click.stop>
                  <button class="btn btn-ghost btn-sm" @click.stop="navigateTo('/supervisor/hremployee/' + e.id)">فتح</button>
                </td>
              </tr>
              <tr v-if="!employees.length">
                <td colspan="8"><div class="empty-state"><b>لا توجد نتائج</b></div></td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- ══════ TAB: الطلبات ══════ -->
      <template v-else-if="activeTab === 'reqs'">
        <div class="pill-tabs" style="margin-bottom:12px;flex-wrap:wrap;">
          <button v-for="t in reqTabs" :key="t.key"
                  class="pill-tab" :class="{ active: reqStatus === t.status && reqKind === t.kind }"
                  @click="reqStatus = t.status; reqKind = t.kind; fetchRequests()">
            {{ t.label }}
          </button>
        </div>

        <div v-if="reqsLoading" style="text-align:center;padding:30px;color:var(--muted);">جارٍ التحميل...</div>
        <template v-else>
          <!-- Leaves -->
          <h3 class="sec-title">الإجازات</h3>
          <div v-if="reqLeaves.length">
            <div v-for="l in reqLeaves" :key="l.id" class="req-row card-req">
              <div class="req-ty"><span>{{ l.days }}</span><small>يوم</small></div>
              <div class="req-bd">
                <div class="t">إجازة {{ l.type_label }} — {{ l.employee_name }}</div>
                <div class="m">من {{ l.from_date_formatted }} إلى {{ l.to_date_formatted }}{{ l.reason ? ' · ' + l.reason : '' }}</div>
                <div class="m" v-if="l.decision_note">ملاحظة: {{ l.decision_note }}</div>
              </div>
              <span :class="statusClass(l.status)">{{ l.status_label }}</span>
              <div class="req-ac" v-if="l.status === 'pending' && isManager">
                <button class="btn btn-success btn-sm" @click="quickApproveLeave(l)">اعتماد</button>
                <button class="btn btn-danger btn-sm"  @click="openDecide('leave', l.id, 'rejected')">رفض</button>
              </div>
            </div>
          </div>
          <div v-else class="card" style="margin-bottom:16px;"><div class="empty-state"><b>لا توجد إجازات</b></div></div>

          <!-- Permissions -->
          <h3 class="sec-title" style="margin-top:16px;">الاستئذانات</h3>
          <div v-if="reqPerms.length">
            <div v-for="p in reqPerms" :key="p.id" class="req-row card-req">
              <div class="req-ty perm"><span>{{ p.duration_text }}</span><small>استئذان</small></div>
              <div class="req-bd">
                <div class="t">{{ p.type_label }} — {{ p.employee_name }}</div>
                <div class="m">{{ p.permission_date_formatted }} · {{ p.from_time }} – {{ p.to_time }}{{ p.reason ? ' · ' + p.reason : '' }}</div>
              </div>
              <span :class="statusClass(p.status)">{{ p.status_label }}</span>
              <div class="req-ac" v-if="p.status === 'pending' && isManager">
                <button class="btn btn-success btn-sm" @click="quickApprovePerm(p)">اعتماد</button>
                <button class="btn btn-danger btn-sm"  @click="openDecide('perm', p.id, 'rejected')">رفض</button>
              </div>
            </div>
          </div>
          <div v-else class="card"><div class="empty-state"><b>لا توجد استئذانات</b></div></div>
        </template>
      </template>

      <!-- ══════ TAB: التقييم الشهري ══════ -->
      <template v-else-if="activeTab === 'evals'">
        <div class="card" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding:14px;">
          <div class="month-pick">
            <b>الشهر:</b>
            <input type="month" v-model="evalMonth" @change="fetchEvals()" />
          </div>
          <span class="muted" style="font-size:12.5px;">
            قُيّم {{ evalsTab?.evaluations?.length ?? 0 }} من {{ evalsTab?.employees?.length ?? 0 }} موظف
          </span>
        </div>

        <!-- اعتراضات مفتوحة -->
        <template v-if="evalsTab?.open_objections?.length">
          <h3 class="sec-title">اعتراضات بانتظار الرد</h3>
          <div v-for="e in evalsTab.open_objections" :key="e.id" class="card" style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <b>{{ e.employee_name }} · {{ e.month_label }}</b>
              <span class="hr-st pending">قيد المراجعة</span>
            </div>
            <div class="obj-box">{{ e.objection?.text }}</div>
            <button class="btn btn-dark btn-sm" style="margin-top:8px;" @click="openObjReply(e)">الرد على الاعتراض</button>
          </div>
        </template>

        <!-- بطاقات الموظفين -->
        <div class="eval-grid">
          <div v-for="e in evalsTab?.employees ?? []" :key="e.id"
               class="eval-card" @click="openEvalModal(e)">
            <div class="who-row" style="flex:1;">
              <span class="avatar-sm">{{ initials(e.name) }}</span>
              <div><div class="n">{{ e.name }}</div><div class="r">{{ e.job_title || e.role_label }}</div></div>
            </div>
            <div style="margin-inline-start:auto;text-align:center;">
              <div v-if="getMonthEval(e.id)"
                   :class="gradeClass(getMonthEval(e.id)!.percentage)"
                   style="border-radius:10px;padding:6px 10px;color:#fff;font-weight:800;">
                {{ getMonthEval(e.id)!.percentage }}%
                <small style="display:block;font-size:10px;">{{ gradeLabel(getMonthEval(e.id)!.percentage) }}</small>
              </div>
              <button v-else class="btn btn-dark btn-sm">تقييم</button>
            </div>
          </div>
        </div>
      </template>

      <!-- ══════ TAB: الإعدادات ══════ -->
      <template v-else-if="activeTab === 'settings' && isManager">
        <div class="card" style="max-width:560px;margin-bottom:16px;">
          <h3 style="margin-top:0;">إعدادات الموارد البشرية</h3>
          <div class="field">
            <label>الحد الشهري للاستئذانات (ساعات)</label>
            <input type="number" min="1" max="40" v-model.number="settingsForm.perm_monthly_hours" />
          </div>
          <div v-if="settingsError" class="alert-err">{{ settingsError }}</div>
          <button class="btn btn-dark" style="width:100%;" :disabled="settingsBusy" @click="saveSettings">
            {{ settingsBusy ? 'جارٍ الحفظ...' : 'حفظ' }}
          </button>
        </div>

        <div class="card" style="max-width:560px;">
          <h3 style="margin-top:0;">الأقسام</h3>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            <span v-for="d in settingsDepts" :key="d.id" class="dept-chip">
              {{ d.name }}
              <button v-if="d.employees_count === 0"
                      @click="deleteDept(d.id)"
                      style="border:0;background:none;color:inherit;padding:0 2px;cursor:pointer;font-weight:900;">×</button>
            </span>
          </div>
          <div style="display:flex;gap:8px;">
            <input v-model="newDeptName" placeholder="اسم قسم جديد"
                   style="flex:1;padding:9px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font-family:inherit;" />
            <button class="btn btn-dark btn-sm" :disabled="deptBusy" @click="addDept">+ إضافة</button>
          </div>
        </div>
      </template>

    </template>

    <!-- ══════ MODAL: القرار (approve/reject) ══════ -->
    <div v-if="showDecideModal" class="modal-overlay" @mousedown.self="showDecideModal=false">
      <div class="modal">
        <div class="modal-head">
          <h3>{{ decideModal.action === 'approved' ? 'اعتماد الطلب' : 'رفض الطلب' }}</h3>
          <button class="modal-close" @click="showDecideModal=false">×</button>
        </div>
        <div v-if="decideError" class="alert-err">{{ decideError }}</div>
        <div class="field">
          <label>{{ decideModal.action === 'rejected' ? 'سبب الرفض (إلزامي)' : 'ملاحظة (اختياري)' }}</label>
          <textarea v-model="decideModal.note" rows="3"></textarea>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showDecideModal=false">إلغاء</button>
          <button :class="decideModal.action === 'approved' ? 'btn btn-success' : 'btn btn-danger'"
                  :disabled="decideBusy" @click="confirmDecide">
            {{ decideBusy ? 'جارٍ...' : (decideModal.action === 'approved' ? 'تأكيد الاعتماد' : 'تأكيد الرفض') }}
          </button>
        </div>
      </div>
    </div>

    <!-- ══════ MODAL: التقييم ══════ -->
    <div v-if="showEvalModal" class="modal-overlay" @mousedown.self="showEvalModal=false">
      <div class="modal">
        <div class="modal-head">
          <h3>تقييم {{ evalForm.employee_name }}</h3>
          <button class="modal-close" @click="showEvalModal=false">×</button>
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
          <button class="btn btn-ghost" @click="showEvalModal=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="evalBusy" @click="submitEval">
            {{ evalBusy ? 'جارٍ الحفظ...' : 'اعتماد التقييم' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ══════ MODAL: الرد على الاعتراض ══════ -->
    <div v-if="showObjModal" class="modal-overlay" @mousedown.self="showObjModal=false">
      <div class="modal">
        <div class="modal-head">
          <h3>الرد على اعتراض {{ objModal.employee_name }}</h3>
          <button class="modal-close" @click="showObjModal=false">×</button>
        </div>
        <div v-if="objError" class="alert-err">{{ objError }}</div>
        <div class="obj-box" style="margin-bottom:12px;">{{ objModal.objection_text }}</div>
        <div class="field"><label>الرد</label><textarea v-model="objModal.reply" rows="4"></textarea></div>
        <div class="modal-actions" style="flex-wrap:wrap;">
          <button class="btn btn-ghost" @click="showObjModal=false">إلغاء</button>
          <button class="btn btn-danger" :disabled="objBusy" @click="confirmObjReply('rejected')">رفض الاعتراض</button>
          <button class="btn btn-success" :disabled="objBusy" @click="confirmObjReply('accepted')">قبول وتعديل التقييم</button>
        </div>
      </div>
    </div>

    <!-- ══════ MODAL: ملف الموظف الكامل ══════ -->
    <div v-if="showEmpModal" class="modal-overlay" @mousedown.self="showEmpModal=false">
      <div class="modal" style="max-width:760px;">
        <div class="modal-head">
          <div>
            <h3 style="margin:0;">{{ selectedEmp?.name }}</h3>
            <div class="muted" style="font-size:12px;">{{ selectedEmp?.job_title || selectedEmp?.role_label }} · {{ selectedEmp?.department?.name }}</div>
          </div>
          <button class="modal-close" @click="showEmpModal=false">×</button>
        </div>

        <!-- Tabs -->
        <div class="pill-tabs" style="margin-bottom:14px;width:100%;box-sizing:border-box;">
          <button class="pill-tab" :class="{active:empDetailTab==='file'}"   @click="empDetailTab='file'">البيانات وعقد العمل</button>
          <button class="pill-tab" :class="{active:empDetailTab==='leaves'}" @click="empDetailTab='leaves'">الإجازات</button>
          <button class="pill-tab" :class="{active:empDetailTab==='perms'}"  @click="empDetailTab='perms'">الاستئذانات</button>
          <button class="pill-tab" :class="{active:empDetailTab==='evals'}"  @click="empDetailTab='evals'">التقييمات</button>
        </div>

        <div v-if="empDetailLoading" style="text-align:center;padding:40px;color:var(--muted);">
          <div class="spinner" style="margin:0 auto 10px;"></div>جارٍ التحميل...
        </div>
        <div v-else-if="empDetailError" class="alert-err">{{ empDetailError }}</div>

        <template v-else-if="empDetail">

          <!-- ── البيانات وعقد العمل ── -->
          <template v-if="empDetailTab==='file'">
            <div class="grid-2-col" style="margin-bottom:16px;">
              <!-- بيانات وظيفية -->
              <div class="card" style="padding:14px;">
                <h3 style="margin-top:0;font-size:14px;">البيانات الوظيفية</h3>
                <div class="kv-row"><span>المسمى الوظيفي</span><b>{{ empDetail.employee.job_title || '—' }}</b></div>
                <div class="kv-row"><span>القسم</span><b>{{ empDetail.employee.department?.name || '—' }}</b></div>
                <div class="kv-row"><span>تاريخ المباشرة</span><b>{{ empDetail.employee.hire_date_formatted || '—' }}</b></div>
                <div class="kv-row"><span>مدة الخدمة</span><b>{{ empDetail.employee.service_text || '—' }}</b></div>
                <div class="kv-row"><span>رصيد الإجازات</span>
                  <b style="color:var(--success);">
                    {{ typeof empDetail.leave_balance === 'object'
                      ? (empDetail.leave_balance?.remaining ?? '—')
                      : (empDetail.leave_balance ?? '—') }}
                    يوم
                  </b>
                </div>
                <div class="kv-row"><span>الإجازة السنوية</span><b>{{ empDetail.employee.annual_leave_days || 21 }} يوم</b></div>
                <div class="kv-row"><span>رقم الهوية</span><b>{{ empDetail.employee.national_id || '—' }}</b></div>
                <div class="kv-row"><span>الجوال</span><b>{{ empDetail.employee.phone || '—' }}</b></div>
              </div>
              <!-- عقد العمل -->
              <div class="card" style="padding:14px;">
                <h3 style="margin-top:0;font-size:14px;">عقد العمل</h3>
                <template v-if="empDetail.contract">
                  <div class="kv-row"><span>نوع العقد</span><b>{{ CONTRACT_TYPES[empDetail.contract.contract_type] || empDetail.contract.contract_type || '—' }}</b></div>
                  <div class="kv-row"><span>بداية العقد</span><b>{{ empDetail.contract.contract_start_date || '—' }}</b></div>
                  <div class="kv-row"><span>نهاية العقد</span><b>{{ empDetail.contract.contract_type === 'open' ? 'غير محدد' : (empDetail.contract.contract_end_date || '—') }}</b></div>
                  <div class="kv-row"><span>الراتب الأساسي</span><b>{{ empDetail.contract.basic_salary ? Number(empDetail.contract.basic_salary).toLocaleString('en') + ' ر.س' : '—' }}</b></div>
                  <div class="kv-row"><span>بدل السكن</span><b>{{ empDetail.contract.housing_allowance ? Number(empDetail.contract.housing_allowance).toLocaleString('en') + ' ر.س' : '—' }}</b></div>
                  <div class="kv-row"><span>بدل النقل</span><b>{{ empDetail.contract.transport_allowance ? Number(empDetail.contract.transport_allowance).toLocaleString('en') + ' ر.س' : '—' }}</b></div>
                  <div class="kv-row" style="border-top:1.5px solid var(--line);padding-top:8px;margin-top:4px;">
                    <span>الإجمالي الشهري</span>
                    <b style="color:var(--orange);font-size:15px;">
                      {{ (Number(empDetail.contract.basic_salary||0) + Number(empDetail.contract.housing_allowance||0) + Number(empDetail.contract.transport_allowance||0) + Number(empDetail.contract.other_allowances||0)).toLocaleString('en') }} ر.س
                    </b>
                  </div>
                </template>
                <p v-else class="muted" style="font-size:12.5px;">لم يُرفع عقد العمل بعد</p>
              </div>
            </div>
            <!-- أزرار -->
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" @click="showEmpModal=false; openEvalModal(selectedEmp!)">تقييم الموظف</button>
              <button class="btn btn-ghost btn-sm" @click="empDetailTab='leaves'">الإجازات</button>
              <button class="btn btn-ghost btn-sm" @click="empDetailTab='perms'">الاستئذانات</button>
            </div>
          </template>

          <!-- ── الإجازات ── -->
          <template v-else-if="empDetailTab==='leaves'">
            <div class="modal-actions" style="margin-top:0;margin-bottom:12px;justify-content:flex-start;">
              <button class="btn btn-dark btn-sm" @click="showEmpModal=false; openLeaveModalFor(selectedEmp!)">+ تسجيل إجازة</button>
            </div>
            <div v-if="(empDetail.leaves?.length ?? 0) > 0">
              <div v-for="l in empDetail.leaves" :key="l.id" class="req-row" style="margin-bottom:8px;">
                <div class="req-ty"><span>{{ l.days }}</span><small>يوم</small></div>
                <div class="req-bd">
                  <div class="t">إجازة {{ l.type_label }}</div>
                  <div class="m">{{ l.from_date_formatted }} → {{ l.to_date_formatted }}{{ l.reason ? ' · ' + l.reason : '' }}</div>
                </div>
                <span :class="statusClass(l.status)">{{ l.status_label }}</span>
              </div>
            </div>
            <div v-else class="empty-state"><b>لا توجد إجازات</b></div>
          </template>

          <!-- ── الاستئذانات ── -->
          <template v-else-if="empDetailTab==='perms'">
            <div class="modal-actions" style="margin-top:0;margin-bottom:12px;justify-content:flex-start;">
              <button class="btn btn-dark btn-sm" @click="showEmpModal=false; openPermModalFor(selectedEmp!)">+ تسجيل استئذان</button>
            </div>
            <div v-if="(empDetail.permissions?.length ?? 0) > 0">
              <div v-for="p in empDetail.permissions" :key="p.id" class="req-row" style="margin-bottom:8px;">
                <div class="req-ty perm"><span>{{ p.duration_text }}</span><small>استئذان</small></div>
                <div class="req-bd">
                  <div class="t">{{ p.type_label }}</div>
                  <div class="m">{{ p.permission_date_formatted }} · {{ p.from_time }} – {{ p.to_time }}</div>
                </div>
                <span :class="statusClass(p.status)">{{ p.status_label }}</span>
              </div>
            </div>
            <div v-else class="empty-state"><b>لا توجد استئذانات</b></div>
          </template>

          <!-- ── التقييمات ── -->
          <template v-else-if="empDetailTab==='evals'">
            <div class="modal-actions" style="margin-top:0;margin-bottom:12px;justify-content:flex-start;">
              <button class="btn btn-dark btn-sm" @click="showEmpModal=false; openEvalModal(selectedEmp!)">+ تقييم جديد</button>
            </div>
            <div v-if="(empDetail.evaluations?.length ?? 0) > 0">
              <div v-for="ev in empDetail.evaluations" :key="ev.id"
                   class="req-row" style="margin-bottom:8px;cursor:default;">
                <div :class="gradeClass(ev.percentage)"
                     style="border-radius:10px;padding:8px 12px;color:#fff;font-weight:800;min-width:60px;text-align:center;flex-shrink:0;">
                  {{ ev.percentage }}%
                </div>
                <div class="req-bd">
                  <div class="t">{{ ev.month_label }}</div>
                  <div class="m" v-if="ev.notes">{{ ev.notes }}</div>
                </div>
                <span v-if="ev.objection" :class="ev.objection.status==='open' ? 'hr-st pending' : 'hr-st approved'">
                  {{ ev.objection.status==='open' ? 'اعتراض مفتوح' : 'اعتراض مُغلق' }}
                </span>
              </div>
            </div>
            <div v-else class="empty-state"><b>لا توجد تقييمات</b></div>
          </template>

        </template>
      </div>
    </div>

    <!-- ══════ MODAL: إضافة موظف ══════ -->
    <div v-if="showAddEmpModal" class="modal-overlay" @mousedown.self="showAddEmpModal=false">      <div class="modal">
        <div class="modal-head"><h3>إضافة موظف</h3><button class="modal-close" @click="showAddEmpModal=false">×</button></div>
        <div v-if="addEmpError" class="alert-err">{{ addEmpError }}</div>
        <div class="field">
          <label>القسم</label>
          <select v-model="addEmpForm.department_id">
            <option value="">اختر القسم</option>
            <option v-for="d in settingsDepts" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
        </div>
        <div class="row2">
          <div class="field"><label>الاسم <span class="req">*</span></label><input v-model="addEmpForm.name" /></div>
          <div class="field"><label>المسمى الوظيفي</label><input v-model="addEmpForm.job_title" /></div>
        </div>
        <div class="row2">
          <div class="field"><label>رقم الهوية</label><input v-model="addEmpForm.national_id" inputmode="numeric" /></div>
          <div class="field"><label>الجوال</label><input v-model="addEmpForm.phone" inputmode="tel" /></div>
        </div>
        <div class="row2">
          <div class="field"><label>تاريخ المباشرة</label><input type="date" v-model="addEmpForm.hire_date" /></div>
          <div class="field"><label>الجنسية</label><input v-model="addEmpForm.nationality" /></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showAddEmpModal=false">إلغاء</button>
          <button class="btn btn-primary" :disabled="addEmpBusy" @click="submitAddEmp">
            {{ addEmpBusy ? 'جارٍ الإضافة...' : 'إضافة الموظف' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import {
  useHrApi,
  type HrDashboardData, type HrDepartment, type HrEmployee,
  type HrLeave, type HrPerm, type HrEval, type HrEvalsTab, type HrSettings,
} from '~/composables/useApi'

const showToast         = inject<(m: string) => void>('showToast', () => {})
const supervisorSession = inject<any>('supervisorSession', ref({ id: '', name: '', role: '' }))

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
function isLeave(r: any): r is HrLeave { return 'days' in r || r.kind === 'leave' }
function gradeClass(pct: number) {
  if (pct >= 90) return 'grade-bg g5'; if (pct >= 80) return 'grade-bg g4'
  if (pct >= 70) return 'grade-bg g3'; if (pct >= 60) return 'grade-bg g2'
  return 'grade-bg g1'
}
function gradeLabel(pct: number) {
  if (pct >= 90) return 'ممتاز'; if (pct >= 80) return 'جيد جدًا'
  if (pct >= 70) return 'جيد'; if (pct >= 60) return 'مقبول'; return 'ضعيف'
}
function statusClass(s: string) {
  return { pending: 'hr-st pending', approved: 'hr-st approved', rejected: 'hr-st rejected', cancelled: 'hr-st cancelled' }[s] || 'hr-st pending'
}
const isManager = computed(() => {
  const r = supervisorSession.value?.role || ''
  return ['general_manager', 'general_director', 'supervisor'].includes(r) || r === ''
})

// ── Tabs ──
const activeTab = ref('dash')
const tabs = computed(() => [
  { key: 'dash',     label: 'لوحة الموارد البشرية' },
  { key: 'emps',     label: `الموظفون (${employees.value.length || dash.value?.kpis.active_employees_count || 0})` },
  { key: 'reqs',     label: 'الطلبات', badge: dash.value?.kpis.pending_requests_count || null },
  { key: 'evals',    label: 'التقييم الشهري', badge: dash.value?.kpis.open_objections_count || null },
  ...(isManager.value ? [{ key: 'settings', label: 'الإعدادات' }] : []),
])

// ── current month ──
const currentMonth = ref(monthKey())

// ══════════════════════════════════════════════
// 1. DASHBOARD
// ══════════════════════════════════════════════
const loading = ref(true)
const dash    = ref<HrDashboardData | null>(null)

const calDays = computed(() => dash.value?.absence_calendar.days ?? [])
const weekDays = ['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة']

const firstDayOffset = computed(() => {
  if (!dash.value) return 0
  const [y, m] = dash.value.absence_calendar.month.split('-').map(Number)
  const fd = new Date(y, m - 1, 1).getDay()   // 0=Sun
  return (fd + 1) % 7   // shift so Sat=0
})

function calTooltip(day: typeof calDays.value[0]) {
  return day.absent_employees.map(e => `${e.name} — ${e.kind_label}`).join('\n')
}

async function fetchDashboard() {
  loading.value = true
  try { dash.value = await hrApi.value.dashboard(currentMonth.value) }
  catch (e: any) { showToast(e?.data?.message || 'تعذّر تحميل لوحة الموارد البشرية') }
  loading.value = false
}

// ══════════════════════════════════════════════
// 2. EMPLOYEES
// ══════════════════════════════════════════════
const employees   = ref<HrEmployee[]>([])
const deptList    = ref<HrDepartment[]>([])
const deptFilter  = ref('')
const empSearch   = ref('')
const empsLoading = ref(false)
let empDebounce: ReturnType<typeof setTimeout> | null = null

function debounceFetchEmps() {
  if (empDebounce) clearTimeout(empDebounce)
  empDebounce = setTimeout(fetchEmployees, 400)
}

async function fetchEmployees() {
  empsLoading.value = true
  try {
    const res = await hrApi.value.employees({ department: deptFilter.value, search: empSearch.value, month: currentMonth.value })
    employees.value = res.employees ?? []
    deptList.value  = res.departments ?? []
  } catch { /* silent */ }
  empsLoading.value = false
}

// ══════════════════════════════════════════════
// 3. REQUESTS
// ══════════════════════════════════════════════
const reqLeaves   = ref<HrLeave[]>([])
const reqPerms    = ref<HrPerm[]>([])
const reqStatus   = ref('pending')
const reqKind     = ref('all')
const reqsLoading = ref(false)

const reqTabs = [
  { key: 'pending', label: 'بانتظار الاعتماد', status: 'pending', kind: 'all' },
  { key: 'approved', label: 'المعتمدة', status: 'approved', kind: 'all' },
  { key: 'rejected', label: 'المرفوضة', status: 'rejected', kind: 'all' },
  { key: 'all', label: 'الكل', status: 'all', kind: 'all' },
]

async function fetchRequests() {
  reqsLoading.value = true
  try {
    const res = await hrApi.value.requests({ status: reqStatus.value, kind: reqKind.value })
    const all: any[] = res.requests ?? []
    reqLeaves.value = all.filter(r => isLeave(r)) as HrLeave[]
    reqPerms.value  = all.filter(r => !isLeave(r)) as HrPerm[]
  } catch { /* silent */ }
  reqsLoading.value = false
}

// ══════════════════════════════════════════════
// 4. EVALUATIONS
// ══════════════════════════════════════════════
const evalMonth  = ref(monthKey())
const evalsTab   = ref<HrEvalsTab | null>(null)
const evalsLoading = ref(false)

function getMonthEval(empId: number) {
  return evalsTab.value?.evaluations?.find(e => e.employee_id === empId) ?? null
}

async function fetchEvals() {
  evalsLoading.value = true
  try { evalsTab.value = await hrApi.value.evaluations(evalMonth.value) }
  catch { /* silent */ }
  evalsLoading.value = false
}

// ══════════════════════════════════════════════
// 5. SETTINGS
// ══════════════════════════════════════════════
const settingsDepts  = ref<HrDepartment[]>([])
const settingsForm   = reactive({ perm_monthly_hours: 8 })
const settingsBusy   = ref(false)
const settingsError  = ref('')
const newDeptName    = ref('')
const deptBusy       = ref(false)

async function fetchSettings() {
  try {
    const s = await hrApi.value.settings()
    settingsDepts.value = s.departments ?? []
    settingsForm.perm_monthly_hours = s.perm_monthly_hours ?? 8
  } catch { /* silent */ }
}

async function saveSettings() {
  settingsError.value = ''; settingsBusy.value = true
  try {
    const s = await hrApi.value.updateSettings({ perm_monthly_hours: settingsForm.perm_monthly_hours })
    settingsDepts.value = s.departments ?? []
    showToast('تم حفظ الإعدادات')
  } catch (e: any) { settingsError.value = e?.data?.message || 'تعذّر الحفظ' }
  settingsBusy.value = false
}

async function addDept() {
  const n = newDeptName.value.trim(); if (!n) return
  deptBusy.value = true
  try {
    const d = await hrApi.value.createDept({ name: n })
    settingsDepts.value.push(d); newDeptName.value = ''
    showToast(`تمت إضافة قسم ${n}`)
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر إضافة القسم') }
  deptBusy.value = false
}

async function deleteDept(id: number) {
  if (!confirm('حذف هذا القسم؟')) return
  deptBusy.value = true
  try {
    await hrApi.value.deleteDept(id)
    settingsDepts.value = settingsDepts.value.filter(d => d.id !== id)
    showToast('تم حذف القسم')
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر حذف القسم') }
  deptBusy.value = false
}

// ══════════════════════════════════════════════
// switchTab — lazy load
// ══════════════════════════════════════════════
function switchTab(key: string) {
  activeTab.value = key
  if (key === 'emps' && !employees.value.length) fetchEmployees()
  if (key === 'reqs') fetchRequests()
  if (key === 'evals') fetchEvals()
  if (key === 'settings') fetchSettings()
}

// ══════════════════════════════════════════════
// MODAL: Decide (approve/reject)
// ══════════════════════════════════════════════
const showDecideModal = ref(false)
const decideBusy      = ref(false)
const decideError     = ref('')
const decideModal     = reactive({ kind: 'leave' as 'leave' | 'perm', id: 0, action: 'approved' as 'approved' | 'rejected', note: '' })

function openDecide(kind: 'leave' | 'perm', id: number, action: 'approved' | 'rejected') {
  Object.assign(decideModal, { kind, id, action, note: '' }); decideError.value = ''
  showDecideModal.value = true
}

async function quickApproveLeave(l: HrLeave) {
  try {
    await hrApi.value.approveLeave(l.id, {})
    showToast('تم اعتماد الإجازة')
    fetchDashboard()
    if (activeTab.value === 'reqs') fetchRequests()
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر الاعتماد') }
}
async function quickApprovePerm(p: HrPerm) {
  try {
    await hrApi.value.approvePerm(p.id, {})
    showToast('تم اعتماد الاستئذان')
    fetchDashboard()
    if (activeTab.value === 'reqs') fetchRequests()
  } catch (e: any) { showToast(e?.data?.message || 'تعذّر الاعتماد') }
}

async function confirmDecide() {
  if (decideModal.action === 'rejected' && !decideModal.note.trim()) { decideError.value = 'اكتب سبب الرفض'; return }
  decideBusy.value = true; decideError.value = ''
  try {
    if (decideModal.kind === 'leave') {
      if (decideModal.action === 'approved') await hrApi.value.approveLeave(decideModal.id, { decision_note: decideModal.note })
      else await hrApi.value.rejectLeave(decideModal.id, { decision_note: decideModal.note })
    } else {
      if (decideModal.action === 'approved') await hrApi.value.approvePerm(decideModal.id, { decision_note: decideModal.note })
      else await hrApi.value.rejectPerm(decideModal.id, { decision_note: decideModal.note })
    }
    showToast(decideModal.action === 'approved' ? 'تم اعتماد الطلب' : 'تم رفض الطلب')
    showDecideModal.value = false
    fetchDashboard()
    if (activeTab.value === 'reqs') fetchRequests()
  } catch (e: any) { decideError.value = e?.data?.message || 'حدث خطأ' }
  decideBusy.value = false
}

// ══════════════════════════════════════════════
// MODAL: Evaluation
// ══════════════════════════════════════════════
const showEvalModal = ref(false)
const evalBusy      = ref(false)
const evalError     = ref('')
const evalCriteria  = [
  { key: 'commit',  label: 'الالتزام والانضباط' },
  { key: 'quality', label: 'جودة العمل والدقة' },
  { key: 'prod',    label: 'الإنتاجية وتحقيق المستهدف' },
  { key: 'team',    label: 'التعاون والعمل الجماعي' },
  { key: 'conduct', label: 'السلوك والتعامل مع العملاء' },
]
const evalForm = reactive({ employee_id: 0, employee_name: '', month: monthKey(), scores: {} as Record<string, number>, notes: '' })
const evalTotalPct = computed(() => {
  const vals = evalCriteria.map(c => Number(evalForm.scores[c.key] || 0)).filter(Boolean)
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / (vals.length * 5) * 100) : 0
})

function openEvalModal(e: HrEmployee) {
  evalError.value = ''
  const existing = getMonthEval(e.id)
  Object.assign(evalForm, { employee_id: e.id, employee_name: e.name, month: evalMonth.value, notes: existing?.notes || '', scores: existing ? { ...existing.scores } : {} })
  showEvalModal.value = true
}

async function submitEval() {
  evalError.value = ''
  if (evalCriteria.some(c => !(evalForm.scores[c.key] > 0))) { evalError.value = 'قيّم جميع المعايير'; return }
  evalBusy.value = true
  try {
    await hrApi.value.createEmployeeEval(evalForm.employee_id, { month: evalForm.month, scores: evalForm.scores, notes: evalForm.notes })
    showToast('تم حفظ التقييم')
    showEvalModal.value = false
    fetchEvals()
  } catch (e: any) { evalError.value = e?.data?.message || 'تعذّر حفظ التقييم' }
  evalBusy.value = false
}

// ══════════════════════════════════════════════
// MODAL: Objection Reply
// ══════════════════════════════════════════════
const showObjModal = ref(false)
const objBusy      = ref(false)
const objError     = ref('')
const objModal     = reactive({ eval_id: 0, employee_name: '', objection_text: '', reply: '' })

function openObjReply(e: HrEval) {
  objError.value = ''
  Object.assign(objModal, { eval_id: e.id, employee_name: e.employee_name, objection_text: e.objection?.text || '', reply: '' })
  showObjModal.value = true
}

async function confirmObjReply(action: 'accepted' | 'rejected') {
  if (!objModal.reply.trim()) { showToast('اكتب الرد على الاعتراض'); return }
  objBusy.value = true; objError.value = ''
  try {
    await hrApi.value.replyObjection(objModal.eval_id, { decision: action, reply: objModal.reply.trim() })
    showToast(action === 'accepted' ? 'تم قبول الاعتراض' : 'تم رفض الاعتراض')
    showObjModal.value = false
    fetchDashboard()
    if (activeTab.value === 'evals') fetchEvals()
  } catch (e: any) { objError.value = e?.data?.message || 'تعذّر إرسال الرد' }
  objBusy.value = false
}

// ══════════════════════════════════════════════
// MODAL: Add Employee
// ══════════════════════════════════════════════
const showAddEmpModal = ref(false)
const addEmpBusy      = ref(false)
const addEmpError     = ref('')
const addEmpForm      = reactive({ department_id: '' as number | '', name: '', job_title: '', national_id: '', phone: '', hire_date: '', nationality: '' })

async function openAddEmpModal() {
  addEmpError.value = ''
  if (!settingsDepts.value.length) await fetchSettings()
  Object.assign(addEmpForm, { department_id: settingsDepts.value[0]?.id || '', name: '', job_title: '', national_id: '', phone: '', hire_date: '', nationality: '' })
  showAddEmpModal.value = true
}

async function submitAddEmp() {
  addEmpError.value = ''
  if (!addEmpForm.name.trim()) { addEmpError.value = 'أدخل اسم الموظف'; return }
  if (!addEmpForm.department_id) { addEmpError.value = 'اختر القسم'; return }
  addEmpBusy.value = true
  try {
    await hrApi.value.createEmployee({
      department_id: addEmpForm.department_id, name: addEmpForm.name.trim(),
      job_title: addEmpForm.job_title, national_id: addEmpForm.national_id,
      phone: addEmpForm.phone, hire_date: addEmpForm.hire_date || undefined,
      nationality: addEmpForm.nationality,
    })
    showToast(`تمت إضافة ${addEmpForm.name}`)
    showAddEmpModal.value = false
    fetchEmployees()
  } catch (e: any) {
    const d = e?.data
    addEmpError.value = d?.errors ? Object.values(d.errors).flat().join('، ') : (d?.message || 'تعذّر الإضافة')
  }
  addEmpBusy.value = false
}

// ── leave balance helpers ──
function leaveBalanceNum(e: HrEmployee): number {
  const lb = e.leave_balance as any
  if (lb == null) return 0
  if (typeof lb === 'number') return lb
  if (typeof lb === 'object') return Number(lb.remaining ?? lb.balance ?? lb.accrued ?? 0)
  return Number(lb) || 0
}
function leaveBalanceValue(e: HrEmployee): string {
  const lb = e.leave_balance as any
  if (lb == null) return '—'
  if (typeof lb === 'number') return String(lb)
  if (typeof lb === 'object') {
    const val = lb.remaining ?? lb.balance ?? lb.accrued
    return val != null ? String(Math.round(Number(val) * 10) / 10) : '—'
  }
  return String(Number(lb) || 0)
}

// ══════════════════════════════════════════════
// EMPLOYEE DETAIL MODAL
// ══════════════════════════════════════════════
const showEmpModal    = ref(false)
const selectedEmp     = ref<HrEmployee | null>(null)
const empDetail       = ref<import('~/composables/useApi').HrEmployeeDetail | null>(null)
const empDetailTab    = ref<'file' | 'leaves' | 'perms' | 'evals'>('file')
const empDetailLoading = ref(false)
const empDetailError  = ref('')

async function fetchEmpDetail(id: number) {
  empDetailLoading.value = true; empDetailError.value = ''
  try { empDetail.value = await hrApi.value.showEmployee(id) }
  catch (e: any) { empDetailError.value = e?.data?.message || 'تعذّر تحميل ملف الموظف' }
  empDetailLoading.value = false
}

const CONTRACT_TYPES: Record<string, string> = {
  fixed: 'محدد المدة', open: 'غير محدد المدة', parttime: 'دوام جزئي', probation: 'تحت التجربة',
}

// Employee detail — opens full profile modal
function openEmpDetail(e: HrEmployee) {
  selectedEmp.value = e
  empDetailTab.value = 'file'
  showEmpModal.value = true
  fetchEmpDetail(e.id)
}

// helpers for opening modals from emp detail
function openLeaveModalFor(e: HrEmployee) {
  // reopen emp modal then trigger leave — for now just navigate to reqs tab
  showLeaveModal.value = true
  evalForm.employee_id = e.id; evalForm.employee_name = e.name
}
function openPermModalFor(e: HrEmployee) {
  showPermModal.value = true
  evalForm.employee_id = e.id; evalForm.employee_name = e.name
}

// leave/perm modals (simple quick-add from emp detail)
const showLeaveModal = ref(false)
const showPermModal  = ref(false)

// ── onMounted ──
onMounted(fetchDashboard)
</script>

<style scoped>
/* ══ Page title ══ */
.page-title { display:flex; align-items:baseline; justify-content:space-between; margin-bottom:22px; flex-wrap:wrap; gap:10px; }
.page-title h2 { margin:0; font-size:21px; font-weight:800; color:var(--charcoal); }
.page-title p  { margin:2px 0 0; color:var(--muted); font-size:13px; }

/* ══ KPI rows ══ */
.kpi-row-5 { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; }
.kpi-row-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
@media (max-width:1100px){ .kpi-row-5{grid-template-columns:repeat(3,1fr);} }
@media (max-width:700px) { .kpi-row-5{grid-template-columns:repeat(2,1fr);} .kpi-row-3{grid-template-columns:1fr 1fr;} }
@media (max-width:480px) { .kpi-row-5{grid-template-columns:1fr 1fr;} }

.kpi-card { background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:10px; }
.kpi-right .kpi-val { font-size:22px; font-weight:900; color:var(--charcoal); line-height:1.1; }
.kpi-right .kpi-lbl { font-size:11px; color:var(--muted); font-weight:700; margin-top:3px; }
.kpi-ic { width:42px; height:42px; border-radius:12px; background:var(--orange-tint); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }

/* ══ Dashboard grid ══ */
.dash-grid { display:grid; grid-template-columns:742px 1fr; gap:16px; align-items:start; }
@media (max-width:900px) { .dash-grid{grid-template-columns:1fr;} }
.pending-col { min-height:260px; }

/* ══ Calendar ══ */
.cal-week-header { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; margin-bottom:4px; text-align:center; font-size:11px; font-weight:800; color:var(--muted); }
.cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:3px; }
.cal-cell { aspect-ratio:1; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:600; background:var(--bg); color:var(--ink); position:relative; }
.cal-cell.empty { background:transparent; }
.cal-cell.today { outline:2px solid var(--orange); font-weight:900; color:var(--orange); }
.cal-cell.has-leave::after { content:''; position:absolute; bottom:2px; left:50%; transform:translateX(-50%); width:5px; height:5px; border-radius:50%; background:var(--orange); }
.cal-cell.has-perm::before { content:''; position:absolute; top:2px; right:2px; width:5px; height:5px; border-radius:50%; background:#2D6A8A; }
.cal-legend { display:flex; gap:12px; margin-top:8px; font-size:11px; color:var(--muted); align-items:center; }
.dot-leave { display:inline-block; width:9px; height:9px; border-radius:50%; background:var(--orange); }
.dot-perm  { display:inline-block; width:9px; height:9px; border-radius:50%; background:#2D6A8A; }

/* ══ Who row ══ */
.who-row { display:flex; align-items:center; gap:10px; }
.avatar-sm { width:34px; height:34px; border-radius:10px; background:var(--charcoal); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:13px; flex-shrink:0; }
.n { font-weight:800; color:var(--charcoal); }
.r { font-size:11.5px; color:var(--muted); }

/* ══ Request row ══ */
.req-row { display:flex; gap:12px; align-items:center; flex-wrap:wrap; border:1px solid var(--line); border-radius:12px; padding:12px 14px; margin-bottom:10px; background:var(--surface); }
.card-req { background:var(--surface); }
.req-ty { width:46px; height:46px; border-radius:12px; display:flex; flex-direction:column; align-items:center; justify-content:center; font-weight:800; flex-shrink:0; background:var(--orange-tint); color:var(--orange-dark); font-size:17px; line-height:1; }
.req-ty small { font-size:9.5px; font-weight:700; margin-top:2px; }
.req-ty.perm { background:#E3ECF2; color:#2D6A8A; }
.req-bd { flex:1; min-width:160px; }
.req-bd .t { font-weight:800; color:var(--charcoal); font-size:14px; }
.req-bd .m { font-size:12px; color:var(--muted); margin-top:2px; line-height:1.6; }
.req-ac { display:flex; gap:6px; }

/* ══ Status chips ══ */
.hr-st { display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:800; border-radius:20px; padding:3px 10px; white-space:nowrap; }
.hr-st::before { content:''; width:7px; height:7px; border-radius:50%; background:currentColor; }
.hr-st.pending  { background:var(--warning-tint); color:var(--warning); }
.hr-st.approved { background:var(--success-tint); color:var(--success); }
.hr-st.rejected { background:var(--danger-tint);  color:var(--danger);  }
.hr-st.cancelled{ background:var(--bg);            color:var(--muted);   }

/* ══ Table ══ */
.hr-table { width:100%; border-collapse:separate; border-spacing:0; font-size:13px; }
.hr-table th { text-align:right; font-size:11.5px; color:var(--muted); font-weight:800; padding:10px 12px; border-bottom:1px solid var(--line); background:var(--bg); position:sticky; top:0; }
.hr-table td { padding:11px 12px; border-bottom:1px solid var(--line); vertical-align:middle; }
.hr-table tr:hover td { background:rgba(225,113,47,.04); }
.hr-table tr.clickable { cursor:pointer; }
.bal-row { display:flex; align-items:center; gap:8px; }
.bal-bar { flex:1; min-width:50px; height:7px; border-radius:6px; background:var(--line); overflow:hidden; }
.bal-bar i { display:block; height:100%; background:var(--success); border-radius:6px; }
.dept-chip { background:var(--orange-tint); color:var(--orange-dark); font-size:12px; font-weight:800; border-radius:20px; padding:2px 10px; display:inline-flex; align-items:center; gap:4px; }

/* ══ Eval grid ══ */
.eval-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:12px; }
.eval-card { background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:12px; display:flex; align-items:center; gap:10px; cursor:pointer; transition:.15s; }
.eval-card:hover { border-color:var(--orange); }
.grade-bg { display:inline-flex; flex-direction:column; align-items:center; }
.grade-bg.g5 { background:var(--success); } .grade-bg.g4 { background:#5B8C3A; }
.grade-bg.g3 { background:var(--orange); } .grade-bg.g2 { background:var(--warning); }
.grade-bg.g1 { background:var(--danger); }

/* ══ Objection ══ */
.obj-box { background:var(--bg); border-radius:10px; padding:10px 12px; font-size:13px; line-height:1.7; border-right:3px solid var(--warning); }

/* ══ Criteria / Stars ══ */
.crit-row { display:grid; grid-template-columns:180px 1fr 36px; gap:10px; align-items:center; font-size:12.5px; margin:6px 0; }
.crit-lbl { color:var(--charcoal); font-weight:700; }
.stars { display:flex; gap:4px; direction:ltr; justify-content:flex-end; }
.stars button { border:0; background:none; font-size:22px; line-height:1; color:var(--line); padding:0 1px; cursor:pointer; }
.stars button.on { color:var(--orange); }

/* ══ Month pick ══ */
.month-pick { display:flex; align-items:center; gap:8px; }
.month-pick input { padding:8px 10px; border-radius:10px; border:1.5px solid var(--line); background:var(--surface); color:var(--ink); font-family:inherit; }
.sec-title { margin:0 0 10px; font-size:14px; font-weight:800; color:var(--charcoal); }

/* ══ Employee detail grid ══ */
.grid-2-col { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
@media (max-width:600px) { .grid-2-col { grid-template-columns:1fr; } }

/* ══ KV row ══ */
.kv-row { display:flex; justify-content:space-between; align-items:baseline; padding:7px 0; border-bottom:1px dashed var(--line); font-size:13px; }
.kv-row:last-child { border-bottom:0; }
.kv-row span { color:var(--muted); font-weight:600; }
.kv-row b { font-weight:800; color:var(--charcoal); text-align:left; max-width:60%; }
.card { background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:20px; }
.card h3 { margin:0 0 14px; font-size:15px; font-weight:800; color:var(--charcoal); }
.muted { color:var(--muted); }
.hint  { font-size:11.5px; color:var(--muted); margin-top:5px; }
.req   { color:var(--danger); font-weight:900; }
.field { margin-bottom:14px; }
.field label { display:block; font-size:13px; color:var(--muted); margin-bottom:6px; font-weight:700; }
.field input, .field select, .field textarea { width:100%; padding:11px 13px; border-radius:10px; border:1.5px solid var(--line); background:var(--bg); color:var(--ink); outline:none; transition:.15s; font-family:inherit; font-size:15px; box-sizing:border-box; }
.field input:focus, .field select:focus, .field textarea:focus { border-color:var(--orange); background:var(--surface); }
.field textarea { resize:vertical; min-height:70px; }
.row2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
@media (max-width:520px){ .row2{grid-template-columns:1fr;} }
.btn { border:none; border-radius:10px; padding:12px 18px; font-weight:800; font-size:14.5px; display:inline-flex; align-items:center; justify-content:center; gap:8px; transition:.15s; cursor:pointer; font-family:inherit; }
.btn-primary { background:var(--orange); color:#fff; }
.btn-primary:hover { background:var(--orange-dark); }
.btn-ghost { background:transparent; color:var(--charcoal); border:1.5px solid var(--line); }
.btn-ghost:hover { border-color:var(--charcoal); }
.btn-dark { background:var(--charcoal); color:#fff; }
.btn-success { background:var(--success-tint); color:var(--success); }
.btn-danger  { background:var(--danger-tint);  color:var(--danger);  }
.btn-sm { padding:7px 12px; font-size:12.5px; border-radius:8px; }
.btn:disabled { opacity:.6; cursor:not-allowed; }
.pill-tabs { display:flex; gap:6px; background:var(--bg); padding:4px; border-radius:10px; margin-bottom:16px; width:fit-content; max-width:100%; flex-wrap:wrap; }
.pill-tab { border:none; background:transparent; padding:8px 16px; border-radius:8px; font-weight:700; font-size:13px; color:var(--muted); cursor:pointer; display:flex; align-items:center; gap:4px; font-family:inherit; }
.pill-tab.active { background:#fff; color:var(--charcoal); box-shadow:0 1px 3px rgba(0,0,0,.08); }
.nav-badge { background:var(--danger); color:#fff; font-size:10.5px; font-weight:800; border-radius:20px; padding:1px 7px; }
.modal-overlay { position:fixed; inset:0; background:rgba(46,43,39,.5); display:flex; align-items:center; justify-content:center; z-index:100; padding:20px; }
.modal { background:var(--surface); border-radius:16px; padding:26px; width:100%; max-width:520px; max-height:88vh; overflow:auto; }
.modal-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; }
.modal-head h3 { margin:0; font-size:17px; font-weight:800; }
.modal-close { background:var(--bg); border:none; width:30px; height:30px; border-radius:50%; font-size:16px; color:var(--muted); cursor:pointer; }
.modal-actions { display:flex; gap:10px; margin-top:18px; justify-content:flex-end; }
.alert-err { background:var(--danger-tint); color:var(--danger); border-radius:9px; padding:10px 12px; font-size:13px; font-weight:700; margin-bottom:14px; }
.empty-state { text-align:center; padding:40px 20px; color:var(--muted); }
.empty-state b { display:block; color:var(--charcoal); font-size:14.5px; margin-bottom:4px; }
.search-bar { display:flex; gap:8px; flex-wrap:wrap; }
.search-bar input { flex:1; min-width:200px; padding:11px 15px; border-radius:10px; border:1.5px solid var(--line); background:var(--surface); color:var(--ink); outline:none; font-weight:600; font-family:inherit; font-size:14px; }
.search-bar input:focus { border-color:var(--orange); }
.spinner { width:34px; height:34px; border-radius:50%; border:3px solid var(--line); border-top-color:var(--orange); animation:spin .8s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
</style>
