import { useRef } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImageUploadProps {
  value: string[]; // 图片URL数组
  onChange: (urls: string[]) => void;
  maxImages?: number;
}

export default function ImageUpload({ value = [], onChange, maxImages = 4 }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = maxImages - value.length;
    const toUpload = files.slice(0, remaining);
    if (toUpload.length === 0) return;

    const formData = new FormData();
    toUpload.forEach(f => formData.append('files', f));

    try {
      const res = await fetch('/api/upload/images', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('上传失败');
      const data = await res.json();
      onChange([...value, ...data.urls]);
    } catch (err) {
      console.error('图片上传失败:', err);
    }

    // 清空 input，允许重复选择同一文件
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {/* 已上传图片 */}
        {value.map((url, idx) => (
          <div key={idx} className="relative group">
            <img
              src={url}
              alt={`图片${idx + 1}`}
              className="w-20 h-20 object-cover rounded border"
            />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {/* 添加按钮 */}
        {value.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-20 h-20 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors"
          >
            <Upload className="w-5 h-5 mb-1" />
            <span className="text-xs">{value.length}/{maxImages}</span>
          </button>
        )}
      </div>

      {value.length === 0 && (
        <p className="text-xs text-gray-400">点击上传，最多 {maxImages} 张</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
