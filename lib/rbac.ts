// ─── RBAC Types & Mock Data ─────────────────────────────────────────

export type Permission =
  | "approve_reject_prospective_accounts"
  | "create_new_prospective_accounts"
  | "edit_prospective_accounts"
  | "register_new_account"
  | "create_reset_keycodes_during_visits"
  | "view_analytics"
  | "view_unit_assignment"
  | "manage_unit_assignment"
  | "view_payment_confirmation"
  | "manage_payment_confirmation"
  | "view_component_assignment"
  | "manage_component_assignment"
  | "view_sales_tracking"
  | "manage_sales_tracking"
  | "submit_requests"
  | "approve_requests"
  | "view_all_submissions"
  | "admin_manage_roles"
  | "admin_manage_users"
  | "admin_manage_projects"

export const ALL_PERMISSIONS: { key: Permission; label: string; category: string }[] = [
  { key: "approve_reject_prospective_accounts", label: "Approve and reject prospective accounts", category: "Accounts" },
  { key: "create_new_prospective_accounts", label: "Create new prospective accounts", category: "Accounts" },
  { key: "edit_prospective_accounts", label: "Edit prospective accounts", category: "Accounts" },
  { key: "register_new_account", label: "Register new account", category: "Accounts" },
  { key: "create_reset_keycodes_during_visits", label: "Create reset keycodes during visits", category: "Field Operations" },
  { key: "view_analytics", label: "View analytics dashboard", category: "Inverter Dashboard" },
  { key: "view_unit_assignment", label: "View unit assignment", category: "Inverter Dashboard" },
  { key: "manage_unit_assignment", label: "Manage unit assignment", category: "Inverter Dashboard" },
  { key: "view_payment_confirmation", label: "View payment confirmation", category: "Inverter Dashboard" },
  { key: "manage_payment_confirmation", label: "Manage payment confirmation", category: "Inverter Dashboard" },
  { key: "view_component_assignment", label: "View component assignment", category: "Inverter Dashboard" },
  { key: "manage_component_assignment", label: "Manage component assignment", category: "Inverter Dashboard" },
  { key: "view_sales_tracking", label: "View sales tracking", category: "Inverter Dashboard" },
  { key: "manage_sales_tracking", label: "Manage sales tracking", category: "Inverter Dashboard" },
  { key: "submit_requests", label: "Submit process requests", category: "SmartProcess" },
  { key: "approve_requests", label: "Approve / reject requests", category: "SmartProcess" },
  { key: "view_all_submissions", label: "View all submissions", category: "SmartProcess" },
  { key: "admin_manage_roles", label: "Manage roles (Admin)", category: "Administration" },
  { key: "admin_manage_users", label: "Manage users (Admin)", category: "Administration" },
  { key: "admin_manage_projects", label: "Manage projects (Admin)", category: "Administration" },
]

export interface RoleDefinition {
  id: string
  name: string
  description: string
  permissions: Record<Permission, boolean>
  isSystem?: boolean // system roles can't be deleted
}

export interface AppUser {
  id: string
  displayName: string
  email: string
  avatarUrl: string
  roleId: string
  hierarchyLevel?: "ABM" | "RBM" | "ZBM" | null
  region?: string
  isActive: boolean
  lastLogin: Date
}

export interface ProjectConfig {
  id: string
  name: string
  icon: string
  description: string
  modules: { id: string; label: string; requiredPermission: Permission }[]
  allowedRoles: string[]
}

// ─── Default Permissions (all false) ────────────────────────────────

function emptyPermissions(): Record<Permission, boolean> {
  const p: Record<string, boolean> = {}
  for (const perm of ALL_PERMISSIONS) p[perm.key] = false
  return p as Record<Permission, boolean>
}

function withPermissions(...keys: Permission[]): Record<Permission, boolean> {
  const p = emptyPermissions()
  for (const k of keys) p[k] = true
  return p
}

// ─── Mock Roles ─────────────────────────────────────────────────────

export const mockRoles: RoleDefinition[] = [
  {
    id: "administrator",
    name: "Administrator",
    description: "Full access to all projects, modules, and admin features.",
    isSystem: true,
    permissions: Object.fromEntries(ALL_PERMISSIONS.map((p) => [p.key, true])) as Record<Permission, boolean>,
  },
  {
    id: "wh-admin-staff",
    name: "WH Admin Staff",
    description: "Access to Inverter Dashboard: unit assignment, payments, components. No analytics.",
    permissions: withPermissions(
      "view_unit_assignment",
      "manage_unit_assignment",
      "view_payment_confirmation",
      "manage_payment_confirmation",
      "view_component_assignment",
      "manage_component_assignment",
      "submit_requests"
    ),
  },
  {
    id: "mgt-snr-mgt",
    name: "Mgt & Snr Mgt Staff",
    description: "Management access: analytics, view all submissions, approve requests.",
    permissions: withPermissions(
      "view_analytics",
      "view_all_submissions",
      "approve_requests",
      "view_unit_assignment",
      "view_payment_confirmation",
      "view_sales_tracking"
    ),
  },
  {
    id: "field-team-abm",
    name: "Field Team (ABM)",
    description: "Area Business Manager: local sales tracking, submit requests.",
    permissions: withPermissions(
      "view_sales_tracking",
      "submit_requests",
      "create_new_prospective_accounts",
      "create_reset_keycodes_during_visits"
    ),
  },
  {
    id: "field-team-rbm",
    name: "Field Team (RBM)",
    description: "Regional Business Manager: regional sales tracking, submit requests.",
    permissions: withPermissions(
      "view_sales_tracking",
      "manage_sales_tracking",
      "submit_requests",
      "approve_reject_prospective_accounts",
      "create_new_prospective_accounts"
    ),
  },
  {
    id: "field-team-zbm",
    name: "Field Team (ZBM)",
    description: "Zonal Business Manager: zonal sales tracking, approvals.",
    permissions: withPermissions(
      "view_sales_tracking",
      "manage_sales_tracking",
      "approve_requests",
      "approve_reject_prospective_accounts",
      "create_new_prospective_accounts",
      "view_analytics"
    ),
  },
  {
    id: "agent",
    name: "Agent",
    description: "Limited to submissions and basic account actions.",
    permissions: withPermissions(
      "submit_requests",
      "register_new_account",
      "create_new_prospective_accounts"
    ),
  },
  {
    id: "field-support",
    name: "Field and Support Staff",
    description: "View-only access to processes and unit data.",
    permissions: withPermissions(
      "view_unit_assignment",
      "view_payment_confirmation",
      "view_component_assignment"
    ),
  },
  {
    id: "mobile-cash-store",
    name: "Mobile Cash SunKing Store",
    description: "Store-related flows and payment access.",
    permissions: withPermissions(
      "view_payment_confirmation",
      "manage_payment_confirmation",
      "submit_requests",
      "register_new_account"
    ),
  },
  {
    id: "collection-agent-ng",
    name: "Collection Agent - NG",
    description: "Region-specific collection access.",
    permissions: withPermissions(
      "view_payment_confirmation",
      "view_unit_assignment",
      "submit_requests"
    ),
  },
  {
    id: "high-risk-agent-ng",
    name: "High Risk Agent - Score - NG",
    description: "Restricted risk-based access.",
    permissions: withPermissions(
      "view_unit_assignment",
      "submit_requests"
    ),
  },
  {
    id: "marketing-agency",
    name: "Marketing Agency",
    description: "Marketing module access only.",
    permissions: withPermissions(
      "view_analytics",
      "view_sales_tracking"
    ),
  },
]

// ─── Mock Users ─────────────────────────────────────────────────────

export const mockUsers: AppUser[] = [
  {
    id: "u1",
    displayName: "Alice Johnson",
    email: "alice@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=alice",
    roleId: "administrator",
    isActive: true,
    lastLogin: new Date(Date.now() - 15 * 60 * 1000),
  },
  {
    id: "u2",
    displayName: "Bola Adeyemi",
    email: "bola@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=bola",
    roleId: "wh-admin-staff",
    isActive: true,
    lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: "u3",
    displayName: "Chinedu Okafor",
    email: "chinedu@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=chinedu",
    roleId: "mgt-snr-mgt",
    isActive: true,
    lastLogin: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: "u4",
    displayName: "Damilola Ogunsanya",
    email: "damilola@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=damilola",
    roleId: "field-team-abm",
    hierarchyLevel: "ABM",
    region: "Lagos",
    isActive: true,
    lastLogin: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
  {
    id: "u5",
    displayName: "Emeka Nnamdi",
    email: "emeka@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=emeka",
    roleId: "field-team-rbm",
    hierarchyLevel: "RBM",
    region: "South-East",
    isActive: true,
    lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: "u6",
    displayName: "Fatima Bello",
    email: "fatima@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=fatima",
    roleId: "field-team-zbm",
    hierarchyLevel: "ZBM",
    region: "North",
    isActive: true,
    lastLogin: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
  {
    id: "u7",
    displayName: "Grace Ibe",
    email: "grace@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=grace",
    roleId: "agent",
    isActive: true,
    lastLogin: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: "u8",
    displayName: "Hassan Yusuf",
    email: "hassan@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=hassan",
    roleId: "field-support",
    isActive: false,
    lastLogin: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
  {
    id: "u9",
    displayName: "Ifeoma Okwu",
    email: "ifeoma@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=ifeoma",
    roleId: "mobile-cash-store",
    isActive: true,
    lastLogin: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
  {
    id: "u10",
    displayName: "James Adeola",
    email: "james@sunking.com",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
    roleId: "marketing-agency",
    isActive: true,
    lastLogin: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
]

// ─── Mock Projects ──────────────────────────────────────────────────

export const mockProjects: ProjectConfig[] = [
  {
    id: "inverter-dashboard",
    name: "Inverter Dashboard",
    icon: "zap",
    description: "Manage unit assignments, payments, components, and analytics.",
    modules: [
      { id: "unit-assignment", label: "Unit Assignment", requiredPermission: "view_unit_assignment" },
      { id: "payment-confirmation", label: "Payments", requiredPermission: "view_payment_confirmation" },
      { id: "components", label: "Components", requiredPermission: "view_component_assignment" },
      { id: "analytics", label: "Analytics", requiredPermission: "view_analytics" },
      { id: "sales-tracking", label: "Sales Tracking", requiredPermission: "view_sales_tracking" },
    ],
    allowedRoles: [
      "administrator",
      "wh-admin-staff",
      "mgt-snr-mgt",
      "field-team-abm",
      "field-team-rbm",
      "field-team-zbm",
      "field-support",
      "collection-agent-ng",
      "marketing-agency",
    ],
  },
  {
    id: "ims-dashboard",
    name: "IMS Dashboard",
    icon: "warehouse",
    description: "Inventory Management System (coming soon).",
    modules: [],
    allowedRoles: ["administrator", "wh-admin-staff"],
  },
]

// ─── Helper Functions ───────────────────────────────────────────────

export function getRoleById(roleId: string): RoleDefinition | undefined {
  return mockRoles.find((r) => r.id === roleId)
}

export function hasPermission(role: RoleDefinition | undefined, perm: Permission): boolean {
  if (!role) return false
  return role.permissions[perm] === true
}

export function getUserAccessibleProjects(user: AppUser): ProjectConfig[] {
  return mockProjects.filter((p) => p.allowedRoles.includes(user.roleId))
}

export function getUserAccessibleModules(user: AppUser, projectId: string): ProjectConfig["modules"] {
  const project = mockProjects.find((p) => p.id === projectId)
  if (!project) return []
  const role = getRoleById(user.roleId)
  if (!role) return []
  return project.modules.filter((m) => hasPermission(role, m.requiredPermission))
}

export function getPermissionCategories(): { category: string; permissions: typeof ALL_PERMISSIONS }[] {
  const map = new Map<string, typeof ALL_PERMISSIONS>()
  for (const p of ALL_PERMISSIONS) {
    if (!map.has(p.category)) map.set(p.category, [])
    map.get(p.category)!.push(p)
  }
  return Array.from(map.entries()).map(([category, permissions]) => ({ category, permissions }))
}
