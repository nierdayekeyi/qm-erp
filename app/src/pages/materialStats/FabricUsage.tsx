import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料使用汇总',
  tableName: 'mstat_fabric_usage',
  columns: [
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'totalUsed', label: '使用总量', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
  ],
  formFields: [
    { key: 'kuanhao', label: '款号',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'totalUsed', label: '使用总量',
    type: 'number',
    },
    { key: 'unit', label: '单位',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}