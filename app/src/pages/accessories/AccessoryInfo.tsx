import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料信息',
  tableName: '辅料信息',
  columns: [
    { key: '辅料名称', label: '辅料名称', sortable: false },
    { key: '辅料供应商', label: '辅料供应商', sortable: false },
    { key: '备注说明', label: '备注说明', sortable: false },
  ],
  formFields: [
    { key: '辅料名称', label: '辅料名称',
    required: true,
    },
    { key: '辅料供应商', label: '辅料供应商',
    type: 'select',
    required: true,
    },
    { key: '备注说明', label: '备注说明',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}