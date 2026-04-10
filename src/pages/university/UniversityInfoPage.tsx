import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Checkbox, Space, Tag, message, Row, Col, Card, Divider, Typography, Radio } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined, CheckCircleOutlined, EyeOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { UniversityInfo, UniversityPool, ChannelPartner, Demand, User } from '@/types';

const { Text, Title } = Typography;

const UniversityInfoPage: React.FC = () => {
  const [data, setData] = useState<UniversityInfo[]>([]);
  const [poolData, setPoolData] = useState<UniversityPool[]>([]);
  const [channelPartners, setChannelPartners] = useState<ChannelPartner[]>([]);
  const [demandData, setDemandData] = useState<Demand[]>([]);
  const [userData, setUserData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<UniversityInfo | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<UniversityInfo | null>(null);
  const [form] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchCooperation, setSearchCooperation] = useState<string | undefined>();
  const [customerType, setCustomerType] = useState<string>('高校'); // 客户类型：高校/政府/企业

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [result, poolResult, channelResult, demandResult, userResult] = await Promise.all([
        apiService.getUniversityInfos(),
        apiService.getUniversityPools(),
        apiService.getChannelPartners(),
        apiService.getDemands(),
        apiService.getUsers(),
      ]);
      setData(result);
      setPoolData(poolResult);
      setChannelPartners(channelResult);
      setDemandData(demandResult);
      setUserData(userResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    setCustomerType('高校');
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: UniversityInfo) => {
    setEditingRecord(record);
    setCustomerType(record.customerType || '高校');
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  // 根据销售负责人自动带出大区经理和部门长
  const handleSalesPersonChange = (salesPerson: string) => {
    const user = userData.find(u => u.name === salesPerson);
    if (user) {
      form.setFieldsValue({
        regionalManager: user.regionalManager,
        departmentHead: user.departmentHead,
      });
    } else {
      form.setFieldsValue({
        regionalManager: undefined,
        departmentHead: undefined,
      });
    }
  };

  const handleView = (record: UniversityInfo) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = { ...values, customerType };
      if (editingRecord) {
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...submitData } : item));
        message.success('更新成功');
      } else {
        const newRecord = { ...submitData, id: `ui_${Date.now()}` };
        setData(prev => [...prev, newRecord as UniversityInfo]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName);
    const coopMatch = !searchCooperation || item.cooperationStatus === searchCooperation;
    return nameMatch && coopMatch;
  });

  const getChannelPartnerName = (channelName: string) => {
    const partner = channelPartners.find(c => c.channelName === channelName);
    return partner ? partner.channelName : channelName;
  };

  const columns = [
    { title: '学校标识码', dataIndex: 'schoolCode', key: 'schoolCode', width: 120 },
    { title: '学校名称', dataIndex: 'schoolName', key: 'schoolName', width: 150 },
    { title: '二级部门', dataIndex: 'secondaryDepartment', key: 'secondaryDepartment', width: 130 },
    { title: '渠道名称', dataIndex: 'hasChannel', key: 'hasChannel', width: 120 },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    {
      title: '合作状态',
      dataIndex: 'cooperationStatus',
      key: 'cooperationStatus',
      width: 100,
      render: (status: string) => (
        <Tag color={status === '已合作' ? 'green' : 'orange'}>
          {status}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: UniversityInfo) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)}>
            查看
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="高校信息表"
      subtitle="管理已分配高校的详细信息"
      breadcrumb={[{ label: '高校管理' }, { label: '高校信息表' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加高校
        </Button>
      }
    >
      <div style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} wrap>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="搜索学校名称"
              prefix={<SearchOutlined />}
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择合作状态"
              allowClear
              style={{ width: '100%' }}
              value={searchCooperation}
              onChange={setSearchCooperation}
              options={[
                { value: '已合作', label: '已合作' },
                { value: '未合作', label: '未合作' },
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
        scroll={{ x: 1200 }}
      />

      {/* 查看详情模态框 */}
      <Modal
        title="高校详细信息"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>,
          <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => {
            setDetailVisible(false);
            handleEdit(selectedRecord!);
          }}>
            编辑
          </Button>
        ]}
        width={900}
      >
        {selectedRecord && (
          <div>
            <Title level={5}>基本信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>学校标识码：</Text>{selectedRecord.schoolCode}</Col>
                <Col span={8}><Text strong>学校名称：</Text>{selectedRecord.schoolName}</Col>
                <Col span={8}><Text strong>所属区域：</Text>{selectedRecord.province} {selectedRecord.city}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>办学层次：</Text>{selectedRecord.educationLevel}</Col>
                <Col span={8}><Text strong>学校属性：</Text>{selectedRecord.schoolType}</Col>
                <Col span={8}><Text strong>院校分类：</Text>{selectedRecord.category}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>二级部门：</Text>{selectedRecord.secondaryDepartment}</Col>
                <Col span={8}><Text strong>合作状态：</Text><Tag color={selectedRecord.cooperationStatus === '已合作' ? 'green' : 'orange'}>{selectedRecord.cooperationStatus}</Tag></Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>渠道信息</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={12}><Text strong>渠道类型：</Text>{selectedRecord.hasChannel}</Col>
                <Col span={12}><Text strong>渠道名称：</Text>{getChannelPartnerName(selectedRecord.hasChannel)}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>销售跟进</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>销售负责人：</Text>{selectedRecord.salesPerson}</Col>
                <Col span={8}><Text strong>大区经理：</Text>{selectedRecord.regionalManager}</Col>
                <Col span={8}><Text strong>部门长：</Text>{selectedRecord.departmentHead}</Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>跟进情况</Title>
            <Card size="small">
              <Row gutter={[16, 8]}>
                <Col span={8}>
                  <Text strong>会议邀约记录：</Text>{selectedRecord.conferenceInviteRecord}
                </Col>
                <Col span={8}>
                  <Text strong>参会记录：</Text>{selectedRecord.attendanceRecord}
                </Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={6}>
                  <Checkbox checked={selectedRecord.isInCommittee} disabled>加入专委会</Checkbox>
                </Col>
                <Col span={6}>
                  <Checkbox checked={selectedRecord.participatedInCaseCollection} disabled>参加案例征集</Checkbox>
                </Col>
                <Col span={6}>
                  <Checkbox checked={selectedRecord.contactedLeadership} disabled>接触校领导</Checkbox>
                </Col>
                <Col span={6}>
                  <Checkbox checked={selectedRecord.visitedCompany} disabled>考察公司</Checkbox>
                </Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={6}>
                  <Checkbox checked={selectedRecord.visitedPartnerSchool} disabled>考察合作院校</Checkbox>
                </Col>
                <Col span={18}>
                  <Text strong>协助跟进人：</Text>
                  {selectedRecord.assistants && selectedRecord.assistants.length > 0
                    ? selectedRecord.assistants.map(a => <Tag key={a} color="blue">{a}</Tag>)
                    : '无'}
                </Col>
              </Row>
            </Card>

            <Divider />

            <Title level={5}>该高校的需求列表</Title>
            <Table
              size="small"
              dataSource={demandData.filter(d => d.universityName === selectedRecord.schoolName)}
              rowKey="id"
              pagination={false}
              locale={{ emptyText: '暂无需求记录' }}
              columns={[
                { title: '需求编号', dataIndex: 'demandNo', key: 'demandNo', width: 120 },
                { title: '需求名称', dataIndex: 'demandName', key: 'demandName', width: 180, ellipsis: true },
                { title: '需求类型', dataIndex: 'demandType', key: 'demandType', width: 100 },
                {
                  title: '需求状态',
                  dataIndex: 'status',
                  key: 'status',
                  width: 100,
                  render: (status: string) => {
                    const colorMap: Record<string, string> = {
                      '待跟进': 'orange',
                      '跟进中': 'blue',
                      '已成交': 'green',
                      '已失效': 'red',
                    };
                    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
                  },
                },
                { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 120 },
              ]}
            />
          </div>
        )}
      </Modal>

      {/* 添加/编辑模态框 */}
      <Modal
        title={editingRecord ? '编辑客户信息' : '添加客户信息'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={900}
      >
        <Form form={form} layout="vertical">
          <Divider>基本信息</Divider>
          {!editingRecord && (
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item label="客户类型">
                  <Radio.Group
                    value={customerType}
                    onChange={e => {
                      setCustomerType(e.target.value);
                      form.resetFields(['schoolName', 'schoolCode', 'province', 'city', 'educationLevel', 'schoolType', 'category']);
                    }}
                  >
                    <Radio.Button value="高校">高校</Radio.Button>
                    <Radio.Button value="政府">政府</Radio.Button>
                    <Radio.Button value="企业">企业</Radio.Button>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Row>
          )}

          {/* 高校类型 - 从公海池选择 */}
          {customerType === '高校' && (
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="schoolName" label="选择高校（从公海池选择）" rules={[{ required: true, message: '请选择高校' }]}>
                    <Select
                      showSearch
                      placeholder="输入搜索高校名称"
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      options={poolData.map(u => ({
                        value: u.schoolName,
                        label: `${u.schoolName} (${u.schoolCode})`,
                      }))}
                      onChange={(value) => {
                        const selected = poolData.find(u => u.schoolName === value);
                        if (selected) {
                          form.setFieldsValue({
                            schoolCode: selected.schoolCode,
                            province: selected.province,
                            city: selected.city,
                            educationLevel: selected.educationLevel,
                            schoolType: selected.schoolType,
                            category: selected.category,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="schoolCode" label="学校标识码" rules={[{ required: true }]}>
                    <Input disabled placeholder="选择高校后自动填充" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="province" label="省份">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="city" label="城市">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="secondaryDepartment" label="二级部门">
                    <Select showSearch placeholder="选择或输入" options={[
                      { value: '继续教育学院', label: '继续教育学院' },
                      { value: '培训处', label: '培训处' },
                      { value: '教务处', label: '教务处' },
                      { value: '教师发展中心', label: '教师发展中心' },
                    ]} />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="educationLevel" label="办学层次">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="schoolType" label="学校属性">
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="category" label="院校分类">
                    <Input disabled />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          {/* 政府/企业类型 - 直接录入 */}
          {(customerType === '政府' || customerType === '企业') && (
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="schoolName" label={customerType === '政府' ? '政府名称' : '企业名称'} rules={[{ required: true, message: `请输入${customerType}名称` }]}>
                  <Input placeholder={`请输入${customerType}名称`} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="schoolCode" label={customerType === '政府' ? '政府编码' : '企业编码'}>
                  <Input placeholder={`请输入${customerType}编码`} />
                </Form.Item>
              </Col>
            </Row>
          )}
          {(customerType === '政府' || customerType === '企业') && (
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="province" label="省份">
                  <Input placeholder="请输入省份" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="city" label="城市">
                  <Input placeholder="请输入城市" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="secondaryDepartment" label="部门">
                  <Input placeholder="请输入部门" />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Divider>渠道与销售信息</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="hasChannel" label="渠道（从渠道管理选择）">
                <Select
                  showSearch
                  placeholder="选择渠道合作伙伴"
                  allowClear
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={[
                    { value: '无渠道', label: '无渠道' },
                    ...channelPartners
                      .filter(c => c.cooperationStatus === '已合作')
                      .map(c => ({ value: c.channelName, label: `${c.channelName} (${c.channelType})` }))
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salesPerson" label="销售负责人" rules={[{ required: true, message: '请选择销售负责人' }]}>
                <Select
                  showSearch
                  placeholder="选择销售负责人"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={handleSalesPersonChange}
                  options={userData.map(u => ({ value: u.name, label: u.name }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="regionalManager" label="大区经理">
                <Input disabled placeholder="根据销售负责人自动带出" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="departmentHead" label="部门长">
                <Input disabled placeholder="根据销售负责人自动带出" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="cooperationStatus" label="合作状态">
                <Select options={[
                  { value: '已合作', label: '已合作' },
                  { value: '未合作', label: '未合作' },
                ]} />
              </Form.Item>
            </Col>
          </Row>

          <Divider>协助跟进人（可多选）</Divider>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="assistants" label="协助跟进人">
                <Select
                  mode="multiple"
                  placeholder="选择协助跟进人"
                  allowClear
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={channelPartners
                    .filter(c => c.cooperationStatus === '已合作')
                    .map(c => ({ value: c.contactPerson, label: `${c.contactPerson} (${c.channelName})` }))
                  }
                />
              </Form.Item>
            </Col>
          </Row>
          <Divider>跟进情况</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="conferenceInviteRecord" label="会议邀约记录">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="attendanceRecord" label="参会记录">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="isInCommittee" label="加入专委会" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="participatedInCaseCollection" label="参加案例征集" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="contactedLeadership" label="接触领导" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="visitedCompany" label="考察公司" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="visitedPartnerSchool" label="考察合作单位" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
          </Row>

          {/* 隐藏字段存储客户类型 */}
          <Form.Item name="customerType" hidden>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default UniversityInfoPage;
