import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '每日出勤人数',
  tableName: 'ws_attendance',
  columns: [
    { key: 'date', label: '日期', sortable: false },
    { key: 'groupName', label: '组别', sortable: false },
    { key: 'groupLeader', label: '组长', sortable: false },
    { key: 'totalCount', label: '应到人数', sortable: false },
    { key: 'actualCount', label: '实到人数', sortable: false },
    { key: 'leaveCount', label: '请假人数', sortable: false },
    { key: 'absentCount', label: '缺勤人数', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'date', label: '日期',
    type: 'date',
    required: true,
    },
    { key: 'groupName', label: '组别',
    },
    { key: 'groupLeader', label: '组长',
    },
    { key: 'totalCount', label: '应到人数',
    type: 'number',
    },
    { key: 'actualCount', label: '实到人数',
    type: 'number',
    },
    { key: 'leaveCount', label: '请假人数',
    type: 'number',
    },
    { key: 'absentCount', label: '缺勤人数',
    type: 'number',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
  defaultSortKey: "date",
};

export default function Page() {
  return <CrudPage config={config} />;
}