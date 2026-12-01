/** The list endpoints accept regex patterns. Search boxes accept literal text. */
export function titleSearchParams(params) {
  if (!params?.search) return params;
  return { ...params, search: params.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') };
}
