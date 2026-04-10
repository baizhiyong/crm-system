import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Row, Col, Card, Typography, DatePicker, Badge } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EnvironmentOutlined, PhoneOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { VisitPlan, UniversityInfo, User } from '@/types';
import { users, apiService } from '@/services/mockData';

const { Text } = Typography;

interface VisitRecord {
  id: string;
  planId: string;
  visitDate: string;
  universityName: string;
  salesPerson: string;
  checkinTime?: string;
  checkoutTime?: string;
  checkinLocation?: string;
  checkinPhoto?: string;
  visitSummary?: string;
  nextPlan?: string;
  status: '待拜访' | '进行中' | '已完成';
}

const OperationVisitRecordPage: React.FC = () => {
  const [data, setData] = useState<VisitRecord[]>([]);
  const [customerData, setCustomerData] = useState<UniversityInfo[]>([]);
  const [userData, setUserData] = useState<User[]>(users);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<VisitRecord | null>(null);
  const [form] = Form.useForm();
  const [searchDate, setSearchDate] = useState<string | undefined>();
  const [searchSales, setSearchSales] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const customerResult = await apiService.getUniversityInfos();
      setCustomerData(customerResult);

      const mockRecords: VisitRecord[] = [
        { id: 'vr_1', planId: 'vp_1', visitDate: '2024-03-15', universityName: '复旦大学', salesPerson: '王销售', checkinTime: '2024-03-15 09:30', checkoutTime: '2024-03-15 11:00', checkinLocation: '上海市杨浦区邯郸路220号', visitSummary: '与信息中心主任洽谈智慧教学平台需求，明确了三大痛点：在线学习、过程管理、数据分析。', nextPlan: '下周安排产品演示', status: '已完成' },
        { id: 'vr_2', planId: 'vp_2', visitDate: '2024-03-18', universityName: '北京大学', salesPerson: '李销售', checkinTime: '2024-03-18 14:00', checkinLocation: '北京市海淀区颐和园路5号', visitSummary: '跟进在线学习平台项目进度，确认上线时间。', nextPlan: '等待客户确认合同细节', status: '已完成' },
        { id: 'vr_3', planId: 'vp_3', visitDate: '2024-03-20', universityName: '清华大学', salesPerson: '王销售', status: '待拜访' },
      ];
      setData(mockRecords);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckin = (record: VisitRecord) => {
    setSelectedRecord(record);
    form.resetFields();
    form.setFieldsValue({
      checkinTime: dayjs().format('YYYY-MM-DD HH:mm'),
      checkinLocation: '上海市...（模拟定位）',
    });
    setModalVisible(true);
  };

  const handleView = (record: VisitRecord) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (selectedRecord) {
        setData(prev => prev.map(item =>
          item.id === selectedRecord.id
            ? { ...item, ...values, status: values.checkoutTime ? '已完成' : '进行中' as const }
            : item
        ));
        message.success('打卡成功');
        setModalVisible(false);
      }
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '待拜访': 'orange',
      '进行中': 'processing',
      '已完成': 'green',
    };
    return colors[status] || 'default';
  };

  const getStatusBadge = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      '待拜访': <ClockCircleOutlined />,
      '进行中': <EnvironmentOutlined />,
      '已完成': <CheckCircleOutlined />,
    };
    return (
      <Badge status={getStatusColor(status) as any} text={status} icon={icons[status]} />
    );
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
    {
      title: '打卡时间',
      key: 'checkinTime',
      width: 160,
      render: (_: any, record: VisitRecord) => (
        record.checkinTime ? (
          <div>
            <div>签到: {record.checkinTime}</div>
            {record.checkoutTime && <div>签退: {record.checkoutTime}</div>}
          </div>
        ) : '-'
      ),
    },
    {
      title: '打卡位置',
      dataIndex: 'checkinLocation',
      key: 'checkinLocation',
      width: 180,
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusBadge(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: VisitRecord) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          {record.status !== '已完成' && (
            <Button type="link" size="small" icon={<EnvironmentOutlined />} onClick={() => handleCheckin(record)}>
              {record.checkinTime ? '签退' : '签到'}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="拜访打卡记录"
      subtitle="记录销售拜访打卡信息，支持签到签退"
      extra={
        <Text type="secondary">
          今日拜访: {data.filter(d => d.visitDate === dayjs().format('YYYY-MM-DD')).length} |
          已完成: {data.filter(d => d.status === '已完成').length}
        </Text>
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
        title={selectedRecord?.checkinTime ? '签退' : '签到'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Card size="small" style={{ marginBottom: 16, background: '#f5f5f5' }}>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>客户名称：</Text>{selectedRecord?.universityName}</Col>
              <Col span={12}><Text strong>拜访日期：</Text>{selectedRecord?.visitDate}</Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text strong>销售负责人：</Text>{selectedRecord?.salesPerson}</Col>
            </Row>
          </Card>

          {selectedRecord?.checkinTime ? (
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Text type="secondary">签到时间</Text>
                  <div>{selectedRecord.checkinTime}</div>
                </Col>
                <Col span={12}>
                  <Form.Item name="checkoutTime" label="签退时间" rules={[{ required: true }]}>
                    <Input placeholder="YYYY-MM-DD HH:mm" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="checkinLocation" label="签退位置">
                <Input placeholder="签退位置" suffix={<EnvironmentOutlined />} />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item name="checkinTime" label="签到时间" rules={[{ required: true }]}>
                <Input placeholder="YYYY-MM-DD HH:mm" />
              </Form.Item>
              <Form.Item name="checkinLocation" label="签到位置" rules={[{ required: true }]}>
                <Input placeholder="点击获取位置" suffix={<EnvironmentOutlined />} />
              </Form.Item>
            </>
          )}

          <Form.Item name="visitSummary" label="拜访总结">
            <Input.TextArea rows={3} placeholder="请输入拜访总结..." />
          </Form.Item>

          <Form.Item name="nextPlan" label="下一步计划">
            <Input placeholder="请输入下一步跟进计划" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="打卡详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {selectedRecord && (
          <div>
            <Card size="small" title="基本信息">
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>客户名称：</Text>{selectedRecord.universityName}</Col>
                <Col span={12}><Text strong>拜访日期：</Text>{selectedRecord.visitDate}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
                <Col span={12}>
                  <Text strong>状态：</Text>
                  {getStatusBadge(selectedRecord.status)}
                </Col>
              </Row>
            </Card>

            {selectedRecord.checkinTime && (
              <>
                <Divider />
                <Card size="small" title="打卡信息">
                  <Row gutter={[16, 8]}>
                    <Col span={12}>
                      <Text type="secondary">签到时间</Text>
                      <div>{selectedRecord.checkinTime}</div>
                    </Col>
                    <Col span={12}>
                      <Text type="secondary">签退时间</Text>
                      <div>{selectedRecord.checkoutTime || '-'}</div>
                    </Col>
                  </Row>
                  <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                    <Col span={24}>
                      <Text type="secondary">签到位置</Text>
                      <div>{selectedRecord.checkinLocation || '-'}</div>
                    </Col>
                  </Row>
                </Card>
              </>
            )}

            {selectedRecord.visitSummary && (
              <>
                <Divider />
                <Card size="small" title="拜访总结">
                  <Text>{selectedRecord.visitSummary}</Text>
                </Card>
              </>
            )}

            {selectedRecord.nextPlan && (
              <>
                <Divider />
                <Card size="small" title="下一步计划">
                  <Text>{selectedRecord.nextPlan}</Text>
                </Card>
              </>
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default OperationVisitRecordPage;
