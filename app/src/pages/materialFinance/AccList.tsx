import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料清单-财务',
  tableName: 'mf_acc_list',
  columns: [
    { key: 'accCode', label: '辅料编码', sortable: false },
    { key: 'accName', label: '辅料名称', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'accCode', label: '辅料编码',
    },
    { key: 'accName', label: '辅料名称',
    },
    { key: 'unit', label: '单位',
    },
    { key: 'unitPrice', label: '单价',
    type: 'money',
    },
    { key: 'remark', label: '备注',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}