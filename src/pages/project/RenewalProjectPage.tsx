import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, message, Tabs, Card, Typography, Row, Col, Divider, Descriptions, Empty } from 'antd';
import { EditOutlined, SearchOutlined, CheckCircleOutlined, HistoryOutlined, FileTextOutlined } from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { Project, PenetrationLog, ProjectFollowUp } from '@/types';
import { CURRENT_USER_NAME } from '@/constant';

const { Text } = Typography;
const { TextArea } = Input;

interface RenewalLog {
  id: string;
  logTime: string;
  logPerson: string;
  previousStatus: string;
  newStatus: string;
  renewalType?: string;
  renewalTargetType?: string;
  logContent: string;
  nextPlan?: string;
}

const RenewalProjectPage: React.FC = () => {
  const [data, setData] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Project | null>(null);
  const [currentTab, setCurrentTab] = useState<'renewal' | 'penetration'>('renewal');
  const [form] = Form.useForm();
  const [renewalLogs, setRenewalLogs] = useState<RenewalLog[]>([]);
  const [penetrationLogs, setPenetrationLogs] = useState<PenetrationLog[]>([]);
  const [followUpRecords, setFollowUpRecords] = useState<ProjectFollowUp[]>([]);
  const [searchName, setSearchName] = useState('');

  // 响应式布局检测 - 移动端使用卡片视图
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getProjects();
      // 为所有项目初始化日志数组
      const projectsWithLogs = result.map(p => ({
        ...p,
        renewalHistory: p.renewalHistory || [],
        penetrationLogs: p.penetrationLogs || [],
      }));
      setData(projectsWithLogs);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取续约目标列表
  const getRenewalData = () => {
    return data.filter(p => p.hasRenewalTarget).map(p => ({
      ...p,
      renewalHistory: p.renewalHistory || [],
    }));
  };

  // 获取渗透目标列表 - 过滤渗透状态不等于"已渗透"的项目
  const getPenetrationData = () => {
    return data.filter(p => p.hasPenetrationTarget && p.penetrationStatus && p.penetrationStatus !== '已渗透').map(p => ({
      ...p,
      penetrationLogs: p.penetrationLogs || [],
    }));
  };

  // 获取当前标签页的数据
  const getCurrentData = () => {
    return currentTab === 'renewal' ? getRenewalData() : getPenetrationData();
  };

  const handleEdit = (record: Project) => {
    setEditingRecord(record);
    if (currentTab === 'renewal') {
      form.setFieldsValue({
        renewalStatus: record.renewalStatus,
        renewalType: record.renewalType,
        renewalTargetType: record.renewalTargetType,
        logContent: '',
      });
      setFollowUpRecords([]);
    } else {
      form.setFieldsValue({
        penetrationStatus: record.penetrationStatus,
        penetrationProduct: record.penetrationProduct,
        penetrationTarget: record.penetrationTarget,
        logContent: '',
      });
      // 加载项目的跟进记录
      setFollowUpRecords(record.followUpRecords || []);
    }
    setModalVisible(true);
  };

  const handleViewHistory = (record: Project) => {
    setEditingRecord(record);
    if (currentTab === 'renewal') {
      setRenewalLogs((record as any).renewalHistory || []);
      setPenetrationLogs([]);
    } else {
      setRenewalLogs([]);
      setPenetrationLogs((record as any).penetrationLogs || []);
    }
    setHistoryVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!editingRecord) return;

      if (currentTab === 'renewal') {
        // 创建续约日志
        const newLog: RenewalLog = {
          id: `rl_${Date.now()}`,
          logTime: new Date().toISOString(),
          logPerson: CURRENT_USER_NAME,
          previousStatus: editingRecord.renewalStatus || '',
          newStatus: values.renewalStatus,
          renewalType: values.renewalType,
          renewalTargetType: values.renewalTargetType,
          logContent: values.logContent || '',
          nextPlan: values.nextPlan || '',
        };

        setData(prev => prev.map(item => {
          if (item.id === editingRecord.id) {
            return {
              ...item,
              renewalStatus: values.renewalStatus,
              renewalType: values.renewalType,
              renewalTargetType: values.renewalTargetType,
              renewalHistory: [...(item.renewalHistory || []), newLog],
            };
          }
          return item;
        }));
      } else {
        // 创建渗透日志
        const newLog: PenetrationLog = {
          id: `pl_${Date.now()}`,
          logTime: new Date().toISOString(),
          logPerson: CURRENT_USER_NAME,
          previousStatus: editingRecord.penetrationStatus || '',
          newStatus: values.penetrationStatus,
          penetrationProduct: values.penetrationProduct,
          penetrationTarget: values.penetrationTarget,
          logContent: values.logContent || '',
          nextPlan: values.nextPlan || '',
        };

        setData(prev => prev.map(item => {
          if (item.id === editingRecord.id) {
            return {
              ...item,
              penetrationStatus: values.penetrationStatus,
              penetrationProduct: values.penetrationProduct,
              penetrationTarget: values.penetrationTarget,
              penetrationLogs: [...(item.penetrationLogs || []), newLog],
            };
          }
          return item;
        }));
      }

      message.success('更新成功');
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '成功': 'green', '准合作': 'geekblue', '有意向': 'cyan', '有需求': 'blue',
      '有风险': 'orange', '关闭': 'default', '流失': 'red',
    };
    return colors[status] || 'default';
  };

  const getPenetrationStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '未开始': 'default', '进行中': 'blue', '已渗透': 'green', '已流失': 'red',
    };
    return colors[status] || 'default';
  };

  // 续约目标列
  const renewalColumns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '项目属性', dataIndex: 'projectAttribute', key: 'projectAttribute', render: (attr: string) => <Tag color={attr.includes('续约') ? 'blue' : 'purple'}>{attr}</Tag> },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct' },
    { title: '协议结束', dataIndex: 'cooperationEndTime', key: 'cooperationEndTime' },
    { title: '续约目标分类', dataIndex: 'renewalTargetType', key: 'renewalTargetType' },
    { title: '续约类型', dataIndex: 'renewalType', key: 'renewalType' },
    { title: '续约状态', dataIndex: 'renewalStatus', key: 'renewalStatus', render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag> },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson' },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Project) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setCurrentTab('renewal'); handleEdit(record); }}>
            编辑
          </Button>
          <Button type="link" size="small" icon={<HistoryOutlined />} onClick={() => { setCurrentTab('renewal'); handleViewHistory(record); }}>
            历史
          </Button>
        </Space>
      ),
    },
  ];

  // 渗透目标列
  const penetrationColumns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct' },
    { title: '渗透产品', dataIndex: 'penetrationProduct', key: 'penetrationProduct' },
    { title: '渗透对象', dataIndex: 'penetrationTarget', key: 'penetrationTarget' },
    { title: '渗透状态', dataIndex: 'penetrationStatus', key: 'penetrationStatus', render: (status: string) => <Tag color={getPenetrationStatusColor(status)}>{status}</Tag> },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson' },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Project) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setCurrentTab('penetration'); handleEdit(record); }}>
            编辑
          </Button>
          <Button type="link" size="small" icon={<HistoryOutlined />} onClick={() => { setCurrentTab('penetration'); handleViewHistory(record); }}>
            历史
          </Button>
        </Space>
      ),
    },
  ];

  const currentColumns = currentTab === 'renewal' ? renewalColumns : penetrationColumns;
  const currentData = getCurrentData().filter(item =>
    !searchName || item.customerName.includes(searchName) || item.universityName?.includes(searchName)
  );

  return (
    <PageContainer
      title="续约渗透项目管理"
      subtitle="管理续约目标和渗透目标项目，追踪状态变更历史"
      breadcrumb={[{ label: '项目管理' }, { label: '续约渗透' }]}
    >
      <Tabs
        activeKey={currentTab}
        onChange={(key) => setCurrentTab(key as 'renewal' | 'penetration')}
        style={{ marginBottom: 16 }}
      >
        <Tabs.TabPane tab={<Space><CheckCircleOutlined /><span>续约目标（{getRenewalData().length}）</span></Space>} key="renewal" />
        <Tabs.TabPane tab={<Space><CheckCircleOutlined /><span>渗透目标（{getPenetrationData().length}）</span></Space>} key="penetration" />
      </Tabs>

      <div style={{ marginBottom: 16 }}>
        <Input
          placeholder="搜索客户名称"
          prefix={<SearchOutlined />}
          value={searchName}
          onChange={e => setSearchName(e.target.value)}
          allowClear
          style={{ width: isMobile ? '100%' : 300 }}
        />
      </div>

      {/* 移动端卡片视图 */}
      {isMobile ? (
        <div>
          {currentData.length === 0 ? (
            <Empty description="暂无数据" />
          ) : (
            currentData.map(record => (
              <Card
                key={record.id}
                size="small"
                style={{ marginBottom: 12 }}
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>{record.customerName}</span>
                    <Space size={[4, 4]}>
                      {currentTab === 'renewal' ? (
                        <Tag color={getStatusColor(record.renewalStatus || '')}>{record.renewalStatus || '-'}</Tag>
                      ) : (
                        <Tag color={getPenetrationStatusColor(record.penetrationStatus || '')}>{record.penetrationStatus || '-'}</Tag>
                      )}
                    </Space>
                  </div>
                }
              >
                <div style={{ fontSize: 12 }}>
                  <Row gutter={[8, 4]}>
                    {currentTab === 'renewal' ? (
                      <>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>项目属性：</span>
                          <Tag color={record.projectAttribute?.includes('续约') ? 'blue' : 'purple'}>{record.projectAttribute}</Tag>
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>合作产品：</span>{record.cooperationProduct}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>协议结束：</span>{record.cooperationEndTime}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>续约目标分类：</span>{record.renewalTargetType || '-'}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>续约类型：</span>{record.renewalType || '-'}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>销售负责人：</span>{record.salesPerson}
                        </Col>
                      </>
                    ) : (
                      <>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>合作产品：</span>{record.cooperationProduct}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>渗透产品：</span>{record.penetrationProduct || '-'}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>渗透对象：</span>{record.penetrationTarget || '-'}
                        </Col>
                        <Col span={24}>
                          <span style={{ color: '#999' }}>销售负责人：</span>{record.salesPerson}
                        </Col>
                      </>
                    )}
                  </Row>
                </div>
                {/* 移动端功能按钮 */}
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
                  <Space wrap size={[8, 8]}>
                    <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                      编辑
                    </Button>
                    <Button size="small" icon={<HistoryOutlined />} onClick={() => handleViewHistory(record)}>
                      历史
                    </Button>
                  </Space>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        /* 桌面端表格视图 */
        <Table
          columns={currentColumns}
          dataSource={currentData}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          scroll={{ x: 1200 }}
        />
      )}

      {/* 编辑弹窗 */}
      <Modal
        title={currentTab === 'renewal' ? '编辑续约状态' : '编辑渗透状态'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={isMobile ? '95%' : 600}
      >
        <Form form={form} layout="vertical">
          {currentTab === 'renewal' ? (
            <>
              <Form.Item name="renewalStatus" label="续约状态" rules={[{ required: true, message: '请选择续约状态' }]}>
                <Select options={[
                  { value: '成功', label: '成功' },
                  { value: '准合作', label: '准合作' },
                  { value: '有意向', label: '有意向' },
                  { value: '有需求', label: '有需求' },
                  { value: '有风险', label: '有风险' },
                  { value: '关闭', label: '关闭' },
                  { value: '流失', label: '流失' },
                ]} />
              </Form.Item>
              <Form.Item name="renewalType" label="续约类型">
                <Select options={[
                  { value: '1年续约', label: '1年续约' },
                  { value: '2年续约', label: '2年续约' },
                  { value: '3年续约', label: '3年续约' },
                  { value: '3年以上续约', label: '3年以上续约' },
                  { value: '不续约', label: '不续约' },
                ]} />
              </Form.Item>
              <Form.Item name="renewalTargetType" label="续约目标分类">
                <Select options={[
                  { value: '当年新目标', label: '当年新目标' },
                  { value: '到期应续', label: '到期应续' },
                  { value: '过期延续', label: '过期延续' },
                  { value: '不签合同续约', label: '不签合同续约' },
                  { value: '暂不计入', label: '暂不计入' },
                  { value: '不续约', label: '不续约' },
                ]} />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item name="penetrationStatus" label="渗透状态" rules={[{ required: true, message: '请选择渗透状态' }]}>
                <Select options={[
                  { value: '未开始', label: '未开始' },
                  { value: '进行中', label: '进行中' },
                  { value: '已渗透', label: '已渗透' },
                  { value: '已流失', label: '已流失' },
                ]} />
              </Form.Item>
              <Form.Item name="penetrationProduct" label="渗透产品">
                <Select
                  showSearch
                  allowClear
                  placeholder="选择渗透产品"
                  options={[
                    { value: '成教平台', label: '成教平台' },
                    { value: '非学历平台', label: '非学历平台' },
                    { value: '慧考', label: '慧考' },
                    { value: 'OIS', label: 'OIS' },
                    { value: '专技平台', label: '专技平台' },
                    { value: '大技术服务', label: '大技术服务' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="penetrationTarget" label="渗透对象">
                <Input placeholder="输入渗透对象（如：继续教育学院）" />
              </Form.Item>
              {/* 渗透目标显示跟进记录 */}
              <Divider orientation="left">
                <Space><FileTextOutlined /><span>跟进记录</span></Space>
              </Divider>
              {followUpRecords.length > 0 ? (
                <div style={{ maxHeight: isMobile ? 250 : 200, overflowY: 'auto', marginBottom: 16 }}>
                  {followUpRecords.map((record) => (
                    <Card key={record.id} size="small" style={{ background: '#fafafa', marginBottom: 8 }}>
                      <Row gutter={[8, 4]}>
                        <Col span={24}>
                          <Space size={isMobile ? [4, 4] : "large"} wrap={isMobile}>
                            <Text type="secondary" style={{ fontSize: 12 }}>{new Date(record.updateTime).toLocaleString()}</Text>
                            <Tag color="blue">{record.updateType}</Tag>
                            <Text>{record.updatePerson}</Text>
                          </Space>
                        </Col>
                      </Row>
                      <div style={{ marginTop: 8 }}>
                        <Text strong>跟进内容：</Text>
                        <div style={{ marginTop: 4 }}>{record.updateContent}</div>
                      </div>
                      {record.nextPlan && (
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary">下一步计划：</Text>
                          <Text>{record.nextPlan}</Text>
                        </div>
                      )}
                      {record.location && (
                        <div style={{ marginTop: 4 }}>
                          <Text type="secondary">地点：</Text>
                          <Text>{record.location}</Text>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <Card size="small" style={{ background: '#f5f5f5', marginBottom: 16 }}>
                  <Text type="secondary">暂无跟进记录</Text>
                </Card>
              )}
            </>
          )}
          <Form.Item name="logContent" label="变更说明">
            <TextArea rows={isMobile ? 4 : 3} placeholder="描述本次变更情况" />
          </Form.Item>
          <Form.Item name="nextPlan" label="下一步计划">
            <TextArea rows={isMobile ? 3 : 2} placeholder="输入下一步计划（可选）" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 历史记录弹窗 */}
      <Modal
        title={<Space><HistoryOutlined /><span>{currentTab === 'renewal' ? '续约' : '渗透'}变更历史</span></Space>}
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
        width={isMobile ? '95%' : 900}
      >
        {editingRecord && (
          <div>
            <Descriptions title="项目基本信息" bordered column={2} size="small">
              <Descriptions.Item label="项目ID">{editingRecord.id}</Descriptions.Item>
              <Descriptions.Item label="客户名称">{editingRecord.customerName}</Descriptions.Item>
              <Descriptions.Item label="高校名称">{editingRecord.universityName || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作产品">{editingRecord.cooperationProduct || '-'}</Descriptions.Item>
              <Descriptions.Item label="服务等级">
                {editingRecord.serviceLevel ? <Tag color={editingRecord.serviceLevel === '超A' ? 'red' : 'orange'}>{editingRecord.serviceLevel}</Tag> : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="销售负责人">{editingRecord.salesPerson || '-'}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="当前状态" bordered column={2} size="small" style={{ marginTop: 16 }}>
              {currentTab === 'renewal' ? (
                <>
                  <Descriptions.Item label="续约状态">
                    <Tag color={getStatusColor(editingRecord.renewalStatus || '')}>
                      {editingRecord.renewalStatus || '未设置'}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="续约类型">{editingRecord.renewalType || '-'}</Descriptions.Item>
                  <Descriptions.Item label="续约目标分类">{editingRecord.renewalTargetType || '-'}</Descriptions.Item>
                  <Descriptions.Item label="协议结束时间">{editingRecord.cooperationEndTime || '-'}</Descriptions.Item>
                </>
              ) : (
                <>
                  <Descriptions.Item label="渗透状态">
                    <Tag color={getPenetrationStatusColor(editingRecord.penetrationStatus || '')}>
                      {editingRecord.penetrationStatus || '未设置'}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="渗透产品">{editingRecord.penetrationProduct || '-'}</Descriptions.Item>
                  <Descriptions.Item label="渗透对象">{editingRecord.penetrationTarget || '-'}</Descriptions.Item>
                  <Descriptions.Item label="合作产品">{editingRecord.cooperationProduct || '-'}</Descriptions.Item>
                </>
              )}
            </Descriptions>

            {currentTab === 'renewal' ? (
              renewalLogs.length > 0 ? (
                <Descriptions title="变更历史" bordered column={1} size="small" style={{ marginTop: 16 }}>
                  {renewalLogs.map((log, index) => (
                    <Descriptions.Item key={log.id} label={`变更${index + 1}`}>
                      <Card size="small" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Space>
                            <Tag color={log.newStatus === '成功' ? 'green' : log.newStatus === '流失' ? 'red' : 'blue'}>
                              {log.newStatus}
                            </Tag>
                            {log.previousStatus && (
                              <>
                                <Text type="secondary">←</Text>
                                <Tag>{log.previousStatus}</Tag>
                              </>
                            )}
                          </Space>
                          <span style={{ color: '#999', fontSize: 12 }}>{new Date(log.logTime).toLocaleString()} - {log.logPerson}</span>
                        </div>
                        {log.renewalType && (
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary">续约类型：</Text>
                            <Text>{log.renewalType}</Text>
                          </div>
                        )}
                        {log.renewalTargetType && (
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary">目标分类：</Text>
                            <Text>{log.renewalTargetType}</Text>
                          </div>
                        )}
                        <div style={{ marginBottom: 4 }}>
                          <strong>变更说明：</strong>{log.logContent || '-'}
                        </div>
                        {log.nextPlan && (
                          <div style={{ color: '#52c41a', fontSize: 12 }}>
                            <strong>下一步计划：</strong>{log.nextPlan}
                          </div>
                        )}
                      </Card>
                    </Descriptions.Item>
                  ))}
                </Descriptions>
              ) : (
                <Empty description="暂无变更历史记录" style={{ marginTop: 16 }} />
              )
            ) : (
              penetrationLogs.length > 0 ? (
                <Descriptions title="变更历史" bordered column={1} size="small" style={{ marginTop: 16 }}>
                  {penetrationLogs.map((log, index) => (
                    <Descriptions.Item key={log.id} label={`变更${index + 1}`}>
                      <Card size="small" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Space>
                            <Tag color={log.newStatus === '已渗透' ? 'green' : log.newStatus === '已流失' ? 'red' : 'blue'}>
                              {log.newStatus}
                            </Tag>
                            {log.previousStatus && (
                              <>
                                <Text type="secondary">←</Text>
                                <Tag>{log.previousStatus}</Tag>
                              </>
                            )}
                          </Space>
                          <span style={{ color: '#999', fontSize: 12 }}>{new Date(log.logTime).toLocaleString()} - {log.logPerson}</span>
                        </div>
                        {log.penetrationProduct && (
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary">渗透产品：</Text>
                            <Text>{log.penetrationProduct}</Text>
                          </div>
                        )}
                        {log.penetrationTarget && (
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary">渗透对象：</Text>
                            <Text>{log.penetrationTarget}</Text>
                          </div>
                        )}
                        <div style={{ marginBottom: 4 }}>
                          <strong>变更说明：</strong>{log.logContent || '-'}
                        </div>
                        {log.nextPlan && (
                          <div style={{ color: '#52c41a', fontSize: 12 }}>
                            <strong>下一步计划：</strong>{log.nextPlan}
                          </div>
                        )}
                      </Card>
                    </Descriptions.Item>
                  ))}
                </Descriptions>
              ) : (
                <Empty description="暂无变更历史记录" style={{ marginTop: 16 }} />
              )
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default RenewalProjectPage;
