
// diagnóstico temporal (solo creador): tablas de Novedades en Neon
function nvDiag(tok) {
  aboCreador_(tok);
  const t = dbSql_("SELECT table_name, string_agg(column_name || ':' || data_type, ', ' ORDER BY ordinal_position) AS cols FROM information_schema.columns WHERE table_schema = 'public' AND (table_name ILIKE '%nv%' OR table_name ILIKE '%noved%' OR table_name ILIKE '%foto%' OR table_name ILIKE '%coment%' OR table_name ILIKE '%push%') GROUP BY table_name", []);
  const all = dbSql_("SELECT string_agg(table_name, ',') AS t FROM information_schema.tables WHERE table_schema = 'public'", []);
  return { t: t, all: all };
}
