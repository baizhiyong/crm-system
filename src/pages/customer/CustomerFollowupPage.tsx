import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, Tag, message, Card, Row, Col, Typography, Timeline, Badge, InputNumber } from 'antd';
import { useMediaQuery } from 'react-responsive';
import { PlusOutlined, SearchOutlined, EnvironmentOutlined, PhoneOutlined, TeamOutlined, ClockCircleOutlined, AimOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { UniversityInfo, Demand, User, OPPORTUNITY_STATUS } from '@/types';

const { Text, Title } = Typography;
const { TextArea } = Input;

interface FollowupRecord {
  id: string;
  universityName: string;
  demandId?: string;
  demandNo?: string;
  followupMethod: string;
  followupPurpose?: string;
  followupFeedback?: string;
  followupContent: string;
  opportunityStatus?: string;
  nextPlan?: string;
  followupDate: string;
  salesPerson: string;
  attachments?: string[];
  longitude?: number;
  latitude?: number;
  location?: string;
  checkInTime?: string; // 打卡时间，精确到时分秒
}

// 跟进方式选项
const FOLLOWUP_METHODS = [
  { value: '拜访', label: '拜访' },
  { value: '电话', label: '电话' },
  { value: '微信', label: '微信' },
  { value: '邮件', label: '邮件' },
  { value: '纪要', label: '纪要' },
];

const CustomerFollowupPage: React.FC = () => {
  const [customerData, setCustomerData] = useState<UniversityInfo[]>([]);
  const [demandData, setDemandData] = useState<Demand[]>([]);
  const [userData, setUserData] = useState<User[]>([]);
  const [followupData, setFollowupData] = useState<FollowupRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<FollowupRecord | null>(null);
  const [form] = Form.useForm();
  const [searchCustomer, setSearchCustomer] = useState<string | undefined>();
  const [searchMethod, setSearchMethod] = useState<string | undefined>();
  const [searchSales, setSearchSales] = useState<string | undefined>();
  const [selectedMethod, setSelectedMethod] = useState<string>('拜访');
  const [isLocating, setIsLocating] = useState(false);
  // 关联需求时显示商机状态
  const [hasSelectedDemand, setHasSelectedDemand] = useState(false);

  // 响应式布局检测 - 移动端使用卡片视图
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [customerResult, demandResult, userResult] = await Promise.all([
        apiService.getUniversityInfos(),
        apiService.getDemands(),
        apiService.getUsers(),
      ]);
      setCustomerData(customerResult);
      setDemandData(demandResult);
      setUserData(userResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFollowup = () => {
    form.resetFields();
    form.setFieldsValue({ followupDate: dayjs(), followupMethod: '拜访' });
    setSelectedMethod('拜访');
    setModalVisible(true);
  };

  // 拜访打卡函数
  const handleCheckIn = () => {
    if (!navigator.geolocation) {
      message.error('浏览器不支持定位功能');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const now = dayjs();
        form.setFieldsValue({
          checkInInfo: `${position.coords.longitude.toFixed(6)}, ${position.coords.latitude.toFixed(6)}`,
          checkInTime: now,
        });
        setIsLocating(false);
        message.success('打卡成功');
      },
      (error) => {
        setIsLocating(false);
        message.error('打卡失败，请检查定位权限');
      }
    );
  };

  // 跟进方式变更
  const handleMethodChange = (value: string) => {
    setSelectedMethod(value);
  };

  // 关联需求变更
  const handleDemandChange = (value: string | undefined) => {
    setHasSelectedDemand(!!value);
    if (!value) {
      form.setFieldsValue({ opportunityStatus: undefined, newOpportunityStatus: undefined });
    }
  };

  const handleViewDetail = (record: FollowupRecord) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const customer = customerData.find(c => c.schoolName === values.universityName);
      const demand = values.demandId ? demandData.find(d => d.id === values.demandId) : null;

      // 从打卡信息中解析经纬度
      let longitude: number | undefined;
      let latitude: number | undefined;
      if (values.checkInInfo) {
        const parts = values.checkInInfo.split(',');
        if (parts.length === 2) {
          longitude = parseFloat(parts[0].trim());
          latitude = parseFloat(parts[1].trim());
        }
      }

      const newRecord: FollowupRecord = {
        id: `fu_${Date.now()}`,
        universityName: values.universityName,
        demandId: values.demandId,
        demandNo: demand?.demandNo,
        followupMethod: values.followupMethod,
        followupPurpose: values.followupPurpose,
        followupFeedback: values.followupFeedback,
        followupContent: values.followupContent,
        opportunityStatus: values.opportunityStatus,
        nextPlan: values.nextPlan,
        followupDate: values.followupDate?.format ? values.followupDate.format('YYYY-MM-DD') : values.followupDate,
        salesPerson: values.salesPerson || '当前用户',
        longitude,
        latitude,
        checkInTime: values.checkInTime?.format ? values.checkInTime.format('YYYY-MM-DD HH:mm:ss') : values.checkInTime,
      };

      setFollowupData(prev => [newRecord, ...prev]);
      message.success('跟进记录已保存');
      setModalVisible(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case '拜访': return <EnvironmentOutlined />;
      case '电话': return <PhoneOutlined />;
      case '微信': return <TeamOutlined />;
      case '邮件': return <FileTextOutlined />;
      case '纪要': return <ClockCircleOutlined />;
      default: return <PhoneOutlined />;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case '拜访': return 'blue';
      case '电话': return 'green';
      case '微信': return 'cyan';
      case '邮件': return 'orange';
      case '纪要': return 'purple';
      default: return 'default';
    }
  };

  const getMethodText = (method: string) => {
    return method;
  };

  const filteredData = followupData.filter(item => {
    const customerMatch = !searchCustomer || item.universityName.includes(searchCustomer);
    const methodMatch = !searchMethod || item.followupMethod === searchMethod;
    const salesMatch = !searchSales || item.salesPerson === searchSales;
    return customerMatch && methodMatch && salesMatch;
  });

  const columns = [
    {
      title: '跟进日期',
      dataIndex: 'followupDate',
      key: 'followupDate',
      width: 100,
    },
    {
      title: '客户名称',
      dataIndex: 'universityName',
      key: 'universityName',
      width: 150,
    },
    {
      title: '需求编号',
      dataIndex: 'demandNo',
      key: 'demandNo',
      width: 120,
      render: (text: string) => text || '-',
    },
    {
      title: '跟进方式',
      dataIndex: 'followupMethod',
      key: 'followupMethod',
      width: 100,
      render: (method: string) => (
        <Tag icon={getMethodIcon(method)} color={getMethodColor(method)}>
          {getMethodText(method)}
        </Tag>
      ),
    },
    {
      title: '商机状态',
      dataIndex: 'opportunityStatus',
      key: 'opportunityStatus',
      width: 100,
      render: (status: string) => status || '-',
    },
    {
      title: '跟进内容',
      dataIndex: 'followupContent',
      key: 'followupContent',
      ellipsis: true,
    },
    {
      title: '销售负责人',
      dataIndex: 'salesPerson',
      key: 'salesPerson',
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: FollowupRecord) => (
        <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <PageContainer
      title="需求跟进"
      subtitle="管理销售跟进记录，支持拜访打卡和电话跟进"
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFollowup}>
          新建跟进
        </Button>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="选择客户"
            allowClear
            showSearch
            style={{ width: '100%' }}
            value={searchCustomer}
            onChange={setSearchCustomer}
            options={customerData.map(c => ({ value: c.schoolName, label: c.schoolName }))}
          />
        </Col>
        <Col xs={24} sm={12} md={4}>
          <Select
            placeholder="跟进方式"
            allowClear
            style={{ width: '100%' }}
            value={searchMethod}
            onChange={setSearchMethod}
            options={FOLLOWUP_METHODS}
          />
        </Col>
        <Col xs={24} sm={12} md={4}>
          <Select
            placeholder="销售负责人"
            allowClear
            style={{ width: '100%' }}
            value={searchSales}
            onChange={setSearchSales}
            options={userData.map(u => ({ value: u.name, label: u.name }))}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
      />

      {/* 新建跟进 */}
      <Modal
        title="新建销售跟进"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => { setModalVisible(false); setHasSelectedDemand(false); }}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
                <Select
                  showSearch
                  placeholder="选择客户"
                  options={customerData.map(c => ({ value: c.schoolName, label: c.schoolName }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="demandId" label="关联需求">
                <Select
                  placeholder="选择需求（可选）"
                  allowClear
                  onChange={handleDemandChange}
                  options={demandData.map(d => ({ value: d.id, label: `${d.demandNo || d.id} - ${d.cooperationProduct}` }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="followupMethod" label="跟进方式" rules={[{ required: true }]}>
                <Select
                  options={FOLLOWUP_METHODS}
                  onChange={handleMethodChange}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="followupDate" label="跟进日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          {/* 拜访时显示打卡按钮 */}
          {selectedMethod === '拜访' && (
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item label="打卡">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <Button
                        type="primary"
                        icon={<AimOutlined />}
                        onClick={handleCheckIn}
                        loading={isLocating}
                      >
                        拜访打卡
                      </Button>
                      <Form.Item name="checkInInfo" noStyle>
                        <Input
                          placeholder="经纬度信息（打卡后自动填充）"
                          style={{ width: 280 }}
                          disabled
                        />
                      </Form.Item>
                    </Space>
                    <Form.Item name="checkInTime" noStyle>
                      <DatePicker
                        showTime={{ format: 'HH:mm:ss' }}
                        format="YYYY-MM-DD HH:mm:ss"
                        placeholder="打卡时间（打卡后自动填充）"
                        style={{ width: 280 }}
                        disabled
                      />
                    </Form.Item>
                  </Space>
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="followupPurpose" label="跟进目的">
                <Input placeholder="请输入跟进目的" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="followupFeedback" label="跟进反馈">
                <Input placeholder="请输入跟进反馈" />
              </Form.Item>
            </Col>
          </Row>

          {/* 关联需求时显示商机状态 */}
          {hasSelectedDemand && (
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="opportunityStatus" label="商机状态">
                  <Select placeholder="当前商机状态" options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="newOpportunityStatus" label="商机状态变更为">
                  <Select placeholder="变更为" allowClear options={OPPORTUNITY_STATUS.map(s => ({ value: s, label: s }))} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Form.Item name="followupContent" label="跟进内容" rules={[{ required: true }]}>
            <TextArea autoSize={{ minRows: isMobile ? 8 : 4, maxRows: isMobile ? 16 : 10 }} placeholder="请输入跟进内容" style={{ borderRadius: 12, minHeight: isMobile ? 160 : 'auto' }} />
          </Form.Item>

          <Form.Item name="nextPlan" label="下一步计划">
            <Input placeholder="请输入下一步跟进计划" />
          </Form.Item>

          <Form.Item name="salesPerson" label="销售负责人" hidden>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情 */}
      <Modal
        title="跟进详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[<Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>]}
        width={600}
      >
        {selectedRecord && (
          <div>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>客户名称：</Text>{selectedRecord.universityName}</Col>
              <Col span={12}><Text strong>需求编号：</Text>{selectedRecord.demandNo || '-'}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Text strong>跟进方式：</Text>
                <Tag icon={getMethodIcon(selectedRecord.followupMethod)} color={getMethodColor(selectedRecord.followupMethod)}>
                  {getMethodText(selectedRecord.followupMethod)}
                </Tag>
              </Col>
              <Col span={12}><Text strong>跟进日期：</Text>{selectedRecord.followupDate}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>商机状态：</Text>{selectedRecord.opportunityStatus || '-'}</Col>
              <Col span={12}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
            </Row>
            {selectedRecord.followupMethod === '拜访' && selectedRecord.checkInTime && (
              <Row gutter={[16, 8]}>
                <Col span={24}>
                  <Card size="small" style={{ marginTop: 8, backgroundColor: '#f6ffed', borderColor: '#52c41a' }}>
                    <Row gutter={[16, 8]}>
                      <Col span={12}>
                        <Text strong>打卡时间：</Text>{selectedRecord.checkInTime}
                      </Col>
                      <Col span={12}>
                        <Text strong>经纬度：</Text>
                        {selectedRecord.longitude && selectedRecord.latitude
                          ? `${selectedRecord.longitude.toFixed(6)}, ${selectedRecord.latitude.toFixed(6)}`
                          : '-'}
                      </Col>
                    </Row>
                  </Card>
                </Col>
              </Row>
            )}
            <div style={{ marginTop: 16 }}>
              <Text strong>跟进内容：</Text>
              <Card size="small" style={{ marginTop: 8 }}>{selectedRecord.followupContent}</Card>
            </div>
            {selectedRecord.nextPlan && (
              <div style={{ marginTop: 16 }}>
                <Text strong>下一步计划：</Text>
                <Card size="small" style={{ marginTop: 8 }}>{selectedRecord.nextPlan}</Card>
              </div>
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default CustomerFollowupPage;
