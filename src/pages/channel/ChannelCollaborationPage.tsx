import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message,
  Typography, Row, Col, Divider, Timeline, Empty
} from 'antd';
import {
  PlusOutlined, EditOutlined, SearchOutlined, EyeOutlined
} from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelCollaborationOrder, ChannelPartner, ChannelAgreement, CollaborationRecord, COLLABORATION_PROJECT_STATUS } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

const ChannelCollaborationPage: React.FC = () => {
  const [data, setData] = useState<ChannelCollaborationOrder[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [agreements, setAgreements] = useState<ChannelAgreement[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChannelCollaborationOrder | null>(null);
  const [editingRecord, setEditingRecord] = useState<ChannelCollaborationOrder | null>(null);
  const [form] = Form.useForm();
  const [recordForm] = Form.useForm();
  const [searchPartner, setSearchPartner] = useState<string | undefined>();

  // 响应式布局检测
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [orderData, partnerData, agreementData] = await Promise.all([
        apiService.getChannelCollaborationOrders(),
        apiService.getChannelPartners(),
        apiService.getChannelAgreements()
      ]);
      setData(orderData);
      setPartners(partnerData);
      setAgreements(agreementData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: ChannelCollaborationOrder) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      relatedAgreementId: record.relatedAgreementId,
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record: ChannelCollaborationOrder) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const partner = partners.find(p => p.id === values.channelPartnerId);
      const agreement = agreements.find(a => a.id === values.relatedAgreementId);

      if (editingRecord) {
        setData(data.map(item =>
          item.id === editingRecord.id ? { ...item, ...values, updateTime: new Date().toISOString() } : item
        ));
        message.success('更新成功');
      } else {
        const newRecord: ChannelCollaborationOrder = {
          ...values,
          id: `collab_${Date.now()}`,
          channelPartnerName: partner?.channelName || '',
          channelPartnerType: partner?.channelType || '',
          relatedAgreementCode: agreement?.agreementCode || '',
          collaborationRecords: [],
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
        };
        setData([newRecord, ...data]);
        message.success('创建成功');
      }
      setModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
      message.error('表单验证失败，请检查必填项');
    }
  };

  const handleAddRecord = () => {
    recordForm.resetFields();
    recordForm.setFieldsValue({
      recordTime: dayjs().format('YYYY-MM-DD HH:mm'),
      recordPerson: '当前用户',
    });
    setRecordModalVisible(true);
  };

  const handleRecordSubmit = async () => {
    try {
      const values = await recordForm.validateFields();
      if (!selectedRecord) return;

      const newRecord: CollaborationRecord = {
        id: `record_${Date.now()}`,
        recordTime: values.recordTime,
        recordPerson: values.recordPerson,
        projectStatus: values.projectStatus,
        recordContent: values.recordContent,
        nextPlan: values.nextPlan,
      };

      const updatedRecord: ChannelCollaborationOrder = {
        ...selectedRecord,
        projectStatus: values.projectStatus || selectedRecord.projectStatus, // 更新项目状态
        collaborationRecords: [...selectedRecord.collaborationRecords, newRecord],
      };

      setData(data.map(item =>
        item.id === selectedRecord.id ? updatedRecord : item
      ));
      setSelectedRecord(updatedRecord);
      setRecordModalVisible(false);
      message.success('添加协同记录成功');
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const filteredData = data.filter(item => {
    if (searchPartner && item.channelPartnerId !== searchPartner) return false;
    return true;
  });

  // 渠道&项目管理的目标客户下拉选项
  const customerOptions = partners
    .filter(p => p.targetCustomer)
    .map(p => ({ label: p.targetCustomer, value: p.targetCustomer }));

  const columns = [
    {
      title: '合同编号',
      dataIndex: 'orderCode',
      key: 'orderCode',
      width: 140,
      render: (text: string, record: ChannelCollaborationOrder) => (
        <a onClick={() => handleViewDetail(record)}>{text || '-'}</a>
      ),
    },
    {
      title: '渠道伙伴',
      dataIndex: 'channelPartnerName',
      key: 'channelPartnerName',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: '目标客户',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: '项目名称',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 150,
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: '项目状态',
      dataIndex: 'projectStatus',
      key: 'projectStatus',
      width: 100,
      render: (text: string) => text || '-',
    },
    {
      title: '协同次数',
      key: 'collaborationCount',
      width: 90,
      render: (_: unknown, record: ChannelCollaborationOrder) => (
        <Tag color="blue">{record.collaborationRecords?.length || 0}</Tag>
      ),
    },
    {
      title: '关联协议',
      dataIndex: 'relatedAgreementCode',
      key: 'relatedAgreementCode',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: '指定销售',
      dataIndex: 'internalSales',
      key: 'internalSales',
      width: 100,
      render: (text: string) => text || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: isMobile ? undefined : 'right' as const,
      render: (_: unknown, record: ChannelCollaborationOrder) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  // 移动端简化列
  const mobileColumns = [
    { title: '合同编号', dataIndex: 'orderCode', key: 'orderCode' },
    { title: '渠道伙伴', dataIndex: 'channelPartnerName', key: 'channelPartnerName' },
  ];

  return (
    <PageContainer
      title="协同订单"
      subtitle="管理与渠道伙伴的协同订单，记录渠道商的工作贡献"
      breadcrumb={[{ label: '渠道管理' }, { label: '协同订单' }]}
    >
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder="渠道伙伴"
            allowClear
            style={{ width: isMobile ? '100%' : 180 }}
            value={searchPartner}
            onChange={setSearchPartner}
            options={partners.map(p => ({ label: p.channelName, value: p.id }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建订单
          </Button>
        </Space>
      </div>

      <Table
        columns={isMobile ? mobileColumns : columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        scroll={{ x: isMobile ? undefined : 1000 }}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
      />

      {/* 新建/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑协同订单' : '新建协同订单'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        width={isMobile ? '95%' : 700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="orderCode" label="合同编号" rules={[{ required: true, message: '请输入合同编号' }]}>
                <Input placeholder="请手工输入合同编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="relatedAgreementId" label="关联协议" rules={[{ required: true, message: '请选择关联协议' }]}>
                <Select
                  showSearch
                  options={agreements.map(a => ({
                    label: `${a.agreementCode} - ${a.partnerName}`,
                    value: a.id
                  }))}
                  placeholder="请选择关联协议"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="channelPartnerId" label="渠道伙伴" rules={[{ required: true, message: '请选择渠道伙伴' }]}>
                <Select
                  showSearch
                  options={partners.map(p => ({ label: `${p.channelName} (${p.channelType})`, value: p.id }))}
                  placeholder="请选择渠道伙伴"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="internalSales" label="指定销售" rules={[{ required: true, message: '请输入指定销售' }]}>
                <Select
                  options={[
                    { label: '李销售', value: '李销售' },
                    { label: '王销售', value: '王销售' },
                    { label: '张销售', value: '张销售' },
                  ]}
                  placeholder="请选择或输入"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="customerName" label="目标客户" rules={[{ required: true, message: '请选择目标客户' }]}>
                <Select
                  showSearch
                  options={customerOptions}
                  placeholder="请从渠道&项目管理中选择目标客户"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="projectName" label="项目名称">
                <Input placeholder="请输入项目名称" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="channelContact" label="渠道联系人">
            <Input placeholder="请输入渠道联系人" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="协同订单详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
          <Button key="addRecord" type="primary" icon={<PlusOutlined />} onClick={handleAddRecord}>
            添加协同记录
          </Button>,
        ]}
        width={isMobile ? '95%' : 800}
      >
        {selectedRecord && (
          <div>
            <Row gutter={[16, 8]} style={{ marginBottom: 16 }}>
              <Col span={12}><Text type="secondary">合同编号：</Text>{selectedRecord.orderCode || '-'}</Col>
              <Col span={12}><Text type="secondary">关联协议：</Text>{selectedRecord.relatedAgreementCode || '-'}</Col>
              <Col span={12}><Text type="secondary">渠道伙伴：</Text>{selectedRecord.channelPartnerName || '-'}</Col>
              <Col span={12}><Text type="secondary">目标客户：</Text>{selectedRecord.customerName || '-'}</Col>
              <Col span={12}><Text type="secondary">项目名称：</Text>{selectedRecord.projectName || '-'}</Col>
              <Col span={12}><Text type="secondary">项目状态：</Text><Tag color="blue">{selectedRecord.projectStatus || '-'}</Tag></Col>
              <Col span={12}><Text type="secondary">协同次数：</Text><Tag color="green">{selectedRecord.collaborationRecords?.length || 0}</Tag></Col>
              <Col span={12}><Text type="secondary">指定销售：</Text>{selectedRecord.internalSales || '-'}</Col>
              <Col span={12}><Text type="secondary">渠道联系人：</Text>{selectedRecord.channelContact || '-'}</Col>
            </Row>

            <Divider orientation="left">协同跟进记录 ({selectedRecord.collaborationRecords?.length || 0})</Divider>
            {selectedRecord.collaborationRecords && selectedRecord.collaborationRecords.length > 0 ? (
              <Timeline
                items={selectedRecord.collaborationRecords.map(record => ({
                  color: 'blue',
                  children: (
                    <div>
                      <Text strong>{record.recordTime}</Text>
                      <Text type="secondary"> - {record.recordPerson}</Text>
                      {record.projectStatus && (
                        <>
                          {' '}
                          <Tag color="purple">{record.projectStatus}</Tag>
                        </>
                      )}
                      <br />
                      <Text>{record.recordContent}</Text>
                      {record.nextPlan && (
                        <>
                          <br />
                          <Text type="secondary">下一步计划: {record.nextPlan}</Text>
                        </>
                      )}
                    </div>
                  ),
                }))}
              />
            ) : (
              <Empty description="暂无协同记录" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </div>
        )}
      </Modal>

      {/* 添加协同记录弹窗 */}
      <Modal
        title="添加协同记录"
        open={recordModalVisible}
        onCancel={() => setRecordModalVisible(false)}
        onOk={handleRecordSubmit}
        width={isMobile ? '95%' : 600}
      >
        <Form form={recordForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="recordTime" label="记录时间" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="recordPerson" label="记录人" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="projectStatus" label="项目状态" rules={[{ required: true, message: '请选择项目状态' }]}>
            <Select
              placeholder="请选择项目状态"
              options={COLLABORATION_PROJECT_STATUS.map(status => ({
                label: status,
                value: status,
              }))}
            />
          </Form.Item>
          <Form.Item name="recordContent" label="协同内容" rules={[{ required: true, message: '请输入协同内容' }]}>
            <TextArea rows={4} placeholder="请输入渠道商做了哪些工作" />
          </Form.Item>
          <Form.Item name="nextPlan" label="下一步计划">
            <TextArea rows={2} placeholder="请输入下一步计划" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ChannelCollaborationPage;
