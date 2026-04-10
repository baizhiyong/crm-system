import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Row, Col, Card, Typography } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { UniversityInfo, User } from '@/types';

const { Text } = Typography;

const OperationCustomerListPage: React.FC = () => {
  const [data, setData] = useState<UniversityInfo[]>([]);
  const [userData, setUserData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<UniversityInfo | null>(null);
  const [form] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchSales, setSearchSales] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [customerResult, userResult] = await Promise.all([
        apiService.getUniversityInfos(),
        apiService.getUsers(),
      ]);
      setData(customerResult);
      setUserData(userResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleView = (record: UniversityInfo) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      message.success('客户添加成功');
      setModalVisible(false);
    } catch (error) {
      message.error('请填写完整信息');
    }
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName);
    const salesMatch = !searchSales || item.salesPerson === searchSales;
    return nameMatch && salesMatch;
  });

  const columns = [
    { title: '客户名称', dataIndex: 'schoolName', key: 'schoolName', width: 180 },
    { title: '客户类型', dataIndex: 'customerType', key: 'customerType', width: 100 },
    { title: '所属区域', dataIndex: 'region', key: 'region', width: 100 },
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
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: UniversityInfo) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setSelectedRecord(record); form.setFieldsValue(record); setModalVisible(true); }} />
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="客户列表"
      subtitle="运营人员可查看和添加客户信息"
      breadcrumb={[{ label: '运营管理' }, { label: '客户列表' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加客户
        </Button>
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
        <Col xs={24} sm={12} md={6}>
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

      <Modal
        title="客户信息"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="schoolName" label="客户名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="customerType" label="客户类型" initialValue="高校">
                <Select options={[
                  { value: '高校', label: '高校' },
                  { value: '政府', label: '政府' },
                  { value: '企业', label: '企业' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="province" label="省份">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                <Select options={userData.map(u => ({ value: u.name, label: u.name }))} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title="客户详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {selectedRecord && (
          <Card size="small">
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>客户名称：</Text>{selectedRecord.schoolName}</Col>
              <Col span={12}><Text strong>客户类型：</Text>{selectedRecord.customerType}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>省份：</Text>{selectedRecord.province}</Col>
              <Col span={12}><Text strong>城市：</Text>{selectedRecord.city}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
              <Col span={12}>
                <Text strong>合作状态：</Text>
                <Tag color={selectedRecord.cooperationStatus === '已合作' ? 'green' : 'orange'}>
                  {selectedRecord.cooperationStatus}
                </Tag>
              </Col>
            </Row>
          </Card>
        )}
      </Modal>
    </PageContainer>
  );
};

export default OperationCustomerListPage;
