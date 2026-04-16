import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '供应商列表',
  tableName: 'mstat_supplier',
  columns: [
    { key: 'supplierName', label: '供应商名称', sortable: false },
    { key: 'contact', label: '联系人', sortable: false },
    { key: 'phone', label: '电话', sortable: false },
    { key: 'addr', label: '地址', sortable: false },
  ],
  formFields: [
    { key: 'supplierName', label: '供应商名称',
    },
    { key: 'contact', label: '联系人',
    },
    { key: 'phone', label: '电话',
    },
    { key: 'addr', label: '地址',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}