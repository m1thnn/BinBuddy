import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  FileImage,
  Filter,
  Leaf,
  LockKeyhole,
  MapPin,
  Medal,
  PackageCheck,
  QrCode,
  Recycle,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import { BinBuddyLayout } from "@/components/BinBuddyLayout";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { formatLongDate, formatReportDate, reportSort, statusSteps, statusTone } from "@/lib/binbuddy";
import { dustbins, leaderboard, sampleReports, type Dustbin, type Report, type ReportStatus, type ReportType } from "@shared/binbuddy";

const reportTypes: ReportType[] = ["Overflowing dustbin", "Damaged dustbin", "Missing dustbin", "Garbage scattered", "Cleaning required"];

export default function BinBuddyApp() {
  const [path, setPath] = useLocation();
  const [role, setRole] = useState<"student" | "admin">(() => {
    try { return localStorage.getItem("binbuddy-role") === "admin" ? "admin" : "student"; } catch { return "student"; }
  });
  const [lastCreatedId, setLastCreatedId] = useState<string | undefined>();
  const utils = trpc.useUtils();
  const reportsQuery = trpc.reports.list.useQuery();
  const reports = reportsQuery.data ?? sampleReports;
  const createReport = trpc.reports.create.useMutation({
    onSuccess: async report => {
      setLastCreatedId(report.id);
      await utils.reports.list.invalidate();
    },
  });
  const updateStatus = trpc.reports.updateStatus.useMutation({
    onSuccess: async () => { await utils.reports.list.invalidate(); },
  });

  const enterDemo = (nextRole: "student" | "admin") => {
    setRole(nextRole);
    try { localStorage.setItem("binbuddy-role", nextRole); } catch { /* private browsing */ }
  };

  if (path.startsWith("/login")) return <LoginPage role={role} onEnter={enterDemo} />;

  const page = path === "/" ? (
    <DashboardPage reports={reports} onNavigate={setPath} />
  ) : path.startsWith("/report") ? (
    <ReportPage
      initialBinId={new URLSearchParams(window.location.search).get("bin") ?? undefined}
      onSubmit={async input => {
        const created = await createReport.mutateAsync(input);
        return created;
      }}
      isSubmitting={createReport.isPending}
      submissionError={createReport.error?.message}
      lastCreatedId={lastCreatedId}
      onTrack={() => setPath(`/track?report=${lastCreatedId ?? ""}`)}
    />
  ) : path.startsWith("/track") ? (
    <TrackPage reports={reports} initialId={new URLSearchParams(window.location.search).get("report") ?? lastCreatedId} />
  ) : path.startsWith("/locations") ? (
    <LocationsPage />
  ) : path.startsWith("/guide") ? (
    <GuidePage />
  ) : path.startsWith("/eco-points") ? (
    <EcoPointsPage />
  ) : path.startsWith("/admin") ? (
    <AdminPage reports={reports} onUpdate={input => updateStatus.mutateAsync(input)} isUpdating={updateStatus.isPending} />
  ) : (
    <NotFoundPanel />
  );

  return <BinBuddyLayout role={role}>{page}</BinBuddyLayout>;
}

function DashboardPage({ reports, onNavigate }: { reports: Report[]; onNavigate: (path: string) => void }) {
  const sortedReports = reportSort(reports).slice(0, 4);
  const pending = reports.filter(report => report.status === "Submitted" || report.status === "Under Review").length;
  const active = reports.filter(report => report.status === "Cleaning in Progress").length;
  const resolved = reports.filter(report => report.status === "Resolved").length;
  return (
    <div className="bb-page bb-dashboard-page">
      <div className="bb-page-intro">
        <div><p className="bb-eyebrow">Thursday, 10 December 2026 <span className="bb-sample-pill">SAMPLE VIEW</span></p><h1>Keep the campus moving.</h1><p className="bb-page-subtitle">One clear signal can get the right team to the right bin faster.</p></div>
        <Link href="/report" className="bb-button bb-button-primary"><PlusIcon /> Report a problem</Link>
      </div>

      <div className="bb-demo-banner"><Sparkles size={17} /><span><strong>Demo data is on.</strong> Metrics and reports below are representative campus activity, not live operations.</span><button onClick={() => onNavigate("/report")}>Create a real-looking report <ArrowUpRight size={14} /></button></div>

      <section className="bb-stat-grid" aria-label="Waste management overview">
        <StatCard label="Registered dustbins" value="128" note="Across 9 campus zones" icon={<Trash2 size={18} />} tone="green" />
        <StatCard label="Pending complaints" value={String(pending + 7)} note="3 need review today" icon={<Clock3 size={18} />} tone="amber" />
        <StatCard label="Being addressed" value={String(active + 3)} note="Housekeeping on it" icon={<Zap size={18} />} tone="blue" />
        <StatCard label="Resolved this month" value={String(72 + resolved)} note="94% within one day" icon={<CheckCircle2 size={18} />} tone="navy" />
      </section>

      <div className="bb-dashboard-grid">
        <section className="bb-card bb-hero-card">
          <div className="bb-hero-top"><div><p className="bb-eyebrow">Today on campus</p><h2>Small actions, cleaner corners.</h2><p>Report overflow, damage, or scattered waste in under a minute. Your report gets a trackable ID and helps staff see patterns.</p></div><div className="bb-hero-mark"><Recycle size={39} strokeWidth={1.6} /><span>+20</span></div></div>
          <div className="bb-hero-actions"><Link href="/report" className="bb-button bb-button-dark"><PlusIcon /> Start a report</Link><Link href="/track" className="bb-text-link">Track an existing report <ChevronRight size={15} /></Link></div>
          <div className="bb-hero-footer"><span><span className="bb-live-dot" /> 12 reports received today</span><span>Last sample sync 09:00</span></div>
        </section>
        <section className="bb-card bb-activity-card"><div className="bb-card-heading"><div><p className="bb-eyebrow">Activity pulse</p><h3>Reports this week</h3></div><button className="bb-icon-button" aria-label="View report activity"><ArrowUpRight size={17} /></button></div><div className="bb-chart"><div className="bb-chart-y"><span>24</span><span>16</span><span>8</span><span>0</span></div><div className="bb-bars">{[12, 16, 10, 20, 17, 23, 14].map((height, i) => <div className="bb-bar-column" key={i}><div className={`bb-bar ${i === 5 ? "highlight" : ""}`} style={{ height: `${height * 3}px` }} /><span>{["M", "T", "W", "T", "F", "S", "S"][i]}</span></div>)}</div></div><div className="bb-chart-foot"><span><i className="bb-legend-dot green" /> Reports</span><strong>+18% <span>vs last week</span></strong></div></section>
      </div>

      <div className="bb-section-heading"><div><p className="bb-eyebrow">Live-looking sample feed</p><h2>Recent reports</h2></div><Link href="/track" className="bb-text-link">View all reports <ChevronRight size={15} /></Link></div>
      <section className="bb-card bb-reports-table-wrap"><div className="bb-reports-table"><div className="bb-table-row bb-table-head"><span>Report</span><span>Location</span><span>Reported</span><span>Status</span><span /></div>{sortedReports.map(report => <ReportRow key={report.id} report={report} onClick={() => onNavigate(`/track?report=${report.id}`)} />)}</div></section>
      <div className="bb-bottom-grid"><section className="bb-card bb-tip-card"><div className="bb-tip-icon"><Leaf size={20} /></div><div><p className="bb-eyebrow">One good habit</p><h3>Sort before you drop.</h3><p>Wet waste belongs in green bins. Clean, dry packaging can be recycled.</p><Link href="/guide" className="bb-text-link">Open the guide <ChevronRight size={15} /></Link></div></section><section className="bb-card bb-mini-action"><div><p className="bb-eyebrow">Your participation</p><h3>420 <span>Eco Points</span></h3><p>You're 120 points from the next campus perk.</p></div><Link href="/eco-points" className="bb-round-arrow"><ArrowUpRight size={17} /></Link></section></div>
    </div>
  );
}

function ReportPage({ initialBinId, onSubmit, isSubmitting, submissionError, lastCreatedId, onTrack }: { initialBinId?: string; onSubmit: (input: { type: ReportType; location: string; description: string; submittedAt: string; binId?: string; hasPhoto?: boolean }) => Promise<Report>; isSubmitting: boolean; submissionError?: string; lastCreatedId?: string; onTrack: () => void }) {
  const selectedBin = dustbins.find(bin => bin.id === initialBinId);
  const [type, setType] = useState<ReportType>("Overflowing dustbin");
  const [location, setLocation] = useState(selectedBin?.location ?? "");
  const [description, setDescription] = useState("");
  const [submittedAt, setSubmittedAt] = useState(new Date().toISOString().slice(0, 16));
  const [photoName, setPhotoName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<Report | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!location.trim() || description.trim().length < 10) { setError("Add a campus location and at least 10 characters describing the issue."); return; }
    setError("");
    const created = await onSubmit({ type, location, description, submittedAt: new Date(submittedAt).toISOString(), binId: selectedBin?.id, hasPhoto: Boolean(photoName) });
    setSuccess(created);
  };

  return <div className="bb-page"><div className="bb-page-intro"><div><p className="bb-eyebrow">Student reporting</p><h1>Report a problem.</h1><p className="bb-page-subtitle">Give housekeeping the detail they need to act quickly.</p></div><div className="bb-step-note"><span className="bb-step-number">01</span><span>Usually takes<br /><strong>under 1 min</strong></span></div></div>
    {selectedBin ? <div className="bb-qr-prefill"><QrCode size={19} /><div><strong>Reporting from {selectedBin.id}</strong><span>{selectedBin.location} · {selectedBin.wasteType}</span></div><span className="bb-status-chip success">QR location linked</span></div> : null}
    {success ? <div className="bb-success-panel"><div className="bb-success-icon"><Check size={22} /></div><div><p className="bb-eyebrow">Submission confirmed by the demo service</p><h2>Report ID: {success.id}</h2><p>Your report is recorded as <strong>{success.status}</strong>. Save the ID to follow its progress.</p><div className="bb-success-actions"><button className="bb-button bb-button-dark" onClick={onTrack}>Track this report <ArrowUpRight size={16} /></button><Link href="/" className="bb-button bb-button-quiet">Back to overview</Link></div></div></div> : null}
    <form className="bb-report-layout" onSubmit={submit}><section className="bb-card bb-form-card"><div className="bb-card-heading"><div><p className="bb-eyebrow">Report details</p><h2>What needs attention?</h2></div><span className="bb-required-note">All fields marked * are required</span></div><div className="bb-field"><label htmlFor="report-type">Problem type <span>*</span></label><select id="report-type" value={type} onChange={event => setType(event.target.value as ReportType)}>{reportTypes.map(item => <option key={item}>{item}</option>)}</select></div><div className="bb-field"><label htmlFor="report-location">Campus location <span>*</span></label><div className="bb-input-with-icon"><MapPin size={17} /><input id="report-location" value={location} onChange={event => setLocation(event.target.value)} placeholder="e.g. North Quad · Block C" /></div></div><div className="bb-field"><label htmlFor="report-description">Describe the issue <span>*</span></label><textarea id="report-description" value={description} onChange={event => setDescription(event.target.value)} placeholder="What did you notice? Add useful context such as time, access, or nearby landmarks." rows={5} /><span className="bb-field-helper">{description.length}/1000 characters</span></div><div className="bb-form-two-col"><div className="bb-field"><label htmlFor="report-date">Date & time <span>*</span></label><input id="report-date" type="datetime-local" value={submittedAt} onChange={event => setSubmittedAt(event.target.value)} /></div><div className="bb-field"><label htmlFor="report-photo">Photograph</label><label className="bb-upload"><Upload size={17} /><span>{photoName || "Upload a photo"}<small>JPG, PNG up to 10MB</small></span><input id="report-photo" type="file" accept="image/*" onChange={event => setPhotoName(event.target.files?.[0]?.name ?? "")} /></label></div></div>{error || submissionError ? <div className="bb-form-error"><X size={16} />{error || submissionError}</div> : null}<div className="bb-form-footer"><span className="bb-privacy-note"><LockKeyhole size={14} /> Used only to improve campus services.</span><button type="submit" className="bb-button bb-button-primary" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit report"}<ArrowUpRight size={16} /></button></div></section><aside className="bb-form-aside"><div className="bb-aside-number">01</div><h3>Make it specific.</h3><p>A nearby landmark or bin ID helps staff reach the right place without a follow-up call.</p><div className="bb-aside-divider" /><div className="bb-aside-check"><CheckCircle2 size={16} /><span>Every report gets a unique ID</span></div><div className="bb-aside-check"><CheckCircle2 size={16} /><span>Duplicate reports are grouped</span></div><div className="bb-aside-check"><CheckCircle2 size={16} /><span>Valid reports earn Eco Points</span></div></aside></form>
  </div>;
}

function TrackPage({ reports, initialId }: { reports: Report[]; initialId?: string }) {
  const [query, setQuery] = useState(initialId ?? "BB-2026-0042");
  const [searched, setSearched] = useState(initialId ?? "BB-2026-0042");
  const report = reports.find(item => item.id.toLowerCase() === searched.toLowerCase().trim());
  return <div className="bb-page"><div className="bb-page-intro"><div><p className="bb-eyebrow">Report tracking</p><h1>See what’s happening.</h1><p className="bb-page-subtitle">Search by report ID to follow the next step.</p></div><Link href="/report" className="bb-button bb-button-primary"><PlusIcon /> New report</Link></div><section className="bb-search-panel"><div className="bb-search-copy"><span className="bb-search-icon"><Search size={19} /></span><div><h2>Find a report</h2><p>Try a sample ID or the ID from your confirmation.</p></div></div><form className="bb-track-search" onSubmit={event => { event.preventDefault(); setSearched(query); }}><input value={query} onChange={event => setQuery(event.target.value)} placeholder="BB-2026-0042" aria-label="Report ID" /><button className="bb-button bb-button-dark" type="submit">Search <ArrowUpRight size={16} /></button></form><div className="bb-sample-searches"><span>Try sample:</span>{reports.slice(0, 3).map(item => <button key={item.id} onClick={() => { setQuery(item.id); setSearched(item.id); }}>{item.id}</button>)}</div></section>{report ? <TrackDetail report={report} /> : <div className="bb-empty-state"><Search size={25} /><h2>No report found</h2><p>Check the ID and try again. A report ID looks like BB-2026-0042.</p></div>}</div>;
}

function TrackDetail({ report }: { report: Report }) {
  const currentIndex = statusSteps.indexOf(report.status);
  return <div className="bb-track-layout"><section className="bb-card bb-track-main"><div className="bb-track-title"><div><p className="bb-eyebrow">Report {report.id}</p><h2>{report.type}</h2><p>{report.location}</p></div><span className={`bb-status-chip ${statusTone(report.status)}`}><span />{report.status}</span></div><div className="bb-timeline">{statusSteps.map((step, index) => <div className={`bb-timeline-item ${index <= currentIndex ? "done" : ""} ${index === currentIndex ? "current" : ""}`} key={step}><div className="bb-timeline-dot">{index < currentIndex ? <Check size={13} /> : index === currentIndex ? <span /> : null}</div><div><strong>{step}</strong><span>{index === 0 ? formatLongDate(report.submittedAt) : index < currentIndex ? "Sample status update recorded" : index === currentIndex ? "Current status" : "Waiting for previous step"}</span></div></div>)}</div><div className="bb-track-footer"><span><FileImage size={15} /> {report.hasPhoto ? "Photo attached" : "No photo attached"}</span><span><Award size={15} /> {report.points} Eco Points when validated</span></div></section><aside className="bb-card bb-track-aside"><p className="bb-eyebrow">Report details</p><div className="bb-detail-list"><div><span>Submitted</span><strong>{formatReportDate(report.submittedAt)}</strong></div><div><span>Reported by</span><strong>{report.reporter}</strong></div><div><span>Dustbin ID</span><strong>{report.binId ?? "Not linked"}</strong></div><div><span>Assigned to</span><strong>{report.assignee ?? "Awaiting assignment"}</strong></div></div><div className="bb-track-note"><ShieldCheck size={17} /><span>Status updates are posted by authorized housekeeping staff.</span></div></aside></div>;
}

function LocationsPage() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => dustbins.filter(bin => `${bin.id} ${bin.location} ${bin.wasteType}`.toLowerCase().includes(query.toLowerCase())), [query]);
  return <div className="bb-page"><div className="bb-page-intro"><div><p className="bb-eyebrow">Campus directory</p><h1>Find a dustbin.</h1><p className="bb-page-subtitle">Browse registered locations and report from the exact spot.</p></div><span className="bb-outline-stat"><strong>128</strong> registered bins</span></div><div className="bb-directory-toolbar"><div className="bb-input-with-icon"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search location, bin ID, or waste type" /></div><span><span className="bb-live-dot" /> Directory sample · updated today</span></div><div className="bb-location-grid">{filtered.map(bin => <LocationCard key={bin.id} bin={bin} />)}</div>{filtered.length === 0 ? <div className="bb-empty-state"><MapPin size={25} /><h2>No dustbins match that search</h2><p>Try a campus zone, bin ID, or waste type.</p></div> : null}<div className="bb-info-banner"><QrCode size={20} /><div><strong>Every registered bin has a QR code.</strong><span>Scan it on campus to open a pre-filled report form linked to that location.</span></div><Link href="/report?bin=BB-NQ-03" className="bb-text-link">Try the QR flow <ChevronRight size={15} /></Link></div></div>;
}

function LocationCard({ bin }: { bin: Dustbin }) {
  const tone = bin.status === "Available" ? "success" : bin.status === "Needs attention" ? "warning" : "neutral";
  return <section className="bb-card bb-location-card"><div className="bb-location-card-top"><span className={`bb-status-chip ${tone}`}><span />{bin.status}</span><span className="bb-bin-id">{bin.id}</span></div><h3>{bin.location}</h3><div className="bb-location-meta"><span><Recycle size={14} /> {bin.wasteType}</span><span><Clock3 size={14} /> Serviced {bin.lastServiced}</span></div><div className="bb-fill-row"><span>Fill level</span><div className="bb-fill-track"><span className={bin.fillLevel > 75 ? "high" : ""} style={{ width: `${bin.fillLevel}%` }} /></div><strong>{bin.fillLevel}%</strong></div><div className="bb-location-actions"><Link href={`/report?bin=${bin.id}`} className="bb-button bb-button-quiet">Report from here <ArrowUpRight size={15} /></Link><button className="bb-icon-button" aria-label={`Show QR code for ${bin.id}`} onClick={() => window.alert(`Demo QR token for ${bin.id}: binbuddy.app/report?bin=${bin.id}`)}><QrCode size={17} /></button></div></section>;
}

function GuidePage() {
  const categories = [
    { title: "Wet waste", color: "green", icon: <Leaf size={23} />, copy: "Food scraps and other biodegradable material.", examples: "Fruit peels · tea leaves · leftover food", action: "Green bin" },
    { title: "Dry waste", color: "blue", icon: <PackageCheck size={23} />, copy: "Clean, dry packaging and non-biodegradable waste.", examples: "Paper · cartons · clean wrappers", action: "Blue bin" },
    { title: "Recyclable waste", color: "cyan", icon: <Recycle size={23} />, copy: "Material that can return to a processing stream.", examples: "Glass · metal cans · sorted plastic", action: "Keep it clean" },
    { title: "E-waste", color: "purple", icon: <Zap size={23} />, copy: "Discarded electronics and accessories.", examples: "Cables · batteries · old chargers", action: "E-waste point" },
    { title: "Hazardous waste", color: "red", icon: <ShieldCheck size={23} />, copy: "Material that needs controlled handling.", examples: "Chemicals · sharps · medical waste", action: "Ask staff first" },
  ];
  return <div className="bb-page"><div className="bb-page-intro"><div><p className="bb-eyebrow">Campus quick guide</p><h1>Sort with confidence.</h1><p className="bb-page-subtitle">A simple way to keep useful material in the right stream.</p></div><div className="bb-guide-score"><span>Sorting saves</span><strong>1.4 kg</strong><small>of mixed waste per student / week</small></div></div><div className="bb-guide-callout"><div className="bb-guide-callout-icon"><Recycle size={27} /></div><div><p className="bb-eyebrow">The 10-second check</p><h2>Is it wet, clean, or special?</h2><p>When in doubt, keep recyclables dry and ask a staff member before placing anything hazardous.</p></div></div><div className="bb-guide-grid">{categories.map(category => <section className={`bb-card bb-guide-card ${category.color}`} key={category.title}><div className="bb-guide-card-top"><span className="bb-guide-icon">{category.icon}</span><span className="bb-guide-action">{category.action}</span></div><h3>{category.title}</h3><p>{category.copy}</p><div className="bb-guide-examples"><strong>Examples</strong><span>{category.examples}</span></div></section>)}</div><div className="bb-privacy-note bb-guide-footnote"><LockKeyhole size={14} /> Do not place personal documents, medication, batteries, or chemicals into general campus bins.</div></div>;
}

function EcoPointsPage() {
  return <div className="bb-page"><div className="bb-page-intro"><div><p className="bb-eyebrow">Participation program</p><h1>Good work adds up.</h1><p className="bb-page-subtitle">Earn points for useful signals and verified campus actions.</p></div><span className="bb-points-badge"><Sparkles size={16} /> 420 points</span></div><div className="bb-eco-grid"><section className="bb-card bb-points-card"><div className="bb-points-top"><div><p className="bb-eyebrow">Your Eco Points</p><h2>420</h2><p>Level 3 · Campus caretaker</p></div><div className="bb-medal"><Medal size={30} /></div></div><div className="bb-progress-label"><span>Next reward</span><strong>120 points to go</strong></div><div className="bb-progress-track"><span style={{ width: "78%" }} /></div><div className="bb-points-rule"><span><CheckCircle2 size={15} /> Valid report</span><strong>+20</strong><span><Users size={15} /> Clean-up activity</span><strong>+50</strong></div></section><section className="bb-card bb-reward-card"><div className="bb-reward-art"><Award size={25} /></div><div><p className="bb-eyebrow">Next reward</p><h3>Community champion</h3><p>Unlock a reusable campus kit at 540 points.</p><span className="bb-reward-note">Verified participation only</span></div></section></div><div className="bb-eco-columns"><section className="bb-card"><div className="bb-card-heading"><div><p className="bb-eyebrow">Participation history</p><h2>Your recent impact</h2></div><button className="bb-button bb-button-quiet">This month <ChevronDown size={15} /></button></div><div className="bb-history-list"><HistoryItem icon={<MapPin size={16} />} title="Report validated · North Quad" date="Today, 08:35" points="+20" /><HistoryItem icon={<Users size={16} />} title="Cleanup drive · Library Walk" date="08 Dec 2026" points="+50" /><HistoryItem icon={<MapPin size={16} />} title="Report validated · East Gate" date="05 Dec 2026" points="+20" /></div><div className="bb-safeguard"><ShieldCheck size={16} /><span>Duplicate reports and false signals do not earn points. Staff validation keeps the program fair.</span></div></section><section className="bb-card bb-leaderboard"><div className="bb-card-heading"><div><p className="bb-eyebrow">Campus leaderboard</p><h2>Who is showing up?</h2></div><button className="bb-icon-button" aria-label="Leaderboard info"><ArrowUpRight size={17} /></button></div>{leaderboard.map((person, index) => <div className={`bb-leader-row ${person.name === "You" ? "is-you" : ""}`} key={person.name}><span className="bb-rank">{index < 3 ? <Medal size={14} /> : index + 1}</span><span className="bb-avatar bb-avatar-small">{person.initials}</span><div><strong>{person.name}</strong><span>{person.reports} validated reports</span></div><b>{person.points}</b></div>)}</section></div></div>;
}

function AdminPage({ reports, onUpdate, isUpdating }: { reports: Report[]; onUpdate: (input: { id: string; status: ReportStatus; assignee?: string }) => Promise<Report>; isUpdating: boolean }) {
  const [filter, setFilter] = useState<ReportStatus | "All">("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const filtered = reports.filter(report => (filter === "All" || report.status === filter) && `${report.id} ${report.location} ${report.type}`.toLowerCase().includes(query.toLowerCase()));
  const saveStatus = async (report: Report, status: ReportStatus) => { await onUpdate({ id: report.id, status, assignee: report.assignee ?? "Ravi K." }); setNotice(`${report.id} updated to ${status}.`); setTimeout(() => setNotice(""), 2600); };
  return <div className="bb-page"><div className="bb-page-intro"><div><p className="bb-eyebrow">Authorized staff · Demo role</p><h1>Keep work moving.</h1><p className="bb-page-subtitle">Review reports, assign a person, and post a clear status update.</p></div><span className="bb-admin-badge"><ShieldCheck size={16} /> Admin access</span></div><div className="bb-admin-notice"><LockKeyhole size={17} /><span><strong>Role-protected workspace.</strong> In production, this view is limited to authenticated housekeeping staff.</span></div><section className="bb-admin-metrics"><AdminMetric label="Open queue" value={String(reports.filter(item => item.status !== "Resolved").length)} note="Needs a staff action" icon={<Clock3 size={17} />} /><AdminMetric label="Resolved this week" value="36" note="+12% vs last week" icon={<CheckCircle2 size={17} />} /><AdminMetric label="Avg. response" value="3h 18m" note="Sample service metric" icon={<Zap size={17} />} /><AdminMetric label="Active staff" value="8" note="Across 9 campus zones" icon={<Users size={17} />} /></section><section className="bb-card bb-admin-table-card"><div className="bb-card-heading bb-admin-heading"><div><p className="bb-eyebrow">Operations queue</p><h2>Submitted reports</h2></div><button className="bb-button bb-button-quiet" onClick={() => setNotice("Export prepared for the demo queue.")}><ArrowUpRight size={15} /> Export queue</button></div><div className="bb-admin-filters"><div className="bb-input-with-icon"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search ID, location, or issue" /></div><div className="bb-filter-tabs"><button className={filter === "All" ? "active" : ""} onClick={() => setFilter("All")}>All</button>{statusSteps.map(status => <button className={filter === status ? "active" : ""} key={status} onClick={() => setFilter(status)}>{status === "Cleaning in Progress" ? "In progress" : status}</button>)}</div><Filter size={17} className="bb-filter-icon" /></div><div className="bb-admin-list">{filtered.map(report => <AdminReportRow key={report.id} report={report} onUpdate={saveStatus} isUpdating={isUpdating} />)}</div>{filtered.length === 0 ? <div className="bb-empty-state compact"><Search size={22} /><p>No reports match the current filters.</p></div> : null}</section><div className="bb-admin-bottom"><section className="bb-card bb-admin-analytics"><div className="bb-card-heading"><div><p className="bb-eyebrow">Basic analytics</p><h2>Where signals cluster</h2></div><BarChart3 size={18} /></div><div className="bb-analytics-bars"><AnalyticsBar label="North Quad" value={76} count="18 reports" /><AnalyticsBar label="Library Walk" value={58} count="14 reports" /><AnalyticsBar label="Student Centre" value={42} count="10 reports" /><AnalyticsBar label="Hostel Loop" value={29} count="7 reports" /></div></section><section className="bb-card bb-manage-card"><p className="bb-eyebrow">Directory management</p><h2>Dustbin locations</h2><p>Add, edit, or retire registered bins and their QR tokens.</p><button className="bb-button bb-button-dark" onClick={() => setNotice("Dustbin management opened in the demo workspace.")}>Manage directory <ArrowUpRight size={15} /></button>{notice ? <div className="bb-inline-notice"><CheckCircle2 size={15} /> {notice}</div> : null}</section></div></div>;
}

function LoginPage({ role, onEnter }: { role: "student" | "admin"; onEnter: (role: "student" | "admin") => void }) {
  return <div className="bb-login-page"><div className="bb-login-side"><Link href="/" className="bb-brand"><span className="bb-brand-mark"><Leaf size={19} /></span><span><strong>BinBuddy</strong><small>Campus care system</small></span></Link><div className="bb-login-message"><p className="bb-eyebrow">Report it. Track it. Keep our campus clean.</p><h1>Good campus care starts with a clear signal.</h1><p>BinBuddy connects students and housekeeping staff around the small actions that keep shared spaces working.</p><div className="bb-login-stat-row"><span><strong>128</strong><small>registered bins</small></span><span><strong>94%</strong><small>resolved in 24h</small></span></div></div><span className="bb-login-footer">Demo workspace · No real campus data</span></div><div className="bb-login-panel"><div className="bb-login-panel-inner"><p className="bb-eyebrow">Account access</p><h2>Sign in to BinBuddy.</h2><p className="bb-login-lede">Use a demo path below, or continue with your campus account when authentication is connected.</p><button className="bb-button bb-button-dark bb-login-button" onClick={() => { try { startLogin(); } catch { onEnter("student"); } }}><LockKeyhole size={17} /> Sign in with campus account</button><div className="bb-divider"><span>or use a demo view</span></div><div className="bb-demo-login-grid"><button className={`bb-demo-login-card ${role === "student" ? "selected" : ""}`} onClick={() => { onEnter("student"); window.location.href = "/"; }}><span className="bb-avatar">MP</span><span><strong>Student view</strong><small>Report, track, learn, earn</small></span><ChevronRight size={16} /></button><button className={`bb-demo-login-card ${role === "admin" ? "selected" : ""}`} onClick={() => { onEnter("admin"); window.location.href = "/admin"; }}><span className="bb-avatar bb-avatar-admin">HS</span><span><strong>Admin view</strong><small>Review and update reports</small></span><ChevronRight size={16} /></button></div><p className="bb-login-privacy"><ShieldCheck size={14} /> Your account details stay private. Demo actions use sample data only.</p></div></div></div>;
}

function StatCard({ label, value, note, icon, tone }: { label: string; value: string; note: string; icon: React.ReactNode; tone: string }) { return <div className={`bb-card bb-stat-card ${tone}`}><div className="bb-stat-top"><span className="bb-stat-icon">{icon}</span><span className="bb-stat-trend">+8%</span></div><strong>{value}</strong><span className="bb-stat-label">{label}</span><small>{note}</small></div>; }
function ReportRow({ report, onClick }: { report: Report; onClick: () => void }) { return <button className="bb-table-row bb-report-row" onClick={onClick}><span className="bb-report-name"><span className="bb-report-type-icon"><Trash2 size={14} /></span><span><strong>{report.type}</strong><small>{report.id}</small></span></span><span className="bb-muted-cell"><MapPin size={13} /> {report.location}</span><span className="bb-muted-cell">{formatReportDate(report.submittedAt)}</span><span><span className={`bb-status-chip ${statusTone(report.status)}`}><span />{report.status}</span></span><ChevronRight size={16} className="bb-row-arrow" /></button>; }
function PlusIcon() { return <span className="bb-plus-icon">+</span>; }
function HistoryItem({ icon, title, date, points }: { icon: React.ReactNode; title: string; date: string; points: string }) { return <div className="bb-history-item"><span className="bb-history-icon">{icon}</span><div><strong>{title}</strong><span>{date}</span></div><b>{points}</b></div>; }
function AdminMetric({ label, value, note, icon }: { label: string; value: string; note: string; icon: React.ReactNode }) { return <div className="bb-card bb-admin-metric"><span className="bb-admin-metric-icon">{icon}</span><strong>{value}</strong><span>{label}</span><small>{note}</small></div>; }
function AdminReportRow({ report, onUpdate, isUpdating }: { report: Report; onUpdate: (report: Report, status: ReportStatus) => void; isUpdating: boolean }) { const nextStatus = statusSteps[Math.min(statusSteps.indexOf(report.status) + 1, statusSteps.length - 1)]; return <div className="bb-admin-report"><div className="bb-admin-report-main"><span className={`bb-status-dot ${statusTone(report.status)}`} /><div><strong>{report.type}</strong><span>{report.id} · {report.location}</span><small>{formatReportDate(report.submittedAt)} · {report.hasPhoto ? "Photo attached" : "No photo"}</small></div></div><div className="bb-admin-report-assignee"><span>Assigned to</span><strong>{report.assignee ?? "Unassigned"}</strong></div><span className={`bb-status-chip ${statusTone(report.status)}`}><span />{report.status}</span><button className="bb-button bb-button-quiet bb-next-status" disabled={isUpdating || report.status === "Resolved"} onClick={() => onUpdate(report, nextStatus)}>{report.status === "Resolved" ? "Resolved" : `Mark ${nextStatus === "Cleaning in Progress" ? "in progress" : nextStatus}`}<ArrowUpRight size={14} /></button></div>; }
function AnalyticsBar({ label, value, count }: { label: string; value: number; count: string }) { return <div className="bb-analytics-bar"><div><span>{label}</span><strong>{count}</strong></div><div className="bb-analytics-track"><span style={{ width: `${value}%` }} /></div></div>; }
function NotFoundPanel() { return <div className="bb-empty-state"><Search size={25} /><h2>That page is not in the demo</h2><p>Use the BinBuddy navigation to return to a working section.</p><Link href="/" className="bb-button bb-button-primary">Back to overview</Link></div>; }
