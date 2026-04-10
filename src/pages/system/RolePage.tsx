import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Checkbox, Space, Tag, message, Card, Row, Col, Divider } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { Role } from '@/types';

const RolePage: React.FC = () => {
  const [data, setData] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [form] = Form.useForm();

  const dataScopeOptions = [
    { value: 'all', label: '全部数据' },
    { value: 'department', label: '本部门数据' },
    { value: 'team', label: '本团队数据' },
    { value: 'self', label: '本人数据' },
  ];

  const permissionModules = [
    { key: 'system', label: '系统管理' },
    { key: 'university', label: '高校管理' },
    { key: 'demand', label: '需求管理' },
    { key: 'customer', label: '客户管理' },
    { key: 'project', label: '项目管理' },
    { key: 'channel', label: '渠道管理' },
    { key: 'statistics', label: '统计管理' },
  ];

  const permissionActions = [
    { key: 'view', label: '查看' },
    { key: 'create', label: '新建' },
    { key: 'edit', label: '编辑' },
    { key: 'delete', label: '删除' },
    { key: 'export', label: '导出' },
    { key: 'approve', label: '审批' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getRoles();
      setData(result);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRole(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Role) => {
    setEditingRole(record);
    form.setFieldsValue({
      ...record,
      permissions: record.permissions[0] === '*'
        ? permissionModules.map(m => permissionModules.map(p => `${m.key}:${p.key}`)).flat()
        : record.permissions,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const permissions = values.permissions || [];
      const fullPermissions = permissions.length === permissionModules.length * permissionActions.length ? ['*'] : permissions;

      const roleData = {
        ...values,
        permissions: fullPermissions,
        code: values.code || `ROLE_${Date.now()}`,
      };

      if (editingRole) {
        setData(prev => prev.map(item => item.id === editingRole.id ? { ...item, ...roleData } : item));
        message.success('更新成功');
      } else {
        const newRole = { ...roleData, id: `r_${Date.now()}`, createTime: new Date().toISOString() };
        setData(prev => [...prev, newRole]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const columns = [
    { title: '角色ID', dataIndex: 'id', key: 'id', width: 100 },
    { title: '角色名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '角色代码', dataIndex: 'code', key: 'code', width: 150 },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '数据范围',
      dataIndex: 'dataScope',
      key: 'dataScope',
      width: 120,
      render: (scope: string) => {
        const found = dataScopeOptions.find(s => s.value === scope);
        return found ? found.label : scope;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: Role) => (
        <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
          编辑
        </Button>
      ),
    },
  ];

  return (
    <PageContainer
      title="角色权限管理"
      subtitle="管理系统中的角色和权限配置"
      breadcrumb={[{ label: '系统管理' }, { label: '角色权限' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加角色
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingRole ? '编辑角色' : '添加角色'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="角色名称" rules={[{ required: true, message: '请输入角色名称' }]}>
                <Input placeholder="请输入角色名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="code" label="角色代码" rules={[{ required: true, message: '请输入角色代码' }]}>
                <Input placeholder="请输入角色代码" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="请输入角色描述" />
          </Form.Item>
          <Form.Item name="dataScope" label="数据范围" initialValue="self">
            <Select options={dataScopeOptions} placeholder="请选择数据范围" />
          </Form.Item>
          <Form.Item name="permissions" label="功能权限">
            <Card size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                {permissionModules.map(module => (
                  <div key={module.key}>
                    <Divider style={{ margin: '8px 0' }}>{module.label}</Divider>
                    <Checkbox.Group style={{ width: '100%' }}>
                      <Row>
                        {permissionActions.map(action => (
                          <Col span={6} key={`${module.key}:${action.key}`}>
                            <Checkbox value={`${module.key}:${action.key}`}>
                              {action.label}
                            </Checkbox>
                          </Col>
                        ))}
                      </Row>
                    </Checkbox.Group>
                  </div>
                ))}
              </Space>
            </Card>
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default RolePage;
