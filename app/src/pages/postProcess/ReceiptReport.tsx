import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '收货报表',
  tableName: 'pp_receipt_report',
  columns: [
    { key: 'dateTime', label: '日期时间', sortable: false },
    { key: 'dispatchNo', label: '发货编号', sortable: false },
    { key: 'factory', label: '收货工厂', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '收货数量', sortable: false },
  ],
  formFields: [
    { key: 'dateTime', label: '日期时间',
    type: 'date',
    },
    { key: 'dispatchNo', label: '发货编号',
    },
    { key: 'factory', label: '收货工厂',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'qty', label: '收货数量',
    type: 'number',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}