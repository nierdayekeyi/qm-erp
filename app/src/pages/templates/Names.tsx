import { useState, useEffect } from 'react';
import CrudPage, { CrudConfig } from '@/components/CrudPage';
import { apiGetAll } from '@/lib/api';

interface Option {
  value: string;
  label: string;
}

const config: CrudConfig = {
  title: '版号名称',
  tableName: 'styles',
  genericRecord: true,
  columns: [
    { key: 'type', label: '版号类型', sortable: true },
    { key: 'styleNo', label: '版号', sortable: true },
  ],
  formFields: [
    {
      key: 'type',
      label: '版号类型',
      type: 'select',
      required: true,
      fullRow: true,
      options: [], // 动态加载
    },
    { key: 'styleNo', label: '版号', type: 'text', required: true, fullRow: true },
    { key: 'description', label: '版号说明', type: 'textarea', fullRow: true },
  ],
  defaultSortKey: "styleNo",
};

function NamesPage() {
  const [formFields, setFormFields] = useState(config.formFields);

  useEffect(() => {
    // 从款式类型表获取下拉选项
    apiGetAll('basic_style_type').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || item.款式类型 || '',
        label: item.name || item.款式类型 || '',
      }));
      setFormFields(prev => prev.map(field => 
        field.key === 'type' 
          ? { ...field, options } 
          : field
      ));
    });
  }, []);

  return (
    <div>
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4 text-sm text-amber-800">
        <p className="font-medium mb-2">📁 网盘存储位置提醒：</p>
        <p className="mb-1">在腾讯网盘内，根据版号类型不同，放置到对应的文件夹中：</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>样版文件/短袖</li>
          <li>样版文件/夹克</li>
          <li>样版文件/羽绒</li>
          <li>样版文件/其它</li>
        </ul>
      </div>
      <CrudPage config={{ ...config, formFields }} />
    </div>
  );
}

export default NamesPage;
