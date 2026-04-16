import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料信息',
  tableName: '面料信息',
  columns: [
    { key: '面料名称', label: '面料名称', sortable: false },
    { key: '面料供应商', label: '面料供应商', sortable: false },
    { key: '门幅', label: '门幅', sortable: false },
    { key: '单价', label: '单价', sortable: false },
    { key: '单位', label: '单位', sortable: false },
    { key: '成分', label: '成分', sortable: false },
    { key: '克重', label: '克重', sortable: false },
    { key: '用途', label: '用途', sortable: false },
    { key: '颜色', label: '颜色', sortable: false },
    { key: '色号', label: '色号', sortable: false },
  ],
  formFields: [
    { key: '面料名称', label: '面料名称',
    required: true,
    },
    { key: '面料供应商', label: '面料供应商',
    type: 'select',
    required: true,
    },
    { key: '门幅', label: '门幅',
    type: 'number',
    },
    { key: '单价', label: '单价',
    type: 'number',
    },
    { key: '单位', label: '单位',
    type: 'select',
    required: true,
    },
    { key: '成分', label: '成分',
    },
    { key: '克重', label: '克重',
    },
    { key: '用途', label: '用途',
    },
    { key: '颜色', label: '颜色',
    },
    { key: '色号', label: '色号',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}