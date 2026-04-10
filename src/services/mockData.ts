import {
  UniversityPool,
  UniversityInfo,
  Demand,
  Customer,
  Project,
  ChannelPartner,
  ChannelLead,
  MonthlyReport,
  VisitPlan,
  ProjectDemand,
  DictionaryItem,
  Organization,
  User,
  Role,
  ProductCategory,
  PRESALES_SUPPORT_TYPES,
  OPPORTUNITY_STATUS,
  PROJECT_ATTRIBUTES,
  COOPERATION_MODES,
  EDUCATION_LEVELS,
  SCHOOL_TYPES,
  UNIVERSITY_CATEGORIES,
  CHANNEL_TYPES,
  SERVICE_LEVELS,
  PROJECT_TYPES,
  COOPERATION_STATUSES,
  PROJECT_STATUSES,
  PROJECT_PROGRESS,
  RENEWAL_TARGET_TYPES,
  RENEWAL_TYPES,
  RENEWAL_STATUSES,
  COOPERATION_FORMS,
  MANAGEMENT_TYPES,
  REPORT_TYPES,
  DEMAND_STATUS,
  DEMAND_TYPES,
  BUSINESS_IMPACT,
  URGENCY_LEVELS,
  CHANNEL_COOPERATION_STATUSES,
  CHANNEL_PARTNER_TYPES,
  CHANNEL_STATUS,
  CHANNEL_PROJECT_STATUS,
  COLLABORATION_PROJECT_STATUS,
  ChannelAgreement,
  ChannelCollaborationOrder,
  ChannelSettlement,
  ChannelTrainingPlan,
  ChannelAssessmentTarget,
  ChannelExitAudit,
} from '@/types';

// 字典数据
export const dictionaryData: DictionaryItem[] = [
  // 办学层次
  ...EDUCATION_LEVELS.map((item, index) => ({
    id: `edu_level_${index}`,
    label: item,
    value: item,
    type: 'educationLevel',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 学校属性
  ...SCHOOL_TYPES.map((item, index) => ({
    id: `school_type_${index}`,
    label: item,
    value: item,
    type: 'schoolType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 院校分类
  ...UNIVERSITY_CATEGORIES.map((item, index) => ({
    id: `university_cat_${index}`,
    label: item,
    value: item,
    type: 'universityCategory',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 二级部门
  ...['继续教育学院', '培训处', '教务处', '教师发展中心', '研究生院'].map((item, index) => ({
    id: `secondary_dept_${index}`,
    label: item,
    value: item,
    type: 'secondaryDepartment',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 渠道类型
  ...CHANNEL_TYPES.map((item, index) => ({
    id: `channel_type_${index}`,
    label: item,
    value: item,
    type: 'channelType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 项目属性
  ...PROJECT_ATTRIBUTES.map((item, index) => ({
    id: `project_attr_${index}`,
    label: item,
    value: item,
    type: 'projectAttribute',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 合作模式
  ...COOPERATION_MODES.map((item, index) => ({
    id: `coop_mode_${index}`,
    label: item,
    value: item,
    type: 'cooperationMode',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 商机状态
  ...OPPORTUNITY_STATUS.map((item, index) => ({
    id: `opportunity_status_${index}`,
    label: item,
    value: item,
    type: 'opportunityStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 合作形式
  ...COOPERATION_FORMS.map((item, index) => ({
    id: `coop_form_${index}`,
    label: item,
    value: item,
    type: 'cooperationForm',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 服务等级
  ...SERVICE_LEVELS.map((item, index) => ({
    id: `service_level_${index}`,
    label: item,
    value: item,
    type: 'serviceLevel',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 项目分类
  ...PROJECT_TYPES.map((item, index) => ({
    id: `project_type_${index}`,
    label: item,
    value: item,
    type: 'projectType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 合作状态
  ...COOPERATION_STATUSES.map((item, index) => ({
    id: `coop_status_${index}`,
    label: item,
    value: item,
    type: 'cooperationStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 项目状态
  ...PROJECT_STATUSES.map((item, index) => ({
    id: `project_status_${index}`,
    label: item,
    value: item,
    type: 'projectStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 项目进展
  ...PROJECT_PROGRESS.map((item, index) => ({
    id: `project_progress_${index}`,
    label: item,
    value: item,
    type: 'projectProgress',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 续约目标分类
  ...RENEWAL_TARGET_TYPES.map((item, index) => ({
    id: `renewal_target_${index}`,
    label: item,
    value: item,
    type: 'renewalTargetType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 续约类型
  ...RENEWAL_TYPES.map((item, index) => ({
    id: `renewal_type_${index}`,
    label: item,
    value: item,
    type: 'renewalType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 续约状态
  ...RENEWAL_STATUSES.map((item, index) => ({
    id: `renewal_status_${index}`,
    label: item,
    value: item,
    type: 'renewalStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 经营类型
  ...MANAGEMENT_TYPES.map((item, index) => ({
    id: `mgmt_type_${index}`,
    label: item,
    value: item,
    type: 'managementType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 月报类型
  ...REPORT_TYPES.map((item, index) => ({
    id: `report_type_${index}`,
    label: item,
    value: item,
    type: 'reportType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 需求状态
  ...DEMAND_STATUS.map((item, index) => ({
    id: `demand_status_${index}`,
    label: item,
    value: item,
    type: 'demandStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 需求类型
  ...DEMAND_TYPES.map((item, index) => ({
    id: `demand_type_${index}`,
    label: item,
    value: item,
    type: 'demandType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 业务影响程度
  ...BUSINESS_IMPACT.map((item, index) => ({
    id: `biz_impact_${index}`,
    label: item,
    value: item,
    type: 'businessImpact',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 紧急程度
  ...URGENCY_LEVELS.map((item, index) => ({
    id: `urgency_${index}`,
    label: item,
    value: item,
    type: 'urgency',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 渠道合作状态
  ...CHANNEL_COOPERATION_STATUSES.map((item, index) => ({
    id: `channel_coop_${index}`,
    label: item,
    value: item,
    type: 'channelCooperationStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 售前支持类型
  ...PRESALES_SUPPORT_TYPES.map((item, index) => ({
    id: `presales_type_${index}`,
    label: item,
    value: item,
    type: 'presalesSupportType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 渠道伙伴类型
  ...CHANNEL_PARTNER_TYPES.map((item, index) => ({
    id: `channel_partner_${index}`,
    label: item,
    value: item,
    type: 'channelPartnerType',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 渠道状态
  ...CHANNEL_STATUS.map((item, index) => ({
    id: `channel_status_${index}`,
    label: item,
    value: item,
    type: 'channelStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 渠道项目状态
  ...CHANNEL_PROJECT_STATUS.map((item, index) => ({
    id: `channel_project_status_${index}`,
    label: item,
    value: item,
    type: 'channelProjectStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
  // 协同项目状态
  ...COLLABORATION_PROJECT_STATUS.map((item, index) => ({
    id: `collab_project_status_${index}`,
    label: item,
    value: item,
    type: 'collaborationProjectStatus',
    sort: index + 1,
    status: 'active' as const,
  })),
];

// 产品分类
export const productCategories: ProductCategory[] = [
  {
    id: 'cat_1',
    name: '成教类',
    products: [
      { id: 'p_1', name: '成教平台' },
      { id: 'p_2', name: '成教平台+课程' },
      { id: 'p_3', name: '课程租用' },
      { id: 'p_4', name: '服务包' },
      { id: 'p_5', name: 'AI论文' },
      { id: 'p_6', name: '自考' },
    ],
  },
  {
    id: 'cat_2',
    name: '非学历类',
    products: [
      { id: 'p_7', name: '非学历平台' },
      { id: 'p_8', name: '定制开发' },
      { id: 'p_9', name: '培训2c收费项目' },
    ],
  },
  {
    id: 'cat_3',
    name: '专技类',
    products: [{ id: 'p_10', name: '专技平台' }],
  },
  {
    id: 'cat_4',
    name: '考试类',
    products: [
      { id: 'p_11', name: '慧考' },
      { id: 'p_12', name: 'OIS' },
      { id: 'p_13', name: 'OMS' },
      { id: 'p_14', name: 'OTS' },
    ],
  },
  {
    id: 'cat_5',
    name: '课程类',
    products: [
      { id: 'p_15', name: 'AI制课' },
      { id: 'p_16', name: '传统制课' },
      { id: 'p_17', name: '数字教材' },
    ],
  },
  {
    id: 'cat_6',
    name: '大校产品',
    products: [
      { id: 'p_18', name: '知识图谱' },
      { id: 'p_19', name: '应急管理学院' },
      { id: 'p_20', name: '产教融合学分课+实习实训+就业' },
    ],
  },
  {
    id: 'cat_7',
    name: '省级项目',
    products: [
      { id: 'p_21', name: '省级监管平台' },
      { id: 'p_22', name: '资源共享平台' },
    ],
  },
  {
    id: 'cat_8',
    name: '其他',
    products: [
      { id: 'p_23', name: '智慧学习平台' },
      { id: 'p_24', name: '照片采集与比对' },
      { id: 'p_25', name: '全服务模式' },
      { id: 'p_26', name: '直播' },
    ],
  },
];

// 组织架构
export const organizations: Organization[] = [
  {
    id: 'org_1',
    name: '弘成科技',
    type: 'company',
    manager: '张总',
    children: [
      {
        id: 'org_1_1',
        name: '业务拓展中心',
        type: 'department',
        manager: '中心总经理',
        children: [
          {
            id: 'org_1_1_1',
            name: '销售部门',
            type: 'department',
            manager: '销售总监',
            children: [
              { id: 'org_1_1_1_1', name: '继教一部', type: 'team', manager: '一部经理', memberCount: 10 },
              { id: 'org_1_1_1_2', name: '继教二部', type: 'team', manager: '二部经理', memberCount: 10 },
              { id: 'org_1_1_1_3', name: '创新部', type: 'team', manager: '创新经理', memberCount: 5 },
            ],
          },
          {
            id: 'org_1_1_2',
            name: '客户运营部',
            type: 'department',
            manager: '运营总监',
            children: [
              { id: 'org_1_1_2_1', name: '客户运营一部', type: 'team', manager: '运营经理A', memberCount: 8 },
              { id: 'org_1_1_2_2', name: '客户运营二部', type: 'team', manager: '运营经理B', memberCount: 8 },
            ],
          },
          {
            id: 'org_1_1_3',
            name: '售前部门',
            type: 'department',
            manager: '售前总监',
            memberCount: 8,
          },
          {
            id: 'org_1_1_4',
            name: '商务售后',
            type: 'department',
            manager: '售后总监',
            memberCount: 10,
          },
        ],
      },
    ],
  },
];

// 用户数据
export const users: User[] = [
  { id: 'u_1', username: 'admin', name: '系统管理员', email: 'admin@hc.com', phone: '13800138000', department: '系统管理', organizationId: 'org_1', roles: ['系统管理员'], status: 'active' },
  // 销售部门
  { id: 'u_2', username: 'li_dept1', name: '李经理(继教一)', email: 'li1@hc.com', phone: '13800138001', department: '继教一部', organizationId: 'org_1_1_1_1', roles: ['销售经理'], status: 'active' },
  { id: 'u_3', username: 'zhang_dept2', name: '张经理(继教二)', email: 'zhang2@hc.com', phone: '13800138002', department: '继教二部', organizationId: 'org_1_1_1_2', roles: ['销售经理'], status: 'active' },
  { id: 'u_4', username: 'innovation', name: '创新经理', email: 'innovate@hc.com', phone: '13800138003', department: '创新部', organizationId: 'org_1_1_1_3', roles: ['销售经理'], status: 'active' },
  { id: 'u_5', username: 'sales_director', name: '销售总监', email: 'sales_director@hc.com', phone: '13800138004', department: '销售部门', organizationId: 'org_1_1_1', roles: ['销售总监'], status: 'active' },
  // 客户运营部
  { id: 'u_6', username: 'ops_a', name: '运营经理A', email: 'ops_a@hc.com', phone: '13800138005', department: '客户运营一部', organizationId: 'org_1_1_2_1', roles: ['运维经理'], status: 'active' },
  { id: 'u_7', username: 'ops_b', name: '运营经理B', email: 'ops_b@hc.com', phone: '13800138006', department: '客户运营二部', organizationId: 'org_1_1_2_2', roles: ['运维经理'], status: 'active' },
  { id: 'u_8', username: 'ops_director', name: '运营总监', email: 'ops_director@hc.com', phone: '13800138007', department: '客户运营部', organizationId: 'org_1_1_2', roles: ['运营总监'], status: 'active' },
  // 售前部门
  { id: 'u_9', username: 'presales1', name: '售前工程师1', email: 'presales1@hc.com', phone: '13800138008', department: '售前部门', organizationId: 'org_1_1_3', roles: ['售前工程师'], status: 'active' },
  { id: 'u_10', username: 'presales2', name: '售前工程师2', email: 'presales2@hc.com', phone: '13800138009', department: '售前部门', organizationId: 'org_1_1_3', roles: ['售前工程师'], status: 'active' },
  // 商务售后
  { id: 'u_11', username: 'after_sales1', name: '售后经理1', email: 'after1@hc.com', phone: '13800138010', department: '商务售后', organizationId: 'org_1_1_4', roles: ['售后经理'], status: 'active' },
  { id: 'u_12', username: 'after_sales2', name: '售后经理2', email: 'after2@hc.com', phone: '13800138011', department: '商务售后', organizationId: 'org_1_1_4', roles: ['售后经理'], status: 'active' },
  // 中心负责人
  { id: 'u_13', username: 'center_director', name: '中心总经理', email: 'center_director@hc.com', phone: '13800138012', department: '业务拓展中心', organizationId: 'org_1_1', roles: ['中心总经理'], status: 'active' },
];

// 角色数据
export const roles: Role[] = [
  { id: 'r_1', name: '系统管理员', code: 'ADMIN', description: '系统配置、权限分配、数据字典维护', permissions: ['*'], dataScope: 'all', createTime: '2024-01-01' },
  { id: 'r_2', name: '销售经理', code: 'SALES_MANAGER', description: '客户/商机推进', permissions: ['demand:*', 'customer:*', 'university:*'], dataScope: 'self', createTime: '2024-01-01' },
  { id: 'r_3', name: '售前工程师', code: 'PRESALES', description: '方案支持、演示支持', permissions: ['demand:*', 'presales:*'], dataScope: 'self', createTime: '2024-01-01' },
  { id: 'r_4', name: '项目经理', code: 'PROJECT_MANAGER', description: '项目计划与实施推进', permissions: ['project:*', 'projectDemand:*'], dataScope: 'self', createTime: '2024-01-01' },
  { id: 'r_5', name: '运维经理', code: 'OPS_MANAGER', description: '项目运行与服务执行', permissions: ['project:*', 'visit:*', 'monthlyReport:*'], dataScope: 'self', createTime: '2024-01-01' },
  { id: 'r_6', name: '售后经理', code: 'AFTER_SALES', description: '存量客户经营、续约目标维护', permissions: ['project:*', 'customer:*'], dataScope: 'self', createTime: '2024-01-01' },
  { id: 'r_7', name: '渠道部', code: 'CHANNEL', description: '渠道评审、准入、运营', permissions: ['channel:*'], dataScope: 'all', createTime: '2024-01-01' },
  { id: 'r_8', name: '区域经理', code: 'REGIONAL_MANAGER', description: '区域经营统筹', permissions: ['demand:*', 'customer:*', 'project:*'], dataScope: 'team', createTime: '2024-01-01' },
  { id: 'r_9', name: '部门经理', code: 'DEPT_MANAGER', description: '部门内各省数据管理', permissions: ['*'], dataScope: 'department', createTime: '2024-01-01' },
  { id: 'r_10', name: '财务角色', code: 'FINANCE', description: '合同回款核对、结算统计', permissions: ['contract:*', 'payment:*', 'statistics:*'], dataScope: 'all', createTime: '2024-01-01' },
];

// 高校公海池 - 教育部公示高校名单
export const universityPools: UniversityPool[] = [
  { id: 'up_1', schoolCode: '4111010001', schoolName: '北京大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: true, assignedTo: '李经理(继教一)', assignedTime: '2024-03-15' },
  { id: 'up_2', schoolCode: '4111010002', schoolName: '中国人民大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: true, assignedTo: '李经理(继教一)', assignedTime: '2024-03-10' },
  { id: 'up_3', schoolCode: '4111010003', schoolName: '清华大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: true, assignedTo: '张经理(继教二)', assignedTime: '2024-03-08' },
  { id: 'up_4', schoolCode: '4111010004', schoolName: '北京交通大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_5', schoolCode: '4111010005', schoolName: '北京工业大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: true, assignedTo: '创新经理', assignedTime: '2024-03-12' },
  { id: 'up_6', schoolCode: '4111010006', schoolName: '北京航空航天大学', authority: '工业和信息化部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_7', schoolCode: '4111010007', schoolName: '北京理工大学', authority: '工业和信息化部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: true, assignedTo: '李经理(继教一)', assignedTime: '2024-03-05' },
  { id: 'up_8', schoolCode: '4111010008', schoolName: '北京科技大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_9', schoolCode: '4111010009', schoolName: '北方工业大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: true, assignedTo: '张经理(继教二)', assignedTime: '2024-03-18' },
  { id: 'up_10', schoolCode: '4111010010', schoolName: '北京化工大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_11', schoolCode: '4111010011', schoolName: '北京工商大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_12', schoolCode: '4111010012', schoolName: '北京服装学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_13', schoolCode: '4111010013', schoolName: '北京邮电大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_14', schoolCode: '4111010015', schoolName: '北京印刷学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_15', schoolCode: '4111010016', schoolName: '北京建筑大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_16', schoolCode: '4111010017', schoolName: '北京石油化工学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_17', schoolCode: '4111010018', schoolName: '北京电子科技学院', authority: '中央办公厅', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_18', schoolCode: '4111010019', schoolName: '中国农业大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_19', schoolCode: '4111010020', schoolName: '北京农学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_20', schoolCode: '4111010022', schoolName: '北京林业大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_21', schoolCode: '4111010023', schoolName: '北京协和医学院', authority: '国家卫生健康委员会', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_22', schoolCode: '4111010025', schoolName: '首都医科大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_23', schoolCode: '4111010026', schoolName: '北京中医药大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_24', schoolCode: '4111010027', schoolName: '北京师范大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_25', schoolCode: '4111010028', schoolName: '首都师范大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_26', schoolCode: '4111010029', schoolName: '首都体育学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_27', schoolCode: '4111010030', schoolName: '北京外国语大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_28', schoolCode: '4111010031', schoolName: '北京第二外国语学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_29', schoolCode: '4111010032', schoolName: '北京语言大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_30', schoolCode: '4111010033', schoolName: '中国传媒大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_31', schoolCode: '4111010034', schoolName: '中央财经大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_32', schoolCode: '4111010036', schoolName: '对外经济贸易大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_33', schoolCode: '4111010037', schoolName: '北京物资学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_34', schoolCode: '4111010038', schoolName: '首都经济贸易大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_35', schoolCode: '4111010039', schoolName: '中国消防救援学院', authority: '应急管理部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_36', schoolCode: '4111010040', schoolName: '外交学院', authority: '外交部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_37', schoolCode: '4111010041', schoolName: '中国人民公安大学', authority: '公安部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_38', schoolCode: '4111010042', schoolName: '国际关系学院', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_39', schoolCode: '4111010043', schoolName: '北京体育大学', authority: '国家体育总局', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_40', schoolCode: '4111010045', schoolName: '中央音乐学院', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_41', schoolCode: '4111010046', schoolName: '中国音乐学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_42', schoolCode: '4111010047', schoolName: '中央美术学院', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_43', schoolCode: '4111010048', schoolName: '中央戏剧学院', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_44', schoolCode: '4111010049', schoolName: '中国戏曲学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_45', schoolCode: '4111010050', schoolName: '北京电影学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_46', schoolCode: '4111010051', schoolName: '北京舞蹈学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_47', schoolCode: '4111010052', schoolName: '中央民族大学', authority: '国家民委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_48', schoolCode: '4111010053', schoolName: '中国政法大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_49', schoolCode: '4111010054', schoolName: '华北电力大学', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_50', schoolCode: '4111011149', schoolName: '中华女子学院', authority: '中华妇女联合会', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_51', schoolCode: '4111011232', schoolName: '北京信息科技大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_52', schoolCode: '4111011413', schoolName: '中国矿业大学（北京）', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_53', schoolCode: '4111011414', schoolName: '中国石油大学（北京）', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_54', schoolCode: '4111011415', schoolName: '中国地质大学（北京）', authority: '教育部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_55', schoolCode: '4111011417', schoolName: '北京联合大学', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_56', schoolCode: '4111011418', schoolName: '北京城市学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_57', schoolCode: '4111011625', schoolName: '中国青年政治学院', authority: '共青团中央', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_58', schoolCode: '4111011831', schoolName: '首钢工学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_59', schoolCode: '4111012453', schoolName: '中国劳动关系学院', authority: '中华全国总工会', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_60', schoolCode: '4111013629', schoolName: '首都师范大学科德学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_61', schoolCode: '4111013630', schoolName: '北京金融科技学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_62', schoolCode: '4111013901', schoolName: '北京邮电大学世纪学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_63', schoolCode: '4111013904', schoolName: '北京工业大学耿丹学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_64', schoolCode: '4111014019', schoolName: '北京警察学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_65', schoolCode: '4111014201', schoolName: '北京第二外国语学院中瑞酒店管理学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_66', schoolCode: '4111014430', schoolName: '中国科学院大学', authority: '中国科学院', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_67', schoolCode: '4111014596', schoolName: '中国社会科学院大学', authority: '中国社会科学院', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_68', schoolCode: '4111014139', schoolName: '民政职业大学', authority: '民政部', location: '北京市', province: '北京市', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_69', schoolCode: '4111010853', schoolName: '北京工业职业技术学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_70', schoolCode: '4111010857', schoolName: '北京信息职业技术学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_71', schoolCode: '4111010858', schoolName: '北京电子科技职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_72', schoolCode: '4111011090', schoolName: '北京京北职业技术学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_73', schoolCode: '4111011092', schoolName: '北京交通职业技术学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_74', schoolCode: '4111011626', schoolName: '北京青年政治学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_75', schoolCode: '4111012448', schoolName: '北京农业职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_76', schoolCode: '4111012451', schoolName: '北京政法职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_77', schoolCode: '4111012561', schoolName: '北京财贸职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_78', schoolCode: '4111012564', schoolName: '北京北大方正软件职业技术学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_79', schoolCode: '4111012565', schoolName: '北京经贸职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_80', schoolCode: '4111012566', schoolName: '北京经济技术职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_81', schoolCode: '4111012567', schoolName: '北京戏曲艺术职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_82', schoolCode: '4111012568', schoolName: '北京汇佳职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_83', schoolCode: '4111012733', schoolName: '北京科技经营管理学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_84', schoolCode: '4111013703', schoolName: '北京科技职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_85', schoolCode: '4111013728', schoolName: '北京培黎职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_86', schoolCode: '4111014073', schoolName: '北京经济管理职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_87', schoolCode: '4111014075', schoolName: '北京劳动保障职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_88', schoolCode: '4111014140', schoolName: '北京艺术传媒职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_89', schoolCode: '4111014215', schoolName: '北京体育职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_90', schoolCode: '4111014279', schoolName: '北京交通运输职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_91', schoolCode: '4111014395', schoolName: '北京卫生职业学院', authority: '北京市', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_92', schoolCode: '4111014588', schoolName: '北京网络职业学院', authority: '北京市教委', location: '北京市', province: '北京市', city: '北京市', educationLevel: '专科', schoolType: '民办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_93', schoolCode: '4112010055', schoolName: '南开大学', authority: '教育部', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_94', schoolCode: '4112010056', schoolName: '天津大学', authority: '教育部', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_95', schoolCode: '4112010057', schoolName: '天津科技大学', authority: '天津市', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_96', schoolCode: '4112010058', schoolName: '天津工业大学', authority: '天津市', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_97', schoolCode: '4112010059', schoolName: '中国民航大学', authority: '交通运输部（中国民用航空局）', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_98', schoolCode: '4112010060', schoolName: '天津理工大学', authority: '天津市', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
  { id: 'up_99', schoolCode: '4112010061', schoolName: '天津农学院', authority: '天津市', location: '天津市', province: '天津市', city: '天津市', educationLevel: '本科', schoolType: '公办', category: '', isAssigned: false, assignedTo: '', assignedTime: '' },
];

// 高校信息表
export const universityInfos: UniversityInfo[] = [
  { id: 'ui_1', schoolCode: '10001', schoolName: '北京大学', authority: '教育部', location: '北京市', province: '北京', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '综合', secondaryDepartment: '继续教育学院', channelType: '生态伙伴', hasChannel: '北京华信教育科技', salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', conferenceInviteRecord: '已邀约', attendanceRecord: '已参会', isInCommittee: true, participatedInCaseCollection: true, contactedLeadership: true, visitedCompany: true, visitedPartnerSchool: false, cooperationStatus: '已合作' },
  { id: 'ui_2', schoolCode: '10002', schoolName: '清华大学', authority: '教育部', location: '北京市', province: '北京', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '综合', secondaryDepartment: '继续教育学院', channelType: '代理商', hasChannel: '上海启航教育咨询', salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', conferenceInviteRecord: '已邀约', attendanceRecord: '已参会', isInCommittee: false, participatedInCaseCollection: true, contactedLeadership: true, visitedCompany: false, visitedPartnerSchool: true, cooperationStatus: '已合作' },
  { id: 'ui_3', schoolCode: '10246', schoolName: '复旦大学', authority: '教育部', location: '上海市', province: '上海', city: '上海市', educationLevel: '本科', schoolType: '公办', category: '综合', secondaryDepartment: '继续教育学院', channelType: '个人分销', hasChannel: '李老师', salesPerson: '王销售', regionalManager: '李大区', departmentHead: '泉姐', conferenceInviteRecord: '待邀约', attendanceRecord: '', isInCommittee: false, participatedInCaseCollection: false, contactedLeadership: false, visitedCompany: false, visitedPartnerSchool: false, cooperationStatus: '未合作' },
  { id: 'ui_4', schoolCode: '10358', schoolName: '中国科学技术大学', authority: '中国科学院', location: '安徽省合肥市', province: '安徽', city: '合肥市', educationLevel: '本科', schoolType: '公办', category: '理工', secondaryDepartment: '培训处', channelType: '无渠道', hasChannel: '无渠道', salesPerson: '王销售', regionalManager: '李大区', departmentHead: '泉姐', conferenceInviteRecord: '已邀约', attendanceRecord: '已参会', isInCommittee: true, participatedInCaseCollection: false, contactedLeadership: true, visitedCompany: true, visitedPartnerSchool: false, cooperationStatus: '已合作' },
];

// 需求数据
export const demands: Demand[] = [
  {
    id: 'd_1',
    universityId: 'ui_3',
    universityName: '复旦大学',
    demandName: '成教平台合作项目',
    projectAttribute: '未合作客户',
    cooperationProduct: '成教平台',
    productCategory: '成教类',
    businessScale: '大型',
    enrolledCount: 5000,
    cooperationMode: '平台+课程（人）',
    opportunityStatus: '有意向',
    estimatedRevenue: 500000,
    hasDemo: true,
    hasProposal: true,
    hasQuotation: true,
    cooperationForm: '直接签约',
    hasBiddingParam: false,
    hasBiddingAgency: false,
    hasProcurementOffice: false,
    salesPerson: '王销售',
    regionalManager: '李大区',
    departmentHead: '泉姐',
    presalesSupport: ['ps_1'],
    createTime: '2024-02-01',
    updateTime: '2024-02-15',
    managementType: '新拓',
    followUpRecords: [
      { id: 'fu_d1_1', followUpTime: '2024-02-01T09:30:00', followUpType: '拜访', followUpContent: '与继续教育学院赵主任进行初次沟通，了解当前成教平台使用情况和痛点', followUpPerson: '王销售', nextPlan: '安排产品演示' },
      { id: 'fu_d1_2', followUpTime: '2024-02-10T14:00:00', followUpType: '产品演示', followUpContent: '演示成教平台功能，重点介绍课程管理和在线学习模块，客户反馈积极', followUpPerson: '王销售', nextPlan: '提交详细方案' },
      { id: 'fu_d1_3', followUpTime: '2024-02-15T10:30:00', followUpType: '微信', followUpContent: '跟进方案确认情况，赵主任表示需要内部讨论后再反馈', followUpPerson: '王销售', nextPlan: '等待客户反馈' }
    ]
  },
  {
    id: 'd_2',
    universityId: 'ui_4',
    universityName: '中国科学技术大学',
    demandName: '非学历平台扩容需求',
    projectAttribute: '已合作老客户',
    cooperationProduct: '非学历平台',
    productCategory: '非学历类',
    businessScale: '中型',
    enrolledCount: 3000,
    cooperationMode: '平台服务（人）',
    opportunityStatus: '准合作',
    estimatedRevenue: 300000,
    hasDemo: false,
    hasProposal: true,
    hasQuotation: true,
    cooperationForm: '直接签约',
    hasBiddingParam: false,
    hasBiddingAgency: false,
    hasProcurementOffice: false,
    salesPerson: '王销售',
    regionalManager: '李大区',
    departmentHead: '泉姐',
    presalesSupport: [],
    createTime: '2024-01-10',
    updateTime: '2024-02-20',
    managementType: '渗透',
    followUpRecords: [
      { id: 'fu_d2_1', followUpTime: '2024-01-10T11:00:00', followUpType: '电话', followUpContent: '培训处王处长提出扩容需求，现有平台无法满足日益增长的培训规模', followUpPerson: '王销售', nextPlan: '安排现场调研' },
      { id: 'fu_d2_2', followUpTime: '2024-01-20T15:00:00', followUpType: '拜访', followUpContent: '现场调研完成，收集到具体扩容需求和功能优化建议', followUpPerson: '王销售', nextPlan: '提交扩容方案' }
    ]
  },
  {
    id: 'd_3',
    universityId: 'ui_1',
    universityName: '北京大学',
    demandName: '慧考产品续约采购',
    projectAttribute: '已合作老客户',
    cooperationProduct: '慧考',
    productCategory: '考试类',
    businessScale: '大型',
    enrolledCount: 8000,
    cooperationMode: '按人次收费',
    opportunityStatus: '有需求',
    estimatedRevenue: 800000,
    hasDemo: true,
    hasProposal: false,
    hasQuotation: false,
    cooperationForm: '招投标',
    hasBiddingParam: true,
    hasBiddingAgency: true,
    hasProcurementOffice: true,
    salesPerson: '李销售',
    regionalManager: '李大区',
    departmentHead: '泉姐',
    presalesSupport: ['ps_2'],
    createTime: '2024-01-05',
    updateTime: '2024-02-18',
    managementType: '续约',
    followUpRecords: [
      { id: 'fu_d3_1', followUpTime: '2024-01-05T09:00:00', followUpType: '拜访', followUpContent: '张院长表示慧考产品合作即将到期，需要续约采购新学年服务', followUpPerson: '李销售', nextPlan: '准备续约方案' },
      { id: 'fu_d3_2', followUpTime: '2024-01-15T14:30:00', followUpType: '会议', followUpContent: '与院领导沟通续约细节，对方关注服务质量和价格调整', followUpPerson: '李销售', nextPlan: '内部评估后报价' }
    ]
  },
  {
    id: 'd_4',
    universityId: 'ui_2',
    universityName: '清华大学',
    demandName: '成教平台升级合作',
    projectAttribute: '已合作新客户',
    cooperationProduct: '成教平台+课程',
    productCategory: '成教类',
    businessScale: '中型',
    enrolledCount: 4000,
    cooperationMode: '平台+课程（人课）',
    opportunityStatus: '有风险',
    estimatedRevenue: 400000,
    hasDemo: true,
    hasProposal: true,
    hasQuotation: true,
    cooperationForm: '直接签约',
    hasBiddingParam: false,
    hasBiddingAgency: false,
    hasProcurementOffice: false,
    salesPerson: '李销售',
    regionalManager: '李大区',
    departmentHead: '泉姐',
    presalesSupport: [],
    createTime: '2024-01-15',
    updateTime: '2024-02-10',
    managementType: '新拓',
    followUpRecords: [
      { id: 'fu_d4_1', followUpTime: '2024-01-15T10:00:00', followUpType: '拜访', followUpContent: '与继续教育学院王院长初次洽谈升级合作意向', followUpPerson: '李销售', nextPlan: '安排产品演示' },
      { id: 'fu_d4_2', followUpTime: '2024-01-25T15:00:00', followUpType: '产品演示', followUpContent: '演示成教平台升级版本功能，客户表示需要对比其他供应商', followUpPerson: '李销售', nextPlan: '等待比价结果' },
      { id: 'fu_d4_3', followUpTime: '2024-02-10T09:30:00', followUpType: '电话', followUpContent: '客户表示在评估竞争对手产品，进度延后', followUpPerson: '李销售', nextPlan: '加强客户关系维护' }
    ]
  },
];

// 客户数据
export const customers: Customer[] = [
  { id: 'c_1', universityId: 'ui_1', schoolCode: '10001', schoolName: '北京大学', customerName: '北京大学继续教育学院', customerType: '高校', province: '北京', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '综合', secondaryDepartment: '继续教育学院', hasChannel: '无渠道', serviceLevel: '超A', salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', channelType: '无渠道', cooperationProducts: ['成教平台', 'AI论文'], cooperationModes: ['平台+课程（人）', '按人次收费'], cooperationDuration: 36, estimatedRevenue: 5000000, businessScale: '大型', enrolledCount: 50000, createTime: '2022-01-01', updateTime: '2024-02-01' },
  { id: 'c_2', universityId: 'ui_2', schoolCode: '10002', schoolName: '清华大学', customerName: '清华大学继续教育学院', customerType: '高校', province: '北京', city: '北京市', educationLevel: '本科', schoolType: '公办', category: '综合', secondaryDepartment: '继续教育学院', hasChannel: '代理商', serviceLevel: 'A', salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', channelType: '代理商', cooperationProducts: ['成教平台+课程', '慧考'], cooperationModes: ['平台+课程（人课）'], cooperationDuration: 24, estimatedRevenue: 3000000, businessScale: '大型', enrolledCount: 40000, createTime: '2023-01-01', updateTime: '2024-01-15' },
  { id: 'c_3', universityId: 'ui_4', schoolCode: '10358', schoolName: '中国科学技术大学', customerName: '中国科学技术大学培训处', customerType: '高校', province: '安徽', city: '合肥市', educationLevel: '本科', schoolType: '公办', category: '理工', secondaryDepartment: '培训处', hasChannel: '无渠道', serviceLevel: 'A', salesPerson: '王销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', channelType: '无渠道', cooperationProducts: ['非学历平台', '定制开发'], cooperationModes: ['平台服务（人）', '大技术服务'], cooperationDuration: 18, estimatedRevenue: 2000000, businessScale: '中型', enrolledCount: 20000, createTime: '2023-07-01', updateTime: '2024-01-10' },
];

// 项目数据
export const projects: Project[] = [
  { id: 'p_1', universityId: 'ui_1', universityName: '北京大学', customerId: 'c_1', customerName: '北京大学继续教育学院', projectAttribute: '已合作老客户', cooperationProduct: '成教平台', productCategory: '成教类', businessScale: '大型', enrolledCount: 50000, cooperationMode: '平台+课程（人）', opportunityStatus: '成功', estimatedRevenue: 5000000, cooperationForm: '直接签约', projectType: '正式项目', setupStatus: '已立项', submitTime: '2021-11-01', expectedOnlineTime: '2022-03-01', contractCode: 'HC-2022-001', cooperationStartTime: '2022-01-01', cooperationEndTime: '2025-01-01', cooperationDuration: 3, renewalStartTime: '2024-10-01', projectEstimatedRevenue: 5000000, cooperationStatus: '合作中', isKeyCheck: true, projectStatus: '已验收', projectProgress: '运维中', hasRenewalTarget: true, renewalTargetType: '到期应续', renewalType: '1年续约', renewalStatus: '有意向', hasPenetrationTarget: true, penetrationStatus: '已渗透', penetrationProduct: '慧考', penetrationTarget: '考试管理模块', followUpRecords: [{ id: 'fu_1', projectId: 'p_1', updateType: '商务洽谈', updateContent: '与继续教育学院张院长沟通慧考产品渗透事宜，客户表示有需求', updatePerson: '李销售', updateTime: '2024-01-15 10:30', nextPlan: '安排产品演示', location: '北京大学' }, { id: 'fu_2', projectId: 'p_1', updateType: '需求调研', updateContent: '调研考试管理模块的具体需求，包括题库管理、在线考试等功能', updatePerson: '陈运营', updateTime: '2024-01-20 14:00', nextPlan: '制定渗透方案', location: '线上会议' }], renewalHistory: [{ id: 'rh_1', logTime: '2024-01-10 09:00:00', logPerson: '李销售', previousStatus: '有需求', newStatus: '有意向', renewalType: '1年续约', renewalTargetType: '到期应续', logContent: '与张院长进行续约洽谈，对方表示会认真考虑续约合作', nextPlan: '春节后安排进一步沟通' }, { id: 'rh_2', logTime: '2024-02-20 14:30:00', logPerson: '王销售', previousStatus: '有意向', newStatus: '有意向', renewalType: '1年续约', renewalTargetType: '到期应续', logContent: '跟进续约进度，张院长表示学院正在做预算规划，预计3月份有结果', nextPlan: '3月初再次跟进' }], penetrationLogs: [{ id: 'pl_1', logTime: '2024-01-15 10:30:00', logPerson: '李销售', previousStatus: '', newStatus: '进行中', penetrationProduct: '慧考', penetrationTarget: '考试管理模块', logContent: '与继续教育学院张院长沟通慧考产品渗透事宜，客户表示有需求', nextPlan: '安排产品演示' }, { id: 'pl_2', logTime: '2024-01-20 14:00:00', logPerson: '陈运营', previousStatus: '进行中', newStatus: '进行中', penetrationProduct: '慧考', penetrationTarget: '考试管理模块', logContent: '调研考试管理模块的具体需求，包括题库管理、在线考试等功能', nextPlan: '制定渗透方案' }, { id: 'pl_3', logTime: '2024-02-15 11:00:00', logPerson: '李销售', previousStatus: '进行中', newStatus: '已渗透', penetrationProduct: '慧考', penetrationTarget: '考试管理模块', logContent: '成功签订慧考产品渗透合同，合同金额30万', nextPlan: '准备实施部署' }], salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', createTime: '2021-11-01', updateTime: '2024-02-20' },
  { id: 'p_2', universityId: 'ui_2', universityName: '清华大学', customerId: 'c_2', customerName: '清华大学继续教育学院', projectAttribute: '已合作新客户', cooperationProduct: '成教平台+课程', productCategory: '成教类', businessScale: '大型', enrolledCount: 40000, cooperationMode: '平台+课程（人课）', opportunityStatus: '成功', estimatedRevenue: 3000000, cooperationForm: '直接签约', projectType: '正式项目', setupStatus: '已立项', submitTime: '2022-10-01', expectedOnlineTime: '2023-03-01', contractCode: 'HC-2023-001', cooperationStartTime: '2023-01-01', cooperationEndTime: '2025-01-01', cooperationDuration: 2, renewalStartTime: '2024-10-01', projectEstimatedRevenue: 3000000, cooperationStatus: '合作中', isKeyCheck: true, projectStatus: '已投产', projectProgress: '运维中', hasRenewalTarget: true, renewalTargetType: '当年新目标', renewalType: '1年续约', renewalStatus: '准合作', hasPenetrationTarget: true, penetrationStatus: '进行中', penetrationProduct: '非学历平台', penetrationTarget: '培训管理模块', followUpRecords: [{ id: 'fu_3', projectId: 'p_2', updateType: '方案演示', updateContent: '向培训处王处长演示非学历平台功能，重点介绍培训管理和证书管理模块', updatePerson: '李销售', updateTime: '2024-02-01 09:00', nextPlan: '提供定制化方案', location: '清华大学' }, { id: 'fu_4', projectId: 'p_2', updateType: '技术对接', updateContent: '与技术团队沟通培训管理模块的接口对接需求', updatePerson: '陈运营', updateTime: '2024-02-10 15:30', nextPlan: '准备技术方案文档', location: '线上会议' }, { id: 'fu_5', projectId: 'p_2', updateType: '商务洽谈', updateContent: '讨论非学历平台扩容的价格和合作模式', updatePerson: '李销售', updateTime: '2024-02-15 10:00', nextPlan: '提交商务报价', location: '清华大学' }], renewalHistory: [{ id: 'rh_3', logTime: '2024-01-08 10:00:00', logPerson: '李销售', previousStatus: '', newStatus: '准合作', renewalType: '1年续约', renewalTargetType: '当年新目标', logContent: '与王院长初步沟通续约意向，对方表示需要看今年的预算情况', nextPlan: '等待学院预算审批结果' }, { id: 'rh_4', logTime: '2024-02-25 15:00:00', logPerson: '王销售', previousStatus: '准合作', newStatus: '准合作', renewalType: '1年续约', renewalTargetType: '当年新目标', logContent: '跟进续约进度，王院长表示预算已审批通过，正在走采购流程', nextPlan: '准备续约合同' }], penetrationLogs: [{ id: 'pl_4', logTime: '2024-02-01 09:00:00', logPerson: '李销售', previousStatus: '', newStatus: '进行中', penetrationProduct: '非学历平台', penetrationTarget: '培训管理模块', logContent: '向培训处王处长演示非学历平台功能，重点介绍培训管理和证书管理模块', nextPlan: '提供定制化方案' }, { id: 'pl_5', logTime: '2024-02-10 15:30:00', logPerson: '陈运营', previousStatus: '进行中', newStatus: '进行中', penetrationProduct: '非学历平台', penetrationTarget: '培训管理模块', logContent: '与技术团队沟通培训管理模块的接口对接需求', nextPlan: '准备技术方案文档' }, { id: 'pl_6', logTime: '2024-02-15 10:00:00', logPerson: '李销售', previousStatus: '进行中', newStatus: '进行中', penetrationProduct: '非学历平台', penetrationTarget: '培训管理模块', logContent: '讨论非学历平台扩容的价格和合作模式', nextPlan: '提交商务报价' }], salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', createTime: '2022-10-01', updateTime: '2024-02-25' },
  { id: 'p_3', universityId: 'ui_4', universityName: '中国科学技术大学', customerId: 'c_3', customerName: '中国科学技术大学培训处', projectAttribute: '已合作老客户', cooperationProduct: '非学历平台', productCategory: '非学历类', businessScale: '中型', enrolledCount: 20000, cooperationMode: '平台服务（人）', opportunityStatus: '成功', estimatedRevenue: 2000000, cooperationForm: '直接签约', projectType: '正式项目', setupStatus: '已立项', submitTime: '2023-05-01', expectedOnlineTime: '2023-08-01', contractCode: 'HC-2023-015', cooperationStartTime: '2023-07-01', cooperationEndTime: '2025-07-01', cooperationDuration: 2, renewalStartTime: '2025-04-01', projectEstimatedRevenue: 2000000, cooperationStatus: '合作中', isKeyCheck: false, projectStatus: '已验收', projectProgress: '运维中', hasRenewalTarget: true, renewalTargetType: '到期应续', renewalType: '2年续约', renewalStatus: '有需求', hasPenetrationTarget: true, penetrationStatus: '未开始', penetrationProduct: '成教平台', penetrationTarget: '学历提升模块', followUpRecords: [{ id: 'fu_6', projectId: 'p_3', updateType: '需求调研', updateContent: '初步了解培训处对学历提升模块的需求意向', updatePerson: '王销售', updateTime: '2024-01-25 11:00', nextPlan: '安排进一步沟通', location: '线上沟通' }], renewalHistory: [{ id: 'rh_5', logTime: '2024-02-01 09:30:00', logPerson: '王销售', previousStatus: '', newStatus: '有需求', renewalType: '2年续约', renewalTargetType: '到期应续', logContent: '与培训处王处长沟通续约事宜，对方表示对当前服务满意，有续约意愿', nextPlan: '准备续约方案和报价' }], penetrationLogs: [{ id: 'pl_7', logTime: '2024-01-25 11:00:00', logPerson: '王销售', previousStatus: '', newStatus: '未开始', penetrationProduct: '成教平台', penetrationTarget: '学历提升模块', logContent: '初步了解培训处对学历提升模块的需求意向', nextPlan: '安排进一步沟通' }], salesPerson: '王销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', createTime: '2023-05-01', updateTime: '2024-02-01' },
  { id: 'p_4', universityId: 'ui_1', universityName: '北京大学', customerId: 'c_1', customerName: '北京大学继续教育学院', projectAttribute: '老客户待续约', cooperationProduct: '慧考', productCategory: '考试类', businessScale: '大型', enrolledCount: 50000, cooperationMode: '按人次收费', opportunityStatus: '成功', estimatedRevenue: 800000, cooperationForm: '招投标', projectType: '试用项目', setupStatus: '已立项', submitTime: '2024-01-15', expectedOnlineTime: '2024-04-01', contractCode: 'HC-2024-003', cooperationStartTime: '2024-02-01', cooperationEndTime: '2024-08-01', cooperationDuration: 0.5, projectEstimatedRevenue: 800000, cooperationStatus: '合作中', isKeyCheck: true, projectStatus: '已投产', projectProgress: '开发中', hasRenewalTarget: true, renewalTargetType: '当年新目标', renewalType: '1年续约', renewalStatus: '有风险', hasPenetrationTarget: true, penetrationStatus: '已流失', penetrationProduct: 'OIS', penetrationTarget: '考试监控系统', followUpRecords: [{ id: 'fu_7', projectId: 'p_4', updateType: '需求调研', updateContent: '调研OIS考试监控系统的具体需求', updatePerson: '李销售', updateTime: '2024-01-20 10:00', nextPlan: '评估竞争对手产品', location: '北京大学' }, { id: 'fu_8', projectId: 'p_4', updateType: '商务洽谈', updateContent: '客户表示已有其他供应商进入，需要评估是否继续跟进', updatePerson: '李销售', updateTime: '2024-02-05 14:30', nextPlan: '暂时搁置', location: '电话沟通' }], renewalHistory: [{ id: 'rh_6', logTime: '2024-02-10 10:00:00', logPerson: '李销售', previousStatus: '', newStatus: '有风险', renewalType: '1年续约', renewalTargetType: '当年新目标', logContent: '慧考项目试用期间遇到技术问题，客户表示可能会影响续约决策', nextPlan: '解决技术问题后再次跟进' }], penetrationLogs: [{ id: 'pl_8', logTime: '2024-01-20 10:00:00', logPerson: '李销售', previousStatus: '', newStatus: '进行中', penetrationProduct: 'OIS', penetrationTarget: '考试监控系统', logContent: '调研OIS考试监控系统的具体需求', nextPlan: '评估竞争对手产品' }, { id: 'pl_9', logTime: '2024-02-05 14:30:00', logPerson: '李销售', previousStatus: '进行中', newStatus: '已流失', penetrationProduct: 'OIS', penetrationTarget: '考试监控系统', logContent: '客户表示已有其他供应商进入，OIS渗透项目暂时搁置', nextPlan: '关注后续合作机会' }], salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '陈运营', afterSalesManager: '刘商务', createTime: '2024-01-15', updateTime: '2024-02-20' },
  // 待立项项目
  { id: 'p_5', universityId: 'ui_3', universityName: '复旦大学', customerId: undefined, customerName: '复旦大学继续教育学院', projectAttribute: '未合作客户', cooperationProduct: '成教平台', productCategory: '成教类', businessScale: '中型', enrolledCount: 25000, cooperationMode: '平台+课程（人）', opportunityStatus: '准合作', estimatedRevenue: 2500000, cooperationForm: '直接签约', projectType: '正式项目', setupStatus: '待立项', submitTime: undefined, expectedOnlineTime: undefined, contractCode: undefined, cooperationStartTime: undefined, cooperationEndTime: undefined, cooperationDuration: undefined, renewalStartTime: undefined, projectEstimatedRevenue: 2500000, cooperationStatus: undefined, isKeyCheck: false, projectStatus: undefined, projectProgress: undefined, hasRenewalTarget: false, renewalTargetType: undefined, renewalType: undefined, renewalStatus: undefined, hasPenetrationTarget: false, penetrationStatus: undefined, penetrationProduct: undefined, penetrationTarget: undefined, followUpRecords: [], renewalHistory: [], penetrationLogs: [], salesPerson: '王销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '', afterSalesManager: '', createTime: '2024-03-01', updateTime: '2024-03-01' },
  { id: 'p_6', universityId: 'ui_5', universityName: '南京大学', customerId: undefined, customerName: '南京大学继续教育学院', projectAttribute: '未合作客户', cooperationProduct: '非学历平台', productCategory: '非学历类', businessScale: '中型', enrolledCount: 18000, cooperationMode: '平台服务（人）', opportunityStatus: '有意向', estimatedRevenue: 1800000, cooperationForm: '直接签约', projectType: '正式项目', setupStatus: '待立项', submitTime: undefined, expectedOnlineTime: undefined, contractCode: undefined, cooperationStartTime: undefined, cooperationEndTime: undefined, cooperationDuration: undefined, renewalStartTime: undefined, projectEstimatedRevenue: 1800000, cooperationStatus: undefined, isKeyCheck: false, projectStatus: undefined, projectProgress: undefined, hasRenewalTarget: false, renewalTargetType: undefined, renewalType: undefined, renewalStatus: undefined, hasPenetrationTarget: false, penetrationStatus: undefined, penetrationProduct: undefined, penetrationTarget: undefined, followUpRecords: [], renewalHistory: [], penetrationLogs: [], salesPerson: '张销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '', afterSalesManager: '', createTime: '2024-03-05', updateTime: '2024-03-05' },
  { id: 'p_7', universityId: 'ui_6', universityName: '浙江大学', customerId: undefined, customerName: '浙江大学继续教育中心', projectAttribute: '未合作客户', cooperationProduct: '慧考', productCategory: '考试类', businessScale: '大型', enrolledCount: 35000, cooperationMode: '按人次收费', opportunityStatus: '有需求', estimatedRevenue: 3500000, cooperationForm: '招投标', projectType: '试用项目', setupStatus: '待立项', submitTime: undefined, expectedOnlineTime: undefined, contractCode: undefined, cooperationStartTime: undefined, cooperationEndTime: undefined, cooperationDuration: undefined, renewalStartTime: undefined, projectEstimatedRevenue: 3500000, cooperationStatus: undefined, isKeyCheck: false, projectStatus: undefined, projectProgress: undefined, hasRenewalTarget: false, renewalTargetType: undefined, renewalType: undefined, renewalStatus: undefined, hasPenetrationTarget: false, penetrationStatus: undefined, penetrationProduct: undefined, penetrationTarget: undefined, followUpRecords: [], renewalHistory: [], penetrationLogs: [], salesPerson: '李销售', regionalManager: '李大区', departmentHead: '泉姐', operationsManager: '', afterSalesManager: '', createTime: '2024-03-10', updateTime: '2024-03-10' },
];

// 渠道伙伴数据
export const channelPartners: ChannelPartner[] = [
  { id: 'cp_1', channelName: '北京华信教育科技', channelType: '生态伙伴', contactPerson: '刘总', contactPhone: '13900001111', region: '华北', channelSource: '渠道部', assignedSales: '周渠道', cooperationQualifications: [{ type: '营业执照', content: '110000xxxx' }, { type: '合作协议扫描件', content: '协议编号HC-2023-001' }], cooperationProducts: [{ productName: '成教平台', price: 30000, ratio: 0.7, ladder: 1 }, { productName: '非学历平台', price: 50000, ratio: 0.65 }], salesRecords: [{ customerName: '北京师范大学', product: '成教平台', amount: 300000 }], cooperationStatus: '已合作', cooperationStartTime: '2023-01-01', cooperationEndTime: '2025-12-31', createTime: '2022-12-01', ownProducts: [{ productName: '学历认证系统', userGroup: '高校', adaptationDescription: '可与我司产品无缝对接' }], cooperationScope: '学历提升系统、非学历系统', pastCases: '已合作高校50+，年销售额500万+', rating: 'A' },
  { id: 'cp_2', channelName: '上海启航教育咨询', channelType: '代理商', contactPerson: '王总', contactPhone: '13900002222', region: '华东', channelSource: '销售', assignedSales: '周渠道', cooperationQualifications: [{ type: '营业执照', content: '310000xxxx' }, { type: '合作协议扫描件', content: '协议编号HC-2023-015' }], cooperationProducts: [{ productName: '成教平台+课程', price: 25000, ratio: 0.6, ladder: 2 }], salesRecords: [{ customerName: '上海交通大学', product: '成教平台+课程', amount: 250000 }, { customerName: '华东理工大学', product: '成教平台+课程', amount: 200000 }], cooperationStatus: '已合作', cooperationStartTime: '2023-03-01', cooperationEndTime: '2025-03-01', createTime: '2023-02-15', resourceCoverage: [{ field: '高校', region: '上海市、浙江省' }, { field: '企业', region: '长三角地区' }], salesAbility: { teamSize: '20人', pastPerformance: '年代理销售额300万+' }, rating: 'A' },
  { id: 'cp_3', channelName: '李老师', channelType: '个人分销', contactPerson: '李老师', contactPhone: '13900003333', region: '华中', channelSource: '销售', assignedSales: '李销售', cooperationQualifications: [{ type: '身份证', content: '420106xxxx' }, { type: '授权书编号', content: 'HC-AGENT-2023-088' }], cooperationProducts: [{ productName: '成教平台', price: 0, ratio: 0.15, ladder: 1 }], salesRecords: [{ customerName: '武汉大学', product: '成教平台', amount: 150000 }], cooperationStatus: '已合作', cooperationStartTime: '2023-06-01', cooperationEndTime: '2024-06-01', createTime: '2023-05-20', universityInfo: { university: '武汉大学', department: '继续教育学院', subject: '行政管理', studentScale: '2000人' }, productUsageRecords: [{ productName: '成教平台', usageDuration: '2年', feedback: '使用良好，学员满意度高', conversion: '15%' }], rating: 'B' },
];

// 渠道线索数据
export const channelLeads: ChannelLead[] = [
  {
    id: 'cl_1',
    channelName: '南京博创教育',
    channelType: '代理商',
    contactPerson: '张总',
    contactPhone: '13900004444',
    region: '华东',
    targetCustomer: '南京大学继续教育学院',
    sourceSales: '李销售',
    assignedSales: '李销售',
    status: '待签约',
    createTime: '2024-02-01',
    updateTime: '2024-02-15'
  },
  {
    id: 'cl_2',
    channelName: '广州智联教育',
    channelType: '生态伙伴',
    contactPerson: '陈总',
    contactPhone: '13900005555',
    region: '华南',
    targetCustomer: '中山大学继续教育学院、华南理工大学培训处',
    sourceSales: '王销售',
    assignedSales: '王销售',
    status: '已签约',
    createTime: '2024-01-15',
    updateTime: '2024-02-20'
  },
];

// 渠道合作协议数据
export const channelAgreements: ChannelAgreement[] = [
  {
    id: 'ca_1',
    agreementCode: 'HC-XT-2023-001',
    partnerId: 'cp_1',
    partnerName: '北京华信教育科技',
    partnerType: '生态伙伴',
    authorizedRegions: [
      { region: '华北地区', productLines: ['成教平台', '慧考', 'OIS'] },
      { region: '东北地区', productLines: ['成教平台'] },
    ],
    productScope: ['成教平台', '慧考', 'OIS', '非学历平台'],
    commissionRules: [{ ruleName: '默认佣金规则', ruleType: 'sales_ratio', ruleValue: 70, settlementType: 'quarterly', ladderLevels: [{ minAmount: 100000, maxAmount: 300000, ratio: 70 }, { minAmount: 300001, maxAmount: 500000, ratio: 75 }, { minAmount: 500001, maxAmount: 99999999, ratio: 80 }] }],
    assessmentIndicators: '季度销售目标完成率不低于70%，年度客户满意度达到85分以上',
    effectiveDate: '2023-01-01',
    expirationDate: '2025-12-31',
    status: 'active',
    createTime: '2022-12-15',
    updateTime: '2024-01-15',
  },
  {
    id: 'ca_2',
    agreementCode: 'HC-XT-2023-015',
    partnerId: 'cp_2',
    partnerName: '上海启航教育咨询',
    partnerType: '代理商',
    authorizedRegions: [
      { region: '华东地区', productLines: ['成教平台', '课程租用'] },
    ],
    productScope: ['成教平台', '课程租用', '服务包', 'AI论文'],
    commissionRules: [{ ruleName: '默认佣金规则', ruleType: 'sales_ratio', ruleValue: 60, settlementType: 'quarterly', ladderLevels: [{ minAmount: 50000, maxAmount: 150000, ratio: 60 }, { minAmount: 150001, maxAmount: 300000, ratio: 65 }, { minAmount: 300001, maxAmount: 99999999, ratio: 70 }] }],
    assessmentIndicators: '季度销售目标完成率不低于65%',
    effectiveDate: '2023-03-01',
    expirationDate: '2025-03-01',
    status: 'active',
    createTime: '2023-02-20',
    updateTime: '2024-01-10',
  },
  {
    id: 'ca_3',
    agreementCode: 'HC-XT-2023-088',
    partnerId: 'cp_3',
    partnerName: '李老师',
    partnerType: '个人分销',
    authorizedRegions: [
      { region: '华中地区', productLines: ['成教平台'] },
    ],
    productScope: ['成教平台'],
    commissionRules: [{ ruleName: '默认佣金规则', ruleType: 'sales_ratio', ruleValue: 15, settlementType: 'after_project_complete' }],
    assessmentIndicators: '年度销售订单不少于5个',
    effectiveDate: '2023-06-01',
    expirationDate: '2024-06-01',
    status: 'expired',
    createTime: '2023-05-15',
    updateTime: '2024-06-01',
  },
];

// 协同订单数据
export const channelCollaborationOrders: ChannelCollaborationOrder[] = [
  {
    id: 'cco_1',
    orderCode: 'HT-2024-001',
    relatedAgreementId: 'ca_1',
    relatedAgreementCode: 'XY-2024-001',
    channelPartnerId: 'cp_lead_cl_1',
    channelPartnerName: '北京华信教育科技',
    channelPartnerType: '生态伙伴',
    customerName: '北京师范大学',
    projectName: '成教平台升级项目',
    projectStatus: '实施方案',
    channelContact: '张经理',
    internalSales: '李销售',
    collaborationRecords: [
      { id: 'cr_1', recordTime: '2024-01-15 10:00', recordPerson: '周渠道', projectStatus: '初步接触', recordContent: '完成初次需求调研，了解客户当前痛点', nextPlan: '安排产品演示' },
      { id: 'cr_2', recordTime: '2024-01-20 14:30', recordPerson: '李销售', projectStatus: '产品演示', recordContent: '完成产品演示，客户反馈良好', nextPlan: '等待客户反馈' },
      { id: 'cr_3', recordTime: '2024-02-01 09:00', recordPerson: '周渠道', projectStatus: '实施方案', recordContent: '跟进报价确认，客户在比价中', nextPlan: '准备商务谈判' },
    ],
    createTime: '2024-01-10',
    updateTime: '2024-02-01',
  },
  {
    id: 'cco_2',
    orderCode: 'HT-2024-002',
    relatedAgreementId: 'ca_2',
    relatedAgreementCode: 'XY-2024-002',
    channelPartnerId: 'cp_lead_cl_2',
    channelPartnerName: '上海启航教育咨询',
    channelPartnerType: '代理商',
    customerName: '上海交通大学',
    projectName: '成教平台升级项目',
    projectStatus: '已回款',
    channelContact: '李经理',
    internalSales: '王销售',
    collaborationRecords: [
      { id: 'cr_4', recordTime: '2024-01-05 10:00', recordPerson: '周渠道', projectStatus: '初步接触', recordContent: '渠道方提供商机线索', nextPlan: '安排需求调研' },
      { id: 'cr_5', recordTime: '2024-01-10 14:00', recordPerson: '王销售', projectStatus: '深度拜访', recordContent: '内部销售对接需求', nextPlan: '制作技术方案' },
      { id: 'cr_6', recordTime: '2024-01-25 11:00', recordPerson: '周渠道', projectStatus: '招投标', recordContent: '协同完成签约', nextPlan: '项目启动' },
    ],
    createTime: '2024-01-05',
    updateTime: '2024-01-25',
  },
  {
    id: 'cco_3',
    orderCode: 'HT-2024-003',
    relatedAgreementId: 'ca_2',
    relatedAgreementCode: 'XY-2024-002',
    channelPartnerId: 'cp_lead_cl_2',
    channelPartnerName: '上海启航教育咨询',
    channelPartnerType: '代理商',
    customerName: '华东理工大学',
    projectName: '学历提升平台项目',
    projectStatus: '深度拜访',
    channelContact: '王经理',
    internalSales: '王销售',
    collaborationRecords: [
      { id: 'cr_7', recordTime: '2024-02-01 10:00', recordPerson: '周渠道', projectStatus: '初步接触', recordContent: '渠道方推荐商机', nextPlan: '安排拜访' },
      { id: 'cr_8', recordTime: '2024-02-10 15:00', recordPerson: '王销售', projectStatus: '深度拜访', recordContent: '需求调研完成，正在制作方案', nextPlan: '提交技术方案' },
    ],
    createTime: '2024-02-01',
    updateTime: '2024-02-10',
  },
];

// 渠道结算数据
export const channelSettlements: ChannelSettlement[] = [
  {
    id: 'cs_1',
    settlementCode: 'JS-2024-001',
    channelPartnerId: 'cp_1',
    channelPartnerName: '北京华信教育科技',
    channelPartnerType: '生态伙伴',
    collaborationOrderId: 'cco_1',
    contractAmount: 300000,
    baseAmount: 300000,
    commissionRatio: 0.7,
    commissionAmount: 210000,
    settlementStatus: 'pending_approval',
    paymentStatus: 'unpaid',
    settlementDate: '2024-02-20',
    paymentDate: '',
    paymentMethod: '',
    approvalHistory: [
      { approver: '周渠道', status: 'approved', approveTime: '2024-02-21 10:00', opinion: '核实无误，同意提交' },
      { approver: '财务部', status: 'pending', approveTime: '', opinion: '' },
    ],
  },
  {
    id: 'cs_2',
    settlementCode: 'JS-2024-002',
    channelPartnerId: 'cp_2',
    channelPartnerName: '上海启航教育咨询',
    channelPartnerType: '代理商',
    collaborationOrderId: 'cco_2',
    contractAmount: 250000,
    baseAmount: 250000,
    commissionRatio: 0.6,
    commissionAmount: 150000,
    settlementStatus: 'paid',
    paymentStatus: 'paid',
    settlementDate: '2024-01-30',
    paymentDate: '2024-02-05',
    paymentMethod: '银行转账',
    approvalHistory: [
      { approver: '周渠道', status: 'approved', approveTime: '2024-01-28 10:00', opinion: '核实无误' },
      { approver: '财务部', status: 'approved', approveTime: '2024-01-29 14:00', opinion: '确认到账' },
    ],
  },
  {
    id: 'cs_3',
    settlementCode: 'JS-2024-003',
    channelPartnerId: 'cp_3',
    channelPartnerName: '李老师',
    channelPartnerType: '个人分销',
    collaborationOrderId: 'cco_4',
    contractAmount: 150000,
    baseAmount: 150000,
    commissionRatio: 0.15,
    commissionAmount: 22500,
    settlementStatus: 'paid',
    paymentStatus: 'paid',
    settlementDate: '2023-08-15',
    paymentDate: '2023-08-20',
    paymentMethod: '支付宝',
    approvalHistory: [
      { approver: '周渠道', status: 'approved', approveTime: '2023-08-12 10:00', opinion: '核实无误' },
      { approver: '财务部', status: 'approved', approveTime: '2023-08-14 14:00', opinion: '已支付' },
    ],
  },
];

// 渠道培训计划数据
export const channelTrainingPlans: ChannelTrainingPlan[] = [
  {
    id: 'ctp_1',
    planCode: 'PX-2024-001',
    planName: '2024年Q1渠道培训计划',
    channelPartnerId: 'cp_lead_cl_1',
    channelPartnerName: '北京华信教育科技',
    channelPartnerType: '生态伙伴',
    trainingTheme: '成教平台功能升级培训',
    trainingMethod: 'offline',
    trainingContent: '详细介绍成教平台新版本功能，包括智能排课、数据分析报表等',
    trainer: '张讲师',
    planDate: '2024-03-15',
    actualDate: '2024-03-15',
    targetParticipants: ['渠道负责人', '技术人员'],
    trainingRecords: [
      {
        id: 'ctr_1',
        planId: 'ctp_1',
        trainingDate: '2024-03-15',
        actualParticipants: ['渠道负责人', '技术人员'],
        effectEvaluation: 'good',
        trainingSummary: '培训顺利完成，学员反馈良好',
        participantFeedback: '内容实用，期待后续进阶培训',
        needRetraining: false,
        recordedBy: '张讲师',
        recordTime: '2024-03-15 17:00',
      },
    ],
    status: 'completed',
    needRetraining: false,
    createTime: '2024-02-20',
    updateTime: '2024-03-15',
    participantAttendance: [
      {
        partnerId: 'cp_lead_cl_1',
        partnerName: '北京华信教育科技',
        participants: [
          { name: '张经理', attendance: 'attended' },
          { name: '李技术', attendance: 'attended' },
          { name: '王销售', attendance: 'attended' },
        ],
      },
      {
        partnerId: 'cp_lead_cl_2',
        partnerName: '上海启航教育咨询',
        participants: [
          { name: '刘经理', attendance: 'attended' },
          { name: '陈技术', attendance: 'attended' },
        ],
      },
    ],
  },
  {
    id: 'ctp_2',
    planCode: 'PX-2024-002',
    planName: '2024年Q1渠道培训计划',
    channelPartnerId: 'cp_lead_cl_2',
    channelPartnerName: '上海启航教育咨询',
    channelPartnerType: '代理商',
    trainingTheme: '非学历平台操作培训',
    trainingMethod: 'online',
    trainingContent: '非学历平台日常操作培训，包括学员管理、课程配置等',
    trainer: '李讲师',
    planDate: '2024-03-20',
    actualDate: '',
    targetParticipants: ['销售人员', '客服人员'],
    trainingRecords: [],
    status: 'planned',
    needRetraining: false,
    createTime: '2024-02-25',
    updateTime: '2024-02-25',
    participantAttendance: [
      {
        partnerId: 'cp_lead_cl_2',
        partnerName: '上海启航教育咨询',
        participants: [
          { name: '刘经理' },
          { name: '周销售' },
          { name: '吴客服' },
        ],
      },
      {
        partnerId: 'cp_lead_cl_3',
        partnerName: '深圳智联教育',
        participants: [
          { name: '赵经理' },
        ],
      },
    ],
  },
  {
    id: 'ctp_3',
    planCode: 'PX-2024-003',
    planName: '产品功能专项培训',
    channelPartnerId: 'cp_lead_cl_1',
    channelPartnerName: '北京华信教育科技',
    channelPartnerType: '生态伙伴',
    trainingTheme: '慧考产品专项培训',
    trainingMethod: 'offline',
    trainingContent: '慧考产品功能详解、销售话术培训',
    trainer: '王讲师',
    planDate: '2024-04-10',
    actualDate: '',
    targetParticipants: ['销售人员'],
    trainingRecords: [],
    status: 'executing',
    needRetraining: false,
    createTime: '2024-03-01',
    updateTime: '2024-03-01',
    participantAttendance: [
      {
        partnerId: 'cp_lead_cl_1',
        partnerName: '北京华信教育科技',
        participants: [
          { name: '张经理' },
          { name: '王销售' },
        ],
      },
      {
        partnerId: 'cp_lead_cl_4',
        partnerName: '成都云端教育科技',
        participants: [
          { name: '黄经理' },
          { name: '林销售' },
          { name: '马销售' },
        ],
      },
      {
        partnerId: 'cp_lead_cl_5',
        partnerName: '武汉启航教育咨询',
        participants: [
          { name: '何经理' },
        ],
      },
    ],
  },
];

// 渠道考核数据
export const channelAssessmentTargets: ChannelAssessmentTarget[] = [
  {
    id: 'cat_1',
    contractCode: 'HT-2024-001',
    channelPartnerId: 'cp_lead_cl_1',
    channelPartnerName: '北京华信教育科技',
    channelPartnerType: '生态伙伴',
    region: '华北区域',
    targetCustomer: '北京师范大学',
    projectName: '成教平台升级项目',
    projectRevenue: 300000,
    projectYear: '2024',
    projectStatus: '实施方案',
    shareRatio: 30,
    shareAmount: 90000,
    channelEvaluation: 'continue',
    evaluationRemark: '渠道商积极配合，项目进展顺利',
    evaluator: '周渠道',
    evaluationDate: '2024-03-15',
    collaborationInfo: {
      collaborationCount: 3,
      collaborationRecords: [
        { collaborationDate: '2024-01-15 10:00', collaborationContent: '完成初次需求调研，了解客户当前痛点', collaborationPerson: '周渠道' },
        { collaborationDate: '2024-01-20 14:30', collaborationContent: '完成产品演示，客户反馈良好', collaborationPerson: '李销售' },
        { collaborationDate: '2024-02-01 09:00', collaborationContent: '跟进报价确认，客户在比价中', collaborationPerson: '周渠道' },
      ],
    },
    trainingInfo: {
      trainingCount: 1,
      trainingRecords: [
        { trainingDate: '2024-03-15', trainingTheme: '成教平台功能升级培训', trainer: '张讲师', participants: ['张经理', '李技术', '王销售'] },
      ],
    },
    projectItems: [
      { id: 'proj_collab_cco_1', projectName: '成教平台升级项目-北京师范大学', projectRevenue: 300000, configuredAmount: 90000, configuredRatio: 30 },
    ],
    createTime: '2024-01-10',
    updateTime: '2024-03-15',
  },
  {
    id: 'cat_2',
    contractCode: 'HT-2024-002',
    channelPartnerId: 'cp_lead_cl_2',
    channelPartnerName: '上海启航教育咨询',
    channelPartnerType: '代理商',
    region: '华东区域',
    targetCustomer: '上海交通大学',
    projectName: '成教平台升级项目',
    projectRevenue: 250000,
    projectYear: '2024',
    projectStatus: '已回款',
    shareRatio: 25,
    shareAmount: 62500,
    channelEvaluation: 'continue',
    evaluationRemark: '项目已完成回款，表现优秀',
    evaluator: '周渠道',
    evaluationDate: '2024-02-01',
    collaborationInfo: {
      collaborationCount: 3,
      collaborationRecords: [
        { collaborationDate: '2024-01-05 10:00', collaborationContent: '渠道方提供商机线索', collaborationPerson: '周渠道' },
        { collaborationDate: '2024-01-10 14:00', collaborationContent: '内部销售对接需求', collaborationPerson: '王销售' },
        { collaborationDate: '2024-01-25 11:00', collaborationContent: '协同完成签约', collaborationPerson: '周渠道' },
      ],
    },
    trainingInfo: {
      trainingCount: 1,
      trainingRecords: [
        { trainingDate: '2024-03-20', trainingTheme: '非学历平台操作培训', trainer: '李讲师', participants: ['刘经理', '周销售', '吴客服'] },
      ],
    },
    projectItems: [
      { id: 'proj_collab_cco_2', projectName: '成教平台升级项目-上海交通大学', projectRevenue: 250000, configuredAmount: 62500, configuredRatio: 25 },
    ],
    createTime: '2024-01-05',
    updateTime: '2024-02-01',
  },
  {
    id: 'cat_3',
    contractCode: 'HT-2024-003',
    channelPartnerId: 'cp_lead_cl_3',
    channelPartnerName: '深圳智联教育',
    channelPartnerType: '生态伙伴',
    region: '华南区域',
    targetCustomer: '华南理工大学',
    projectName: '学历提升平台项目',
    projectRevenue: 180000,
    projectYear: '2024',
    projectStatus: '深度拜访',
    shareRatio: 20,
    shareAmount: 36000,
    channelEvaluation: 'continue',
    evaluationRemark: '渠道积极开拓市场，有潜力',
    evaluator: '周渠道',
    evaluationDate: '2024-02-15',
    collaborationInfo: {
      collaborationCount: 2,
      collaborationRecords: [
        { collaborationDate: '2024-02-01 10:00', collaborationContent: '渠道方推荐商机', collaborationPerson: '周渠道' },
        { collaborationDate: '2024-02-10 15:00', collaborationContent: '需求调研完成，正在制作方案', collaborationPerson: '王销售' },
      ],
    },
    trainingInfo: {
      trainingCount: 1,
      trainingRecords: [
        { trainingDate: '2024-03-20', trainingTheme: '非学历平台操作培训', trainer: '李讲师', participants: ['赵经理'] },
      ],
    },
    projectItems: [],
    createTime: '2024-02-01',
    updateTime: '2024-02-15',
  },
  {
    id: 'cat_4',
    contractCode: 'HT-2023-005',
    channelPartnerId: 'cp_lead_cl_5',
    channelPartnerName: '武汉启航教育咨询',
    channelPartnerType: '代理商',
    region: '华中区域',
    targetCustomer: '武汉大学',
    projectName: '成教平台项目',
    projectRevenue: 80000,
    projectYear: '2023',
    projectStatus: '丢单关闭',
    shareRatio: 15,
    shareAmount: 0,
    channelEvaluation: 'exit',
    evaluationRemark: '项目丢单，渠道跟进不力，终止合作',
    evaluator: '周渠道',
    evaluationDate: '2023-12-31',
    collaborationInfo: {
      collaborationCount: 1,
      collaborationRecords: [
        { collaborationDate: '2023-07-01 10:00', collaborationContent: '提供武汉大学合作线索', collaborationPerson: '李老师' },
      ],
    },
    trainingInfo: {
      trainingCount: 0,
      trainingRecords: [],
    },
    projectItems: [],
    createTime: '2023-07-01',
    updateTime: '2023-12-31',
  },
];

// 渠道退出审核数据
export const channelExitAudits: ChannelExitAudit[] = [
  {
    id: 'cea_1',
    auditCode: 'TC-2024-001',
    channelPartnerId: 'cp_1',
    channelPartnerName: '北京华信教育科技',
    channelPartnerType: '生态伙伴',
    exitReason: '连续两个季度考核不达标',
    unqualifiedDescription: '2023Q4考核完成率45%，2024Q1考核完成率65%，均未达到70%的最低要求',
    improvementAttempts: '已组织专项培训，调整销售策略，增加市场投入',
    improvementPeriod: '90天',
    improvementResult: 'no_improvement',
    approvalChain: [
      { stage: '渠道部', status: 'approved', approver: '周渠道', approveTime: '2024-03-25 10:00', opinion: '考核确实不达标，同意启动退出流程' },
      { stage: '部门长', status: 'pending', approver: '', approveTime: '', opinion: '' },
      { stage: '事业部负责人', status: 'pending', approver: '', approveTime: '', opinion: '' },
    ],
    auditResult: '',
    exitTime: '',
    exitArchiveRemark: '',
    createTime: '2024-03-20',
    updateTime: '2024-03-25',
  },
  {
    id: 'cea_2',
    auditCode: 'TC-2023-005',
    channelPartnerId: '',
    channelPartnerName: '深圳华腾教育',
    channelPartnerType: '代理商',
    exitReason: '严重违反合作协议条款',
    unqualifiedDescription: '未经授权擅自降价，扰乱市场价格体系，严重损害公司利益',
    improvementAttempts: '已发出警告函，要求整改',
    improvementPeriod: '30天',
    improvementResult: 'no_improvement',
    approvalChain: [
      { stage: '渠道部', status: 'approved', approver: '周渠道', approveTime: '2023-12-01 10:00', opinion: '违规事实清楚，同意退出' },
      { stage: '部门长', status: 'approved', approver: '李经理', approveTime: '2023-12-03 14:00', opinion: '确认违规，同意退出' },
      { stage: '事业部负责人', status: 'approved', approver: '泉姐', approveTime: '2023-12-05 09:00', opinion: '同意退出处理' },
    ],
    auditResult: 'approved',
    exitTime: '2023-12-10',
    exitArchiveRemark: '该渠道因严重违规被退出，已归档处理',
    createTime: '2023-11-20',
    updateTime: '2023-12-10',
  },
];

// 月报计划数据
export const monthlyReports: MonthlyReport[] = [
  {
    id: 'mr_1',
    schoolCode: '10001',
    schoolName: '北京大学',
    region: '华北',
    userLevel: '超A级',
    operationsManager: '陈运营',
    salesManager: '李销售',
    sendYear: 2024,
    reportType: '月报',
    plannedCount: 12,
    actualCount: 2,
    lastSendTime: '2024-02-15',
    emailScreenshot: 'email_1.jpg',
    wechatScreenshot: 'wechat_1.jpg',
    incompleteReason: '',
    remarks: '',
    reportRecords: [
      { id: 'mrr_1', reportMonth: '2024-01', sendTime: '2024-01-15 10:30', sendMethod: 'both', reportContent: '1月运营月报，包含平台使用数据、学员活跃度分析', feedback: '客户反馈良好', remarks: '' },
      { id: 'mrr_2', reportMonth: '2024-02', sendTime: '2024-02-15 14:20', sendMethod: 'email', reportContent: '2月春节特刊，平台功能更新说明', feedback: '', remarks: '微信未回复' },
    ]
  },
  {
    id: 'mr_2',
    schoolCode: '10002',
    schoolName: '清华大学',
    region: '华北',
    userLevel: 'A级',
    operationsManager: '陈运营',
    salesManager: '李销售',
    sendYear: 2024,
    reportType: '月报',
    plannedCount: 12,
    actualCount: 1,
    lastSendTime: '2024-01-20',
    incompleteReason: '春节假期影响',
    remarks: '',
    reportRecords: [
      { id: 'mrr_3', reportMonth: '2024-01', sendTime: '2024-01-20 09:00', sendMethod: 'wechat', reportContent: '1月服务报告', feedback: '已收到', remarks: '' },
    ]
  },
  {
    id: 'mr_3',
    schoolCode: '10358',
    schoolName: '中国科学技术大学',
    region: '华东',
    userLevel: 'A级',
    operationsManager: '陈运营',
    salesManager: '王销售',
    sendYear: 2024,
    reportType: '双月报',
    plannedCount: 6,
    actualCount: 1,
    lastSendTime: '2024-02-01',
    reportRecords: [
      { id: 'mrr_4', reportMonth: '2024-01', sendTime: '2024-02-01 16:00', sendMethod: 'email', reportContent: '1-2月综合报告', feedback: '', remarks: '' },
    ]
  },
];

// 拜访计划数据
export const visitPlans: VisitPlan[] = [
  { id: 'vp_1', schoolCode: '10001', schoolName: '北京大学', region: '华北', serviceLevel: '超A级', operationsManager: '陈运营', salesManager: '李销售', planYear: 2024, plannedFrequency: 12, visits: [{ id: 'vp_1_1', planDate: '2024-01-15', actualDate: '2024-01-15', hasPPTReport: true, companyParticipants: '陈运营、李销售', schoolParticipants: '张院长、李主任', visitPurpose: '年度总结及续约洽谈', visitSummary: '就全年合作情况进行总结，对续约事宜进行初步洽谈', visitConclusion: '客户表达续约意向，需进一步跟进报价', customerFeedback: '对服务满意，希望优化部分功能', penetrationProducts: '慧考、OIS', followUpPlan: '春节后提交续约方案' }, { id: 'vp_1_2', planDate: '2024-02-20', actualDate: '2024-02-20', hasPPTReport: true, companyParticipants: '陈运营', schoolParticipants: '李主任', visitPurpose: '续约方案沟通', visitSummary: '提交续约方案初稿，讨论合作细节', visitConclusion: '方案需调整，双方约定下周再次沟通', customerFeedback: '价格需进一步商议', penetrationProducts: '慧考', followUpPlan: '调整方案后再次拜访' }] },
  { id: 'vp_2', schoolCode: '10002', schoolName: '清华大学', region: '华北', serviceLevel: 'A级', operationsManager: '陈运营', salesManager: '李销售', planYear: 2024, plannedFrequency: 12, visits: [{ id: 'vp_2_1', planDate: '2024-02-25', hasPPTReport: true, companyParticipants: '李销售、陈运营', schoolParticipants: '王院长', visitPurpose: '产品演示及合作洽谈', visitSummary: '演示慧考产品，探讨深度合作可能', visitConclusion: '客户对产品有兴趣，需提交正式方案', customerFeedback: '产品功能完善，但价格偏高', penetrationProducts: '慧考、OIS', followUpPlan: '提交定制化方案' }] },
];

// 已合作项目需求数据
export const projectDemands: ProjectDemand[] = [
  {
    id: 'pd_1',
    schoolName: '北京大学',
    similarSchools: '清华大学、复旦大学',
    cooperationType: '学历提升',
    isAgreementDemand: true,
    operationsManager: '陈运营',
    salesManager: '李销售',
    userLevel: '超A级',
    renewalTime: '2025-01-01',
    demandName: '智能排课功能优化',
    relatedProject: '成教平台合作项目',
    relatedCustomer: '北京大学继续教育学院',
    demandPerson: '张院长',
    demandContact: '13800138001',
    demandProduct: '成教平台',
    demandDescription: '希望增加智能排课功能，根据学员时间自动匹配课程，解决目前人工排课效率低的问题',
    demandType: '个性业务流程需求-阻碍性',
    businessImpact: '高',
    businessImpactDescription: '影响教务工作效率',
    priority: '高',
    expectedTime: '2024-06-01',
    demandStatus: '已排期',
    statusChangeTime: '2024-02-15',
    statusChangeReason: '评估通过，列入Q2开发计划',
    guideRecords: [
      { id: 'gr_1', guideTime: '2024-02-01', guidePerson: '陈运营', guideMethod: '需求调研', guideContent: '与张院长进行需求调研，详细了解当前排课痛点和期望目标', guideResult: '需求明确', nextPlan: '组织技术评估会议' },
      { id: 'gr_2', guideTime: '2024-02-08', guidePerson: '陈运营', guideMethod: '方案演示', guideContent: '演示竞品智能排课功能，收集客户反馈', guideResult: '客户认可基本思路' },
      { id: 'gr_3', guideTime: '2024-02-15', guidePerson: '陈运营', guideMethod: '技术对接', guideContent: '与技术团队沟通可行性，确认开发计划', guideResult: '确认可实现，列入Q2迭代' }
    ],
    remarks: '重点需求，需重点跟进'
  },
  {
    id: 'pd_2',
    schoolName: '清华大学',
    cooperationType: '非学历培训',
    isAgreementDemand: false,
    operationsManager: '陈运营',
    salesManager: '李销售',
    userLevel: 'A级',
    demandName: '移动端用户体验优化',
    relatedProject: '非学历平台升级项目',
    relatedCustomer: '清华大学继续教育学院',
    demandPerson: '李主任',
    demandContact: '13800138002',
    demandProduct: '非学历平台',
    demandDescription: '优化移动端用户体验，学员反馈操作不便，页面加载慢',
    demandType: '用户体验需求',
    businessImpact: '中',
    businessImpactDescription: '影响学员使用满意度',
    priority: '中',
    expectedTime: '2024-05-01',
    demandStatus: '待评估',
    guideRecords: [
      { id: 'gr_4', guideTime: '2024-02-20', guidePerson: '陈运营', guideMethod: '需求调研', guideContent: '收集学员使用反馈，了解具体痛点', guideResult: '收集到3个主要问题' }
    ]
  },
  {
    id: 'pd_3',
    schoolName: '中国科学技术大学',
    similarSchools: '',
    cooperationType: '技能培训',
    isAgreementDemand: true,
    operationsManager: '陈运营',
    salesManager: '王销售',
    userLevel: 'A级',
    renewalTime: '2025-07-01',
    demandName: '数据分析报表功能',
    relatedProject: '非学历平台扩容项目',
    relatedCustomer: '中国科学技术大学培训处',
    demandPerson: '王处长',
    demandContact: '13800138003',
    demandProduct: '非学历平台',
    demandDescription: '增加数据分析报表功能，支持自定义指标，便于管理层决策',
    demandType: '合同内需求-有替代方案',
    businessImpact: '低',
    businessImpactDescription: '不影响核心使用',
    priority: '低',
    expectedTime: '2024-08-01',
    demandStatus: '引导成功',
    statusChangeTime: '2024-02-18',
    statusChangeReason: '确认为合同内需求，评估后可安排开发',
    guideRecords: [
      { id: 'gr_5', guideTime: '2024-02-10', guidePerson: '陈运营', guideMethod: '线上沟通', guideContent: '线上沟通需求细节，确认是否为合同内功能', guideResult: '确认为合同内增值需求', nextPlan: '提交需求评估报告' },
      { id: 'gr_6', guideTime: '2024-02-18', guidePerson: '陈运营', guideMethod: '需求调研', guideContent: '详细调研报表需求，整理功能清单', guideResult: '成功' }
    ]
  },
  {
    id: 'pd_4',
    schoolName: '复旦大学',
    cooperationType: '学历提升',
    isAgreementDemand: false,
    operationsManager: '陈运营',
    salesManager: '王销售',
    userLevel: 'B级',
    demandName: '课程资源管理优化',
    relatedProject: '',
    relatedCustomer: '复旦大学继续教育学院',
    demandPerson: '赵主任',
    demandContact: '13800138004',
    demandProduct: '成教平台',
    demandDescription: '优化课程资源管理功能，支持批量上传和智能分类',
    demandType: '功能优化',
    businessImpact: '中',
    businessImpactDescription: '影响管理员工作效率',
    priority: '中',
    expectedTime: '2024-07-01',
    demandStatus: '待评估',
    guideRecords: [
      { id: 'gr_7', guideTime: '2024-02-25', guidePerson: '王销售', guideMethod: '线下拜访', guideContent: '了解课程管理现状和优化建议', guideResult: '收集到优化建议5条', nextPlan: '整理需求文档' }
    ]
  },
];

// 根据院校名称获取区域
function getRegionByUniversity(universityName: string): string {
  const regionMap: Record<string, string> = {
    '北京大学': '华北',
    '清华大学': '华北',
    '复旦大学': '华东',
    '上海交通大学': '华东',
    '华东理工大学': '华东',
    '中国科学技术大学': '华东',
    '南京大学': '华东',
    '浙江大学': '华东',
    '中山大学': '华南',
    '华南理工大学': '华南',
    '武汉大学': '华中',
  };
  return regionMap[universityName] || '华东';
}

// 根据商机状态转换为渠道项目状态
function getChannelStatusByOpportunity(opportunityStatus: string): string {
  const statusMap: Record<string, string> = {
    '有意向': '打单中',
    '准合作': '打单中',
    '成功': '已赢单',
    '已赢单': '已赢单',
    '有需求': '已合作',
    '有风险': '无产出',
    '已失败': '无效停用',
    '已关闭': '合作到期',
  };
  return statusMap[opportunityStatus] || '打单中';
}

// 根据渠道线索状态转换为渠道项目状态
function getChannelStatusFromLeadStatus(leadStatus: string): string {
  const statusMap: Record<string, string> = {
    '待签约': '打单中',
    '已签约': '已合作',
    '已赢单': '已赢单',
    '无产出': '无产出',
    '合作到期': '合作到期',
    '无效停用': '无效停用',
  };
  return statusMap[leadStatus] || '打单中';
}

// API 服务函数
export const apiService = {
  // 字典管理
  getDictionaries: () => Promise.resolve(dictionaryData),
  getDictionaryByType: (type: string) => Promise.resolve(dictionaryData.filter(d => d.type === type)),
  addDictionary: (item: Partial<DictionaryItem>) => Promise.resolve({ ...item, id: `d_${Date.now()}` }),
  updateDictionary: (id: string, item: Partial<DictionaryItem>) => Promise.resolve({ ...item, id }),
  deleteDictionary: (id: string) => Promise.resolve(true),

  // 产品分类
  getProductCategories: () => Promise.resolve(productCategories),
  addProduct: (categoryId: string, product: Partial<{ name: string; price?: number }>) => Promise.resolve({ ...product, id: `p_${Date.now()}` }),
  updateProduct: (id: string, product: Partial<{ name: string; price?: number }>) => Promise.resolve({ ...product, id }),
  deleteProduct: (id: string) => Promise.resolve(true),

  // 组织架构
  getOrganizations: () => Promise.resolve(organizations),
  addOrganization: (org: Partial<Organization>) => Promise.resolve({ ...org, id: `org_${Date.now()}` }),
  updateOrganization: (id: string, org: Partial<Organization>) => Promise.resolve({ ...org, id }),
  deleteOrganization: (id: string) => Promise.resolve(true),

  // 用户管理
  getUsers: () => Promise.resolve(users),
  addUser: (user: Partial<User>) => Promise.resolve({ ...user, id: `u_${Date.now()}` }),
  updateUser: (id: string, user: Partial<User>) => Promise.resolve({ ...user, id }),
  deleteUser: (id: string) => Promise.resolve(true),

  // 角色管理
  getRoles: () => Promise.resolve(roles),
  addRole: (role: Partial<Role>) => Promise.resolve({ ...role, id: `r_${Date.now()}`, createTime: new Date().toISOString() }),
  updateRole: (id: string, role: Partial<Role>) => Promise.resolve({ ...role, id }),
  deleteRole: (id: string) => Promise.resolve(true),

  // 高校公海池
  getUniversityPools: () => Promise.resolve(universityPools),
  importUniversityPools: (data: Partial<UniversityPool>[]) => Promise.resolve(data.map((d, i) => ({ ...d, id: `up_${Date.now()}_${i}` }))),
  assignUniversity: (id: string, assignedTo: string) => Promise.resolve(true),

  // 高校信息表
  getUniversityInfos: () => Promise.resolve(universityInfos),
  addUniversityInfo: (info: Partial<UniversityInfo>) => Promise.resolve({ ...info, id: `ui_${Date.now()}` }),
  updateUniversityInfo: (id: string, info: Partial<UniversityInfo>) => Promise.resolve({ ...info, id }),
  deleteUniversityInfo: (id: string) => Promise.resolve(true),

  // 需求管理
  getDemands: () => Promise.resolve(demands),
  addDemand: (demand: Partial<Demand>) => Promise.resolve({ ...demand, id: `d_${Date.now()}`, createTime: new Date().toISOString() }),
  updateDemand: (id: string, demand: Partial<Demand>) => Promise.resolve({ ...demand, id }),
  deleteDemand: (id: string) => Promise.resolve(true),
  updateDemandStatus: (id: string, status: string) => Promise.resolve(true),

  // 客户管理
  getCustomers: () => Promise.resolve(customers),
  addCustomer: (customer: Partial<Customer>) => Promise.resolve({ ...customer, id: `c_${Date.now()}`, createTime: new Date().toISOString() }),
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise.resolve({ ...customer, id }),
  deleteCustomer: (id: string) => Promise.resolve(true),

  // 项目管理
  getProjects: () => Promise.resolve(projects),
  addProject: (project: Partial<Project>) => Promise.resolve({ ...project, id: `p_${Date.now()}`, createTime: new Date().toISOString() }),
  updateProject: (id: string, project: Partial<Project>) => Promise.resolve({ ...project, id }),
  deleteProject: (id: string) => Promise.resolve(true),

  // 渠道管理 - 从渠道线索池数据生成渠道伙伴列表
  getChannelPartners: () => {
    // 基于渠道线索池数据生成渠道伙伴列表
    const partnerData: ChannelPartner[] = channelLeads.map((lead, index) => ({
      id: `cp_lead_${lead.id}`,
      channelName: lead.channelName, // 使用渠道线索池的渠道名称
      channelType: lead.channelType,
      contactPerson: lead.contactPerson,
      contactPhone: lead.contactPhone,
      region: lead.region,
      channelSource: '渠道线索转化',
      assignedSales: lead.assignedSales,
      cooperationStatus: getChannelStatusFromLeadStatus(lead.status),
      cooperationStartTime: '',
      cooperationEndTime: '',
      createTime: lead.createTime,
      // 渠道项目特有的字段
      projectYear: new Date(lead.createTime).getFullYear().toString(),
      targetCustomer: lead.targetCustomer || '',
      targetProduct: '待填写',
      cooperationType: '有效线索推荐型',
      estimatedRevenue: 0,
      shareRatio: '30%',
    }));
    return Promise.resolve(partnerData);
  },
  addChannelPartner: (partner: Partial<ChannelPartner>) => Promise.resolve({ ...partner, id: `cp_${Date.now()}` }),
  updateChannelPartner: (id: string, partner: Partial<ChannelPartner>) => Promise.resolve({ ...partner, id }),
  deleteChannelPartner: (id: string) => Promise.resolve(true),

  getChannelLeads: () => Promise.resolve(channelLeads),
  addChannelLead: (lead: Partial<ChannelLead>) => Promise.resolve({ ...lead, id: `cl_${Date.now()}` }),
  updateChannelLead: (id: string, lead: Partial<ChannelLead>) => Promise.resolve({ ...lead, id }),

  // 渠道合作协议
  getChannelAgreements: () => Promise.resolve(channelAgreements),
  addChannelAgreement: (agreement: Partial<ChannelAgreement>) => Promise.resolve({ ...agreement, id: `ca_${Date.now()}` }),
  updateChannelAgreement: (id: string, agreement: Partial<ChannelAgreement>) => Promise.resolve({ ...agreement, id }),

  // 协同订单
  getChannelCollaborationOrders: () => Promise.resolve(channelCollaborationOrders),
  addChannelCollaborationOrder: (order: Partial<ChannelCollaborationOrder>) => Promise.resolve({ ...order, id: `cco_${Date.now()}` }),
  updateChannelCollaborationOrder: (id: string, order: Partial<ChannelCollaborationOrder>) => Promise.resolve({ ...order, id }),

  // 渠道结算
  getChannelSettlements: () => Promise.resolve(channelSettlements),
  addChannelSettlement: (settlement: Partial<ChannelSettlement>) => Promise.resolve({ ...settlement, id: `cs_${Date.now()}` }),
  updateChannelSettlement: (id: string, settlement: Partial<ChannelSettlement>) => Promise.resolve({ ...settlement, id }),

  // 渠道培训
  getChannelTrainingPlans: () => Promise.resolve(channelTrainingPlans),
  addChannelTrainingPlan: (plan: Partial<ChannelTrainingPlan>) => Promise.resolve({ ...plan, id: `ctp_${Date.now()}` }),
  updateChannelTrainingPlan: (id: string, plan: Partial<ChannelTrainingPlan>) => Promise.resolve({ ...plan, id }),

  // 渠道考核
  getChannelAssessmentTargets: () => Promise.resolve(channelAssessmentTargets),
  addChannelAssessmentTarget: (target: Partial<ChannelAssessmentTarget>) => Promise.resolve({ ...target, id: `cat_${Date.now()}` }),
  updateChannelAssessmentTarget: (id: string, target: Partial<ChannelAssessmentTarget>) => Promise.resolve({ ...target, id }),

  // 渠道退出审核
  getChannelExitAudits: () => Promise.resolve(channelExitAudits),
  addChannelExitAudit: (audit: Partial<ChannelExitAudit>) => Promise.resolve({ ...audit, id: `cea_${Date.now()}` }),
  updateChannelExitAudit: (id: string, audit: Partial<ChannelExitAudit>) => Promise.resolve({ ...audit, id }),

  // 月报计划
  getMonthlyReports: () => Promise.resolve(monthlyReports),
  addMonthlyReport: (report: Partial<MonthlyReport>) => Promise.resolve({ ...report, id: `mr_${Date.now()}` }),
  updateMonthlyReport: (id: string, report: Partial<MonthlyReport>) => Promise.resolve({ ...report, id }),

  // 拜访计划
  getVisitPlans: () => Promise.resolve(visitPlans),
  addVisitPlan: (plan: Partial<VisitPlan>) => Promise.resolve({ ...plan, id: `vp_${Date.now()}` }),
  updateVisitPlan: (id: string, plan: Partial<VisitPlan>) => Promise.resolve({ ...plan, id }),

  // 已合作项目需求
  getProjectDemands: () => Promise.resolve(projectDemands),
  addProjectDemand: (demand: Partial<ProjectDemand>) => Promise.resolve({ ...demand, id: `pd_${Date.now()}` }),
  updateProjectDemand: (id: string, demand: Partial<ProjectDemand>) => Promise.resolve({ ...demand, id }),
  updateProjectDemandStatus: (id: string, status: string, reason: string) => Promise.resolve(true),
};

export default apiService;
