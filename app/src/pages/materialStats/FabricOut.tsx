import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料出库',
  tableName: 'mstat_fabric_out',
  columns: [
    { key: 'outNo', label: '出库单号', sortable: false },
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '出库数量', sortable: false },
    { key: 'purpose', label: '用途', sortable: false },
    { key: 'outDate', label: '出库日期', sortable: false },
  ],
  formFields: [
    { key: 'outNo', label: '出库单号',
    },
    { key: 'warehouse', label: '仓库',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'qty', label: '出库数量',
    type: 'number',
    },
    { key: 'purpose', label: '用途',
    },
    { key: 'outDate', label: '出库日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}