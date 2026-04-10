import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Row, Col, Descriptions, Divider, Card, Typography } from 'antd';
import { SearchOutlined, EyeOutlined, EditOutlined, StopOutlined, CheckCircleOutlined, AuditOutlined } from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelPartner } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

const ChannelPartnerPage: React.FC = () => {
  const [data, setData] = useState<ChannelPartner[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [auditVisible, setAuditVisible] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<ChannelPartner | null>(null);
  const [editingRecord, setEditingRecord] = useState<ChannelPartner | null>(null);
  const [previousStatus, setPreviousStatus] = useState<string>('');
  const [form] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchType, setSearchType] = useState<string | undefined>();
  const [searchStatus, setSearchStatus] = useState<string | undefined>();

  // 响应式布局检测
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getChannelPartners();
      setData(result);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record: ChannelPartner) => {
    setSelectedPartner(record);
    setDetailVisible(true);
  };

  const handleEdit = (record: ChannelPartner) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleStop = (record: ChannelPartner) => {
    Modal.confirm({
      title: '确认停用',
      content: `确定要停用渠道伙伴"${record.channelName}"吗？停用后状态将变为"无效停用"且不可更改。`,
      onOk: () => {
        setData(prev => prev.map(item =>
          item.id === record.id ? { ...item, cooperationStatus: '无效停用', previousStatus: record.cooperationStatus } : item
        ));
        message.success('已停用');
      },
    });
  };

  const handleEnable = (record: ChannelPartner) => {
    Modal.confirm({
      title: '确认启用',
      content: `确定要启用渠道伙伴"${record.channelName}"吗？`,
      onOk: () => {
        const prevStatus = record.previousStatus || '已合作';
        setData(prev => prev.map(item =>
          item.id === record.id ? { ...item, cooperationStatus: prevStatus } : item
        ));
        message.success('已启用');
      },
    });
  };

  const handleAudit = (record: ChannelPartner) => {
    setSelectedPartner(record);
    setAuditVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...values } : item));
        message.success('更新成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleAuditSubmit = () => {
    Modal.confirm({
      title: '审核确认',
      content: '确认审核通过该合作项目？',
      onOk: () => {
        setAuditVisible(false);
        message.success('审核通过');
      },
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '已合作': 'green',
      '打单中': 'processing',
      '已赢单': 'cyan',
      '无产出': 'default',
      '合作到期': 'purple',
      '无效停用': 'red',
    };
    return colors[status] || 'default';
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = { '生态伙伴': 'blue', '代理商': 'purple', '个人分销': 'cyan' };
    return colors[type] || 'default';
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.channelName.includes(searchName);
    const typeMatch = !searchType || item.channelType === searchType;
    const statusMatch = !searchStatus || item.cooperationStatus === searchStatus;
    return nameMatch && typeMatch && statusMatch;
  });

  const columns = [
    { title: '项目年度', dataIndex: 'projectYear', key: 'projectYear', width: 100, render: (year: string) => year || '-' },
    { title: '渠道名称', dataIndex: 'channelName', key: 'channelName', width: 150, ellipsis: true },
    { title: '渠道类型', dataIndex: 'channelType', key: 'channelType', render: (type: string) => <Tag color={getTypeColor(type)}>{type}</Tag>, width: 100 },
    { title: '所属区域', dataIndex: 'region', key: 'region', width: 80 },
    { title: '目标客户', dataIndex: 'targetCustomer', key: 'targetCustomer', width: 120, ellipsis: true, render: (v: string) => v || '-' },
    { title: '目标产品', dataIndex: 'targetProduct', key: 'targetProduct', width: 120, ellipsis: true, render: (v: string) => v || '-' },
    { title: '合作类型', dataIndex: 'cooperationType', key: 'cooperationType', width: 100, render: (v: string) => v || '-' },
    { title: '预估收入', dataIndex: 'estimatedRevenue', key: 'estimatedRevenue', width: 100, render: (v: number) => v ? `¥${v.toLocaleString()}` : '-' },
    { title: '分成比例', dataIndex: 'shareRatio', key: 'shareRatio', width: 80, render: (v: string) => v || '-' },
    { title: '指定销售', dataIndex: 'assignedSales', key: 'assignedSales', width: 80, render: (v: string) => v || '-' },
    { title: '状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag>, width: 90 },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: isMobile ? undefined : 'right' as const,
      render: (_: any, record: ChannelPartner) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>修改</Button>
          {record.cooperationStatus === '无效停用' ? (
            <Button type="link" size="small" icon={<CheckCircleOutlined />} onClick={() => handleEnable(record)}>启用</Button>
          ) : (
            <Button type="link" size="small" danger icon={<StopOutlined />} onClick={() => handleStop(record)}>停用</Button>
          )}
          <Button type="link" size="small" icon={<AuditOutlined />} onClick={() => handleAudit(record)}>审核</Button>
        </Space>
      ),
    },
  ];

  // 移动端简化列
  const mobileColumns = [
    { title: '渠道名称', dataIndex: 'channelName', key: 'channelName' },
    { title: '状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag> },
  ];

  return (
    <PageContainer
      title="渠道&项目管理"
      subtitle="管理渠道伙伴和目标客户、目标产品的合作关系"
      breadcrumb={[{ label: '渠道管理' }, { label: '渠道伙伴' }]}
    >
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索渠道名称"
            prefix={<SearchOutlined />}
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            allowClear
            style={{ width: isMobile ? '100%' : 200 }}
          />
          <Select
            placeholder="选择渠道类型"
            allowClear
            style={{ width: isMobile ? '100%' : 150 }}
            value={searchType}
            onChange={setSearchType}
            options={[
              { value: '生态伙伴', label: '生态伙伴' },
              { value: '代理商', label: '代理商' },
              { value: '个人分销', label: '个人分销' },
            ]}
          />
          <Select
            placeholder="选择合作状态"
            allowClear
            style={{ width: isMobile ? '100%' : 150 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={[
              { value: '已合作', label: '已合作' },
              { value: '打单中', label: '打单中' },
              { value: '已赢单', label: '已赢单' },
              { value: '无产出', label: '无产出' },
              { value: '合作到期', label: '合作到期' },
              { value: '无效停用', label: '无效停用' },
            ]}
          />
        </Space>
      </div>

      <Table
        columns={isMobile ? mobileColumns : columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        scroll={{ x: isMobile ? undefined : 1400 }}
        pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
      />

      {/* 编辑弹窗 */}
      <Modal
        title="编辑渠道信息"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={isMobile ? '95%' : 700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="channelName" label="渠道名称" rules={[{ required: true, message: '请输入渠道名称' }]}>
                <Input placeholder="请输入渠道名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="channelType" label="渠道类型" rules={[{ required: true, message: '请选择渠道类型' }]}>
                <Select placeholder="请选择" options={[
                  { value: '生态伙伴', label: '生态伙伴' },
                  { value: '代理商', label: '代理商' },
                  { value: '个人分销', label: '个人分销' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="region" label="所属区域">
                <Input placeholder="如：华北、华东等" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="targetCustomer" label="目标客户">
                <Input placeholder="填写目标院校名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="targetProduct" label="目标产品">
                <Input placeholder="填写目标产品" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="cooperationType" label="合作类型">
                <Select placeholder="请选择" options={[
                  { value: '全嵌入式', label: '全嵌入式' },
                  { value: '半嵌入式', label: '半嵌入式' },
                  { value: '联合体', label: '联合体' },
                  { value: '有效线索推荐型', label: '有效线索推荐型' },
                  { value: '双方共同协作型', label: '双方共同协作型' },
                  { value: '代理为主成单型', label: '代理为主成单型' },
                  { value: '全程服务型', label: '全程服务型' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="estimatedRevenue" label="预估收入">
                <Input type="number" prefix="¥" placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="shareRatio" label="分成比例">
                <Input placeholder="如：30%" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="assignedSales" label="指定销售">
                <Input placeholder="请输入指定销售" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="contactPerson" label="渠道联系人">
                <Input placeholder="请输入联系人" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contactPhone" label="联系方式">
                <Input placeholder="请输入联系方式" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="cooperationStatus" label="合作状态">
                <Select options={[
                  { value: '已合作', label: '已合作' },
                  { value: '打单中', label: '打单中' },
                  { value: '已赢单', label: '已赢单' },
                  { value: '无产出', label: '无产出' },
                  { value: '合作到期', label: '合作到期' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="渠道详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={isMobile ? '95%' : 800}
      >
        {selectedPartner && (
          <>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="渠道名称">{selectedPartner.channelName}</Descriptions.Item>
              <Descriptions.Item label="渠道类型"><Tag color={getTypeColor(selectedPartner.channelType)}>{selectedPartner.channelType}</Tag></Descriptions.Item>
              <Descriptions.Item label="所属区域">{selectedPartner.region || '-'}</Descriptions.Item>
              <Descriptions.Item label="目标客户">{selectedPartner.targetCustomer || '-'}</Descriptions.Item>
              <Descriptions.Item label="目标产品">{selectedPartner.targetProduct || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作类型">{selectedPartner.cooperationType || '-'}</Descriptions.Item>
              <Descriptions.Item label="预估收入">{selectedPartner.estimatedRevenue ? `¥${selectedPartner.estimatedRevenue.toLocaleString()}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="分成比例">{selectedPartner.shareRatio || '-'}</Descriptions.Item>
              <Descriptions.Item label="指定销售">{selectedPartner.assignedSales || '-'}</Descriptions.Item>
              <Descriptions.Item label="渠道联系人">{selectedPartner.contactPerson || '-'}</Descriptions.Item>
              <Descriptions.Item label="联系方式">{selectedPartner.contactPhone || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作状态"><Tag color={getStatusColor(selectedPartner.cooperationStatus || '')}>{selectedPartner.cooperationStatus || '-'}</Tag></Descriptions.Item>
              <Descriptions.Item label="合作开始时间">{selectedPartner.cooperationStartTime || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作结束时间">{selectedPartner.cooperationEndTime || '-'}</Descriptions.Item>
            </Descriptions>
            <Divider />
            <Space>
              <Button type="primary" icon={<EditOutlined />} onClick={() => { setDetailVisible(false); handleEdit(selectedPartner); }}>编辑</Button>
              {selectedPartner.cooperationStatus === '无效停用' ? (
                <Button icon={<CheckCircleOutlined />} onClick={() => { setDetailVisible(false); handleEnable(selectedPartner); }}>启用</Button>
              ) : (
                <Button danger icon={<StopOutlined />} onClick={() => { setDetailVisible(false); handleStop(selectedPartner); }}>停用</Button>
              )}
              <Button icon={<AuditOutlined />} onClick={() => { setDetailVisible(false); handleAudit(selectedPartner); }}>审核</Button>
            </Space>
          </>
        )}
      </Modal>

      {/* 审核弹窗 */}
      <Modal
        title="合作项目审核"
        open={auditVisible}
        onCancel={() => setAuditVisible(false)}
        onOk={handleAuditSubmit}
        okText="审核通过"
        cancelText="取消"
        width={500}
      >
        {selectedPartner && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text type="secondary">渠道名称：</Text>{selectedPartner.channelName}</Col>
                <Col span={12}><Text type="secondary">合作类型：</Text>{selectedPartner.cooperationType || '-'}</Col>
                <Col span={12}><Text type="secondary">预估收入：</Text>{selectedPartner.estimatedRevenue ? `¥${selectedPartner.estimatedRevenue.toLocaleString()}` : '-'}</Col>
                <Col span={12}><Text type="secondary">分成比例：</Text>{selectedPartner.shareRatio || '-'}</Col>
              </Row>
            </Card>
            <Text type="secondary">
              审核规则：当分成比例 ≤ 项目收入30%，部门长具有审批权；如分成比例 {'>'} 项目收入30%，需原总审核。
            </Text>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ChannelPartnerPage;
