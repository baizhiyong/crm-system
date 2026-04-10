import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, Tag, message, Card, Row, Col, Statistic, Timeline, Typography, Radio, Upload, Progress, List, Alert, Switch } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined, UserOutlined, CheckCircleOutlined, ClockCircleOutlined, CameraOutlined, EnvironmentOutlined, UploadOutlined, FileExcelOutlined, AimOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { VisitPlan, VisitPlanItem, UniversityInfo } from '@/types';
import dayjs from 'dayjs';
import type { UploadProps } from 'antd';

const { Text } = Typography;
const { TextArea } = Input;

const VisitPlanPage: React.FC = () => {
  // 预置拜访计划数据
  const [data, setData] = useState<VisitPlan[]>([
    {
      id: 'vp_1',
      schoolCode: '10001',
      schoolName: '北京大学',
      region: '华北',
      serviceLevel: '超A级',
      operationsManager: '陈运营',
      salesManager: '李销售',
      planYear: 2024,
      plannedFrequency: 12,
      visits: [
        { id: 'vi_1', planDate: '2024-01-10', hasPPTReport: true, companyParticipants: '陈运营、李销售', schoolParticipants: '张处长、李老师', visitPurpose: '年度服务汇报', visitSummary: '向校方汇报了2023年度服务情况，校方反馈良好', visitConclusion: '续约意向明确', customerFeedback: '对服务满意，希望增加培训频次', penetrationProducts: '大技术服务', followUpPlan: '3月安排产品培训', actualDate: '2024-01-10 14:00' },
        { id: 'vi_2', planDate: '2024-02-15', hasPPTReport: false, companyParticipants: '李销售', schoolParticipants: '王主任', visitPurpose: '春节拜访', visitSummary: '春节前拜访，维护客户关系', visitConclusion: '关系维护良好', customerFeedback: '感谢春节问候', penetrationProducts: '', followUpPlan: '节后跟进续约事宜', actualDate: '2024-02-15 10:00' },
        { id: 'vi_3', planDate: '2024-03-20', hasPPTReport: false, companyParticipants: '', schoolParticipants: '', visitPurpose: '续约洽谈', visitSummary: '', visitConclusion: '', customerFeedback: '', penetrationProducts: '', followUpPlan: '' },
      ]
    },
    {
      id: 'vp_2',
      schoolCode: '10002',
      schoolName: '清华大学',
      region: '华北',
      serviceLevel: 'A级',
      operationsManager: '陈运营',
      salesManager: '李销售',
      planYear: 2024,
      plannedFrequency: 8,
      visits: [
        { id: 'vi_4', planDate: '2024-01-15', hasPPTReport: true, companyParticipants: '陈运营', schoolParticipants: '刘院长', visitPurpose: '产品功能培训', visitSummary: '培训了平台新功能，校方使用意愿提升', visitConclusion: '培训效果良好', customerFeedback: '功能实用，希望增加实操环节', penetrationProducts: '平台+课程（人）', followUpPlan: '4月安排第二次培训', actualDate: '2024-01-15 14:00' },
        { id: 'vi_5', planDate: '2024-02-25', hasPPTReport: false, companyParticipants: '', schoolParticipants: '', visitPurpose: '需求调研', visitSummary: '', visitConclusion: '', customerFeedback: '', penetrationProducts: '', followUpPlan: '' },
      ]
    },
    {
      id: 'vp_3',
      schoolCode: '10358',
      schoolName: '中国科学技术大学',
      region: '华东',
      serviceLevel: 'A级',
      operationsManager: '王运营',
      salesManager: '王销售',
      planYear: 2024,
      plannedFrequency: 8,
      visits: [
        { id: 'vi_6', planDate: '2024-01-20', hasPPTReport: true, companyParticipants: '王运营、王销售', schoolParticipants: '陈主任', visitPurpose: '平台使用问题解决', visitSummary: '现场解决学员账号问题，校方满意', visitConclusion: '问题已解决', customerFeedback: '响应及时', penetrationProducts: '', followUpPlan: '跟踪使用情况', actualDate: '2024-01-20 09:30' },
      ]
    },
    {
      id: 'vp_4',
      schoolCode: '10003',
      schoolName: '复旦大学',
      region: '华东',
      serviceLevel: 'B级',
      operationsManager: '王运营',
      salesManager: '王销售',
      planYear: 2024,
      plannedFrequency: 4,
      visits: [
        { id: 'vi_7', planDate: '2024-02-10', hasPPTReport: false, companyParticipants: '', schoolParticipants: '', visitPurpose: '季度拜访', visitSummary: '', visitConclusion: '', customerFeedback: '', penetrationProducts: '', followUpPlan: '' },
      ]
    },
    {
      id: 'vp_5',
      schoolCode: '10004',
      schoolName: '浙江大学',
      region: '华东',
      serviceLevel: 'A级',
      operationsManager: '王运营',
      salesManager: '张销售',
      planYear: 2024,
      plannedFrequency: 8,
      visits: [
        { id: 'vi_8', planDate: '2024-01-08', hasPPTReport: true, companyParticipants: '王运营、张销售', schoolParticipants: '周处长', visitPurpose: '年度总结会议', visitSummary: '汇报了年度服务成果，探讨了合作深化方向', visitConclusion: '合作意愿增强', customerFeedback: '对服务满意，有意扩大合作', penetrationProducts: 'OIS,慧考', followUpPlan: '3月提交扩容方案', actualDate: '2024-01-08 14:00' },
        { id: 'vi_9', planDate: '2024-02-18', hasPPTReport: true, companyParticipants: '张销售', schoolParticipants: '周处长、李老师', visitPurpose: '产品演示', visitSummary: '演示了OIS新功能，校方兴趣浓厚', visitConclusion: '有意向采购', customerFeedback: '功能符合需求', penetrationProducts: 'OIS', followUpPlan: '提交报价方案', actualDate: '2024-02-18 10:00' },
      ]
    },
  ]);
  const [universityList, setUniversityList] = useState<UniversityInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [addVisitVisible, setAddVisitVisible] = useState(false);
  const [checkinVisible, setCheckinVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<VisitPlan | null>(null);
  const [selectedVisit, setSelectedVisit] = useState<VisitPlanItem | null>(null);
  const [form] = Form.useForm();
  const [visitForm] = Form.useForm();
  const [checkinForm] = Form.useForm();
  const [isLocating, setIsLocating] = useState(false);
  const [checkinStatus, setCheckinStatus] = useState<'unchecked' | 'checked'>('unchecked');
  const [checkinData, setCheckinData] = useState<{
    address?: string;
    latitude?: number;
    longitude?: number;
    altitude?: number;
    accuracy?: number;
    locationMethod?: string;
    timestamp?: string;
  } | null>(null);
  const [searchName, setSearchName] = useState('');
  const [searchYear, setSearchYear] = useState<number>(2024);
  const [importVisible, setImportVisible] = useState(false);
  const [importData, setImportData] = useState<Partial<VisitPlan>[]>([]);
  const [importing, setImporting] = useState(false);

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

  const handleViewDetail = (plan: VisitPlan) => {
    setSelectedPlan(plan);
    setDetailVisible(true);
  };

  // 拜访打卡函数
  const handleCheckIn = () => {
    if (!navigator.geolocation) {
      message.error('浏览器不支持定位功能');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const now = dayjs();
        const timestamp = now.format('YYYY-MM-DD HH:mm:ss');

        // 根据 GPS 是否可用判断定位方式
        const locationMethod = position.coords.accuracy ? 'GPS' : '网络';

        setCheckinData({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          altitude: position.coords.altitude,
          accuracy: position.coords.accuracy,
          locationMethod,
          timestamp,
          address: '定位地址', // 实际应用中可通过逆地理编码获取
        });

        setCheckinStatus('checked');
        visitForm.setFieldsValue({
          checkInTime: now,
        });
        setIsLocating(false);
        message.success('打卡成功');
      },
      (error) => {
        setIsLocating(false);
        message.error('打卡失败，请检查定位权限');
      }
    );
  };

  // 重新定位
  const handleRelocate = () => {
    setCheckinStatus('unchecked');
    setCheckinData(null);
    visitForm.setFieldsValue({
      checkInTime: undefined,
    });
    handleCheckIn();
  };

  const handleAddVisit = () => {
    visitForm.resetFields();
    setCheckinStatus('unchecked');
    setCheckinData(null);
    visitForm.setFieldsValue({
      planDate: dayjs(),
      hasPPTReport: false,
      checkInTime: dayjs(),
    });
    setAddVisitVisible(true);
  };

  const handleSubmitVisit = async () => {
    try {
      const values = await visitForm.validateFields();
      if (!selectedPlan) return;

      // 处理日期字段
      const planDateValue = values.planDate && typeof values.planDate.format === 'function'
        ? values.planDate.format('YYYY-MM-DD')
        : String(values.planDate || '');
      // 使用打卡签到时间作为实际拜访时间
      const checkInTimeValue = values.checkInTime && typeof values.checkInTime.format === 'function'
        ? values.checkInTime.format('YYYY-MM-DD HH:mm:ss')
        : String(values.checkInTime || '');

      const newVisit: VisitPlanItem = {
        id: `vi_${Date.now()}`,
        planDate: planDateValue,
        hasPPTReport: values.hasPPTReport || false,
        companyParticipants: values.companyParticipants || '',
        schoolParticipants: values.schoolParticipants || '',
        visitPurpose: values.visitPurpose || '',
        visitSummary: values.visitSummary || '',
        visitConclusion: values.visitConclusion || '',
        customerFeedback: values.customerFeedback || '',
        penetrationProducts: Array.isArray(values.penetrationProducts) ? values.penetrationProducts.join('、') : (values.penetrationProducts || ''),
        followUpPlan: values.followUpPlan || '',
        actualDate: checkInTimeValue, // 使用打卡签到时间
        photos: values.photos?.map((file: any) => file.name) || [],
        remarks: values.remarks,
      };

      setData(prev => prev.map(plan => {
        if (plan.id === selectedPlan.id) {
          return { ...plan, visits: [...plan.visits, newVisit] };
        }
        return plan;
      }));

      setSelectedPlan(prev => prev ? { ...prev, visits: [...prev.visits, newVisit] } : null);
      message.success('添加拜访记录成功');
      setAddVisitVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({ planYear: new Date().getFullYear() });
    setAddVisible(true);
  };

  const handleAddSubmit = async () => {
    try {
      const values = await form.validateFields();
      const newPlan: VisitPlan = {
        ...values,
        id: `vp_${Date.now()}`,
        schoolCode: '',
        region: '',
        serviceLevel: values.serviceLevel,
        operationsManager: values.operationsManager || '',
        salesManager: values.salesManager || '',
        planYear: values.planYear,
        plannedFrequency: values.serviceLevel === '超A级' ? 12 : values.serviceLevel === 'A级' ? 8 : values.serviceLevel === 'B级' ? 4 : 2,
        visits: [],
      };
      setData(prev => [...prev, newPlan]);
      message.success('添加成功');
      setAddVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleCheckin = (visit: VisitPlanItem) => {
    setSelectedVisit(visit);
    checkinForm.resetFields();
    checkinForm.setFieldsValue({
      planDate: visit.planDate,
      checkInTime: dayjs().format('YYYY-MM-DD HH:mm'),
      visitPurpose: visit.visitPurpose,
    });
    setCheckinVisible(true);
  };

  const handleCheckinSubmit = async () => {
    try {
      const values = await checkinForm.validateFields();
      if (!selectedPlan || !selectedVisit) return;

      const updatedVisit: VisitPlanItem = {
        ...selectedVisit,
        actualDate: values.checkInTime,
        hasPPTReport: values.hasPPTReport || false,
        companyParticipants: values.companyParticipants,
        schoolParticipants: values.schoolParticipants,
        visitSummary: values.visitSummary,
        visitConclusion: values.visitConclusion,
        customerFeedback: values.customerFeedback,
        penetrationProducts: values.penetrationProducts,
        followUpPlan: values.followUpPlan,
        photos: values.photos?.map((file: any) => file.name) || [],
        remarks: values.remarks,
      };

      setData(prev => prev.map(plan => {
        if (plan.id === selectedPlan.id) {
          return {
            ...plan,
            visits: plan.visits.map(v => v.id === selectedVisit.id ? updatedVisit : v),
          };
        }
        return plan;
      }));

      message.success('打卡成功');
      setCheckinVisible(false);

      // Update selectedPlan for UI refresh
      const updatedPlan = data.find(p => p.id === selectedPlan.id);
      if (updatedPlan) {
        setSelectedPlan({
          ...updatedPlan,
          visits: updatedPlan.visits.map(v => v.id === selectedVisit.id ? updatedVisit : v),
        });
      }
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
    const { onSuccess, onError } = options;
    setImporting(true);

    // 模拟解析 Excel 文件
    setTimeout(() => {
      // 模拟导入数据
      const mockData: Partial<VisitPlan>[] = [
        { id: `vp_imp_${Date.now()}_1`, schoolName: '同济大学', region: '华东', serviceLevel: 'A级', operationsManager: '陈运营', salesManager: '王销售', planYear: 2024, plannedFrequency: 8, visits: [] },
        { id: `vp_imp_${Date.now()}_2`, schoolName: '中山大学', region: '华南', serviceLevel: 'A级', operationsManager: '王运营', salesManager: '张销售', planYear: 2024, plannedFrequency: 8, visits: [] },
        { id: `vp_imp_${Date.now()}_3`, schoolName: '西安交通大学', region: '西北', serviceLevel: 'B级', operationsManager: '陈运营', salesManager: '李销售', planYear: 2024, plannedFrequency: 4, visits: [] },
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

    const newRecords: VisitPlan[] = importData.map(item => ({
      ...item,
      id: item.id || `vp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      schoolCode: item.schoolCode || '',
      visits: item.visits || [],
      plannedFrequency: item.plannedFrequency || (item.serviceLevel === '超A级' ? 12 : item.serviceLevel === 'A级' ? 8 : item.serviceLevel === 'B级' ? 4 : 2),
    })) as VisitPlan[];

    setData(prev => [...prev, ...newRecords]);
    setImportVisible(false);
    setImportData([]);
    message.success(`成功导入 ${newRecords.length} 条拜访计划`);
  };

  // 下载模板
  const handleDownloadTemplate = () => {
    const template = [
      { 学校名称: '示例：清华大学', 服务等级: 'A级', 运维经理: '陈运营', 销售经理: '李销售', 计划年度: '2024' },
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' +
      template.map(row => Object.values(row).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', '拜访计划导入模板.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('模板下载成功');
  };

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = { '超A级': 'red', 'A级': 'orange', 'B级': 'green', 'C级': 'blue' };
    return colors[level] || 'default';
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName);
    const yearMatch = item.planYear === searchYear;
    return nameMatch && yearMatch;
  });

  const statsData = {
    total: filteredData.length,
    completed: filteredData.filter(d => d.visits.filter(v => v.actualDate).length >= d.plannedFrequency).length,
    inProgress: filteredData.filter(d => {
      const visited = d.visits.filter(v => v.actualDate).length;
      return visited > 0 && visited < d.plannedFrequency;
    }).length,
    notStarted: filteredData.filter(d => d.visits.filter(v => v.actualDate).length === 0).length,
  };

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 2; i <= currentYear + 1; i++) {
      years.push({ value: i, label: `${i}年` });
    }
    return years;
  };

  const columns = [
    { title: '学校名称', dataIndex: 'schoolName', key: 'schoolName' },
    { title: '所属区域', dataIndex: 'region', key: 'region' },
    { title: '服务等级', dataIndex: 'serviceLevel', key: 'serviceLevel', render: (level: string) => <Tag color={getLevelColor(level)}>{level}</Tag> },
    { title: '运维经理', dataIndex: 'operationsManager', key: 'operationsManager' },
    { title: '销售经理', dataIndex: 'salesManager', key: 'salesManager' },
    { title: '计划年度', dataIndex: 'planYear', key: 'planYear' },
    { title: '年度频次', dataIndex: 'plannedFrequency', key: 'plannedFrequency', render: (freq: number) => `${freq}次/年` },
    {
      title: '拜访进度',
      key: 'progress',
      render: (_: any, record: VisitPlan) => {
        const visited = record.visits.filter(v => v.actualDate).length;
        return <Progress percent={Math.round((visited / record.plannedFrequency) * 100)} size="small" />;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: VisitPlan) => (
        <Space>
          <Button type="link" size="small" icon={<PlusOutlined />} onClick={() => { setSelectedPlan(record); handleAddVisit(); }}>
            添加记录
          </Button>
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
            查看详情
          </Button>
        </Space>
      ),
    },
  ];

  const photoUploadProps: UploadProps = {
    name: 'file',
    listType: 'picture-card',
    beforeUpload: () => false,
  };

  return (
    <PageContainer
      title="拜访计划"
      subtitle="管理客户拜访计划，按服务等级自动生成拜访频次"
      breadcrumb={[{ label: '客户管理' }, { label: '拜访计划' }]}
      action={
        <Space>
          <Button icon={<UploadOutlined />} onClick={handleOpenImport}>
            批量导入
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加拜访计划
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

      {/* 添加拜访计划模态框 */}
      <Modal
        title="添加拜访计划"
        open={addVisible}
        onOk={handleAddSubmit}
        onCancel={() => setAddVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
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
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="planYear" label="计划年度" rules={[{ required: true, message: '请选择年度' }]}>
                <Select options={getYearOptions()} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serviceLevel" label="服务等级" rules={[{ required: true, message: '请选择服务等级' }]}>
                <Select placeholder="选择服务等级">
                  <Select.Option value="超A级">超A级（12次/年）</Select.Option>
                  <Select.Option value="A级">A级（8次/年）</Select.Option>
                  <Select.Option value="B级">B级（4次/年）</Select.Option>
                  <Select.Option value="C级">C级（2次/年）</Select.Option>
                </Select>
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
        </Form>
      </Modal>

      {/* 拜访计划详情模态框 */}
      <Modal
        title={`拜访计划详情 - ${selectedPlan?.schoolName}`}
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
                <Col span={6}><Text strong>服务等级：</Text><Tag color={getLevelColor(selectedPlan.serviceLevel)}>{selectedPlan.serviceLevel}</Tag></Col>
                <Col span={6}><Text strong>运维经理：</Text>{selectedPlan.operationsManager}</Col>
                <Col span={6}><Text strong>销售经理：</Text>{selectedPlan.salesManager}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={6}><Text strong>计划年度：</Text>{selectedPlan.planYear}</Col>
                <Col span={6}><Text strong>计划频次：</Text>{selectedPlan.plannedFrequency}次/年</Col>
                <Col span={12}><Text strong>拜访进度：</Text><Progress percent={Math.round((selectedPlan.visits.filter(v => v.actualDate).length / selectedPlan.plannedFrequency) * 100)} size="small" /></Col>
              </Row>
            </Card>

            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text strong style={{ fontSize: 16 }}>拜访记录（共{selectedPlan.visits.length}次）</Text>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddVisit}>
                添加拜访记录
              </Button>
            </div>

            {selectedPlan.visits.length > 0 ? (
              <Timeline
                items={selectedPlan.visits.map(visit => ({
                  color: visit.actualDate ? 'green' : 'blue',
                  children: (
                    <Card size="small" key={visit.id}>
                      <Row gutter={16}>
                        <Col span={6}>
                          <Text strong>计划时间：</Text>{visit.planDate}
                        </Col>
                        <Col span={6}>
                          <Text strong>拜访目的：</Text>{visit.visitPurpose || '-'}
                        </Col>
                        <Col span={6}>
                          {visit.actualDate ? (
                            <Tag icon={<CheckCircleOutlined />} color="success">已完成</Tag>
                          ) : (
                            <Tag icon={<ClockCircleOutlined />} color="processing">待拜访</Tag>
                          )}
                        </Col>
                        <Col span={6}>
                          {!visit.actualDate && (
                            <Button type="primary" size="small" icon={<EnvironmentOutlined />} onClick={() => handleCheckin(visit)}>
                              打卡签到
                            </Button>
                          )}
                        </Col>
                      </Row>
                      {visit.actualDate && (
                        <>
                          <Row gutter={16} style={{ marginTop: 8 }}>
                            <Col span={12}>
                              <Text type="secondary">实际拜访时间：</Text>{visit.actualDate}
                            </Col>
                            <Col span={12}>
                              {visit.hasPPTReport && <Tag color="purple">已发送PPT报告</Tag>}
                            </Col>
                          </Row>
                          <div style={{ marginTop: 8 }}>
                            <Text type="secondary">弘成参加人员：</Text>{visit.companyParticipants || '-'}
                          </div>
                          <div>
                            <Text type="secondary">校方参加人员：</Text>{visit.schoolParticipants || '-'}
                          </div>
                          <div>
                            <Text type="secondary">拜访纪要：</Text>{visit.visitSummary || '-'}
                          </div>
                          <div>
                            <Text type="secondary">拜访结论：</Text>{visit.visitConclusion || '-'}
                          </div>
                          <div>
                            <Text type="secondary">客户反馈：</Text>{visit.customerFeedback || '-'}
                          </div>
                          {visit.penetrationProducts && (
                            <div>
                              <Text type="secondary">渗透产品：</Text>{visit.penetrationProducts}
                            </div>
                          )}
                          {visit.followUpPlan && (
                            <div>
                              <Text type="secondary">跟进计划：</Text>{visit.followUpPlan}
                            </div>
                          )}
                          {visit.remarks && (
                            <div>
                              <Text type="secondary">备注：</Text>{visit.remarks}
                            </div>
                          )}
                        </>
                      )}
                    </Card>
                  ),
                }))}
              />
            ) : (
              <Card size="small">
                <Text type="secondary">暂无拜访记录，点击上方按钮添加拜访计划</Text>
              </Card>
            )}
          </div>
        )}
      </Modal>

      {/* 打卡签到模态框 */}
      <Modal
        title="拜访打卡签到"
        open={checkinVisible}
        onOk={handleCheckinSubmit}
        onCancel={() => setCheckinVisible(false)}
        width={700}
      >
        <Form form={checkinForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="planDate" label="计划拜访日期">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="checkInTime" label="实际签到时间" rules={[{ required: true, message: '请选择签到时间' }]}>
                <DatePicker showTime style={{ width: '100%' }} format="YYYY-MM-DD HH:mm" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="hasPPTReport" label="是否发送PPT报告" valuePropName="checked">
                <Radio.Group>
                  <Radio value={true}>是</Radio>
                  <Radio value={false}>否</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="visitPurpose" label="拜访目的" rules={[{ required: true, message: '请输入拜访目的' }]}>
            <Input placeholder="请输入本次拜访目的" />
          </Form.Item>
          <Form.Item name="companyParticipants" label="弘成参加人员" rules={[{ required: true, message: '请输入参加人员' }]}>
            <Input placeholder="请输入弘成方参加人员" />
          </Form.Item>
          <Form.Item name="schoolParticipants" label="校方参加人员">
            <Input placeholder="请输入校方参加人员" />
          </Form.Item>
          <Form.Item name="visitSummary" label="拜访纪要" rules={[{ required: true, message: '请输入拜访纪要' }]}>
            <TextArea rows={3} placeholder="请输入本次拜访的主要内容" />
          </Form.Item>
          <Form.Item name="visitConclusion" label="拜访结论">
            <TextArea rows={2} placeholder="请输入拜访结论" />
          </Form.Item>
          <Form.Item name="customerFeedback" label="客户反馈">
            <TextArea rows={2} placeholder="请输入客户反馈" />
          </Form.Item>
          <Form.Item name="penetrationProducts" label="渗透产品">
            <Select
              mode="multiple"
              placeholder="选择渗透产品（可多选）"
              options={[
                { value: '平台+课程（人）', label: '平台+课程（人）' },
                { value: '平台+课程（人课）', label: '平台+课程（人课）' },
                { value: '平台销售（一次性）', label: '平台销售（一次性）' },
                { value: '平台销售（年服务）', label: '平台销售（年服务）' },
                { value: '大技术服务', label: '大技术服务' },
                { value: '课程销售（一次性）', label: '课程销售（一次性）' },
              ]}
            />
          </Form.Item>
          <Form.Item name="followUpPlan" label="跟进计划">
            <TextArea rows={2} placeholder="请输入下一步跟进计划" />
          </Form.Item>
          <Form.Item name="photos" label="现场照片">
            <Upload {...photoUploadProps} listType="picture-card" maxCount={9}>
              <div>
                <CameraOutlined />
                <div style={{ marginTop: 8 }}>上传照片</div>
              </div>
            </Upload>
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <TextArea rows={2} placeholder="其他备注信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 添加拜访记录模态框 */}
      <Modal
        title="添加拜访记录"
        open={addVisitVisible}
        onOk={handleSubmitVisit}
        onCancel={() => setAddVisitVisible(false)}
        width={800}
      >
        <Form form={visitForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="planDate" label="计划拜访日期" rules={[{ required: true, message: '请选择拜访日期' }]}>
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="hasPPTReport" label="是否发送PPT报告" valuePropName="checked">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
          </Row>

          {/* 拜访打卡卡片 */}
          <div style={{ marginBottom: 16 }}>
            <Card
              style={{
                borderLeft: '3px solid #1890ff',
                background: '#f0f5ff',
              }}
              bodyStyle={{ padding: 0 }}
            >
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #e6e6e6' }}>
                <Space>
                  <EnvironmentOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                  <Text strong style={{ fontSize: 14 }}>拜访打卡</Text>
                  <Tag color={checkinStatus === 'checked' ? 'success' : 'default'}>
                    {checkinStatus === 'checked' ? '已打卡' : '未打卡'}
                  </Tag>
                </Space>
              </div>
              <div style={{ padding: 16 }}>
                {checkinStatus === 'unchecked' ? (
                  <div
                    style={{
                      border: '2px dashed #1890ff',
                      borderRadius: 8,
                      padding: 24,
                      textAlign: 'center',
                      background: '#fff',
                    }}
                  >
                    <EnvironmentOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 8 }} />
                    <div style={{ color: '#666', marginBottom: 8 }}>点击下方按钮进行打卡</div>
                    <div style={{ color: '#999', fontSize: 12, marginBottom: 16 }}>将自动获取GPS坐标与详细地址</div>
                    <Button type="primary" icon={<AimOutlined />} onClick={handleCheckIn} loading={isLocating}>
                      打卡
                    </Button>
                  </div>
                ) : (
                  <div>
                    <div
                      style={{
                        background: '#f6ffed',
                        border: '1px solid #52c41a',
                        borderRadius: 8,
                        padding: 16,
                        marginBottom: 16,
                      }}
                    >
                      <Space style={{ marginBottom: 12 }}>
                        <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 16 }} />
                        <Text strong style={{ color: '#52c41a' }}>打卡成功</Text>
                        {checkinData?.accuracy && (
                          <Tag color="green">精度 ±{Math.round(checkinData.accuracy)}m</Tag>
                        )}
                      </Space>
                      <Row gutter={[16, 8]}>
                        <Col span={24}>
                          <Text type="secondary">地址：</Text>
                          <Text>{checkinData?.address || '未知地址'}</Text>
                        </Col>
                        <Col span={24}>
                          <Text type="secondary">时间：</Text>
                          <Text>{checkinData?.timestamp}</Text>
                        </Col>
                      </Row>
                    </div>
                    <Row gutter={12}>
                      <Col span={12}>
                        <Card size="small" style={{ background: '#fafafa', textAlign: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>纬度</Text>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{checkinData?.latitude?.toFixed(6) || '-'}</div>
                        </Card>
                      </Col>
                      <Col span={12}>
                        <Card size="small" style={{ background: '#fafafa', textAlign: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>经度</Text>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{checkinData?.longitude?.toFixed(6) || '-'}</div>
                        </Card>
                      </Col>
                      <Col span={12}>
                        <Card size="small" style={{ background: '#fafafa', textAlign: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>海拔</Text>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{checkinData?.altitude?.toFixed(1) || '-'} m</div>
                        </Card>
                      </Col>
                      <Col span={12}>
                        <Card size="small" style={{ background: '#fafafa', textAlign: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>定位方式</Text>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{checkinData?.locationMethod || 'GPS'}</div>
                        </Card>
                      </Col>
                    </Row>
                    <div style={{ marginTop: 12, textAlign: 'center' }}>
                      <Button icon={<AimOutlined />} onClick={handleRelocate} loading={isLocating}>
                        重新定位
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>
            <Form.Item name="checkInTime" hidden>
              <Input />
            </Form.Item>
          </div>

          <Form.Item name="visitPurpose" label="拜访目的" rules={[{ required: true, message: '请输入拜访目的' }]}>
            <Input placeholder="请输入本次拜访目的" />
          </Form.Item>
          <Form.Item name="companyParticipants" label="弘成参加人员" rules={[{ required: true, message: '请输入参加人员' }]}>
            <Input placeholder="请输入弘成方参加人员" />
          </Form.Item>
          <Form.Item name="schoolParticipants" label="校方参加人员">
            <Input placeholder="请输入校方参加人员" />
          </Form.Item>
          <Form.Item name="visitSummary" label="拜访纪要" rules={[{ required: true, message: '请输入拜访纪要' }]}>
            <TextArea rows={3} placeholder="请输入本次拜访的主要内容" />
          </Form.Item>
          <Form.Item name="visitConclusion" label="拜访结论">
            <TextArea rows={2} placeholder="请输入拜访结论" />
          </Form.Item>
          <Form.Item name="customerFeedback" label="客户反馈">
            <TextArea rows={2} placeholder="请输入客户反馈" />
          </Form.Item>
          <Form.Item name="penetrationProducts" label="渗透产品">
            <Select
              mode="multiple"
              placeholder="选择渗透产品（可多选）"
              options={[
                { value: '平台+课程（人）', label: '平台+课程（人）' },
                { value: '平台+课程（人课）', label: '平台+课程（人课）' },
                { value: '平台销售（一次性）', label: '平台销售（一次性）' },
                { value: '平台销售（年服务）', label: '平台销售（年服务）' },
                { value: '大技术服务', label: '大技术服务' },
                { value: '课程销售（一次性）', label: '课程销售（一次性）' },
                { value: 'OIS', label: 'OIS' },
                { value: '慧考', label: '慧考' },
                { value: '专技平台', label: '专技平台' },
              ]}
            />
          </Form.Item>
          <Form.Item name="followUpPlan" label="跟进计划">
            <TextArea rows={2} placeholder="请输入下一步跟进计划" />
          </Form.Item>
          <Form.Item name="photos" label="现场照片">
            <Upload {...photoUploadProps} listType="picture-card" maxCount={9}>
              <div>
                <CameraOutlined />
                <div style={{ marginTop: 8 }}>上传照片</div>
              </div>
            </Upload>
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <TextArea rows={2} placeholder="其他备注信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 批量导入模态框 */}
      <Modal
        title="批量导入拜访计划"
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
                <Text type="secondary"> | {item.serviceLevel} | {item.operationsManager} | {item.salesManager} | {item.planYear}年</Text>
              </List.Item>
            )}
            style={{ marginTop: 16, maxHeight: 300, overflow: 'auto' }}
          />
        )}
      </Modal>
    </PageContainer>
  );
};

export default VisitPlanPage;
