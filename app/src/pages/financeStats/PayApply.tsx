import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '付款申请单报表',
  tableName: 'finst_pay_apply',
  columns: [
    { key: 'applyNo', label: '申请单号', sortable: false },
    { key: 'applicant', label: '申请人', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'amount', label: '申请金额', sortable: false },
    { key: 'approved', label: '已批金额', sortable: false },
    { key: 'status', label: '状态', sortable: false },
    { key: 'applyDate', label: '申请日期', sortable: false },
  ],
  formFields: [
    { key: 'applyNo', label: '申请单号',
    },
    { key: 'applicant', label: '申请人',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'amount', label: '申请金额',
    type: 'money',
    },
    { key: 'approved', label: '已批金额',
    type: 'money',
    },
    { key: 'status', label: '状态',
    },
    { key: 'applyDate', label: '申请日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}