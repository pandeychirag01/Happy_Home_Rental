import React from 'react';
import { Upload, Trash2, Video, Image as ImageIcon } from 'lucide-react';

export default function PropertyMediaUploader({
  media,
  newMediaFiles,
  onFileSelect,
  onRemoveExisting,
  onRemovePending
}) {
  return (
    <div>
      <h3 className="ui-section-heading mb-3">5. Property Photos & Walkthrough Videos</h3>

      {media && media.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {media.map((m, idx) => (
            <div
              key={m.id || idx}
              className="relative group rounded-xl border border-slate-200 overflow-hidden bg-slate-100 aspect-video flex items-center justify-center"
            >
              {m.type === 'video' ? (
                <video src={m.path} className="w-full h-full object-cover" />
              ) : (
                <img src={m.path} alt={m.caption || ''} className="w-full h-full object-cover" />
              )}
              <div className="absolute top-1.5 left-1.5 bg-slate-900/75 text-white text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                {m.type}
              </div>
              <button
                type="button"
                onClick={() => onRemoveExisting(idx)}
                className="absolute top-1.5 right-1.5 p-1.5 bg-rose-600 text-white rounded-md hover:bg-rose-700 shadow transition-colors cursor-pointer"
                title="Remove media"
                aria-label={`Remove ${m.type} ${idx + 1}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {newMediaFiles.length > 0 && (
        <div className="mb-3 space-y-1.5">
          <p className="text-xs font-semibold text-slate-700">Files queued for upload:</p>
          {newMediaFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 text-xs p-2.5 bg-brand-50 border border-brand-200 rounded-lg"
            >
              <span className="truncate flex items-center gap-2 font-medium text-brand-900">
                {file.type.startsWith('video/') ? (
                  <Video className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                )}
                <span className="truncate">
                  {file.name} ({(file.size / (1024 * 1024)).toFixed(1)} MB)
                </span>
              </span>
              <button
                type="button"
                onClick={() => onRemovePending(idx)}
                className="text-rose-600 hover:text-rose-800 text-xs font-semibold shrink-0 cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="border-2 border-dashed border-slate-300 hover:border-brand-500 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer bg-slate-50/70 hover:bg-brand-50/40 transition-colors text-center">
        <Upload className="w-6 h-6 text-slate-400 mb-1.5" />
        <span className="text-xs font-bold text-slate-800">Select Photos or Walkthrough Videos</span>
        <span className="text-[11px] text-slate-500 mt-0.5">
          Supports JPG, PNG, WEBP, MP4, WEBM, MOV (up to 100 MB per file)
        </span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
          onChange={onFileSelect}
          className="hidden"
        />
      </label>
    </div>
  );
}
