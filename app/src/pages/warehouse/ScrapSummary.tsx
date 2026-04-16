import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成品报废汇总表',
  tableName: 'wh_scrap_summary',
  columns: [
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'scrapType', label: '类型', sortable: false },
    { key: 'totalScrap', label: '报废数量', sortable: false },
  ],
  formFields: [
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'scrapType', label: '类型',
    },
    { key: 'totalScrap', label: '报废数量',
    type: 'number',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}