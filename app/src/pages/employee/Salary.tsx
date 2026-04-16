import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '月工资单',
  tableName: '月工资单',
  columns: [
    { key: '姓名', label: '姓名', sortable: false },
    { key: '工号', label: '工号', sortable: false },
    { key: '辅助组别', label: '辅助（组别）', sortable: false },
    { key: '人数', label: '人数', sortable: false },
    { key: '手机', label: '手机', sortable: false },
    { key: '宿舍编号', label: '宿舍编号', sortable: false },
    { key: '本月工资', label: '本月工资', sortable: false },
  ],
  formFields: [
    { key: '姓名', label: '姓名',
    type: 'select',
    required: true,
    },
    { key: '工号', label: '工号',
    },
    { key: '辅助组别', label: '辅助（组别）',
    },
    { key: '人数', label: '人数',
    },
    { key: '手机', label: '手机',
    },
    { key: '宿舍编号', label: '宿舍编号',
    },
    { key: '本月工资', label: '本月工资',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}