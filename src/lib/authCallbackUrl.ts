const AUTH_CALLBACK_QUERY_KEYS = [
  'access_token',
  'refresh_token',
  'provider_token',
  'provider_refresh_token',
  'token',
  'token_hash',
  'type',
  'error',
  'error_code',
  'error_description',
  'code',
  'expires_at',
  'expires_in',
  'flow_id',
  'sb_flow_id',
];

export function clearAuthCallbackParameters(): void {
  if (typeof window === 'undefined' || typeof window.history?.replaceState !== 'function') {
    return;
  }

  const url = new URL(window.location.href);
  const hasAuthCallbackQuery = AUTH_CALLBACK_QUERY_KEYS.some((key) => url.searchParams.has(key));

  if (!url.hash && !hasAuthCallbackQuery) {
    return;
  }

  for (const key of AUTH_CALLBACK_QUERY_KEYS) {
    url.searchParams.delete(key);
  }
  url.hash = '';

  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`);
}
