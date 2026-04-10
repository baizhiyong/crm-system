import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card, Row, Col, Typography, Divider, Statistic, Empty, Tabs } from 'antd';
import { SearchOutlined, CheckCircleOutlined, ClockCircleOutlined, FileTextOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService, users } from '@/services/mockData';
import { PresalesSupport, PresalesRequest, Demand } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

const PresalesSupportPage: React.FC = () => {
  // 响应式布局 - 移动端使用卡片视图
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  // 需求列表
  const [demands, setDemands] = useState<Demand[]>([]);
  const [demandsLoading, setDemandsLoading] = useState(false);

  // 售前申请记录列表
  const [requests, setRequests] = useState<PresalesRequest[]>([
    { id: 'pr_1', demandId: 'd_1', universityName: '复旦大学', applicant: '王销售', applyTime: '2024-02-01', supportType: '产品演示', supportContent: '需要演示成教平台核心功能，包括课程管理、学员管理等模块', expectedTime: '2024-02-10', priority: '高', status: 'processing', assignedPerson: '售前工程师1', feedback: '' },
    { id: 'pr_2', demandId: 'd_2', universityName: '中国科学技术大学', applicant: '王销售', applyTime: '2024-02-05', supportType: '方案介绍', supportContent: '需要提供非学历平台定制化方案', expectedTime: '2024-02-15', priority: '中', status: 'processing', assignedPerson: '售前工程师2', feedback: '' },
    { id: 'pr_3', demandId: 'd_3', universityName: '北京大学', applicant: '李销售', applyTime: '2024-02-08', supportType: '招投标支持', supportContent: '协助编写招标文件', expectedTime: '2024-02-20', priority: '高', status: 'pending', feedback: '' },
    { id: 'pr_4', demandId: 'd_4', universityName: '清华大学', applicant: '李销售', applyTime: '2024-02-10', supportType: '技术交流', supportContent: '技术方案交流', expectedTime: '2024-02-25', priority: '低', status: 'assigned', assignedPerson: '售前工程师1', feedback: '' },
    { id: 'pr_5', demandId: 'd_1', universityName: '复旦大学', applicant: '王销售', applyTime: '2024-01-20', supportType: '产品演示', supportContent: '演示成教平台功能', expectedTime: '2024-01-25', priority: '中', status: 'completed', assignedPerson: '售前工程师2', feedback: '演示效果良好，客户反馈积极' },
  ]);

  // 售前支持记录列表
  const [supports, setSupports] = useState<PresalesSupport[]>([
    { id: 'ps_1', demandId: 'd_1', customerName: '复旦大学', supportType: '产品演示', supportPurpose: '演示成教平台核心功能', supportFeedback: '演示效果良好，客户有意向深入了解', supportPerson: '售前工程师1', supportTime: '2024-02-10', relatedRequestId: 'pr_1' },
    { id: 'ps_2', demandId: 'd_1', customerName: '复旦大学', supportType: '产品演示', supportPurpose: '演示成教平台功能', supportFeedback: '演示效果良好', supportPerson: '售前工程师2', supportTime: '2024-01-25', relatedRequestId: 'pr_5' },
  ]);

  const [detailVisible, setDetailVisible] = useState(false);
  const [supportModalVisible, setSupportModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PresalesRequest | null>(null);
  const [relatedDemand, setRelatedDemand] = useState<Demand | null>(null);
  const [demandDetailExpanded, setDemandDetailExpanded] = useState(true);
  const [supportForm] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchSupportName, setSearchSupportName] = useState('');
  const [searchSupportType, setSearchSupportType] = useState<string | undefined>();

  // 加载需求数据
  useEffect(() => {
    loadDemands();
  }, []);

  const loadDemands = async () => {
    setDemandsLoading(true);
    try {
      const result = await apiService.getDemands();
      setDemands(result);
    } catch (error) {
      console.error('加载需求失败', error);
    } finally {
      setDemandsLoading(false);
    }
  };

  // 根据需求ID获取需求详情
  const getDemandById = (demandId: string): Demand | undefined => {
    return demands.find(d => d.id === demandId);
  };

  // 获取商机状态颜色
  const getOpportunityStatusColor = (status: string) => {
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

  // 获取售前人员列表
  const presalesUsers = users
    .filter(u => u.roles.includes('售前工程师') || u.roles.includes('售前总监'))
    .map(u => ({
      value: u.name,
      label: `${u.name} (${u.department})`,
    }));

  // 过滤申请记录
  const filteredRequests = requests.filter(item => {
    const nameMatch = !searchName || item.universityName.includes(searchName);
    const statusMatch = !searchStatus || item.status === searchStatus;
    return nameMatch && statusMatch;
  });

  // 过滤支持记录
  const filteredSupports = supports.filter(item => {
    const nameMatch = !searchSupportName || item.customerName.includes(searchSupportName);
    const typeMatch = !searchSupportType || item.supportType === searchSupportType;
    return nameMatch && typeMatch;
  });

  // 统计各状态数量
  const statsData = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    assigned: requests.filter(r => r.status === 'assigned').length,
    processing: requests.filter(r => r.status === 'processing').length,
    completed: requests.filter(r => r.status === 'completed').length,
  };

  // 分配售前人员
  const handleAssign = (record: PresalesRequest) => {
    Modal.confirm({
      title: '分配售前人员',
      content: (
        <div style={{ padding: '16px 0' }}>
          <p style={{ marginBottom: 16 }}>
            <Text strong>高校：</Text>{record.universityName}
          </p>
          <p style={{ marginBottom: 16 }}>
            <Text strong>支持类型：</Text>{record.supportType}
          </p>
          <Select
            placeholder="选择售前人员"
            style={{ width: '100%' }}
            options={presalesUsers}
            onChange={(value) => {
              setRequests(prev => prev.map(r =>
                r.id === record.id
                  ? { ...r, assignedPerson: value, status: 'assigned' }
                  : r
              ));
              message.success('分配成功');
            }}
          />
        </div>
      ),
      okText: '取消',
      cancelText: '关闭',
    });
  };

  // 开始处理（更新状态为进行中）
  const handleStartProcess = (record: PresalesRequest) => {
    setRequests(prev => prev.map(r =>
      r.id === record.id
        ? { ...r, status: 'processing' }
        : r
    ));
    message.success('已开始处理');
  };

  // 查看申请详情
  const handleViewDetail = (record: PresalesRequest) => {
    setSelectedRequest(record);
    const demand = getDemandById(record.demandId);
    setRelatedDemand(demand || null);
    setDemandDetailExpanded(true);
    setDetailVisible(true);
  };

  // 录入支持记录
  const handleAddSupportRecord = (record: PresalesRequest) => {
    setSelectedRequest(record);
    supportForm.resetFields();
    supportForm.setFieldsValue({
      relatedRequestId: record.id,
      demandId: record.demandId,
      customerName: record.universityName,
      supportType: record.supportType,
      supportPerson: record.assignedPerson,
      supportTime: dayjs().format('YYYY-MM-DD'),
    });
    setSupportModalVisible(true);
  };

  // 标记完成
  const handleComplete = (record: PresalesRequest) => {
    setRequests(prev => prev.map(r =>
      r.id === record.id
        ? { ...r, status: 'completed' }
        : r
    ));
    message.success('已标记为完成');
  };

  const handleSubmitSupport = async () => {
    try {
      const values = await supportForm.validateFields();
      const newSupport: PresalesSupport = {
        ...values,
        id: `ps_${Date.now()}`,
        supportPurpose: values.supportPurpose || '',
        supportFeedback: values.supportFeedback || '',
      };

      setSupports(prev => [...prev, newSupport]);

      if (values.markCompleted) {
        setRequests(prev => prev.map(r =>
          r.id === selectedRequest?.id
            ? { ...r, status: 'completed', feedback: values.supportFeedback }
            : r
        ));
      }

      setSupportModalVisible(false);
      message.success('支持记录录入成功');
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 获取申请状态标签颜色
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'pending': 'orange',
      'assigned': 'blue',
      'processing': 'processing',
      'completed': 'green',
    };
    return colors[status] || 'default';
  };

  // 获取状态中文名
  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      'pending': '待分配',
      'assigned': '已分配',
      'processing': '进行中',
      'completed': '已完成',
    };
    return texts[status] || status;
  };

  // 桌面端表格列定义
  const columns = [
    { title: '高校名称', dataIndex: 'universityName', key: 'universityName', width: 120 },
    {
      title: '合作产品',
      key: 'cooperationProduct',
      width: 120,
      render: (_: any, record: PresalesRequest) => {
        const demand = getDemandById(record.demandId);
        return demand ? <Text>{demand.cooperationProduct || '-'}</Text> : <Text type="secondary">-</Text>;
      },
    },
    { title: '申请人', dataIndex: 'applicant', key: 'applicant', width: 80 },
    { title: '支持类型', dataIndex: 'supportType', key: 'supportType', width: 100, render: (type: string) => <Tag color="purple">{type}</Tag> },
    { title: '期望时间', dataIndex: 'expectedTime', key: 'expectedTime', width: 100 },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 70, render: (p: string) => <Tag color={p === '高' ? 'red' : p === '中' ? 'orange' : 'green'}>{p}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', width: 90, render: (status: string) => <Tag color={getStatusColor(status)} icon={status === 'completed' ? <CheckCircleOutlined /> : <ClockCircleOutlined />}>{getStatusText(status)}</Tag> },
    { title: '分配人员', dataIndex: 'assignedPerson', key: 'assignedPerson', width: 110, render: (person: string) => person || <Text type="secondary">待分配</Text> },
    {
      title: '操作',
      key: 'action',
      width: 260,
      render: (_: any, record: PresalesRequest) => (
        <Space size="small" wrap>
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>详情</Button>
          {record.status === 'pending' && (
            <Button type="link" size="small" onClick={() => handleAssign(record)}>分配</Button>
          )}
          {(record.status === 'assigned' || record.status === 'processing') && (
            <>
              {record.status === 'assigned' && (
                <Button type="link" size="small" onClick={() => handleStartProcess(record)}>开始处理</Button>
              )}
              <Button type="primary" size="small" icon={<FileTextOutlined />} onClick={() => handleAddSupportRecord(record)}>录入记录</Button>
            </>
          )}
          {record.status === 'processing' && (
            <Button type="link" size="small" onClick={() => handleComplete(record)}>完成</Button>
          )}
        </Space>
      ),
    },
  ];

  // 桌面端支持记录列
  const supportColumns = [
    { title: '高校名称', dataIndex: 'customerName', key: 'customerName', width: 120 },
    {
      title: '合作产品',
      key: 'cooperationProduct',
      width: 120,
      render: (_: any, record: PresalesSupport) => {
        const relatedRequest = requests.find(r => r.id === record.relatedRequestId);
        if (relatedRequest) {
          const demand = getDemandById(relatedRequest.demandId);
          return demand ? <Text>{demand.cooperationProduct || '-'}</Text> : <Text type="secondary">-</Text>;
        }
        return <Text type="secondary">-</Text>;
      },
    },
    { title: '支持类型', dataIndex: 'supportType', key: 'supportType', width: 100, render: (type: string) => <Tag color="blue">{type}</Tag> },
    { title: '支持人员', dataIndex: 'supportPerson', key: 'supportPerson', width: 100 },
    { title: '支持时间', dataIndex: 'supportTime', key: 'supportTime', width: 100 },
    {
      title: '关联申请',
      key: 'relatedRequest',
      width: 180,
      render: (_: any, record: PresalesSupport) => {
        const relatedRequest = requests.find(r => r.id === record.relatedRequestId);
        return relatedRequest ? (
          <Tag icon={<FileTextOutlined />} color="cyan">
            {relatedRequest.universityName} - {relatedRequest.supportType}
          </Tag>
        ) : <Text type="secondary">-</Text>;
      },
    },
    { title: '支持目的', dataIndex: 'supportPurpose', key: 'supportPurpose', ellipsis: true },
    { title: '支持反馈', dataIndex: 'supportFeedback', key: 'supportFeedback', ellipsis: true },
  ];

  return (
    <PageContainer
      title="售前支持"
      subtitle="管理售前资源申请，录入售前支持记录"
      breadcrumb={[{ label: '需求管理' }, { label: '售前支持' }]}
    >
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="总申请数" value={statsData.total} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="待分配" value={statsData.pending} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="进行中" value={statsData.processing} valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="已完成" value={statsData.completed} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
      </Row>

      {/* 分页签展示 */}
      <Tabs
        defaultActiveKey="request"
        type="card"
        size="small"
        items={[
          {
            key: 'request',
            label: `售前申请记录 (${filteredRequests.length})`,
            children: (
              <div>
                {/* 搜索筛选 */}
                <div style={{ marginBottom: 16 }}>
                  <Space wrap size={isMobile ? 8 : 12}>
                    <Input
                      placeholder="搜索高校名称"
                      prefix={<SearchOutlined />}
                      value={searchName}
                      onChange={e => setSearchName(e.target.value)}
                      allowClear
                      style={{ width: isMobile ? '100%' : 200 }}
                    />
                    <Select
                      placeholder="选择状态"
                      allowClear
                      style={{ width: isMobile ? 100 : 120 }}
                      value={searchStatus}
                      onChange={setSearchStatus}
                      options={[
                        { value: 'pending', label: '待分配' },
                        { value: 'assigned', label: '已分配' },
                        { value: 'processing', label: '进行中' },
                        { value: 'completed', label: '已完成' },
                      ]}
                    />
                  </Space>
                </div>

                {/* 移动端卡片视图 / 桌面端表格视图 */}
                {isMobile ? (
                  <div>
                    {filteredRequests.length === 0 ? (
                      <Empty description="暂无数据" />
                    ) : (
                      filteredRequests.map(record => (
                        <Card
                          key={record.id}
                          size="small"
                          style={{ marginBottom: 12 }}
                          title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontWeight: 500 }}>{record.universityName}</span>
                              <Tag color={getStatusColor(record.status)} icon={record.status === 'completed' ? <CheckCircleOutlined /> : <ClockCircleOutlined />}>{getStatusText(record.status)}</Tag>
                            </div>
                          }
                        >
                          <div style={{ fontSize: 12 }}>
                            <Row gutter={[8, 4]}>
                              <Col span={24}>
                                <span style={{ color: '#999' }}>合作产品：</span>{getDemandById(record.demandId)?.cooperationProduct || '-'}
                              </Col>
                              <Col span={24}>
                                <span style={{ color: '#999' }}>支持类型：</span><Tag color="purple">{record.supportType}</Tag>
                              </Col>
                              <Col span={24}>
                                <span style={{ color: '#999' }}>申请人：</span>{record.applicant}
                              </Col>
                              <Col span={24}>
                                <span style={{ color: '#999' }}>期望时间：</span>{record.expectedTime}
                              </Col>
                              <Col span={24}>
                                <span style={{ color: '#999' }}>优先级：</span><Tag color={record.priority === '高' ? 'red' : record.priority === '中' ? 'orange' : 'green'}>{record.priority}</Tag>
                              </Col>
                              <Col span={24}>
                                <span style={{ color: '#999' }}>分配人员：</span>{record.assignedPerson || <Text type="secondary">待分配</Text>}
                              </Col>
                            </Row>
                          </div>
                          {/* 移动端功能按钮 */}
                          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
                            <Space wrap size={[8, 8]}>
                              <Button type="text" size="small" onClick={() => handleViewDetail(record)}>详情</Button>
                              {record.status === 'pending' && (
                                <Button type="text" size="small" onClick={() => handleAssign(record)}>分配</Button>
                              )}
                              {record.status === 'assigned' && (
                                <Button type="text" size="small" onClick={() => handleStartProcess(record)}>开始处理</Button>
                              )}
                              {(record.status === 'assigned' || record.status === 'processing') && (
                                <Button type="primary" size="small" icon={<FileTextOutlined />} onClick={() => handleAddSupportRecord(record)}>录入记录</Button>
                              )}
                              {record.status === 'processing' && (
                                <Button type="text" size="small" onClick={() => handleComplete(record)}>完成</Button>
                              )}
                            </Space>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                ) : (
                  <Table
                    columns={columns}
                    dataSource={filteredRequests}
                    rowKey="id"
                    pagination={{
                      total: filteredRequests.length,
                      pageSize: 10,
                      showTotal: (total) => `共 ${total} 条`,
                    }}
                  />
                )}
              </div>
            ),
          },
          {
            key: 'support',
            label: `售前支持记录 (${filteredSupports.length})`,
            children: (
              <div>
                {/* 支持记录搜索筛选 */}
                <div style={{ marginBottom: 16 }}>
                  <Space wrap size={isMobile ? 8 : 12}>
                    <Input
                      placeholder="搜索高校名称"
                      prefix={<SearchOutlined />}
                      value={searchSupportName}
                      onChange={e => setSearchSupportName(e.target.value)}
                      allowClear
                      style={{ width: isMobile ? '100%' : 200 }}
                    />
                    <Select
                      placeholder="选择支持类型"
                      allowClear
                      style={{ width: isMobile ? 120 : 140 }}
                      value={searchSupportType}
                      onChange={setSearchSupportType}
                      options={[
                        { value: '产品演示', label: '产品演示' },
                        { value: '方案介绍', label: '方案介绍' },
                        { value: '技术交流', label: '技术交流' },
                        { value: '招投标支持', label: '招投标支持' },
                        { value: '远程演示', label: '远程演示' },
                        { value: '其他', label: '其他' },
                      ]}
                    />
                  </Space>
                </div>

                {/* 移动端卡片视图 / 桌面端表格视图 */}
                {isMobile ? (
                  <div>
                    {filteredSupports.length === 0 ? (
                      <Empty description="暂无数据" />
                    ) : (
                      filteredSupports.map(record => {
                        const relatedRequest = requests.find(r => r.id === record.relatedRequestId);
                        return (
                          <Card
                            key={record.id}
                            size="small"
                            style={{ marginBottom: 12 }}
                            title={
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 500 }}>{record.customerName}</span>
                                <Tag color="blue">{record.supportType}</Tag>
                              </div>
                            }
                          >
                            <div style={{ fontSize: 12 }}>
                              <Row gutter={[8, 4]}>
                                <Col span={24}>
                                  <span style={{ color: '#999' }}>合作产品：</span>
                                  {relatedRequest ? getDemandById(relatedRequest.demandId)?.cooperationProduct || '-' : '-'}
                                </Col>
                                <Col span={24}>
                                  <span style={{ color: '#999' }}>支持人员：</span>{record.supportPerson}
                                </Col>
                                <Col span={24}>
                                  <span style={{ color: '#999' }}>支持时间：</span>{record.supportTime}
                                </Col>
                                <Col span={24}>
                                  <span style={{ color: '#999' }}>支持目的：</span>{record.supportPurpose || '-'}
                                </Col>
                                <Col span={24}>
                                  <span style={{ color: '#999' }}>支持反馈：</span>{record.supportFeedback || '-'}
                                </Col>
                              </Row>
                            </div>
                          </Card>
                        );
                      })
                    )}
                  </div>
                ) : (
                  <Table
                    columns={supportColumns}
                    dataSource={filteredSupports}
                    rowKey="id"
                    pagination={{
                      total: filteredSupports.length,
                      pageSize: 10,
                      showTotal: (total) => `共 ${total} 条`,
                    }}
                  />
                )}
              </div>
            ),
          },
        ]}
      />

      {/* 申请详情模态框 */}
      <Modal
        title="售前申请详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={isMobile ? '95%' : 900}
        styles={{ body: { maxHeight: isMobile ? '70vh' : 'none', overflowY: 'auto' } }}
      >
        {selectedRequest && (
          <div>
            {/* 售前申请信息 */}
            <Card
              size="small"
              title={
                <Space>
                  <FileTextOutlined />
                  <span>售前申请信息</span>
                </Space>
              }
              style={{ marginBottom: isMobile ? 8 : 16 }}
            >
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}><Text strong>申请编号：</Text>{selectedRequest.id}</Col>
                <Col xs={24} sm={12}>
                  <Text strong>关联需求：</Text>
                  {relatedDemand ? (
                    <Tag color="blue">{relatedDemand.demandName}</Tag>
                  ) : (
                    <Text type="secondary">{selectedRequest.demandId}</Text>
                  )}
                </Col>
              </Row>
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}><Text strong>高校名称：</Text>{selectedRequest.universityName}</Col>
                <Col xs={24} sm={12}><Text strong>申请人：</Text>{selectedRequest.applicant}</Col>
              </Row>
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}><Text strong>申请时间：</Text>{selectedRequest.applyTime}</Col>
                <Col xs={24} sm={12}><Text strong>期望时间：</Text>{selectedRequest.expectedTime}</Col>
              </Row>
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}><Text strong>支持类型：</Text><Tag color="purple">{selectedRequest.supportType}</Tag></Col>
                <Col xs={24} sm={12}><Text strong>优先级：</Text><Tag color={selectedRequest.priority === '高' ? 'red' : selectedRequest.priority === '中' ? 'orange' : 'green'}>{selectedRequest.priority}</Tag></Col>
              </Row>
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}>
                  <Text strong>状态：</Text>
                  <Tag color={getStatusColor(selectedRequest.status)} icon={selectedRequest.status === 'completed' ? <CheckCircleOutlined /> : <ClockCircleOutlined />}>
                    {getStatusText(selectedRequest.status)}
                  </Tag>
                </Col>
                <Col xs={24} sm={12}><Text strong>分配人员：</Text>{selectedRequest.assignedPerson || <Text type="secondary">待分配</Text>}</Col>
              </Row>
              <Divider style={{ margin: '8px 0' }} />
              <div>
                <Text strong>支持内容：</Text>
                <p style={{ margin: '8px 0', background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                  {selectedRequest.supportContent}
                </p>
              </div>
              {selectedRequest.feedback && (
                <div style={{ marginTop: 8 }}>
                  <Text strong>反馈：</Text>
                  <p style={{ margin: '8px 0' }}>{selectedRequest.feedback}</p>
                </div>
              )}
            </Card>

            {/* 关联需求详情 */}
            {relatedDemand ? (
              <Card
                size="small"
                title={
                  <Space>
                    <FileTextOutlined />
                    <span>关联需求详情</span>
                    <Button
                      type="text"
                      size="small"
                      icon={demandDetailExpanded ? <UpOutlined /> : <DownOutlined />}
                      onClick={() => setDemandDetailExpanded(!demandDetailExpanded)}
                    >
                      {demandDetailExpanded ? '收起' : '展开'}
                    </Button>
                  </Space>
                }
                extra={
                  <Tag color={getOpportunityStatusColor(relatedDemand.opportunityStatus)}>
                    {relatedDemand.opportunityStatus}
                  </Tag>
                }
              >
                {demandDetailExpanded && (
                  <>
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={8}><Text strong>需求编号：</Text>{relatedDemand.id}</Col>
                      <Col xs={24} sm={8}><Text strong>高校名称：</Text>{relatedDemand.universityName}</Col>
                      <Col xs={24} sm={8}>
                        <Text strong>经营类型：</Text>
                        <Tag color={relatedDemand.managementType === '新拓' ? 'blue' : relatedDemand.managementType === '续约' ? 'green' : 'purple'}>
                          {relatedDemand.managementType}
                        </Tag>
                      </Col>
                    </Row>
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={8}><Text strong>项目属性：</Text>{relatedDemand.projectAttribute}</Col>
                      <Col xs={24} sm={8}><Text strong>合作产品：</Text>{relatedDemand.cooperationProduct}</Col>
                      <Col xs={24} sm={8}><Text strong>合作模式：</Text>{relatedDemand.cooperationMode}</Col>
                    </Row>
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={8}>
                        <Text strong>预估收入：</Text>
                        {relatedDemand.estimatedRevenue ? `¥${(relatedDemand.estimatedRevenue / 10000).toFixed(0)}万` : '-'}
                      </Col>
                      <Col xs={24} sm={8}><Text strong>销售负责人：</Text>{relatedDemand.salesPerson}</Col>
                      <Col xs={24} sm={8}><Text strong>大区经理：</Text>{relatedDemand.regionalManager}</Col>
                    </Row>
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={8}><Text strong>部门负责人：</Text>{relatedDemand.departmentHead}</Col>
                      <Col xs={24} sm={8}>
                        <Text strong>业务规模：</Text>{relatedDemand.businessScale || '-'}
                      </Col>
                      <Col xs={24} sm={8}>
                        <Text strong>在籍人数：</Text>{relatedDemand.enrolledCount ? `${relatedDemand.enrolledCount}人` : '-'}
                      </Col>
                    </Row>
                    <Row gutter={[8, 8]}>
                      <Col span={24}>
                        <Text strong>合作形式：</Text>{relatedDemand.cooperationForm || '-'}
                      </Col>
                    </Row>
                    <Divider style={{ margin: '8px 0' }} />
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={12}><Text strong>创建时间：</Text>{relatedDemand.createTime}</Col>
                      <Col xs={24} sm={12}><Text strong>更新时间：</Text>{relatedDemand.updateTime}</Col>
                    </Row>
                    {relatedDemand.followUpRecords && relatedDemand.followUpRecords.length > 0 && (
                      <>
                        <Divider style={{ margin: '8px 0' }} />
                        <div>
                          <Text strong>跟进记录（{relatedDemand.followUpRecords.length}条）：</Text>
                          <div style={{ marginTop: 8, maxHeight: 200, overflowY: 'auto' }}>
                            {relatedDemand.followUpRecords.slice(0, 5).map((record, index) => (
                              <div key={record.id || index} style={{ background: '#fafafa', padding: 8, marginBottom: 8, borderRadius: 4 }}>
                                <Space>
                                  <Text type="secondary">{record.followUpTime}</Text>
                                  <Tag size="small">{record.followUpType}</Tag>
                                </Space>
                                <div style={{ marginTop: 4 }}>
                                  <Text>{record.followUpContent}</Text>
                                </div>
                              </div>
                            ))}
                            {relatedDemand.followUpRecords.length > 5 && (
                              <Text type="secondary">...还有{relatedDemand.followUpRecords.length - 5}条记录</Text>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </Card>
            ) : (
              <Card size="small">
                <Empty description="未找到关联的需求详情" />
              </Card>
            )}
          </div>
        )}
      </Modal>

      {/* 录入支持记录模态框 */}
      <Modal
        title="录入售前支持记录"
        open={supportModalVisible}
        onOk={handleSubmitSupport}
        onCancel={() => setSupportModalVisible(false)}
        width={isMobile ? '95%' : 700}
        styles={{ body: { maxHeight: isMobile ? '60vh' : 'none', overflowY: 'auto' } }}
      >
        <Form form={supportForm} layout="vertical">
          <Row gutter={[8, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item name="customerName" label="高校名称" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="supportPerson" label="支持人员" rules={[{ required: true }]}>
                <Select
                  showSearch
                  placeholder="选择支持人员"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={presalesUsers}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[8, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item name="supportType" label="支持类型" rules={[{ required: true }]}>
                <Select options={[
                  { value: '产品演示', label: '产品演示' },
                  { value: '方案介绍', label: '方案介绍' },
                  { value: '技术交流', label: '技术交流' },
                  { value: '招投标支持', label: '招投标支持' },
                  { value: '远程演示', label: '远程演示' },
                  { value: '其他', label: '其他' },
                ]} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="supportTime" label="支持时间" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="relatedRequestId" label="关联申请">
            <Select
              disabled
              placeholder="关联的售前申请"
              options={requests.filter(r => r.status !== 'completed').map(r => ({
                value: r.id,
                label: `${r.universityName} - ${r.supportType} (${r.applyTime})`,
              }))}
            />
          </Form.Item>
          <Form.Item name="supportPurpose" label="支持目的">
            <TextArea rows={2} placeholder="请输入本次支持的目的和内容" />
          </Form.Item>
          <Form.Item name="supportFeedback" label="支持反馈">
            <TextArea rows={3} placeholder="请输入客户反馈，包括客户意向、关注点等" />
          </Form.Item>
          <Form.Item name="markCompleted" label="操作" valuePropName="checked">
            <Space direction={isMobile ? 'vertical' : 'horizontal'} size={isMobile ? 0 : 8}>
              <Button type="primary" onClick={() => supportForm.setFieldsValue({ markCompleted: true })}>
                标记申请完成
              </Button>
              <Text type="secondary" style={{ fontSize: 12 }}>勾选后将在提交记录的同时标记申请为已完成</Text>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default PresalesSupportPage;
