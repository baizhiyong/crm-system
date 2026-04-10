import React, { useState, useEffect, useMemo } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card, Descriptions,
  Row, Col, Divider, DatePicker, Badge, Tabs, Alert
} from 'antd';
import {
  PlusOutlined, EditOutlined, SearchOutlined, EyeOutlined, FileTextOutlined,
  CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import PageContainer from '@/components/common/PageContainer';
import { apiService, productCategories } from '@/services/mockData';
import { ChannelAgreement, ChannelPartner, AGREEMENT_STATUS, CHANNEL_PARTNER_TYPES } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

import { Typography } from 'antd';

const { RangePicker } = DatePicker;

const ChannelAgreementPage: React.FC = () => {
  const [data, setData] = useState<ChannelAgreement[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChannelAgreement | null>(null);
  const [editingRecord, setEditingRecord] = useState<ChannelAgreement | null>(null);
  const [form] = Form.useForm();
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchPartner, setSearchPartner] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState('all');
  const [preSelectedPartner, setPreSelectedPartner] = useState<{ id: string; name: string } | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // 将产品分类数据扁平化为选项列表
  const allProducts = useMemo(() => {
    return productCategories.flatMap(cat =>
      cat.products.map(p => ({
        label: `${p.name}`,
        value: p.name,
        category: cat.name,
      }))
    );
  }, []);

  // 从渠道伙伴档案页面跳转时，接收伙伴信息
  useEffect(() => {
    if (location.state?.partnerId && location.state?.partnerName) {
      setPreSelectedPartner({
        id: location.state.partnerId,
        name: location.state.partnerName,
      });
      // 清空 state，避免刷新后重复设置
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [agreementData, partnerData] = await Promise.all([
        apiService.getChannelAgreements(),
        apiService.getChannelPartners()
      ]);
      setData(agreementData);
      setPartners(partnerData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();

    // 如果是从渠道伙伴档案页面跳转过来，预填伙伴信息
    if (preSelectedPartner) {
      form.setFieldsValue({
        partnerId: preSelectedPartner.id,
        status: 'draft',
        effectiveDate: dayjs(),
        commissionRules: [{ ruleName: '默认佣金规则', ruleType: 'sales_ratio', ruleValue: 10, settlementType: 'quarterly' }],
      });
    } else {
      form.setFieldsValue({
        status: 'draft',
        effectiveDate: dayjs(),
        commissionRules: [{ ruleName: '默认佣金规则', ruleType: 'sales_ratio', ruleValue: 10, settlementType: 'quarterly' }],
      });
    }
    setModalVisible(true);
  };

  const handleEdit = (record: ChannelAgreement) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      effectiveDate: record.effectiveDate ? dayjs(record.effectiveDate) : undefined,
      expirationDate: record.expirationDate ? dayjs(record.expirationDate) : undefined,
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record: ChannelAgreement) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = {
        ...values,
        effectiveDate: values.effectiveDate?.format('YYYY-MM-DD'),
        expirationDate: values.expirationDate?.format('YYYY-MM-DD'),
      };

      if (editingRecord) {
        setData(data.map(item =>
          item.id === editingRecord.id ? { ...item, ...submitData, updateTime: new Date().toISOString() } : item
        ));
        message.success('更新成功');
      } else {
        const newRecord: ChannelAgreement = {
          ...submitData,
          id: `agree_${Date.now()}`,
          agreementCode: `XY${Date.now()}`,
          partnerName: partners.find(p => p.id === values.partnerId)?.channelName || preSelectedPartner?.name || '',
          partnerType: partners.find(p => p.id === values.partnerId)?.channelType || '',
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
        };
        setData([newRecord, ...data]);

        // 如果是从渠道伙伴档案页面跳转创建，更新伙伴的合作状态
        if (values.partnerId) {
          setPartners(prev => prev.map(p =>
            p.id === values.partnerId ? { ...p, cooperationStatus: '已合作' } : p
          ));
        }

        message.success('创建成功');
        // 清空预填的伙伴信息
        setPreSelectedPartner(null);
      }
      setModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      draft: 'default',
      active: 'success',
      expired: 'warning',
      terminated: 'error',
    };
    return colorMap[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      draft: '草稿',
      active: '生效中',
      expired: '已到期',
      terminated: '已终止',
    };
    return textMap[status] || status;
  };

  const filteredData = data.filter(item => {
    if (activeTab === 'active' && item.status !== 'active') return false;
    if (activeTab === 'expired' && item.status !== 'expired') return false;
    if (searchStatus && item.status !== searchStatus) return false;
    if (searchPartner && item.partnerId !== searchPartner) return false;
    return true;
  });

  // 渲染授权区域（兼容字符串数组和对象数组）
  const renderAuthorizedRegions = (regions: any) => {
    if (!regions || regions.length === 0) return '-';
    // 如果是字符串数组
    if (typeof regions[0] === 'string') {
      return regions.map((r: string, i: number) => <Tag key={i} color="blue">{r}</Tag>);
    }
    // 如果是对象数组
    return regions.map((r: { region: string; productLines?: string[] }, i: number) => (
      <Tag key={i} color="blue">{r.region}</Tag>
    ));
  };

  const columns = [
    {
      title: '协议编号',
      dataIndex: 'agreementCode',
      key: 'agreementCode',
      width: 150,
      render: (text: string, record: ChannelAgreement) => (
        <a onClick={() => handleViewDetail(record)}>{text}</a>
      ),
    },
    {
      title: '渠道伙伴',
      dataIndex: 'partnerName',
      key: 'partnerName',
      width: 150,
      render: (text: string, record: ChannelAgreement) => text || '-',
    },
    {
      title: '伙伴类型',
      dataIndex: 'partnerType',
      key: 'partnerType',
      width: 100,
      render: (type: string) => type ? <Tag color="processing">{type}</Tag> : '-',
    },
    {
      title: '授权区域',
      key: 'authorizedRegions',
      width: 200,
      render: (_: unknown, record: ChannelAgreement) => renderAuthorizedRegions(record.authorizedRegions),
    },
    {
      title: '产品范围',
      key: 'productScope',
      width: 200,
      render: (_: unknown, record: ChannelAgreement) => {
        if (!record.productScope || record.productScope.length === 0) return '-';
        return (
          <Space wrap size={[2, 2]}>
            {record.productScope.slice(0, 3).map((p, i) => (
              <Tag key={i} color="green">{p}</Tag>
            ))}
            {record.productScope.length > 3 && (
              <Tag color="default">+{record.productScope.length - 3}</Tag>
            )}
          </Space>
        );
      },
    },
    {
      title: '生效日期',
      dataIndex: 'effectiveDate',
      key: 'effectiveDate',
      width: 110,
    },
    {
      title: '到期日期',
      dataIndex: 'expirationDate',
      key: 'expirationDate',
      width: 110,
    },
    {
      title: '剩余天数',
      key: 'remainingDays',
      width: 100,
      render: (_: unknown, record: ChannelAgreement) => {
        if (record.status !== 'active') return '-';
        const effective = dayjs(record.effectiveDate);
        const expired = dayjs(record.expirationDate);
        const now = dayjs();
        const remaining = expired.diff(now, 'day');
        if (remaining < 0) return <Tag color="red">已过期</Tag>;
        if (remaining <= 30) return <Tag color="orange">还剩 {remaining} 天</Tag>;
        return <Tag color="green">{remaining} 天</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status: string) => (
        <Badge status={getStatusColor(status) as any} text={getStatusText(status)} />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (_: unknown, record: ChannelAgreement) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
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
      title="渠道合作协议"
      subtitle="为渠道伙伴创建和管理合作协议"
      breadcrumb={[{ label: '渠道管理' }, { label: '合作协议' }]}
    >
      {/* 从渠道伙伴档案跳转时的提示 */}
      {preSelectedPartner && (
        <Alert
          message={`正在为「${preSelectedPartner.name}」创建合作协议`}
          description="请填写协议相关信息，完成后该伙伴的合作状态将更新为「已合作」。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          closable
          onClose={() => setPreSelectedPartner(null)}
        />
      )}
      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="协议总数">{data.length}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="生效中">
                <Text type="success">{data.filter(d => d.status === 'active').length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="已到期">
                <Text type="warning">{data.filter(d => d.status === 'expired').length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="30天内到期">
                <Text type="danger">
                  {data.filter(d => {
                    if (d.status !== 'active' || !d.expirationDate) return false;
                    const remaining = dayjs(d.expirationDate).diff(dayjs(), 'day');
                    return remaining > 0 && remaining <= 30;
                  }).length}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'all', label: `全部 (${data.length})` },
            { key: 'active', label: `生效中 (${data.filter(d => d.status === 'active').length})` },
            { key: 'expired', label: `已到期 (${data.filter(d => d.status === 'expired').length})` },
          ]}
          style={{ marginBottom: 16 }}
        />

        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="协议状态"
            allowClear
            style={{ width: 120 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={AGREEMENT_STATUS.map(s => ({ label: getStatusText(s), value: s }))}
          />
          <Select
            placeholder="渠道伙伴"
            allowClear
            style={{ width: 180 }}
            value={searchPartner}
            onChange={setSearchPartner}
            options={partners.map(p => ({ label: p.channelName, value: p.id }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建协议
          </Button>
        </Space>

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 新建/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑协议' : '新建协议'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="partnerId" label="渠道伙伴" rules={[{ required: true }]}>
                {preSelectedPartner ? (
                  <Input disabled value={preSelectedPartner.name} />
                ) : (
                  <Select
                    showSearch
                    options={partners.map(p => ({ label: `${p.channelName} (${p.channelType})`, value: p.id }))}
                  />
                )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="agreementCode" label="协议编号">
                <Input placeholder="系统自动生成" disabled />
              </Form.Item>
            </Col>
          </Row>

          <Divider>授权范围</Divider>

          <Form.Item name="productScope" label="产品范围" rules={[{ required: true, message: '请选择合作产品范围' }]}>
            <Select
              mode="multiple"
              placeholder="请从公司产品列表中选择合作产品（可多选）"
              options={allProducts}
              showSearch
              filterOption={(input, option) =>
                (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item name="authorizedRegions" label="授权区域" rules={[{ required: true, message: '请选择授权区域' }]}>
            <Select
              mode="multiple"
              placeholder="请选择授权区域"
              options={[
                { label: '华北地区', value: '华北地区' },
                { label: '东北地区', value: '东北地区' },
                { label: '华东地区', value: '华东地区' },
                { label: '华中地区', value: '华中地区' },
                { label: '华南地区', value: '华南地区' },
                { label: '西南地区', value: '西南地区' },
                { label: '西北地区', value: '西北地区' },
                { label: '全国', value: '全国' },
              ]}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="effectiveDate" label="生效日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="expirationDate" label="到期日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Divider>佣金规则</Divider>

          <Form.List name="commissionRules">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card key={key} size="small" style={{ marginBottom: 8 }}>
                    <Row gutter={16}>
                      <Col span={8}>
                        <Form.Item {...restField} name={[name, 'ruleName']} label="规则名称">
                          <Input placeholder="规则名称" />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item {...restField} name={[name, 'ruleType']} label="规则类型">
                          <Select
                            options={[
                              { label: '销售比例', value: 'sales_ratio' },
                              { label: '利润分成', value: 'profit_share' },
                              { label: '固定金额', value: 'fixed_amount' },
                            ]}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item {...restField} name={[name, 'ruleValue']} label="比例/金额">
                          <Input type="number" suffix={form.getFieldValue('commissionRules')?.[key]?.ruleType === 'fixed_amount' ? '¥' : '%'} />
                        </Form.Item>
                      </Col>
                      <Col span={2}>
                        <Button type="link" danger onClick={() => remove(name)}>删除</Button>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block style={{ marginBottom: 8 }}>
                  添加佣金规则
                </Button>
              </>
            )}
          </Form.List>

          <Form.Item name="assessmentIndicators" label="考核指标">
            <TextArea rows={3} placeholder="请输入考核指标，例如：季度销售目标完成率不低于70%" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="signMethod" label="签署方式">
                <Select
                  allowClear
                  options={[
                    { label: '纸质盖章', value: 'paper' },
                    { label: '电子签章', value: 'electronic' },
                    { label: '邮件确认', value: 'email' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="状态">
                <Select
                  options={[
                    { label: '草稿', value: 'draft' },
                    { label: '生效中', value: 'active' },
                    { label: '已到期', value: 'expired' },
                    { label: '已终止', value: 'terminated' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="协议详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
          <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => {
            setDetailVisible(false);
            if (selectedRecord) handleEdit(selectedRecord);
          }}>
            编辑
          </Button>,
        ]}
        width={900}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="协议编号">{selectedRecord.agreementCode}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Badge status={getStatusColor(selectedRecord.status) as any} text={getStatusText(selectedRecord.status)} />
              </Descriptions.Item>
              <Descriptions.Item label="渠道伙伴">{selectedRecord.partnerName || '-'}</Descriptions.Item>
              <Descriptions.Item label="伙伴类型">{selectedRecord.partnerType || '-'}</Descriptions.Item>
              <Descriptions.Item label="生效日期">{selectedRecord.effectiveDate}</Descriptions.Item>
              <Descriptions.Item label="到期日期">{selectedRecord.expirationDate}</Descriptions.Item>
              <Descriptions.Item label="签署方式">
                {selectedRecord.signMethod === 'paper' ? '纸质盖章' :
                 selectedRecord.signMethod === 'electronic' ? '电子签章' :
                 selectedRecord.signMethod === 'email' ? '邮件确认' : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="签署日期">{selectedRecord.signDate || '-'}</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">产品范围</Divider>
            <div>
              {selectedRecord.productScope && selectedRecord.productScope.length > 0 ? (
                <Space wrap size={[4, 4]}>
                  {selectedRecord.productScope.map((product, index) => (
                    <Tag key={index} color="green">{product}</Tag>
                  ))}
                </Space>
              ) : '-'}
            </div>

            <Divider orientation="left">授权区域</Divider>
            <div>
              {renderAuthorizedRegions(selectedRecord.authorizedRegions)}
            </div>

            <Divider orientation="left">佣金规则</Divider>
            {selectedRecord.commissionRules && selectedRecord.commissionRules.length > 0 ? (
              selectedRecord.commissionRules.map((rule, index) => (
                <Card key={index} size="small" style={{ marginBottom: 8 }}>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Text strong>规则名称:</Text> {rule.ruleName}
                    </Col>
                    <Col span={8}>
                      <Text strong>规则类型:</Text> {
                        rule.ruleType === 'sales_ratio' ? '销售比例' :
                        rule.ruleType === 'profit_share' ? '利润分成' : '固定金额'
                      }
                    </Col>
                    <Col span={8}>
                      <Text strong>规则值:</Text> {rule.ruleValue}{rule.ruleType === 'fixed_amount' ? '¥' : '%'}
                    </Col>
                  </Row>
                  {rule.ladderLevels && rule.ladderLevels.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary">阶梯规则：</Text>
                      {rule.ladderLevels.map((level, i) => (
                        <Tag key={i} style={{ marginTop: 4 }}>
                          {level.minAmount.toLocaleString()}~{level.maxAmount?.toLocaleString() || '∞'} : {level.ratio}%
                        </Tag>
                      ))}
                    </div>
                  )}
                </Card>
              ))
            ) : '-'}

            <Divider orientation="left">考核指标</Divider>
            <p>{selectedRecord.assessmentIndicators || '-'}</p>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ChannelAgreementPage;
