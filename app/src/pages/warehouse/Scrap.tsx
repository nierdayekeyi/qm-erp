import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成品报废账本',
  tableName: 'wh_scrap',
  columns: [
    { key: 'scrapNo', label: '报废单号', sortable: false },
    { key: 'dateTime', label: '日期时间', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'scrapType', label: '类型', sortable: false },
    { key: 'qty', label: '数量', sortable: false },
    { key: 'reason', label: '原因', sortable: false },
  ],
  formFields: [
    { key: 'scrapNo', label: '报废单号',
    },
    { key: 'dateTime', label: '日期时间',
    type: 'date',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'scrapType', label: '类型',
    },
    { key: 'qty', label: '数量',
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