/** Maximum allowed length for the user-editable recording title. */
export const MAX_SCREEN_RECORDING_TITLE_LENGTH = 200;

/** Maximum screen recording duration: 10 minutes. */
export const MAX_SCREEN_RECORDING_DURATION_MS = 10 * 60 * 1000;

/** Nominal size budget for a 10-minute screen recording at 15 fps and 720p max. */
export const SCREEN_RECORDING_SIZE_BUDGET_BYTES = 50 * 1024 * 1024;

/** Hard upload limit kept slightly under the Supabase Free 50 MB cap. */
export const MAX_SCREEN_RECORDING_UPLOAD_BYTES = 47 * 1024 * 1024;
