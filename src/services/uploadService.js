import axios from 'axios';
import { api } from './api';
import { isMockAuthMode } from './authService';
import { assertPermission } from '../utils/permissions';
import { validateAttachmentFile } from '../utils/validators';

export const uploadService = {
  async presignUpload(user, file) {
    assertPermission(user, 'emergency:create', 'Only citizen accounts may upload emergency photos.');
    const fileError = validateAttachmentFile(file);
    if (fileError) {
      throw new Error(fileError);
    }

    if (isMockAuthMode) {
      const safeName = String(file.name || 'photo.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
      return {
        uploadUrl: 'mock://s3-presigned-put',
        objectKey: `mock-uploads/${Date.now()}-${safeName}`,
        expiresInSeconds: 300,
      };
    }

    const { data } = await api.post('/uploads/presign', {
      contentType: file.type,
      fileSizeBytes: file.size,
      fileName: file.name,
    });
    return data;
  },

  async uploadEmergencyAttachment(user, file, onProgress) {
    const presign = await this.presignUpload(user, file);

    if (isMockAuthMode) {
      if (typeof onProgress === 'function') {
        onProgress(35);
      }
      await new Promise((resolve) => setTimeout(resolve, 120));
      if (typeof onProgress === 'function') {
        onProgress(100);
      }
      return presign.objectKey;
    }

    // Direct PUT to S3 presigned URL without attaching Cognito Authorization header
    await axios.put(presign.uploadUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
      onUploadProgress: (progressEvent) => {
        if (typeof onProgress === 'function' && progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(pct);
        }
      },
    });

    return presign.objectKey;
  },
};
