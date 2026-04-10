import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, DatePicker, Space, Tag, message, Card, Row, Col, Progress, Statistic, Timeline, Typography, Radio, Upload, List, Alert } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined, CheckCircleOutlined, ClockCircleOutlined, FileTextOutlined, UploadOutlined, FileExcelOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { MonthlyReport, MonthlyReportRecord, UniversityInfo } from '@/types';
import dayjs from 'dayjs';
import type { UploadProps } from 'antd';

const { Text } = Typography;
const { TextArea } = Input;

const MonthlyReportPage: React.FC = () => {
  // 预置月报计划数据
  const [data, setData] = useState<MonthlyReport[]>([
    {
      id: 'mr_1',
      schoolCode: '10001',
      schoolName: '北京大学',
      region: '华北',
      userLevel: '超A级',
      operationsManager: '陈运营',
      salesManager: '李销售',
      sendYear: 2024,
      reportType: '月报',
      plannedCount: 12,
      actualCount: 2,
      lastSendTime: '2024-02-15',
      remarks: '',
      reportRecords: [
        { id: 'mrr_1', reportMonth: '2024-01', sendTime: '2024-01-15 10:30', sendMethod: 'both', reportContent: '1月运营月报，包含平台使用数据、学员活跃度分析', feedback: '客户反馈良好', remarks: '' },
        { id: 'mrr_2', reportMonth: '2024-02', sendTime: '2024-02-15 14:20', sendMethod: 'email', reportContent: '2月春节特刊，平台功能更新说明', feedback: '', remarks: '微信未回复' },
      ]
    },
    {
      id: 'mr_2',
      schoolCode: '10002',
      schoolName: '清华大学',
      region: '华北',
      userLevel: 'A级',
      operationsManager: '陈运营',
      salesManager: '李销售',
      sendYear: 2024,
      reportType: '月报',
      plannedCount: 12,
      actualCount: 1,
      lastSendTime: '2024-01-20',
      remarks: '春节假期影响',
      reportRecords: [
        { id: 'mrr_3', reportMonth: '2024-01', sendTime: '2024-01-20 09:00', sendMethod: 'wechat', reportContent: '1月服务报告', feedback: '已收到', remarks: '' },
      ]
    },
    {
      id: 'mr_3',
      schoolCode: '10358',
      schoolName: '中国科学技术大学',
      region: '华东',
      userLevel: 'A级',
      operationsManager: '王运营',
      salesManager: '王销售',
      sendYear: 2024,
      reportType: '双月报',
      plannedCount: 6,
      actualCount: 1,
      lastSendTime: '2024-02-01',
      remarks: '',
      reportRecords: [
        { id: 'mrr_4', reportMonth: '2024-01', sendTime: '2024-02-01 16:00', sendMethod: 'email', reportContent: '1-2月综合报告', feedback: '', remarks: '' },
      ]
    },
    {
      id: 'mr_4',
      schoolCode: '10003',
      schoolName: '复旦大学',
      region: '华东',
      userLevel: 'B级',
      operationsManager: '王运营',
      salesManager: '王销售',
      sendYear: 2024,
      reportType: '季报',
      plannedCount: 4,
      actualCount: 0,
      lastSendTime: '',
      remarks: '',
      reportRecords: []
    },
    {
      id: 'mr_5',
      schoolCode: '10004',
      schoolName: '浙江大学',
      region: '华东',
      userLevel: 'A级',
      operationsManager: '王运营',
      salesManager: '张销售',
      sendYear: 2024,
      reportType: '月报',
      plannedCount: 12,
      actualCount: 3,
      lastSendTime: '2024-03-10',
      remarks: '',
      reportRecords: [
        { id: 'mrr_5', reportMonth: '2024-01', sendTime: '2024-01-10 10:00', sendMethod: 'both', reportContent: '1月服务总结', feedback: '客户满意', remarks: '' },
        { id: 'mrr_6', reportMonth: '2024-02', sendTime: '2024-02-10 11:00', sendMethod: 'email', reportContent: '2月服务报告', feedback: '', remarks: '' },
        { id: 'mrr_7', reportMonth: '2024-03', sendTime: '2024-03-10 09:00', sendMethod: 'both', reportContent: '3月季度报告', feedback: '管理层反馈良好', remarks: '' },
      ]
    },
  ]);
  const [universityList, setUniversityList] = useState<UniversityInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [addRecordVisible, setAddRecordVisible] = useState(false);
  const [importVisible, setImportVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MonthlyReport | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<MonthlyReport | null>(null);
  const [form] = Form.useForm();
  const [recordForm] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [searchYear, setSearchYear] = useState<number>(2024);
  const [importData, setImportData] = useState<Partial<MonthlyReport>[]>([]);
  const [importing, setImporting] = useState(false);
  const [importRecordVisible, setImportRecordVisible] = useState(false);
  const [importRecordData, setImportRecordData] = useState<Partial<MonthlyReportRecord>[]>([]);
  const [importingRecord, setImportingRecord] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const uniResult = await apiService.getUniversityInfos();
      setUniversityList(uniResult);
    } catch (error) {
      console.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ sendYear: new Date().getFullYear() });
    setModalVisible(true);
  };

  const handleEdit = (record: MonthlyReport) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleViewDetail = (record: MonthlyReport) => {
    setSelectedPlan(record);
    setDetailVisible(true);
  };

  const handleAddRecord = () => {
    if (!selectedPlan) return;
    recordForm.resetFields();
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    recordForm.setFieldsValue({
      reportMonth: `${currentYear}-${String(currentMonth).padStart(2, '0')}`,
      sendTime: dayjs(),
    });
    setAddRecordVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...values } : item));
        message.success('更新成功');
      } else {
        const newRecord: MonthlyReport = {
          ...values,
          id: `mr_${Date.now()}`,
          actualCount: 0,
          reportRecords: [],
        };
        setData(prev => [...prev, newRecord]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleSubmitRecord = async () => {
    try {
      const values = await recordForm.validateFields();
      if (!selectedPlan) return;

      // 处理发送时间，转换为字符串格式
      const sendTimeValue = values.sendTime && values.sendTime.format
        ? values.sendTime.format('YYYY-MM-DD HH:mm')
        : String(values.sendTime || '');

      const newRecord: MonthlyReportRecord = {
        reportMonth: values.reportMonth,
        sendTime: sendTimeValue,
        sendMethod: values.sendMethod,
        reportContent: values.reportContent || '',
        emailScreenshot: values.emailScreenshot || '',
        wechatScreenshot: values.wechatScreenshot || '',
        feedback: values.feedback || '',
        incompleteReason: values.incompleteReason || '',
        remarks: values.remarks || '',
        id: `mrr_${Date.now()}`,
      };

      setData(prev => prev.map(item => {
        if (item.id === selectedPlan.id) {
          const updatedRecords = [...(item.reportRecords || []), newRecord];
          return {
            ...item,
            actualCount: updatedRecords.length,
            lastSendTime: sendTimeValue,
          };
        }
        return item;
      }));

      // Update selectedPlan for UI refresh
      setSelectedPlan(prev => prev ? {
        ...prev,
        reportRecords: [...(prev.reportRecords || []), newRecord],
        actualCount: (prev.reportRecords?.length || 0) + 1,
        lastSendTime: sendTimeValue,
      } : null);

      message.success('添加发送记录成功');
      setAddRecordVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 打开导入模态框
  const handleOpenImport = () => {
    setImportData([]);
    setImportVisible(true);
  };

  // 处理文件上传
  const handleImportUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options;
    setImporting(true);

    // 模拟解析 Excel 文件
    setTimeout(() => {
      // 模拟导入数据
      const mockData: Partial<MonthlyReport>[] = [
        { id: `mr_imp_${Date.now()}_1`, schoolName: '上海交通大学', region: '华东', userLevel: 'A级', operationsManager: '陈运营', salesManager: '王销售', sendYear: 2024, reportType: '月报', plannedCount: 12, actualCount: 0, reportRecords: [] },
        { id: `mr_imp_${Date.now()}_2`, schoolName: '南京大学', region: '华东', userLevel: 'B级', operationsManager: '王运营', salesManager: '张销售', sendYear: 2024, reportType: '月报', plannedCount: 12, actualCount: 0, reportRecords: [] },
        { id: `mr_imp_${Date.now()}_3`, schoolName: '武汉大学', region: '华中', userLevel: 'A级', operationsManager: '陈运营', salesManager: '李销售', sendYear: 2024, reportType: '双月报', plannedCount: 6, actualCount: 0, reportRecords: [] },
      ];

      setImportData(mockData);
      setImporting(false);
      if (onSuccess) onSuccess({});
      message.success('已解析导入数据，请确认后提交');
    }, 1000);
  };

  // 确认导入
  const handleConfirmImport = () => {
    if (importData.length === 0) {
      message.warning('请先上传文件');
      return;
    }

    const newRecords: MonthlyReport[] = importData.map(item => ({
      ...item,
      id: item.id || `mr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      actualCount: item.actualCount || 0,
      reportRecords: item.reportRecords || [],
      lastSendTime: '',
      remarks: item.remarks || '',
    })) as MonthlyReport[];

    setData(prev => [...prev, ...newRecords]);
    setImportVisible(false);
    setImportData([]);
    message.success(`成功导入 ${newRecords.length} 条月报计划`);
  };

  // 下载模板
  const handleDownloadTemplate = () => {
    const template = [
      { 学校名称: '示例：清华大学', 所属区域: '华北', 用户等级: 'A级', 运维经理: '陈运营', 销售经理: '李销售', 月报类型: '月报', 计划次数: '12' },
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' +
      template.map(row => Object.values(row).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', '月报计划导入模板.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('模板下载成功');
  };

  // 打开导入发送记录模态框
  const handleOpenImportRecord = () => {
    setImportRecordData([]);
    setImportRecordVisible(true);
  };

  // 处理发送记录文件上传
  const handleImportRecordUpload: UploadProps['customRequest'] = async (options) => {
    const { onSuccess, onError } = options;
    setImportingRecord(true);

    // 模拟解析 Excel 文件
    setTimeout(() => {
      // 模拟导入发送记录数据
      const mockData: Partial<MonthlyReportRecord>[] = [
        { id: `mrr_imp_${Date.now()}_1`, reportMonth: '2024-01', sendTime: '2024-01-15 10:00', sendMethod: 'both', reportContent: '1月服务报告', feedback: '客户反馈良好' },
        { id: `mrr_imp_${Date.now()}_2`, reportMonth: '2024-02', sendTime: '2024-02-15 14:00', sendMethod: 'email', reportContent: '2月服务报告', feedback: '' },
        { id: `mrr_imp_${Date.now()}_3`, reportMonth: '2024-03', sendTime: '2024-03-15 09:30', sendMethod: 'wechat', reportContent: '3月季度报告', feedback: '管理层反馈良好' },
      ];

      setImportRecordData(mockData);
      setImportingRecord(false);
      if (onSuccess) onSuccess({});
      message.success('已解析导入数据，请确认后提交');
    }, 1000);
  };

  // 确认导入发送记录
  const handleConfirmImportRecord = () => {
    if (importRecordData.length === 0) {
      message.warning('请先上传文件');
      return;
    }

    // 由于发送记录需要关联到具体的月报计划，这里模拟添加到第一个计划
    if (data.length > 0) {
      const targetPlan = data[0];
      const newRecords: MonthlyReportRecord[] = importRecordData.map(item => ({
        ...item,
        id: item.id || `mrr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        remarks: item.remarks || '',
      })) as MonthlyReportRecord[];

      setData(prev => prev.map(item => {
        if (item.id === targetPlan.id) {
          const updatedRecords = [...(item.reportRecords || []), ...newRecords];
          return {
            ...item,
            actualCount: updatedRecords.length,
            lastSendTime: newRecords[newRecords.length - 1].sendTime,
            reportRecords: updatedRecords,
          };
        }
        return item;
      }));

      message.success(`成功导入 ${newRecords.length} 条发送记录`);
    } else {
      message.warning('请先添加月报计划');
    }
    setImportRecordVisible(false);
    setImportRecordData([]);
  };

  // 下载发送记录模板
  const handleDownloadRecordTemplate = () => {
    const template = [
      { 学校名称: '示例：北京大学', 报告月份: '2024-01', 发送时间: '2024-01-15 10:00', 发送方式: 'both', 报告内容: '1月服务报告', 客户反馈: '反馈良好' },
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' +
      template.map(row => Object.values(row).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', '月报发送记录导入模板.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('模板下载成功');
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName);
    const yearMatch = item.sendYear === searchYear;
    return nameMatch && yearMatch;
  });

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 2; i <= currentYear + 1; i++) {
      years.push({ value: i, label: `${i}年` });
    }
    return years;
  };

  const getMonthOptions = () => {
    const months = [];
    for (let i = 1; i <= 12; i++) {
      months.push({ value: `${searchYear}-${String(i).padStart(2, '0')}`, label: `${i}月` });
    }
    return months;
  };

  const columns = [
    { title: '学校名称', dataIndex: 'schoolName', key: 'schoolName' },
    { title: '所属区域', dataIndex: 'region', key: 'region' },
    { title: '用户等级', dataIndex: 'userLevel', key: 'userLevel', render: (level: string) => <Tag color="blue">{level}</Tag> },
    { title: '运维经理', dataIndex: 'operationsManager', key: 'operationsManager' },
    { title: '销售经理', dataIndex: 'salesManager', key: 'salesManager' },
    { title: '月报类型', dataIndex: 'reportType', key: 'reportType' },
    { title: '计划次数', dataIndex: 'plannedCount', key: 'plannedCount' },
    { title: '实际次数', dataIndex: 'actualCount', key: 'actualCount' },
    {
      title: '完成率',
      key: 'progress',
      render: (_: any, record: MonthlyReport) => (
        <Progress percent={Math.round((record.actualCount / record.plannedCount) * 100)} size="small" />
      ),
    },
    { title: '最近发送', dataIndex: 'lastSendTime', key: 'lastSendTime', render: (time: string) => time || '-' },
    {
      title: '操作',
      key: 'action',
      width: 240,
      render: (_: any, record: MonthlyReport) => (
        <Space>
          <Button type="link" size="small" icon={<PlusOutlined />} onClick={() => { setSelectedPlan(record); handleAddRecord(); }}>
            添加记录
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" size="small" icon={<FileTextOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
        </Space>
      ),
    },
  ];

  const statsData = {
    total: filteredData.length,
    completed: filteredData.filter(d => d.actualCount >= d.plannedCount).length,
    inProgress: filteredData.filter(d => d.actualCount > 0 && d.actualCount < d.plannedCount).length,
    notStarted: filteredData.filter(d => d.actualCount === 0).length,
  };

  return (
    <PageContainer
      title="月报计划"
      subtitle="管理客户月报发送计划，追踪增购工作进展"
      breadcrumb={[{ label: '客户管理' }, { label: '月报计划' }]}
      action={
        <Space>
          <Button icon={<UploadOutlined />} onClick={handleOpenImport}>
            批量导入计划
          </Button>
          <Button icon={<UploadOutlined />} onClick={handleOpenImportRecord}>
            批量导入发送记录
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加月报计划
          </Button>
        </Space>
      }
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={6}>
          <Card size="small">
            <Statistic title="总计划数" value={statsData.total} />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small">
            <Statistic title="已完成" value={statsData.completed} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small">
            <Statistic title="进行中" value={statsData.inProgress} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small">
            <Statistic title="未开始" value={statsData.notStarted} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
      </Row>

      <div style={{ marginBottom: 16, display: 'flex', gap: 16 }}>
        <Select
          value={searchYear}
          onChange={setSearchYear}
          options={getYearOptions()}
          style={{ width: 120 }}
        />
        <Input
          placeholder="搜索学校名称"
          prefix={<SearchOutlined />}
          value={searchName}
          onChange={e => setSearchName(e.target.value)}
          allowClear
          style={{ width: 300 }}
        />
      </div>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        pagination={{
          total: filteredData.length,
          pageSize: 10,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />

      {/* 添加/编辑月报计划模态框 */}
      <Modal
        title={editingRecord ? '编辑月报计划' : '添加月报计划'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="schoolName" label="高校名称（从高校信息表选择）" rules={[{ required: true, message: '请选择高校' }]}>
                <Select
                  showSearch
                  placeholder="输入搜索高校名称"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={universityList.map(u => ({
                    value: u.schoolName,
                    label: u.schoolName,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sendYear" label="计划年度" rules={[{ required: true, message: '请选择年度' }]}>
                <Select options={getYearOptions()} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="region" label="所属区域">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="userLevel" label="用户等级">
                <Select options={[
                  { value: '超A级', label: '超A级' },
                  { value: 'A级', label: 'A级' },
                  { value: 'B级', label: 'B级' },
                  { value: 'C级', label: 'C级' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="operationsManager" label="运维经理">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salesManager" label="销售经理">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="reportType" label="月报类型">
                <Select options={[
                  { value: '周报', label: '周报' },
                  { value: '月报', label: '月报' },
                  { value: '双月报', label: '双月报' },
                  { value: '季度报', label: '季度报' },
                  { value: '半年报', label: '半年报' },
                  { value: '年报', label: '年报' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="plannedCount" label="计划发送次数" rules={[{ required: true, message: '请输入计划次数' }]}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remarks" label="备注">
            <TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 月报计划详情模态框 */}
      <Modal
        title={`月报计划详情 - ${selectedPlan?.schoolName}`}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={900}
      >
        {selectedPlan && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={6}><Text strong>学校名称：</Text>{selectedPlan.schoolName}</Col>
                <Col span={6}><Text strong>所属区域：</Text>{selectedPlan.region}</Col>
                <Col span={6}><Text strong>用户等级：</Text><Tag color="blue">{selectedPlan.userLevel}</Tag></Col>
                <Col span={6}><Text strong>月报类型：</Text>{selectedPlan.reportType}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={6}><Text strong>运维经理：</Text>{selectedPlan.operationsManager}</Col>
                <Col span={6}><Text strong>销售经理：</Text>{selectedPlan.salesManager}</Col>
                <Col span={6}><Text strong>计划年度：</Text>{selectedPlan.sendYear}</Col>
                <Col span={6}><Text strong>完成进度：</Text><Progress percent={Math.round((selectedPlan.actualCount / selectedPlan.plannedCount) * 100)} size="small" /></Col>
              </Row>
            </Card>

            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text strong style={{ fontSize: 16 }}>发送记录（共{selectedPlan.reportRecords?.length || 0}次）</Text>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRecord}>
                添加发送记录
              </Button>
            </div>

            {selectedPlan.reportRecords && selectedPlan.reportRecords.length > 0 ? (
              <Timeline
                items={selectedPlan.reportRecords.map(record => ({
                  color: 'green',
                  children: (
                    <Card size="small" key={record.id}>
                      <Row gutter={16}>
                        <Col span={6}>
                          <Text strong>报告月份：</Text>{record.reportMonth}
                        </Col>
                        <Col span={6}>
                          <Text strong>发送时间：</Text>{record.sendTime}
                        </Col>
                        <Col span={6}>
                          <Text strong>发送方式：</Text>
                          <Tag color={record.sendMethod === 'both' ? 'purple' : record.sendMethod === 'email' ? 'blue' : 'green'}>
                            {record.sendMethod === 'email' ? '邮件' : record.sendMethod === 'wechat' ? '微信' : '邮件+微信'}
                          </Tag>
                        </Col>
                        <Col span={6}>
                          <Tag icon={<CheckCircleOutlined />} color="success">已发送</Tag>
                        </Col>
                      </Row>
                      {record.reportContent && (
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary">报告内容：</Text>{record.reportContent}
                        </div>
                      )}
                      {record.feedback && (
                        <div>
                          <Text type="secondary">客户反馈：</Text>{record.feedback}
                        </div>
                      )}
                      {record.remarks && (
                        <div>
                          <Text type="secondary">备注：</Text>{record.remarks}
                        </div>
                      )}
                    </Card>
                  ),
                }))}
              />
            ) : (
              <Card size="small">
                <Text type="secondary">暂无发送记录</Text>
              </Card>
            )}
          </div>
        )}
      </Modal>

      {/* 添加发送记录模态框 */}
      <Modal
        title="添加月报发送记录"
        open={addRecordVisible}
        onOk={handleSubmitRecord}
        onCancel={() => setAddRecordVisible(false)}
        width={700}
      >
        <Form form={recordForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="reportMonth" label="报告月份" rules={[{ required: true, message: '请选择月份' }]}>
                <Select
                  showSearch
                  placeholder="选择月份"
                  options={getMonthOptions()}
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sendTime" label="发送时间" rules={[{ required: true, message: '请选择时间' }]}>
                <DatePicker showTime style={{ width: '100%' }} format="YYYY-MM-DD HH:mm" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="sendMethod" label="发送方式" rules={[{ required: true, message: '请选择发送方式' }]}>
            <Radio.Group>
              <Radio value="email">邮件</Radio>
              <Radio value="wechat">微信</Radio>
              <Radio value="both">邮件+微信</Radio>
            </Radio.Group>
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="emailScreenshot" label="发送邮件截图">
                <Upload accept="image/*" maxCount={3} beforeUpload={() => false}>
                  <Button icon={<UploadOutlined />}>上传截图</Button>
                </Upload>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="wechatScreenshot" label="发送微信截图">
                <Upload accept="image/*" maxCount={3} beforeUpload={() => false}>
                  <Button icon={<UploadOutlined />}>上传截图</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="reportContent" label="报告内容摘要">
            <TextArea rows={3} placeholder="简要描述本次报告内容" />
          </Form.Item>
          <Form.Item name="feedback" label="客户反馈">
            <TextArea rows={2} placeholder="客户收到报告后的反馈（如有）" />
          </Form.Item>
          <Form.Item name="incompleteReason" label="未完成原因说明">
            <TextArea rows={2} placeholder="如未完成月报发送，请说明原因" />
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <TextArea rows={2} placeholder="其他备注信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 批量导入模态框 */}
      <Modal
        title="批量导入月报计划"
        open={importVisible}
        onCancel={() => setImportVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setImportVisible(false)}>取消</Button>,
          <Button key="template" icon={<FileExcelOutlined />} onClick={handleDownloadTemplate}>下载模板</Button>,
          <Button key="confirm" type="primary" onClick={handleConfirmImport} disabled={importData.length === 0}>确认导入</Button>,
        ]}
        width={800}
      >
        <Alert message="请上传Excel文件，系统将自动解析并展示预览数据" type="info" showIcon style={{ marginBottom: 16 }} />
        <Upload.Dragger
          name="file"
          customRequest={handleImportUpload}
          accept=".xlsx,.xls,.csv"
          showUploadList={false}
          disabled={importing}
        >
          <p className="ant-upload-drag-icon">
            {importing ? <ClockCircleOutlined spin /> : <UploadOutlined />}
          </p>
          <p className="ant-upload-text">点击或拖拽上传文件</p>
          <p className="ant-upload-hint">支持 .xlsx, .xls, .csv 格式</p>
        </Upload.Dragger>
        {importData.length > 0 && (
          <List
            header={<Text strong>预览数据（{importData.length} 条）</Text>}
            bordered
            dataSource={importData}
            renderItem={(item) => (
              <List.Item>
                <Text>{item.schoolName}</Text>
                <Text type="secondary"> | {item.region} | {item.userLevel} | {item.reportType} | 计划{item.plannedCount}次</Text>
              </List.Item>
            )}
            style={{ marginTop: 16, maxHeight: 300, overflow: 'auto' }}
          />
        )}
      </Modal>

      {/* 批量导入发送记录模态框 */}
      <Modal
        title="批量导入月报发送记录"
        open={importRecordVisible}
        onCancel={() => setImportRecordVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setImportRecordVisible(false)}>取消</Button>,
          <Button key="template" icon={<FileExcelOutlined />} onClick={handleDownloadRecordTemplate}>下载模板</Button>,
          <Button key="confirm" type="primary" onClick={handleConfirmImportRecord} disabled={importRecordData.length === 0}>确认导入</Button>,
        ]}
        width={800}
      >
        <Alert message="请上传Excel文件，系统将自动解析并展示预览数据。发送记录将添加到选定的月报计划中。" type="info" showIcon style={{ marginBottom: 16 }} />
        <Upload.Dragger
          name="file"
          customRequest={handleImportRecordUpload}
          accept=".xlsx,.xls,.csv"
          showUploadList={false}
          disabled={importingRecord}
        >
          <p className="ant-upload-drag-icon">
            {importingRecord ? <ClockCircleOutlined spin /> : <UploadOutlined />}
          </p>
          <p className="ant-upload-text">点击或拖拽上传文件</p>
          <p className="ant-upload-hint">支持 .xlsx, .xls, .csv 格式</p>
        </Upload.Dragger>
        {importRecordData.length > 0 && (
          <List
            header={<Text strong>预览数据（{importRecordData.length} 条）</Text>}
            bordered
            dataSource={importRecordData}
            renderItem={(item) => (
              <List.Item>
                <Text>{item.reportMonth}</Text>
                <Text type="secondary"> | {item.sendTime} | {item.sendMethod === 'email' ? '邮件' : item.sendMethod === 'wechat' ? '微信' : '邮件+微信'} | {item.reportContent}</Text>
              </List.Item>
            )}
            style={{ marginTop: 16, maxHeight: 300, overflow: 'auto' }}
          />
        )}
      </Modal>
    </PageContainer>
  );
};

export default MonthlyReportPage;
