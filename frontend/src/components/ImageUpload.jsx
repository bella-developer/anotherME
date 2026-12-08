import { useState, useRef, useEffect } from 'react';
import { FaImage, FaTimes } from 'react-icons/fa';
import { Plus } from 'lucide-react';

/**
 * ImageUpload Component
 * Compact image upload with drag & drop and preview
 */
const ImageUpload = ({ onImageSelect, onImageSelected, onImageRemove, disabled = false, existingImage = null, variant = 'default' }) => {
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const notifySelect = onImageSelect || onImageSelected;

  // Handle existing image from server or file object
  useEffect(() => {
    if (existingImage) {
      if (typeof existingImage === 'string') {
        setPreview(existingImage);
        setFileName('Selected image');
      } else if (existingImage.url) {
        setPreview(existingImage.url);
        setFileName('Attached image');
      } else if (typeof File !== 'undefined' && existingImage instanceof File) {
        const objUrl = URL.createObjectURL(existingImage);
        setPreview(objUrl);
        setFileName(existingImage.name || 'Selected image');
        return () => URL.revokeObjectURL(objUrl);
      } else if (typeof Blob !== 'undefined' && existingImage instanceof Blob) {
        const objUrl = URL.createObjectURL(existingImage);
        setPreview(objUrl);
        setFileName('Selected image');
        return () => URL.revokeObjectURL(objUrl);
      }
    } else {
      setPreview(null);
      setFileName('');
    }
  }, [existingImage]);

  const validateAndProcessFile = (file) => {
    if (!file) return false;

    // Validate file type (images including GIF)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select an image file (JPEG, PNG, GIF, or WebP)');
      return false;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image/GIF size must be less than 5MB');
      return false;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setFileName(file.name);
      if (notifySelect) {
        notifySelect(file);
      }
    };
    reader.readAsDataURL(file);
    return true;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndProcessFile(file);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragging false if leaving the main container
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    setPreview(null);
    setFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onImageRemove) {
      onImageRemove();
    }
  };

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  if (variant === 'pill') {
    return (
      <div className="relative inline-flex items-center flex-shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
        />
        {!preview ? (
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.06] border border-white/[0.08] text-[#928B91] hover:text-[#E7DED5] hover:bg-white/[0.12] hover:border-white/20 transition-all disabled:opacity-30 cursor-pointer"
            title="Attach image or GIF (max 5MB)"
            aria-label="Attach image or GIF"
          >
            <Plus size={15} strokeWidth={2} />
          </button>
        ) : (
          <div className="relative inline-flex items-center gap-1 p-0.5 rounded-full border border-white/15 bg-white/[0.08]">
            <img
              src={preview}
              alt="Attachment"
              className="w-7 h-7 object-cover rounded-full"
            />
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="w-4 h-4 rounded-full flex items-center justify-center bg-black/75 hover:bg-red-500 text-white/85 hover:text-white transition-all text-[8px] cursor-pointer"
              title="Remove attachment"
              aria-label="Remove attachment"
            >
              <FaTimes size={8} />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className="w-full">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
        />

        {!preview ? (
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className="w-full flex items-center justify-center gap-2 py-2 rounded transition-colors disabled:opacity-30"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            title="Attach image or GIF (max 5MB)"
          >
            <FaImage size={11} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
            <span className="text-[0.65rem] tracking-wide font-mono" style={{ color: 'rgba(255,255,255,0.4)' }}>
              add image / gif
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="relative flex-shrink-0">
              <img
                src={preview}
                alt="Attachment"
                className="w-6 h-6 object-cover rounded"
                style={{ border: '1px solid rgba(255,255,255,0.1)' }}
              />
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled}
                className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center bg-black/80 hover:bg-red-500 text-white transition-all"
                title="Remove"
              >
                <FaTimes size={6} />
              </button>
            </div>
            <span className="text-[0.62rem] font-mono truncate max-w-[180px]"
              style={{ color: 'rgba(255,255,255,0.45)' }}>{fileName}</span>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'tiny') {
    return (
      <div className="relative inline-flex items-center flex-shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
        />
        {!preview ? (
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className="w-6 h-6 rounded flex items-center justify-center text-[#928B91] hover:text-[#E7DED5] hover:bg-white/[0.06] transition-all disabled:opacity-30"
            title="Attach image or GIF (max 5MB)"
            aria-label="Attach image or GIF"
          >
            <FaImage size={11} className="opacity-80 hover:opacity-100" />
          </button>
        ) : (
          <div className="relative inline-flex items-center gap-1 p-0.5 rounded border border-white/10 bg-white/[0.06]">
            <img
              src={preview}
              alt="Attachment"
              className="w-5 h-5 object-cover rounded"
            />
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="w-3.5 h-3.5 rounded-full flex items-center justify-center bg-black/60 hover:bg-red-500 text-white/80 hover:text-white transition-all text-[8px]"
              title="Remove attachment"
            >
              <FaTimes size={7} />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      {!preview ? (
        <div
          onClick={handleClick}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="w-full py-3 px-4 border border-dashed transition-all duration-200 cursor-pointer"
          style={{
            borderColor: isDragging ? 'rgba(161, 98, 7, 0.6)' : 'rgba(255,255,255,0.15)',
            background: isDragging ? 'rgba(161, 98, 7, 0.1)' : 'rgba(255,255,255,0.02)',
            borderRadius: '3px',
            opacity: disabled ? 0.5 : 1,
            pointerEvents: disabled ? 'none' : 'auto',
          }}
        >
          <div className="flex flex-col items-center justify-center gap-2">
            <FaImage 
              className="transition-colors" 
              style={{ color: isDragging ? 'rgba(161, 98, 7, 0.8)' : 'rgba(161, 98, 7, 0.5)' }}
              size={16} 
            />
            <div className="text-center">
              <span 
                className="text-xs font-light tracking-wide block"
                style={{ color: isDragging ? 'rgba(161, 98, 7, 0.9)' : 'rgba(161, 98, 7, 0.7)' }}
              >
                {isDragging ? 'Drop your image here' : 'Add image or GIF (optional)'}
              </span>
              {!isDragging && (
                <span className="text-white/30 text-[10px] block mt-1">
                  Click or drag & drop • Max 5MB • JPG, PNG, GIF, WebP
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col gap-2 p-2.5 border border-white/10 rounded bg-white/5">
          {/* Preview Container with Image */}
          <div className="relative w-full max-h-52 overflow-hidden rounded border border-white/10 bg-black/50 flex items-center justify-center">
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-52 object-contain rounded"
            />
            {/* Remove button */}
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center bg-black/70 hover:bg-red-600 text-white transition-all duration-200 shadow"
              title="Remove image"
            >
              <FaTimes size={12} />
            </button>
          </div>

          {/* File details bar */}
          <div className="flex items-center justify-between px-1">
            <span className="text-white/70 text-xs truncate max-w-[220px]">
              {fileName}
            </span>
            <span className="text-white/40 text-[10px] font-mono">
              Ready to publish
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
