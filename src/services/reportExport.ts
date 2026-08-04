import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { listDoseLogs } from './schedule';
import { listWeightEntries, listSymptomLogs } from './progress';
import { listSleepEntries } from './sleep';
import { sleepDurationHours } from '../types/sleep';
import { siteLabel } from '../constants/injectionSites';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Builds a single CSV file combining doses, weight, symptoms, and sleep
 * over the given window, and opens the native share sheet. Same
 * plain-data-export philosophy as the PDF version — raw logged values
 * only, no interpretation — but as a flat file for people who want to
 * open it in a spreadsheet rather than read a formatted report.
 */
export async function exportAndShareCsv(userId: string, daysBack: number = 30): Promise<void> {
  const since = new Date();
  since.setDate(since.getDate() - daysBack);

  const [doses, weights, symptoms, sleep] = await Promise.all([
    listDoseLogs(userId),
    listWeightEntries(userId),
    listSymptomLogs(userId),
    listSleepEntries(userId),
  ]);

  const rows: string[] = ['type,date,compound_or_label,value,unit,notes'];

  doses
    .filter((d) => new Date(d.logged_at) >= since)
    .forEach((d) => {
      rows.push(
        [
          'dose',
          d.logged_at,
          escapeCsv(d.compound?.name ?? ''),
          d.amount ?? '',
          d.unit ?? '',
          escapeCsv(siteLabel(d.injection_site)),
        ].join(',')
      );
    });

  weights
    .filter((w) => new Date(w.recorded_at) >= since)
    .forEach((w) => {
      rows.push(['weight', w.recorded_at, '', w.weight_value, w.weight_unit, ''].join(','));
    });

  symptoms
    .filter((s) => new Date(s.recorded_at) >= since)
    .forEach((s) => {
      rows.push(
        [
          'symptom',
          s.recorded_at,
          escapeCsv(s.symptom),
          s.severity,
          '/5',
          escapeCsv(s.notes ?? ''),
        ].join(',')
      );
    });

  sleep
    .filter((s) => new Date(s.bedtime) >= since)
    .forEach((s) => {
      rows.push(
        [
          'sleep',
          s.bedtime,
          '',
          sleepDurationHours(s).toFixed(2),
          'hours',
          s.quality ? `quality ${s.quality}/5` : '',
        ].join(',')
      );
    });

  const csv = rows.join('\n');

  const fileUri = FileSystem.documentDirectory + `tracking-export-${Date.now()}.csv`;
  await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
  }
}

/**
 * Builds a PDF summarizing the user's own logged data (doses, weight,
 * symptoms, sleep) over the given window, and opens the native share
 * sheet so it can be saved or sent to a healthcare provider. This is a
 * data export only — it contains no interpretation, diagnosis, or
 * recommendations, only what the user has logged.
 */
export async function exportAndShareReport(userId: string, daysBack: number = 30): Promise<void> {
  const since = new Date();
  since.setDate(since.getDate() - daysBack);

  const [doses, weights, symptoms, sleep] = await Promise.all([
    listDoseLogs(userId),
    listWeightEntries(userId),
    listSymptomLogs(userId),
    listSleepEntries(userId),
  ]);

  const recentDoses = doses.filter((d) => new Date(d.logged_at) >= since);
  const recentWeights = weights.filter((w) => new Date(w.recorded_at) >= since);
  const recentSymptoms = symptoms.filter((s) => new Date(s.recorded_at) >= since);
  const recentSleep = sleep.filter((s) => new Date(s.bedtime) >= since);

  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, sans-serif; padding: 24px; color: #111; }
          h1 { font-size: 20px; }
          h2 { font-size: 15px; margin-top: 24px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th, td { text-align: left; padding: 6px 8px; font-size: 12px; border-bottom: 1px solid #eee; }
          .note { font-size: 11px; color: #666; margin-top: 24px; }
        </style>
      </head>
      <body>
        <h1>Tracking Summary — Last ${daysBack} Days</h1>
        <p style="font-size:12px;color:#666;">Generated ${new Date().toLocaleString()}</p>

        <h2>Doses (${recentDoses.length})</h2>
        <table>
          <tr><th>Date</th><th>Compound</th><th>Amount</th><th>Site</th></tr>
          ${recentDoses
            .map(
              (d) => `<tr>
                <td>${new Date(d.logged_at).toLocaleString()}</td>
                <td>${escapeHtml(d.compound?.name ?? '')}</td>
                <td>${d.amount ?? '—'} ${d.unit ?? ''}</td>
                <td>${escapeHtml(siteLabel(d.injection_site))}</td>
              </tr>`
            )
            .join('')}
        </table>

        <h2>Weight (${recentWeights.length} entries)</h2>
        <table>
          <tr><th>Date</th><th>Weight</th></tr>
          ${recentWeights
            .map(
              (w) => `<tr>
                <td>${new Date(w.recorded_at).toLocaleDateString()}</td>
                <td>${w.weight_value} ${w.weight_unit}</td>
              </tr>`
            )
            .join('')}
        </table>

        <h2>Symptoms (${recentSymptoms.length})</h2>
        <table>
          <tr><th>Date</th><th>Symptom</th><th>Severity</th><th>Notes</th></tr>
          ${recentSymptoms
            .map(
              (s) => `<tr>
                <td>${new Date(s.recorded_at).toLocaleDateString()}</td>
                <td>${escapeHtml(s.symptom)}</td>
                <td>${s.severity}/5</td>
                <td>${escapeHtml(s.notes ?? '')}</td>
              </tr>`
            )
            .join('')}
        </table>

        <h2>Sleep (${recentSleep.length} nights)</h2>
        <table>
          <tr><th>Date</th><th>Duration</th><th>Quality</th><th>Source</th></tr>
          ${recentSleep
            .map(
              (s) => `<tr>
                <td>${new Date(s.bedtime).toLocaleDateString()}</td>
                <td>${sleepDurationHours(s).toFixed(1)}h</td>
                <td>${s.quality ?? '—'}/5</td>
                <td>${s.source}</td>
              </tr>`
            )
            .join('')}
        </table>

        <p class="note">
          This report contains only data logged by the user. It is not medical advice,
          diagnosis, or a treatment record generated by a healthcare provider.
        </p>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  }
}
