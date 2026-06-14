import type { StreetlightEvent } from '../types';

const TIME_REGEX = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/;

function parseDateTime(str: string): Date | null {
  const trimmed = str.trim();
  if (!trimmed) return null;
  const match = trimmed.match(TIME_REGEX);
  if (!match) {
    const fallback = new Date(trimmed);
    return isNaN(fallback.getTime()) ? null : fallback;
  }
  const [, y, m, d, hh, mm] = match;
  return new Date(
    parseInt(y, 10),
    parseInt(m, 10) - 1,
    parseInt(d, 10),
    parseInt(hh, 10),
    parseInt(mm, 10),
    0,
    0
  );
}

function diffMinutes(from: Date, to: Date): number {
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / 60000));
}

function splitCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result.map((s) => s.trim());
}

export function parseCSV(raw: string, now: Date = new Date()): StreetlightEvent[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return [];

  const header = splitCSVLine(lines[0]);
  const idxPole = header.findIndex((h) => h.toLowerCase() === 'poleid');
  const idxRoad = header.findIndex((h) => h.toLowerCase() === 'roadname');
  const idxFault = header.findIndex((h) => h.toLowerCase() === 'faulttime');
  const idxRestore = header.findIndex((h) => h.toLowerCase() === 'restoretime');

  const dataLines = lines.slice(1);
  const events: StreetlightEvent[] = [];

  for (const line of dataLines) {
    const cols = splitCSVLine(line);
    if (cols.length < 4) continue;

    const poleId = idxPole >= 0 ? cols[idxPole] : cols[0];
    const roadName = idxRoad >= 0 ? cols[idxRoad] : cols[1];
    const faultTimeStr = idxFault >= 0 ? cols[idxFault] : cols[2];
    const restoreTimeStr = idxRestore >= 0 ? cols[idxRestore] : cols[3];

    const faultTime = parseDateTime(faultTimeStr);
    if (!faultTime || !poleId) continue;

    const restoreTime = parseDateTime(restoreTimeStr);
    const repairMinutes =
      faultTime && restoreTime ? diffMinutes(faultTime, restoreTime) : null;
    const elapsedMinutes =
      !restoreTime && faultTime ? diffMinutes(faultTime, now) : null;

    events.push({
      poleId,
      roadName: roadName || '未知路段',
      faultTime,
      restoreTime,
      repairMinutes,
      elapsedMinutes,
    });
  }

  return events;
}

export async function loadCSVFromUrl(
  url: string = '/data/streetlight.csv'
): Promise<StreetlightEvent[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`加载 CSV 失败: ${response.status} ${response.statusText}`);
  }
  const raw = await response.text();
  return parseCSV(raw);
}

export function formatDuration(minutes: number | null | undefined): string {
  if (minutes == null) return '--';
  if (minutes < 60) return `${minutes} 分钟`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} 小时` : `${h} 小时 ${m} 分`;
}

export function formatDateTime(d: Date | null | undefined): string {
  if (!d) return '--';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
