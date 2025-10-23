import React, { useState, useEffect } from 'react';
import { Layout, Typography, Spin, message, Row, Col } from 'antd';
import type { FileMetadata } from './services/api';
import {
  getFiles,
  deleteFile,
  getDownloadUrl,
  updateFileName,
} from './services/api';
import { FileUploader } from './components/FileUploader';
import { FileTable } from './components/FileTable';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const App: React.FC = () => {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Load initial file list
  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const fileList = await getFiles();
      // Sort by creation date, newest first
      fileList.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setFiles(fileList);
    } catch (error) {
      console.error('Error fetching files:', error);
      message.error('Failed to load files.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = () => {
    message.success('File uploaded successfully!');
    fetchFiles(); // Refresh the file list
  };

  const handleDelete = async (fileId: string) => {
    try {
      await deleteFile(fileId);
      message.success('File deleted successfully.');
      fetchFiles(); // Refresh list after delete
    } catch (error) {
      console.error('Error deleting file:', error);
      message.error('Failed to delete file.');
    }
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      const downloadUrl = await getDownloadUrl(fileId);
      // Create a temporary link to trigger the download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error getting download link:', error);
      message.error('Failed to get download link.');
    }
  };

  const handleRename = async (fileId: string, newName: string) => {
    try {
      await updateFileName(fileId, newName);
      message.success('File renamed successfully.');
      fetchFiles(); // Refresh list after rename
    } catch (error) {
      console.error('Error renaming file:', error);
      message.error('Failed to rename file.');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      <Header
        style={{ backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0' }}
      >
        <Title level={3} style={{ color: '#001529', margin: '16px 0' }}>
          📄 Secure File Uploader
        </Title>
      </Header>
      <Content style={{ padding: '48px' }}>
        <Row gutter={[16, 48]}>
          {' '}
          {/* Gutters for spacing */}
          <Col span={24}>
            <FileUploader onUploadSuccess={handleUploadSuccess} />
          </Col>
          <Col span={24}>
            <Spin spinning={loading}>
              <FileTable
                files={files}
                onDelete={handleDelete}
                onDownload={handleDownload}
                onRename={handleRename}
              />
            </Spin>
          </Col>
        </Row>
      </Content>
      <Footer style={{ textAlign: 'center', backgroundColor: '#f0f2f5' }}>
        File Upload Tool ©2025 Created with Ant Design
      </Footer>
    </Layout>
  );
};

export default App;
