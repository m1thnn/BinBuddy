export type ReportStatus =
  | "Submitted"
  | "Under Review"
  | "Cleaning in Progress"
  | "Resolved";

export type ReportType =
  | "Overflowing dustbin"
  | "Damaged dustbin"
  | "Missing dustbin"
  | "Garbage scattered"
  | "Cleaning required";

export interface Report {
  id: string;
  type: ReportType;
  location: string;
  description: string;
  submittedAt: string;
  status: ReportStatus;
  assignee?: string;
  binId?: string;
  hasPhoto?: boolean;
  reporter: string;
  points: number;
}

export interface Dustbin {
  id: string;
  location: string;
  status: "Available" | "Needs attention" | "In service";
  wasteType: string;
  fillLevel: number;
  lastServiced: string;
}

export const sampleReports: Report[] = [
  {
    id: "BB-2026-0042",
    type: "Overflowing dustbin",
    location: "North Quad · Block C",
    description: "Mixed waste is above the rim after the lunch rush.",
    submittedAt: "2026-12-10T08:35:00+05:30",
    status: "Cleaning in Progress",
    assignee: "Ravi K.",
    binId: "BB-NQ-03",
    hasPhoto: true,
    reporter: "Aarav S.",
    points: 20,
  },
  {
    id: "BB-2026-0041",
    type: "Garbage scattered",
    location: "Library Walk",
    description: "Paper cups and wrappers are scattered around the recycling point.",
    submittedAt: "2026-12-10T07:55:00+05:30",
    status: "Under Review",
    assignee: "Meera P.",
    binId: "BB-LW-01",
    hasPhoto: true,
    reporter: "Nisha R.",
    points: 20,
  },
  {
    id: "BB-2026-0038",
    type: "Cleaning required",
    location: "Student Centre · East Gate",
    description: "The surrounding floor needs a quick clean before the evening event.",
    submittedAt: "2026-12-09T16:20:00+05:30",
    status: "Resolved",
    assignee: "Ravi K.",
    binId: "BB-SC-08",
    hasPhoto: false,
    reporter: "Kabir M.",
    points: 15,
  },
  {
    id: "BB-2026-0035",
    type: "Damaged dustbin",
    location: "Engineering Courtyard",
    description: "The lid hinge is loose and the bin cannot close fully.",
    submittedAt: "2026-12-09T11:10:00+05:30",
    status: "Submitted",
    binId: "BB-EC-02",
    hasPhoto: true,
    reporter: "Ishita V.",
    points: 20,
  },
];

export const dustbins: Dustbin[] = [
  { id: "BB-NQ-03", location: "North Quad · Block C", status: "Needs attention", wasteType: "Mixed waste", fillLevel: 82, lastServiced: "Today, 08:10" },
  { id: "BB-LW-01", location: "Library Walk", status: "Available", wasteType: "Dry + recyclable", fillLevel: 38, lastServiced: "Today, 07:25" },
  { id: "BB-SC-08", location: "Student Centre · East Gate", status: "Available", wasteType: "Wet waste", fillLevel: 24, lastServiced: "Today, 06:55" },
  { id: "BB-EC-02", location: "Engineering Courtyard", status: "In service", wasteType: "Dry waste", fillLevel: 61, lastServiced: "Yesterday, 18:40" },
  { id: "BB-AD-05", location: "Arts District · Studio Lane", status: "Available", wasteType: "E-waste", fillLevel: 18, lastServiced: "Yesterday, 16:20" },
  { id: "BB-HL-04", location: "Hostel Loop · Gate 2", status: "Available", wasteType: "Wet + mixed waste", fillLevel: 47, lastServiced: "Today, 07:05" },
];

export const leaderboard = [
  { name: "Maya Chen", points: 680, reports: 16, initials: "MC" },
  { name: "Arjun Nair", points: 540, reports: 12, initials: "AN" },
  { name: "You", points: 420, reports: 9, initials: "MP" },
  { name: "Sana Iqbal", points: 365, reports: 8, initials: "SI" },
  { name: "Rohan Das", points: 290, reports: 6, initials: "RD" },
];
