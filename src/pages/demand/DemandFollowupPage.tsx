import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, Tag, message, Card, Row, Col, Timeline, Typography, Statistic } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined, UserOutlined, PhoneOutlined, MessageOutlined, MailOutlined, FileTextOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { Demand, DemandFollowUp } from '@/types';
import { demands as mockDemands } from '@/services/mockData';

const { Text, Title } = Typography;

const DemandFollowupPage: React.FC = () => {
  const [data] = useState<Demand[]>(mockDemands);
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);
  const [followups, setFollowups] = useState<DemandFollowUp[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchName, setSearchName] = useState('');

  const handleSelectDemand = (demand: Demand) => {
    setSelectedDemand(demand);
    // 模拟加载跟进记录
    setFollowups([
      { id: 'f_1', demandId: demand.id, followUpType: '拜访', followUpContent: '初次拜访，介绍公司产品', followUpPurpose: '了解客户需求', followUpFeedback: '客户有意向', followUpPerson: '李销售', followUpTime: '2024-02-01', nextPlan: '下周再次拜访' },
      { id: 'f_2', demandId: demand.id, followUpType: '电话', followUpContent: '电话沟通产品细节', followUpPurpose: '答疑解惑', followUpFeedback: '进一步了解产品优势', followUpPerson: '李销售', followUpTime: '2024-02-10' },
      { id: 'f_3', demandId: demand.id, followUpType: '邮件', followUpContent: '发送产品方案PDF', followUpPurpose: '发送资料', followUpFeedback: '客户已查收', followUpPerson: '李销售', followUpTime: '2024-02-15' },
    ]);
  };

  const handleAddFollowup = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const newFollowup: DemandFollowUp = {
        ...values,
        id: `f_${Date.now()}`,
        demandId: selectedDemand?.id || '',
        followUpPerson: '当前用户',
        followUpTime: new Date().toISOString().split('T')[0],
      };
      setFollowups(prev => [newFollowup, ...prev]);
      message.success('添加成功');
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getFollowUpIcon = (type: string) => {
    switch (type) {
      case '拜访': return <UserOutlined />;
      case '电话': return <PhoneOutlined />;
      case '微信': return <MessageOutlined />;
      case '邮件': return <MailOutlined />;
      case '纪要': return <FileTextOutlined />;
      default: return <FileTextOutlined />;
    }
  };

  const filteredData = data.filter(item =>
    !searchName || item.universityName.includes(searchName)
  );

  // 商机状态统计
  const statsData = {
    total: data.length,
    hasDemand: data.filter(d => d.opportunityStatus === '有需求').length,
    hasIntention: data.filter(d => d.opportunityStatus === '有意向').length,
    readyToCooperate: data.filter(d => d.opportunityStatus === '准合作').length,
    atRisk: data.filter(d => d.opportunityStatus === '有风险').length,
  };

  const demandColumns = [
    { title: '高校名称', dataIndex: 'universityName', key: 'universityName' },
    { title: '需求名称', dataIndex: 'demandName', key: 'demandName', ellipsis: true },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct' },
    { title: '商机状态', dataIndex: 'opportunityStatus', key: 'opportunityStatus', render: (status: string) => <Tag color="blue">{status}</Tag> },
  ];

  const followupColumns = [
    { title: '跟进方式', dataIndex: 'followUpType', key: 'followUpType', width: 100 },
    { title: '跟进内容', dataIndex: 'followUpContent', key: 'followUpContent' },
    { title: '跟进人', dataIndex: 'followUpPerson', key: 'followUpPerson', width: 100 },
    { title: '跟进时间', dataIndex: 'followUpTime', key: 'followUpTime', width: 120 },
  ];

  return (
    <PageContainer
      title="需求跟进"
      subtitle="管理需求跟进记录，包括拜访、电话、微信、邮件、纪要等"
      breadcrumb={[{ label: '需求管理' }, { label: '需求跟进' }]}
    >
      {/* 商机状态统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="总需求数" value={statsData.total} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="有需求" value={statsData.hasDemand} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="有意向" value={statsData.hasIntention} valueStyle={{ color: '#13c2c2' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="准合作" value={statsData.readyToCooperate} valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={24}>
        <Col xs={24} lg={selectedDemand ? 10 : 24}>
          <Card title="需求列表" size="small">
            <div style={{ marginBottom: 16 }}>
              <Input
                placeholder="搜索高校名称"
                prefix={<SearchOutlined />}
                value={searchName}
                onChange={e => setSearchName(e.target.value)}
                allowClear
              />
            </div>
            <Table
              columns={demandColumns}
              dataSource={filteredData}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 5 }}
              onRow={(record) => ({
                onClick: () => handleSelectDemand(record),
                style: { cursor: 'pointer', background: selectedDemand?.id === record.id ? '#e6f7ff' : undefined },
              })}
            />
          </Card>
        </Col>
        {selectedDemand && (
          <Col xs={24} lg={14}>
            <Card
              title={
                <Space>
                  <span>跟进记录 - {selectedDemand.universityName}</span>
                  <Text type="secondary"> | </Text>
                  <Text type="warning">{selectedDemand.demandName}</Text>
                </Space>
              }
              extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFollowup}>
                  添加跟进
                </Button>
              }
            >
              <Timeline
                items={followups.map(f => ({
                  dot: getFollowUpIcon(f.followUpType),
                  children: (
                    <div style={{ paddingBottom: 16 }}>
                      <Space>
                        <Tag color="blue">{f.followUpType}</Tag>
                        <Text type="secondary">{f.followUpTime}</Text>
                        <Text type="secondary">-</Text>
                        <Text>{f.followUpPerson}</Text>
                      </Space>
                      <div style={{ marginTop: 8 }}>
                        <Text strong>跟进内容：</Text>
                        <div>{f.followUpContent}</div>
                      </div>
                      {f.followUpPurpose && (
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary">跟进目的：</Text>
                          <Text>{f.followUpPurpose}</Text>
                        </div>
                      )}
                      {f.followUpFeedback && (
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary">跟进反馈：</Text>
                          <Text>{f.followUpFeedback}</Text>
                        </div>
                      )}
                      {f.nextPlan && (
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary">下一步计划：</Text>
                          <Text>{f.nextPlan}</Text>
                        </div>
                      )}
                    </div>
                  ),
                }))}
              />
            </Card>
          </Col>
        )}
      </Row>

      <Modal
        title="添加跟进记录"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="followUpType" label="跟进方式" rules={[{ required: true }]}>
            <Select options={[
              { value: '拜访', label: '拜访' },
              { value: '电话', label: '电话' },
              { value: '微信', label: '微信' },
              { value: '邮件', label: '邮件' },
              { value: '纪要', label: '纪要' },
            ]} />
          </Form.Item>
          <Form.Item name="followUpContent" label="跟进内容" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="followUpPurpose" label="跟进目的">
            <Input />
          </Form.Item>
          <Form.Item name="followUpFeedback" label="跟进反馈">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="nextPlan" label="下一步计划">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default DemandFollowupPage;
