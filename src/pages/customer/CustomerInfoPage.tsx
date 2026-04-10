import React, { useState, useEffect, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, Checkbox, Space, Tag, message, Row, Col, Card, Divider, Typography, Radio, Dropdown, DatePicker, InputNumber, Timeline, Cascader, Tooltip, TreeSelect, Collapse, Empty, Badge, Upload, Image, List, Switch } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined, EyeOutlined, MoreOutlined, UserAddOutlined, FileTextOutlined, TeamOutlined, EnvironmentOutlined, PhoneOutlined, ShoppingOutlined, AimOutlined, HistoryOutlined, ClockCircleOutlined, PlayCircleOutlined, UnorderedListOutlined, BankOutlined, PaperClipOutlined, PictureOutlined, InboxOutlined, DeleteOutlined, CheckCircleFilled, ReloadOutlined, EnvironmentFilled, DownOutlined, UpOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { MenuProps } from 'antd';
import type { DataNode } from 'antd/es/tree';
import type { UploadFile, UploadProps } from 'antd';
import { useMediaQuery } from 'react-responsive';
import PageContainer from '@/components/common/PageContainer';
import { apiService, dictionaryData, productCategories, organizations } from '@/services/mockData';
import { UniversityInfo, UniversityPool, ChannelPartner, Demand, User, OPPORTUNITY_STATUS, COOPERATION_MODES, COOPERATION_FORMS, CHANNEL_PARTNER_TYPES, CHANNEL_TYPES, MANAGEMENT_TYPES, FollowUpRecord, OPPORTUNITY_STATUS as OPP_STATUS, SECONDARY_DEPARTMENTS, SERVICE_LEVELS } from '@/types';

const { Text, Title } = Typography;
const { TextArea } = Input;

// 获取文件base64编码
const getBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

// 将产品分类数据转换为级联选择器选项
const productCascadeOptions = productCategories.map(cat => ({
  value: cat.name,
  label: cat.name,
  children: cat.products.map(prod => ({
    value: prod.name,
    label: prod.name,
  })),
}));

// 模拟当前登录用户
const CURRENT_USER_NAME = '系统管理员';

// 商机状态变更记录
interface StatusHistory {
  id: string;
  demandId: string;
  oldStatus: string;
  newStatus: string;
  changeTime: string;
  changer: string;
}

// 跟进方式选项
const FOLLOWUP_METHODS = [
  { value: '拜访', label: '拜访' },
  { value: '电话', label: '电话' },
  { value: '微信', label: '微信' },
  { value: '邮件', label: '邮件' },
  { value: '纪要', label: '纪要' },
];

const CustomerInfoPage: React.FC = () => {
  const [data, setData] = useState<UniversityInfo[]>([]);
  const [poolData, setPoolData] = useState<UniversityPool[]>([]);
  const [channelPartners, setChannelPartners] = useState<ChannelPartner[]>([]);
  const [demandData, setDemandData] = useState<Demand[]>([]);
  const [userData, setUserData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [followupModalVisible, setFollowupModalVisible] = useState(false);
  const [demandModalVisible, setDemandModalVisible] = useState(false);
  const [presalesModalVisible, setPresalesModalVisible] = useState(false);
  // 需求相关弹窗状态
  const [demandDetailVisible, setDemandDetailVisible] = useState(false);
  const [demandEditVisible, setDemandEditVisible] = useState(false);
  const [demandFollowupVisible, setDemandFollowupVisible] = useState(false);
  const [demandStatusHistoryVisible, setDemandStatusHistoryVisible] = useState(false);
  const [demandTrialVisible, setDemandTrialVisible] = useState(false);
  const [demandTrialForm] = Form.useForm();
  // 需求级销售跟进弹窗（预填客户和需求，不可编辑）
  const [demandFollowupModalVisible, setDemandFollowupModalVisible] = useState(false);
  const [demandFollowupForm] = Form.useForm();
  // 客户需求列表弹窗
  const [customerDemandsVisible, setCustomerDemandsVisible] = useState(false);
  const [selectedCustomerForDemands, setSelectedCustomerForDemands] = useState<UniversityInfo | null>(null);
  // 需求列表展开/收起状态 - 使用Set存储已展开的客户ID
  const [demandsExpanded, setDemandsExpanded] = useState<Set<string>>(new Set());
  // 需求列表展开/收起状态 - 使用Set存储已展开全部需求的客户ID
  const [allDemandsShown, setAllDemandsShown] = useState<Set<string>>(new Set());

  // 响应式布局检测 - 移动端使用卡片视图
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  // 构建用户树形数据
  const userTreeData = useMemo(() => {
    const buildTree = (orgs: any[], users: User[]): DataNode[] => {
      return orgs.map(org => {
        const children = org.children ? buildTree(org.children, users) : [];
        const orgUsers = users.filter(u => u.organizationId === org.id);
        const userNodes: DataNode[] = orgUsers.map(u => ({
          title: u.name,
          value: u.name,
          key: u.id,
          isLeaf: true,
        }));
        const allChildren = [...children, ...userNodes];
        return {
          title: org.name,
          value: org.id,
          key: org.id,
          children: allChildren.length > 0 ? allChildren : undefined,
          selectable: orgUsers.length > 0,
        };
      });
    };
    return buildTree(organizations, userData);
  }, [userData]);

  // 从字典数据获取院校分类选项
  const universityCategoryOptions = useMemo(() => {
    return dictionaryData
      .filter(item => item.type === 'universityCategory')
      .map(item => ({ value: item.value, label: item.label }));
  }, []);

  // 从字典数据获取服务等级选项
  const serviceLevelOptions = useMemo(() => {
    return dictionaryData
      .filter(item => item.type === 'serviceLevel')
      .map(item => ({ value: item.value, label: item.label }));
  }, []);

  // 商机状态变更记录
  const [statusHistory, setStatusHistory] = useState<StatusHistory[]>([
    { id: 'sh_1', demandId: 'd_1', oldStatus: '有需求', newStatus: '有意向', changeTime: '2024-02-05T10:30:00', changer: '王销售' },
    { id: 'sh_2', demandId: 'd_2', oldStatus: '有意向', newStatus: '准合作', changeTime: '2024-02-10T14:20:00', changer: '王销售' },
    { id: 'sh_3', demandId: 'd_3', oldStatus: '有需求', newStatus: '有意向', changeTime: '2024-01-20T09:15:00', changer: '李销售' },
    { id: 'sh_4', demandId: 'd_3', oldStatus: '有意向', newStatus: '有风险', changeTime: '2024-02-15T16:45:00', changer: '李销售' },
    { id: 'sh_5', demandId: 'd_4', oldStatus: '有需求', newStatus: '有意向', changeTime: '2024-01-25T11:00:00', changer: '李销售' },
    { id: 'sh_6', demandId: 'd_4', oldStatus: '有意向', newStatus: '有风险', changeTime: '2024-02-08T10:30:00', changer: '李销售' },
    { id: 'sh_7', demandId: 'd_1', oldStatus: '有意向', newStatus: '准合作', changeTime: '2026-04-08T10:10:00', changer: '系统管理员' },
  ]);
  const [editingRecord, setEditingRecord] = useState<UniversityInfo | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<UniversityInfo | null>(null);
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);
  const [selectedCustomerForDemand, setSelectedCustomerForDemand] = useState<UniversityInfo | null>(null);
  const [presalesSelectedDemand, setPresalesSelectedDemand] = useState<Demand | null>(null);
  const [trialSelectedDemand, setTrialSelectedDemand] = useState<Demand | null>(null);
  const [form] = Form.useForm();
  const [followupForm] = Form.useForm();
  const [demandForm] = Form.useForm();
  const [presalesForm] = Form.useForm();
  const [demandEditForm] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchSales, setSearchSales] = useState<string | undefined>();
  const [customerType, setCustomerType] = useState<string>('高校');
  const [selectedMethod, setSelectedMethod] = useState<string>('拜访');
  const [isLocating, setIsLocating] = useState(false);
  const [presalesCustomer, setPresalesCustomer] = useState<string | undefined>();
  const [showBiddingFields, setShowBiddingFields] = useState(false);
  // 销售跟进时关联需求的状态
  const [followupHasDemand, setFollowupHasDemand] = useState(false);

  // 附件上传相关状态
  const [attachmentFileList, setAttachmentFileList] = useState<UploadFile[]>([]);
  // 图片上传相关状态
  const [imageFileList, setImageFileList] = useState<UploadFile[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>('');

  // 打卡相关状态
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInData, setCheckInData] = useState<{
    address?: string;
    time?: string;
    latitude?: number;
    longitude?: number;
    altitude?: number;
    accuracy?: number;
  }>({});

  // 需求级销售跟进相关状态
  const [demandFollowupHasDemand, setDemandFollowupHasDemand] = useState(false);
  const [demandFollowupAttachmentFileList, setDemandFollowupAttachmentFileList] = useState<UploadFile[]>([]);
  const [demandFollowupImageFileList, setDemandFollowupImageFileList] = useState<UploadFile[]>([]);

  // 图片预览处理函数
  const handleImagePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as any);
    }
    setPreviewImage(file.url || (file.preview as string));
    setPreviewVisible(true);
  };

  // 根据客户是否已合作自动判断经营类型
  const judgeManagementType = (universityName: string): string => {
    const customer = data.find(c => c.schoolName === universityName);
    if (customer?.cooperationStatus === '已合作') {
      return '渗透';
    }
    return '新拓';
  };

  // 合作形式变化处理
  const handleCooperationFormChange = (value: string) => {
    setShowBiddingFields(value === '招投标');
  };

  // 打开添加需求 - 重置状态
  const handleAddDemand = (record: UniversityInfo) => {
    setSelectedRecord(record);
    setShowBiddingFields(false);
    demandForm.resetFields();
    demandForm.setFieldsValue({
      universityName: record.schoolName,
      opportunityStatus: '有需求',
    });
    setDemandModalVisible(true);
  };

  // 外层添加需求 - 手动选择客户
  const handleOuterAddDemand = () => {
    setSelectedRecord(null);
    setShowBiddingFields(false);
    demandForm.resetFields();
    setDemandModalVisible(true);
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [result, poolResult, channelResult, demandResult, userResult] = await Promise.all([
        apiService.getUniversityInfos(),
        apiService.getUniversityPools(),
        apiService.getChannelPartners(),
        apiService.getDemands(),
        apiService.getUsers(),
      ]);
      setData(result);
      setPoolData(poolResult);
      setChannelPartners(channelResult);
      setDemandData(demandResult);
      setUserData(userResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    setCustomerType('高校');
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: UniversityInfo) => {
    setEditingRecord(record);
    setCustomerType(record.customerType || '高校');
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleView = (record: UniversityInfo) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  // 打开销售跟进
  const handleFollowup = (record: UniversityInfo) => {
    setSelectedRecord(record);
    const customerDemands = demandData.filter(d => d.universityName === record.schoolName);
    const selectedDemand = customerDemands.length === 1 ? customerDemands[0] : undefined;
    followupForm.resetFields();
    followupForm.setFieldsValue({
      followupType: selectedDemand?.id,
      universityName: record.schoolName,
      followupDate: dayjs(),
      opportunityStatus: selectedDemand?.opportunityStatus || '-',
    });
    // 重置附件、图片和打卡列表
    setAttachmentFileList([]);
    setImageFileList([]);
    setIsCheckedIn(false);
    setCheckInData({});
    setFollowupModalVisible(true);
    // 如果是拜访方式，默认选择
    setSelectedMethod('拜访');
  };

  // 外层销售跟进 - 手动选择客户
  const handleOuterFollowup = () => {
    setSelectedRecord(null);
    followupForm.resetFields();
    followupForm.setFieldsValue({
      followupMethod: '拜访',
      followupDate: dayjs(),
    });
    // 重置附件、图片和打卡列表
    setAttachmentFileList([]);
    setImageFileList([]);
    setIsCheckedIn(false);
    setCheckInData({});
    setSelectedMethod('拜访');
    setFollowupModalVisible(true);
  };

  // 外层申请售前
  const handleOuterPresales = () => {
    setSelectedRecord(null);
    setPresalesCustomer(undefined);
    setPresalesSelectedDemand(null);
    presalesForm.resetFields();
    presalesForm.setFieldsValue({ applyDate: dayjs() });
    setPresalesModalVisible(true);
  };

  // 从需求列表申请售前
  const handleDemandPresales = (record: UniversityInfo, demand: Demand) => {
    setSelectedRecord(record);
    setPresalesCustomer(record.schoolName);
    setPresalesSelectedDemand(demand);
    presalesForm.resetFields();
    presalesForm.setFieldsValue({
      applyDate: dayjs(),
      universityName: record.schoolName,
      demandId: demand.id,
    });
    setPresalesModalVisible(true);
  };

  // 查看需求详情
  const handleDemandDetail = (customer: UniversityInfo, demand: Demand, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setDemandDetailVisible(true);
  };

  // 编辑需求
  const handleDemandEdit = (customer: UniversityInfo, demand: Demand, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setShowBiddingFields(demand.cooperationForm === '招投标');
    demandEditForm.setFieldsValue(demand);
    setDemandEditVisible(true);
  };

  // 查看需求跟进记录
  const handleDemandFollowup = (customer: UniversityInfo, demand: Demand, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    demandFollowupForm.resetFields();
    demandFollowupForm.setFieldsValue({
      universityName: customer.schoolName,
      demandName: demand.cooperationProduct,
      followupDate: dayjs(),
      followupMethod: '拜访',
    });
    setDemandFollowupVisible(true);
  };

  // 商机状态变更处理（带确认提示）
  const handleDemandStatusChange = (customer: UniversityInfo, demand: Demand, oldStatus: string, newStatus: string) => {
    if (oldStatus === newStatus) return;

    // 如果原状态是成功，不允许修改
    if (oldStatus === '成功') {
      message.warning('商机已成功，不允许修改状态');
      return;
    }

    // 如果变更为成功，显示警告提示
    if (newStatus === '成功') {
      Modal.confirm({
        title: '确认将商机状态更新为"成功"？',
        content: (
          <div>
            <p style={{ color: '#faad14', fontWeight: 500 }}>⚠️ 重要提示：</p>
            <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
              <li>商机成功后将自动创建项目</li>
              <li>商机将不可再编辑</li>
              <li>商机状态将不可再修改</li>
            </ul>
          </div>
        ),
        okText: '确认成功',
        cancelText: '取消',
        onOk: () => {
          performDemandStatusChange(customer, demand, oldStatus, newStatus);
        },
      });
      return;
    }

    performDemandStatusChange(customer, demand, oldStatus, newStatus);
  };

  // 执行商机状态变更
  const performDemandStatusChange = (customer: UniversityInfo, demand: Demand, oldStatus: string, newStatus: string) => {
    // 记录状态变更历史
    const historyRecord: StatusHistory = {
      id: `sh_${Date.now()}`,
      demandId: demand.id,
      oldStatus,
      newStatus,
      changeTime: new Date().toISOString(),
      changer: CURRENT_USER_NAME,
    };
    setStatusHistory(prev => [historyRecord, ...prev]);

    // 更新数据
    setDemandData(prev => prev.map(d =>
      d.id === demand.id ? { ...d, opportunityStatus: newStatus } : d
    ));
    message.success(`商机状态已更新为：${newStatus}`);

    // 如果是成功状态，额外提示
    if (newStatus === '成功') {
      message.info('商机已成功，系统将自动创建项目');
    }
  };

  // 需求编辑提交
  const handleDemandEditSubmit = async () => {
    try {
      const values = await demandEditForm.validateFields();

      // 处理级联选择器的值 - Cascader返回数组，取最后一个元素作为产品名称
      const processedValues = { ...values };
      if (values.cooperationProduct && Array.isArray(values.cooperationProduct)) {
        processedValues.cooperationProduct = values.cooperationProduct[values.cooperationProduct.length - 1];
      }

      setDemandData(prev => prev.map(d =>
        d.id === selectedDemand?.id ? { ...d, ...processedValues } : d
      ));
      message.success('需求更新成功');
      setDemandEditVisible(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 需求跟进提交
  const handleDemandFollowupSubmit = async () => {
    try {
      const values = await demandFollowupForm.validateFields();
      const newRecord: FollowUpRecord = {
        id: `fr_${Date.now()}`,
        followUpTime: values.followupDate?.toISOString() || new Date().toISOString(),
        followUpType: values.followupMethod,
        followUpContent: values.followupContent,
        followUpPerson: CURRENT_USER_NAME,
        nextPlan: values.nextPlan,
      };
      setDemandData(prev => prev.map(d =>
        d.id === selectedDemand?.id
          ? { ...d, followUpRecords: [...(d.followUpRecords || []), newRecord] }
          : d
      ));
      message.success('跟进记录已保存');
      setDemandFollowupVisible(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 查看需求状态变更记录
  const handleDemandStatusHistory = (customer: UniversityInfo, demand: Demand, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setDemandStatusHistoryVisible(true);
  };

  // 申请试用
  const handleDemandTrial = (customer: UniversityInfo, demand: Demand, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomerForDemand(customer);
    setTrialSelectedDemand(demand);
    demandTrialForm.resetFields();
    demandTrialForm.setFieldsValue({
      applyDate: dayjs(),
      universityName: customer.schoolName,
      cooperationProduct: demand.cooperationProduct,
      projectType: '试用项目',
    });
    setDemandTrialVisible(true);
  };

  // 申请试用（简化版，用于内层表格）
  const handleDemandTrialClick = (customer: UniversityInfo, demand: Demand) => {
    setSelectedCustomerForDemand(customer);
    setTrialSelectedDemand(demand);
    demandTrialForm.resetFields();
    demandTrialForm.setFieldsValue({
      applyDate: dayjs(),
      universityName: customer.schoolName,
      cooperationProduct: demand.cooperationProduct,
      projectType: '试用项目',
    });
    setDemandTrialVisible(true);
  };

  // 申请试用提交
  const handleTrialSubmit = async () => {
    try {
      const values = await demandTrialForm.validateFields();
      message.success('试用项目申请已提交，将生成待立项项目');
      setDemandTrialVisible(false);
      setTrialSelectedDemand(null);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 需求级销售跟进（预填客户和需求，不可编辑）
  const handleDemandFollowupClick = (customer: UniversityInfo, demand: Demand) => {
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setDemandFollowupHasDemand(true);
    setDemandFollowupAttachmentFileList([]);
    setDemandFollowupImageFileList([]);
    demandFollowupForm.resetFields();
    demandFollowupForm.setFieldsValue({
      universityName: customer.schoolName,
      demandId: demand.id,
      demandName: demand.cooperationProduct,
      opportunityStatus: demand.opportunityStatus,
      followupMethod: '拜访',
      followupDate: dayjs(),
    });
    setDemandFollowupModalVisible(true);
  };

  // 需求级销售跟进提交（新）
  const handleDemandFollowupSubmitNew = async () => {
    try {
      const values = await demandFollowupForm.validateFields();
      message.success('跟进记录已保存');
      setDemandFollowupModalVisible(false);
      setSelectedCustomerForDemand(null);
      setSelectedDemand(null);
      setDemandFollowupHasDemand(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 需求详情（简化版）
  const handleDemandDetailClick = (customer: UniversityInfo, demand: Demand) => {
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setDemandDetailVisible(true);
  };

  // 编辑需求（简化版）
  const handleDemandEditClick = (customer: UniversityInfo, demand: Demand) => {
    // 如果商机已成功，不允许编辑
    if (demand.opportunityStatus === '成功') {
      message.warning('商机已成功，不允许编辑');
      return;
    }
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setShowBiddingFields(demand.cooperationForm === '招投标');
    demandEditForm.setFieldsValue(demand);
    setDemandEditVisible(true);
  };

  // 需求状态变更记录（简化版）
  const handleDemandStatusHistoryClick = (customer: UniversityInfo, demand: Demand) => {
    setSelectedCustomerForDemand(customer);
    setSelectedDemand(demand);
    setDemandStatusHistoryVisible(true);
  };

  // 移动端展开/收起需求列表
  const toggleDemands = (customerId: string) => {
    setDemandsExpanded(prev => {
      const newSet = new Set(prev);
      if (newSet.has(customerId)) {
        newSet.delete(customerId);
        // 收起时也重置"显示全部"状态
        setAllDemandsShown(prevAll => {
          const newAllSet = new Set(prevAll);
          newAllSet.delete(customerId);
          return newAllSet;
        });
      } else {
        newSet.add(customerId);
      }
      return newSet;
    });
  };

  // 移动端展开/收起全部需求
  const toggleShowAllDemands = (customerId: string) => {
    setAllDemandsShown(prev => {
      const newSet = new Set(prev);
      if (newSet.has(customerId)) {
        newSet.delete(customerId);
      } else {
        newSet.add(customerId);
      }
      return newSet;
    });
  };

  // 定位函数
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      message.error('浏览器不支持定位功能');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const now = dayjs();
        // 模拟地址（实际项目中需要调用地图逆地理编码API）
        const mockAddresses = [
          '北京市海淀区中关村大街1号北京大学',
          '上海市杨浦区邯郸路220号复旦大学',
          '杭州市西湖区余杭塘路866号浙江大学',
          '武汉市洪山区珞喻路1037号华中科技大学',
          '南京市栖霞区仙林大道163号南京大学',
        ];
        const randomAddress = mockAddresses[Math.floor(Math.random() * mockAddresses.length)];
        setCheckInData({
          address: randomAddress,
          time: now.format('YYYY-MM-DD HH:mm:ss'),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          altitude: position.coords.altitude || 0,
          accuracy: position.coords.accuracy,
        });
        setIsCheckedIn(true);
        setIsLocating(false);
        message.success('打卡成功');
      },
      (error) => {
        setIsLocating(false);
        message.error('打卡失败，请检查定位权限');
      }
    );
  };

  // 重新定位函数
  const handleReLocation = () => {
    setIsCheckedIn(false);
    setCheckInData({});
    handleGetLocation();
  };

  // 跟进方式变更
  const handleFollowupMethodChange = (value: string) => {
    setSelectedMethod(value);
  };

  // 销售跟进时关联需求变更
  const handleFollowupDemandChange = (value: string | undefined) => {
    setFollowupHasDemand(!!value);
    if (!value) {
      followupForm.setFieldsValue({ opportunityStatus: undefined, newOpportunityStatus: undefined });
    }
  };

  const handleSalesPersonChange = (salesPerson: string) => {
    const user = userData.find(u => u.name === salesPerson);
    if (user) {
      form.setFieldsValue({
        regionalManager: user.regionalManager,
        departmentHead: user.departmentHead,
      });
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = { ...values, customerType };
      if (editingRecord) {
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...submitData } : item));
        message.success('更新成功');
      } else {
        const newRecord = { ...submitData, id: `cust_${Date.now()}` };
        setData(prev => [...prev, newRecord as UniversityInfo]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 销售跟进提交
  const handleFollowupSubmit = async () => {
    try {
      const values = await followupForm.validateFields();
      message.success('跟进记录已保存');
      setFollowupModalVisible(false);
    } catch (error) {
      message.error('请填写完整信息');
    }
  };

  // 添加需求提交
  const handleDemandSubmit = async () => {
    try {
      const values = await demandForm.validateFields();
      const managementType = judgeManagementType(values.universityName);

      // 处理级联选择器的值 - Cascader返回数组，取最后一个元素作为产品名称
      const processedValues = { ...values };
      if (values.cooperationProduct && Array.isArray(values.cooperationProduct)) {
        processedValues.cooperationProduct = values.cooperationProduct[values.cooperationProduct.length - 1];
      }

      const newDemand: Demand = {
        id: `dmd_${Date.now()}`,
        demandNo: `XQ${Date.now()}`,
        universityName: values.universityName,
        cooperationProduct: processedValues.cooperationProduct,
        opportunityStatus: values.opportunityStatus,
        salesPerson: values.salesPerson,
        estimatedRevenue: values.estimatedRevenue,
        cooperationMode: values.cooperationMode,
        businessScale: values.businessScale,
        enrolledCount: values.enrolledCount,
        cooperationForm: values.cooperationForm,
        managementType,
        hasDemo: values.hasDemo,
        hasProposal: values.hasProposal,
        hasQuotation: values.hasQuotation,
        hasBiddingParam: values.hasBiddingParam,
        hasBiddingAgency: values.hasBiddingAgency,
        hasProcurementOffice: values.hasProcurementOffice,
        createTime: new Date().toISOString(),
        followUpRecords: [],
        presalesSupport: [],
      };
      setDemandData(prev => [...prev, newDemand]);
      message.success('需求添加成功');
      setDemandModalVisible(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 申请售前提交
  const handlePresalesSubmit = async () => {
    try {
      // 如果是从需求列表进入，客户和需求已预填
      if (presalesSelectedDemand) {
        const values = await presalesForm.validateFields();
        message.success('售前申请已提交');
        setPresalesModalVisible(false);
        setPresalesSelectedDemand(null);
      } else {
        const values = await presalesForm.validateFields();
        if (!values.universityName || !values.demandId) {
          message.error('请选择客户和需求');
          return;
        }
        message.success('售前申请已提交');
        setPresalesModalVisible(false);
      }
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName);
    const salesMatch = !searchSales || item.salesPerson === searchSales;
    return nameMatch && salesMatch;
  });

  const getActionMenu = (record: UniversityInfo): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: '查看详情',
      onClick: () => handleView(record),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: '编辑信息',
      onClick: () => handleEdit(record),
    },
    { type: 'divider' },
    {
      key: 'addDemand',
      icon: <FileTextOutlined />,
      label: '添加需求',
      onClick: () => handleAddDemand(record),
    },
    {
      key: 'followup',
      icon: <TeamOutlined />,
      label: '销售跟进',
      onClick: () => handleFollowup(record),
    },
  ];

  const columns = [
    { title: '客户名称', dataIndex: 'schoolName', key: 'schoolName', width: 180 },
    { title: '省份', dataIndex: 'province', key: 'province', width: 100 },
    {
      title: '渠道类型',
      dataIndex: 'channelType',
      key: 'channelType',
      width: 100,
      render: (value: string) => value || '-',
    },
    {
      title: '渠道名称',
      dataIndex: 'hasChannel',
      key: 'hasChannel',
      width: 150,
      render: (value: string) => value || '-',
    },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    {
      title: '合作状态',
      dataIndex: 'cooperationStatus',
      key: 'cooperationStatus',
      width: 100,
      render: (status: string) => (
        <Tag color={status === '已合作' ? 'green' : 'orange'}>{status}</Tag>
      ),
    },
    {
      title: '需求数量',
      key: 'demandCount',
      width: 80,
      render: (_: any, record: UniversityInfo) => {
        const count = demandData.filter(d => d.universityName === record.schoolName).length;
        return <Tag color="blue">{count}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: UniversityInfo) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          <Dropdown menu={{ items: getActionMenu(record), trigger: ['click'] }} placement="bottomRight">
            <Button type="text" size="small" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      ),
    },
  ];

  // 移动端更多按钮菜单
  const moreMenuItems: MenuProps['items'] = [
    {
      key: 'addDemand',
      icon: <FileTextOutlined />,
      label: '添加需求',
      onClick: handleOuterAddDemand,
    },
    {
      key: 'followup',
      icon: <TeamOutlined />,
      label: '销售跟进',
      onClick: handleOuterFollowup,
    },
    {
      key: 'presales',
      icon: <ShoppingOutlined />,
      label: '申请售前',
      onClick: handleOuterPresales,
    },
  ];

  // 需求状态标签颜色映射
  const getStatusTagColor = (status: string) => {
    const colorMap: Record<string, string> = {
      '有需求': 'orange',
      '有意向': 'blue',
      '准合作': 'cyan',
      '已合作': 'green',
      '有风险': 'red',
      '成功': 'green',
    };
    return colorMap[status] || 'default';
  };

  // 经营类型标签颜色
  const getManagementTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      '新拓': 'blue',
      '续约': 'green',
      '渗透': 'purple',
    };
    return colorMap[type] || 'default';
  };

  return (
    <PageContainer
      title="客户信息"
      subtitle="管理客户信息，整合需求、销售跟进等功能入口"
      action={
        <Row gutter={12} style={{ width: isMobile ? '100%' : 'auto', flexWrap: 'nowrap' }}>
          {[
            { icon: <UserAddOutlined />, title: '添加客户', onClick: handleAdd, color: '#1890ff', gradient: 'linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)' },
            { icon: <FileTextOutlined />, title: '添加需求', onClick: handleOuterAddDemand, color: '#722ed1', gradient: 'linear-gradient(135deg, #f9f0ff 0%, #d3adf7 100%)' },
            { icon: <TeamOutlined />, title: '销售跟进', onClick: handleOuterFollowup, color: '#fa8c16', gradient: 'linear-gradient(135deg, #fff7e6 0%, #ffd591 100%)' },
            { icon: <ShoppingOutlined />, title: '申请售前', onClick: handleOuterPresales, color: '#52c41a', gradient: 'linear-gradient(135deg, #f6ffed 0%, #b7eb8f 100%)' },
          ].map((item, index) => (
            <Col key={index}>
              <Card
                hoverable
                size="small"
                onClick={item.onClick}
                style={{
                  width: isMobile ? 72 : 90,
                  borderRadius: 10,
                  border: 'none',
                  background: item.gradient,
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
                styles={{
                  body: {
                    padding: isMobile ? '8px 4px' : '12px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }
                }}
              >
                <div style={{ fontSize: isMobile ? 22 : 26, color: item.color, marginBottom: 4 }}>
                  {item.icon}
                </div>
                <Text style={{ fontSize: isMobile ? 10 : 12, color: '#333', lineHeight: 1.2 }}>
                  {item.title}
                </Text>
              </Card>
            </Col>
          ))}
        </Row>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <Input
            placeholder="搜索客户名称"
            prefix={<SearchOutlined />}
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="按销售负责人筛选"
            allowClear
            style={{ width: '100%' }}
            value={searchSales}
            onChange={setSearchSales}
            options={userData.map(u => ({ value: u.name, label: u.name }))}
          />
        </Col>
      </Row>

      {/* 响应式布局：桌面端表格，移动端卡片列表 */}
      {isMobile ? (
        /* 移动端卡片列表视图 - 可展开的卡片 */
        <div>
          {filteredData.length === 0 ? (
            <Empty description="暂无客户数据" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredData.map((record) => {
                const customerDemands = demandData.filter(d => d.universityName === record.schoolName);
                const isExpanded = demandsExpanded.has(record.id);
                const showAll = allDemandsShown.has(record.id);

                // 需求阈值和展开逻辑
                const DEMAND_THRESHOLD = 3;
                const showExpandButton = customerDemands.length > DEMAND_THRESHOLD;
                const displayedDemands = showExpandButton && !showAll
                  ? customerDemands.slice(0, DEMAND_THRESHOLD)
                  : customerDemands;

                // 获取图标文字和颜色
                const getIconText = (productName: string) => productName?.charAt(0) || '?';
                const getIconColor = (index: number) => {
                  const colors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'];
                  return colors[index % colors.length];
                };

                return (
                  <div key={record.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {/* 客户卡片 - 学校层级 */}
                    <Card
                      size="small"
                      style={{
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        border: '1px solid #f0f0f0'
                      }}
                      bodyStyle={{ padding: 0 }}
                    >
                      {/* 学校头部 - 可点击展开/收起 */}
                      <div
                        onClick={() => toggleDemands(record.id)}
                        style={{
                          padding: '12px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <div>
                          <Text strong style={{ fontSize: 16, display: 'block' }}>{record.schoolName}</Text>
                          <Space size={4} style={{ marginTop: 4 }}>
                            <Tag color={record.cooperationStatus === '已合作' ? 'green' : 'orange'} style={{ marginRight: 0 }}>
                              {record.cooperationStatus}
                            </Tag>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {customerDemands.length}个需求 · {record.province}
                            </Text>
                          </Space>
                        </div>
                        <DownOutlined
                          style={{
                            fontSize: 16,
                            color: '#999',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.3s',
                          }}
                        />
                      </div>

                      {/* 全局操作栏 - 四个按钮并排 */}
                      <div style={{ padding: '0 8px 8px 8px', borderTop: '1px solid #f0f0f0' }}>
                        <Row gutter={[6, 6]} justify="space-between">
                          <Col span={11}>
                            <Button
                              icon={<EyeOutlined />}
                              onClick={(e) => { e.stopPropagation(); handleView(record); }}
                              style={{ width: '100%', height: 32, fontSize: 11 }}
                            >
                              详情
                            </Button>
                          </Col>
                          <Col span={11}>
                            <Button
                              icon={<EditOutlined />}
                              onClick={(e) => { e.stopPropagation(); handleEdit(record); }}
                              style={{ width: '100%', height: 32, fontSize: 11 }}
                            >
                              编辑
                            </Button>
                          </Col>
                          <Col span={11}>
                            <Button
                              type="primary"
                              icon={<PlusOutlined />}
                              onClick={(e) => { e.stopPropagation(); handleAddDemand(record); }}
                              style={{ width: '100%', height: 32, fontSize: 11 }}
                            >
                              需求
                            </Button>
                          </Col>
                          <Col span={11}>
                            <Button
                              icon={<TeamOutlined />}
                              onClick={(e) => { e.stopPropagation(); handleFollowup(record); }}
                              style={{ width: '100%', height: 32, fontSize: 11 }}
                            >
                              跟进
                            </Button>
                          </Col>
                        </Row>
                      </div>

                      {/* 展开的需求列表 */}
                      {isExpanded && customerDemands.length > 0 && (
                        <div style={{ borderTop: '1px solid #f0f0f0', padding: 8 }}>
                          {displayedDemands.map((demand, index) => (
                            <div
                              key={demand.id}
                              style={{
                                background: '#fafafa',
                                borderRadius: 8,
                                padding: 12,
                                marginBottom: 8,
                              }}
                            >
                              {/* 需求信息区域 */}
                              <Row gutter={[10, 6]} align="middle">
                                <Col>
                                  <div
                                    style={{
                                      width: 36,
                                      height: 36,
                                      borderRadius: 8,
                                      background: getIconColor(index),
                                      color: '#fff',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontWeight: 'bold',
                                      fontSize: 16,
                                    }}
                                  >
                                    {getIconText(demand.cooperationProduct)}
                                  </div>
                                </Col>
                                <Col flex="auto">
                                  <Text strong style={{ fontSize: 14 }}>{demand.cooperationProduct || '未指定产品'}</Text>
                                  <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                                    预估 {demand.estimatedRevenue ? `${demand.estimatedRevenue}万` : '-'}
                                  </Text>
                                </Col>
                                <Col>
                                  <Space direction="vertical" size={2} align="end">
                                    <Tag color={getManagementTypeColor(demand.managementType)} style={{ marginRight: 0, fontSize: 11 }}>
                                      {demand.managementType || '-'}
                                    </Tag>
                                    {demand.opportunityStatus === '成功' ? (
                                      <Tag color="green" style={{ marginRight: 0, fontSize: 11 }}>
                                        已成功
                                      </Tag>
                                    ) : (
                                      <Select
                                        size="small"
                                        value={demand.opportunityStatus}
                                        style={{ width: 80, marginRight: 0 }}
                                        onClick={(e) => e.stopPropagation()}
                                        onChange={(value) => handleDemandStatusChange(record, demand, demand.opportunityStatus, value)}
                                        options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))}
                                      />
                                    )}
                                  </Space>
                                </Col>
                              </Row>

                              {/* 虚线分隔 */}
                              <Divider style={{ borderStyle: 'dashed', borderColor: '#d9d9d9', margin: '10px 0' }} />

                              {/* 操作按钮 - 三个固定按钮 */}
                              {demand.opportunityStatus === '成功' ? (
                                <Button
                                  icon={<EyeOutlined />}
                                  onClick={() => handleDemandDetailClick(record, demand)}
                                  style={{ width: '100%', height: 36, borderRadius: 6, borderColor: '#d9d9d9' }}
                                >
                                  查看详情
                                </Button>
                              ) : (
                                <Space style={{ width: '100%' }} size={6}>
                                  <Button
                                    type="primary"
                                    icon={<ShoppingOutlined />}
                                    onClick={() => handleDemandPresales(record, demand)}
                                    style={{ flex: 1, height: 34, borderRadius: 6 }}
                                  >
                                    申请售前
                                  </Button>
                                  <Button
                                    icon={<PlayCircleOutlined />}
                                    onClick={() => handleDemandTrialClick(record, demand)}
                                    style={{ flex: 1, height: 34, borderRadius: 6 }}
                                  >
                                    试用
                                  </Button>
                                  <Button
                                    icon={<TeamOutlined />}
                                    onClick={() => handleDemandFollowupClick(record, demand)}
                                    style={{ flex: 1, height: 34, borderRadius: 6 }}
                                  >
                                    跟进
                                  </Button>
                                </Space>
                              )}
                            </div>
                          ))}

                          {/* 展开/收起更多需求按钮 */}
                          {showExpandButton && (
                            <Button
                              type="text"
                              icon={isExpanded ? <UpOutlined /> : <DownOutlined />}
                              onClick={() => toggleShowAllDemands(record.id)}
                              style={{
                                width: '100%',
                                height: 36,
                                borderRadius: 6,
                                border: '1px dashed #1890ff',
                                color: '#1890ff',
                                background: '#e6f7ff',
                              }}
                            >
                              {showAll ? '收起' : `展开全部需求 (${customerDemands.length})`}
                            </Button>
                          )}
                        </div>
                      )}

                      {/* 未展开时显示提示 */}
                      {!isExpanded && (
                        <div
                          onClick={() => toggleDemands(record.id)}
                          style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            borderTop: '1px solid #f0f0f0',
                            color: '#1890ff',
                            fontSize: 12,
                            cursor: 'pointer',
                          }}
                        >
                          点击查看需求列表
                        </div>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* 桌面端表格视图 */
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
          expandable={{
            expandedRowRender: (record) => {
              const customerDemands = demandData.filter(d => d.universityName === record.schoolName);
              return (
                <Card size="small" title={`${record.schoolName} 的需求列表 (${customerDemands.length})`}>
                  {customerDemands.length > 0 ? (
                    <Table
                      size="small"
                      dataSource={customerDemands}
                      rowKey="id"
                      pagination={false}
                      columns={[
                        { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct', width: 120 },
                        {
                          title: '经营类型',
                          dataIndex: 'managementType',
                          key: 'managementType',
                          width: 80,
                          render: (type: string) => (
                            <Tag color={type === '新拓' ? 'blue' : type === '续约' ? 'green' : 'purple'}>{type || '-'}</Tag>
                          ),
                        },
                        {
                          title: '商机状态',
                          dataIndex: 'opportunityStatus',
                          key: 'opportunityStatus',
                          width: 120,
                          render: (status: string, demand: Demand) => (
                            <Select
                              value={status}
                              size="small"
                              style={{ width: '100%' }}
                              disabled={status === '成功'}
                              placeholder={status === '成功' ? '已成功' : '选择状态'}
                              onChange={(value) => handleDemandStatusChange(record, demand, status, value)}
                              options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))}
                            />
                          ),
                        },
                        { title: '预估收入', dataIndex: 'estimatedRevenue', key: 'estimatedRevenue', width: 100, render: (val: number) => val ? `${val}万` : '-' },
                        { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
                        { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 100, render: (time: string) => time ? dayjs(time).format('YYYY-MM-DD') : '-' },
                        {
                          title: '操作',
                          key: 'demandAction',
                          width: 380,
                          render: (_: any, demand: Demand) => {
                            const isSuccess = demand.opportunityStatus === '成功';
                            return (
                              <Space size="small">
                                {isSuccess ? (
                                  <>
                                    <Tag color="green">已成功</Tag>
                                    <Tooltip title="查看详情">
                                      <Button type="link" size="small" icon={<EyeOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandDetailClick(record, demand); }} />
                                    </Tooltip>
                                  </>
                                ) : (
                                  <>
                                    <Button type="link" size="small" icon={<ShoppingOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandPresales(record, demand); }} title="申请售前">
                                      申请售前
                                    </Button>
                                    <Button type="link" size="small" icon={<TeamOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandFollowupClick(record, demand); }} title="销售跟进">
                                      销售跟进
                                    </Button>
                                    <Button type="link" size="small" icon={<PlayCircleOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandTrialClick(record, demand); }} title="申请试用">
                                      申请试用
                                    </Button>
                                    <Button type="link" size="small" icon={<ClockCircleOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandStatusHistoryClick(record, demand); }} title="状态变更记录" />
                                    <Button type="link" size="small" icon={<EyeOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandDetailClick(record, demand); }} title="详情" />
                                    <Button type="link" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleDemandEditClick(record, demand); }} title="编辑" />
                                  </>
                                )}
                              </Space>
                            );
                          },
                        },
                      ]}
                    />
                  ) : (
                    <Text type="secondary">暂无需求</Text>
                  )}
                </Card>
              );
            },
            expandRowByClick: true,
          }}
        />
      )}

      {/* 客户需求列表弹窗 - 新设计：嵌套卡片+虚线分隔 */}
      <Modal
        title={selectedCustomerForDemands ? `${selectedCustomerForDemands.schoolName} - 需求列表` : '需求列表'}
        open={customerDemandsVisible}
        onCancel={() => {
          setCustomerDemandsVisible(false);
          setDemandsExpanded({});
        }}
        footer={null}
        width={isMobile ? '95%' : 800}
        styles={{ body: { padding: isMobile ? 8 : 16 } }}
      >
        {selectedCustomerForDemands && (
          <div>
            {(() => {
              const customerDemands = demandData.filter(d => d.universityName === selectedCustomerForDemands.schoolName);
              if (customerDemands.length === 0) {
                return <Empty description="暂无需求数据" />;
              }

              // 需求数量阈值
              const DEMAND_THRESHOLD = 3;
              const showExpandButton = customerDemands.length > DEMAND_THRESHOLD;

              // 根据展开状态决定显示哪些需求
              const isExpanded = demandsExpanded[selectedCustomerForDemands.schoolName] || false;
              const displayedDemands = showExpandButton && !isExpanded
                ? customerDemands.slice(0, DEMAND_THRESHOLD)
                : customerDemands;

              // 获取产品名称首字作为图标文字
              const getIconText = (productName: string) => {
                return productName ? productName.charAt(0) : '?';
              };

              // 获取图标背景色
              const getIconColor = (index: number) => {
                const colors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'];
                return colors[index % colors.length];
              };

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {/* 需求卡片列表 */}
                  {displayedDemands.map((demand, index) => (
                    <div
                      key={demand.id}
                      style={{
                        background: '#fafafa',
                        borderRadius: 10,
                        border: '1px solid #e8e8e8',
                        padding: isMobile ? 12 : 16,
                        position: 'relative',
                      }}
                    >
                      {/* 信息区域 */}
                      <div style={{ marginBottom: 12 }}>
                        <Row gutter={[12, 8]} align="middle">
                          {/* 产品图标 */}
                          <Col>
                            <div
                              style={{
                                width: 36,
                                height: 36,
                                borderRadius: 8,
                                background: getIconColor(index),
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                fontSize: 16,
                              }}
                            >
                              {getIconText(demand.cooperationProduct)}
                            </div>
                          </Col>
                          {/* 产品名称和标签 */}
                          <Col flex="auto">
                            <Space direction="vertical" size={2}>
                              <Text strong style={{ fontSize: 15 }}>{demand.cooperationProduct || '未指定产品'}</Text>
                              <Space size={4}>
                                <Tag color={getManagementTypeColor(demand.managementType)} style={{ marginRight: 0 }}>
                                  {demand.managementType || '-'}
                                </Tag>
                                <Tag color={getStatusTagColor(demand.opportunityStatus)} style={{ marginRight: 0 }}>
                                  {demand.opportunityStatus}
                                </Tag>
                              </Space>
                            </Space>
                          </Col>
                          {/* 金额 */}
                          <Col>
                            <Text strong style={{ color: '#52c41a', fontSize: 16 }}>
                              {demand.estimatedRevenue ? `${demand.estimatedRevenue}万` : '-'}
                            </Text>
                          </Col>
                        </Row>
                      </div>

                      {/* 虚线分隔 */}
                      <Divider style={{ borderStyle: 'dashed', borderColor: '#d9d9d9', margin: '8px 0' }} />

                      {/* 操作区域 */}
                      <div>
                        {demand.opportunityStatus === '成功' ? (
                          // 已成功状态：只显示查看详情
                          <Button
                            icon={<EyeOutlined />}
                            onClick={() => { setCustomerDemandsVisible(false); handleDemandDetailClick(selectedCustomerForDemands, demand); }}
                            style={{ width: '100%', height: 36, borderRadius: 6, borderColor: '#d9d9d9' }}
                          >
                            查看详情
                          </Button>
                        ) : (
                          // 正常状态：显示所有操作按钮
                          <Space wrap size={[6, 6]}>
                            {/* 申请售前 - 蓝色实心（高频核心操作） */}
                            <Button
                              type="primary"
                              icon={<ShoppingOutlined />}
                              onClick={() => { setCustomerDemandsVisible(false); handleDemandPresales(selectedCustomerForDemands, demand); }}
                              style={{ height: 36, borderRadius: 6 }}
                            >
                              申请售前
                            </Button>
                            {/* 销售跟进 - 白色背景（次高频） */}
                            <Button
                              icon={<TeamOutlined />}
                              onClick={() => { setCustomerDemandsVisible(false); handleDemandFollowupClick(selectedCustomerForDemands, demand); }}
                              style={{ height: 36, borderRadius: 6 }}
                            >
                              销售跟进
                            </Button>
                            {/* 申请试用 - 白色边框（次高频） */}
                            <Button
                              icon={<PlayCircleOutlined />}
                              onClick={() => { setCustomerDemandsVisible(false); handleDemandTrialClick(selectedCustomerForDemands, demand); }}
                              style={{ height: 36, borderRadius: 6 }}
                            >
                              申请试用
                            </Button>
                            {/* 状态记录 - 灰色幽灵（低频） */}
                            <Button
                              icon={<ClockCircleOutlined />}
                              onClick={() => { setCustomerDemandsVisible(false); handleDemandStatusHistoryClick(selectedCustomerForDemands, demand); }}
                              style={{ height: 36, borderRadius: 6, borderColor: '#d9d9d9' }}
                            >
                              状态记录
                            </Button>
                            {/* 编辑 - 灰色幽灵（低频） */}
                            <Button
                              icon={<EditOutlined />}
                              onClick={() => { setCustomerDemandsVisible(false); handleDemandEditClick(selectedCustomerForDemands, demand); }}
                              style={{ height: 36, borderRadius: 6, borderColor: '#d9d9d9' }}
                            >
                              编辑
                            </Button>
                          </Space>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* 展开/收起按钮 */}
                  {showExpandButton && (
                    <Button
                      type="text"
                      icon={isExpanded ? <UnorderedListOutlined /> : <UnorderedListOutlined />}
                      onClick={() => setDemandsExpanded(prev => ({
                        ...prev,
                        [selectedCustomerForDemands.schoolName]: !prev[selectedCustomerForDemands.schoolName]
                      }))}
                      style={{
                        width: '100%',
                        height: 40,
                        borderRadius: 8,
                        border: '1px dashed #1890ff',
                        color: '#1890ff',
                        background: '#e6f7ff',
                      }}
                    >
                      {isExpanded ? '收起需求列表' : `展开全部需求 (${customerDemands.length})`}
                    </Button>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="客户详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
          <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => { setDetailVisible(false); handleEdit(selectedRecord!); }}>编辑</Button>,
        ]}
        width={900}
      >
        {selectedRecord && (
          <div>
            <Title level={5}>基本信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>客户ID：</Text>{selectedRecord.customerId || '-'}</Col>
                <Col span={8}><Text strong>客户名称：</Text>{selectedRecord.customerName || selectedRecord.schoolName}</Col>
                <Col span={8}><Text strong>客户类型：</Text>{selectedRecord.customerType}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>合作状态：</Text><Tag color={selectedRecord.cooperationStatus === '已合作' ? 'green' : 'orange'}>{selectedRecord.cooperationStatus}</Tag></Col>
                <Col span={8}><Text strong>学校标识码：</Text>{selectedRecord.schoolCode || '-'}</Col>
                <Col span={8}><Text strong>省份/城市：</Text>{selectedRecord.province} {selectedRecord.city}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>办学层次：</Text>{selectedRecord.educationLevel || '-'}</Col>
                <Col span={8}><Text strong>学校属性：</Text>{selectedRecord.schoolType || '-'}</Col>
                <Col span={8}><Text strong>院校分类：</Text>{selectedRecord.category || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>二级部门：</Text>{selectedRecord.secondaryDepartment || '-'}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>渠道信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>渠道类型：</Text>{selectedRecord.channelType || '-'}</Col>
                <Col span={12}><Text strong>渠道名称：</Text>{selectedRecord.hasChannel || '-'}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>销售信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
                <Col span={8}><Text strong>大区经理：</Text>{selectedRecord.regionalManager || '-'}</Col>
                <Col span={8}><Text strong>部门长：</Text>{selectedRecord.departmentHead || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={24}>
                  <Text strong>协助跟进人：</Text>
                  {selectedRecord.assistants && selectedRecord.assistants.length > 0
                    ? selectedRecord.assistants.map((a: string) => <Tag key={a} color="blue">{a}</Tag>)
                    : '无'}
                </Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>服务信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>客户服务等级：</Text>{selectedRecord.serviceLevel || '-'}</Col>
                <Col span={8}><Text strong>运维经理：</Text>{selectedRecord.operationsManager || '-'}</Col>
                <Col span={8}><Text strong>售后经理：</Text>{selectedRecord.afterSalesManager || '-'}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>跟进情况</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>会议邀约记录：</Text>{selectedRecord.conferenceInviteRecord || '-'}</Col>
                <Col span={12}><Text strong>参会记录：</Text>{selectedRecord.attendanceRecord || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={6}>
                  <Checkbox checked={!!selectedRecord.isInCommittee} disabled>加入专委会</Checkbox>
                </Col>
                <Col span={6}>
                  <Checkbox checked={!!selectedRecord.participatedInCaseCollection} disabled>参加案例征集</Checkbox>
                </Col>
                <Col span={6}>
                  <Checkbox checked={!!selectedRecord.contactedLeadership} disabled>接触领导</Checkbox>
                </Col>
                <Col span={6}>
                  <Checkbox checked={!!selectedRecord.visitedCompany} disabled>考察公司</Checkbox>
                </Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={6}>
                  <Checkbox checked={!!selectedRecord.visitedPartnerSchool} disabled>考察合作单位</Checkbox>
                </Col>
              </Row>
            </Card>
          </div>
        )}
      </Modal>

      {/* 添加/编辑客户 */}
      <Modal
        title={editingRecord ? '编辑客户' : '添加客户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={900}
      >
        <Form form={form} layout="vertical">
          <Divider>基本信息</Divider>
          {!editingRecord && (
            <Form.Item label="客户类型">
              <Radio.Group value={customerType} onChange={e => setCustomerType(e.target.value)}>
                <Radio.Button value="高校">高校</Radio.Button>
                <Radio.Button value="政府">政府</Radio.Button>
                <Radio.Button value="企业">企业</Radio.Button>
              </Radio.Group>
            </Form.Item>
          )}

          {customerType === '高校' && (
            <>
              {/* 第一行：选择高校（必选） */}
              <Row gutter={[16, 8]}>
                <Col xs={24} sm={12} md={16}>
                  <Form.Item name="schoolName" label="选择高校（从公海池选择）" rules={[{ required: true, message: '请选择高校' }]}>
                    <Select
                      showSearch
                      placeholder="输入搜索高校名称"
                      filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                      options={poolData.map(u => ({ value: u.schoolName, label: `${u.schoolName} (${u.schoolCode})` }))}
                      onChange={(value) => {
                        const selected = poolData.find(u => u.schoolName === value);
                        if (selected) {
                          form.setFieldsValue({
                            schoolCode: selected.schoolCode,
                            province: selected.province,
                            city: selected.city,
                            educationLevel: selected.educationLevel,
                            schoolType: selected.schoolType,
                            category: selected.category,
                            // 自动填入客户名称
                            customerName: selected.schoolName,
                            // 自动生成客户ID
                            customerId: `C${Date.now().toString().slice(-8)}`,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="schoolCode" label="学校标识码">
                    <Input disabled placeholder="选择高校后自动填充" />
                  </Form.Item>
                </Col>
              </Row>

              {/* 第二行：高校带出的基本信息 */}
              <Row gutter={[16, 8]}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="province" label="省份"><Input disabled /></Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="city" label="城市"><Input disabled /></Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="secondaryDepartment" label="二级部门">
                    <Select showSearch placeholder="选择或输入" allowClear options={SECONDARY_DEPARTMENTS.map(d => ({ value: d, label: d }))} />
                  </Form.Item>
                </Col>
              </Row>

              {/* 第三行：办学层次、学校属性、院校分类 */}
              <Row gutter={[16, 8]}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="educationLevel" label="办学层次"><Input disabled /></Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="schoolType" label="学校属性"><Input disabled /></Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="category" label="院校分类">
                    <Select
                      showSearch
                      placeholder="选择院校分类"
                      allowClear
                      options={universityCategoryOptions}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {/* 第四行：客户名称和客户ID */}
              <Row gutter={[16, 8]}>
                <Col xs={24} sm={12} md={12}>
                  <Form.Item name="customerName" label="客户名称" rules={[{ required: true, message: '请输入客户名称' }]}>
                    <Input placeholder="选择高校后自动填入，可修改" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12}>
                  <Form.Item name="customerId" label="客户ID" rules={[{ required: true, message: '请输入客户ID' }]}>
                    <Input placeholder="自动生成，支持修改" />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          {(customerType === '政府' || customerType === '企业') && (
            <>
              {/* 政府/企业：第一行：名称和省份 */}
              <Row gutter={[16, 8]}>
                <Col xs={24} sm={12} md={12}>
                  <Form.Item name="schoolName" label={customerType === '政府' ? '政府名称' : '企业名称'} rules={[{ required: true }]}>
                    <Input placeholder="请输入" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12}>
                  <Form.Item name="province" label="省份"><Input placeholder="请输入" /></Form.Item>
                </Col>
              </Row>
              {/* 第二行：客户名称和客户ID */}
              <Row gutter={[16, 8]}>
                <Col xs={24} sm={12} md={12}>
                  <Form.Item name="customerName" label="客户名称" rules={[{ required: true, message: '请输入客户名称' }]}>
                    <Input placeholder="请输入客户名称" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12}>
                  <Form.Item name="customerId" label="客户ID" rules={[{ required: true, message: '请输入客户ID' }]}>
                    <Input placeholder="自动生成，支持修改" />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <Divider>渠道信息</Divider>
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="channelType" label="渠道类型" initialValue="无渠道">
                <Select
                  placeholder="请选择渠道类型"
                  options={CHANNEL_TYPES.map(t => ({ value: t, label: t }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="hasChannel" label="渠道伙伴">
                <Select
                  showSearch
                  placeholder="从渠道档案中选择已合作的渠道伙伴"
                  allowClear
                  options={channelPartners
                    .filter(c => c.cooperationStatus === '已合作')
                    .map(c => ({ value: c.channelName, label: `${c.channelName} (${c.channelType})` }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>销售信息</Divider>
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                <TreeSelect
                  showSearch
                  treeNodeFilterProp="title"
                  placeholder="选择销售负责人"
                  treeData={userTreeData}
                  onChange={handleSalesPersonChange}
                  treeDefaultExpandAll
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="regionalManager" label="大区经理"><Input disabled placeholder="根据销售负责人自动带出" /></Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="departmentHead" label="部门长"><Input disabled placeholder="根据销售负责人自动带出" /></Form.Item>
            </Col>
          </Row>
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={12} md={12}>
              <Form.Item name="assistants" label="协助跟进人">
                <Select
                  mode="multiple"
                  placeholder="选择协助跟进人"
                  allowClear
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  options={channelPartners
                    .filter(c => c.cooperationStatus === '已合作')
                    .map(c => ({ value: c.contactPerson, label: `${c.contactPerson} (${c.channelName})` }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12}>
              <Form.Item name="cooperationStatus" label="合作状态" initialValue="未合作">
                <Select options={[{ value: '已合作', label: '已合作' }, { value: '未合作', label: '未合作' }]} />
              </Form.Item>
            </Col>
          </Row>

          <Divider>服务信息</Divider>
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="serviceLevel" label="客户服务等级">
                <Select
                  placeholder="选择服务等级"
                  allowClear
                  options={serviceLevelOptions}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="operationsManager" label="运维经理">
                <TreeSelect
                  showSearch
                  treeNodeFilterProp="title"
                  placeholder="选择运维经理"
                  treeData={userTreeData}
                  treeDefaultExpandAll
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="afterSalesManager" label="售后经理">
                <TreeSelect
                  showSearch
                  treeNodeFilterProp="title"
                  placeholder="选择售后经理"
                  treeData={userTreeData}
                  treeDefaultExpandAll
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>跟进情况</Divider>
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="conferenceInviteRecord" label="会议邀约记录">
                <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 12 : 6 }} placeholder="请输入会议邀约记录" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="attendanceRecord" label="参会记录">
                <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 12 : 6 }} placeholder="请输入参会记录" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="跟进标记">
            <Row gutter={[12, 12]}>
              <Col span={isMobile ? 12 : 6}>
                <Form.Item name="isInCommittee" valuePropName="checked" noStyle>
                  <Space>
                    <Switch size="small" />
                    <span style={{ fontSize: 13 }}>加入专委会</span>
                  </Space>
                </Form.Item>
              </Col>
              <Col span={isMobile ? 12 : 6}>
                <Form.Item name="participatedInCaseCollection" valuePropName="checked" noStyle>
                  <Space>
                    <Switch size="small" />
                    <span style={{ fontSize: 13 }}>参加案例征集</span>
                  </Space>
                </Form.Item>
              </Col>
              <Col span={isMobile ? 12 : 6}>
                <Form.Item name="contactedLeadership" valuePropName="checked" noStyle>
                  <Space>
                    <Switch size="small" />
                    <span style={{ fontSize: 13 }}>接触领导</span>
                  </Space>
                </Form.Item>
              </Col>
              <Col span={isMobile ? 12 : 6}>
                <Form.Item name="visitedCompany" valuePropName="checked" noStyle>
                  <Space>
                    <Switch size="small" />
                    <span style={{ fontSize: 13 }}>考察公司</span>
                  </Space>
                </Form.Item>
              </Col>
              <Col span={isMobile ? 12 : 6}>
                <Form.Item name="visitedPartnerSchool" valuePropName="checked" noStyle>
                  <Space>
                    <Switch size="small" />
                    <span style={{ fontSize: 13 }}>考察合作单位</span>
                  </Space>
                </Form.Item>
              </Col>
            </Row>
          </Form.Item>

          <Form.Item name="customerType" hidden><Input /></Form.Item>
        </Form>
      </Modal>

      {/* 销售跟进弹窗 - 响应式布局 */}
      <Modal
        title="销售跟进"
        open={followupModalVisible}
        onOk={handleFollowupSubmit}
        onCancel={() => { setFollowupModalVisible(false); setFollowupHasDemand(false); }}
        width={isMobile ? '95%' : 700}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={followupForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
          {/* 基础信息卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #1890ff' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
                  {selectedRecord ? (
                    <Input disabled value={selectedRecord.schoolName} style={{ borderRadius: 20 }} />
                  ) : (
                    <Select
                      showSearch
                      placeholder="请选择客户"
                      style={{ borderRadius: 20 }}
                      filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                      options={data.map(c => ({ value: c.schoolName, label: c.schoolName }))}
                    />
                  )}
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="demandId" label="关联需求">
                  <Select
                    placeholder="选择需求（可选）"
                    allowClear
                    onChange={handleFollowupDemandChange}
                    style={{ borderRadius: 20 }}
                    options={demandData.map(d => ({ value: d.id, label: `${d.demandNo || d.id} - ${d.cooperationProduct}` }))}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupMethod" label="跟进方式" rules={[{ required: true }]}>
                  <Select options={FOLLOWUP_METHODS} onChange={handleFollowupMethodChange} style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupDate" label="跟进日期" rules={[{ required: true, message: '请选择跟进日期' }]}>
                  <DatePicker style={{ width: '100%', borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 拜访打卡卡片 - 移动端优化 */}
          {selectedMethod === '拜访' && (
            <Card
              size="small"
              style={{
                marginBottom: 16,
                borderRadius: 12,
                borderLeft: '3px solid #1890ff',
                overflow: 'hidden',
              }}
              styles={{ body: { padding: 0 } }}
            >
              {/* 卡片头部 - 带蓝色强调条 */}
              <div style={{
                padding: isMobile ? '10px 12px' : '12px 16px',
                borderBottom: '1px solid #e8e8e8',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: isMobile ? '#f0f7ff' : undefined,
              }}>
                <Space>
                  <EnvironmentOutlined style={{ color: '#1890ff' }} />
                  <Text strong style={{ fontSize: isMobile ? 13 : 14 }}>拜访打卡</Text>
                </Space>
                <Tag color={isCheckedIn ? 'success' : 'default'} style={{ borderRadius: 12 }}>
                  {isCheckedIn ? '已打卡' : '未打卡'}
                </Tag>
              </div>

              {/* 未打卡状态 - 移动端优化布局 */}
              {!isCheckedIn && !isLocating && (
                <div style={{ padding: isMobile ? 12 : 16 }}>
                  <div style={{
                    border: '1px dashed #1890ff',
                    borderRadius: 12,
                    padding: isMobile ? 16 : 16,
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    alignItems: 'center',
                    gap: 12,
                    background: '#f0f7ff',
                  }}>
                    <div style={{
                      width: isMobile ? 48 : 44,
                      height: isMobile ? 48 : 44,
                      borderRadius: '50%',
                      background: '#e6f7ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <EnvironmentFilled style={{ fontSize: 22, color: '#1890ff' }} />
                    </div>
                    <div style={{ flex: 1, textAlign: isMobile ? 'center' : 'left' }}>
                      <Text style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>点击下方按钮进行打卡</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>将自动获取GPS坐标与详细地址</Text>
                    </div>
                    <Button
                      type="primary"
                      icon={<AimOutlined />}
                      onClick={handleGetLocation}
                      size={isMobile ? 'large' : 'middle'}
                      style={{
                        borderRadius: 20,
                        height: isMobile ? 44 : undefined,
                        minWidth: isMobile ? '100%' : 100,
                      }}
                    >
                      {isMobile ? '立即打卡' : '打卡'}
                    </Button>
                  </div>
                </div>
              )}

              {/* 定位中状态 */}
              {isLocating && (
                <div style={{ padding: isMobile ? 20 : 24, textAlign: 'center' }}>
                  <div style={{
                    width: isMobile ? 56 : 48,
                    height: isMobile ? 56 : 48,
                    borderRadius: '50%',
                    background: '#e6f7ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px',
                    animation: 'pulse 1.5s infinite',
                  }}>
                    <AimOutlined style={{ fontSize: 26, color: '#1890ff' }} />
                  </div>
                  <Text style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>正在定位中...</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>请稍候，正在获取您的位置</Text>
                </div>
              )}

              {/* 已打卡状态 */}
              {isCheckedIn && !isLocating && (
                <div style={{ padding: isMobile ? 12 : 16 }}>
                  {/* 成功状态头部 */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    marginBottom: 12,
                    padding: isMobile ? 10 : 12,
                    background: '#f6ffed',
                    borderRadius: 10,
                    border: '1px solid #b7eb8f',
                  }}>
                    <CheckCircleFilled style={{ fontSize: isMobile ? 28 : 32, color: '#52c41a', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Text strong style={{ fontSize: 15 }}>打卡成功</Text>
                        {checkInData.accuracy && (
                          <Tag color="blue" style={{ fontSize: 10, borderRadius: 8 }}>精度 ±{checkInData.accuracy.toFixed(0)}m</Tag>
                        )}
                      </div>
                      <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                        <EnvironmentOutlined style={{ marginRight: 4 }} />
                        {checkInData.address}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>
                        <ClockCircleOutlined style={{ marginRight: 4 }} />
                        {checkInData.time}
                      </Text>
                    </div>
                  </div>

                  {/* 经纬度信息网格 - 移动端优化为2列 */}
                  <Row gutter={[8, 8]} style={{ marginBottom: 12 }}>
                    <Col xs={12}>
                      <div style={{
                        background: '#fafafa',
                        borderRadius: 8,
                        padding: 10,
                        textAlign: 'center',
                        border: '1px solid #f0f0f0',
                      }}>
                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>纬度</Text>
                        <Text strong style={{ fontSize: 13 }}>
                          {checkInData.latitude?.toFixed(6) || '-'}
                        </Text>
                      </div>
                    </Col>
                    <Col xs={12}>
                      <div style={{
                        background: '#fafafa',
                        borderRadius: 8,
                        padding: 10,
                        textAlign: 'center',
                        border: '1px solid #f0f0f0',
                      }}>
                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>经度</Text>
                        <Text strong style={{ fontSize: 13 }}>
                          {checkInData.longitude?.toFixed(6) || '-'}
                        </Text>
                      </div>
                    </Col>
                    <Col xs={12}>
                      <div style={{
                        background: '#fafafa',
                        borderRadius: 8,
                        padding: 10,
                        textAlign: 'center',
                        border: '1px solid #f0f0f0',
                      }}>
                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>海拔(m)</Text>
                        <Text strong style={{ fontSize: 13 }}>
                          {checkInData.altitude?.toFixed(1) || '-'}
                        </Text>
                      </div>
                    </Col>
                    <Col xs={12}>
                      <div style={{
                        background: '#fafafa',
                        borderRadius: 8,
                        padding: 10,
                        textAlign: 'center',
                        border: '1px solid #f0f0f0',
                      }}>
                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>定位方式</Text>
                        <Text strong style={{ fontSize: 13 }}>GPS</Text>
                      </div>
                    </Col>
                  </Row>

                  {/* 底部操作按钮 */}
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={handleReLocation}
                    block
                    style={{ borderRadius: 20, height: 40 }}
                  >
                    重新定位
                  </Button>
                </div>
              )}
            </Card>
          )}

          {/* 跟进信息卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #722ed1' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupPurpose" label="跟进目的">
                  <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入跟进目的" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupFeedback" label="跟进反馈">
                  <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入跟进反馈" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
                </Form.Item>
              </Col>
            </Row>

            {/* 关联需求时显示商机状态 */}
            {followupHasDemand && (
              <Row gutter={[12, 8]}>
                <Col span={isMobile ? 24 : 12}>
                  <Form.Item name="opportunityStatus" label="商机状态">
                    <Input disabled placeholder="当前商机状态" style={{ borderRadius: 20 }} />
                  </Form.Item>
                </Col>
                <Col span={isMobile ? 24 : 12}>
                  <Form.Item name="newOpportunityStatus" label="商机状态变更为">
                    <Select placeholder="请选择变更后状态" allowClear style={{ borderRadius: 20 }} options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} />
                  </Form.Item>
                </Col>
              </Row>
            )}
          </Card>

          {/* 跟进内容卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #fa8c16' : undefined,
            }}
          >
            <Form.Item name="followupContent" label="跟进内容" rules={[{ required: true }]}>
              <TextArea autoSize={{ minRows: isMobile ? 10 : 4, maxRows: isMobile ? 20 : 10 }} placeholder="请输入跟进内容" style={{ borderRadius: 12, minHeight: isMobile ? 200 : 'auto' }} />
            </Form.Item>
            <Form.Item name="nextPlan" label="下一步计划" rules={[{ required: true, message: '请输入下一步计划' }]}>
              <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入下一步跟进计划" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
            </Form.Item>
          </Card>

          {/* 附件上传卡片 */}
          <Card
            size="small"
            title={
              <Space>
                <PaperClipOutlined style={{ color: '#1890ff' }} />
                <span>附件上传</span>
              </Space>
            }
            style={{
              marginBottom: 16,
              borderRadius: 12,
            }}
          >
            <Form.Item name="attachments">
              <Upload
                action="/api/upload"
                listType="text"
                multiple
                fileList={attachmentFileList}
                onChange={({ fileList }) => setAttachmentFileList(fileList)}
                onRemove={(file) => {
                  setAttachmentFileList(prev => prev.filter(item => item.uid !== file.uid));
                }}
              >
                <Button icon={<PaperClipOutlined />} style={{ borderRadius: 20 }}>选择附件</Button>
              </Upload>
            </Form.Item>
          </Card>

          {/* 图片上传卡片 */}
          <Card
            size="small"
            title={
              <Space>
                <PictureOutlined style={{ color: '#1890ff' }} />
                <span>图片上传</span>
              </Space>
            }
            style={{
              marginBottom: 16,
              borderRadius: 12,
            }}
          >
            <Form.Item name="images">
              <Upload
                action="/api/upload"
                listType="picture-card"
                multiple
                fileList={imageFileList}
                onChange={({ fileList }) => setImageFileList(fileList)}
                onRemove={(file) => {
                  setImageFileList(prev => prev.filter(item => item.uid !== file.uid));
                }}
                onPreview={handleImagePreview}
              >
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>上传图片</div>
                </div>
              </Upload>
            </Form.Item>
          </Card>

          {/* 图片预览 */}
          <Image
            width={0}
            height={0}
            style={{ display: 'none' }}
            src={previewImage}
            preview={{
              visible: previewVisible,
              onVisibleChange: (visible) => setPreviewVisible(visible),
              src: previewImage,
            }}
          />
        </Form>
      </Modal>

      {/* 添加需求弹窗 - 卡片式布局 */}
      <Modal
        title={editingRecord ? '编辑需求' : '新建需求'}
        open={demandModalVisible}
        onOk={handleDemandSubmit}
        onCancel={() => setDemandModalVisible(false)}
        width={isMobile ? '95%' : 900}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={demandForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
          {/* 基础信息卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #1890ff' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
                  {selectedRecord ? (
                    <Input disabled style={{ borderRadius: 20 }} />
                  ) : (
                    <Select
                      showSearch
                      placeholder="请选择客户"
                      style={{ borderRadius: 20 }}
                      filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                      options={data.map(c => ({ value: c.schoolName, label: c.schoolName }))}
                    />
                  )}
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item
                  name="cooperationProduct"
                  label="合作产品"
                  rules={[{ required: true, message: '请选择合作产品' }]}
                  extra="请先选择产品分类，再选择具体产品"
                >
                  <Cascader
                    placeholder="请选择产品分类 > 产品"
                    options={productCascadeOptions}
                    expandTrigger="hover"
                    displayRender={(labels) => labels.join(' > ')}
                    style={{ width: '100%', borderRadius: 20 }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="opportunityStatus" label="商机状态" rules={[{ required: true }]}>
                  <Select options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                  <Select showSearch options={userData.map(u => ({ value: u.name, label: u.name }))} style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 商务信息卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #52c41a' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="estimatedRevenue" label="预估收入(万元)" rules={[{ required: true }]}>
                  <Input type="number" placeholder="0" style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="cooperationMode" label="合作模式">
                  <Select placeholder="请选择" allowClear options={COOPERATION_MODES.map(m => ({ value: m, label: m }))} style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="businessScale" label="业务规模">
                  <Input placeholder="请输入" style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="enrolledCount" label="在籍人数">
                  <Input type="number" placeholder="0" style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 合作形式卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #722ed1' : undefined,
            }}
          >
            <Form.Item name="cooperationForm" label="合作形式">
              <Select
                placeholder="请选择"
                allowClear
                options={COOPERATION_FORMS.map(f => ({ value: f, label: f }))}
                onChange={handleCooperationFormChange}
                style={{ borderRadius: 20 }}
              />
            </Form.Item>
          </Card>

          {/* 销售动作指标卡片 */}
          <Card
            size="small"
            title={
              <Space>
                <FileTextOutlined style={{ color: '#fa8c16' }} />
                <span>销售动作指标</span>
              </Space>
            }
            style={{
              marginBottom: 16,
              borderRadius: 12,
            }}
          >
            <Row gutter={[12, 12]}>
              <Col span={isMobile ? 24 : 8}>
                <Form.Item name="hasDemo" valuePropName="checked" label="是否进行产品演示">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 8}>
                <Form.Item name="hasProposal" valuePropName="checked" label="是否方案介绍">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 8}>
                <Form.Item name="hasQuotation" valuePropName="checked" label="是否报价">
                  <Switch />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 招投标动作指标卡片 - 仅合作形式为招投标时显示 */}
          {showBiddingFields && (
            <Card
              size="small"
              title={
                <Space>
                  <ShoppingOutlined style={{ color: '#eb2f96' }} />
                  <span>招投标动作指标</span>
                </Space>
              }
              style={{
                marginBottom: 16,
                borderRadius: 12,
                borderLeft: isMobile ? '3px solid #eb2f96' : undefined,
              }}
            >
              <Row gutter={[12, 12]}>
                <Col span={isMobile ? 24 : 8}>
                  <Form.Item name="hasBiddingParam" valuePropName="checked" label="是否沟通招标参数">
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={isMobile ? 24 : 8}>
                  <Form.Item name="hasBiddingAgency" valuePropName="checked" label="是否对接招标代理">
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={isMobile ? 24 : 8}>
                  <Form.Item name="hasProcurementOffice" valuePropName="checked" label="是否对接资产处/招标办">
                    <Switch />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          )}
        </Form>
      </Modal>

      {/* 申请售前弹窗 */}
      <Modal
        title="申请售前"
        open={presalesModalVisible}
        onOk={handlePresalesSubmit}
        onCancel={() => {
          setPresalesModalVisible(false);
          setPresalesSelectedDemand(null);
        }}
        width={isMobile ? '95%' : 700}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={presalesForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
          <Row gutter={[12, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
                {presalesSelectedDemand ? (
                  <Input disabled style={{ borderRadius: 20 }} />
                ) : (
                  <Select
                    showSearch
                    placeholder="请选择客户"
                    style={{ borderRadius: 20 }}
                    filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                    options={data.map(c => ({ value: c.schoolName, label: c.schoolName }))}
                    onChange={(value) => {
                      setPresalesCustomer(value);
                      presalesForm.setFieldsValue({ demandId: undefined });
                    }}
                  />
                )}
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="demandId" label="关联需求" rules={[{ required: true }]}>
                <Select
                  placeholder={presalesSelectedDemand ? undefined : "请先选择客户，再选择需求"}
                  disabled={!!presalesSelectedDemand}
                  style={{ borderRadius: 20 }}
                  options={demandData
                    .filter(d => !presalesCustomer || d.universityName === presalesCustomer)
                    .map(d => ({ value: d.id, label: `${d.demandNo || d.id} - ${d.cooperationProduct}` }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[12, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="applyDate" label="申请日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%', borderRadius: 20 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="applyType" label="申请类型" rules={[{ required: true }]}>
                <Select placeholder="请选择" style={{ borderRadius: 20 }} options={[
                  { value: '产品演示', label: '产品演示' },
                  { value: '技术方案', label: '技术方案' },
                  { value: '方案报价', label: '方案报价' },
                  { value: 'POC测试', label: 'POC测试' },
                  { value: '其他', label: '其他' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[12, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="priority" label="优先级">
                <Select placeholder="请选择" style={{ borderRadius: 20 }} options={[
                  { value: '紧急', label: '紧急' },
                  { value: '高', label: '高' },
                  { value: '中', label: '中' },
                  { value: '低', label: '低' },
                ]} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="expectDate" label="期望完成日期">
                <DatePicker style={{ width: '100%', borderRadius: 20 }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="purpose" label="售前目的">
            <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 12 : 6 }} placeholder="请输入售前目的（选填）" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
          </Form.Item>
          <Form.Item name="requirements" label="需求说明">
            <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入详细需求说明（选填）" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 10 : 4 }} placeholder="请输入备注信息" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 需求详情弹窗 */}
      <Modal
        title="需求详情"
        open={demandDetailVisible}
        onCancel={() => setDemandDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDemandDetailVisible(false)}>关闭</Button>,
          <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => { setDemandDetailVisible(false); setDemandEditVisible(true); }}>编辑</Button>,
        ]}
        width={isMobile ? '95%' : 900}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        {selectedDemand && selectedCustomerForDemand && (
          <div>
            <Title level={5}>需求信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>客户名称：</Text>{selectedCustomerForDemand.schoolName}</Col>
                <Col span={8}><Text strong>合作产品：</Text>{selectedDemand.cooperationProduct || '-'}</Col>
                <Col span={8}><Text strong>经营类型：</Text><Tag color={selectedDemand.managementType === '新拓' ? 'blue' : selectedDemand.managementType === '续约' ? 'green' : 'purple'}>{selectedDemand.managementType || '-'}</Tag></Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>商机状态：</Text><Tag color="blue">{selectedDemand.opportunityStatus || '-'}</Tag></Col>
                <Col span={8}><Text strong>预估收入：</Text>{selectedDemand.estimatedRevenue ? `${selectedDemand.estimatedRevenue}万` : '-'}</Col>
                <Col span={8}><Text strong>销售负责人：</Text>{selectedDemand.salesPerson || '-'}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>跟进记录</Title>
            {selectedDemand.followUpRecords && selectedDemand.followUpRecords.length > 0 ? (
              selectedDemand.followUpRecords
                .slice()
                .reverse()
                .map((record: any) => (
                  <Card key={record.id} size="small" style={{ background: '#fafafa', marginBottom: 8 }}>
                    <Row gutter={[16, 8]}>
                      <Col span={12}>
                        <Text strong>{dayjs(record.followUpTime).format('YYYY-MM-DD HH:mm')}</Text>
                        <Tag color="blue" style={{ marginLeft: 8 }}>{record.followUpType}</Tag>
                      </Col>
                      <Col span={12}>
                        <Text type="secondary">跟进人：{record.followUpPerson}</Text>
                      </Col>
                    </Row>
                    <div style={{ marginTop: 8 }}>{record.followUpContent}</div>
                    {record.nextPlan && <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>下一步：{record.nextPlan}</Text>}
                  </Card>
                ))
            ) : (
              <Text type="secondary">暂无跟进记录</Text>
            )}
          </div>
        )}
      </Modal>

      {/* 需求编辑弹窗 */}
      <Modal
        title={selectedDemand?.opportunityStatus === '成功' ? '查看商机（已成功不可编辑）' : '编辑需求'}
        open={demandEditVisible}
        onOk={selectedDemand?.opportunityStatus === '成功' ? () => setDemandEditVisible(false) : handleDemandEditSubmit}
        onCancel={() => setDemandEditVisible(false)}
        width={isMobile ? '95%' : 800}
        okText={selectedDemand?.opportunityStatus === '成功' ? '关闭' : '保存'}
        closable={selectedDemand?.opportunityStatus !== '成功'}
        maskClosable={selectedDemand?.opportunityStatus !== '成功'}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={demandEditForm} layout="vertical" disabled={selectedDemand?.opportunityStatus === '成功'}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="universityName" label="客户名称">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="cooperationProduct"
                label="合作产品"
                rules={[{ required: true, message: '请选择合作产品' }]}
                extra="请先选择产品分类，再选择具体产品"
              >
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="opportunityStatus" label="商机状态" rules={[{ required: true }]}>
                {selectedDemand?.opportunityStatus === '成功' ? (
                  <Input disabled value="成功" suffix={<Tag color="green">已成功</Tag>} />
                ) : (
                  <Select options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} />
                )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                {selectedDemand?.opportunityStatus === '成功' ? (
                  <Input disabled />
                ) : (
                  <Select showSearch options={userData.map(u => ({ value: u.name, label: u.name }))} />
                )}
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="estimatedRevenue" label="预估收入(万元)" rules={[{ required: true }]}>
                <Input type="number" placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="cooperationMode" label="合作模式">
                <Select placeholder="请选择" allowClear options={COOPERATION_MODES.map(m => ({ value: m, label: m }))} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="businessScale" label="业务规模">
                <Input placeholder="请输入" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="enrolledCount" label="在籍人数">
                <Input type="number" placeholder="0" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left" plain>销售动作指标</Divider>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="hasDemo" label="是否进行产品演示" valuePropName="checked">
                <Radio.Group>
                  <Radio value={true}>是</Radio>
                  <Radio value={false}>否</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="hasProposal" label="是否方案介绍" valuePropName="checked">
                <Radio.Group>
                  <Radio value={true}>是</Radio>
                  <Radio value={false}>否</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="hasQuotation" label="是否报价" valuePropName="checked">
                <Radio.Group>
                  <Radio value={true}>是</Radio>
                  <Radio value={false}>否</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="cooperationForm" label="合作形式">
            <Select
              placeholder="请选择"
              allowClear
              options={COOPERATION_FORMS.map(f => ({ value: f, label: f }))}
              onChange={handleCooperationFormChange}
            />
          </Form.Item>

          {showBiddingFields && (
            <>
              <Divider orientation="left" plain>招投标动作指标</Divider>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="hasBiddingParam" label="是否沟通招标参数" valuePropName="checked">
                    <Radio.Group>
                      <Radio value={true}>是</Radio>
                      <Radio value={false}>否</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="hasBiddingAgency" label="是否对接招标代理公司" valuePropName="checked">
                    <Radio.Group>
                      <Radio value={true}>是</Radio>
                      <Radio value={false}>否</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="hasProcurementOffice" label="是否对接资产处/招标办" valuePropName="checked">
                    <Radio.Group>
                      <Radio value={true}>是</Radio>
                      <Radio value={false}>否</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}
        </Form>
      </Modal>

      {/* 需求跟进记录弹窗 */}
      <Modal
        title="需求跟进记录"
        open={demandFollowupVisible}
        onOk={handleDemandFollowupSubmit}
        onCancel={() => setDemandFollowupVisible(false)}
        width={isMobile ? '95%' : 700}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        {selectedDemand && selectedCustomerForDemand && (
          <div>
            <Card size="small" style={{ background: '#fafafa', marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>客户：</Text>{selectedCustomerForDemand.schoolName}</Col>
                <Col span={12}><Text strong>需求产品：</Text>{selectedDemand.cooperationProduct}</Col>
              </Row>
            </Card>

            {selectedDemand.followUpRecords && selectedDemand.followUpRecords.length > 0 && (
              <>
                <Title level={5} style={{ marginTop: 16 }}>历史记录</Title>
                <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 16 }}>
                  {selectedDemand.followUpRecords.slice().reverse().map((record: any) => (
                    <Card key={record.id} size="small" style={{ background: '#f5f5f5', marginBottom: 8 }}>
                      <Text strong>{dayjs(record.followUpTime).format('YYYY-MM-DD HH:mm')}</Text>
                      <Tag color="blue" style={{ marginLeft: 8 }}>{record.followUpType}</Tag>
                      <div style={{ marginTop: 4 }}>{record.followUpContent}</div>
                      {record.nextPlan && <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>下一步：{record.nextPlan}</Text>}
                    </Card>
                  ))}
                </div>
              </>
            )}

            <Divider />

            <Form form={demandFollowupForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
              <Row gutter={[12, 8]}>
                <Col xs={24} sm={12}>
                  <Form.Item name="followupMethod" label="跟进方式" rules={[{ required: true }]}>
                    <Select options={FOLLOWUP_METHODS} style={{ borderRadius: 20 }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="followupDate" label="跟进日期" rules={[{ required: true }]}>
                    <DatePicker style={{ width: '100%', borderRadius: 20 }} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="followupContent" label="跟进内容" rules={[{ required: true }]}>
                <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入跟进内容" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
              </Form.Item>
              <Form.Item name="nextPlan" label="下一步计划">
                <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 12 : 4 }} placeholder="请输入下一步跟进计划" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      {/* 商机状态变更记录弹窗 */}
      <Modal
        title="商机状态变更记录"
        open={demandStatusHistoryVisible}
        onCancel={() => setDemandStatusHistoryVisible(false)}
        footer={null}
        width={isMobile ? '95%' : 800}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        {selectedDemand && selectedCustomerForDemand && (
          <div>
            <Card size="small" style={{ background: '#fafafa', marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>客户名称：</Text>{selectedCustomerForDemand.schoolName}</Col>
                <Col span={12}><Text strong>合作产品：</Text>{selectedDemand.cooperationProduct || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>当前状态：</Text><Tag color="blue">{selectedDemand.opportunityStatus}</Tag></Col>
              </Row>
            </Card>

            <Title level={5}>变更历史</Title>
            {(() => {
              const demandHistory = statusHistory.filter(h => h.demandId === selectedDemand.id);
              if (demandHistory.length > 0) {
                return (
                  <Table
                    size="small"
                    dataSource={demandHistory}
                    rowKey="id"
                    pagination={false}
                    columns={[
                      { title: '变更时间', dataIndex: 'changeTime', key: 'changeTime', width: 160, render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm') },
                      { title: '变更人', dataIndex: 'changer', key: 'changer', width: 100 },
                      { title: '变更前状态', dataIndex: 'oldStatus', key: 'oldStatus', width: 120, render: (status: string) => <Tag>{status}</Tag> },
                      { title: '变更后状态', dataIndex: 'newStatus', key: 'newStatus', width: 120, render: (status: string) => <Tag color="green">{status}</Tag> },
                    ]}
                  />
                );
              }
              return <Text type="secondary">暂无状态变更记录</Text>;
            })()}
          </div>
        )}
      </Modal>

      {/* 申请试用弹窗 */}
      <Modal
        title="申请试用"
        open={demandTrialVisible}
        onOk={handleTrialSubmit}
        onCancel={() => {
          setDemandTrialVisible(false);
          setTrialSelectedDemand(null);
        }}
        width={isMobile ? '95%' : 700}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={demandTrialForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
          <Card size="small" style={{ background: '#fafafa', marginBottom: 16 }}>
            <Row gutter={[12, 8]}>
              <Col xs={24} sm={12}><Text strong>客户名称：</Text>{trialSelectedDemand?.universityName}</Col>
              <Col xs={24} sm={12}><Text strong>合作产品：</Text>{trialSelectedDemand?.cooperationProduct}</Col>
            </Row>
          </Card>
          <Row gutter={[12, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="applyDate" label="申请日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%', borderRadius: 20 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="projectType" label="项目分类" rules={[{ required: true }]}>
                <Input disabled defaultValue="试用项目" style={{ borderRadius: 20 }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[12, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item name="expectedTrialStart" label="期望试用开始日期">
                <DatePicker style={{ width: '100%', borderRadius: 20 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="expectedTrialEnd" label="期望试用结束日期">
                <DatePicker style={{ width: '100%', borderRadius: 20 }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="trialPurpose" label="试用目的">
            <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 12 : 6 }} placeholder="请输入试用目的" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
          </Form.Item>
          <Form.Item name="trialRequirements" label="试用需求">
            <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入试用详细需求" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <TextArea autoSize={{ minRows: isMobile ? 6 : 2, maxRows: isMobile ? 10 : 4 }} placeholder="请输入备注信息" style={{ borderRadius: 12, minHeight: isMobile ? 120 : 'auto' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 需求级销售跟进弹窗 - 预填客户和需求，不可编辑 */}
      <Modal
        title="销售跟进"
        open={demandFollowupModalVisible}
        onOk={handleDemandFollowupSubmitNew}
        onCancel={() => {
          setDemandFollowupModalVisible(false);
          setSelectedCustomerForDemand(null);
          setSelectedDemand(null);
          setDemandFollowupHasDemand(false);
        }}
        width={isMobile ? '95%' : 700}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={demandFollowupForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
          {/* 基础信息卡片 - 客户和需求不可编辑 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #1890ff' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="universityName" label="客户名称">
                  <Input disabled style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="demandName" label="关联需求">
                  <Input disabled style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupMethod" label="跟进方式" rules={[{ required: true }]}>
                  <Select options={FOLLOWUP_METHODS} style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupDate" label="跟进日期" rules={[{ required: true, message: '请选择跟进日期' }]}>
                  <DatePicker style={{ width: '100%', borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 拜访打卡卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: '3px solid #1890ff',
            }}
          >
            <div style={{
              padding: '10px 12px',
              borderBottom: '1px solid #e8e8e8',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: isMobile ? '#f0f7ff' : undefined,
            }}>
              <Space>
                <EnvironmentOutlined style={{ color: '#1890ff' }} />
                <Text strong style={{ fontSize: isMobile ? 13 : 14 }}>拜访打卡</Text>
              </Space>
              <Tag color={isCheckedIn ? 'success' : 'default'} style={{ borderRadius: 12 }}>
                {isCheckedIn ? '已打卡' : '未打卡'}
              </Tag>
            </div>
            {!isCheckedIn && !isLocating && (
              <div style={{ padding: isMobile ? 12 : 16 }}>
                <div style={{
                  border: '1px dashed #1890ff',
                  borderRadius: 12,
                  padding: isMobile ? 16 : 16,
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                  alignItems: 'center',
                  gap: 12,
                  background: '#f0f7ff',
                }}>
                  <div style={{
                    width: isMobile ? 48 : 44,
                    height: isMobile ? 48 : 44,
                    borderRadius: '50%',
                    background: '#e6f7ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <EnvironmentFilled style={{ fontSize: 22, color: '#1890ff' }} />
                  </div>
                  <div style={{ flex: 1, textAlign: isMobile ? 'center' : 'left' }}>
                    <Text style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>点击下方按钮进行打卡</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>将自动获取GPS坐标与详细地址</Text>
                  </div>
                  <Button
                    type="primary"
                    icon={<AimOutlined />}
                    onClick={handleGetLocation}
                    size={isMobile ? 'large' : 'middle'}
                    style={{
                      borderRadius: 20,
                      height: isMobile ? 44 : undefined,
                      minWidth: isMobile ? '100%' : 100,
                    }}
                  >
                    {isMobile ? '立即打卡' : '打卡'}
                  </Button>
                </div>
              </div>
            )}
            {isLocating && (
              <div style={{ padding: isMobile ? 20 : 24, textAlign: 'center' }}>
                <div style={{
                  width: isMobile ? 56 : 48,
                  height: isMobile ? 56 : 48,
                  borderRadius: '50%',
                  background: '#e6f7ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>
                  <AimOutlined style={{ fontSize: 26, color: '#1890ff' }} />
                </div>
                <Text>正在获取位置...</Text>
              </div>
            )}
            {isCheckedIn && checkInData.address && (
              <div style={{ padding: isMobile ? 12 : 16 }}>
                <div style={{
                  background: '#f6ffed',
                  border: '1px solid #b7eb8f',
                  borderRadius: 12,
                  padding: isMobile ? 12 : 16,
                }}>
                  <Row gutter={[12, 8]}>
                    <Col span={24}>
                      <Space>
                        <CheckCircleFilled style={{ color: '#52c41a' }} />
                        <Text strong style={{ color: '#52c41a' }}>打卡成功</Text>
                      </Space>
                    </Col>
                    <Col span={24}>
                      <Text type="secondary" style={{ fontSize: 12 }}>打卡地址：</Text>
                      <Text style={{ display: 'block', fontSize: 13 }}>{checkInData.address}</Text>
                    </Col>
                    <Col span={24}>
                      <Text type="secondary" style={{ fontSize: 12 }}>打卡时间：</Text>
                      <Text style={{ display: 'block', fontSize: 13 }}>{checkInData.time}</Text>
                    </Col>
                    <Col span={24}>
                      <Button
                        type="link"
                        icon={<ReloadOutlined />}
                        onClick={handleReLocation}
                        size="small"
                        style={{ padding: 0, height: 'auto' }}
                      >
                        重新定位
                      </Button>
                    </Col>
                  </Row>
                </div>
              </div>
            )}
          </Card>

          {/* 跟进信息卡片 - 含商机状态 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #722ed1' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupPurpose" label="跟进目的">
                  <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入跟进目的" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
                </Form.Item>
              </Col>
              <Col span={isMobile ? 24 : 12}>
                <Form.Item name="followupFeedback" label="跟进反馈">
                  <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入跟进反馈" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
                </Form.Item>
              </Col>
            </Row>
            {/* 商机状态 - 需求选中时显示 */}
            {demandFollowupHasDemand && (
              <Row gutter={[12, 8]}>
                <Col span={isMobile ? 24 : 12}>
                  <Form.Item name="opportunityStatus" label="商机状态">
                    <Input disabled placeholder="当前商机状态" style={{ borderRadius: 20 }} />
                  </Form.Item>
                </Col>
                <Col span={isMobile ? 24 : 12}>
                  <Form.Item name="newOpportunityStatus" label="商机状态变更为">
                    <Select placeholder="请选择变更后状态" allowClear style={{ borderRadius: 20 }} options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} />
                  </Form.Item>
                </Col>
              </Row>
            )}
          </Card>

          {/* 跟进内容卡片 */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderRadius: 12,
              borderLeft: isMobile ? '3px solid #fa8c16' : undefined,
            }}
          >
            <Form.Item name="followupContent" label="跟进内容" rules={[{ required: true, message: '请填写跟进内容' }]}>
              <TextArea autoSize={{ minRows: isMobile ? 10 : 4, maxRows: isMobile ? 20 : 10 }} placeholder="请输入跟进内容" style={{ borderRadius: 12, minHeight: isMobile ? 200 : 'auto' }} />
            </Form.Item>
            <Form.Item name="nextPlan" label="下一步计划" rules={[{ required: true, message: '请输入下一步计划' }]}>
              <TextArea autoSize={{ minRows: isMobile ? 8 : 3, maxRows: isMobile ? 16 : 8 }} placeholder="请输入下一步跟进计划" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
            </Form.Item>
          </Card>

          {/* 附件上传卡片 */}
          <Card
            size="small"
            title={
              <Space>
                <PaperClipOutlined style={{ color: '#1890ff' }} />
                <span>附件上传</span>
              </Space>
            }
            style={{
              marginBottom: 16,
              borderRadius: 12,
            }}
          >
            <Form.Item name="attachments">
              <Upload
                action="/api/upload"
                listType="text"
                multiple
                fileList={demandFollowupAttachmentFileList}
                onChange={({ fileList }) => setDemandFollowupAttachmentFileList(fileList)}
                onRemove={(file) => {
                  setDemandFollowupAttachmentFileList(prev => prev.filter(item => item.uid !== file.uid));
                }}
              >
                <Button icon={<PaperClipOutlined />} style={{ borderRadius: 20 }}>选择附件</Button>
              </Upload>
            </Form.Item>
          </Card>

          {/* 图片上传卡片 */}
          <Card
            size="small"
            title={
              <Space>
                <PictureOutlined style={{ color: '#1890ff' }} />
                <span>图片上传</span>
              </Space>
            }
            style={{
              marginBottom: 16,
              borderRadius: 12,
            }}
          >
            <Form.Item name="images">
              <Upload
                action="/api/upload"
                listType="picture-card"
                multiple
                fileList={demandFollowupImageFileList}
                onChange={({ fileList }) => setDemandFollowupImageFileList(fileList)}
                onRemove={(file) => {
                  setDemandFollowupImageFileList(prev => prev.filter(item => item.uid !== file.uid));
                }}
                onPreview={handleImagePreview}
              >
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>上传图片</div>
                </div>
              </Upload>
            </Form.Item>
          </Card>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default CustomerInfoPage;
