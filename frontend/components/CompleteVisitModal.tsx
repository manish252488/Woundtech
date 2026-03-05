"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { Visit } from "@/lib/types";
import { useDispatch } from "react-redux";
import { closeCompleteVisit } from "@/store/schedulerSlice";

const API_BASE =
  typeof window !== "undefined" ? "" : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

interface CompleteVisitModalProps {
  visit: Visit | null;
  onComplete: (params: {
    id: string;
    completionNotes: string | null;
    files: File[];
  }) => Promise<void>;
  loading?: boolean;
}

export function CompleteVisitModal({
  visit,
  onComplete,
  loading = false,
}: CompleteVisitModalProps) {
  const dispatch = useDispatch();
  const [completionNotes, setCompletionNotes] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const handleClose = useCallback(() => {
    dispatch(closeCompleteVisit());
    setCompletionNotes("");
    setFiles([]);
  }, [dispatch]);

  const addFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles?.length) return;
    setFiles((prev) => [...prev, ...Array.from(newFiles)]);
  }, []);

  const addCapturedFile = useCallback((file: File) => {
    setFiles((prev) => [...prev, file]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const stopCamera = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      // If camera is blocked or unavailable, silently fail; user can still upload files
      setCameraActive(false);
    }
  }, []);

  const capturePhoto = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) return;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `visit-${Date.now()}.jpg`, { type: blob.type || "image/jpeg" });
      addCapturedFile(file);
    }, "image/jpeg");
  }, [addCapturedFile]);

  useEffect(() => stopCamera, [stopCamera]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visit) return;
    await onComplete({
      id: visit.id,
      completionNotes: completionNotes.trim() || null,
      files,
    });
    handleClose();
  };

  if (!visit) return null;

  const uploadUrl = (path: string) =>
    `${API_BASE || ""}/uploads/${path}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-visit-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="complete-visit-title" className="mb-2 text-lg font-semibold text-slate-900">
          Complete visit
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          {visit.patient?.name ?? "Patient"} with {visit.clinician?.name ?? "Clinician"} ·{" "}
          {new Date(visit.visitDate).toLocaleString()}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="completion-notes" className="mb-1 block text-sm font-medium text-slate-700">
              Completion notes *
            </label>
            <textarea
              id="completion-notes"
              value={completionNotes}
              onChange={(e) => setCompletionNotes(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              placeholder="Notes at time of completion (e.g. prescription, follow-up)..."
              required
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              Upload documents or images
            </p>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                dragOver ? "border-sky-500 bg-sky-50" : "border-slate-300 bg-slate-50"
              }`}
            >
              <p className="mb-2 text-sm text-slate-600">
                Drag and drop files here, or
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-300"
                >
                  Choose files
                </button>
                <button
                  type="button"
                  onClick={startCamera}
                  className="rounded-lg bg-sky-100 px-4 py-2 text-sm font-medium text-sky-800 hover:bg-sky-200"
                >
                  Use camera
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
            </div>

            {cameraActive && (
              <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-600">Camera preview</p>
                <video
                  ref={videoRef}
                  className="h-48 w-full rounded-lg bg-black object-contain"
                  playsInline
                  muted
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="flex-1 rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-700"
                  >
                    Capture photo
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Close camera
                  </button>
                </div>
              </div>
            )}

            {files.length > 0 && (
              <ul className="mt-2 space-y-1">
                {files.map((f, i) => (
                  <li
                    key={`${f.name}-${i}`}
                    className="flex items-center justify-between rounded bg-slate-100 px-3 py-2 text-sm"
                  >
                    <span className="truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="ml-2 text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {visit.attachments && visit.attachments.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium text-slate-700">
                Existing attachments
              </p>
              <ul className="space-y-1">
                {visit.attachments.map((a) => (
                  <li key={a.id} className="text-sm">
                    <a
                      href={uploadUrl(a.filePath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-600 hover:underline"
                    >
                      {a.fileName}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:bg-slate-300"
            >
              {loading ? "Completing…" : "Complete visit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
