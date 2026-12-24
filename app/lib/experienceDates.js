const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_LOOKUP = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

const YM_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidYearMonth(value) {
  return typeof value === "string" && YM_REGEX.test(value.trim());
}

export function formatYearMonth(value) {
  if (!isValidYearMonth(value)) return "";
  const [year, month] = value.trim().split("-");
  const monthIdx = Number(month) - 1;
  return `${MONTH_NAMES[monthIdx]} ${year}`;
}

export function parseMonthToken(token) {
  const cleaned = String(token || "").trim();
  if (!cleaned) return "";
  if (isValidYearMonth(cleaned)) return cleaned;

  const match = cleaned.match(/^([A-Za-z]+)\.?(?:\s*[-–—]\s*|\s+)(\d{4})$/);
  if (!match) return "";
  const monthNum = MONTH_LOOKUP[match[1].toLowerCase()];
  if (!monthNum) return "";
  return `${match[2]}-${monthNum}`;
}

export function parseDurationString(durationStr) {
  const raw = String(durationStr || "").trim();
  if (!raw) {
    return { startDate: "", endDate: "", isCurrent: false };
  }

  let parts;
  if (/\s+to\s+/i.test(raw)) {
    parts = raw.split(/\s+to\s+/i);
  } else if (/\s*[—–]\s*/.test(raw)) {
    parts = raw.split(/\s*[—–]\s*/);
  } else {
    parts = raw.split(/\s+-\s+/);
  }

  if (parts.length < 2) {
    return { startDate: parseMonthToken(raw), endDate: "", isCurrent: false };
  }
  const startDate = parseMonthToken(parts[0]);
  const endPart = parts.slice(1).join(" ").trim();
  const isCurrent = /^(present|current|now|till date|ongoing)$/i.test(endPart);
  const endDate = isCurrent ? "" : parseMonthToken(endPart);
  return { startDate, endDate, isCurrent };
}

export function formatExperienceDuration({
  startDate,
  endDate,
  isCurrent,
  fallback = "",
} = {}) {
  const startLabel = formatYearMonth(startDate);
  if (!startLabel) return fallback || "";
  if (isCurrent) {
    return `${startLabel} – Present`;
  }
  const endLabel = formatYearMonth(endDate);
  if (!endLabel) return fallback || startLabel;
  return `${startLabel} – ${endLabel}`;
}

export function calculateDurationShort({ startDate, endDate, isCurrent } = {}) {
  if (!isValidYearMonth(startDate)) return "";
  const [sYear, sMonth] = startDate.split("-").map(Number);

  let eYear;
  let eMonth;
  if (isCurrent) {
    const now = new Date();
    eYear = now.getUTCFullYear();
    eMonth = now.getUTCMonth() + 1;
  } else if (isValidYearMonth(endDate)) {
    [eYear, eMonth] = endDate.split("-").map(Number);
  } else {
    return "";
  }

  const totalMonths = (eYear - sYear) * 12 + (eMonth - sMonth) + 1;
  if (totalMonths <= 0) return "";

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? "mo" : "mos"}`);
  return parts.join(" ");
}

export function validateExperienceDates({ startDate, endDate, isCurrent } = {}) {
  if (!startDate || !isValidYearMonth(startDate)) {
    return "Please select a valid start month and year.";
  }
  if (!isCurrent) {
    if (!endDate || !isValidYearMonth(endDate)) {
      return "Please select a valid end month and year, or check Currently Working Here.";
    }
    if (endDate < startDate) {
      return "End date cannot be earlier than the start date.";
    }
  }
  return null;
}
