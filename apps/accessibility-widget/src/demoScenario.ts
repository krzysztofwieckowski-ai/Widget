/**
 * Demo switch for the simulated availability (no real API).
 *
 *   ?scenario=unavailable – the call is requested, but after the search nobody is found (on the call page)
 *   ?scenario=offline     – support is unavailable right now: the widget says so as soon as it opens,
 *                           and no call can be requested
 *
 *   http://localhost:3000/?scenario=...   (the bank page forwards it to the iframe)
 *   http://localhost:3001/?scenario=...   (widget opened directly)
 *
 * Without the parameter, a partner and a translator are always available.
 */
const scenario = new URLSearchParams(window.location.search).get('scenario');

export const isAssistanceAvailable = scenario !== 'unavailable';

export const isSupportOffline = scenario === 'offline';
