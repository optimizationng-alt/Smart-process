"use client"

import { useState } from "react"
import { TopBar } from "./top-bar"
import { SidebarNav, type AppView } from "./sidebar-nav"
import { MakerView } from "./maker-view"
import { SubmissionsList } from "./submissions-list"
import { CheckerView } from "./checker-view"
import { InverterDashboard } from "@/components/inverter-dashboard/inverter-dashboard"
import { mockSubmissions } from "@/lib/store"
import { ScrollArea } from "@/components/ui/scroll-area"

export function AppShell() {
  const [currentView, setCurrentView] = useState<AppView>("new-request")
  const [mobileOpen, setMobileOpen] = useState(false)

  const pendingCount = mockSubmissions.filter(
    (s) => s.status === "pending" || s.status === "needs-info"
  ).length

  return (
    <div className="flex h-dvh flex-col bg-background">
      <TopBar onToggleSidebar={() => setMobileOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        <SidebarNav
          currentView={currentView}
          onNavigate={setCurrentView}
          pendingCount={pendingCount}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />

        <main className="flex-1 overflow-y-auto">
          <div className={`mx-auto p-4 lg:p-8 ${currentView === "inverter-dashboard" ? "max-w-7xl" : "max-w-5xl"}`}>
            {currentView === "new-request" && <MakerView />}
            {currentView === "my-submissions" && (
              <SubmissionsList
                title="My Submissions"
                description="Track the status of all your submitted requests."
              />
            )}
            {currentView === "pending-actions" && <CheckerView />}
            {currentView === "history" && (
              <SubmissionsList
                title="History"
                description="Browse completed and archived submissions."
                filter="approved"
              />
            )}
            {currentView === "inverter-dashboard" && <InverterDashboard />}
          </div>
        </main>
      </div>
    </div>
  )
}
