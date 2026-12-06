import { type ReactNode } from "react"
import type { ClientProjectView } from "./client-access"
import { dateLabel, initials } from "./model"
import { calendarDay, progressLabel } from "./project-progress"
import { localScheduleDate } from "./domain/schedule-status"
import { ProjectScheduleDetails, useScheduleToday } from "./ScheduleStatus"
import InfoPopover from "./InfoPopover"
import { Badge, Button, Icon } from "./ui"
import "./project-monitoring.css"
import "./client-overview.css"

export default function ClientOverview({
  project,
  latest,
  photos,
  documents,
  latestPhoto,
  onNavigate,
  onDetails,
}: {
  project: ClientProjectView
  latest?: ClientProjectView["history"][number]
  photos: ReactNode
  documents: ReactNode
  latestPhoto?: ReactNode
  onNavigate: (page: string) => void
  onDetails: () => void
}) {
  const today = useScheduleToday()
  const overall = project.overallProgress
  const valid =
    typeof overall === "number" &&
    Number.isFinite(overall) &&
    overall >= 0 &&
    overall <= 100
  const completed = project.status === "completed"
  const stamp = Date.parse(project.completedAt ?? "")
  const completionDate =
    project.completedAt?.length === 10
      ? project.completedAt
      : Number.isFinite(stamp)
        ? localScheduleDate(new Date(stamp))
        : undefined
  const completionDay = calendarDay(completionDate),
    targetDay = calendarDay(project.end)
  const variance =
    completionDay !== null && targetDay !== null
      ? completionDay - targetDay
      : null
  const approved = project.checklist.filter(
    (item) => item.status === "approved",
  ).length
  return (
    <div className={`client-overview${completed ? " co-completion" : ""}`}>
      <header className="co-project-heading">
        <div>
          <p>
            {project.type} · {project.location || "Location not shared"}
          </p>
          <h1>{project.name}</h1>
        </div>
        <div className="co-heading-actions">
          <Button variant="text-button" onClick={onDetails}>
            Project details & contacts <Icon name="arrow" size={16} />
          </Button>
          <InfoPopover
            title="About your project progress"
            label="Help: project progress"
          >
            <p>
              Overall project progress is based on approved required activities
              across all applicable construction phases. Pending uploads earn no
              credit. If complete project totals are unavailable, no percentage
              is shown.
            </p>
          </InfoPopover>
        </div>
      </header>
      <section className="co-metrics" aria-label="Project highlights">
        <div aria-label={completed ? "Project completion" : "Project status"}>
          <span>Project status</span>
          <strong>{completed ? "Completed" : "Active"}</strong>
          {completed ? (
            <>
              <small>Your project has been handed over</small>
              {completionDate && completionDay !== null && (
                <time dateTime={completionDate}>
                  {dateLabel(completionDate)}
                </time>
              )}
            </>
          ) : (
            <small>Authorized project workspace</small>
          )}
        </div>
        <div>
          <span>Overall project progress</span>
          <strong>
            {valid ? `${progressLabel(overall)}%` : "Unavailable"}
          </strong>
          {valid ? (
            <progress
              aria-label="Overall project progress"
              value={overall}
              max={100}
            />
          ) : (
            <small>Complete approved activity totals are needed.</small>
          )}
        </div>
        <div>
          <span>{completed ? "Final phase" : "Current phase"}</span>
          <strong className="co-phase-name">
            {completed ? project.phases.at(-1) || project.phase : project.phase}
          </strong>
          <small>
            {completed
              ? "Project history remains available"
              : project.currentPhaseStatus}
          </small>
        </div>
      </section>
      <div className="co-bento-grid">
        <section className="co-card co-progress" aria-label="Project progress">
          <div className="co-heading">
            <h2>Construction progress</h2>
            <Badge tone="blue">
              {completed ? "Final record" : "Approved records"}
            </Badge>
          </div>
          <div className="co-progress-value">
            <strong>
              {valid ? progressLabel(overall) : "—"}
              <span>{valid ? "%" : ""}</span>
            </strong>
            <p>Overall project completion</p>
          </div>
          {valid && (
            <progress
              aria-label="Approved overall completion"
              value={overall}
              max={100}
            />
          )}
          <p className="co-progress-note">
            {valid
              ? "Based on approved required activities across all applicable phases."
              : "A percentage will appear when complete approved activity totals are available."}
          </p>
          <dl className="co-facts">
            <div>
              <dt>
                {completed
                  ? "Final construction phase"
                  : "Current construction phase"}
              </dt>
              <dd>
                {completed
                  ? project.phases.at(-1) || project.phase
                  : project.phase}
              </dd>
            </div>
            <div>
              <dt>Approved activities · current phase</dt>
              <dd>
                {project.checklist.length
                  ? `${approved} of ${project.checklist.length}`
                  : "Not available"}
              </dd>
            </div>
            <div>
              <dt>Target completion</dt>
              <dd>
                {targetDay !== null ? dateLabel(project.end!) : "Not set"}
              </dd>
            </div>
            {completed && (
              <div>
                <dt>Completion recorded</dt>
                <dd>
                  {completionDate && completionDay !== null
                    ? dateLabel(completionDate)
                    : "Not recorded"}
                </dd>
              </div>
            )}
          </dl>
          {completed && variance !== null && (
            <p className="co-progress-note">
              {variance === 0
                ? "Completed on the target date"
                : `Completed ${Math.abs(variance)} ${
                    Math.abs(variance) === 1 ? "day" : "days"
                  } ${variance < 0 ? "early" : "late"}`}
            </p>
          )}
          {!completed && (
            <ProjectScheduleDetails project={project} today={today} />
          )}
          <Button
            variant="text-button co-preview-link"
            onClick={() => onNavigate("Progress History")}
          >
            View progress history <Icon name="arrow" size={16} />
          </Button>
        </section>
        <section
          className="co-card co-update"
          aria-label="Latest project update"
        >
          <div className="co-heading">
            <h2>Latest project update</h2>
          </div>
          {latestPhoto && <div className="co-latest-photo">{latestPhoto}</div>}
          {latest ? (
            <div className="co-update-body">
              <time dateTime={latest.date}>
                {Number.isFinite(Date.parse(latest.date))
                  ? dateLabel(latest.date)
                  : "Date not shared"}
              </time>
              <h3>{latest.phase}</h3>
              <p>
                Recorded phase progress{" "}
                <strong>
                  {Number.isFinite(latest.progress) &&
                  latest.progress >= 0 &&
                  latest.progress <= 100
                    ? `${latest.progress}%`
                    : "Not available"}
                </strong>
              </p>
              <details key={latest.id}>
                <summary>View recorded note</summary>
                <p>{latest.text || "No note was recorded."}</p>
              </details>
            </div>
          ) : (
            <p className="co-empty">
              No shared updates yet. Approved project updates will appear here.
            </p>
          )}
          <Button
            variant="text-button co-preview-link"
            onClick={() => onNavigate("Progress History")}
          >
            View full update <Icon name="arrow" size={16} />
          </Button>
        </section>
        <section
          className="co-card co-details"
          aria-label="Shared project details"
        >
          <div className="co-heading">
            <h2>Project details</h2>
          </div>
          <dl className="co-facts">
            <div>
              <dt>Project type</dt>
              <dd>{project.type}</dd>
            </div>
            <div>
              <dt>Floor area</dt>
              <dd>{project.area ? `${project.area} m²` : "Not available"}</dd>
            </div>
            <div>
              <dt>Floors</dt>
              <dd>{project.floors || "Not available"}</dd>
            </div>
            <div>
              <dt>Target start</dt>
              <dd>
                {calendarDay(project.start) !== null
                  ? dateLabel(project.start)
                  : "Not set"}
              </dd>
            </div>
          </dl>
          <p className="co-progress-note">
            Only records shared with your account are shown.
          </p>
        </section>
        <section
          className="co-card co-shared-documents"
          aria-label="Shared documents"
        >
          <div className="co-heading">
            <h2>Shared documents</h2>
          </div>
          {documents}
          <Button
            variant="text-button co-preview-link"
            onClick={() => onNavigate("Project Documents")}
          >
            Open document library <Icon name="arrow" size={16} />
          </Button>
        </section>
        <section className="co-card co-contacts" aria-label="Project contacts">
          <div className="co-heading">
            <h2>Your project team</h2>
          </div>
          {project.contacts.map((contact, index) => (
            <div className="monitor-person" key={`${contact.role}-${index}`}>
              <span className="avatar" aria-hidden="true">
                {initials(contact.name)}
              </span>
              <div>
                <strong>{contact.name}</strong>
                <small>{contact.role}</small>
              </div>
            </div>
          ))}
          {!project.contacts.length && (
            <p className="co-empty">
              Your project team has not shared contact details yet.
            </p>
          )}
          <Button variant="text-button co-preview-link" onClick={onDetails}>
            View project contacts <Icon name="arrow" size={16} />
          </Button>
        </section>
        <section className="co-card co-photos" aria-label="Latest site photos">
          <div className="co-heading">
            <h2>Latest site photos</h2>
          </div>
          {photos}
          <Button
            variant="text-button co-preview-link"
            onClick={() => onNavigate("Site Photographs")}
          >
            View all site photos <Icon name="arrow" size={16} />
          </Button>
        </section>
      </div>
    </div>
  )
}
