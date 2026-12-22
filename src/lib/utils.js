import { DateTime } from "luxon";

import Config from "@src/config/general.json";

const lastDeployDate = new Date();
const fromReleaseDate = new Date().setMonth(
  lastDeployDate.getMonth() + Config.igdb.dateFromNMonths,
);
const toReleaseDate = new Date().setMonth(
  lastDeployDate.getMonth() + Config.igdb.dateToNMonths,
);

const formatDate = (date, format = "short") => {
  format = ["longest", "long", "short"].includes(format.toLowerCase())
    ? format.toLowerCase()
    : "long";
  switch (format.toLowerCase()) {
    case "longest":
      format = DateTime.DATE_MED_WITH_WEEKDAY;
      break;
    case "long":
      format = DateTime.DATE_MED;
      break;
    default:
      format = DateTime.DATE_SHORT;
      break;
  }
  return DateTime.fromISO(new Date(date).toISOString())
    .setLocale("it")
    .toLocaleString(format);
};

const adjacentCells = (col, row, maxCol, maxRow) => {
  if (!maxRow) maxRow = maxCol;
  var cells = [];
  var startCol = col - 1 >= 0 ? col - 1 : 0;
  var endCol = col + 1 < maxCol ? col + 1 : col;
  var startRow = row - 1 >= 0 ? row - 1 : 0;
  var endRow = row + 1 < maxRow ? row + 1 : row;
  for (let colId = startCol; colId < endCol + 1; colId++)
    for (let rowId = startRow; rowId < endRow + 1; rowId++)
      if (!(rowId == row && colId == col))
        cells.push({
          col: colId,
          row: rowId,
        });
  return cells;
};

const delayFunction = (fn, ms) => {
  let timer = 0;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(fn.bind(this, ...args), ms || 0);
  };
};

const toTrimmedAlphanumeric = (inputString) => {
  return inputString.replace(/[^a-zA-Z0-9 ]/g, "").trim();
};

const slugify = (text) => {
  return text
    .toString()
    .normalize("NFD") // split an accented letter in the base letter and the acent
    .replace(/[\u0300-\u036f]/g, "") // remove all previously split accents
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

const stripHtml = (input) => {
  return input
    ? String(input)
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
};

const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const formatFileSize = (bytes) => {
  let formatted = "0 KB";
  if (bytes >= 1024 * 1024) {
    formatted = `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  } else if (bytes > 0) {
    formatted = `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return formatted;
};

const formatPrice = (price) => {
  const suffix = price?.amountInfo ? price.amountInfo : "";
  return `${price?.amount ?? 0}€${suffix}`;
};

const addPhonePrefix = (phone, prefix = "+39") => {
  const value = String(phone ?? "")
    .trim()
    .replace(/[\s.-]/g, "");
  return value.startsWith("+")
    ? value
    : value.startsWith("00")
      ? `+${value.slice(2)}`
      : value
        ? `${prefix}${value}`
        : "";
};

export {
  lastDeployDate,
  fromReleaseDate,
  toReleaseDate,
  formatDate,
  adjacentCells,
  delayFunction,
  toTrimmedAlphanumeric,
  slugify,
  stripHtml,
  formatPrice,
  formatDuration,
  formatFileSize,
  addPhonePrefix,
};
