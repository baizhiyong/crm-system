import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, message, Row, Col, Card, Popconfirm, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ProductCategory, Product } from '@/types';

const { Text } = Typography;

const ProductPage: React.FC = () => {
  const [data, setData] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  const [form] = Form.useForm();
  const [productForm] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getProductCategories();
      setData(result);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditCategory = (record: ProductCategory) => {
    form.setFieldsValue(record);
    setSelectedCategory(record);
    setModalVisible(true);
  };

  const handleDeleteCategory = async (id: string) => {
    setData(prev => prev.filter(item => item.id !== id));
    message.success('删除成功');
  };

  const handleSubmitCategory = async () => {
    try {
      const values = await form.validateFields();
      if (selectedCategory) {
        setData(prev => prev.map(item => item.id === selectedCategory.id ? { ...item, ...values } : item));
        message.success('更新成功');
      } else {
        const newCategory = { ...values, id: `cat_${Date.now()}`, products: [] };
        setData(prev => [...prev, newCategory]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleAddProduct = (category: ProductCategory) => {
    setSelectedCategory(category);
    productForm.resetFields();
    setProductModalVisible(true);
  };

  const handleEditProduct = (category: ProductCategory, product: Product) => {
    setSelectedCategory(category);
    productForm.setFieldsValue(product);
    setProductModalVisible(true);
  };

  const handleDeleteProduct = async (categoryId: string, productId: string) => {
    setData(prev => prev.map(cat => {
      if (cat.id === categoryId) {
        return { ...cat, products: cat.products.filter(p => p.id !== productId) };
      }
      return cat;
    }));
    message.success('删除成功');
  };

  const handleSubmitProduct = async () => {
    try {
      const values = await productForm.validateFields();
      const categoryIndex = data.findIndex(cat => cat.id === selectedCategory?.id);
      if (categoryIndex === -1) return;

      if (values.id) {
        const newProducts = [...data[categoryIndex].products];
        const productIndex = newProducts.findIndex(p => p.id === values.id);
        newProducts[productIndex] = { ...newProducts[productIndex], ...values };
        const newData = [...data];
        newData[categoryIndex] = { ...newData[categoryIndex], products: newProducts };
        setData(newData);
        message.success('更新成功');
      } else {
        const newProduct = { ...values, id: `p_${Date.now()}` };
        const newData = [...data];
        newData[categoryIndex] = { ...newData[categoryIndex], products: [...newData[categoryIndex].products, newProduct] };
        setData(newData);
        message.success('添加成功');
      }
      setProductModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const expandedRowRender = (record: ProductCategory) => {
    const columns = [
      { title: '产品ID', dataIndex: 'id', key: 'id', width: 150 },
      { title: '产品名称', dataIndex: 'name', key: 'name' },
      {
        title: '操作',
        key: 'action',
        width: 150,
        render: (_: any, product: Product) => (
          <Space size="small">
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditProduct(record, product)}>
              编辑
            </Button>
            <Popconfirm title="确定删除？" onConfirm={() => handleDeleteProduct(record.id, product.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ];

    return (
      <div style={{ margin: '16px 0' }}>
        <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text strong>产品列表</Text>
          <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => handleAddProduct(record)}>
            添加产品
          </Button>
        </div>
        <Table columns={columns} dataSource={record.products} rowKey="id" pagination={false} size="small" />
      </div>
    );
  };

  const columns = [
    { title: '分类ID', dataIndex: 'id', key: 'id', width: 150 },
    { title: '分类名称', dataIndex: 'name', key: 'name' },
    { title: '产品数量', key: 'count', render: (_: any, record: ProductCategory) => record.products.length },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: ProductCategory) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditCategory(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDeleteCategory(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="产品管理"
      subtitle="管理系统中的产品分类和产品信息"
      breadcrumb={[{ label: '系统管理' }, { label: '产品管理' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCategory}>
          添加分类
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        expandable={{ expandedRowRender }}
        pagination={false}
      />

      <Modal
        title={selectedCategory ? '编辑分类' : '添加分类'}
        open={modalVisible}
        onOk={handleSubmitCategory}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="分类名称" rules={[{ required: true, message: '请输入分类名称' }]}>
            <Input placeholder="请输入分类名称" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="产品管理"
        open={productModalVisible}
        onOk={handleSubmitProduct}
        onCancel={() => setProductModalVisible(false)}
      >
        <Form form={productForm} layout="vertical">
          <Form.Item name="id" label="产品ID" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="name" label="产品名称" rules={[{ required: true, message: '请输入产品名称' }]}>
            <Input placeholder="请输入产品名称" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ProductPage;
