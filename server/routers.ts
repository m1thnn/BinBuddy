import { z } from "zod";
import { sampleReports, type ReportStatus, type ReportType } from "@shared/binbuddy";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const reportInput = z.object({
  type: z.enum([
    "Overflowing dustbin",
    "Damaged dustbin",
    "Missing dustbin",
    "Garbage scattered",
    "Cleaning required",
  ]),
  location: z.string().min(2).max(120),
  description: z.string().min(10).max(1000),
  submittedAt: z.string().min(1),
  binId: z.string().optional(),
  hasPhoto: z.boolean().optional(),
});

const demoReports = [...sampleReports];
let nextReportNumber = 48;

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  reports: router({
    list: publicProcedure.query(() => demoReports),
    create: publicProcedure.input(reportInput).mutation(({ input }) => {
      const report = {
        ...input,
        id: `BB-2026-${String(nextReportNumber++).padStart(4, "0")}`,
        status: "Submitted" as ReportStatus,
        reporter: "Demo student",
        points: input.type === "Cleaning required" ? 15 : 20,
      };
      demoReports.unshift(report);
      return report;
    }),
    updateStatus: publicProcedure
      .input(z.object({ id: z.string(), status: z.enum(["Submitted", "Under Review", "Cleaning in Progress", "Resolved"]), assignee: z.string().optional() }))
      .mutation(({ input }) => {
        const report = demoReports.find(item => item.id === input.id);
        if (!report) throw new Error("Report not found");
        report.status = input.status;
        report.assignee = input.assignee ?? report.assignee;
        return report;
      }),
  }),
});

export type AppRouter = typeof appRouter;
export type DemoReportInput = { type: ReportType; location: string; description: string; submittedAt: string; binId?: string; hasPhoto?: boolean };
