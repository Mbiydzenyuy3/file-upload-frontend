import ky from 'ky';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'fallback';

// Define a type for our file metadata
export interface FileMetadata {
  fileId: string;
  originalName: string;
  s3Key: string;
  fileType: string;
  status: string;
  createdAt: string;
}

// --- Define response types for ky ---
interface FilesResponse {
  files: FileMetadata[];
}

interface GenerateUploadUrlResponse {
  presignedUrl: string;
  fileId: string;
}

interface DownloadUrlResponse {
  downloadUrl: string;
}

// Create a ky instance with the base URL
const apiClient = ky.create({
  prefixUrl: API_BASE_URL,
});

// Get all file records
export const getFiles = async (): Promise<FileMetadata[]> => {
  // ky parses JSON automatically and can be typed with .json<T>()
  const data = await apiClient.get('files').json<FilesResponse>();
  return data.files;
};

// Get a presigned URL for upload
export const generateUploadUrl = async (
  fileName: string,
  fileType: string
): Promise<GenerateUploadUrlResponse> => {
  // ky uses the 'json' option to send a JSON body
  const data = await apiClient
    .post('generate-upload-url', {
      json: { fileName, fileType },
    })
    .json<GenerateUploadUrlResponse>();
  return data;
};

// Upload the file directly to S3 (using the presigned URL)
export const uploadFileToS3 = async (presignedUrl: string, file: File) => {
  // We use the base 'ky' object here, not 'apiClient',
  // because the presigned URL is an absolute URL to S3.
  await ky.put(presignedUrl, {
    body: file, // 'body' option can take a File object
    headers: {
      'Content-Type': file.type,
    },
  });
};

// Get a presigned URL for download
export const getDownloadUrl = async (fileId: string): Promise<string> => {
  const data = await apiClient
    .get(`files/${fileId}`)
    .json<DownloadUrlResponse>();
  return data.downloadUrl;
};

// Delete a file
export const deleteFile = async (fileId: string) => {
  await apiClient.delete(`files/${fileId}`);
};

// Update a file's name
export const updateFileName = async (fileId: string, newName: string) => {
  await apiClient.patch(`files/${fileId}`, {
    json: { originalName: newName },
  });
};
