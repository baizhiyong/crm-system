import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Row, Col, Card, Upload, Typography, DatePicker } from 'antd';
import { PlusOutlined, UploadOutlined, DownloadOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { MonthlyReport, User } from '@/types';
import { users } from '@/services/mockData';

const { Text } = Typography;

const OperationMonthlyReportPage: React.FC = () => {
  const [data, setData] = useState<MonthlyReport[]>([]);
  const [userData, setUserData] = useState<User[]>(users);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MonthlyReport | null>(null);
  const [form] = Form.useForm();
  const [searchMonth, setSearchMonth] = useState<string | undefined>();
  const [searchSales, setSearchSales] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const mockData: MonthlyReport[] = [
        { id: 'mr_1', reportMonth: '2024-03', salesPerson: '王销售', plannedVisits: 15, completedVisits: 12, newDemands: 3, cooperationProgress: '进行中', createTime: '2024-03-01' },
        { id: 'mr_2', reportMonth: '2024-03', salesPerson: '李销售', plannedVisits: 20, completedVisits: 18, newDemands: 5, cooperationProgress: '已完成', createTime: '2024-03-01' },
        { id: 'mr_3', reportMonth: '2024-02', salesPerson: '王销售', plannedVisits: 18, completedVisits: 16, newDemands: 2, cooperationProgress: '已完成', createTime: '2024-02-01' },
      ];
      setData(mockData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({ reportMonth: dayjs().format('YYYY-MM'), plannedVisits: 10 });
    setModalVisible(true);
  };

  const handleView = (record: MonthlyReport) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleEdit = (record: MonthlyReport) => {
    setSelectedRecord(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = (id: string) => {
    setData(prev => prev.filter(item => item.id !== id));
    message.success('删除成功');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (selectedRecord && !form.getFieldValue('isNew')) {
        setData(prev => prev.map(item => item.id === selectedRecord.id ? { ...item, ...values } : item));
        message.success('更新成功');
      } else {
        const newRecord: MonthlyReport = {
          ...values,
          id: `mr_${Date.now()}`,
          createTime: new Date().toISOString(),
        };
        setData(prev => [...prev, newRecord]);
        message.success('创建成功');
      }
      setModalVisible(false);
      setSelectedRecord(null);
    } catch (error) {
      message.error('请填写完整信息');
    }
  };

  const downloadTemplate = () => {
    message.info('月报导入模板下载功能');
  };

  const handleImport: UploadProps['customRequest'] = (options) => {
    const { onSuccess } = options;
    setTimeout(() => {
      onSuccess?.({ status: 'done' });
      message.success('批量导入成功');
    }, 1000);
  };

  const filteredData = data.filter(item => {
    const monthMatch = !searchMonth || item.reportMonth === searchMonth;
    const salesMatch = !searchSales || item.salesPerson === searchSales;
    return monthMatch && salesMatch;
  });

  const columns = [
    { title: '月份', dataIndex: 'reportMonth', key: 'reportMonth', width: 100 },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    { title: '计划拜访数', dataIndex: 'plannedVisits', key: 'plannedVisits', width: 100 },
    { title: '实际完成', dataIndex: 'completedVisits', key: 'completedVisits', width: 100 },
    { title: '新增需求', dataIndex: 'newDemands', key: 'newDemands', width: 80 },
    {
      title: '完成进度',
      dataIndex: 'cooperationProgress',
      key: 'cooperationProgress',
      width: 100,
      render: (progress: string) => (
        <Tag color={progress === '已完成' ? 'green' : 'processing'}>{progress}</Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 120 },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: MonthlyReport) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="月报计划"
      subtitle="管理销售月报计划，支持批量导入"
      action={
        <Space>
          <Upload
            accept=".xlsx,.xls"
            showUploadList={false}
            customRequest={handleImport}
          >
            <Button icon={<UploadOutlined />}>批量导入</Button>
          </Upload>
          <Button icon={<DownloadOutlined />} onClick={downloadTemplate}>导入模板</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建月报
          </Button>
        </Space>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="选择月份"
            allowClear
            style={{ width: '100%' }}
            value={searchMonth}
            onChange={setSearchMonth}
            options={[
              { value: '2024-03', label: '2024年3月' },
              { value: '2024-02', label: '2024年2月' },
              { value: '2024-01', label: '2024年1月' },
            ]}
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
        title={selectedRecord ? '编辑月报' : '新建月报'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => { setModalVisible(false); setSelectedRecord(null); }}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="reportMonth" label="月份" rules={[{ required: true }]}>
                <Input placeholder="YYYY-MM" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                <Select options={userData.map(u => ({ value: u.name, label: u.name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="plannedVisits" label="计划拜访数" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="completedVisits" label="实际完成">
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="newDemands" label="新增需求">
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="cooperationProgress" label="完成进度">
                <Select options={[
                  { value: '进行中', label: '进行中' },
                  { value: '已完成', label: '已完成' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title="月报详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={600}
      >
        {selectedRecord && (
          <Card size="small">
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>月份：</Text>{selectedRecord.reportMonth}</Col>
              <Col span={12}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>计划拜访数：</Text>{selectedRecord.plannedVisits}</Col>
              <Col span={12}><Text strong>实际完成：</Text>{selectedRecord.completedVisits}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>新增需求：</Text>{selectedRecord.newDemands}</Col>
              <Col span={12}>
                <Text strong>完成进度：</Text>
                <Tag color={selectedRecord.cooperationProgress === '已完成' ? 'green' : 'processing'}>
                  {selectedRecord.cooperationProgress}
                </Tag>
              </Col>
            </Row>
          </Card>
        )}
      </Modal>
    </PageContainer>
  );
};

export default OperationMonthlyReportPage;
