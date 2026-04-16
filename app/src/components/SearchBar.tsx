import { Input } from '@/components/ui/input';

export interface SearchField {
  key: string;
  label: string;
  type: 'text' | 'select';
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface SearchBarProps {
  fields: SearchField[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  actions?: React.ReactNode;
}

export function SearchBar({ fields, values, onChange, actions }: SearchBarProps) {
  return (
    <div className="flex items-end gap-3 flex-wrap">
      {fields.map(field => (
        <div key={field.key} className="bg-white border border-gray-200 p-0 w-48">
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-gray-50">
            <span className="text-sm font-medium text-gray-700">{field.label}</span>
            <select className="text-xs text-teal-600 bg-transparent border-none focus:outline-none cursor-pointer">
              {field.type === 'select' ? <option>等于任意一个</option> : <option>包含</option>}
            </select>
          </div>
          <div className="p-2">
            {field.type === 'select' ? (
              <select
                className="w-full h-9 border-0 bg-white px-2 text-sm text-gray-700 focus:outline-none"
                value={values[field.key] || ''}
                onChange={e => onChange(field.key, e.target.value)}
              >
                <option value="">请选择</option>
                {field.options?.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : (
              <Input
                placeholder={field.placeholder || '请输入'}
                value={values[field.key] || ''}
                onChange={e => onChange(field.key, e.target.value)}
                className="h-9 border-0 focus-visible:ring-0 px-2"
              />
            )}
          </div>
        </div>
      ))}

      {actions && (
        <div className="flex items-center gap-2 ml-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
