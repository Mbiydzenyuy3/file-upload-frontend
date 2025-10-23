/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { Table, Button, Space, Modal, Typography, Input, message } from 'antd';
import {
  DownloadOutlined,
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { FileMetadata } from '../services/api';

const { confirm } = Modal;
const { Text } = Typography;

interface FileTableProps {
  files: FileMetadata[];
  onDelete: (fileId: string) => void;
  onDownload: (fileId: string, fileName: string) => void;
  onRename: (fileId: string, newName: string) => void;
}

export const FileTable: React.FC<FileTableProps> = ({
  files,
  onDelete,
  onDownload,
  onRename,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [currentFile, setCurrentFile] = useState<FileMetadata | null>(null);

  const showDeleteConfirm = (file: FileMetadata) => {
    confirm({
      title: `Are you sure you want to delete "${file.originalName}"?`,
      icon: <ExclamationCircleOutlined />,
      content: 'This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        onDelete(file.fileId);
      },
    });
  };

  const showRenameModal = (file: FileMetadata) => {
    setCurrentFile(file);
    setNewName(file.originalName);
    setIsModalVisible(true);
  };

  const handleRenameOk = () => {
    if (!newName.trim()) {
      message.error('File name cannot be empty.');
      return;
    }
    if (currentFile) {
      onRename(currentFile.fileId, newName.trim());
    }
    setIsModalVisible(false);
    setNewName('');
    setCurrentFile(null);
  };

  const handleRenameCancel = () => {
    setIsModalVisible(false);
    setNewName('');
    setCurrentFile(null);
  };

  const columns = [
    {
      title: 'File Name',
      dataIndex: 'originalName',
      key: 'name',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'File Type',
      dataIndex: 'fileType',
      key: 'type',
    },
    {
      title: 'Uploaded At',
      dataIndex: 'createdAt',
      key: 'date',
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: FileMetadata) => (
        <Space size='middle'>
          <Button
            type='primary'
            icon={<DownloadOutlined />}
            onClick={() => onDownload(record.fileId, record.originalName)}
          >
            Download
          </Button>
          <Button
            icon={<EditOutlined />}
            onClick={() => showRenameModal(record)}
          >
            Rename
          </Button>
          <Button
            type='primary'
            danger
            icon={<DeleteOutlined />}
            onClick={() => showDeleteConfirm(record)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={files}
        rowKey='fileId'
        style={{ backgroundColor: '#fff' }}
        pagination={{ pageSize: 5 }}
      />
      <Modal
        title='Rename File'
        visible={isModalVisible}
        onOk={handleRenameOk}
        onCancel={handleRenameCancel}
      >
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onPressEnter={handleRenameOk}
        />
      </Modal>
    </>
  );
};
