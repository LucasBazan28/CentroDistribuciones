-- Indexes for the public catalog queries (run once in the Supabase SQL editor).
-- Safe to re-run: every statement is "if not exists".
--
-- Queries they serve:
--   /api/articulos?public=true  -> where activo = true order by created_at desc, id desc  (+ optional marca/categoría)
--   search                      -> referencia ilike '%x%' or descripcion ilike '%x%'
--   /products/[id] related      -> where activo = true and categoria_id = ? / marca_id = ?
--   home featured products      -> where activo = true order by created_at desc limit 8

-- Listing order, only over active products (partial index: inactive rows never cost anything)
create index if not exists articulos_activos_recientes_idx
  on public.articulos (created_at desc, id desc)
  where activo = true;

-- Filters by brand / category (also used by the admin stock table and related products)
create index if not exists articulos_marca_idx on public.articulos (marca_id);
create index if not exists articulos_categoria_idx on public.articulos (categoria_id);

-- Substring search with ilike '%term%' cannot use a btree index; trigram indexes can.
create extension if not exists pg_trgm;
create index if not exists articulos_referencia_trgm_idx
  on public.articulos using gin (referencia gin_trgm_ops);
create index if not exists articulos_descripcion_trgm_idx
  on public.articulos using gin (descripcion gin_trgm_ops);

-- Sales lines are read by sale and by article (already in ventas_v4_items.sql);
-- ventas.cliente_id and ventas.fecha are indexed in ventas_clientes.sql.
