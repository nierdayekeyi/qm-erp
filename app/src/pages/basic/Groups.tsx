import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '组别管理',
  tableName: '组别管理',
  columns: [
    { key: '工厂', label: '工厂', sortable: false },
    { key: '组长', label: '组长', sortable: false },
    { key: '组名', label: '组名', sortable: false },
    { key: '手机', label: '手机', sortable: false },
    { key: '状态', label: '状态', sortable: false },
  ],
  formFields: [
    { key: '工厂', label: '工厂',
    type: 'select',
    required: true,
    },
    { key: '组长', label: '组长',
    type: 'select',
    required: true,
    },
    { key: '组名', label: '组名',
    required: true,
    },
    { key: '手机', label: '手机',
    required: true,
    },
    { key: '状态', label: '状态',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}