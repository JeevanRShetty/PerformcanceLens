import "server-only";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { METRIC_THRESHOLDS, type MetricKey } from "@/lib/reports/thresholds";
import type { ReportWithRecommendations } from "@/types/report";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica", color: "#111" },
  title: { fontSize: 20, marginBottom: 4 },
  subtitle: { fontSize: 10, color: "#666", marginBottom: 20 },
  sectionTitle: { fontSize: 14, marginTop: 20, marginBottom: 8 },
  scoreRow: { flexDirection: "row", marginBottom: 6 },
  scoreBox: { width: "25%", padding: 8 },
  scoreLabel: { fontSize: 9, color: "#666" },
  scoreValue: { fontSize: 22 },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
    paddingVertical: 6,
  },
  recCard: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
  },
  recTitle: { fontSize: 12, marginBottom: 4 },
  recLabel: { fontSize: 9, color: "#666", marginTop: 4 },
});

const METRIC_ORDER: MetricKey[] = [
  "lcpMs",
  "clsScore",
  "inpMs",
  "fcpMs",
  "tbtMs",
];

function PdfDocument({ report }: { report: ReportWithRecommendations }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>PerfLens Report</Text>
        <Text style={styles.subtitle}>
          {report.url} · {report.device} ·{" "}
          {new Date(report.createdAt).toLocaleString()}
        </Text>

        <Text style={styles.sectionTitle}>Scores</Text>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Performance</Text>
            <Text style={styles.scoreValue}>{report.scores.performance}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>SEO</Text>
            <Text style={styles.scoreValue}>{report.scores.seo}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Accessibility</Text>
            <Text style={styles.scoreValue}>{report.scores.accessibility}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Best Practices</Text>
            <Text style={styles.scoreValue}>{report.scores.bestPractices}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Core Web Vitals</Text>
        {METRIC_ORDER.filter((key) => report.metrics[key] !== null).map(
          (key) => (
            <View key={key} style={styles.metricRow}>
              <Text>{METRIC_THRESHOLDS[key].label}</Text>
              <Text>
                {METRIC_THRESHOLDS[key].format(report.metrics[key] as number)}
              </Text>
            </View>
          ),
        )}

        <Text style={styles.sectionTitle}>AI Recommendations</Text>
        {report.recommendations.length === 0 && (
          <Text style={{ color: "#666" }}>
            No recommendations were generated for this report.
          </Text>
        )}
        {report.recommendations.map((rec) => (
          <View key={rec.id} style={styles.recCard}>
            <Text style={styles.recTitle}>
              {rec.title} ({rec.priority} priority)
            </Text>
            <Text style={styles.recLabel}>Cause</Text>
            <Text>{rec.cause}</Text>
            <Text style={styles.recLabel}>Fix</Text>
            <Text>{rec.fix}</Text>
            <Text style={styles.recLabel}>Estimated impact</Text>
            <Text>{rec.estimatedImpact}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}

export async function renderReportPdf(
  report: ReportWithRecommendations,
): Promise<Buffer> {
  return renderToBuffer(<PdfDocument report={report} />);
}
