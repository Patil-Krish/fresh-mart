import { mapProductRow, withD1Retry, type ProductRow } from "../db.ts";
import { escapeLikePattern, jsonResponse } from "../security.ts";

export async function handleGetProducts(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const category = url.searchParams.get("category") || "";
  const search = url.searchParams.get("search") || "";
  const sort = url.searchParams.get("sort") || "";
  const inStockOnly = url.searchParams.get("inStockOnly") || "";
  const minPrice = url.searchParams.get("minPrice");
  const maxPrice = url.searchParams.get("maxPrice");
  const limit = Number(url.searchParams.get("limit") || "0");
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (category && category !== "all") {
    conditions.push("category = ?");
    params.push(category);
  }

  if (search && search.trim()) {
    const pat = `%${escapeLikePattern(search.trim())}%`;
    conditions.push(
      "(name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR category LIKE ? ESCAPE '\\' OR origin LIKE ? ESCAPE '\\' OR offer LIKE ? ESCAPE '\\')"
    );
    params.push(pat, pat, pat, pat, pat);
  }

  if (inStockOnly === "true") {
    conditions.push("in_stock = 1");
  }

  if (minPrice !== null && minPrice !== "" && Number.isFinite(Number(minPrice))) {
    conditions.push("price >= ?");
    params.push(Number(minPrice));
  }

  if (maxPrice !== null && maxPrice !== "" && Number.isFinite(Number(maxPrice))) {
    conditions.push("price <= ?");
    params.push(Number(maxPrice));
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBySql = "ORDER BY created_at DESC";
  switch (sort) {
    case "price-low":
      orderBySql = "ORDER BY price ASC";
      break;
    case "price-high":
      orderBySql = "ORDER BY price DESC";
      break;
    case "rating":
      orderBySql = "ORDER BY CAST(rating AS REAL) DESC";
      break;
    case "name":
      orderBySql = "ORDER BY name ASC";
      break;
    default:
      orderBySql = "ORDER BY created_at DESC";
  }

  let limitSql = "";
  const queryParams = [...params];
  if (Number.isFinite(limit) && limit > 0) {
    const safeLimit = Math.min(1000, Math.floor(limit));
    const offset = (page - 1) * safeLimit;
    limitSql = "LIMIT ? OFFSET ?";
    queryParams.push(safeLimit, offset);
  }

  let rowsRes;
  let totalCount: number;

  if (limitSql) {
    const [pagedRows, countRow] = await withD1Retry(() =>
      Promise.all([
        env.DB.prepare(
          `SELECT id, name, category, price, old_price, unit, image, rating, offer, stock, in_stock, description, origin, created_at, updated_at
           FROM products ${whereSql} ${orderBySql} ${limitSql}`
        )
          .bind(...queryParams)
          .all<ProductRow>(),
        env.DB.prepare(`SELECT COUNT(*) AS total FROM products ${whereSql}`)
          .bind(...params)
          .first<{ total: number }>(),
      ])
    );
    rowsRes = pagedRows;
    totalCount = Number(countRow?.total ?? 0);
  } else {
    rowsRes = await withD1Retry(() =>
      env.DB.prepare(
        `SELECT id, name, category, price, old_price, unit, image, rating, offer, stock, in_stock, description, origin, created_at, updated_at
         FROM products ${whereSql} ${orderBySql}`
      )
        .bind(...queryParams)
        .all<ProductRow>()
    );
    totalCount = (rowsRes.results || []).length;
  }

  const products = (rowsRes.results || []).map(mapProductRow);

  const isDefaultQuery =
    (!category || category === "all") &&
    !search.trim() &&
    !inStockOnly &&
    minPrice === null &&
    maxPrice === null &&
    (!limit || limit === 0) &&
    (!sort || sort === "featured");

  return jsonResponse(
    {
      success: true,
      count: products.length,
      totalCount,
      products,
      db: "d1",
    },
    200,
    isDefaultQuery ? { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } : undefined
  );
}

export async function handleGetProductById(id: string, env: Env): Promise<Response> {
  if (!id || !id.trim()) {
    return jsonResponse({ success: false, message: "Invalid product id" }, 400);
  }

  const row = await withD1Retry(() =>
    env.DB.prepare(
      `SELECT id, name, category, price, old_price, unit, image, rating, offer, stock, in_stock, description, origin, created_at, updated_at
       FROM products WHERE id = ?`
    )
      .bind(id)
      .first<ProductRow>()
  );

  if (!row) {
    return jsonResponse({ success: false, message: "Product not found" }, 404);
  }

  return jsonResponse({ success: true, product: mapProductRow(row) });
}
