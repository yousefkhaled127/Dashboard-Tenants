/// useapi.ts 
// ============================================================
// useApi — API client موحّد لكل الـ endpoints (v2)
// يعتمد على token في cookie + base URL من runtimeConfig
// ============================================================

// ==================== AUTH TYPES ====================
export interface Role { value: string; label: string }

export interface UserByType {
  id: number
  value: number
  name: string
  username: string
  type: string
  type_label: string
  type_description?: string
  display_name?: string
  name_with_type?: string
  label?: string
  national_id?: string   // رقم الهوية — يُرسَل من الـ API لحساب المالك
  phone?: string
}

export interface AuthUser {
  id: number
  name: string
  username: string
  email?: string
  phone?: string
  type: string
  type_label: string
  is_active?: boolean
}

export interface LoginResponse {
  token: string
  token_type: string
  user: AuthUser
}

// ==================== SHARED REFS ====================
export interface CollectorRef { id: number; name: string }
export interface OwnerRef { id: number; name: string }

// ==================== TENANT TYPES ====================
export interface TenantListItem {
  id: number
  user_id?: number
  tenant_number: string
  name: string
  phone: string
  property_unit: string
  due_date: string
  due_date_formatted: string
  monthly_target: number
  paid_amount: number
  remaining_amount: number
  collector: CollectorRef
  owner: OwnerRef
  status: string
  status_label: string
}

export interface TenantInfo {
  id: number
  user_id?: number
  name: string
  tenant_number: string
  phone: string
  property_unit: string
  due_date: string
  due_date_formatted: string
  monthly_target: number
  collector: CollectorRef
  owner: OwnerRef
  national_id?: string
  birth_date?: string
  notes?: string
  status?: string
}

export interface MonthTarget {
  period: string
  target_amount: number
  collected_amount: number
  remaining_amount: number
  percentage: number
  due_date?: string
  due_date_formatted?: string
}

export interface PaymentLedgerItem {
  id: number
  payment_date: string
  payment_date_formatted: string
  payment_method: string
  receipt_number: string | null
  amount: number
  period: string
  status: string
  status_label: string
  notes?: string
}

export interface PromiseItem {
  id: number
  promise_date: string
  promise_date_formatted: string
  note: string
  status: string
  created_by?: CollectorRef
  created_at?: string
}

export interface NoteItem {
  id: number
  content: string
  author_name: string
  author_role: string
  created_at: string
  created_at_time: string
}

export interface TenantDetail {
  tenant_info: TenantInfo
  current_month_target: MonthTarget
  payments_ledger: PaymentLedgerItem[]
  promises: PromiseItem[]
  notes_list: NoteItem[]
}

// ==================== PAYMENT TYPES ====================
export interface PaymentApprovalItem {
  id: number
  tenant: { id: number; tenant_number: string; property_unit: string; name: string; phone: string }
  payment_date: string
  payment_date_formatted: string
  payment_method: string
  receipt_number: string | null
  amount: number
  period: string
  status: string
  status_label: string
  collector?: CollectorRef
  rejection_reason?: string
  notes?: string
  attachment_url?: string | null
}

export interface PaymentApprovalTabs {
  active_tab: string
  pending_count: number
  all_count: number
  approved_count: number
  rejected_count: number
}

export interface OwnerPaymentItem {
  id: number
  owner: OwnerRef
  tenant: { id: number; tenant_number: string; property_unit: string; name: string; phone: string }
  collector?: CollectorRef
  payment_method: string
  receipt_number: string | null
  amount: number
  period: string
  payment_date: string
  payment_date_formatted: string
  status: string
  status_label: string
  notes?: string
  notes_list?: OwnerPaymentNote[]
  attachment_url?: string | null
}

export interface CollectorPaymentItem {
  id: number
  tenant: { id: number; tenant_number: string; property_unit: string; name: string; phone: string }
  payment_date: string
  payment_date_formatted: string
  payment_method: string
  receipt_number: string | null
  attachment_path: string | null
  attachment_url: string | null
  amount: number
  period: string
  status: string
  status_label: string
  notes?: string
}

export interface ImportResult {
  total: number
  imported: number
  updated: number
  failed: number
  errors: string[]
}

// ==================== USER MANAGEMENT TYPES ====================
export interface SupervisorUser {
  id: number
  name: string
  username: string
  email?: string
  phone?: string
  national_id?: string
  type: string
  type_label: string
  type_description?: string
  is_active: boolean
  is_current_user?: boolean
  tenants_count?: number | null
  collected_this_month?: number | null
  target_this_month?: number | null
  properties_count?: number | null
  created_at?: string
}

export interface CollectorUser {
  id: number
  name: string
  username: string
  email?: string
  phone?: string
  national_id?: string
  type: string
  type_label: string
  type_description?: string
  is_active: boolean
  tenants_count?: number
  collected_this_month?: number
  target_this_month?: number
  created_at?: string
}

export interface OwnerUser {
  id: number
  name: string
  username: string
  email?: string
  phone?: string
  national_id?: string
  type: string
  type_label: string
  type_description?: string
  is_active: boolean
  properties_count?: number
  tenants_count?: number
  created_at?: string
}

export interface UserTypeInfo {
  value: string
  label: string
  description: string
}

export interface UserStatistics {
  all_count: number
  active_count: number
  inactive_count: number
  general_manager_count?: number
  real_estate_count?: number
  collection_count?: number
  maintenance_count?: number
}

export interface TabsCounts {
  supervisors: number
  collectors: number
  owners: number
}

// ==================== NOTICE TYPES ====================
export interface NoticeRequest {
  id: number
  tenant: {
    id: number
    name: string
    phone: string
    tenant_number: string
    property_unit: string
    monthly_target?: number
    paid_amount?: number
    remaining_amount?: number
  }
  collector: CollectorRef
  reason: string
  status: string
  status_label: string
  notice_content?: string | null
  notice_file_url?: string | null
  delivery_proof_url?: string | null
  created_at?: string
  contract_end_date?: string | null
  amount_due?: number | string | null
}

export interface NoticeStatistics {
  new_requests_count: number
  pending_approval_count: number
  all_count: number
}

// ==================== OWNER TYPES ====================
export interface OwnerKpis {
  collected_this_month: number
  target_this_month: number
  collection_percentage: number
  total_collected_all_time: number
  total_units_count: number
}

export interface OwnerMonthlyProgress {
  target: number
  collected: number
  remaining: number
  percentage: number
  label: string
}

export interface OwnerAssignedCollector {
  id: number
  name: string
  units_count: number
  target_amount: number
  collected_amount: number
  percentage: number
}

export interface OwnerChartMonth {
  period: string
  month_label: string
  collected_amount: number
}

export interface OwnerOverviewData {
  period: string
  period_formatted: string
  kpis: OwnerKpis
  monthly_progress: OwnerMonthlyProgress
  assigned_collectors: OwnerAssignedCollector[]
  chart_last_6_months: OwnerChartMonth[]
}

export interface OwnerPaymentStats {
  total_count: number
  total_amount: number
  approved_amount: number
  pending_amount: number
}

export interface OwnerPaymentNote {
  id: number
  payment_id?: number
  content: string
  author_name: string
  author_role: string
  created_at: string
  created_at_time: string
}

export interface OwnerPropertySummary {
  name: string
  units_count: number
  total_monthly_target: number
  total_collected: number
  collection_percentage: number
}

export interface OwnerPropertyTenant {
  id: number
  property_unit: string
  tenant_name: string
  tenant_phone: string
  collector_name: string
  monthly_target: number
  paid_amount: number
  remaining_amount: number
  status: string
  status_label: string
}

export interface OwnerPropertiesStats {
  total_units: number
  total_target: number
  total_collected: number
  collection_percentage: number
}

export interface OwnerPropertiesData {
  period: string
  period_formatted: string
  has_properties: boolean
  properties: OwnerPropertySummary[]
  tenants: OwnerPropertyTenant[]
  statistics: OwnerPropertiesStats
}

// ==================== ALERT TYPES ====================
export interface AlertItem {
  id: number
  alert_status: 'due' | 'soon'
  alert_status_label: string
  diff_days: number
  tenant: {
    id: number
    name: string
    tenant_number: string
    property_unit: string
    phone: string
  }
  promise: {
    id: number
    date: string
    date_formatted: string
    note: string
    status: string
  }
}

// ==================== PAGINATION ====================
interface Pagination {
  total: number
  per_page: number
  current_page: number
  last_page: number
}

// ==================== COMPOSABLE ====================
export function useApi() {
  const config = useRuntimeConfig()
  const base = config.public.apiBase
  const token = useCookie<string>('tahsilat-token', {
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
  })

  /** Low-level request wrapper — unwraps `{ success, message, data }` */
  async function req<T = any>(url: string, opts: Record<string, any> = {}): Promise<T> {
    const res = await $fetch<{ success: boolean; message: string; data: T }>(base + url, {
      ...opts,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...opts.headers,
      },
    })
    return res.data
  }

  // ---------- AUTH ----------
  const auth = {
    roles: () => req<Role[]>('/auth/roles'),

    usersByType: (type: string) =>
      req<UserByType[]>(`/auth/users-by-type?type=${type}`),

    /** v2: body uses user_id (number) + device_name */
    login: (body: { user_id: number; password: string; type: string; device_name?: string }) =>
      req<LoginResponse>('/auth/login', {
        method: 'POST',
        body: { device_name: 'web', ...body },
      }),

    /** owner login برقم الهوية أو الجوال أو البريد مباشرة */
    loginOwner: (body: { login: string; password: string }) =>
      req<LoginResponse>('/auth/login', {
        method: 'POST',
        body: { device_name: 'web', type: 'owner', ...body },
      }),

    me: () => req<AuthUser>('/auth/me'),
    logout: () => req('/auth/logout', { method: 'POST' }),

    /** تغيير كلمة المرور — يتطلب token سارٍ */
    changePassword: (body: { current_password: string; password: string; password_confirmation: string }) =>
      req('/auth/password/update', { method: 'POST', body }),
  }

  // ---------- GENERAL MANAGER (supervisor module — v2 prefix) ----------
  const manager = {
    // Tenants
    tenants: (params: { search?: string; collector_id?: number; period?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search)       q.set('search', params.search)
      if (params.collector_id) q.set('collector_id', String(params.collector_id))
      if (params.period)       q.set('period', params.period)
      if (params.page)         q.set('page', String(params.page))
      return req<{ tenants: TenantListItem[]; pagination: Pagination; period: string }>(`/general-manager/tenants?${q}`)
    },
    showTenant: (id: number, period?: string) =>
      req<TenantDetail>(`/general-manager/tenants/${id}${period ? `?period=${period}` : ''}`),
    createTenant: (body: Record<string, any>) =>
      req<TenantDetail>('/general-manager/tenants', { method: 'POST', body }),
    updateTenant: (id: number, body: Record<string, any>) =>
      req<TenantInfo>(`/general-manager/tenants/${id}`, { method: 'PUT', body }),
    getDeletionCode: (supervisorId: number) =>
      req<{ supervisor: any; is_configured: boolean; is_active: boolean; code: string | null; updated_at: string }>(
        `/general-manager/supervisors/${supervisorId}/deletion-code`
      ),
    setDeletionCode: (supervisorId: number, body: { code?: string; generate?: boolean; is_active?: boolean }) =>
      req<{ supervisor: any; is_configured: boolean; is_active: boolean; code: string | null; updated_at: string }>(
        `/general-manager/supervisors/${supervisorId}/deletion-code`,
        { method: 'POST', body }
      ),
    deleteDeletionCode: (supervisorId: number) =>
      req(`/general-manager/supervisors/${supervisorId}/deletion-code`, { method: 'DELETE' }),
    deleteTenant: (id: number, body?: { deletion_code?: string }) => {
      const headers: Record<string, string> = {}
      if (body?.deletion_code) {
        headers['X-Deletion-Code'] = body.deletion_code
      }
      return req(`/general-manager/tenants/${id}`, {
        method: 'DELETE',
        headers,
        // أرسل الكود في الـ body أيضاً لأن بعض السيرفرات تتجاهل headers في DELETE
        body: body?.deletion_code ? { deletion_code: body.deletion_code } : undefined,
      })
    },
    bulkDeleteTenants: (body: { tenant_ids: number[]; deletion_code?: string }) =>
      req<{ deleted_count: number; deleted_ids: number[] }>(
        '/general-manager/tenants/bulk-delete',
        { method: 'POST', body }
      ),
    addPromise: (id: number, body: { promise_date: string; note: string }) =>
      req<PromiseItem>(`/general-manager/tenants/${id}/promises`, { method: 'POST', body }),
    deletePromise: (tenantId: number, promiseId: number) =>
      req(`/general-manager/tenants/${tenantId}/promises/${promiseId}`, { method: 'DELETE' }),
    addNote: (id: number, body: { content: string }) =>
      req<NoteItem>(`/general-manager/tenants/${id}/notes`, { method: 'POST', body }),
    deleteNote: (tenantId: number, noteId: number) =>
      req(`/general-manager/tenants/${tenantId}/notes/${noteId}`, { method: 'DELETE' }),
    addPayment: (id: number, body: Record<string, any>) =>
      req<PaymentLedgerItem>(`/general-manager/tenants/${id}/payments`, { method: 'POST', body }),
    deletePayment: (tenantId: number, paymentId: number) =>
      req(`/general-manager/tenants/${tenantId}/payments/${paymentId}`, { method: 'DELETE' }),

    // Excel import
    importTemplate: () => `${base}/general-manager/tenants/import/template`,
    importExcel: (formData: FormData) =>
      req<ImportResult>('/general-manager/tenants/import', { method: 'POST', body: formData }),

    // Payment approvals
    approvals: (params: { tab?: string; search?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.tab)    q.set('tab', params.tab)
      if (params.search) q.set('search', params.search)
      if (params.page)   q.set('page', String(params.page))
      return req<{ payments: PaymentApprovalItem[]; pagination: Pagination; tabs: PaymentApprovalTabs }>(`/general-manager/payments/approvals?${q}`)
    },
    showApproval: (id: number) =>
      req<PaymentApprovalItem>(`/general-manager/payments/approvals/${id}`),
    approvePayment: (id: number) =>
      req(`/general-manager/payments/approvals/${id}/approve`, { method: 'POST' }),
    rejectPayment: (id: number, body: { rejection_reason: string }) =>
      req(`/general-manager/payments/approvals/${id}/reject`, { method: 'POST', body }),
    editPayment: (id: number, body: Record<string, any>) =>
      req(`/general-manager/payments/approvals/${id}`, { method: 'PUT', body }),
    deleteApproval: (id: number) =>
      req(`/general-manager/payments/approvals/${id}`, { method: 'DELETE' }),

    // Owner payments
    ownerPayments: (params: { search?: string; owner_id?: number; period?: string; status?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search)   q.set('search', params.search)
      if (params.owner_id) q.set('owner_id', String(params.owner_id))
      if (params.period)   q.set('period', params.period)
      if (params.status)   q.set('status', params.status)
      if (params.page)     q.set('page', String(params.page))
      return req<{ payments: OwnerPaymentItem[]; pagination: Pagination; statistics: any }>(`/general-manager/owner-payments?${q}`)
    },
    updateOwnerPaymentNotes: (id: number, body: { notes: string }) =>
      req(`/general-manager/owner-payments/${id}/notes`, { method: 'PUT', body }),

    // Notice requests (new v2 endpoint)
    noticeRequests: (params: { tab?: string; search?: string; collector_id?: number; page?: number } = {}, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') => {
      const q = new URLSearchParams()
      if (params.tab)          q.set('tab', params.tab)
      if (params.search)       q.set('search', params.search)
      if (params.collector_id) q.set('collector_id', String(params.collector_id))
      if (params.page)         q.set('page', String(params.page))
      return req<{ requests: NoticeRequest[]; pagination: Pagination; statistics: NoticeStatistics }>(`/${role}/notice-requests?${q}`)
    },
    showNoticeRequest: (id: number, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<NoticeRequest>(`/${role}/notice-requests/${id}`),
    issueNotice: (id: number, formData: FormData, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<NoticeRequest>(`/${role}/notice-requests/${id}/issue`, { method: 'POST', body: formData }),
    approveNoticeDelivery: (id: number, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<NoticeRequest>(`/${role}/notice-requests/${id}/approve-delivery`, { method: 'POST' }),
    rejectNoticeRequest: (id: number, body: { rejection_reason: string }, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<NoticeRequest>(`/${role}/notice-requests/${id}/reject`, { method: 'POST', body }),

    // ─── Maintenance Works (General Manager / Maintenance Supervisor) ────
    maintenanceWorks: (params: { tab?: string; search?: string } = {}, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') => {
      const q = new URLSearchParams()
      if (params.tab)    q.set('tab', params.tab)
      if (params.search) q.set('search', params.search)
      return req<{
        works: any[]; pagination: any
        tabs: { active_tab: string; all_count: number; pending_count: number; approved_count: number; rejected_count: number; rated_count: number }
      }>(`/${role}/maintenance-works?${q}`)
    },
    createMaintenanceWork: (formData: FormData, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<any>(`/${role}/maintenance-works`, { method: 'POST', body: formData }),
    showMaintenanceWork: (id: number, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<any>(`/${role}/maintenance-works/${id}`),
    updateMaintenanceWork: (id: number, body: Record<string, any>, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req<any>(`/${role}/maintenance-works/${id}`, { method: 'PUT', body }),
    deleteMaintenanceWork: (id: number, role: 'general-manager' | 'maintenance-supervisor' = 'general-manager') =>
      req(`/${role}/maintenance-works/${id}`, { method: 'DELETE' }),

    // ─── Properties & Contracts ───────────────────────────────
    properties: (params: { search?: string; owner_id?: number; period?: string } = {}, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') => {
      const q = new URLSearchParams()
      if (params.search)   q.set('search', params.search)
      if (params.owner_id) q.set('owner_id', String(params.owner_id))
      if (params.period)   q.set('period', params.period)
      return req<PropertyListResponse>(`/${role}/properties?${q}`)
    },
    showProperty: (id: number, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<PropertyDetailResponse>(`/${role}/properties/${id}`),
    createProperty: (body: { owner_id: number; name: string; location?: string }, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<PropertyItem>(`/${role}/properties`, { method: 'POST', body }),
    updateProperty: (id: number, body: { owner_id?: number; name?: string; location?: string }, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<PropertyItem>(`/${role}/properties/${id}`, { method: 'PUT', body }),
    deleteProperty: (id: number, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req(`/${role}/properties/${id}`, { method: 'DELETE' }),

    // Contract operations
    contractOptions: (propertyId: number, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<ContractOptionsResponse>(`/${role}/properties/${propertyId}/contracts/options`),
    createContract: (propertyId: number, body: ContractCreateBody, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<ContractItem>(`/${role}/properties/${propertyId}/contracts`, { method: 'POST', body }),
    updateContract: (propertyId: number, contractId: number, body: Record<string, any>, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<ContractItem>(`/${role}/properties/${propertyId}/contracts/${contractId}`, { method: 'PUT', body }),
    terminateContract: (propertyId: number, contractId: number, body: { closure_reason: string }, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<ContractItem>(`/${role}/properties/${propertyId}/contracts/${contractId}/terminate`, { method: 'POST', body }),
    renewContract: (propertyId: number, contractId: number, body: ContractRenewBody, role: 'general-manager' | 'real-estate-supervisor' = 'general-manager') =>
      req<ContractItem>(`/${role}/properties/${propertyId}/contracts/${contractId}/renew`, { method: 'POST', body }),

    // User management — Supervisors
    supervisors: (params: { search?: string; type?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.search) q.set('search', params.search)
      if (params.type)   q.set('type', params.type)
      return req<{ supervisors: SupervisorUser[]; statistics: UserStatistics; types: UserTypeInfo[] }>(`/general-manager/supervisors?${q}`)
    },
    showSupervisor: (id: number) =>
      req<SupervisorUser>(`/general-manager/supervisors/${id}`),
    createSupervisor: (body: { name: string; type: string; phone?: string; password: string }) =>
      req<SupervisorUser>('/general-manager/supervisors', { method: 'POST', body }),
    updateSupervisor: (id: number, body: Record<string, any>) =>
      req<SupervisorUser>(`/general-manager/supervisors/${id}`, { method: 'PUT', body }),
    toggleSupervisor: (id: number) =>
      req<SupervisorUser>(`/general-manager/supervisors/${id}/toggle-status`, { method: 'POST' }),
    deleteSupervisor: (id: number) =>
      req(`/general-manager/supervisors/${id}`, { method: 'DELETE' }),

    // User management — Collectors
    collectors: (params: { search?: string; is_active?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.search)    q.set('search', params.search)
      if (params.is_active) q.set('is_active', params.is_active)
      return req<{ collectors: CollectorUser[]; statistics: UserStatistics; tabs_counts: TabsCounts }>(`/general-manager/collectors?${q}`)
    },
    showCollector: (id: number) =>
      req<CollectorUser>(`/general-manager/collectors/${id}`),
    createCollector: (body: { name: string; phone?: string; password: string }) =>
      req<CollectorUser>('/general-manager/collectors', { method: 'POST', body }),
    updateCollector: (id: number, body: Record<string, any>) =>
      req<CollectorUser>(`/general-manager/collectors/${id}`, { method: 'PUT', body }),
    toggleCollector: (id: number) =>
      req<CollectorUser>(`/general-manager/collectors/${id}/toggle-status`, { method: 'PATCH' }),
    deleteCollector: (id: number) =>
      req(`/general-manager/collectors/${id}`, { method: 'DELETE' }),

    // User management — Owners
    owners: (params: { search?: string; is_active?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.search)    q.set('search', params.search)
      if (params.is_active) q.set('is_active', params.is_active)
      return req<{ owners: OwnerUser[]; statistics: UserStatistics; tabs_counts: TabsCounts }>(`/general-manager/owners?${q}`)
    },
    showOwner: (id: number) =>
      req<OwnerUser>(`/general-manager/owners/${id}`),
    createOwner: (body: { name: string; national_id: string; phone?: string; password: string }) =>
      req<OwnerUser>('/general-manager/owners', { method: 'POST', body }),
    updateOwner: (id: number, body: Record<string, any>) =>
      req<OwnerUser>(`/general-manager/owners/${id}`, { method: 'PUT', body }),
    toggleOwner: (id: number) =>
      req<OwnerUser>(`/general-manager/owners/${id}/toggle-status`, { method: 'PATCH' }),
    deleteOwner: (id: number) =>
      req(`/general-manager/owners/${id}`, { method: 'DELETE' }),
  }

  // ---------- COLLECTOR ----------
  const collector = {
    tenants: (params: { search?: string; period?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search) q.set('search', params.search)
      if (params.period) q.set('period', params.period)
      if (params.page)   q.set('page', String(params.page))
      return req<{ tenants: TenantListItem[]; pagination: Pagination; period: string }>(`/collector/tenants?${q}`)
    },
    showTenant: (id: number, period?: string) =>
      req<TenantDetail>(`/collector/tenants/${id}${period ? `?period=${period}` : ''}`),
    addPromise: (id: number, body: { promise_date: string; note: string }) =>
      req<PromiseItem>(`/collector/tenants/${id}/promises`, { method: 'POST', body }),
    addNote: (id: number, body: { content: string }) =>
      req<NoteItem>(`/collector/tenants/${id}/notes`, { method: 'POST', body }),
    addPaymentForTenant: (id: number, formData: FormData) =>
      req<PaymentLedgerItem>(`/collector/tenants/${id}/payments`, { method: 'POST', body: formData }),
    payments: (params: { search?: string; period?: string; status?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search) q.set('search', params.search)
      if (params.period) q.set('period', params.period)
      if (params.status) q.set('status', params.status)
      if (params.page)   q.set('page', String(params.page))
      return req<{ payments: CollectorPaymentItem[]; pagination: Pagination; statistics: any }>(`/collector/payments?${q}`)
    },
    showPayment: (id: number) =>
      req<CollectorPaymentItem>(`/collector/payments/${id}`),
    createPayment: (formData: FormData) =>
      req<CollectorPaymentItem>('/collector/payments', { method: 'POST', body: formData }),

    // Notice requests (new v2)
    noticeRequests: (params: { search?: string; status?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search) q.set('search', params.search)
      if (params.status) q.set('status', params.status)
      if (params.page)   q.set('page', String(params.page))
      return req<{ requests: NoticeRequest[]; pagination: Pagination; statistics: any }>(`/collector/notice-requests?${q}`)
    },
    showNoticeRequest: (id: number) =>
      req<NoticeRequest>(`/collector/notice-requests/${id}`),
    createNoticeRequest: (body: { tenant_id: number; reason: string }) =>
      req<NoticeRequest>('/collector/notice-requests', { method: 'POST', body }),
    submitDeliveryProof: (id: number, formData: FormData) =>
      req<NoticeRequest>(`/collector/notice-requests/${id}/delivery-proof`, { method: 'POST', body: formData }),

    // Alerts — مواعيد السداد الفائتة والقريبة
    alerts: () =>
      req<{
        alerts: AlertItem[]
        counts: { total: number; due_count: number; soon_count: number }
      }>('/collector/alerts'),
  }

  // ---------- OWNER ----------
  const owner = {
    overview: (period?: string) =>
      req<OwnerOverviewData>(`/owner/overview${period ? `?period=${period}` : ''}`),
    payments: (params: { search?: string; period?: string; status?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search) q.set('search', params.search)
      if (params.period) q.set('period', params.period)
      if (params.status) q.set('status', params.status)
      if (params.page)   q.set('page', String(params.page))
      return req<{ payments: OwnerPaymentItem[]; pagination: Pagination; statistics: OwnerPaymentStats }>(`/owner/payments?${q}`)
    },
    showPayment: (id: number) =>
      req<OwnerPaymentItem>(`/owner/payments/${id}`),
    getPaymentNotes: (id: number) =>
      req<{ payment: { id: number; property_unit: string; amount: number; period: string }; notes: OwnerPaymentNote[] }>(`/owner/payments/${id}/notes`),
    addPaymentNote: (id: number, body: { content: string }) =>
      req<OwnerPaymentNote>(`/owner/payments/${id}/notes`, { method: 'POST', body }),
    properties: (period?: string) =>
      req<OwnerPropertiesData>(`/owner/properties${period ? `?period=${period}` : ''}`),

    // ── أعمال الصيانة ──────────────────────────────────────────
    maintenanceWorks: (params: { tab?: string; search?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.tab)    q.set('tab', params.tab)
      if (params.search) q.set('search', params.search)
      return req<{
        pending_list: any[]; history_list: any[]
        counters: { pending_count: number; history_count: number; approved_count: number; rejected_count: number; all_count: number }
      }>(`/owner/maintenance-works?${q}`)
    },
    showMaintenanceWork:    (id: number) => req<any>(`/owner/maintenance-works/${id}`),
    approveMaintenanceWork: (id: number, body: { notes?: string }) =>
      req<any>(`/owner/maintenance-works/${id}/approve`, { method: 'POST', body }),
    rejectMaintenanceWork:  (id: number, body: { rejection_reason: string; notes?: string }) =>
      req<any>(`/owner/maintenance-works/${id}/reject`, { method: 'POST', body }),
    rateMaintenanceWork:    (id: number, body: { rating: number; rating_comment?: string }) =>
      req<any>(`/owner/maintenance-works/${id}/rate`, { method: 'POST', body }),

    // ── طلبات الصيانة المحوّلة للمالك ──────────────────────────
    maintenanceRequests: (params: { tab?: string; search?: string } = {}) => {
      const q = new URLSearchParams()
      if (params.tab)    q.set('tab', params.tab)
      if (params.search) q.set('search', params.search)
      return req<{
        pending_requests: any[]; history_requests: any[]
        counters: { pending_count: number; history_count: number; approved_count: number; rejected_count: number; all_count: number }
      }>(`/owner/maintenance-requests?${q}`)
    },
    approveMaintenanceRequest: (id: number, body: { notes?: string }) =>
      req<any>(`/owner/maintenance-requests/${id}/approve`, { method: 'POST', body }),
    rejectMaintenanceRequest:  (id: number, body: { rejection_reason: string }) =>
      req<any>(`/owner/maintenance-requests/${id}/reject`, { method: 'POST', body }),
  }

  return { auth, manager, collector, owner, base, token }
}

// ============================================================
// ==================== HR API ==================================
// ============================================================
export function useHrApi() {
  const config = useRuntimeConfig()
  const base   = config.public.apiBase
  const token  = useCookie<string>('tahsilat-token', { maxAge: 60 * 60 * 24 * 7, sameSite: 'lax' })

  async function req<T = any>(url: string, opts: Record<string, any> = {}): Promise<T> {
    const res = await $fetch<{ success: boolean; message: string; data: T }>(base + url, {
      ...opts,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...opts.headers,
      },
    })
    return res.data
  }

  // ── role prefix helper ──
  function pfx(role: string) {
    return role === 'general_director' ? 'general-director' : 'general-manager'
  }

  function makeHrApi(role = 'general_manager') {
    const p = pfx(role)
    return {
      // 1. Dashboard
      dashboard: (month?: string) =>
        req<HrDashboardData>(`/${p}/hr/dashboard${month ? `?month=${month}` : ''}`),

      // 2. Employees
      employeeOptions: () =>
        req<HrEmployeeOptions>(`/${p}/hr/employees/options`),
      employees: (params: { department?: string; search?: string; month?: string; include_archived?: number } = {}) => {
        const q = new URLSearchParams()
        if (params.department)       q.set('department', params.department)
        if (params.search)           q.set('search', params.search)
        if (params.month)            q.set('month', params.month)
        if (params.include_archived !== undefined) q.set('include_archived', String(params.include_archived))
        return req<{ employees: HrEmployee[]; departments: HrDepartment[] }>(`/${p}/hr/employees?${q}`)
      },
      createEmployee: (body: Record<string, any>) =>
        req<HrEmployee>(`/${p}/hr/employees`, { method: 'POST', body }),
      showEmployee: (id: number) =>
        req<HrEmployeeDetail>(`/${p}/hr/employees/${id}`),
      updateEmployee: (id: number, body: FormData | Record<string, any>) => {
        if (body instanceof FormData)
          return req<HrEmployee>(`/${p}/hr/employees/${id}`, { method: 'POST', body })
        return req<HrEmployee>(`/${p}/hr/employees/${id}`, { method: 'PUT', body })
      },
      toggleArchive: (id: number) =>
        req<HrEmployee>(`/${p}/hr/employees/${id}/toggle-archive`, { method: 'PATCH' }),

      // leaves for employee
      employeeLeaves: (empId: number) =>
        req<{ leaves: HrLeave[] }>(`/${p}/hr/employees/${empId}/leaves`),
      createEmployeeLeave: (empId: number, body: Record<string, any>) =>
        req<HrLeave>(`/${p}/hr/employees/${empId}/leaves`, { method: 'POST', body }),
      deleteEmployeeLeave: (empId: number, leaveId: number) =>
        req(`/${p}/hr/employees/${empId}/leaves/${leaveId}`, { method: 'DELETE' }),

      // permissions for employee
      employeePerms: (empId: number) =>
        req<{ permissions: HrPerm[] }>(`/${p}/hr/employees/${empId}/permissions`),
      createEmployeePerm: (empId: number, body: Record<string, any>) =>
        req<HrPerm>(`/${p}/hr/employees/${empId}/permissions`, { method: 'POST', body }),
      deleteEmployeePerm: (empId: number, permId: number) =>
        req(`/${p}/hr/employees/${empId}/permissions/${permId}`, { method: 'DELETE' }),

      // evaluations for employee
      employeeEvals: (empId: number) =>
        req<{ evaluations: HrEval[] }>(`/${p}/hr/employees/${empId}/evaluations`),
      createEmployeeEval: (empId: number, body: Record<string, any>) =>
        req<HrEval>(`/${p}/hr/employees/${empId}/evaluations`, { method: 'POST', body }),
      deleteEmployeeEval: (empId: number, evalId: number) =>
        req(`/${p}/hr/employees/${empId}/evaluations/${evalId}`, { method: 'DELETE' }),

      // 3. Requests
      requests: (params: { status?: string; kind?: string } = {}) => {
        const q = new URLSearchParams()
        if (params.status) q.set('status', params.status)
        if (params.kind)   q.set('kind', params.kind)
        return req<{ requests: (HrLeave | HrPerm)[] }>(`/${p}/hr/requests?${q}`)
      },
      approveLeave: (id: number, body: { decision_note?: string } = {}) =>
        req<HrLeave>(`/${p}/hr/requests/leaves/${id}/approve`, { method: 'POST', body }),
      rejectLeave: (id: number, body: { decision_note: string }) =>
        req<HrLeave>(`/${p}/hr/requests/leaves/${id}/reject`, { method: 'POST', body }),
      approvePerm: (id: number, body: { decision_note?: string } = {}) =>
        req<HrPerm>(`/${p}/hr/requests/permissions/${id}/approve`, { method: 'POST', body }),
      rejectPerm: (id: number, body: { decision_note: string }) =>
        req<HrPerm>(`/${p}/hr/requests/permissions/${id}/reject`, { method: 'POST', body }),

      // 4. Evaluations tab
      evaluations: (month?: string) =>
        req<HrEvalsTab>(`/${p}/hr/evaluations${month ? `?month=${month}` : ''}`),
      updateEval: (id: number, body: Record<string, any>) =>
        req<HrEval>(`/${p}/hr/evaluations/${id}`, { method: 'PUT', body }),
      replyObjection: (id: number, body: { decision: 'accepted' | 'rejected'; reply: string; scores?: Record<string, number> }) =>
        req<HrEval>(`/${p}/hr/evaluations/${id}/reply-objection`, { method: 'POST', body }),

      // 5. Settings & Departments
      settings: () =>
        req<HrSettings>(`/${p}/hr/settings`),
      updateSettings: (body: { perm_monthly_hours: number; weekend?: number[] }) =>
        req<HrSettings>(`/${p}/hr/settings`, { method: 'PUT', body }),
      createDept: (body: { name: string }) =>
        req<HrDepartment>(`/${p}/hr/departments`, { method: 'POST', body }),
      deleteDept: (id: number) =>
        req(`/${p}/hr/departments/${id}`, { method: 'DELETE' }),
    }
  }

  // My HR (employee self-service)
  const myHr = {
    page: (month?: string) =>
      req<MyHrPage>(`/my-hr${month ? `?month=${month}` : ''}`),
    leaves: () =>
      req<{ leaves: HrLeave[] }>('/my-hr/leaves'),
    createLeave: (body: Record<string, any>) =>
      req<HrLeave>('/my-hr/leaves', { method: 'POST', body }),
    cancelLeave: (id: number) =>
      req('/my-hr/leaves/' + id + '/cancel', { method: 'POST' }),
    permissions: () =>
      req<{ permissions: HrPerm[] }>('/my-hr/permissions'),
    createPerm: (body: Record<string, any>) =>
      req<HrPerm>('/my-hr/permissions', { method: 'POST', body }),
    cancelPerm: (id: number) =>
      req('/my-hr/permissions/' + id + '/cancel', { method: 'POST' }),
    evaluations: () =>
      req<{ evaluations: HrEval[] }>('/my-hr/evaluations'),
    submitObjection: (evalId: number, body: { text: string }) =>
      req('/my-hr/evaluations/' + evalId + '/objection', { method: 'POST', body }),
    contract: () =>
      req<any>('/my-hr/contract'),
    readNotif: (id: number) =>
      req('/my-hr/notifications/' + id + '/read', { method: 'POST' }),
    readAllNotifs: () =>
      req('/my-hr/notifications/read-all', { method: 'POST' }),
  }

  return { makeHrApi, myHr }
}

// ── HR Types ──────────────────────────────────────────────
export interface HrDepartment {
  id: number; slug?: string; name: string
  employees_count: number; on_leave_today_count: number
}
export interface HrLeave {
  id: number; employee_id: number; employee_name: string
  type: string; type_label: string
  from_date: string; to_date: string
  from_date_formatted: string; to_date_formatted: string
  days: number; reason?: string; status: string; status_label: string
  decision_note?: string; decided_by_name?: string
  created_at: string; created_at_formatted: string
  kind?: 'leave'
}
export interface HrPerm {
  id: number; employee_id: number; employee_name: string
  type: string; type_label: string
  permission_date: string; permission_date_formatted: string
  from_time: string; to_time: string; duration_text: string; minutes?: number
  reason?: string; status: string; status_label: string
  decision_note?: string; created_at: string; created_at_formatted: string
  kind?: 'permission'
}
export interface HrEval {
  id: number; employee_id: number; employee_name: string
  month: string; month_label: string
  scores: Record<string, number>; notes?: string
  percentage: number; grade?: string
  created_by_name?: string; created_at: string
  objection?: { text: string; status: 'open' | 'accepted' | 'rejected'; reply?: string; replied_at?: string } | null
}
export interface HrEmployee {
  id: number; user_id?: number | null; has_app_account: boolean
  name: string; job_title?: string; department?: HrDepartment | null
  department_name?: string; role_label?: string
  national_id?: string; phone?: string; nationality?: string
  hire_date?: string; hire_date_formatted?: string; service_text?: string
  status: string; status_label: string
  leave_balance?: number; annual_leave_days?: number; opening_leave_balance?: number
  last_evaluation?: { percentage: number; month_label: string } | null
  is_archived?: boolean
}
export interface HrEmployeeDetail {
  employee: HrEmployee
  contract?: Record<string, any> | null
  leave_balance?: { balance: number; accrued: number; used: number; opening: number; entitlement: number }
  leaves?: HrLeave[]; permissions?: HrPerm[]; evaluations?: HrEval[]
  options?: Record<string, any>
}
export interface HrEmployeeOptions {
  departments: HrDepartment[]
  system_users: { id: number; name: string; type_label: string }[]
}
export interface HrCalendarDay {
  date: string; day: number; day_name: string
  is_today: boolean; leaves_count: number; permissions_count: number
  has_absence: boolean
  absent_employees: { employee_id: number; name: string; kind: string; kind_label: string; type: string; type_label: string }[]
}
export interface HrDashboardData {
  kpis: {
    active_employees_count: number; on_leave_today_count: number
    pending_requests_count: number; open_objections_count: number
    monthly_evaluation: { period: string; period_formatted: string; average_percentage: number; evaluated_count: number; total_count: number }
  }
  departments_summary: HrDepartment[]
  absence_calendar: { month: string; month_label: string; days_in_month: number; days: HrCalendarDay[] }
  on_leave_today: { employee_id: number; name: string; leave_type: string; leave_type_label: string; to_date: string; to_date_formatted: string }[]
  pending_requests: (HrLeave | HrPerm)[]
  open_objections: HrEval[]
}
export interface HrEvalsTab {
  employees: HrEmployee[]
  evaluations: HrEval[]
  open_objections: HrEval[]
  month: string; month_label: string
}
export interface HrSettings {
  perm_monthly_hours: number; weekend: number[]
  departments: HrDepartment[]
}
export interface MyHrPage {
  notifications: { id: number; text: string; kind: string; read: boolean; created_at: string }[]
  kpis: { leave_balance: number; used_leaves: number; perm_used_hours: string; last_eval_pct: number | null; last_eval_month: string | null }
  latest_requests: (HrLeave | HrPerm)[]
  options: { leave_types: { value: string; label: string }[]; perm_types: { value: string; label: string }[]; colleagues: { id: number; name: string }[] }
}


// ============================================================
// ==================== PROPERTIES & CONTRACTS TYPES ===========
// ============================================================
export interface PropertyOwnerRef { id: number; name: string; username?: string; phone?: string; email?: string }
export interface PropertyItem {
  id: number; name: string; location: string
  owner_id: number; owner_name: string; owner: PropertyOwnerRef
  units_count: number; active_contracts_count: number
  collected_this_month: number; collected_this_month_formatted: string
  overdue_amount: number; overdue_amount_formatted: string
  created_at: string; updated_at: string
}
export interface PropertyListResponse {
  properties: PropertyItem[]
  statistics: { properties_count: number; active_contracts_count: number; subtitle: string }
  owners: { id: number; name: string }[]
}
export interface ActiveContract {
  id: number; contract_number?: string; unit_number: string
  tenant_name: string; tenant_phone: string; national_id: string
  start_date_formatted: string; end_date_formatted: string
  installment_cycle_formatted: string; total_amount_formatted: string
  collected_amount_formatted: string; overdue_amount_formatted: string
  status: string; status_label: string
}
export interface PropertyDetailResponse {
  property: { id: number; name: string; location: string; owner_id: number; owner_name: string }
  statistics: {
    active_contracts_count: number; renewal_notice: string
    active_contracts_total_value: number; active_contracts_total_value_formatted: string
    active_contracts_collected: number; active_contracts_collected_formatted: string
    collected_this_month: number; collected_this_month_formatted: string
    total_overdue: number; total_overdue_formatted: string
  }
  active_contracts: ActiveContract[]
  tenants_without_active_contract: any[]
  previous_contracts: ActiveContract[]
}
export interface ContractOptionsResponse {
  payment_cycles:        { value: string; label: string }[]
  claim_generation_modes:{ value: string; label: string }[]
  contract_statuses:     { value: string; label: string }[]
  collectors:            { id: number; name: string }[]
  tenants:               { id: number; tenant_number: string; name: string; phone: string; national_id: string; property_name: string; property_unit: string; display_label: string }[]
}
export interface ContractItem {
  id: number; contract_number: string; unit_number: string
  tenant_id?: number; tenant_name: string; tenant_phone: string; national_id: string
  start_date: string; start_date_formatted: string
  end_date: string; end_date_formatted: string
  payment_cycle: string; payment_cycle_label: string
  installment_amount: number; installment_amount_formatted: string
  installment_cycle_formatted: string
  total_amount: number; total_amount_formatted: string
  collected_amount: number; collected_amount_formatted: string
  overdue_amount: number; overdue_amount_formatted: string
  claim_generation_mode?: string; claim_generation_mode_label?: string
  status: string; status_label: string; notes?: string
  closure_reason?: string
}
export interface ContractCreateBody {
  is_new_tenant: boolean
  tenant_id?: number
  // new tenant fields
  name?: string; phone?: string; national_id?: string; collector_id?: number
  unit_number: string
  start_date: string; end_date: string
  total_amount: number; payment_cycle: string; installment_amount: number
  claim_generation_mode: string; notes?: string
}
export interface ContractRenewBody {
  start_date: string; end_date: string
  total_amount: number; payment_cycle: string; installment_amount: number
  claim_generation_mode: string; notes?: string
}
export interface VacancyItem {
  id: number
  property_id: number | null
  property_name: string
  unit: string
  price: number
  price_cycle: string
  rooms: number
  location: string
  notes: string
  status: 'vacant' | 'deposit' | 'rented'
  deposit_by: number | null
  deposit_by_name?: string
  deposit_amount: number
  deposit_date: string
  rented_by: number | null
  rented_by_name?: string
  rented_date: string
  rent_price: number
  tenant_name: string
  tenant_phone: string
  history: { status: string; collector_id: number | null; note: string; at: string }[]
  created_at: string
  updated_at: string
}

export interface VacancyStats {
  vacant_count: number
  deposit_count: number
  rented_count: number
  rented_this_month: number
}

// ============================================================
// ==================== LISTINGS TYPES ====================
// ============================================================
export interface ListingItem {
  id: number
  code: string
  ext_code?: string
  kind: 'office' | 'external'
  title: string
  unit_type: string
  unit_no: string
  status: string
  vacant: boolean
  responsible_id: number | null
  responsible_name?: string
  responsible_role?: string
  owner_id: number | null
  owner_name: string
  owner_phone: string
  brokerage_no: string
  brokerage_date: string
  description: string
  deal_type: string
  rent_price: string
  rent_cycle: string
  sale_price: string
  photos_count: number
  first_photo_url?: string | null
  published_platforms: string[]
  license_number?: string
  license_expiry?: string
  guard_name?: string
  guard_phone?: string
  guard_unit_code?: string
  location_lat?: number | null
  location_lng?: number | null
  location_address?: string
  // outside-office
  review?: 'pending' | 'needs_info' | 'accepted' | 'rejected'
  ext_note?: string
  ext_reject_reason?: string
  // close data
  close_reason?: string
  close_note?: string
  closed_at?: string
  created_at: string
  updated_at: string
}

export interface ListingDetail extends ListingItem {
  answers: Record<string, any>
  photos: { id: number; url: string; name: string }[]
  videos: { id: number; url: string; name: string }[]
  video_url?: string
  license_file_url?: string
  platforms: Record<string, { url: string; ad_no: string; at: string; by_name: string }>
  history: { id: string; type: string; at: string; by_name: string; by_role: string; text: string }[]
  checklist_pct: number
  available_platforms: { id: string; name: string; domain: string }[]
}

export interface ListingStats {
  active_count: number
  published_count: number
  license_alerts_count: number
  closed_count: number
  external_pending_count: number
}

// ============================================================
// ==================== FEATURED TYPES ====================
// ============================================================
// FeaturedTask is defined in useAppState.ts — imported from there
// export interface FeaturedTask — removed to avoid duplicate

export interface FeaturedItem {
  id: number
  listing_id: number
  listing_code: string
  listing_title: string
  listing_unit_type?: string
  listing_rent_price?: string
  listing_sale_price?: string
  listing_deal_type?: string
  listing_vacant?: boolean
  listing_status?: string
  stage: string
  added_by_name: string
  added_at: string
  updated_at: string
  tasks: FeaturedTask[]
  open_tasks_count: number
  late_tasks_count: number
  done_tasks_count: number
  open_assignees: string[]
}

export interface FeaturedStats {
  total_count: number
  open_tasks_count: number
  late_tasks_count: number
  done_tasks_count: number
  my_open_tasks_count: number
}

// ============================================================
// ==================== EXTENDED useApi ====================
// ============================================================
export function useVacanciesApi() {
  const config = useRuntimeConfig()
  const base = config.public.apiBase
  const token = useCookie<string>('tahsilat-token')

  async function req<T = any>(url: string, opts: Record<string, any> = {}): Promise<T> {
    const res = await $fetch<{ success: boolean; message: string; data: T }>(base + url, {
      ...opts,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...opts.headers,
      },
    })
    return res.data
  }

  // ---------- SUPERVISOR ----------
  const supervisor = {
    list: (params: { search?: string; status?: string; property_id?: number; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search)      q.set('search', params.search)
      if (params.status)      q.set('status', params.status)
      if (params.property_id) q.set('property_id', String(params.property_id))
      if (params.page)        q.set('page', String(params.page))
      return req<{ vacancies: VacancyItem[]; statistics: VacancyStats; pagination: any }>(`/general-manager/vacancies?${q}`)
    },
    create: (body: Record<string, any>) =>
      req<VacancyItem>('/general-manager/vacancies', { method: 'POST', body }),
    update: (id: number, body: Record<string, any>) =>
      req<VacancyItem>(`/general-manager/vacancies/${id}`, { method: 'PUT', body }),
    delete: (id: number) =>
      req(`/general-manager/vacancies/${id}`, { method: 'DELETE' }),
    updateStatus: (id: number, body: Record<string, any>) =>
      req<VacancyItem>(`/general-manager/vacancies/${id}/status`, { method: 'POST', body }),
  }

  // ---------- COLLECTOR ----------
  const collector = {
    list: (params: { status?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.status) q.set('status', params.status)
      if (params.page)   q.set('page', String(params.page))
      return req<{ vacancies: VacancyItem[]; statistics: VacancyStats; pagination: any }>(`/collector/vacancies?${q}`)
    },
    updateStatus: (id: number, body: Record<string, any>) =>
      req<VacancyItem>(`/collector/vacancies/${id}/status`, { method: 'POST', body }),
  }

  // ---------- OWNER ----------
  const owner = {
    list: (params: { status?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.status) q.set('status', params.status)
      if (params.page)   q.set('page', String(params.page))
      return req<{ vacancies: VacancyItem[]; statistics: VacancyStats; pagination: any }>(`/owner/vacancies?${q}`)
    },
  }

  return { supervisor, collector, owner }
}

export function useListingsApi() {
  const config = useRuntimeConfig()
  const base = config.public.apiBase
  const token = useCookie<string>('tahsilat-token')

  async function req<T = any>(url: string, opts: Record<string, any> = {}): Promise<T> {
    const res = await $fetch<{ success: boolean; message: string; data: T }>(base + url, {
      ...opts,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...opts.headers,
      },
    })
    return res.data
  }

  // ---------- SUPERVISOR ----------
  const supervisor = {
    list: (params: { search?: string; status?: string; unit_type?: string; deal_type?: string; responsible_id?: number; tab?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search)         q.set('search', params.search)
      if (params.status)         q.set('status', params.status)
      if (params.unit_type)      q.set('unit_type', params.unit_type)
      if (params.deal_type)      q.set('deal_type', params.deal_type)
      if (params.responsible_id) q.set('responsible_id', String(params.responsible_id))
      if (params.tab)            q.set('tab', params.tab)
      if (params.page)           q.set('page', String(params.page))
      return req<{ listings: ListingItem[]; statistics: ListingStats; pagination: any }>(`/general-manager/listings?${q}`)
    },
    show: (id: number) =>
      req<ListingDetail>(`/general-manager/listings/${id}`),
    create: (body: Record<string, any>) =>
      req<ListingDetail>('/general-manager/listings', { method: 'POST', body }),
    update: (id: number, body: Record<string, any>) =>
      req<ListingDetail>(`/general-manager/listings/${id}`, { method: 'PUT', body }),
    delete: (id: number) =>
      req(`/general-manager/listings/${id}`, { method: 'DELETE' }),
    updateStatus: (id: number, body: { status: string }) =>
      req<ListingDetail>(`/general-manager/listings/${id}/status`, { method: 'POST', body }),
    close: (id: number, body: { reason: string; note?: string }) =>
      req<ListingDetail>(`/general-manager/listings/${id}/close`, { method: 'POST', body }),
    reopen: (id: number) =>
      req<ListingDetail>(`/general-manager/listings/${id}/reopen`, { method: 'POST' }),
    addPlatform: (id: number, platformId: string, body: { url: string; ad_no?: string }) =>
      req<ListingDetail>(`/general-manager/listings/${id}/platforms/${platformId}`, { method: 'POST', body }),
    removePlatform: (id: number, platformId: string) =>
      req<ListingDetail>(`/general-manager/listings/${id}/platforms/${platformId}`, { method: 'DELETE' }),
    // outside-office review (general manager only)
    exDecide: (id: number, body: { action: 'accept' | 'reject' | 'info'; note?: string }) =>
      req<ListingDetail>(`/general-manager/listings/${id}/review`, { method: 'POST', body }),
    exReopen: (id: number) =>
      req<ListingDetail>(`/general-manager/listings/${id}/review/reopen`, { method: 'POST' }),
  }

  // ---------- COLLECTOR ----------
  const collector = {
    list: (params: { search?: string; status?: string; unit_type?: string; tab?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search)    q.set('search', params.search)
      if (params.status)    q.set('status', params.status)
      if (params.unit_type) q.set('unit_type', params.unit_type)
      if (params.tab)       q.set('tab', params.tab)
      if (params.page)      q.set('page', String(params.page))
      return req<{ listings: ListingItem[]; statistics: ListingStats; pagination: any }>(`/collector/listings?${q}`)
    },
    show: (id: number) =>
      req<ListingDetail>(`/collector/listings/${id}`),
    create: (body: Record<string, any>) =>
      req<ListingDetail>('/collector/listings', { method: 'POST', body }),
    updateStatus: (id: number, body: { status: string }) =>
      req<ListingDetail>(`/collector/listings/${id}/status`, { method: 'PATCH', body }),
  }

  // ---------- OWNER ----------
  const ownerApi = {
    list: (params: { search?: string; unit_type?: string; tab?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search)    q.set('search', params.search)
      if (params.unit_type) q.set('unit_type', params.unit_type)
      if (params.tab)       q.set('tab', params.tab)
      if (params.page)      q.set('page', String(params.page))
      return req<{ listings: ListingItem[]; statistics: ListingStats; pagination: any }>(`/owner/listings?${q}`)
    },
  }

  return { supervisor, collector, owner: ownerApi }
}

export function useFeaturedApi() {
  const config = useRuntimeConfig()
  const base = config.public.apiBase
  const token = useCookie<string>('tahsilat-token')

  async function req<T = any>(url: string, opts: Record<string, any> = {}): Promise<T> {
    const res = await $fetch<{ success: boolean; message: string; data: T }>(base + url, {
      ...opts,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...opts.headers,
      },
    })
    return res.data
  }

  // ---------- SUPERVISOR ----------
  const supervisor = {
    list: (params: { search?: string; stage?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.search) q.set('search', params.search)
      if (params.stage)  q.set('stage', params.stage)
      if (params.page)   q.set('page', String(params.page))
      return req<{ featured: FeaturedItem[]; statistics: FeaturedStats; pagination: any }>(`/general-manager/featured?${q}`)
    },
    show: (id: number) =>
      req<FeaturedItem>(`/general-manager/featured/${id}`),
    add: (body: { listing_id: number }) =>
      req<FeaturedItem>('/general-manager/featured', { method: 'POST', body }),
    remove: (id: number) =>
      req(`/general-manager/featured/${id}`, { method: 'DELETE' }),
    updateStage: (id: number, body: { stage: string }) =>
      req<FeaturedItem>(`/general-manager/featured/${id}/stage`, { method: 'PATCH', body }),
    addTask: (id: number, body: { type: string; title: string; assignee_id: number; due?: string; note?: string }) =>
      req<FeaturedItem>(`/general-manager/featured/${id}/tasks`, { method: 'POST', body }),
    updateTask: (id: number, taskId: string, body: Record<string, any>) =>
      req<FeaturedItem>(`/general-manager/featured/${id}/tasks/${taskId}`, { method: 'PUT', body }),
    updateTaskStatus: (id: number, taskId: string, body: { status: string }) =>
      req<FeaturedItem>(`/general-manager/featured/${id}/tasks/${taskId}/status`, { method: 'PATCH', body }),
    deleteTask: (id: number, taskId: string) =>
      req(`/general-manager/featured/${id}/tasks/${taskId}`, { method: 'DELETE' }),
  }

  // ---------- COLLECTOR ----------
  const collector = {
    list: (params: { tab?: string; page?: number } = {}) => {
      const q = new URLSearchParams()
      if (params.tab)  q.set('tab', params.tab)
      if (params.page) q.set('page', String(params.page))
      return req<{ featured: FeaturedItem[]; statistics: FeaturedStats; pagination: any }>(`/collector/featured?${q}`)
    },
    myTasks: () =>
      req<{ tasks: (FeaturedTask & { featured_id: number; listing_code: string; listing_title: string })[] }>('/collector/featured/my-tasks'),
    updateTaskStatus: (featuredId: number, taskId: string, body: { status: string }) =>
      req<FeaturedItem>(`/collector/featured/${featuredId}/tasks/${taskId}/status`, { method: 'PATCH', body }),
  }

  return { supervisor, collector }
}

// ============================================================
// ==================== VOUCHERS TYPES ====================
// ============================================================
export interface VoucherParty {
  type: 'tenant' | 'owner' | 'employee' | 'other'
  type_label: string
  tenant_id?: number | null
  owner_id?: number | null
  employee_id?: number | null
  name: string
  national_id?: string | null
  phone?: string | null
}

export interface VoucherItem {
  id: number
  voucher_number: string
  kind: 'receipt' | 'payment'
  kind_label: string
  kind_short_label: string
  voucher_date: string
  voucher_date_formatted: string
  hijri_date: string
  amount: number
  amount_formatted: string
  amount_in_words: string
  party: VoucherParty
  category: string
  property_unit: string
  purpose: string
  payment_method: string
  payment_method_label: string
  reference_number?: string | null
  bank_name?: string | null
  cheque_date?: string | null
  notes?: string | null
  remaining_amount?: number | null
  status: 'issued' | 'void'
  status_label: string
  is_void: boolean
  void_reason?: string | null
  void_by_name?: string | null
  void_at?: string | null
  created_by: { id: number; name: string }
  can_void: boolean
}

export interface VoucherKPIs {
  period: string
  period_formatted: string
  receipts_total: number
  payments_total: number
  net_total: number
  issued_count_this_month: number
}

export interface VoucherTabsCounts {
  all: number
  receipt: number
  payment: number
  void: number
}

export interface VoucherSettings {
  organization_name: string
  has_stamp: boolean
  stamp_url: string | null
  show_stamp: boolean
  has_signature: boolean
  signature_url: string | null
  commercial_register: string
  tax_number: string
  address: string
  phone: string
  footer_text: string
  can_edit: boolean
}

export interface VoucherOptions {
  kinds: { value: string; label: string; short_label: string; english_label: string; prefix: string; categories: string[] }[]
  payment_methods: { value: string; label: string }[]
  party_types: { value: string; label: string }[]
  tenants: { id: number; tenant_number: string; name: string; phone: string; national_id: string; property_unit: string; remaining_amount: number }[]
  owners: { id: number; name: string; phone: string; national_id: string | null }[]
  employees: { id: number; name: string; phone: string; national_id: string | null; type: string; type_label: string }[]
  approved_payments: any[]
}

export interface VoucherListResponse {
  vouchers: VoucherItem[]
  pagination: { total: number; per_page: number; current_page: number; last_page: number }
  kpis: VoucherKPIs
  tabs_counts: VoucherTabsCounts
  settings: Pick<VoucherSettings, 'organization_name' | 'has_stamp' | 'show_stamp' | 'commercial_register' | 'can_edit'>
}

export interface VoucherCreateBody {
  kind: 'receipt' | 'payment'
  voucher_date: string
  amount: number
  party_type: 'tenant' | 'owner' | 'employee' | 'other'
  party_name: string
  tenant_id?: number | null
  owner_id?: number | null
  employee_id?: number | null
  category: string
  property_unit?: string
  purpose: string
  payment_method: string
  reference_number?: string
  bank_name?: string
  cheque_date?: string
  notes?: string
  remaining_amount?: number | null
  payment_id?: number | null
}

// ============================================================
// ==================== VOUCHERS API ====================
// ============================================================
export function useVouchersApi() {
  const config = useRuntimeConfig()
  const base   = config.public.apiBase
  const token  = useCookie<string>('tahsilat-token')

  async function req<T = any>(url: string, opts: Record<string, any> = {}): Promise<T> {
    const res = await $fetch<{ success: boolean; message: string; data: T }>(base + url, {
      ...opts,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...opts.headers,
      },
    })
    return res.data
  }

  // يحدد الـ prefix حسب نوع المشرف — general_manager أو general_director
  function prefix(role?: string) {
    return role === 'general_director' ? 'general-director' : 'general-manager'
  }

  function makeVouchersApi(role?: string) {
    const p = prefix(role)
    return {
      // خيارات (المستأجرين، الملاك، الموظفين، أنواع، طرق)
      options: () =>
        req<VoucherOptions>(`/${p}/vouchers/options`),

      // القائمة مع KPIs
      list: (params: {
        tab?: string; month?: string; month_only?: 0 | 1; search?: string; per_page?: number; page?: number
      } = {}) => {
        const q = new URLSearchParams()
        if (params.tab)        q.set('tab',        params.tab)
        if (params.month)      q.set('month',      params.month)
        if (params.month_only != null) q.set('month_only', String(params.month_only))
        if (params.search)     q.set('search',     params.search)
        if (params.per_page)   q.set('per_page',   String(params.per_page))
        if (params.page)       q.set('page',       String(params.page))
        return req<VoucherListResponse>(`/${p}/vouchers?${q}`)
      },

      // تفاصيل سند
      show: (id: number) =>
        req<{ voucher: VoucherItem; printable_data: any }>(`/${p}/vouchers/${id}`),

      // إصدار سند جديد
      create: (body: VoucherCreateBody) =>
        req<{ voucher: VoucherItem }>(`/${p}/vouchers`, { method: 'POST', body }),

      // طباعة / تصدير PDF
      pdf: (id: number) =>
        req<{ voucher_number: string; filename: string; html: string }>(`/${p}/vouchers/${id}/pdf?format=json`),

      // إلغاء السند
      void: (id: number, body: { void_reason: string }) =>
        req<VoucherItem>(`/${p}/vouchers/${id}/void`, { method: 'POST', body }),

      // إعدادات الختم والبيانات
      getSettings: () =>
        req<VoucherSettings>(`/${p}/vouchers/settings`),

      // حفظ إعدادات الختم (form-data)
      saveSettings: (formData: FormData) =>
        req<VoucherSettings>(`/${p}/vouchers/settings`, { method: 'POST', body: formData }),

      // إزالة الختم
      deleteStamp: () =>
        req<{ has_stamp: boolean; stamp_url: null }>(`/${p}/vouchers/settings/stamp`, { method: 'DELETE' }),

      // إزالة التوقيع
      deleteSignature: () =>
        req<{ has_signature: boolean; signature_url: null }>(`/${p}/vouchers/settings/signature`, { method: 'DELETE' }),
    }
  }

  return { makeVouchersApi }
}
