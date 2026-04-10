import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Row, Col, Avatar } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { User } from '@/types';

const UserPage: React.FC = () => {
  const [data, setData] = useState<User[]>([]);
  const [roles, setRoles] = useState<{ value: string; label: string }[]>([]);
  const [departments, setDepartments] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchDept, setSearchDept] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersResult, rolesResult] = await Promise.all([
        apiService.getUsers(),
        apiService.getRoles(),
      ]);
      setData(usersResult);
      setRoles(rolesResult.map(r => ({ value: r.name, label: r.name })));
      setDepartments([
        // 业务拓展中心
        { value: '业务拓展中心', label: '业务拓展中心' },
        { value: '销售部门', label: '销售部门' },
        { value: '继教一部', label: '继教一部' },
        { value: '继教二部', label: '继教二部' },
        { value: '创新部', label: '创新部' },
        { value: '客户运营部', label: '客户运营部' },
        { value: '客户运营一部', label: '客户运营一部' },
        { value: '客户运营二部', label: '客户运营二部' },
        { value: '售前部门', label: '售前部门' },
        { value: '商务售后', label: '商务售后' },
        // 其他部门
        { value: '系统管理', label: '系统管理' },
      ]);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: User) => {
    setEditingUser(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        setData(prev => prev.map(item => item.id === editingUser.id ? { ...item, ...values } : item));
        message.success('更新成功');
      } else {
        const newUser = { ...values, id: `u_${Date.now()}`, status: 'active' as const };
        setData(prev => [...prev, newUser as User]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const filteredData = data.filter(user => {
    const nameMatch = !searchName || user.name.includes(searchName) || user.username.includes(searchName);
    const deptMatch = !searchDept || user.department === searchDept;
    return nameMatch && deptMatch;
  });

  const columns = [
    {
      title: '用户',
      key: 'user',
      width: 200,
      render: (_: any, record: User) => (
        <Space>
          <Avatar style={{ backgroundColor: '#1890ff' }}>{record.name[0]}</Avatar>
          <div>
            <div>{record.name}</div>
            <div style={{ fontSize: 12, color: '#999' }}>@{record.username}</div>
          </div>
        </Space>
      ),
    },
    { title: '部门', dataIndex: 'department', key: 'department', width: 120 },
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space wrap>
          {roles.map(role => (
            <Tag key={role} color="blue">{role}</Tag>
          ))}
        </Space>
      ),
    },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '电话', dataIndex: 'phone', key: 'phone', width: 130 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '正常' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: User) => (
        <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
          编辑
        </Button>
      ),
    },
  ];

  return (
    <PageContainer
      title="人员管理"
      subtitle="管理系统中的用户账号和基本信息"
      breadcrumb={[{ label: '系统管理' }, { label: '人员管理' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加用户
        </Button>
      }
    >
      <div style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} wrap>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="搜索姓名或用户名"
              prefix={<SearchOutlined />}
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择部门"
              allowClear
              style={{ width: '100%' }}
              options={departments}
              value={searchDept}
              onChange={setSearchDept}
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
      />
      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
                <Input placeholder="请输入用户名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
                <Input placeholder="请输入姓名" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email', message: '请输入正确的邮箱' }]}>
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="电话" rules={[{ required: true, message: '请输入电话' }]}>
                <Input placeholder="请输入电话" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="department" label="部门" rules={[{ required: true, message: '请选择部门' }]}>
                <Select placeholder="请选择部门" options={departments} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="roles" label="角色" rules={[{ required: true, message: '请选择角色' }]}>
                <Select mode="multiple" placeholder="请选择角色" options={roles} />
              </Form.Item>
            </Col>
          </Row>
          {!editingUser && (
            <Form.Item name="password" label="初始密码" rules={[{ required: true, message: '请输入初始密码' }]}>
              <Input.Password placeholder="请输入初始密码" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default UserPage;
