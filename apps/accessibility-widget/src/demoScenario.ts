/**
 * Demo switches for simulated situations (no real API).
 *
 *   http://localhost:3000/?scenario=unavailable    nobody found: shown on the call page, after the lobby
 *   http://localhost:3000/?scenario=outside-hours  the partner is outside working hours: shown in the widget
 *   http://localhost:3001/?scenario=...            widget opened directly
 *
 * (The bank page forwards the parameter to the iframe.)
 * Without the parameter, the partner is within working hours and a support agent and a translator are always available.
 */
const scenario = new URLSearchParams(window.location.search).get('scenario');

export const isAssistanceAvailable = scenario !== 'unavailable';

/** True in the "outside-hours" demo scenario. The hours themselves are in workingHours.ts. */
export const isOutsideWorkingHours = scenario === 'outside-hours';
