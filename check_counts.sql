SELECT count(*) as cnt, 'basic_style_type' as tbl FROM basic_style_type
UNION ALL SELECT count(*), 'basic_colors' FROM basic_colors
UNION ALL SELECT count(*), 'unit_names' FROM unit_names
UNION ALL SELECT count(*), 'basic_composition' FROM basic_composition
UNION ALL SELECT count(*), 'exec_stds' FROM exec_stds
UNION ALL SELECT count(*), 'basic_part' FROM "basicPart";
