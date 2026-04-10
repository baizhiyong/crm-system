import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Typography, Row, Col, Divider } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelLead } from '@/types';
import { CURRENT_USER_NAME } from '@/constant';

const { Text } = Typography;
const { TextArea } = Input;

const ChannelLeadPage: React.FC = () => {
  const [data, setData] = useState<ChannelLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [selectedLead, setSelectedLead] = useState<ChannelLead | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [selectedChannelType, setSelectedChannelType] = useState<string>('');

  // 响应式布局检测
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getChannelLeads();
      setData(result);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record: ChannelLead) => {
    setSelectedLead(record);
    setDetailVisible(true);
  };

  const handleAdd = () => {
    form.resetFields();
    setSelectedChannelType('');
    // 默认来源为当前用户
    form.setFieldsValue({
      sourceSales: CURRENT_USER_NAME,
      assignedSales: CURRENT_USER_NAME,
    });
    setAddVisible(true);
  };

  const handleEdit = (record: ChannelLead) => {
    setSelectedLead(record);
    editForm.setFieldsValue({
      ...record,
      targetCustomer: record.targetCustomer,
      assignedSales: record.assignedSales,
    });
    setEditVisible(true);
  };

  const handleDelete = (record: ChannelLead) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除渠道线索"${record.channelName}"吗？`,
      onOk: () => {
        setData(prev => prev.filter(item => item.id !== record.id));
        message.success('删除成功');
      },
    });
  };

  const handleChannelTypeChange = (value: string) => {
    setSelectedChannelType(value);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      // 创建新的线索
      const newLead: ChannelLead = {
        id: `cl_${Date.now()}`,
        channelName: values.channelName,
        channelType: values.channelType,
        contactPerson: values.contactPerson,
        contactPhone: values.contactPhone,
        region: values.region,
        targetCustomer: values.targetCustomer,
        sourceSales: values.sourceSales,
        assignedSales: values.assignedSales,
        status: '待签约',
        createTime: new Date().toISOString(),
      };

      setData(prev => [...prev, newLead]);
      message.success('线索添加成功！');
      setAddVisible(false);
    } catch (error) {
      // Form validation failed
    }
  };

  const handleEditSubmit = async () => {
    try {
      const values = await editForm.validateFields();
      if (selectedLead) {
        setData(prev => prev.map(item =>
          item.id === selectedLead.id
            ? { ...item, ...values, updateTime: new Date().toISOString() }
            : item
        ));
        message.success('更新成功');
        setEditVisible(false);
      }
    } catch (error) {
      message.error('表单验证失败');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '待签约': 'orange',
      '已签约': 'green',
      '已赢单': 'cyan',
      '无产出': 'default',
      '合作到期': 'purple',
      '无效停用': 'red',
    };
    return colors[status] || 'default';
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.channelName.includes(searchName);
    const statusMatch = !searchStatus || item.status === searchStatus;
    return nameMatch && statusMatch;
  });

  // 判断是否可以操作（编辑需要权限控制，删除默认开放测试）
  const canEditOrDelete = (record: ChannelLead) => {
    // 渠道部可以修改全部字段和删除该记录
    // "来源"和"指定销售"为同一人时，可修改全部字段
    const canEdit = record.sourceSales === CURRENT_USER_NAME || record.assignedSales === CURRENT_USER_NAME;
    // 删除按钮始终显示（便于测试）
    return true;
  };

  const columns = [
    { title: '渠道名称', dataIndex: 'channelName', key: 'channelName', width: 150, ellipsis: true },
    { title: '渠道类型', dataIndex: 'channelType', key: 'channelType', render: (type: string) => <Tag color="blue">{type}</Tag>, width: 100 },
    { title: '所属区域', dataIndex: 'region', key: 'region', width: 80 },
    { title: '目标客户', dataIndex: 'targetCustomer', key: 'targetCustomer', width: 120, ellipsis: true },
    { title: '来源', dataIndex: 'sourceSales', key: 'sourceSales', width: 80 },
    { title: '指定销售', dataIndex: 'assignedSales', key: 'assignedSales', width: 80 },
    { title: '渠道联系人', dataIndex: 'contactPerson', key: 'contactPerson', width: 100 },
    { title: '联系方式', dataIndex: 'contactPhone', key: 'contactPhone', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag>, width: 90 },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: isMobile ? undefined : 'right' as const,
      render: (_: any, record: ChannelLead) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>修改</Button>
          {canEditOrDelete(record) && (
            <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record)}>删除</Button>
          )}
        </Space>
      ),
    },
  ];

  // 根据渠道类型渲染不同字段
  const renderChannelTypeFields = (formInstance: typeof form | typeof editForm) => {
    switch (selectedChannelType || formInstance.getFieldValue('channelType')) {
      case '生态伙伴':
        return (
          <>
            <Divider orientation="left">生态伙伴信息</Divider>
            <Form.Item name="ownProducts" label="自有产品">
              <TextArea rows={2} placeholder="描述自有产品情况，如：学历认证系统、智慧校园产品等" />
            </Form.Item>
            <Form.Item name="cooperationScope" label="合作范围">
              <Input placeholder="如：学历提升系统、非学历系统" />
            </Form.Item>
            <Form.Item name="pastCases" label="过往案例">
              <TextArea rows={3} placeholder="描述已合作高校数量、年销售额等信息" />
            </Form.Item>
          </>
        );
      case '代理商':
        return (
          <>
            <Divider orientation="left">代理商信息</Divider>
            <Form.Item name="resourceCoverage" label="资源覆盖">
              <TextArea rows={2} placeholder="描述资源覆盖情况，如：高校/企业，长三角地区等" />
            </Form.Item>
            <Form.Item name="teamSize" label="团队规模">
              <Input placeholder="如：20人" />
            </Form.Item>
            <Form.Item name="pastPerformance" label="过往业绩">
              <Input placeholder="如：年代理销售额300万+" />
            </Form.Item>
          </>
        );
      case '个人分销':
        return (
          <>
            <Divider orientation="left">个人分销信息</Divider>
            <Form.Item name="university" label="所在高校">
              <Input placeholder="如：武汉大学" />
            </Form.Item>
            <Form.Item name="department" label="所属部门">
              <Input placeholder="如：继续教育学院" />
            </Form.Item>
            <Form.Item name="subject" label="所属学科">
              <Input placeholder="如：行政管理" />
            </Form.Item>
            <Form.Item name="studentScale" label="学生规模">
              <Input placeholder="如：2000人" />
            </Form.Item>
          </>
        );
      default:
        return (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
            请先选择渠道类型
          </div>
        );
    }
  };

  // 列表字段 - 移动端
  const mobileColumns = [
    { title: '渠道名称', dataIndex: 'channelName', key: 'channelName' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag> },
  ];

  return (
    <PageContainer
      title="渠道线索管理"
      subtitle="管理渠道线索，登记后可直接签约成为渠道伙伴"
      breadcrumb={[{ label: '渠道管理' }, { label: '渠道线索' }]}
      action={<Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>添加线索</Button>}
    >
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索渠道名称"
            prefix={<SearchOutlined />}
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            allowClear
            style={{ width: isMobile ? '100%' : 200 }}
          />
          <Select
            placeholder="选择状态"
            allowClear
            style={{ width: isMobile ? '100%' : 150 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={[
              { value: '待签约', label: '待签约' },
              { value: '已签约', label: '已签约' },
              { value: '已赢单', label: '已赢单' },
              { value: '无产出', label: '无产出' },
              { value: '合作到期', label: '合作到期' },
              { value: '无效停用', label: '无效停用' },
            ]}
          />
        </Space>
      </div>

      <Table
        columns={isMobile ? mobileColumns : columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        scroll={{ x: isMobile ? undefined : 1200 }}
        pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
      />

      {/* 添加线索弹窗 */}
      <Modal
        title="添加渠道线索"
        open={addVisible}
        onCancel={() => setAddVisible(false)}
        onOk={handleSubmit}
        okText="提交"
        cancelText="取消"
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Divider orientation="left">基本信息</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="channelName" label="渠道名称" rules={[{ required: true, message: '请输入渠道名称' }]}>
                <Input placeholder="请输入渠道名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="channelType" label="渠道类型" rules={[{ required: true, message: '请选择渠道类型' }]}>
                <Select placeholder="请选择" onChange={handleChannelTypeChange} options={[
                  { value: '生态伙伴', label: '生态伙伴' },
                  { value: '代理商', label: '代理商' },
                  { value: '个人分销', label: '个人分销' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="region" label="所属区域" rules={[{ required: true, message: '请选择区域' }]}>
                <Select placeholder="请选择" options={[
                  { value: '华北', label: '华北' },
                  { value: '华东', label: '华东' },
                  { value: '华南', label: '华南' },
                  { value: '华中', label: '华中' },
                  { value: '西南', label: '西南' },
                  { value: '西北', label: '西北' },
                  { value: '东北', label: '东北' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="targetCustomer" label="目标客户" rules={[{ required: true, message: '请输入目标客户' }]}>
                <Input placeholder="填写目标院校名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sourceSales" label="来源" rules={[{ required: true, message: '请选择来源' }]}>
                <Select placeholder="请选择" options={[
                  { value: '李销售', label: '李销售' },
                  { value: '王销售', label: '王销售' },
                  { value: '张销售', label: '张销售' },
                  { value: '周渠道', label: '周渠道' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="assignedSales" label="指定销售" rules={[{ required: true, message: '请选择指定销售' }]}>
                <Select placeholder="默认同来源" options={[
                  { value: '李销售', label: '李销售' },
                  { value: '王销售', label: '王销售' },
                  { value: '张销售', label: '张销售' },
                  { value: '周渠道', label: '周渠道' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contactPerson" label="渠道联系人" rules={[{ required: true, message: '请输入联系人' }]}>
                <Input placeholder="请输入联系人姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="contactPhone" label="联系方式" rules={[{ required: true, message: '请输入联系电话' }]}>
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
          </Row>

          {/* 根据渠道类型显示不同字段 */}
          {renderChannelTypeFields(form)}
        </Form>
      </Modal>

      {/* 编辑线索弹窗 */}
      <Modal
        title="编辑渠道线索"
        open={editVisible}
        onCancel={() => setEditVisible(false)}
        onOk={handleEditSubmit}
        okText="保存"
        cancelText="取消"
        width={700}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical" preserve={false}>
          <Divider orientation="left">基本信息</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="channelName" label="渠道名称" rules={[{ required: true, message: '请输入渠道名称' }]}>
                <Input placeholder="请输入渠道名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="channelType" label="渠道类型" rules={[{ required: true, message: '请选择渠道类型' }]}>
                <Select placeholder="请选择" options={[
                  { value: '生态伙伴', label: '生态伙伴' },
                  { value: '代理商', label: '代理商' },
                  { value: '个人分销', label: '个人分销' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="region" label="所属区域" rules={[{ required: true, message: '请选择区域' }]}>
                <Select placeholder="请选择" options={[
                  { value: '华北', label: '华北' },
                  { value: '华东', label: '华东' },
                  { value: '华南', label: '华南' },
                  { value: '华中', label: '华中' },
                  { value: '西南', label: '西南' },
                  { value: '西北', label: '西北' },
                  { value: '东北', label: '东北' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="targetCustomer" label="目标客户" rules={[{ required: true, message: '请输入目标客户' }]}>
                <Input placeholder="填写目标院校名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sourceSales" label="来源">
                <Input disabled placeholder="来源不可修改" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="assignedSales" label="指定销售">
                <Select placeholder="请选择" options={[
                  { value: '李销售', label: '李销售' },
                  { value: '王销售', label: '王销售' },
                  { value: '张销售', label: '张销售' },
                  { value: '周渠道', label: '周渠道' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contactPerson" label="渠道联系人">
                <Input placeholder="请输入联系人姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="contactPhone" label="联系方式">
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="status" label="状态">
                <Select options={[
                  { value: '待签约', label: '待签约' },
                  { value: '已签约', label: '已签约' },
                  { value: '已赢单', label: '已赢单' },
                  { value: '无产出', label: '无产出' },
                  { value: '合作到期', label: '合作到期' },
                  { value: '无效停用', label: '无效停用' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="线索详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {selectedLead && (
          <div>
            <Row gutter={[16, 8]}>
              <Col span={12}><Text type="secondary">渠道名称：</Text>{selectedLead.channelName}</Col>
              <Col span={12}><Text type="secondary">渠道类型：</Text><Tag color="blue">{selectedLead.channelType}</Tag></Col>
              <Col span={12}><Text type="secondary">所属区域：</Text>{selectedLead.region}</Col>
              <Col span={12}><Text type="secondary">目标客户：</Text>{selectedLead.targetCustomer || '-'}</Col>
              <Col span={12}><Text type="secondary">来源：</Text>{selectedLead.sourceSales}</Col>
              <Col span={12}><Text type="secondary">指定销售：</Text>{selectedLead.assignedSales}</Col>
              <Col span={12}><Text type="secondary">渠道联系人：</Text>{selectedLead.contactPerson}</Col>
              <Col span={12}><Text type="secondary">联系方式：</Text>{selectedLead.contactPhone}</Col>
              <Col span={12}><Text type="secondary">状态：</Text><Tag color={getStatusColor(selectedLead.status || '')}>{selectedLead.status}</Tag></Col>
              <Col span={12}><Text type="secondary">创建时间：</Text>{selectedLead.createTime}</Col>
            </Row>
            <Divider />
            <Space>
              <Button type="primary" icon={<EditOutlined />} onClick={() => { setDetailVisible(false); handleEdit(selectedLead); }}>编辑</Button>
              {canEditOrDelete(selectedLead) && (
                <Button danger icon={<DeleteOutlined />} onClick={() => { setDetailVisible(false); handleDelete(selectedLead); }}>删除</Button>
              )}
            </Space>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ChannelLeadPage;
