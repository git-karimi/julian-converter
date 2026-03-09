'use client';

import { useMemo, useState } from 'react';

type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

type ParseResult =
  | {
      error: string;
    }
  | {
      input: string;
      normalized: string;
      julian: CalendarDate;
      gregorian: CalendarDate;
      explanation: string;
    };

const MONTHS: Record<string, { index: number; en: string }> = {
  ianuarius: { index: 1, en: 'January' },
  ianuarii: { index: 1, en: 'January' },
  januarius: { index: 1, en: 'January' },
  januarii: { index: 1, en: 'January' },
  februarius: { index: 2, en: 'February' },
  februarii: { index: 2, en: 'February' },
  martius: { index: 3, en: 'March' },
  martii: { index: 3, en: 'March' },
  martias: { index: 3, en: 'March' },
  martiae: { index: 3, en: 'March' },
  aprilis: { index: 4, en: 'April' },
  apriles: { index: 4, en: 'April' },
  aprili: { index: 4, en: 'April' },
  maius: { index: 5, en: 'May' },
  maii: { index: 5, en: 'May' },
  maias: { index: 5, en: 'May' },
  maiae: { index: 5, en: 'May' },
  junius: { index: 6, en: 'June' },
  junii: { index: 6, en: 'June' },
  iunius: { index: 6, en: 'June' },
  iunii: { index: 6, en: 'June' },
  iunias: { index: 6, en: 'June' },
  julius: { index: 7, en: 'July' },
  julii: { index: 7, en: 'July' },
  julias: { index: 7, en: 'July' },
  iulius: { index: 7, en: 'July' },
  iulii: { index: 7, en: 'July' },
  iulias: { index: 7, en: 'July' },
  quintilis: { index: 7, en: 'July' },
  augustus: { index: 8, en: 'August' },
  augusti: { index: 8, en: 'August' },
  augustas: { index: 8, en: 'August' },
  sextilis: { index: 8, en: 'August' },
  september: { index: 9, en: 'September' },
  septembris: { index: 9, en: 'September' },
  october: { index: 10, en: 'October' },
  octobris: { index: 10, en: 'October' },
  november: { index: 11, en: 'November' },
  novembris: { index: 11, en: 'November' },
  december: { index: 12, en: 'December' },
  decembris: { index: 12, en: 'December' }
};

const LONG_NONES_IDES_MONTHS = new Set([3, 5, 7, 10]);
const MONTH_NAMES: Record<number, string> = {
  1: 'January',
  2: 'February',
  3: 'March',
  4: 'April',
  5: 'May',
  6: 'June',
  7: 'July',
  8: 'August',
  9: 'September',
  10: 'October',
  11: 'November',
  12: 'December'
};

const EXAMPLES = [
  'Idus Martiae',
  'Pridie Idus Martias',
  'a.d. VI Id. Martias',
  'a.d. VIII Kal. Aprilis',
  'Kalendae Ianuariae'
];

function romanToInt(roman: string | null | undefined): number | null {
  if (!roman) return null;
  const map: Record<string, number> = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000
  };

  let total = 0;
  let prev = 0;
  const s = roman.toUpperCase();

  for (let i = s.length - 1; i >= 0; i -= 1) {
    const curr = map[s[i]];
    if (!curr) return null;
    if (curr < prev) {
      total -= curr;
    } else {
      total += curr;
      prev = curr;
    }
  }

  return total;
}

function isJulianLeapYear(year: number): boolean {
  return year % 4 === 0;
}

function daysInJulianMonth(year: number, month: number): number {
  const thirtyOne = new Set([1, 3, 5, 7, 8, 10, 12]);
  if (month === 2) return isJulianLeapYear(year) ? 29 : 28;
  return thirtyOne.has(month) ? 31 : 30;
}

function getNones(month: number): number {
  return LONG_NONES_IDES_MONTHS.has(month) ? 7 : 5;
}

function getIdes(month: number): number {
  return LONG_NONES_IDES_MONTHS.has(month) ? 15 : 13;
}

function normalizeInput(value: string): string {
  return value.toLowerCase().replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeMonthToken(token: string): string {
  if (MONTHS[token]) return token;
  if (token === 'iul' || token === 'jul') return 'iulii';
  if (token === 'jun') return 'iunii';
  if (token === 'mai') return 'maii';
  if (token === 'mar') return 'martii';
  if (token === 'apr') return 'aprilis';
  if (token === 'aug') return 'augusti';
  if (token === 'sept') return 'septembris';
  if (token === 'oct') return 'octobris';
  if (token === 'nov') return 'novembris';
  if (token === 'dec') return 'decembris';
  return token;
}

function julianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

function jdnToGregorian(jdn: number): CalendarDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);

  return { year, month, day };
}

function formatHistoricalYear(year: number): string {
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}

function formatDate(date: CalendarDate): string {
  return `${date.day} ${MONTH_NAMES[date.month]} ${formatHistoricalYear(date.year)}`;
}

function parseRomanDate(input: string, yearInput: string): ParseResult {
  const normalized = normalizeInput(input);
  if (!normalized) {
    return { error: 'Enter a Roman or Latin date expression first.' };
  }

  const year = Number(yearInput);
  if (!Number.isInteger(year) || year === 0) {
    return {
      error:
        'Enter a whole-number year. Use negative numbers for BCE dates, for example -44 for 44 BCE. There is no year 0.'
    };
  }

  const tokens = normalized.split(' ');
  let n: number | null = null;
  let reference: string | null = null;
  let monthToken: string | null = null;
  let explicitAnteDiem = false;

  if (tokens[0] === 'pridie') {
    n = 2;
    reference = tokens[1] ?? null;
    monthToken = tokens[2] ?? null;
  } else if (tokens[0] === 'a' && tokens[1] === 'd') {
    explicitAnteDiem = true;
    n = romanToInt(tokens[2]);
    reference = tokens[3] ?? null;
    monthToken = tokens[4] ?? null;
  } else if (tokens[0] === 'ante' && tokens[1] === 'diem') {
    explicitAnteDiem = true;
    n = romanToInt(tokens[2]);
    reference = tokens[3] ?? null;
    monthToken = tokens[4] ?? null;
  } else {
    reference = tokens[0] ?? null;
    monthToken = tokens[1] ?? null;
    if (tokens[0] && /^[ivxlcdm]+$/i.test(tokens[0])) {
      n = romanToInt(tokens[0]);
      reference = tokens[1] ?? null;
      monthToken = tokens[2] ?? null;
    }
  }

  const normalizedMonthToken = normalizeMonthToken(monthToken ?? '');
  const monthData = MONTHS[normalizedMonthToken];
  if (!monthData) {
    return {
      error:
        'Month not recognized. Try forms such as Idus Martiae, Pridie Kal. Aprilis, or a.d. VIII Kal. Aprilis.'
    };
  }

  const ref = (reference ?? '').replace(/\.$/, '');
  const month = monthData.index;
  const nones = getNones(month);
  const ides = getIdes(month);

  let julianDay: number | null = null;
  let julianMonth = month;
  let julianYear = year;
  let explanation = '';

  if (['kal', 'kalendae', 'kalendas'].includes(ref)) {
    if (n === null) {
      julianDay = 1;
      explanation = 'Kalendae means the first day of the named month.';
    } else {
      let previousMonth = month - 1;
      let previousYear = year;
      if (previousMonth === 0) {
        previousMonth = 12;
        previousYear -= 1;
      }
      const dim = daysInJulianMonth(previousYear, previousMonth);
      julianDay = dim - (n - 2);
      julianMonth = previousMonth;
      julianYear = previousYear;
      explanation = `${explicitAnteDiem ? 'ante diem' : 'The numeral before Kal.'} means ${n} days before the Kalends using inclusive Roman counting, so the result is ${n - 1} days before the first day of ${monthData.en}.`;
    }
  } else if (['non', 'nonae', 'nonas'].includes(ref)) {
    if (n === null) {
      julianDay = nones;
      explanation = `In ${monthData.en}, the Nones fall on day ${nones}.`;
    } else {
      julianDay = nones - n + 1;
      explanation = `For Nones, the conversion rule is day = ${nones} - ${n} + 1.`;
    }
  } else if (['id', 'idus'].includes(ref)) {
    if (n === null) {
      julianDay = ides;
      explanation = `In ${monthData.en}, the Ides fall on day ${ides}.`;
    } else {
      julianDay = ides - n + 1;
      explanation = `For Ides, the conversion rule is day = ${ides} - ${n} + 1.`;
    }
  } else {
    return { error: 'Reference point not recognized. Use Kal., Non., or Id. forms.' };
  }

  if (!Number.isInteger(julianDay) || julianDay < 1) {
    return { error: 'This expression resolves to an invalid day. Check the input spelling and format.' };
  }

  const maxDay = daysInJulianMonth(julianYear, julianMonth);
  if (julianDay > maxDay) {
    return { error: 'The computed day exceeds the number of days in that month.' };
  }

  const jdn = julianToJdn(julianYear, julianMonth, julianDay);
  const gregorian = jdnToGregorian(jdn);

  return {
    input,
    normalized,
    julian: { year: julianYear, month: julianMonth, day: julianDay },
    gregorian,
    explanation
  };
}

export default function Page(): JSX.Element {
  const [latinDate, setLatinDate] = useState('Pridie Idus Martias');
  const [year, setYear] = useState('-44');

  const result = useMemo(() => parseRomanDate(latinDate, year), [latinDate, year]);

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="eyebrow">Public beta · Next.js</div>
        <h1>Roman Date Converter</h1>
        <p className="hero-copy">
          Convert Latin calendar expressions such as <strong>Idus Martiae</strong>,{' '}
          <strong>Pridie Kal. Aprilis</strong>, or <strong>a.d. VIII Kal. Aprilis</strong> into
          modern readable dates.
        </p>
      </section>

      <section className="grid-layout">
        <article className="panel">
          <h2>Input</h2>
          <p className="muted">Enter a Roman or Latin expression and the historical year.</p>

          <label className="field">
            <span>Roman / Latin date</span>
            <input
              value={latinDate}
              onChange={(e) => setLatinDate(e.target.value)}
              placeholder="Example: a.d. VIII Kal. Aprilis"
            />
          </label>

          <label className="field">
            <span>Year</span>
            <input
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Example: -44 or 120"
            />
          </label>

          <div>
            <div className="field-label">Examples</div>
            <div className="chips">
              {EXAMPLES.map((example) => (
                <button className="chip" key={example} onClick={() => setLatinDate(example)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
        </article>

        <article className="panel result-panel">
          <h2>Result</h2>
          {'error' in result ? (
            <div className="alert-error">{result.error}</div>
          ) : (
            <>
              <div className="result-box">
                <div className="result-label">Julian calendar result</div>
                <div className="result-value">{formatDate(result.julian)}</div>
              </div>
              <div className="result-box">
                <div className="result-label">Gregorian equivalent</div>
                <div className="result-value">{formatDate(result.gregorian)}</div>
              </div>
              <div className="explanation-box">
                <div className="result-label">How this was computed</div>
                <p>{result.explanation}</p>
              </div>
            </>
          )}
        </article>
      </section>

      <section className="grid-layout secondary-grid">
        <article className="panel">
          <h2>Notes for users</h2>
          <ul className="notes-list">
            <li>Roman dates use inclusive counting, so the target day is counted in the total.</li>
            <li>March, May, July, and October use Nones on the 7th and Ides on the 15th.</li>
            <li>Other months use Nones on the 5th and Ides on the 13th.</li>
            <li>This tool is designed for standard Roman and Latin documentary forms.</li>
          </ul>
        </article>

        <article className="panel">
          <h2>Production notes</h2>
          <ul className="notes-list">
            <li>No database is required for the conversion engine.</li>
            <li>The app can be deployed directly to Vercel from a GitHub repository.</li>
            <li>For wider scholarly coverage, add more medieval spelling variants and tests.</li>
            <li>For SEO, customize metadataBase and add a real domain after deployment.</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
