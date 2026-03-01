"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react"
import {
  type AppUser,
  type RoleDefinition,
  type Permission,
  type ProjectConfig,
  mockUsers,
  mockRoles,
  mockProjects,
  getRoleById,
  hasPermission,
  getUserAccessibleProjects,
  getUserAccessibleModules,
} from "@/lib/rbac"

interface AuthContextValue {
  currentUser: AppUser
  currentRole: RoleDefinition
  allUsers: AppUser[]
  allRoles: RoleDefinition[]
  allProjects: ProjectConfig[]
  can: (perm: Permission) => boolean
  accessibleProjects: ProjectConfig[]
  accessibleModules: (projectId: string) => ProjectConfig["modules"]
  switchUser: (userId: string) => void
  updateUserRole: (userId: string, roleId: string) => void
  updateRolePermission: (roleId: string, perm: Permission, enabled: boolean) => void
  addRole: (role: RoleDefinition) => void
  deleteRole: (roleId: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be inside <AuthProvider />")
  return ctx
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AppUser[]>(() => [...mockUsers])
  const [roles, setRoles] = useState<RoleDefinition[]>(() => [...mockRoles])
  const [currentUserId, setCurrentUserId] = useState("u1") // Default: Alice (Administrator)

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? users[0],
    [users, currentUserId]
  )

  const currentRole = useMemo(
    () => getRoleById(currentUser.roleId) ?? roles.find((r) => r.id === currentUser.roleId) ?? roles[0],
    [currentUser.roleId, roles]
  )

  const can = useCallback(
    (perm: Permission) => {
      // find the LIVE role from state (not the cached import)
      const liveRole = roles.find((r) => r.id === currentUser.roleId)
      return hasPermission(liveRole, perm)
    },
    [roles, currentUser.roleId]
  )

  const accessibleProjects = useMemo(
    () => mockProjects.filter((p) => p.allowedRoles.includes(currentUser.roleId)),
    [currentUser.roleId]
  )

  const accessibleModules = useCallback(
    (projectId: string) => {
      const project = mockProjects.find((p) => p.id === projectId)
      if (!project) return []
      const role = roles.find((r) => r.id === currentUser.roleId)
      if (!role) return []
      return project.modules.filter((m) => hasPermission(role, m.requiredPermission))
    },
    [roles, currentUser.roleId]
  )

  const switchUser = useCallback((userId: string) => {
    setCurrentUserId(userId)
  }, [])

  const updateUserRole = useCallback((userId: string, roleId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, roleId } : u))
    )
  }, [])

  const updateRolePermission = useCallback(
    (roleId: string, perm: Permission, enabled: boolean) => {
      setRoles((prev) =>
        prev.map((r) =>
          r.id === roleId
            ? { ...r, permissions: { ...r.permissions, [perm]: enabled } }
            : r
        )
      )
    },
    []
  )

  const addRole = useCallback((role: RoleDefinition) => {
    setRoles((prev) => [...prev, role])
  }, [])

  const deleteRole = useCallback((roleId: string) => {
    setRoles((prev) => prev.filter((r) => r.id !== roleId))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      currentRole,
      allUsers: users,
      allRoles: roles,
      allProjects: mockProjects,
      can,
      accessibleProjects,
      accessibleModules,
      switchUser,
      updateUserRole,
      updateRolePermission,
      addRole,
      deleteRole,
    }),
    [currentUser, currentRole, users, roles, can, accessibleProjects, accessibleModules, switchUser, updateUserRole, updateRolePermission, addRole, deleteRole]
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
