import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, InputNumber, Space, Tag, message,
  Row, Col, Card, Divider, Typography, Timeline, Popconfirm, Badge, Tooltip, DatePicker, Cascader, Radio, Collapse, Empty, Upload, Image
} from 'antd';
import {
  PlusOutlined, EditOutlined, SearchOutlined, EyeOutlined, HistoryOutlined,
  ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined, TeamOutlined,
  ShoppingOutlined, PlayCircleOutlined, EnvironmentOutlined, AimOutlined, ReloadOutlined,
  EnvironmentFilled, CheckCircleFilled, PaperClipOutlined, PictureOutlined
} from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';
import { useMediaQuery } from 'react-responsive';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService, users, productCategories } from '@/services/mockData';
import { Demand, UniversityInfo, FollowUpRecord, User, OPPORTUNITY_STATUS, COOPERATION_MODES, COOPERATION_FORMS } from '@/types';

const { Text, Title } = Typography;
const { TextArea } = Input;

// 将产品分类数据转换为级联选择器选项
const productCascadeOptions = productCategories.map(cat => ({
  value: cat.name,
  label: cat.name,
  children: cat.products.map(prod => ({
    value: prod.name,
    label: prod.name,
  })),
}));

interface StatusHistory {
  id: string;
  demandId: string;
  oldStatus: string;
  newStatus: string;
  changeTime: string;
  changer: string;
}

const DemandListPage: React.FC = () => {
  const [data, setData] = useState<Demand[]>([]);
  const [universityList, setUniversityList] = useState<UniversityInfo[]>([]);
  const [userData, setUserData] = useState<User[]>([]);
  const [statusHistory, setStatusHistory] = useState<StatusHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Demand | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<Demand | null>(null);
  const [form] = Form.useForm();
  const [presalesForm] = Form.useForm();
  const [presalesModalVisible, setPresalesModalVisible] = useState(false);
  const [presalesSelectedDemand, setPresalesSelectedDemand] = useState<Demand | null>(null);
  const [trialModalVisible, setTrialModalVisible] = useState(false);
  const [trialSelectedDemand, setTrialSelectedDemand] = useState<Demand | null>(null);
  const [trialForm] = Form.useForm();
  const [followupModalVisible, setFollowupModalVisible] = useState(false);
  const [followupSelectedDemand, setFollowupSelectedDemand] = useState<Demand | null>(null);
  const [followupForm] = Form.useForm();
  const [followupMethod, setFollowupMethod] = useState<string>('拜访');
  // 打卡相关状态
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [checkInData, setCheckInData] = useState<{
    address: string;
    latitude: number;
    longitude: number;
    altitude: number | null;
    accuracy: number | null;
    time: string;
  }>({ address: '', latitude: 0, longitude: 0, altitude: null, accuracy: null, time: '' });
  // 附件和图片上传状态
  const [attachmentFileList, setAttachmentFileList] = useState<UploadFile[]>([]);
  const [imageFileList, setImageFileList] = useState<UploadFile[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [searchCustomer, setSearchCustomer] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchSales, setSearchSales] = useState<string | undefined>();
  const [showBiddingFields, setShowBiddingFields] = useState(false);

  // 响应式布局检测 - 移动端使用卡片视图
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });
  const [expandedCards, setExpandedCards] = useState<string[]>([]);

  const systemUsers = users.map(u => ({ value: u.name, label: u.name }));

  // 根据客户是否已合作自动判断经营类型
  const judgeManagementType = (universityName: string): string => {
    const customer = universityList.find(c => c.schoolName === universityName);
    if (customer?.cooperationStatus === '已合作') {
      return '渗透';
    }
    return '新拓';
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [demandResult, uniResult] = await Promise.all([
        apiService.getDemands(),
        apiService.getUniversityInfos(),
      ]);
      const processedData = demandResult.map(d => ({
        ...d,
        managementType: d.managementType || judgeManagementType(d.universityName),
        presalesSupport: d.presalesSupport || [],
        followUpRecords: d.followUpRecords || [],
      }));
      setData(processedData);
      setUniversityList(uniResult);
      setUserData(users);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    setShowBiddingFields(false);
    form.resetFields();
    form.setFieldsValue({ opportunityStatus: '有需求' });
    setModalVisible(true);
  };

  // 合作形式变化处理
  const handleCooperationFormChange = (value: string) => {
    setShowBiddingFields(value === '招投标');
  };

  const handleEdit = (record: Demand) => {
    // 如果商机已成功，不允许编辑
    if (record.opportunityStatus === '成功') {
      message.warning('商机已成功，不允许编辑');
      return;
    }
    setEditingRecord(record);
    setShowBiddingFields(record.cooperationForm === '招投标');
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleView = (record: Demand) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  // 商机状态快速修改
  const handleStatusChange = (record: Demand, newStatus: string) => {
    const oldStatus = record.opportunityStatus;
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
          performStatusChange(record, oldStatus, newStatus);
        },
      });
      return;
    }

    performStatusChange(record, oldStatus, newStatus);
  };

  // 执行状态变更
  const performStatusChange = (record: Demand, oldStatus: string, newStatus: string) => {
    // 记录状态变更历史
    const history: StatusHistory = {
      id: `sh_${Date.now()}`,
      demandId: record.id,
      oldStatus,
      newStatus,
      changeTime: new Date().toISOString(),
      changer: '当前用户',
    };
    setStatusHistory(prev => [history, ...prev]);

    // 更新数据
    setData(prev => prev.map(item =>
      item.id === record.id ? { ...item, opportunityStatus: newStatus, updateTime: new Date().toISOString(), isSuccess: newStatus === '成功' } : item
    ));
    message.success(`商机状态已更新为：${newStatus}`);

    // 如果是成功状态，额外提示
    if (newStatus === '成功') {
      message.info('商机已成功，系统将自动创建项目');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const managementType = editingRecord?.managementType || judgeManagementType(values.universityName);

      // 处理级联选择器的值 - Cascader返回数组，取最后一个元素作为产品名称
      const processedValues = { ...values };
      if (values.cooperationProduct && Array.isArray(values.cooperationProduct)) {
        processedValues.cooperationProduct = values.cooperationProduct[values.cooperationProduct.length - 1];
      }

      if (editingRecord) {
        setData(prev => prev.map(item =>
          item.id === editingRecord.id ? { ...item, ...processedValues, managementType, updateTime: new Date().toISOString() } : item
        ));
        message.success('更新成功');
      } else {
        const newRecord: Demand = {
          ...processedValues,
          id: `d_${Date.now()}`,
          managementType,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
          presalesSupport: [],
          followUpRecords: [],
        };
        setData(prev => [...prev, newRecord]);
        message.success('创建成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 申请售前
  const handleDemandPresales = (demand: Demand) => {
    setPresalesSelectedDemand(demand);
    presalesForm.resetFields();
    presalesForm.setFieldsValue({
      applyDate: dayjs(),
      universityName: demand.universityName,
      demandId: demand.id,
    });
    setPresalesModalVisible(true);
  };

  // 申请售前提交
  const handlePresalesSubmit = async () => {
    try {
      const values = await presalesForm.validateFields();
      message.success('售前申请已提交');
      setPresalesModalVisible(false);
      setPresalesSelectedDemand(null);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 申请试用
  const handleDemandTrial = (demand: Demand) => {
    setTrialSelectedDemand(demand);
    trialForm.resetFields();
    trialForm.setFieldsValue({
      applyDate: dayjs(),
      universityName: demand.universityName,
      cooperationProduct: demand.cooperationProduct,
      projectType: '试用项目',
      setupStatus: '待立项',
    });
    setTrialModalVisible(true);
  };

  // 申请试用提交
  const handleTrialSubmit = async () => {
    try {
      const values = await trialForm.validateFields();
      message.success('试用项目申请已提交，将生成待立项项目');
      setTrialModalVisible(false);
      setTrialSelectedDemand(null);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 销售跟进
  const handleDemandFollowup = (demand: Demand) => {
    setFollowupSelectedDemand(demand);
    setFollowupMethod('拜访');
    setIsCheckedIn(false);
    setIsLocating(false);
    setCheckInData({ address: '', latitude: 0, longitude: 0, altitude: null, accuracy: null, time: '' });
    setAttachmentFileList([]);
    setImageFileList([]);
    followupForm.resetFields();
    followupForm.setFieldsValue({
      universityName: demand.universityName,
      demandName: demand.cooperationProduct,
      followupMethod: '拜访',
      followupDate: dayjs(),
    });
    setFollowupModalVisible(true);
  };

  // 销售跟进提交
  const handleFollowupSubmit = async () => {
    try {
      const values = await followupForm.validateFields();
      message.success('跟进记录已保存');
      setFollowupModalVisible(false);
      setFollowupSelectedDemand(null);
      setIsCheckedIn(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 跟进方式变更
  const handleFollowupMethodChange = (value: string) => {
    setFollowupMethod(value);
    if (value !== '拜访') {
      setIsCheckedIn(false);
    }
  };

  // 定位函数
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      message.warning('浏览器不支持地理定位');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, altitude, accuracy } = position.coords;
        // 模拟地址（实际应用中需要调用地理编码API）
        const mockAddress = `北京市海淀区中关村大街${Math.floor(Math.random() * 100 + 1)}号`;
        setCheckInData({
          address: mockAddress,
          latitude,
          longitude,
          altitude,
          accuracy,
          time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        });
        setIsCheckedIn(true);
        setIsLocating(false);
        followupForm.setFieldsValue({
          checkInAddress: mockAddress,
          checkInLatitude: latitude,
          checkInLongitude: longitude,
        });
      },
      (error) => {
        message.error('获取位置失败：' + error.message);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // 重新定位
  const handleReLocation = () => {
    setIsCheckedIn(false);
    setCheckInData({ address: '', latitude: 0, longitude: 0, altitude: null, accuracy: null, time: '' });
    handleGetLocation();
  };

  // 图片预览
  const handleImagePreview = (file: UploadFile) => {
    if (file.url) {
      setPreviewImage(file.url);
      setPreviewVisible(true);
    } else if (file.originFileObj) {
      const url = URL.createObjectURL(file.originFileObj);
      setPreviewImage(url);
      setPreviewVisible(true);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '有需求': 'blue',
      '有意向': 'cyan',
      '准合作': 'geekblue',
      '有风险': 'orange',
      '成功': 'green',
      '关闭': 'default',
      '流失': 'red',
    };
    return colors[status] || 'default';
  };

  const filteredData = data.filter(item => {
    const customerMatch = !searchCustomer || item.universityName.includes(searchCustomer);
    const statusMatch = !searchStatus || item.opportunityStatus === searchStatus;
    const salesMatch = !searchSales || item.salesPerson === searchSales;
    return customerMatch && statusMatch && salesMatch;
  });

  const columns = [
    {
      title: '客户名称',
      dataIndex: 'universityName',
      key: 'universityName',
      width: 150,
    },
    {
      title: '合作产品',
      dataIndex: 'cooperationProduct',
      key: 'cooperationProduct',
      width: 120,
    },
    {
      title: '经营类型',
      dataIndex: 'managementType',
      key: 'managementType',
      width: 80,
      render: (type: string) => (
        <Tag color={type === '新拓' ? 'blue' : type === '续约' ? 'green' : 'purple'}>{type}</Tag>
      ),
    },
    {
      title: '商机状态',
      dataIndex: 'opportunityStatus',
      key: 'opportunityStatus',
      width: 120,
      render: (status: string, record: Demand) => (
        <Select
          value={status}
          style={{ width: '100%' }}
          onChange={(value) => handleStatusChange(record, value)}
          options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))}
          disabled={status === '成功'}
          placeholder={status === '成功' ? '已成功' : '选择状态'}
        />
      ),
    },
    {
      title: '预估收入',
      dataIndex: 'estimatedRevenue',
      key: 'estimatedRevenue',
      width: 100,
      render: (val: number) => val ? `¥${val}万` : '-',
    },
    {
      title: '销售负责人',
      dataIndex: 'salesPerson',
      key: 'salesPerson',
      width: 100,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 100,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD'),
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      render: (_: any, record: Demand) => {
        const isSuccess = record.opportunityStatus === '成功';
        return (
          <Space size="small">
            {isSuccess ? (
              <>
                <Tag color="green">已成功</Tag>
                <Tooltip title="查看详情">
                  <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
                </Tooltip>
              </>
            ) : (
              <>
                <Button type="link" size="small" icon={<ShoppingOutlined />} onClick={() => handleDemandPresales(record)} title="申请售前">
                  申请售前
                </Button>
                <Button type="link" size="small" icon={<TeamOutlined />} onClick={() => handleDemandFollowup(record)} title="销售跟进">
                  销售跟进
                </Button>
                <Button type="link" size="small" icon={<PlayCircleOutlined />} onClick={() => handleDemandTrial(record)} title="申请试用">
                  申请试用
                </Button>
                <Tooltip title="状态变更记录">
                  <Button type="link" size="small" icon={<HistoryOutlined />} onClick={() => { setSelectedRecord(record); setHistoryVisible(true); }} />
                </Tooltip>
                <Tooltip title="查看详情">
                  <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
                </Tooltip>
                <Tooltip title="编辑">
                  <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                </Tooltip>
              </>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <PageContainer
      title="我的需求"
      subtitle="以需求为维度展示，支持商机状态快速修改"
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新建需求
        </Button>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="搜索客户名称"
            prefix={<SearchOutlined />}
            value={searchCustomer}
            onChange={e => setSearchCustomer(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} sm={12} md={4}>
          <Select
            placeholder="商机状态"
            allowClear
            style={{ width: '100%' }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))}
          />
        </Col>
        <Col xs={24} sm={12} md={4}>
          <Select
            placeholder="销售负责人"
            allowClear
            style={{ width: '100%' }}
            value={searchSales}
            onChange={setSearchSales}
            options={systemUsers}
          />
        </Col>
      </Row>

      {/* 响应式内容视图 */}
      {isMobile ? (
        /* 移动端卡片视图 */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredData.length > 0 ? (
            filteredData.map((record) => {
              const isExpanded = expandedCards.includes(record.id);
              return (
                <Card
                  key={record.id}
                  size="small"
                  style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                  bodyStyle={{ padding: 0 }}
                >
                  {/* 卡片头部 - 可点击展开/收起 */}
                  <div
                    onClick={() => {
                      if (isExpanded) {
                        setExpandedCards(expandedCards.filter(id => id !== record.id));
                      } else {
                        setExpandedCards([record.id]);
                      }
                    }}
                    style={{
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <Text strong style={{ fontSize: 15, display: 'block' }}>{record.universityName}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {record.cooperationProduct || '未指定产品'}
                      </Text>
                    </div>
                    <Space size={4}>
                      <Tag color={record.managementType === '新拓' ? 'blue' : record.managementType === '续约' ? 'green' : 'purple'}>
                        {record.managementType}
                      </Tag>
                      <Tag color={getStatusColor(record.opportunityStatus)}>{record.opportunityStatus}</Tag>
                    </Space>
                  </div>

                  {/* 展开后的内容 */}
                  {isExpanded && (
                    <>
                      <div style={{ padding: '0 12px 12px 12px', borderTop: '1px solid #f0f0f0' }}>
                        {/* 基本信息 */}
                        <div style={{ marginBottom: 12 }}>
                          <Row gutter={[8, 4]}>
                            <Col span={12}>
                              <Text type="secondary" style={{ fontSize: 12 }}>预估收入：</Text>
                              <Text style={{ fontSize: 12 }}>{record.estimatedRevenue ? `${record.estimatedRevenue}万` : '-'}</Text>
                            </Col>
                            <Col span={12}>
                              <Text type="secondary" style={{ fontSize: 12 }}>销售负责人：</Text>
                              <Text style={{ fontSize: 12 }}>{record.salesPerson}</Text>
                            </Col>
                          </Row>
                        </div>

                        {/* 商机状态 */}
                        <Row gutter={[8, 4]} style={{ marginBottom: 12 }}>
                          <Col span={24}>
                            <Space size={4}>
                              <Text type="secondary" style={{ fontSize: 12 }}>商机状态：</Text>
                              <Select
                                value={record.opportunityStatus}
                                size="small"
                                style={{ width: 100 }}
                                disabled={record.opportunityStatus === '成功'}
                                onChange={(value) => handleStatusChange(record, value)}
                                options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))}
                              />
                            </Space>
                          </Col>
                        </Row>

                        {/* 操作按钮 - 只保留三个：申请售前、试用、销售跟进 */}
                        {record.opportunityStatus === '成功' ? (
                          <Tag color="green" style={{ width: '100%', textAlign: 'center', padding: '8px 0' }}>已成功</Tag>
                        ) : (
                          <Row gutter={[6, 6]} justify="space-between">
                            <Col span={11}>
                              <Button
                                type="primary"
                                icon={<ShoppingOutlined />}
                                onClick={() => handleDemandPresales(record)}
                                style={{ width: '100%', height: 34 }}
                              >
                                申请售前
                              </Button>
                            </Col>
                            <Col span={11}>
                              <Button
                                icon={<PlayCircleOutlined />}
                                onClick={() => handleDemandTrial(record)}
                                style={{ width: '100%', height: 34 }}
                              >
                                试用
                              </Button>
                            </Col>
                            <Col span={11}>
                              <Button
                                icon={<TeamOutlined />}
                                onClick={() => handleDemandFollowup(record)}
                                style={{ width: '100%', height: 34 }}
                              >
                                销售跟进
                              </Button>
                            </Col>
                          </Row>
                        )}
                      </div>
                    </>
                  )}
                </Card>
              );
            })
          ) : (
            <Empty description="暂无需求数据" />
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
        />
      )}

      {/* 需求详情 */}
      <Modal
        title="需求详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={900}
      >
        {selectedRecord && (
          <div>
            <Title level={5}>需求信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>客户名称：</Text>{selectedRecord.universityName}</Col>
                <Col span={8}><Text strong>合作产品：</Text>{selectedRecord.cooperationProduct || '-'}</Col>
                <Col span={8}>
                  <Text strong>经营类型：</Text>
                  <Tag color={selectedRecord.managementType === '新拓' ? 'blue' : selectedRecord.managementType === '续约' ? 'green' : 'purple'}>
                    {selectedRecord.managementType}
                  </Tag>
                </Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}>
                  <Text strong>商机状态：</Text>
                  <Tag color="blue">{selectedRecord.opportunityStatus}</Tag>
                </Col>
                <Col span={8}><Text strong>预估收入：</Text>{selectedRecord.estimatedRevenue ? `${selectedRecord.estimatedRevenue}万` : '-'}</Col>
                <Col span={8}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>合作模式：</Text>{selectedRecord.cooperationMode || '-'}</Col>
                <Col span={8}><Text strong>业务规模：</Text>{selectedRecord.businessScale || '-'}</Col>
                <Col span={8}><Text strong>在籍人数：</Text>{selectedRecord.enrolledCount || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>合作形式：</Text>{selectedRecord.cooperationForm || '-'}</Col>
                <Col span={8}><Text strong>创建时间：</Text>{selectedRecord.createTime ? dayjs(selectedRecord.createTime).format('YYYY-MM-DD') : '-'}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>跟进记录</Title>
            {selectedRecord.followUpRecords && selectedRecord.followUpRecords.length > 0 ? (
              selectedRecord.followUpRecords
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

      {/* 状态变更历史弹窗 */}
      <Modal
        title="商机状态变更记录"
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
        width={800}
      >
        {selectedRecord && (
          <div>
            <Card size="small" style={{ background: '#fafafa', marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>客户名称：</Text>{selectedRecord.universityName}</Col>
                <Col span={12}><Text strong>合作产品：</Text>{selectedRecord.cooperationProduct || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>当前状态：</Text><Tag color="blue">{selectedRecord.opportunityStatus}</Tag></Col>
              </Row>
            </Card>

            <Title level={5}>变更历史</Title>
            {statusHistory.filter(h => h.demandId === selectedRecord.id).length > 0 ? (
              <Table
                size="small"
                dataSource={statusHistory.filter(h => h.demandId === selectedRecord.id)}
                rowKey="id"
                pagination={false}
                columns={[
                  { title: '变更时间', dataIndex: 'changeTime', key: 'changeTime', width: 160, render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm') },
                  { title: '变更人', dataIndex: 'changer', key: 'changer', width: 100 },
                  { title: '变更前状态', dataIndex: 'oldStatus', key: 'oldStatus', width: 120, render: (status: string) => <Tag>{status}</Tag> },
                  { title: '变更后状态', dataIndex: 'newStatus', key: 'newStatus', width: 120, render: (status: string) => <Tag color="green">{status}</Tag> },
                ]}
              />
            ) : (
              <Text type="secondary">暂无状态变更记录</Text>
            )}
          </div>
        )}
      </Modal>

      {/* 新建/编辑需求 - 响应式布局 */}
      <Modal
        title={editingRecord?.opportunityStatus === '成功' ? '查看商机（已成功不可编辑）' : editingRecord ? '编辑需求' : '新建需求'}
        open={modalVisible}
        onOk={editingRecord?.opportunityStatus === '成功' ? () => setModalVisible(false) : handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={isMobile ? '95%' : 800}
        okText={editingRecord?.opportunityStatus === '成功' ? '关闭' : '保存'}
        closable={editingRecord?.opportunityStatus !== '成功'}
        maskClosable={editingRecord?.opportunityStatus !== '成功'}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={form} layout="vertical" disabled={editingRecord?.opportunityStatus === '成功'} size={isMobile ? 'large' : 'middle'}>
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
              <Col xs={24} sm={12}>
                <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
                  {editingRecord ? (
                    <Input disabled style={{ borderRadius: 20 }} />
                  ) : (
                    <Select
                      showSearch
                      placeholder="选择客户"
                      style={{ borderRadius: 20 }}
                      filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                      options={universityList.map(u => ({ value: u.schoolName, label: u.schoolName }))}
                    />
                  )}
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="cooperationProduct"
                  label="合作产品"
                  rules={[{ required: true, message: '请选择合作产品' }]}
                >
                  {editingRecord ? (
                    <Input disabled value={editingRecord.cooperationProduct} style={{ borderRadius: 20 }} />
                  ) : (
                    <Cascader
                      placeholder="请选择产品分类 > 产品"
                      options={productCascadeOptions}
                      expandTrigger="hover"
                      displayRender={(labels) => labels.join(' > ')}
                      style={{ width: '100%', borderRadius: 20 }}
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 8]}>
              <Col xs={24} sm={12}>
                <Form.Item name="opportunityStatus" label="商机状态" rules={[{ required: true }]}>
                  {editingRecord?.opportunityStatus === '成功' ? (
                    <Input disabled value="成功" suffix={<Tag color="green">已成功</Tag>} style={{ borderRadius: 20 }} />
                  ) : (
                    <Select options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} style={{ borderRadius: 20 }} />
                  )}
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                  {editingRecord?.opportunityStatus === '成功' ? (
                    <Input disabled style={{ borderRadius: 20 }} />
                  ) : (
                    <Select showSearch options={systemUsers} style={{ borderRadius: 20 }} />
                  )}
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
              borderLeft: isMobile ? '3px solid #722ed1' : undefined,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col xs={24} sm={12}>
                <Form.Item name="estimatedRevenue" label="预估收入(万元)" rules={[{ required: true }]}>
                  <Input type="number" placeholder="0" style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="cooperationMode" label="合作模式">
                  <Select placeholder="请选择" allowClear options={COOPERATION_MODES.map(m => ({ value: m, label: m }))} style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 8]}>
              <Col xs={24} sm={12}>
                <Form.Item name="businessScale" label="业务规模">
                  <Input placeholder="请输入" style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="enrolledCount" label="在籍人数">
                  <Input type="number" placeholder="0" style={{ borderRadius: 20 }} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 销售动作指标卡片 */}
          <Card
            size="small"
            title={
              <Space>
                <ClockCircleOutlined style={{ color: '#1890ff' }} />
                <span>销售动作指标</span>
              </Space>
            }
            style={{
              marginBottom: 16,
              borderRadius: 12,
            }}
          >
            <Row gutter={[12, 8]}>
              <Col xs={12} sm={8}>
                <Form.Item name="hasDemo" label="产品演示" valuePropName="checked">
                  <Radio.Group>
                    <Radio value={true}>是</Radio>
                    <Radio value={false}>否</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col xs={12} sm={8}>
                <Form.Item name="hasProposal" label="方案介绍" valuePropName="checked">
                  <Radio.Group>
                    <Radio value={true}>是</Radio>
                    <Radio value={false}>否</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col xs={12} sm={8}>
                <Form.Item name="hasQuotation" label="报价" valuePropName="checked">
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
                style={{ borderRadius: 20 }}
              />
            </Form.Item>
          </Card>

          {/* 招投标动作指标卡片 */}
          {showBiddingFields && (
            <Card
              size="small"
              title={
                <Space>
                  <CheckCircleOutlined style={{ color: '#fa8c16' }} />
                  <span>招投标动作指标</span>
                </Space>
              }
              style={{
                marginBottom: 16,
                borderRadius: 12,
              }}
            >
              <Row gutter={[12, 8]}>
                <Col xs={12} sm={8}>
                  <Form.Item name="hasBiddingParam" label="沟通招标参数" valuePropName="checked">
                    <Radio.Group>
                      <Radio value={true}>是</Radio>
                      <Radio value={false}>否</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item name="hasBiddingAgency" label="对接招标代理" valuePropName="checked">
                    <Radio.Group>
                      <Radio value={true}>是</Radio>
                      <Radio value={false}>否</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item name="hasProcurementOffice" label="对接资产处/招标办" valuePropName="checked">
                    <Radio.Group>
                      <Radio value={true}>是</Radio>
                      <Radio value={false}>否</Radio>
                    </Radio.Group>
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
        width={700}
      >
        <Form form={presalesForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="demandId" label="关联需求" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="applyDate" label="申请日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="applyType" label="申请类型" rules={[{ required: true }]}>
                <Select placeholder="请选择" options={[
                  { value: '产品演示', label: '产品演示' },
                  { value: '技术方案', label: '技术方案' },
                  { value: '方案报价', label: '方案报价' },
                  { value: 'POC测试', label: 'POC测试' },
                  { value: '其他', label: '其他' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="priority" label="优先级">
                <Select placeholder="请选择" options={[
                  { value: '紧急', label: '紧急' },
                  { value: '高', label: '高' },
                  { value: '中', label: '中' },
                  { value: '低', label: '低' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="expectDate" label="期望完成日期">
                <DatePicker style={{ width: '100%' }} />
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

      {/* 申请试用弹窗 */}
      <Modal
        title="申请试用"
        open={trialModalVisible}
        onOk={handleTrialSubmit}
        onCancel={() => {
          setTrialModalVisible(false);
          setTrialSelectedDemand(null);
        }}
        width={700}
      >
        <Form form={trialForm} layout="vertical">
          <Card size="small" style={{ background: '#fafafa', marginBottom: 16 }}>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>客户名称：</Text>{trialSelectedDemand?.universityName}</Col>
              <Col span={12}><Text strong>合作产品：</Text>{trialSelectedDemand?.cooperationProduct}</Col>
            </Row>
          </Card>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="applyDate" label="申请日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="projectType" label="项目分类" rules={[{ required: true }]}>
                <Input disabled defaultValue="试用项目" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="expectedTrialStart" label="期望试用开始日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="expectedTrialEnd" label="期望试用结束日期">
                <DatePicker style={{ width: '100%' }} />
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

      {/* 销售跟进弹窗 - 与客户信息页面销售跟进完全一致 */}
      <Modal
        title="销售跟进"
        open={followupModalVisible}
        onOk={handleFollowupSubmit}
        onCancel={() => {
          setFollowupModalVisible(false);
          setFollowupSelectedDemand(null);
          setIsCheckedIn(false);
        }}
        width={isMobile ? '95%' : 700}
        styles={{ body: { padding: isMobile ? 8 : 24 } }}
      >
        <Form form={followupForm} layout="vertical" size={isMobile ? 'large' : 'middle'}>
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
                  <Select
                    style={{ borderRadius: 20 }}
                    onChange={handleFollowupMethodChange}
                    options={[
                      { value: '拜访', label: '拜访' },
                      { value: '电话', label: '电话' },
                      { value: '微信', label: '微信' },
                      { value: '邮件', label: '邮件' },
                      { value: '纪要', label: '纪要' },
                    ]}
                  />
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
          {followupMethod === '拜访' && (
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
                  <Text style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>正在定位中...</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>请稍候，正在获取您的位置</Text>
                </div>
              )}

              {isCheckedIn && !isLocating && (
                <div style={{ padding: isMobile ? 12 : 16 }}>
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
    </PageContainer>
  );
};

export default DemandListPage;
