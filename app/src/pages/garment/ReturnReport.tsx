import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成衣退货报表',
  tableName: 'gm_return_report',
  columns: [
    { key: 'returnNo', label: '退货单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '退货数量', sortable: false },
    { key: 'amount', label: '退货金额', sortable: false },
    { key: 'reason', label: '原因', sortable: false },
    { key: 'returnDate', label: '退货日期', sortable: false },
  ],
  formFields: [
    { key: 'returnNo', label: '退货单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'qty', label: '退货数量',
    type: 'number',
    },
    { key: 'amount', label: '退货金额',
    type: 'money',
    },
    { key: 'reason', label: '原因',
    },
    { key: 'returnDate', label: '退货日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}