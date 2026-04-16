import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '后道报废报表',
  tableName: 'pp_scrap_report',
  columns: [
    { key: 'dateTime', label: '日期时间', sortable: false },
    { key: 'factory', label: '工厂', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'scrapType', label: '类型', sortable: false },
    { key: 'qty', label: '报废数量', sortable: false },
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
    { key: 'scrapType', label: '类型',
    },
    { key: 'qty', label: '报废数量',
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