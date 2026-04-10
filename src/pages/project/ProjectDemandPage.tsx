import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card,
  Timeline, Typography, Row, Col, Divider, Popconfirm, Alert, Statistic, Badge, Cascader
} from 'antd';
import {
  PlusOutlined, EditOutlined, SearchOutlined, SwapRightOutlined,
  PlusCircleOutlined, DeleteOutlined, CheckCircleOutlined, ClockCircleOutlined,
  StopOutlined, SyncOutlined, ExclamationCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '@/components/common/PageContainer';
import { apiService, users, customers, projects, productCategories } from '@/services/mockData';
import { ProjectDemand, DemandGuideRecord, DEMAND_TYPES, DEMAND_STATUS } from '@/types';

const { Text, Title } = Typography;
const { TextArea } = Input;

// 系统用户列表
const systemUsers = users.map(u => ({
  value: u.name,
  label: `${u.name} (${u.department})`,
}));

// 将产品分类数据转换为级联选择器选项
const productCascadeOptions = productCategories.map(cat => ({
  value: cat.name,
  label: cat.name,
  children: cat.products.map(prod => ({
    value: prod.name,
    label: prod.name,
  })),
}));

const ProjectDemandPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<ProjectDemand[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [guideModalVisible, setGuideModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [convertModalVisible, setConvertModalVisible] = useState(false);
  const [selectedDemand, setSelectedDemand] = useState<ProjectDemand | null>(null);
  const [editingRecord, setEditingRecord] = useState<ProjectDemand | null>(null);
  const [form] = Form.useForm();
  const [guideForm] = Form.useForm();
  const [statusForm] = Form.useForm();
  const [convertForm] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchPriority, setSearchPriority] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getProjectDemands();
      const dataWithGuides = result.map(item => ({
        ...item,
        guideRecords: item.guideRecords || [],
      }));
      setData(dataWithGuides);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record: ProjectDemand) => {
    setSelectedDemand(record);
    setDetailVisible(true);
  };

  const handleEdit = (record: ProjectDemand) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      isAgreementDemand: record.isAgreementDemand ? 'yes' : 'no',
    });
    setModalVisible(true);
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({
      demandStatus: '待评估',
      priority: '中',
      isAgreementDemand: 'no',
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      // 处理级联选择器的值 - Cascader返回数组，取最后一个元素作为产品名称
      const processedValues = { ...values };
      if (values.demandProduct && Array.isArray(values.demandProduct)) {
        processedValues.demandProduct = values.demandProduct[values.demandProduct.length - 1];
      }

      const submitData = {
        ...processedValues,
        isAgreementDemand: values.isAgreementDemand === 'yes',
        guideRecords: editingRecord?.guideRecords || [],
      };

      if (editingRecord) {
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...submitData } : item));
        message.success('更新成功');
      } else {
        const newRecord: ProjectDemand = { ...submitData, id: `pd_${Date.now()}` };
        setData(prev => [...prev, newRecord]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 引导记录相关操作
  const handleAddGuide = () => {
    guideForm.resetFields();
    guideForm.setFieldsValue({ guideTime: new Date().toISOString().split('T')[0] });
    setGuideModalVisible(true);
  };

  const handleSubmitGuide = async () => {
    try {
      const values = await guideForm.validateFields();
      if (!selectedDemand) return;

      const newGuide: DemandGuideRecord = {
        id: `dg_${Date.now()}`,
        ...values,
      };

      setData(prev => prev.map(item => {
        if (item.id === selectedDemand.id) {
          return {
            ...item,
            guideRecords: [...(item.guideRecords || []), newGuide],
          };
        }
        return item;
      }));

      setSelectedDemand(prev => prev ? {
        ...prev,
        guideRecords: [...(prev.guideRecords || []), newGuide],
      } : null);

      message.success('添加引导记录成功');
      setGuideModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleDeleteGuide = (guideId: string) => {
    if (!selectedDemand) return;

    setData(prev => prev.map(item => {
      if (item.id === selectedDemand.id) {
        return {
          ...item,
          guideRecords: item.guideRecords?.filter(g => g.id !== guideId) || [],
        };
      }
      return item;
    }));

    setSelectedDemand(prev => prev ? {
      ...prev,
      guideRecords: prev.guideRecords?.filter(g => g.id !== guideId) || [],
    } : null);

    message.success('删除成功');
  };

  // 状态变更
  const handleChangeStatus = (record: ProjectDemand) => {
    setSelectedDemand(record);
    statusForm.setFieldsValue({
      demandStatus: record.demandStatus,
      statusChangeReason: '',
    });
    setStatusModalVisible(true);
  };

  const handleSubmitStatus = async () => {
    try {
      const values = await statusForm.validateFields();
      if (!selectedDemand) return;

      setData(prev => prev.map(item => {
        if (item.id === selectedDemand.id) {
          return {
            ...item,
            demandStatus: values.demandStatus,
            statusChangeReason: values.statusChangeReason,
            statusChangeTime: new Date().toISOString().split('T')[0],
          };
        }
        return item;
      }));

      setSelectedDemand(prev => prev ? {
        ...prev,
        demandStatus: values.demandStatus,
        statusChangeReason: values.statusChangeReason,
        statusChangeTime: new Date().toISOString().split('T')[0],
      } : null);

      message.success('状态变更成功');
      setStatusModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 转商机
  const handleOpenConvert = (record: ProjectDemand) => {
    setSelectedDemand(record);
    convertForm.setFieldsValue({
      demandName: record.demandName,
      schoolName: record.schoolName,
      demandProduct: record.demandProduct,
      demandDescription: record.demandDescription,
      opportunityStatus: '有需求',
      cooperationMode: '待确认',
    });
    setConvertModalVisible(true);
  };

  const handleConfirmConvert = () => {
    const values = convertForm.getFieldsValue();
    message.success(`需求"${selectedDemand?.demandName}"已成功转为商机！`);
    setConvertModalVisible(false);
    // 实际跳转逻辑
    navigate('/demand/list', {
      replace: true,
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '引导成功': 'success',
      '待评估': 'warning',
      '已排期': 'processing',
      '已上线': 'success',
      '已拒绝': 'error',
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case '引导成功': return <CheckCircleOutlined />;
      case '待评估': return <ClockCircleOutlined />;
      case '已排期': return <SyncOutlined spin />;
      case '已上线': return <CheckCircleOutlined />;
      case '已拒绝': return <StopOutlined />;
      default: return <ExclamationCircleOutlined />;
    }
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      '高': 'red', '中': 'orange', '低': 'green',
    };
    return colors[priority] || 'default';
  };

  const getGuideMethodColor = (method: string) => {
    const colors: Record<string, string> = {
      '需求调研': 'blue', '方案演示': 'green', '技术对接': 'purple',
      '商务洽谈': 'orange', '线上沟通': 'cyan', '线下拜访': 'geekblue',
      '需求评审': 'magenta', '其他': 'default',
    };
    return colors[method] || 'default';
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName) || item.demandName.includes(searchName);
    const statusMatch = !searchStatus || item.demandStatus === searchStatus;
    const priorityMatch = !searchPriority || item.priority === searchPriority;
    return nameMatch && statusMatch && priorityMatch;
  });

  // 统计数据
  const statsData = {
    total: data.length,
    guideSuccess: data.filter(d => d.demandStatus === '引导成功').length,
    pending: data.filter(d => d.demandStatus === '待评估').length,
    scheduled: data.filter(d => d.demandStatus === '已排期').length,
    online: data.filter(d => d.demandStatus === '已上线').length,
    rejected: data.filter(d => d.demandStatus === '已拒绝').length,
    highPriority: data.filter(d => d.priority === '高').length,
  };

  const columns = [
    { title: '需求名称', dataIndex: 'demandName', key: 'demandName', width: 180, ellipsis: true },
    { title: '学校名称', dataIndex: 'schoolName', key: 'schoolName', width: 120 },
    { title: '关联客户', dataIndex: 'relatedCustomer', key: 'relatedCustomer', width: 150, ellipsis: true },
    { title: '需求产品', dataIndex: 'demandProduct', key: 'demandProduct', width: 100 },
    {
      title: '需求类型',
      dataIndex: 'demandType',
      key: 'demandType',
      width: 140,
      render: (type: string) => <Tag color="blue">{type || '-'}</Tag>
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 70,
      render: (p: string) => <Tag color={getPriorityColor(p)}>{p || '-'}</Tag>
    },
    {
      title: '需求状态',
      dataIndex: 'demandStatus',
      key: 'demandStatus',
      width: 90,
      render: (s: string) => (
        <Badge status={getStatusColor(s) as any} text={s} />
      )
    },
    {
      title: '引导记录',
      key: 'guideCount',
      width: 80,
      render: (_: any, r: ProjectDemand) => (
        <Tag color={r.guideRecords?.length ? 'blue' : 'default'}>
          {r.guideRecords?.length || 0}条
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: ProjectDemand) => (
        <Space size="small" wrap>
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" size="small" onClick={() => handleChangeStatus(record)} style={{ color: '#faad14' }}>
            改状态
          </Button>
          <Button type="link" size="small" icon={<SwapRightOutlined />} onClick={() => handleOpenConvert(record)} style={{ color: '#1890ff' }}>
            转商机
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="项目需求管理"
      subtitle="收集和管理已合作项目的客户新需求，支持需求引导和转商机"
      breadcrumb={[{ label: '运营管理' }, { label: '项目需求' }]}
      action={<Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>添加需求</Button>}
    >
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="总需求数" value={statsData.total} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="引导成功" value={statsData.guideSuccess} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="待评估" value={statsData.pending} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="已排期" value={statsData.scheduled} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
      </Row>

      {/* 搜索筛选 */}
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索需求名称/学校名称"
            prefix={<SearchOutlined />}
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            allowClear
            style={{ width: 220 }}
          />
          <Select
            placeholder="选择需求状态"
            allowClear
            style={{ width: 130 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={DEMAND_STATUS.map(s => ({ value: s, label: s }))}
          />
          <Select
            placeholder="选择优先级"
            allowClear
            style={{ width: 100 }}
            value={searchPriority}
            onChange={setSearchPriority}
            options={[
              { value: '高', label: '高' },
              { value: '中', label: '中' },
              { value: '低', label: '低' },
            ]}
          />
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        scroll={{ x: 1400 }}
      />

      {/* 添加/编辑需求弹窗 */}
      <Modal
        title={editingRecord ? '编辑需求' : '添加需求'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={1000}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" scrollToFirstError>
          <Divider orientation="left">核心信息 <Text type="secondary">(录入内容需明确核心要素)</Text></Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="demandName" label="需求名称" rules={[{ required: true, message: '请输入需求名称' }]}>
                <Input placeholder="请输入需求名称，如：智能排课功能优化" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="schoolName" label="学校名称" rules={[{ required: true, message: '请输入学校名称' }]}>
                <Input placeholder="请输入学校名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="relatedProject" label="需求所属项目">
                <Select
                  placeholder="请选择或输入需求所属项目"
                  showSearch
                  allowClear
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={projects.map(p => ({ value: p.cooperationProduct + '-' + p.universityName, label: p.cooperationProduct + '-' + p.universityName }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="relatedCustomer" label="关联客户">
                <Select
                  placeholder="请选择或输入关联客户"
                  showSearch
                  allowClear
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={customers.map(c => ({ value: c.customerName, label: c.customerName }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="demandPerson" label="需求提出人" rules={[{ required: true, message: '请输入需求提出人' }]}>
                <Input placeholder="请输入需求提出人姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="demandContact" label="联系方式" rules={[{ required: true, message: '请输入联系方式' }]}>
                <Input placeholder="请输入电话/邮箱等联系方式" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">需求详情</Divider>
          <Form.Item name="demandDescription" label="需求详细描述" rules={[{ required: true, message: '请输入需求描述' }]}>
            <TextArea rows={4} placeholder="请详细描述需求内容，包括背景、目标、具体需求等" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="demandType" label="需求类型" rules={[{ required: true, message: '请选择需求类型' }]}>
                <Select placeholder="选择需求类型" options={DEMAND_TYPES.map(t => ({ value: t, label: t }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="priority" label="优先级" rules={[{ required: true, message: '请选择优先级' }]}>
                <Select placeholder="选择优先级" options={[
                  { value: '高', label: '高' },
                  { value: '中', label: '中' },
                  { value: '低', label: '低' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="expectedTime" label="期望落地时间">
                <Input placeholder="如：2024-06-30" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="demandProduct"
                label="需求产品"
                extra="请先选择产品分类，再选择具体产品"
              >
                <Cascader
                  placeholder="选择产品分类 > 产品"
                  options={productCascadeOptions}
                  expandTrigger="hover"
                  displayRender={(labels) => labels.join(' > ')}
                  style={{ width: '100%' }}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isAgreementDemand" label="是否合同内需求" valuePropName="value">
                <Select placeholder="选择" options={[
                  { value: 'yes', label: '是' },
                  { value: 'no', label: '否' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="cooperationType" label="合作类型">
                <Input placeholder="如：学历提升、非学历培训" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">业务影响评估</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="businessImpact" label="业务影响程度">
                <Select placeholder="选择" options={[
                  { value: '高', label: '高' },
                  { value: '中', label: '中' },
                  { value: '低', label: '低' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="operationsManager" label="运维经理">
                <Select
                  placeholder="选择运维经理"
                  showSearch
                  allowClear
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={systemUsers}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="salesManager" label="销售经理">
                <Select
                  placeholder="选择销售经理"
                  showSearch
                  allowClear
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={systemUsers}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="businessImpactDescription" label="业务影响描述">
            <TextArea rows={2} placeholder="请描述业务影响，如：影响教务工作效率、学员满意度等" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="userLevel" label="用户等级">
                <Select placeholder="选择用户等级" allowClear options={[
                  { value: '超A级', label: '超A级' },
                  { value: 'A级', label: 'A级' },
                  { value: 'B级', label: 'B级' },
                  { value: 'C级', label: 'C级' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="similarSchools" label="相似学校参考">
                <Input placeholder="请输入相似学校案例，如：清华大学、复旦大学" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">状态管理</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="demandStatus" label="需求状态" rules={[{ required: true, message: '请选择需求状态' }]}>
                <Select options={DEMAND_STATUS.map(s => ({ value: s, label: s }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="renewalTime" label="续约时间">
                <Input placeholder="如：2025-01-01" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remarks" label="备注">
            <TextArea rows={2} placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 需求详情弹窗 */}
      <Modal
        title={
          <Space>
            <span>需求详情</span>
            {selectedDemand && (
              <Tag color={getStatusColor(selectedDemand.demandStatus)} icon={getStatusIcon(selectedDemand.demandStatus)}>
                {selectedDemand.demandStatus}
              </Tag>
            )}
          </Space>
        }
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="addGuide" type="primary" icon={<PlusCircleOutlined />} onClick={handleAddGuide}>
            添加引导记录
          </Button>,
          <Button key="status" icon={<SyncOutlined />} onClick={() => {
            if (selectedDemand) handleChangeStatus(selectedDemand);
          }}>
            状态变更
          </Button>,
          <Button key="convert" type="primary" icon={<SwapRightOutlined />} onClick={() => {
            if (selectedDemand) handleOpenConvert(selectedDemand);
          }}>
            转商机
          </Button>,
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
        ]}
        width={900}
      >
        {selectedDemand && (
          <div>
            <Card size="small" title="核心信息" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>需求名称：</Text><Text type="warning">{selectedDemand.demandName}</Text></Col>
                <Col span={12}><Text strong>学校名称：</Text>{selectedDemand.schoolName}</Col>
                <Col span={12}><Text strong>需求所属项目：</Text>{selectedDemand.relatedProject || '-'}</Col>
                <Col span={12}><Text strong>关联客户：</Text>{selectedDemand.relatedCustomer || '-'}</Col>
                <Col span={12}><Text strong>需求提出人：</Text>{selectedDemand.demandPerson}</Col>
                <Col span={12}><Text strong>联系方式：</Text>{selectedDemand.demandContact}</Col>
              </Row>
            </Card>

            <Card size="small" title="需求详情" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={8}>
                  <Text strong>需求类型：</Text><Tag color="blue">{selectedDemand.demandType || '-'}</Tag>
                </Col>
                <Col span={8}>
                  <Text strong>优先级：</Text><Tag color={getPriorityColor(selectedDemand.priority)}>{selectedDemand.priority || '-'}</Tag>
                </Col>
                <Col span={8}>
                  <Text strong>期望落地：</Text>{selectedDemand.expectedTime || '-'}
                </Col>
                <Col span={8}>
                  <Text strong>需求产品：</Text>{selectedDemand.demandProduct || '-'}
                </Col>
                <Col span={8}>
                  <Text strong>业务影响：</Text>
                  <Tag color={selectedDemand.businessImpact === '高' ? 'red' : selectedDemand.businessImpact === '中' ? 'orange' : 'green'}>
                    {selectedDemand.businessImpact || '-'}
                  </Tag>
                </Col>
                <Col span={8}>
                  <Text strong>合同内需求：</Text>
                  <Tag color={selectedDemand.isAgreementDemand ? 'green' : 'default'}>
                    {selectedDemand.isAgreementDemand ? '是' : '否'}
                  </Tag>
                </Col>
                <Col span={24}><Text strong>需求描述：</Text></Col>
                <Col span={24}>
                  <div style={{ marginTop: 4, padding: 12, background: '#f5f5f5', borderRadius: 4, whiteSpace: 'pre-wrap' }}>
                    {selectedDemand.demandDescription}
                  </div>
                </Col>
              </Row>
            </Card>

            <Card size="small" title="业务信息" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>运维经理：</Text>{selectedDemand.operationsManager || '-'}</Col>
                <Col span={8}><Text strong>销售经理：</Text>{selectedDemand.salesManager || '-'}</Col>
                <Col span={8}><Text strong>用户等级：</Text>{selectedDemand.userLevel || '-'}</Col>
                <Col span={8}><Text strong>续约时间：</Text>{selectedDemand.renewalTime || '-'}</Col>
                <Col span={8}><Text strong>合作类型：</Text>{selectedDemand.cooperationType || '-'}</Col>
                <Col span={8}><Text strong>相似学校：</Text>{selectedDemand.similarSchools || '-'}</Col>
              </Row>
              {selectedDemand.businessImpactDescription && (
                <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                  <Col span={24}><Text strong>业务影响描述：</Text>{selectedDemand.businessImpactDescription}</Col>
                </Row>
              )}
            </Card>

            {selectedDemand.statusChangeTime && (
              <Alert
                message="状态变更记录"
                description={
                  <Text>
                    {selectedDemand.statusChangeTime} 变更为「{selectedDemand.demandStatus}」
                    {selectedDemand.statusChangeReason && `：${selectedDemand.statusChangeReason}`}
                  </Text>
                }
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}

            <Card
              size="small"
              title={
                <Space>
                  引导记录
                  <Tag color="blue">{selectedDemand.guideRecords?.length || 0}条</Tag>
                </Space>
              }
            >
              {selectedDemand.guideRecords && selectedDemand.guideRecords.length > 0 ? (
                <Timeline
                  items={selectedDemand.guideRecords.map(record => ({
                    color: record.guideResult === '成功' ? 'green' : record.guideResult === '部分成功' ? 'orange' : 'blue',
                    children: (
                      <Card size="small" style={{ background: '#fafafa' }}>
                        <Row gutter={[8, 4]}>
                          <Col span={16}>
                            <Text type="secondary">{record.guideTime}</Text>
                            <Text type="secondary"> - </Text>
                            <Text>{record.guidePerson}</Text>
                          </Col>
                          <Col span={8} style={{ textAlign: 'right' }}>
                            <Space>
                              <Tag color={getGuideMethodColor(record.guideMethod)}>{record.guideMethod}</Tag>
                              <Tag color={record.guideResult === '成功' ? 'green' : 'default'}>{record.guideResult}</Tag>
                              <Popconfirm
                                title="确定删除这条引导记录？"
                                onConfirm={() => handleDeleteGuide(record.id)}
                                okText="确定"
                                cancelText="取消"
                              >
                                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                              </Popconfirm>
                            </Space>
                          </Col>
                        </Row>
                        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{record.guideContent}</div>
                        {record.nextPlan && (
                          <div style={{ marginTop: 4 }}>
                            <Text type="secondary">下一步计划：</Text>
                            <Text>{record.nextPlan}</Text>
                          </div>
                        )}
                      </Card>
                    ),
                  }))}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <Text type="secondary">暂无引导记录，点击上方按钮添加</Text>
                </div>
              )}
            </Card>

            {selectedDemand.remarks && (
              <Alert
                message="备注"
                description={selectedDemand.remarks}
                type="info"
                showIcon
                style={{ marginTop: 16 }}
              />
            )}
          </div>
        )}
      </Modal>

      {/* 添加引导记录弹窗 */}
      <Modal
        title={`添加引导记录 - ${selectedDemand?.demandName}`}
        open={guideModalVisible}
        onOk={handleSubmitGuide}
        onCancel={() => setGuideModalVisible(false)}
        width={650}
        okText="保存"
        cancelText="取消"
      >
        <Alert
          message="引导记录说明"
          description="引导记录用于记录对需求的引导过程，包括需求调研、方案演示、技术对接、商务洽谈等活动。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Form form={guideForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="guideTime" label="引导时间" rules={[{ required: true, message: '请选择引导时间' }]}>
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="guidePerson" label="引导人" rules={[{ required: true, message: '请选择引导人' }]}>
                <Select
                  placeholder="选择引导人"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={systemUsers}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="guideMethod" label="引导方式" rules={[{ required: true, message: '请选择引导方式' }]}>
            <Select placeholder="选择引导方式" options={[
              { value: '需求调研', label: '需求调研' },
              { value: '方案演示', label: '方案演示' },
              { value: '技术对接', label: '技术对接' },
              { value: '商务洽谈', label: '商务洽谈' },
              { value: '线上沟通', label: '线上沟通' },
              { value: '线下拜访', label: '线下拜访' },
              { value: '需求评审', label: '需求评审' },
              { value: '其他', label: '其他' },
            ]} />
          </Form.Item>
          <Form.Item name="guideContent" label="引导内容" rules={[{ required: true, message: '请输入引导内容' }]}>
            <TextArea rows={4} placeholder="请描述本次引导的具体内容，包括沟通要点、客户反馈等" />
          </Form.Item>
          <Form.Item name="guideResult" label="引导结果" rules={[{ required: true, message: '请选择引导结果' }]}>
            <Select placeholder="选择引导结果" options={[
              { value: '成功', label: '成功 - 客户认可，进入下一阶段' },
              { value: '部分成功', label: '部分成功 - 需进一步沟通' },
              { value: '待定', label: '待定 - 等待客户反馈' },
              { value: '失败', label: '失败 - 客户暂不考虑' },
            ]} />
          </Form.Item>
          <Form.Item name="nextPlan" label="下一步计划">
            <TextArea rows={2} placeholder="请输入下一步计划，如：安排产品演示、提交技术方案等" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 状态变更弹窗 */}
      <Modal
        title="需求状态变更"
        open={statusModalVisible}
        onOk={handleSubmitStatus}
        onCancel={() => setStatusModalVisible(false)}
        okText="确认变更"
        cancelText="取消"
      >
        <Alert
          message="状态变更是对需求处理进度的更新，请记录变更原因以便追溯。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Form form={statusForm} layout="vertical">
          <Form.Item name="demandStatus" label="新状态" rules={[{ required: true, message: '请选择新状态' }]}>
            <Select options={DEMAND_STATUS.map(s => ({ value: s, label: s }))} />
          </Form.Item>
          <Form.Item name="statusChangeReason" label="变更原因" rules={[{ required: true, message: '请输入变更原因' }]}>
            <TextArea rows={3} placeholder="请输入状态变更原因，如：评估通过列入Q2开发计划" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 转商机确认弹窗 */}
      <Modal
        title="确认转商机"
        open={convertModalVisible}
        onOk={handleConfirmConvert}
        onCancel={() => setConvertModalVisible(false)}
        okText="确认转商机"
        cancelText="取消"
      >
        {selectedDemand && (
          <div>
            <Alert
              message="即将将此需求转为商机"
              description={`需求"${selectedDemand.demandName}"将进入商机跟进流程，后续可在需求列表中继续跟踪。`}
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Form form={convertForm} layout="vertical">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="demandName" label="需求名称">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="schoolName" label="学校名称">
                    <Input disabled />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="demandProduct" label="需求产品">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="opportunityStatus" label="商机状态">
                    <Select options={[
                      { value: '有需求', label: '有需求' },
                      { value: '有意向', label: '有意向' },
                      { value: '准合作', label: '准合作' },
                    ]} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="demandDescription" label="需求描述">
                <TextArea rows={3} disabled />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ProjectDemandPage;
