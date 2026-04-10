// 基础字典类型
export interface DictionaryItem {
  id: string;
  label: string;
  value: string;
  type: string;
  sort: number;
  status: 'active' | 'inactive';
}

// 产品分类
export interface ProductCategory {
  id: string;
  name: string;
  products: Product[];
}

// 产品
export interface Product {
  id: string;
  name: string;
  category: string;
  price?: number;
}

// 高校公海池
export interface UniversityPool {
  id: string;
  schoolCode: string; // 学校标识码
  schoolName: string;
  authority: string; // 主管部门
  location: string; // 所在地
  province: string;
  city: string;
  educationLevel: string; // 办学层次
  schoolType: string; // 学校属性 公办/民办
  category: string; // 院校分类
  isAssigned: boolean; // 是否已分配
  assignedTo?: string; // 分配给
  assignedTime?: string;
}

// 高校信息表
export interface UniversityInfo {
  id: string;
  universityPoolId?: string;
  customerId?: string; // 客户ID
  customerName?: string; // 客户名称
  schoolCode: string;
  schoolName: string;
  authority: string;
  location: string;
  province: string;
  city: string;
  educationLevel: string;
  schoolType: string;
  category: string;
  secondaryDepartment: string; // 二级部门
  channelType: string; // 渠道类型
  hasChannel: string; // 渠道名称
  salesPerson: string; // 销售负责人
  regionalManager: string; // 大区经理
  departmentHead: string; // 部门长
  conferenceInviteRecord: string;
  attendanceRecord: string;
  isInCommittee: boolean;
  participatedInCaseCollection: boolean;
  contactedLeadership: boolean;
  visitedCompany: boolean;
  visitedPartnerSchool: boolean;
  cooperationStatus: string; // 合作状态
  assistants?: string[]; // 协助跟进人
  customerType?: string; // 客户类型：高校/政府/企业
  // 服务信息
  serviceLevel?: string; // 客户服务等级
  operationsManager?: string; // 运维经理
  afterSalesManager?: string; // 售后经理
}

// 需求/商机
export interface Demand {
  id: string;
  universityId: string;
  universityName: string;
  demandName: string; // 需求名称
  projectAttribute: string; // 项目属性
  cooperationProduct: string; // 合作产品
  productCategory: string; // 产品分类
  businessScale: string; // 业务规模
  enrolledCount: number; // 在籍人数
  cooperationMode: string; // 合作模式
  opportunityStatus: string; // 商机状态
  estimatedRevenue: number; // 预估收入
  hasDemo: boolean; // 是否进行产品演示
  hasProposal: boolean; // 是否方案介绍
  hasQuotation: boolean; // 是否报价
  cooperationForm: string; // 合作形式
  hasBiddingParam: boolean; // 是否沟通招标参数
  hasBiddingAgency: boolean; // 是否对接招标代理公司
  hasProcurementOffice: boolean; // 是否对接资产处/招标办
  salesPerson: string;
  regionalManager: string;
  departmentHead: string;
  presalesSupport: PresalesSupport[]; // 售前支持记录（多次）
  followUpRecords: FollowUpRecord[]; // 跟进记录（多次）
  createTime: string;
  updateTime: string;
  managementType: string; // 经营类型 新拓/续约/渗透
}

// 售前支持记录
export interface PresalesSupport {
  id: string;
  applyTime: string; // 申请时间
  supportType: string; // 支持类型
  supportContent: string; // 支持内容
  applicant: string; // 申请人
  supportPerson: string; // 售前支持人
  supportTime: string; // 支持时间
  supportResult: string; // 支持结果
  feedback: string; // 反馈
}

// 跟进记录
export interface FollowUpRecord {
  id: string;
  followUpTime: string; // 跟进时间
  followUpType: string; // 跟进方式
  followUpContent: string; // 跟进内容
  followUpPerson: string; // 跟进人
  nextPlan?: string; // 下一步计划
  location?: string; // 定位信息（地址描述）
  longitude?: number; // 经度
  latitude?: number; // 纬度
}

// 需求跟进记录
export interface DemandFollowUp {
  id: string;
  demandId: string;
  followUpType: string; // 拜访/电话/微信/邮件/纪要
  followUpContent: string;
  followUpPurpose: string;
  followUpFeedback: string;
  followUpPerson: string;
  followUpTime: string;
  nextPlan?: string;
  attachments?: string[];
  location?: string; // 定位信息（地址描述）
  longitude?: number; // 经度
  latitude?: number; // 纬度
}

// 拜访打卡
export interface VisitCheckIn {
  id: string;
  customerId: string;
  customerName: string;
  visitType: string;
  checkInTime: string;
  location?: string;
  visitPurpose: string;
  visitRecord: string;
  nextPlan: string;
  attachments?: string[];
}

// 售前支持记录
export interface PresalesSupport {
  id: string;
  demandId: string;
  customerName: string;
  supportType: string; // 远程演示/方案设计/招文撰写等
  supportPurpose: string;
  supportFeedback: string;
  attachments?: string[];
  supportPerson: string;
  supportTime: string;
  relatedRequestId?: string; // 关联的售前申请ID
}

// 售前申请记录（用于售前资源申请流程）
export interface PresalesRequest {
  id: string;
  demandId: string;
  universityName: string;
  applicant: string; // 申请人（销售）
  applyTime: string; // 申请时间
  supportType: string; // 支持类型
  supportContent: string; // 支持内容
  expectedTime: string; // 期望支持时间
  priority: string; // 优先级
  status: 'pending' | 'assigned' | 'processing' | 'completed'; // 状态
  assignedPerson?: string; // 分配的售前人员
  feedback?: string; // 反馈
  location?: string; // 定位信息
  longitude?: number; // 经度
  latitude?: number; // 纬度
}

// 客户
export interface Customer {
  id: string;
  universityId?: string;
  schoolCode: string;
  schoolName: string;
  customerName: string;
  customerType: string; // 高校/政企/其他
  province: string;
  city: string;
  educationLevel: string;
  schoolType: string;
  category: string;
  secondaryDepartment: string;
  hasChannel: string;
  serviceLevel: string; // 服务等级
  salesPerson: string;
  regionalManager: string;
  departmentHead: string;
  operationsManager: string; // 运维经理
  afterSalesManager: string; // 售后经理
  channelType: string;
  cooperationProducts: string[]; // 合作产品
  cooperationModes: string[]; // 合作模式
  cooperationDuration: number; // 已合作时长
  estimatedRevenue: number;
  businessScale: string;
  enrolledCount: number;
  createTime: string;
  updateTime: string;
}

// 月报计划
export interface MonthlyReport {
  id: string;
  schoolCode: string;
  schoolName: string;
  region: string;
  userLevel: string;
  operationsManager: string;
  salesManager: string;
  sendYear: number;
  reportType: string; // 月报类型
  plannedCount: number; // 计划发送次数
  actualCount: number; // 实际发送次数
  lastSendTime?: string;
  emailScreenshot?: string;
  wechatScreenshot?: string;
  incompleteReason?: string;
  remarks?: string;
  reportRecords: MonthlyReportRecord[]; // 月报发送记录
}

// 月报发送记录
export interface MonthlyReportRecord {
  id: string;
  reportMonth: string; // 报告月份，如"2024-01"
  sendTime: string; // 发送时间
  reportContent?: string; // 报告内容摘要
  emailScreenshot?: string; // 发送邮件截图
  wechatScreenshot?: string; // 发送微信截图
  sendMethod: 'email' | 'wechat' | 'both'; // 发送方式
  feedback?: string; // 客户反馈
  incompleteReason?: string; // 未完成原因说明
  remarks?: string; // 备注
}

// 拜访计划
export interface VisitPlan {
  id: string;
  schoolCode: string;
  schoolName: string;
  region: string;
  serviceLevel: string;
  operationsManager: string;
  salesManager: string;
  planYear: number;
  plannedFrequency: number; // 年度拜访频次
  visits: VisitPlanItem[];
}

// 拜访计划项
export interface VisitPlanItem {
  id: string;
  planDate: string;
  actualDate?: string;
  hasPPTReport: boolean;
  companyParticipants: string;
  schoolParticipants: string;
  visitPurpose: string;
  visitSummary: string;
  visitConclusion: string;
  customerFeedback: string;
  penetrationProducts: string;
  followUpPlan: string;
  photos?: string[];
  remarks?: string;
}

// 项目
export interface Project {
  id: string;
  universityId: string;
  universityName: string;
  customerId?: string;
  customerName: string;
  projectAttribute: string;
  cooperationProduct: string;
  productCategory: string;
  businessScale: string;
  enrolledCount: number;
  cooperationMode: string;
  opportunityStatus: string;
  estimatedRevenue: number;
  cooperationForm: string;
  projectType: string; // 项目分类 正式项目/试用项目
  setupStatus: string; // 立项状态 待立项/已立项
  submitTime?: string; // 提交立项时间
  expectedOnlineTime?: string; // 期望上线时间
  contractCode?: string;
  cooperationStartTime?: string;
  cooperationEndTime?: string;
  cooperationDuration?: number; // 自动计算
  renewalStartTime?: string;
  projectEstimatedRevenue: number; // 项目预估收入
  cooperationStatus: string; // 合作状态
  isKeyCheck: boolean; // 重点筛查
  projectStatus: string; // 项目状态
  projectProgress: string; // 项目进展
  hasRenewalTarget: boolean; // 续约目标
  renewalTargetType?: string; // 续约目标分类
  renewalType?: string; // 续约类型
  renewalStatus?: string; // 续约状态
  hasPenetrationTarget: boolean; // 是否有渗透目标
  penetrationStatus?: string; // 渗透状态：未开始/进行中/已渗透/已流失
  penetrationProduct?: string; // 渗透产品
  penetrationTarget?: string; // 渗透对象
  // 跟进记录（项目层面的跟进）
  followUpRecords?: ProjectFollowUp[];
  salesPerson: string;
  regionalManager: string;
  departmentHead: string;
  operationsManager: string; // 运维经理
  afterSalesManager: string; // 售后负责人
  createTime: string;
  updateTime: string;
  // 续约历史
  renewalHistory?: RenewalLog[]; // 续约变更历史
}

// 续约日志
export interface RenewalLog {
  id: string;
  logTime: string;
  logPerson: string;
  previousStatus?: string;
  newStatus: string;
  renewalType?: string;
  renewalTargetType?: string;
  logContent: string;
  nextPlan?: string;
}

// 渗透日志
export interface PenetrationLog {
  id: string;
  logTime: string; // 日志时间
  logPerson: string; // 记录人
  previousStatus?: string; // 修改前状态
  newStatus: string; // 修改后状态
  penetrationProduct?: string; // 渗透产品
  penetrationTarget?: string; // 渗透对象
  logContent: string; // 日志内容
  nextPlan?: string; // 下一步计划
}

// 项目跟进
export interface ProjectFollowUp {
  id: string;
  projectId: string;
  updateType: string;
  updateContent: string;
  updatePerson: string;
  updateTime: string;
  nextPlan?: string;
  location?: string; // 定位信息
}

// 需求引导记录
export interface DemandGuideRecord {
  id: string;
  guideTime: string; // 引导时间
  guidePerson: string; // 引导人
  guideMethod: string; // 引导方式：需求调研/方案演示/技术对接/商务洽谈等
  guideContent: string; // 引导内容
  guideResult: string; // 引导结果
  nextPlan?: string; // 下一步计划
  attachments?: string[]; // 附件
}

// 已合作项目需求
export interface ProjectDemand {
  id: string;
  demandName: string; // 需求名称
  relatedProject?: string; // 需求所属项目
  relatedCustomer?: string; // 关联客户
  schoolName: string; // 学校名称
  demandPerson: string; // 需求提出人
  demandContact: string; // 需求提出人联系方式
  demandDescription: string; // 需求详细描述
  demandType: string; // 需求类型：功能新增/功能优化/问题整改/性能优化/用户体验/其他
  priority: string; // 优先级：高/中/低
  expectedTime?: string; // 期望落地时间
  demandProduct: string; // 需求产品
  similarSchools?: string; // 相似学校参考
  cooperationType: string; // 合作类型
  isAgreementDemand: boolean; // 是否合同内需求
  businessImpact: string; // 业务影响程度：高/中/低
  businessImpactDescription?: string; // 业务影响描述
  operationsManager: string; // 运维经理
  salesManager: string; // 销售经理
  userLevel: string; // 用户等级
  renewalTime?: string; // 续约时间
  demandStatus: string; // 需求状态：引导成功/待评估/已排期/已上线/已拒绝
  statusChangeTime?: string; // 状态变更时间
  statusChangeReason?: string; // 状态变更原因
  guideRecords: DemandGuideRecord[]; // 多条引导记录
  remarks?: string; // 备注
}

// 渠道伙伴
export interface ChannelPartner {
  id: string;
  channelName: string;
  channelType: string; // 生态伙伴/代理商/个人分销
  contactPerson: string;
  contactPhone: string;
  region: string;
  channelSource: string; // 渠道部/销售
  assignedSales: string;
  cooperationQualifications: {
    type: string;
    content: string;
  }[];
  cooperationProducts: {
    productName: string;
    price: number;
    ratio: number;
    ladder?: number;
  }[];
  salesRecords: {
    customerName: string;
    product: string;
    amount: number;
  }[];
  cooperationStatus: string; // 待审核/已合作/暂停合作/终止合作
  cooperationStartTime?: string;
  cooperationEndTime?: string;
  createTime: string;
  // 生态伙伴专属
  ownProducts?: {
    productName: string;
    userGroup: string;
    adaptationDescription: string;
  }[];
  cooperationScope?: string;
  pastCases?: string;
  rating?: string; // A/B/C级
  // 代理商专属
  resourceCoverage?: {
    field: string;
    region: string;
  }[];
  salesAbility?: {
    teamSize: string;
    pastPerformance: string;
  };
  // 个人分销专属
  universityInfo?: {
    university: string;
    department: string;
    subject: string;
    studentScale: string;
  };
  productUsageRecords?: {
    productName: string;
    usageDuration: string;
    feedback: string;
    conversion: string;
  }[];
}

// 渠道线索
export interface ChannelLead {
  id: string;
  channelName: string;
  channelType: string;
  contactPerson: string;
  contactPhone: string;
  region: string;
  sourceSales: string;
  rating?: string;
  status: string;
  reviewProcess: {
    stage: string;
    person: string;
    status: string;
    time?: string;
    comment?: string;
  }[];
  createTime: string;
}

// 渠道合作协议
export interface ChannelAgreement {
  id: string;
  agreementCode: string; // 协议编号
  channelPartnerId: string;
  channelPartnerName: string;
  channelPartnerType: string;
  authorizedRegions: string[]; // 授权区域
  cooperationProducts: {
    productName: string;
    baseRatio: number; // 基础佣金比例
    ladderRules?: {
      minAmount: number;
      maxAmount: number | null;
      ratio: number;
    }[];
  }[];
  effectiveDate: string;
  expirationDate: string;
  status: string; // 生效中/即将到期/已到期/已终止
  createTime: string;
  totalCommission?: number;
  paidCommission?: number;
  pendingCommission?: number;
}

// 协同订单
export interface ChannelCollaborationOrder {
  id: string;
  orderCode: string; // 合同编号
  relatedAgreementId?: string; // 关联协议ID
  relatedAgreementCode?: string; // 关联协议编号
  channelPartnerId: string;
  channelPartnerName: string;
  channelPartnerType: string;
  customerName: string; // 目标客户
  projectName?: string; // 项目名称
  projectStatus?: string; // 项目状态
  channelContact?: string; // 渠道联系人
  internalSales: string; // 指定销售
  collaborationRecords: CollaborationRecord[]; // 协同跟进记录
  createTime: string;
  updateTime?: string;
}

// 协同跟进记录
export interface CollaborationRecord {
  id: string;
  recordTime: string;
  recordPerson: string;
  projectStatus?: string; // 项目状态
  recordContent: string;
  nextPlan?: string; // 下一步计划
}

// 渠道结算
export interface ChannelSettlement {
  id: string;
  settlementCode: string; // 结算单编号
  channelPartnerId: string;
  channelPartnerName: string;
  channelPartnerType: string;
  collaborationOrderId: string;
  contractAmount: number; // 合同金额
  baseAmount: number; // 基础金额
  commissionRatio: number; // 佣金比例
  commissionAmount: number; // 应结算金额
  settlementStatus: string; // pending/calculated/pending_approval/approved/paid/rejected
  paymentStatus: string; // paid/unpaid
  settlementDate?: string;
  paymentDate?: string;
  paymentMethod?: string;
  remark?: string;
  approvalHistory?: {
    approver: string;
    status: string;
    approveTime: string;
    opinion?: string;
  }[];
}

// 渠道培训计划
export interface ChannelTrainingPlan {
  id: string;
  planCode: string; // 计划编号
  planName: string; // 计划名称
  channelPartnerId: string;
  channelPartnerName: string;
  channelPartnerType: string;
  trainingTheme: string; // 培训主题
  trainingMethod: string; // offline/online
  trainingContent: string; // 培训内容
  trainer: string; // 培训讲师
  planDate?: string; // 计划培训时间
  actualDate?: string; // 实际培训时间
  targetParticipants?: string[]; // 目标参训人员
  trainingRecords: ChannelTrainingRecord[]; // 培训记录
  status: string; // planned/executing/completed/cancelled
  needRetraining: boolean;
  createTime: string;
  updateTime?: string;
  // 参训渠道及人员（用于新建/编辑培训计划）
  participantAttendance?: {
    partnerId: string;
    partnerName: string;
    participants: { name: string; attendance?: 'attended' | 'absent' }[];
  }[];
}

// 渠道培训记录
export interface ChannelTrainingRecord {
  id: string;
  planId: string;
  trainingDate: string;
  actualParticipants?: string[];
  effectEvaluation: string; // excellent/good/average/poor
  trainingSummary: string;
  participantFeedback?: string;
  needRetraining: boolean;
  retrainingReason?: string;
  recordedBy: string;
  recordTime: string;
}

// 渠道考核项目（编辑时配置金额用）
export interface AssessmentProjectItem {
  id: string;
  projectName: string;
  projectRevenue: number;
  configuredAmount: number; // 配置金额
  configuredRatio: number; // 配置比例
}

// 渠道考核
export interface ChannelAssessmentTarget {
  id: string;
  contractCode: string; // 合同编号
  channelPartnerId: string;
  channelPartnerName: string;
  channelPartnerType: string; // 渠道类型
  region: string; // 所属区域
  targetCustomer: string; // 目标客户
  projectName: string; // 项目名称
  projectRevenue: number; // 项目收入
  projectYear: string; // 项目年度
  projectStatus: string; // 项目状态
  // 分成比例
  shareRatio?: number; // 分成比例
  shareAmount?: number; // 分成金额
  // 协同信息
  collaborationInfo?: {
    collaborationCount: number; // 协同次数
    collaborationRecords: {
      collaborationDate: string;
      collaborationContent: string;
      collaborationPerson: string;
    }[];
  };
  // 培训信息
  trainingInfo?: {
    trainingCount: number; // 培训次数
    trainingRecords: {
      trainingDate: string;
      trainingTheme: string;
      trainer: string;
      participants: string[];
    }[];
  };
  // 渠道评估
  channelEvaluation: 'continue' | 'exit'; // 继续合作/无效退出
  evaluationRemark?: string; // 评估备注
  evaluationDate?: string; // 评估日期
  evaluator?: string; // 评估人
  // 配置的项目列表（编辑时使用）
  projectItems?: AssessmentProjectItem[];
  // 状态
  createTime: string;
  updateTime?: string;
}

// 渠道退出审核
export interface ChannelExitAudit {
  id: string;
  auditCode: string; // 审核编号
  channelPartnerId: string;
  channelPartnerName: string;
  channelPartnerType: string;
  exitReason: string; // 退出原因
  unqualifiedDescription: string; // 不达标说明
  improvementAttempts?: string; // 改进尝试
  improvementPeriod?: string; // 改进期限
  improvementResult?: string; // improved/no_improvement
  approvalChain: {
    stage: string;
    status: string; // pending/approved/rejected
    approver?: string;
    approveTime?: string;
    opinion?: string;
  }[];
  auditResult?: string; // approved/rejected/pending
  exitTime?: string;
  exitArchiveRemark?: string;
  createTime: string;
  updateTime?: string;
}

// 统计报表
export interface StatisticsReport {
  id: string;
  name: string;
  type: string;
  dimensions: string[];
  metrics: string[];
  filters?: {
    field: string;
    operator: string;
    value: string;
  }[];
  createTime: string;
  updateTime: string;
}

// 组织架构
export interface Organization {
  id: string;
  name: string;
  parentId?: string;
  type: 'company' | 'department' | 'team';
  manager?: string;
  memberCount?: number;
  children?: Organization[];
}

// 用户
export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  organizationId: string;
  roles: string[];
  status: 'active' | 'inactive';
  lastLoginTime?: string;
}

// 角色权限
export interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  permissions: string[];
  dataScope: 'all' | 'department' | 'team' | 'self';
  createTime: string;
}

// 权限
export interface Permission {
  id: string;
  name: string;
  code: string;
  type: 'menu' | 'button' | 'data';
  parentId?: string;
}

// 跟进方式枚举
export const FOLLOW_UP_TYPES = ['拜访', '电话', '微信', '邮件', '纪要'] as const;

// 商机状态枚举
export const OPPORTUNITY_STATUS = ['有需求', '有意向', '准合作', '有风险', '成功', '关闭', '流失'] as const;
export type OpportunityStatus = typeof OPPORTUNITY_STATUS[number];

// 项目属性枚举
export const PROJECT_ATTRIBUTES = ['未合作客户', '已合作老客户', '已合作新客户', '老客户待续约', '老客户待渗透'] as const;

// 合作模式枚举
export const COOPERATION_MODES = [
  '平台+课程（人）',
  '平台+课程（人课）',
  '平台销售（一次性）',
  '平台销售（年服务）',
  '平台销售（一次性+年服务）',
  '平台服务（人）',
  '大技术服务',
  '按人次收费',
  '课程销售（一次性）',
  '业务分成'
] as const;

// 办学层次枚举
export const EDUCATION_LEVELS = ['本科', '专科', '开放大学', '职工大学', '函授站', '政企单位'] as const;

// 学校属性枚举
export const SCHOOL_TYPES = ['公办', '民办'] as const;

// 院校分类枚举
export const UNIVERSITY_CATEGORIES = ['综合', '理工', '师范', '财经', '医药', '农林', '语言', '政法', '艺术', '体育', '民族', '军事', '其他'] as const;

// 二级部门枚举
export const SECONDARY_DEPARTMENTS = ['继续教育学院', '培训处', '教务处', '教师发展中心'] as const;

// 渠道类型枚举
export const CHANNEL_TYPES = ['生态伙伴', '代理商', '个人分销', '无渠道'] as const;

// 服务等级枚举
export const SERVICE_LEVELS = ['超A', 'A', 'B', 'C'] as const;

// 项目分类枚举
export const PROJECT_TYPES = ['正式项目', '试用项目'] as const;

// 立项状态枚举
export const SETUP_STATUS = ['待立项', '已立项'] as const;

// 合作状态枚举
export const COOPERATION_STATUSES = ['合作中', '关闭结项保留', '关闭结项下线', '流失结项保留', '流失结项下线'] as const;

// 项目状态枚举
export const PROJECT_STATUSES = ['未投产', '已投产', '已验收', '未验收', '无'] as const;

// 项目进展枚举
export const PROJECT_PROGRESS = ['开发中', '运维中', '数据准备', '停用'] as const;

// 续约目标分类枚举
export const RENEWAL_TARGET_TYPES = ['当年新目标', '到期应续', '过期延续', '不签合同续约', '暂不计入', '不续约'] as const;

// 续约类型枚举
export const RENEWAL_TYPES = ['1年续约', '2年续约', '3年续约', '3年以上续约', '不续约', '无'] as const;

// 续约状态枚举
export const RENEWAL_STATUSES = ['成功', '关闭', '流失', '有风险', '有需求', '有意向', '准合作'] as const;

// 渗透状态枚举
export const PENETRATION_STATUSES = ['未开始', '进行中', '已渗透', '已流失'] as const;

// 合作形式枚举
export const COOPERATION_FORMS = ['招投标', '直接签约'] as const;

// 经营类型枚举
export const MANAGEMENT_TYPES = ['新拓', '续约', '渗透'] as const;

// 月报类型枚举
export const REPORT_TYPES = ['周报', '月报', '双月报', '季度报', '半年报', '年报'] as const;

// 需求状态枚举
export const DEMAND_STATUS = ['引导成功', '待评估', '已排期', '已上线', '已拒绝'] as const;

// 需求类型枚举
export const DEMAND_TYPES = [
  '政策性需求-阻碍性',
  '政策性需求-非阻碍性',
  '个性业务流程需求-阻碍性',
  '个性业务流程需求-非阻碍性',
  '个人使用习惯需求',
  '用户体验需求',
  '合同内需求-有替代方案',
  '合同内需求-无替代方案'
] as const;

// 业务影响程度枚举
export const BUSINESS_IMPACT = ['高', '中', '低'] as const;

// 紧急程度枚举
export const URGENCY_LEVELS = ['高', '中', '低'] as const;

// 渠道合作状态枚举
export const CHANNEL_COOPERATION_STATUSES = ['待审核', '已合作', '暂停合作', '终止合作'] as const;

// 售前支持类型枚举
export const PRESALES_SUPPORT_TYPES = ['远程演示', '方案设计', '招文撰写/匹配', '标书撰写', '投标演示', '会议支持', '重点客户跟进'] as const;

// 渠道伙伴类型枚举
export const CHANNEL_PARTNER_TYPES = ['生态伙伴', '代理商', '个人分销'] as const;

// ============ 渠道管理新增类型 ============

// 潜在伙伴线索状态
export const CHANNEL_LEAD_STATUS = ['草稿', '待评审', '评审通过', '审批中', '审批通过', '审批驳回'] as const;

// 潜在伙伴线索
export interface ChannelPartnerLead {
  id: string;
  companyName: string; // 公司全称
  channelType: string; // 伙伴类型
  contactPerson: string; // 联系人
  contactPhone: string; // 联系电话
  contactEmail?: string; // 联系邮箱
  authorizedRegion: string; // 拟授权区域
  coefficient?: string; // 相关系数
  predictedRating?: string; // 预判等级 S/A/B/C
  recommendedSales: string; // 推荐销售
  channelSource: string; // 来源：渠道部/销售
  remark?: string; // 备注
  status: string; // 状态
  approvalHistory: ApprovalRecord[]; // 审批历史
  partnerId?: string; // 转化后的伙伴ID
  convertTime?: string; // 转化时间
  createTime: string;
  updateTime: string;
}

// 审批记录
export interface ApprovalRecord {
  id: string;
  stage: string; // 审批阶段
  approver: string; // 审批人
  status: 'pending' | 'approved' | 'rejected'; // 状态
  opinion?: string; // 审批意见
  approveTime?: string; // 审批时间
}

// 渠道合作协议
export interface ChannelAgreement {
  id: string;
  agreementCode: string; // 协议编号
  partnerId: string; // 渠道伙伴ID
  partnerName: string; // 渠道伙伴名称
  partnerType: string; // 伙伴类型
  authorizedRegions: { region: string; productLines: string[] }[]; // 授权区域和产品线
  commissionRules: CommissionRule[]; // 佣金规则
  assessmentIndicators: string; // 考核指标
  effectiveDate: string; // 生效日期
  expirationDate: string; // 到期日期
  status: 'draft' | 'active' | 'expired' | 'terminated'; // 状态：草稿/生效中/已到期/已终止
  contractFile?: string; // 合同文件
  signDate?: string; // 签署日期
  signMethod?: string; // 签署方式
  createTime: string;
  updateTime: string;
}

// 佣金规则
export interface CommissionRule {
  id: string;
  ruleName: string; // 规则名称
  ruleType: 'sales_ratio' | 'profit_share' | 'fixed_amount'; // 规则类型：销售比例/利润分成/固定金额
  ruleValue: number; // 规则值（比例或金额）
  ladderLevels?: { minAmount: number; maxAmount: number; ratio: number }[]; // 阶梯等级（可选）
  applicableProducts?: string[]; // 适用产品
  settlementType: 'monthly' | 'quarterly' | 'after_project_complete'; // 结算周期
  remark?: string;
}

// 渠道协同单 - 核心功能
export interface ChannelCollaborationOrder {
  id: string;
  orderCode: string; // 协同单编号
  collaborationType: 'report_customer' | 'report_demand' | 'report_project'; // 报备类型
  channelPartnerId: string; // 渠道伙伴ID
  channelPartnerName: string; // 渠道伙伴名称
  channelPartnerType: string; // 渠道伙伴类型
  relatedAgreementId?: string; // 关联协议ID
  relatedAgreementCode?: string; // 关联协议编号
  // 报备信息
  reportDate: string; // 报备日期
  reportContent: string; // 报备内容
  reportType?: string; // 报备客户/需求/项目

  // 关联对象
  customerId?: string; // 关联客户ID
  customerName?: string; // 客户名称
  demandId?: string; // 关联需求ID
  demandName?: string; // 需求名称
  projectId?: string; // 关联项目ID
  projectName?: string; // 项目名称

  // 协同负责人
  internalSales: string; // 内部销售
  channelContact: string; // 渠道接口人

  // 协同跟进记录
  collaborationRecords: CollaborationRecord[]; // 协同跟进记录

  // 成交信息
  transactionStatus: 'following' | 'won' | 'closed' | 'rejected'; // 跟进中/已赢单/已关闭/已拒绝
  transactionAmount?: number; // 成交金额
  contractId?: string; // 关联合同ID
  winTime?: string; // 赢单时间
  closeReason?: string; // 关闭原因

  // 结算信息
  commissionRuleId?: string; // 佣金规则ID
  commissionAmount?: number; // 佣金金额
  settlementStatus: 'pending' | 'calculated' | 'approved' | 'paid'; // 待结算/已计算/待审批/已支付
  settlementDate?: string; // 结算日期

  // 协议合规检查
  agreementValid: boolean; // 协议是否有效
  regionAuthorized: boolean; // 区域是否授权
  productAuthorized: boolean; // 产品是否授权

  createTime: string;
  updateTime: string;
}

// 协同跟进记录
export interface CollaborationRecord {
  id: string;
  recordTime: string; // 记录时间
  recordPerson: string; // 记录人
  recordType: 'progress' | 'milestone' | 'contribution' | 'meeting' | 'other'; // 记录类型
  recordContent: string; // 记录内容
  contributionType?: string; // 渠道贡献类型
  milestone?: string; // 关键里程碑
  nextPlan?: string; // 下一步计划
  attachments?: string[]; // 附件
}

// 渠道结算单
export interface ChannelSettlement {
  id: string;
  settlementCode: string; // 结算单编号
  collaborationOrderId: string; // 协同单ID
  channelPartnerId: string; // 渠道伙伴ID
  channelPartnerName: string; // 渠道伙伴名称
  channelPartnerType: string; // 渠道伙伴类型

  // 结算依据
  contractId?: string; // 销售合同ID
  contractAmount?: number; // 合同金额

  // 佣金计算
  commissionRuleId?: string; // 佣金规则ID
  commissionType: string; // 佣金类型：分润/返利/佣金
  baseAmount: number; // 基础金额
  commissionRatio?: number; // 佣金比例
  commissionAmount: number; // 应结算金额

  // 结算状态
  settlementStatus: 'pending' | 'calculated' | 'pending_approval' | 'approved' | 'paid' | 'rejected'; // 待计算/已计算/待审批/已审批/已支付/已驳回
  approvalStatus?: string; // 审批状态
  paymentStatus?: 'unpaid' | 'paid'; // 付款状态
  paymentDate?: string; // 付款日期
  paymentMethod?: string; // 付款方式

  // 审批信息
  approvalHistory?: {
    approver: string;
    status: string;
    opinion?: string;
    approveTime?: string;
  }[];

  settlementDate?: string; // 结算日期
  remark?: string;

  createTime: string;
  updateTime: string;
}

// 参训人员考勤
export interface ParticipantAttendance {
  partnerId: string;
  partnerName: string;
  participants: { name: string; attendance?: 'attended' | 'absent' }[];
}

// 渠道培训计划
export interface ChannelTrainingPlan {
  id: string;
  planCode: string; // 计划编号
  planName: string; // 计划名称
  channelPartnerId?: string; // 渠道伙伴ID
  channelPartnerName: string; // 渠道伙伴名称（汇总）
  channelPartnerType: string; // 渠道伙伴类型

  // 培训信息
  trainingTheme: string; // 培训主题
  trainingContent: string; // 培训内容
  trainingMethod: 'online' | 'offline' | 'both'; // 培训方式
  planDate?: string; // 计划培训时间
  actualDate?: string; // 实际培训时间
  trainer?: string; // 培训讲师
  targetParticipants?: string[]; // 目标参训人员
  actualParticipants?: string[]; // 实际参训人员

  // 参训人员考勤
  participantAttendance?: ParticipantAttendance[];

  // 培训效果
  effectFeedback?: string; // 效果反馈
  needRetraining: boolean; // 是否需要复训
  retrainingReason?: string; // 复训原因

  // 状态
  status: 'planned' | 'executing' | 'completed' | 'cancelled'; // 计划中/执行中/已完成/已取消

  trainingRecords: ChannelTrainingRecord[]; // 培训记录列表

  createTime: string;
  updateTime?: string;
}

// 渠道培训记录
export interface ChannelTrainingRecord {
  id: string;
  planId: string; // 关联培训计划ID
  trainingDate: string; // 培训日期
  actualParticipants: string[]; // 实际参训人员
  trainingSummary: string; // 培训总结
  effectEvaluation: 'excellent' | 'good' | 'average' | 'poor'; // 效果评价
  participantFeedback?: string; // 学员反馈
  needRetraining: boolean; // 是否需要复训
  retrainingReason?: string; // 复训原因
  attachments?: string[]; // 培训材料
  recordedBy: string; // 记录人
  recordTime: string; // 记录时间
}

// 渠道考核目标
export interface ChannelAssessmentTarget {
  id: string;
  targetCode: string; // 目标编号
  channelPartnerId: string; // 渠道伙伴ID
  channelPartnerName: string; // 渠道伙伴名称
  channelPartnerType: string; // 渠道伙伴类型

  // 考核信息
  targetType: 'quarterly' | 'annual'; // 目标类型：季度/年度
  assessmentCycle: string; // 考核周期，如"2024-Q1"或"2024"
  targetContent: string; // 目标内容
  targetValue: number; // 目标值
  targetUnit?: string; // 目标单位

  // 渠道评价
  channelEvaluation?: ChannelEvaluation;

  // 执行信息
  startDate: string; // 开始日期
  endDate: string; // 截止日期
  status: 'in_progress' | 'completed' | 'cancelled'; // 进行中/已完成/已取消

  // 评估结果
  assessmentRecords: ChannelAssessmentRecord[]; // 考核记录列表

  createTime: string;
  updateTime: string;
}

// 渠道评价
export interface ChannelEvaluation {
  rating: 'S' | 'A' | 'B' | 'C' | 'D';
  comment: string;
  evaluator: string;
  evaluationDate: string;
}

// 渠道考核记录
export interface ChannelAssessmentRecord {
  id: string;
  targetId: string; // 关联目标ID
  channelPartnerId: string; // 渠道伙伴ID
  channelPartnerName: string; // 渠道伙伴名称

  // 评估信息
  assessmentCycle: string; // 评估周期
  actualValue: number; // 实际完成值
  completionRate: number; // 完成率（%）
  assessmentLevel: 'excellent' | 'qualified' | 'unqualified'; // 评估等级：优秀/合格/不合格
  assessmentConclusion: string; // 评估结论
  assessmentRemark?: string; // 评估备注

  // 评估人
  assessor: string; // 评估人
  assessmentDate: string; // 评估日期

  // 效用评级
  utilityRating?: 'S' | 'A' | 'B' | 'C' | 'D'; // 效用评级
  utilityComment?: string; // 效用评价
}

// 渠道退出审核
export interface ChannelExitAudit {
  id: string;
  auditCode: string; // 审核编号
  channelPartnerId: string; // 渠道伙伴ID
  channelPartnerName: string; // 渠道伙伴名称
  channelPartnerType: string; // 渠道伙伴类型

  // 退出原因
  exitReason: string; // 退出原因
  unqualifiedDescription?: string; // 不达标说明
  improvementAttempts?: string; // 改进尝试
  improvementPeriod?: string; // 改进期限
  improvementResult?: 'improved' | 'no_improvement'; // 改进结果

  // 审核信息
  approvalChain: {
    stage: string; // 审核阶段：渠道部/部门长/事业部负责人
    approver: string; // 审批人
    status: 'pending' | 'approved' | 'rejected'; // 状态
    opinion?: string; // 审批意见
    approveTime?: string; // 审批时间
  }[];

  // 最终结果
  auditResult?: 'approved' | 'rejected'; // 审核结果
  exitTime?: string; // 退出时间
  exitArchiveRemark?: string; // 归档备注

  createTime: string;
  updateTime: string;
}

// 渠道伙伴完整档案（整合）
export interface ChannelPartnerFullProfile {
  // 基本信息
  basicInfo: ChannelPartner;

  // 合作协议列表
  agreements: ChannelAgreement[];

  // 协同单列表
  collaborationOrders: ChannelCollaborationOrder[];

  // 结算记录
  settlements: ChannelSettlement[];

  // 培训计划
  trainingPlans: ChannelTrainingPlan[];

  // 考核目标
  assessmentTargets: ChannelAssessmentTarget[];

  // 退出审核（如有）
  exitAudit?: ChannelExitAudit;
}

// 渠道线索
export interface ChannelLead {
  id: string;
  channelName: string; // 渠道名称
  channelType: string; // 渠道类型
  contactPerson: string; // 渠道联系人
  contactPhone: string; // 联系方式
  region: string; // 所属区域
  targetCustomer?: string; // 目标客户
  sourceSales: string; // 来源销售
  assignedSales: string; // 指定销售
  status: string; // 状态
  createTime: string;
  updateTime?: string;
}

// 枚举常量
// 报备类型 - 用于显示
export const COLLABORATION_TYPES = ['报备客户', '报备需求', '报备项目'] as const;
// 报备类型 - 实际值
export const COLLABORATION_TYPE_VALUES = ['report_customer', 'report_demand', 'report_project'] as const;
// 交易状态 - 用于显示
export const TRANSACTION_STATUS = ['跟进中', '已赢单', '已关闭', '已拒绝'] as const;
// 交易状态 - 实际值
export const TRANSACTION_STATUS_VALUES = ['following', 'won', 'closed', 'rejected'] as const;
// 结算状态 - 用于显示
export const SETTLEMENT_STATUS = ['待结算', '已计算', '待审批', '已支付'] as const;
// 结算状态 - 实际值
export const SETTLEMENT_STATUS_VALUES = ['pending', 'calculated', 'approved', 'paid'] as const;
export const AGREEMENT_STATUS = ['草稿', '生效中', '已到期', '已终止'] as const;
export const TRAINING_STATUS = ['计划中', '执行中', '已完成', '已取消'] as const;
export const TRAINING_METHODS = ['线上', '线下', '线上+线下'] as const;
export const ASSESSMENT_TYPES = ['季度', '年度'] as const;
export const ASSESSMENT_LEVELS = ['优秀', '合格', '不合格'] as const;
export const UTILITY_RATINGS = ['S', 'A', 'B', 'C', 'D'] as const;
export const EXIT_REASONS = [
  '考核不达标',
  '违反合作协议',
  '主动申请退出',
  '协议到期未续约',
  '其他原因'
] as const;

// 渠道状态
export const CHANNEL_STATUS = ['待签约', '已签约', '已赢单', '无产出', '合作到期', '无效停用'] as const;

// 渠道项目状态
export const CHANNEL_PROJECT_STATUS = ['已合作', '打单中', '已赢单', '无产出', '合作到期', '无效停用'] as const;

// 协同项目状态
export const COLLABORATION_PROJECT_STATUS = ['初步接触', '深度拜访', '产品演示', '实施方案', '招投标', '成单', '已回款', '丢单关闭'] as const;
