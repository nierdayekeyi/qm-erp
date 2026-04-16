import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '后道返修报表',
  tableName: 'pp_rework_report',
  columns: [
    { key: 'dateTime', label: '日期时间', sortable: false },
    { key: 'factory', label: '工厂', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '返修数量', sortable: false },
    { key: 'reason', label: '原因', sortable: false },
  ],
  formFields: [
    { key: 'dateTime', label: '日期时间',
    type: 'date',
    },
    { key: 'factory', label: '工厂',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'qty', label: '返修数量',
    type: 'number',
    },
    { key: 'reason', label: '原因',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}