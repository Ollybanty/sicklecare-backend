import { PAGE } from './constants.js';

// ?page=2&limit=20 becomes LIMIT 20 OFFSET 20 in SQL
export function getPagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    PAGE.MAX_LIMIT,
    Math.max(1, Number.parseInt(query.limit, 10) || PAGE.DEFAULT_LIMIT),
  );
  return { page, limit, offset: (page - 1) * limit };
}

// Goes in the reply next to data, so the client can show "page 2 of 5"
export function paginationMeta({ page, limit }, total) {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}
