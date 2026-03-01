"use client"

import { useState, useEffect } from "react"
import { formatDistanceToNow } from "date-fns"
import { mockSubmissions, type Submission, processFlows } from "@/lib/store"
import { StatusBadge } from "./status-badge"
import { SubmissionRowSkeleton } from "./skeleton-loaders"
import { Stepper } from "./stepper"
import {
  Laptop,
  Plane,
  CalendarDays,
  Package,
  Users,
  Wallet,
  ChevronRight,
  ArrowLeft,
  FileText,
  DollarSign,
  Building2,
  Flag,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { stepLabels } from "@/lib/store"

const iconMap: Record<string, typeof Laptop> = {
  laptop: Laptop,
  plane: Plane,
  calendar: CalendarDays,
  box: Package,
  users: Users,
  wallet: Wallet,
}

interface SubmissionsListProps {
  filter?: "all" | "pending" | "approved" | "rejected" | "needs-info"
  title: string
  description: string
}

export function SubmissionsList({ filter = "all", title, description }: SubmissionsListProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  const filteredSubmissions =
    filter === "all"
      ? mockSubmissions
      : mockSubmissions.filter((s) => s.status === filter)

  if (selectedSubmission) {
    const flow = processFlows.find((p) => p.id === selectedSubmission.processType)
    const FlowIcon = iconMap[flow?.icon || "box"] || Package

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedSubmission(null)}
            className="text-foreground"
            aria-label="Back to list"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">
                {selectedSubmission.title}
              </h1>
              <StatusBadge status={selectedSubmission.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {selectedSubmission.requestId} &middot;{" "}
              {formatDistanceToNow(selectedSubmission.submittedAt, { addSuffix: true })}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 lg:p-6">
          <Stepper
            steps={stepLabels}
            currentStep={selectedSubmission.currentStep}
          />
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">Request Details</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <FileText className="mt-0.5 size-4 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Process Type</dt>
                <dd className="text-sm font-medium text-foreground">{flow?.title}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Flag className="mt-0.5 size-4 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Priority</dt>
                <dd className="text-sm font-medium text-foreground">{selectedSubmission.priority}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 size-4 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Department</dt>
                <dd className="text-sm font-medium text-foreground">{selectedSubmission.department}</dd>
              </div>
            </div>
            {selectedSubmission.amount && (
              <div className="flex items-start gap-2">
                <DollarSign className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                  <dt className="text-xs text-muted-foreground">Amount</dt>
                  <dd className="text-sm font-medium text-foreground">
                    ${selectedSubmission.amount.toLocaleString()}
                  </dd>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2 sm:col-span-2">
              <FileText className="mt-0.5 size-4 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Description</dt>
                <dd className="text-sm text-foreground leading-relaxed">{selectedSubmission.description}</dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <SubmissionRowSkeleton key={i} />
          ))
        ) : filteredSubmissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-12 text-center">
            <Package className="size-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium text-foreground">No submissions found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Items matching this filter will appear here.
            </p>
          </div>
        ) : (
          filteredSubmissions.map((submission) => {
            const flow = processFlows.find(
              (p) => p.id === submission.processType
            )
            const FlowIcon = iconMap[flow?.icon || "box"] || Package

            return (
              <button
                key={submission.id}
                onClick={() => setSelectedSubmission(submission)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition-colors",
                  "hover:border-primary/30 hover:bg-accent/50"
                )}
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent">
                  <FlowIcon className="size-4 text-primary" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-card-foreground">
                      {submission.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{submission.requestId}</span>
                    <span>&middot;</span>
                    <span>
                      {formatDistanceToNow(submission.submittedAt, {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
                <StatusBadge status={submission.status} />
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
