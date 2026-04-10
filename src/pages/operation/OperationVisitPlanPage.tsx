import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Row, Col, Card, Upload, Typography, DatePicker } from 'antd';
import { PlusOutlined, UploadOutlined, DownloadOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { VisitPlan, UniversityInfo, User } from '@/types';
import { users, apiService } from '@/services/mockData';

const { Text } = Typography;

const OperationVisitPlanPage: React.FC = () => {
  const [data, setData] = useState<VisitPlan[]>([]);
  const [customerData, setCustomerData] = useState<UniversityInfo[]>([]);
  const [userData, setUserData] = useState<User[]>(users);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<VisitPlan | null>(null);
  const [form] = Form.useForm();
  const [searchDate, setSearchDate] = useState<string | undefined>();
  const [searchSales, setSearchSales] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [planResult, customerResult] = await Promise.all([
        Promise.resolve([
          { id: 'vp_1', visitDate: '2024-03-15', universityName: '复旦大学', salesPerson: '王销售', visitPurpose: '需求洽谈', expectedDuration: '2小时', status: '待拜访', createTime: '2024-03-10' },
          { id: 'vp_2', visitDate: '2024-03-18', universityName: '北京大学', salesPerson: '李销售', visitPurpose: '项目跟进', expectedDuration: '1小时', status: '已完成', createTime: '2024-03-12' },
          { id: 'vp_3', visitDate: '2024-03-20', universityName: '清华大学', salesPerson: '王销售', visitPurpose: '签约洽谈', expectedDuration: '3小时', status: '待拜访', createTime: '2024-03-14' },
        ] as VisitPlan[]),
        apiService.getUniversityInfos(),
      ]);
      setData(planResult);
      setCustomerData(customerResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({ visitDate: dayjs().add(3, 'day').format('YYYY-MM-DD'), status: '待拜访' });
    setModalVisible(true);
  };

  const handleView = (record: VisitPlan) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleEdit = (record: VisitPlan) => {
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
      if (selectedRecord) {
        setData(prev => prev.map(item => item.id === selectedRecord.id ? { ...item, ...values } : item));
        message.success('更新成功');
      } else {
        const newRecord: VisitPlan = {
          ...values,
          id: `vp_${Date.now()}`,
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

  const handleImport: UploadProps['customRequest'] = (options) => {
    const { onSuccess } = options;
    setTimeout(() => {
      onSuccess?.({ status: 'done' });
      message.success('批量导入成功');
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '待拜访': 'orange',
      '进行中': 'processing',
      '已完成': 'green',
      '已取消': 'default',
    };
    return colors[status] || 'default';
  };

  const filteredData = data.filter(item => {
    const dateMatch = !searchDate || item.visitDate === searchDate;
    const salesMatch = !searchSales || item.salesPerson === searchSales;
    return dateMatch && salesMatch;
  });

  const columns = [
    { title: '拜访日期', dataIndex: 'visitDate', key: 'visitDate', width: 120 },
    { title: '客户名称', dataIndex: 'universityName', key: 'universityName', width: 150 },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    { title: '拜访目的', dataIndex: 'visitPurpose', key: 'visitPurpose', width: 120 },
    { title: '预计时长', dataIndex: 'expectedDuration', key: 'expectedDuration', width: 100 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 120 },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: VisitPlan) => (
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
      title="拜访计划"
      subtitle="管理销售拜访计划，支持批量导入"
      action={
        <Space>
          <Upload accept=".xlsx,.xls" showUploadList={false} customRequest={handleImport}>
            <Button icon={<UploadOutlined />}>批量导入</Button>
          </Upload>
          <Button icon={<DownloadOutlined />}>导入模板</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建计划
          </Button>
        </Space>
      }
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <DatePicker
            style={{ width: '100%' }}
            placeholder="选择日期"
            onChange={(date, dateString) => setSearchDate(dateString as string)}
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
        title={selectedRecord ? '编辑拜访计划' : '新建拜访计划'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => { setModalVisible(false); setSelectedRecord(null); }}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="visitDate" label="拜访日期" rules={[{ required: true }]}>
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true }]}>
                <Select options={userData.map(u => ({ value: u.name, label: u.name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="universityName" label="客户名称" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="选择客户"
              options={customerData.map(c => ({ value: c.schoolName, label: c.schoolName }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="visitPurpose" label="拜访目的" rules={[{ required: true }]}>
                <Select options={[
                  { value: '需求洽谈', label: '需求洽谈' },
                  { value: '项目跟进', label: '项目跟进' },
                  { value: '签约洽谈', label: '签约洽谈' },
                  { value: '客户维护', label: '客户维护' },
                  { value: '售后服务', label: '售后服务' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="expectedDuration" label="预计时长">
                <Input placeholder="如：2小时" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="status" label="状态" initialValue="待拜访">
            <Select options={[
              { value: '待拜访', label: '待拜访' },
              { value: '进行中', label: '进行中' },
              { value: '已完成', label: '已完成' },
              { value: '已取消', label: '已取消' },
            ]} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="拜访计划详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={600}
      >
        {selectedRecord && (
          <Card size="small">
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>拜访日期：</Text>{selectedRecord.visitDate}</Col>
              <Col span={12}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>客户名称：</Text>{selectedRecord.universityName}</Col>
              <Col span={12}><Text strong>预计时长：</Text>{selectedRecord.expectedDuration}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Text strong>状态：</Text>
                <Tag color={getStatusColor(selectedRecord.status)}>{selectedRecord.status}</Tag>
              </Col>
              <Col span={12}><Text strong>拜访目的：</Text>{selectedRecord.visitPurpose}</Col>
            </Row>
          </Card>
        )}
      </Modal>
    </PageContainer>
  );
};

export default OperationVisitPlanPage;
