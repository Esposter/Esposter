// The game's loading tables in the dump, read by their names, and the situation a jump across the open world is
export const LOADING_SITUATION_TABLE_NAME = "LoadingSituationExcelConfigData";
export const LOADING_TIPS_TABLE_NAME = "LoadingTipsExcelConfigData";
export const TRANSPORT_SITUATION_TYPE = "SITUATION_TYPE_COMMON_TRANSPORT";
// An emblem is white in tones of its alpha: a faint frame, a mid tone and the solid mark. Each tone is traced from the
// Least alpha it takes, on the emblem enlarged so its antialiased edge becomes a curve
export const EMBLEM_TONE_SPLITS = [0.15, 0.45, 0.8];
export const EMBLEM_TRACE_SCALE = 4;
// The emblems traced at once: each holds a whole enlarged picture while it runs, so the pool bounds how many are held
export const EMBLEM_TRACE_CONCURRENCY = 4;
