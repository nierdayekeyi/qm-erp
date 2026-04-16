import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料入库',
  tableName: 'mstat_fabric_in2',
  columns: [
    { key: 'inNo', label: '入库单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '入库数量', sortable: false },
    { key: 'inDate', label: '入库日期', sortable: false },
  ],
  formFields: [
    { key: 'inNo', label: '入库单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'qty', label: '入库数量',
    type: 'number',
    },
    { key: 'inDate', label: '入库日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}