import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料信息',
  tableName: '辅料信息',
  columns: [
    { key: '辅料名称', label: '辅料名称', sortable: false },
    { key: '辅料供应商', label: '辅料供应商', sortable: false },
    { key: '备注说明', label: '备注说明', sortable: false },
    { key: '颜色', label: '颜色', sortable: false },
    { key: '尺码', label: '尺码', sortable: false },
    { key: '规格', label: '规格', sortable: false },
    { key: '单位', label: '单位', sortable: false },
    { key: '备注', label: '备注', sortable: false },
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
    { key: '颜色', label: '颜色',
    },
    { key: '尺码', label: '尺码',
    },
    { key: '规格', label: '规格',
    },
    { key: '单位', label: '单位',
    },
    { key: '备注', label: '备注',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}