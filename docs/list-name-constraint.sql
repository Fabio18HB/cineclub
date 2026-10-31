-- Database guard for concurrent creates/renames; private schema and owner scope stay unchanged.
CREATE UNIQUE INDEX IF NOT EXISTS records_list_name_unique
ON cineclub.records (
 owner,
 lower(btrim(regexp_replace(normalize((data::jsonb)->>'name', NFKC), '[[:space:]]+', ' ', 'g')))
)
WHERE kind = 'list';
