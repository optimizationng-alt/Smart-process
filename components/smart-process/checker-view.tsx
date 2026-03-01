"use client"

import { useState, useEffect } from "react"
import { formatDistanceToNow } from "date-fns"
import {
  mockSubmissions,
  mockAuditTrail,
  processFlows,
  stepLabels,
  type Submission,
} from "@/lib/store"
import { StatusBadge } from "./status-badge"
import { AuditTimeline } from "./audit-timeline"
import { Stepper } from "./stepper"
import { SubmissionRowSkeleton, CheckerDetailSkeleton } from "./skeleton-loaders"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Laptop,
  Plane,
  CalendarDays,
  Package,
  Users,
  Wallet,
  ChevronRight,
  CheckCircle2,
  XCircle,
  MessageSquare,
  FileText,
  Flag,
  Building2,
  DollarSign,
  Paperclip,
  ArrowLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const iconMap: Record<string, typeof Laptop> = {
  laptop: Laptop,
  plane: Plane,
  calendar: CalendarDays,
  box: Package,
  users: Users,
  wallet: Wallet,
}

export function CheckerView() {
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [comment, setComment] = useState("")

  const pendingSubmissions = mockSubmissions.filter(
    (s) => s.status === "pending" || s.status === "needs-info"
  )

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  const handleAction = (action: "approve" | "reject" | "clarify") => {
    if (!comment.trim() && action !== "approve") {
      toast.error("Please add a comment before proceeding.")
      return
    }

    const messages = {
      approve: "Request approved successfully!",
      reject: "Request has been rejected.",
      clarify: "Clarification request sent to submitter.",
    }

    toast.success(messages[action], {
      description: `${selectedSubmission?.requestId} - ${selectedSubmission?.title}`,
    })
    setSelectedSubmission(null)
    setComment("")
  }

  if (selectedSubmission) {
    const flow = processFlows.find((p) => p.id === selectedSubmission.processType)

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedSubmission(null)
              setComment("")
            }}
            className="text-foreground lg:hidden"
            aria-label="Back to list"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-foreground">
                {selectedSubmission.requestId}
              </h1>
              <StatusBadge status={selectedSubmission.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              Submitted by {selectedSubmission.submittedBy}{" "}
              {formatDistanceToNow(selectedSubmission.submittedAt, {
                addSuffix: true,
              })}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedSubmission(null)
              setComment("")
            }}
            className="hidden lg:flex text-foreground"
            aria-label="Back to list"
          >
            <ArrowLeft className="size-4" />
          </Button>
        </div>

        {/* Stepper */}
        <div className="rounded-xl border border-border bg-card p-4 lg:p-6">
          <Stepper steps={stepLabels} currentStep={selectedSubmission.currentStep} />
        </div>

        {/* Split screen: Data + Actions */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left: Data Sheet (60%) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">
                Request Summary
              </h2>
              <dl className="space-y-4">
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <dt className="text-xs text-muted-foreground">Title</dt>
                    <dd className="text-sm font-medium text-foreground">
                      {selectedSubmission.title}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <dt className="text-xs text-muted-foreground">Process</dt>
                    <dd className="text-sm font-medium text-foreground">
                      {flow?.title}
                    </dd>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Flag className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Priority</dt>
                      <dd className="text-sm font-medium text-foreground">
                        {selectedSubmission.priority}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Department</dt>
                      <dd className="text-sm font-medium text-foreground">
                        {selectedSubmission.department}
                      </dd>
                    </div>
                  </div>
                </div>
                {selectedSubmission.amount && (
                  <div className="flex items-start gap-3">
                    <DollarSign className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Amount</dt>
                      <dd className="text-sm font-medium text-foreground">
                        ${selectedSubmission.amount.toLocaleString()}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <dt className="text-xs text-muted-foreground">Description</dt>
                    <dd className="text-sm text-foreground leading-relaxed">
                      {selectedSubmission.description}
                    </dd>
                  </div>
                </div>
                {selectedSubmission.attachments && selectedSubmission.attachments.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Paperclip className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Attachments</dt>
                      <dd className="mt-1 flex flex-wrap gap-2">
                        {selectedSubmission.attachments.map((file) => (
                          <span
                            key={file}
                            className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground"
                          >
                            <Paperclip className="size-3" />
                            {file}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            {/* Audit Timeline */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">
                Activity Timeline
              </h2>
              <AuditTimeline entries={mockAuditTrail} />
            </div>
          </div>

          {/* Right: Action Panel (40%) */}
          <div className="lg:col-span-2">
            <div className="sticky top-20 rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">
                Decision
              </h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="checker-comment" className="text-foreground">
                    Comment <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="checker-comment"
                    placeholder="Add your review comments..."
                    className="mt-1.5 min-h-28"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => handleAction("approve")}
                    className="w-full gap-2 bg-success text-success-foreground hover:bg-success/90"
                  >
                    <CheckCircle2 className="size-4" />
                    Approve
                  </Button>
                  <Button
                    onClick={() => handleAction("reject")}
                    variant="outline"
                    className="w-full gap-2 border-destructive text-destructive hover:bg-destructive/10"
                  >
                    <XCircle className="size-4" />
                    Reject
                  </Button>
                  <Button
                    onClick={() => handleAction("clarify")}
                    variant="outline"
                    className="w-full gap-2 border-info text-info hover:bg-info/10"
                  >
                    <MessageSquare className="size-4" />
                    Request Clarification
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Mobile: use tabs. Desktop: list
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Pending Actions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and take action on submitted requests.
        </p>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <SubmissionRowSkeleton key={i} />
          ))
        ) : pendingSubmissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-12 text-center">
            <CheckCircle2 className="size-10 text-success" />
            <p className="mt-3 text-sm font-medium text-foreground">
              All caught up!
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              No pending items require your attention.
            </p>
          </div>
        ) : (
          pendingSubmissions.map((submission) => {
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
                  <span className="truncate text-sm font-medium text-card-foreground">
                    {submission.title}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{submission.requestId}</span>
                    <span>&middot;</span>
                    <span>{submission.submittedBy}</span>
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
