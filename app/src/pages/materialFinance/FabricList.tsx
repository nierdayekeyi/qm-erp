import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料清单-财务',
  tableName: 'mf_fabric_list',
  columns: [
    { key: 'fabricCode', label: '面料编码', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'fabricCode', label: '面料编码',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'color', label: '颜色',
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