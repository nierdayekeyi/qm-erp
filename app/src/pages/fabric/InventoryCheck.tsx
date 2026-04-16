import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料盘点',
  tableName: '面料盘点',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '选择仓库', label: '选择仓库', sortable: false },
    { key: '盘点编号', label: '盘点编号', sortable: false },
    { key: '盘点总计', label: '盘点总计', sortable: false },
    { key: '盘点总金额', label: '盘点总金额', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '选择仓库', label: '选择仓库',
    required: true,
    },
    { key: '盘点编号', label: '盘点编号',
    },
    { key: '盘点总计', label: '盘点总计',
    type: 'number',
    },
    { key: '盘点总金额', label: '盘点总金额',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}