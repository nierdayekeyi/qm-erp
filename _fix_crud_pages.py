import os, re

PAGES_DIR = r"C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages"

def parse_field(item_text):
    key_m = re.search(r"key:\s*['\"](\w+)['\"]", item_text)
    label_m = re.search(r"label:\s*['\"]([^'\"]*)['\"]", item_text)
    type_m = re.search(r"type:\s*['\"](\w+)['\"]", item_text)
    sortable_m = re.search(r"sortable:\s*(true|false)", item_text)
    required_m = re.search(r"required:\s*(true|false)", item_text)
    readOnly_m = re.search(r"readOnly:\s*(true|false)", item_text)
    fullRow_m = re.search(r"fullRow:\s*(true|false)", item_text)
    options_m = re.search(r"options:\s*\[([\s\S]*?)\](?:\s*,)?\s*$", item_text, re.MULTILINE)

    if not key_m or not label_m:
        return None, None

    key = key_m.group(1)
    label = label_m.group(1)
    ftype = type_m.group(1) if type_m else 'text'
    sortable = 'true' if (sortable_m and sortable_m.group(1) == 'true') else 'false'

    col = f"    {{ key: '{key}', label: '{label}', sortable: {sortable} }},"

    # 构建 formField（所有属性在同一行或分散都无所谓，统一格式）
    parts = [f"      key: '{key}',", f"      label: '{label}',"]
    if ftype != 'text':
        parts.append(f"      type: '{ftype}',")
    if required_m and required_m.group(1) == 'true':
        parts.append(f"      required: true,")
    if readOnly_m and readOnly_m.group(1) == 'true':
        parts.append(f"      readOnly: true,")
    if fullRow_m and fullRow_m.group(1) == 'true':
        parts.append(f"      fullRow: true,")

    if options_m:
        opt_text = options_m.group(1)
        opts = []
        for opt_m in re.finditer(r"\{\s*label:\s*['\"]([^'\"]+)['\"]\s*,\s*value:\s*['\"]([^'\"]+)['\"]\s*\}", opt_text):
            opts.append(f"        {{ value: '{opt_m.group(2)}', label: '{opt_m.group(1)}' }}")
        if opts:
            parts.append("      options: [")
            parts.append(",\n".join(opts))
            parts.append("      ],")

    ff = "    {\n" + "\n".join(parts) + "\n    },"
    return col, ff


def fix_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    m = re.search(r'return\s+<CrudPage\s+title="([^"]+)"\s+storeName="([^"]+)"\s+fields=\{(\w+)\}', content)
    if not m:
        return False, "无法匹配"

    title = m.group(1)
    storeName = m.group(2)
    fields_var = m.group(3)

    end = m.end()
    semi = content.find(';', end)
    extra = content[end:semi].strip()

    show_export = True
    default_sort_key = None
    if re.search(r'canAdd=\{false\}.*canEdit=\{false\}.*canDelete=\{false\}', extra, re.DOTALL):
        show_export = False
    dsk_m = re.search(r'defaultSortKey="([^"]+)"', extra)
    if dsk_m:
        default_sort_key = dsk_m.group(1)

    var_pattern = r'const\s+' + re.escape(fields_var) + r'\s*[:\s\w\[\]]*=\s*\['
    var_m = re.search(var_pattern, content)
    if not var_m:
        return False, f"找不到 {fields_var}"

    arr_start = var_m.end()  # points to '['

    # 找对应的 ']' - 使用栈匹配
    depth = 0
    i = arr_start
    while i < len(content):
        ch = content[i]
        if ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                break
        i += 1

    fields_body = content[arr_start + 1:i]  # between '[' and ']'

    if not fields_body.strip():
        columns_lines = []
        formfields_lines = []
    else:
        # 清理 fields_body，去掉 trailing comma
        fields_body = fields_body.rstrip().rstrip(',').rstrip()

        # 按 `},` 或 `}` 分割（注意选项里可能有 `},`）
        # 安全方式：找每行的 `},` 模式，前面是 field
        # 由于 field 对象里不会有 }, 只有 options 数组里会有 ,
        # 我们用简单方式：直接按 '},' 分割，如果中间有嵌套的 '},' 在 options 里，
        # 它后面会跟着 { 或 [ 而不是真正的 field 结束
        # 正确方式：把 options 里的 '},' 先替换掉
        # 更简单：直接在 fields_body 上找 `},` 后面不是 ` {` 的情况
        
        # 最终方案：先把 options 里的 }, 替换成占位符
        placeholders = {}
        def sub_opts(m):
            idx = f"__OPT{len(placeholders)}__"
            placeholders[idx] = m.group(0)
            return idx
        cleaned = re.sub(r"options:\s*\[[\s\S]*?\](?:\s*,)?", sub_opts, fields_body)
        
        # 现在 cleaned 里的 `},` 都是真正的 field 结尾
        raw_items = re.split(r'\},\s*', cleaned)
        items = []
        for raw in raw_items:
            # 恢复占位符
            item = raw
            for ph, orig in placeholders.items():
                item = item.replace(ph, orig)
            # 去掉首尾空白
            item = item.strip()
            # 去掉首尾 {}
            if item.startswith('{'):
                item = item[1:]
            if item.endswith('}'):
                item = item[:-1]
            if item.strip():
                items.append(item.strip())

        columns_lines = []
        formfields_lines = []
        for item in items:
            if not item:
                continue
            col, ff = parse_field(item)
            if col and ff:
                columns_lines.append(col)
                formfields_lines.append(ff)

    config_lines = [f"  title: '{title}',", f"  tableName: '{storeName}',", "  columns: ["]
    config_lines += columns_lines
    config_lines.append("  ],")
    config_lines.append("  formFields: [")
    config_lines += formfields_lines
    config_lines.append("  ],")
    if not show_export:
        config_lines.append("  showExport: false,")
    if default_sort_key:
        config_lines.append(f'  defaultSortKey: "{default_sort_key}",')

    new_code = f"""import CrudPage, {{ CrudConfig }} from '@/components/CrudPage';

const config: CrudConfig = {{
{chr(10).join(config_lines)}
}};

export default function Page() {{
  return <CrudPage config={{config}} />;
}}"""

    with open(path, 'w', encoding='utf-8') as f:
        f.write(new_code)
    return True, "OK"


fixed = 0
errors = []
for root, dirs, filenames in os.walk(PAGES_DIR):
    for fn in filenames:
        if fn.endswith('.tsx'):
            path = os.path.join(root, fn)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            if '<CrudPage title=' in content and 'storeName=' in content and 'fields={' in content:
                ok, msg = fix_file(path)
                rel = path.replace(PAGES_DIR, '').replace('\\\\', '/')
                if ok:
                    fixed += 1
                else:
                    errors.append(f"[ERROR] {rel}: {msg}")

print(f"修复完成: {fixed} 个文件")
for e in errors:
    print(e)
