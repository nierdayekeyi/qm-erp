import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '调账单统计',
  tableName: 'finst_adjustment_stat',
  columns: [
    { key: 'adjNo', label: '调单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'amount', label: '调账金额', sortable: false },
    { key: 'reason', label: '原因', sortable: false },
    { key: 'adjDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'adjNo', label: '调单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'amount', label: '调账金额',
    type: 'money',
    },
    { key: 'reason', label: '原因',
    },
    { key: 'adjDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}