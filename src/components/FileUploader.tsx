/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { generateUploadUrl, uploadFileToS3 } from '../services/api';

const { Dragger } = Upload;

interface FileUploaderProps {
  onUploadSuccess: () => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onUploadSuccess,
}) => {
  const [fileList, setFileList] = useState<any[]>([]);

  const customUploadRequest = async (options: any) => {
    const { file, onSuccess, onError } = options;

    try {
      // 1. Get presigned URL
      const { presignedUrl } = await generateUploadUrl(file.name, file.type);

      // 2. Upload file to S3
      await uploadFileToS3(presignedUrl, file);

      // 3. Notify Ant Design component of success
      onSuccess('Ok');
      onUploadSuccess(); // Call the parent's success handler
    } catch (err) {
      console.error('Upload failed:', err);
      message.error(`File upload failed: ${file.name}.`);
      onError(err);
    }
  };

  return (
    <Dragger
      name='file'
      multiple={true}
      fileList={fileList}
      customRequest={customUploadRequest}
      onChange={(info) => {
        // We only want to show the file list visually in the uploader
        // The actual upload is handled by customRequest
        setFileList(info.fileList);

        if (info.file.status === 'done') {
          // This message is handled by onUploadSuccess in App.tsx
          // We can remove the file from the visual list after success
          setFileList(info.fileList.filter((f) => f.uid !== info.file.uid));
        } else if (info.file.status === 'error') {
          // This message is handled in customRequest
        }
      }}
      style={{ backgroundColor: '#fff' }}
    >
      <p className='ant-upload-drag-icon'>
        <InboxOutlined />
      </p>
      <p className='ant-upload-text'>
        Click or drag files to this area to upload
      </p>
      <p className='ant-upload-hint'>Your files will be uploaded securely.</p>
    </Dragger>
  );
};
