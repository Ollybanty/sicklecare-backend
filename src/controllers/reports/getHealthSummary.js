// to be handled by: Oladele Ogunyemi
import * as report from '../../services/reportService.js';
import { sendSuccess } from '../../utils/respond.js';

// Shown on every report (proposal section 12)
const DISCLAIMER =
  'SickleCare supports self-management and record keeping. It does not diagnose conditions ' +
  'or replace medical advice. In a crisis or emergency, contact a healthcare professional or ' +
  'go to a hospital.';

// GET /api/v1/reports/health-summary  (Patient or caregiver)
// A summary of the user's health to show a doctor
export async function getHealthSummary(req, res) {
  const userId = req.user.id;

  // None of these depend on each other, so they run at the same time
  const [
    profile,
    healthInfo,
    totals,
    admissions,
    surgeries,
    transfusions,
    crises,
    symptoms,
    weekly,
  ] = await Promise.all([
    report.getProfile(userId),
    report.getHealthInfo(userId),
    report.historyTotals(userId),
    report.recentAdmissions(userId),
    report.recentSurgeries(userId),
    report.recentTransfusions(userId),
    report.crisisStats(userId),
    report.symptomStats(userId),
    report.weeklySymptoms(userId),
  ]);

  sendSuccess(res, {
    data: {
      report: {
        generated_at: new Date().toISOString(),
        disclaimer: DISCLAIMER,
        profile,
        health_info: healthInfo,
        admissions: { total: totals.admissions, recent: admissions },
        surgeries: { total: totals.surgeries, recent: surgeries },
        transfusions: {
          total: totals.transfusions,
          total_units: totals.transfusion_units,
          recent: transfusions,
        },
        crises,
        recent_symptoms: { days: report.SYMPTOM_DAYS, ...symptoms, weekly },
      },
    },
  });
}
