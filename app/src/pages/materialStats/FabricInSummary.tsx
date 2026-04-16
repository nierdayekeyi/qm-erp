import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料进货汇总',
  tableName: 'mstat_fabric_in',
  columns: [
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'totalIn', label: '进货总量', sortable: false },
    { key: 'totalAmt', label: '进货金额', sortable: false },
  ],
  formFields: [
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'totalIn', label: '进货总量',
    type: 'number',
    },
    { key: 'totalAmt', label: '进货金额',
    type: 'money',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}