import React, { useState, useEffect, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, Upload, Space, Tag, message, Row, Col, Card, Typography, Popconfirm, Statistic, TreeSelect } from 'antd';
import { PlusOutlined, UploadOutlined, DownloadOutlined, SearchOutlined, UserAddOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService, organizations } from '@/services/mockData';
import { UniversityPool, User } from '@/types';
import type { DataNode } from 'antd/es/tree';

const { Text } = Typography;

const CustomerPoolPage: React.FC = () => {
  const [data, setData] = useState<UniversityPool[]>([]);
  const [userData, setUserData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<UniversityPool | null>(null);
  const [form] = Form.useForm();
  const [searchSchoolName, setSearchSchoolName] = useState('');
  const [searchProvince, setSearchProvince] = useState<string | undefined>();
  const [searchAssigned, setSearchAssigned] = useState<string | undefined>();

  const provinces = [
    { value: '北京市', label: '北京市' },
    { value: '天津市', label: '天津市' },
  ];

  // 构建用户树形数据
  const userTreeData = useMemo(() => {
    const buildTree = (orgs: any[], users: User[]): DataNode[] => {
      return orgs.map(org => {
        const children = org.children ? buildTree(org.children, users) : [];
        // 查找该组织下的用户
        const orgUsers = users.filter(u => u.organizationId === org.id);
        const userNodes: DataNode[] = orgUsers.map(u => ({
          title: u.name,
          value: u.name,
          key: u.id,
          isLeaf: true,
        }));
        // 合并组织和用户节点
        const allChildren = [...children, ...userNodes];
        return {
          title: org.name,
          value: org.id,
          key: org.id,
          children: allChildren.length > 0 ? allChildren : undefined,
          selectable: orgUsers.length > 0,
        };
      });
    };
    return buildTree(organizations, userData);
  }, [userData]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [poolResult, userResult] = await Promise.all([
        apiService.getUniversityPools(),
        apiService.getUsers(),
      ]);
      setData(poolResult);
      setUserData(userResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = (record: UniversityPool) => {
    setSelectedRecord(record);
    form.setFieldsValue({ assignedTo: '' });
    setAssignModalVisible(true);
  };

  const handleAssignSubmit = async () => {
    try {
      const values = await form.validateFields();
      setData(prev => prev.map(item =>
        item.id === selectedRecord?.id
          ? { ...item, isAssigned: true, assignedTo: values.assignedTo, assignedTime: new Date().toISOString().split('T')[0] }
          : item
      ));
      message.success('分配成功');
      setAssignModalVisible(false);
    } catch (error) {
      message.error('分配失败');
    }
  };

  const handleImport = async (file: File) => {
    message.success(`正在导入: ${file.name}`);
    return false;
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchSchoolName || item.schoolName.includes(searchSchoolName) || item.schoolCode.includes(searchSchoolName);
    const provinceMatch = !searchProvince || item.province === searchProvince;
    const assignedMatch = !searchAssigned ||
      (searchAssigned === 'assigned' && item.isAssigned) ||
      (searchAssigned === 'unassigned' && !item.isAssigned);
    return nameMatch && provinceMatch && assignedMatch;
  });

  const columns = [
    { title: '学校标识码', dataIndex: 'schoolCode', key: 'schoolCode', width: 120 },
    { title: '学校名称', dataIndex: 'schoolName', key: 'schoolName', width: 200 },
    { title: '所在地', dataIndex: 'city', key: 'city', width: 150 },
    { title: '省份', dataIndex: 'province', key: 'province', width: 100 },
    { title: '办学层次', dataIndex: 'educationLevel', key: 'educationLevel', width: 100 },
    { title: '学校属性', dataIndex: 'schoolType', key: 'schoolType', width: 80 },
    {
      title: '分配状态',
      dataIndex: 'isAssigned',
      key: 'isAssigned',
      width: 100,
      render: (isAssigned: boolean) => (
        <Tag color={isAssigned ? 'green' : 'orange'}>
          {isAssigned ? '已分配' : '未分配'}
        </Tag>
      ),
    },
    {
      title: '分配给',
      dataIndex: 'assignedTo',
      key: 'assignedTo',
      width: 100,
      render: (assignedTo: string) => assignedTo || '-',
    },
    {
      title: '分配时间',
      dataIndex: 'assignedTime',
      key: 'assignedTime',
      width: 120,
      render: (time: string) => time || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: UniversityPool) => (
        record.isAssigned ? (
          <Text type="secondary">已分配</Text>
        ) : (
          <Button type="link" size="small" icon={<UserAddOutlined />} onClick={() => handleAssign(record)}>
            分配
          </Button>
        )
      ),
    },
  ];

  const statsData = {
    total: data.length,
    assigned: data.filter(d => d.isAssigned).length,
    unassigned: data.filter(d => !d.isAssigned).length,
  };

  return (
    <PageContainer
      title="高校公海池"
      subtitle="导入教育部公示高校名单，统一管理高校客户资源"
      breadcrumb={[{ label: '系统管理' }, { label: '高校公海池' }]}
      action={
        <Space>
          <Upload showUploadList={false} beforeUpload={handleImport}>
            <Button icon={<UploadOutlined />}>导入高校</Button>
          </Upload>
          <Button icon={<DownloadOutlined />}>下载模板</Button>
        </Space>
      }
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Statistic title="高校总数" value={statsData.total} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Statistic title="已分配" value={statsData.assigned} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Statistic title="未分配" value={statsData.unassigned} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
      </Row>

      <div style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} wrap>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="搜索学校名称或标识码"
              prefix={<SearchOutlined />}
              value={searchSchoolName}
              onChange={e => setSearchSchoolName(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择省份"
              allowClear
              style={{ width: '100%' }}
              options={provinces}
              value={searchProvince}
              onChange={setSearchProvince}
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择分配状态"
              allowClear
              style={{ width: '100%' }}
              value={searchAssigned}
              onChange={setSearchAssigned}
              options={[
                { value: 'assigned', label: '已分配' },
                { value: 'unassigned', label: '未分配' },
              ]}
            />
          </Col>
        </Row>
      </div>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        pagination={{
          total: filteredData.length,
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        scroll={{ x: 1000 }}
      />

      <Modal
        title="分配高校"
        open={assignModalVisible}
        onOk={handleAssignSubmit}
        onCancel={() => setAssignModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Card size="small" style={{ marginBottom: 16, background: '#f5f5f5' }}>
            <Text strong>高校信息</Text>
            <div style={{ marginTop: 8 }}>
              <Text>学校名称：{selectedRecord?.schoolName}</Text>
            </div>
            <div>
              <Text>所在地：{selectedRecord?.city}</Text>
            </div>
          </Card>
          <Form.Item
            name="assignedTo"
            label="分配给"
            rules={[{ required: true, message: '请选择销售人员' }]}
          >
            <TreeSelect
              showSearch
              style={{ width: '100%' }}
              dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
              placeholder="请选择销售人员"
              allowClear
              treeDefaultExpandAll
              treeData={userTreeData}
              treeNodeFilterProp="title"
              filterTreeNode={(input, treeNode) =>
                (treeNode.title as string)?.toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default CustomerPoolPage;
