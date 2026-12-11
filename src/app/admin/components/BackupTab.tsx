'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Upload, DatabaseBackup, ShieldCheck, AlertCircle, CheckCircle2, Loader2, History } from 'lucide-react';
import Button from '@/components/ui/Button';
import api from '@/services/api';
import { addNotification } from '@/store/slices/uiSlice';
import { useAppDispatch } from '@/store/hooks';

interface Snapshot {
  id: string;
  name: string;
  reason: string;
  counts: Record<string, number>;
  sizeBytes: number;
  createdAt: string;
}

interface ArchiveStatus {
  configured: boolean;
  bucket: string | null;
  count: number;
  keep: number;
  latest: { name: string; sizeBytes: number; updatedAt: string | null } | null;
}

interface RestoreResult {
  success: boolean;
  message: string;
  mode?: string;
  countsBefore?: Record<string, number>;
  countsAfter?: Record<string, number>;
  snapshotId?: string;
  errors?: string[];
}

const countLine = (counts?: Record<string, number>) => {
  if (!counts) return '';
  return Object.entries(counts)
    .map(([key, value]) => `${key}: ${value}`)
    .join('  ·  ');
};

const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export default function BackupTab() {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'replace' | 'merge'>('replace');
  const [exportInfo, setExportInfo] = useState<{ name: string; counts: Record<string, number>; size: number } | null>(null);
  const [restoreResult, setRestoreResult] = useState<RestoreResult | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [isLoadingSnapshots, setIsLoadingSnapshots] = useState(true);
  const [archive, setArchive] = useState<ArchiveStatus | null>(null);

  const loadSnapshots = async () => {
    setIsLoadingSnapshots(true);
    try {
      const response = await api.get('/admin/backup/snapshots');
      setSnapshots(response.data.data || []);
    } catch (error) {
      console.error('Failed to load snapshots', error);
    } finally {
      setIsLoadingSnapshots(false);
    }
  };

  const loadArchive = async () => {
    try {
      const response = await api.get('/admin/backup/archive');
      setArchive(response.data);
    } catch (error) {
      console.error('Failed to load the off-site copies', error);
    }
  };

  useEffect(() => {
    loadSnapshots();
    loadArchive();
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await api.get('/admin/backup/export', { responseType: 'blob' });
      const blob: Blob = response.data;
      const text = await blob.text();
      const payload = JSON.parse(text);
      const filename = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;

      triggerDownload(blob, filename);
      setExportInfo({ name: filename, counts: payload.counts || {}, size: blob.size });
      loadArchive();
      dispatch(addNotification({ type: 'success', message: 'Backup downloaded.' }));
    } catch (error: any) {
      dispatch(addNotification({ type: 'error', message: 'The backup could not be downloaded.' }));
    } finally {
      setIsExporting(false);
    }
  };

  const handleRestore = async () => {
    if (!selectedFile) return;

    const confirmed = window.confirm(
      mode === 'replace'
        ? 'Restore replaces everything the dashboard manages with the content of this file. A snapshot of the current data is saved first. Continue?'
        : 'Merge adds and updates records from this file without deleting anything. A snapshot of the current data is saved first. Continue?'
    );
    if (!confirmed) return;

    setIsRestoring(true);
    setRestoreResult(null);

    const form = new FormData();
    form.append('backup', selectedFile);
    form.append('mode', mode);

    try {
      const response = await api.post('/admin/backup/restore', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setRestoreResult(response.data);
      dispatch(addNotification({ type: 'success', message: 'Restore finished.' }));
      loadSnapshots();
    } catch (error: any) {
      const data = error.response?.data;
      setRestoreResult({
        success: false,
        message: data?.message || 'The restore failed.',
        errors: data?.errors,
      });
      dispatch(addNotification({ type: 'error', message: 'The restore failed.' }));
    } finally {
      setIsRestoring(false);
    }
  };

  const handleSnapshotDownload = async (snapshot: Snapshot) => {
    try {
      const response = await api.get(`/admin/backup/snapshots/${snapshot.id}`, { responseType: 'blob' });
      triggerDownload(response.data, `${snapshot.name}.json`);
    } catch (error) {
      dispatch(addNotification({ type: 'error', message: 'The snapshot could not be downloaded.' }));
    }
  };

  return (
    <div className="space-y-8">
      <div className="glass-card p-8 rounded-[32px] border-blue-500/10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-xl font-black text-white italic tracking-tight uppercase">Full export</h3>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
              Projects, experiences, recommendations, services, comparisons and settings in one JSON file
            </p>
          </div>
          <Button onClick={handleExport} isLoading={isExporting} className="gap-2 px-8 rounded-full font-black italic shadow-xl shadow-blue-600/20">
            <Download size={18} /> DOWNLOAD BACKUP
          </Button>
        </div>

        {exportInfo && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 space-y-1"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                {exportInfo.name} · {(exportInfo.size / 1024).toFixed(1)} KB
              </span>
            </div>
            <p className="text-[10px] font-bold text-emerald-300/80 pl-8">{countLine(exportInfo.counts)}</p>
          </motion.div>
        )}
      </div>

      <div className="glass-card p-8 rounded-[32px] border-white/5 space-y-3">
        <div className="flex items-center gap-3">
          <ShieldCheck size={18} className="text-blue-400" />
          <h3 className="text-xl font-black text-white italic tracking-tight uppercase">Off-site copies</h3>
        </div>
        {!archive && (
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">Reading the bucket...</p>
        )}
        {archive && !archive.configured && (
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
            Off-site storage is not configured. Backups are only kept here.
          </p>
        )}
        {archive && archive.configured && (
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              {archive.count} of {archive.keep} kept · private bucket {archive.bucket}
            </p>
            <p className="text-[10px] font-bold text-zinc-600">
              {archive.latest
                ? `Latest: ${archive.latest.name} · ${(archive.latest.sizeBytes / 1024).toFixed(1)} KB`
                : 'No copy uploaded yet. One is written every night and on every download.'}
            </p>
          </div>
        )}
      </div>

      <div className="glass-card p-8 rounded-[32px] border-white/5 space-y-6">
        <div className="space-y-1">
          <h3 className="text-xl font-black text-white italic tracking-tight uppercase">Restore</h3>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
            A snapshot of the current data is saved and checked before anything is written
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Backup file</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={e => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-white/5 file:text-zinc-300 file:font-bold file:uppercase file:tracking-widest hover:file:bg-white/10"
            />
            {selectedFile && (
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                {selectedFile.name} · {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            )}
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Mode</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMode('replace')}
                className={`flex-1 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${mode === 'replace' ? 'bg-blue-600 text-white border-blue-500' : 'bg-white/5 text-zinc-400 border-white/10'}`}
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => setMode('merge')}
                className={`flex-1 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${mode === 'merge' ? 'bg-blue-600 text-white border-blue-500' : 'bg-white/5 text-zinc-400 border-white/10'}`}
              >
                Merge
              </button>
            </div>
            <p className="text-[10px] text-zinc-500 font-bold">
              Replace makes the site match the file. Merge only adds and updates.
            </p>
          </div>
        </div>

        <Button
          onClick={handleRestore}
          isLoading={isRestoring}
          disabled={!selectedFile}
          className="gap-2 px-8 rounded-full font-black italic"
        >
          <Upload size={18} /> RESTORE FROM FILE
        </Button>

        {restoreResult && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl border space-y-2 ${restoreResult.success
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'}`}
          >
            <div className="flex items-center gap-3">
              {restoreResult.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span className="text-[10px] font-black uppercase tracking-widest">{restoreResult.message}</span>
            </div>
            {restoreResult.countsAfter && (
              <p className="text-[10px] font-bold pl-8">{countLine(restoreResult.countsAfter)}</p>
            )}
            {restoreResult.errors && restoreResult.errors.length > 0 && (
              <ul className="pl-8 text-[10px] font-bold list-disc space-y-1">
                {restoreResult.errors.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
            {restoreResult.snapshotId && (
              <p className="text-[10px] font-bold pl-8 text-zinc-400">
                Pre-restore snapshot: {restoreResult.snapshotId}
              </p>
            )}
          </motion.div>
        )}
      </div>

      <div className="glass-card p-8 rounded-[32px] border-white/5 space-y-6">
        <div className="flex items-center gap-3">
          <History size={18} className="text-zinc-500" />
          <h3 className="text-xl font-black text-white italic tracking-tight uppercase">Saved snapshots</h3>
          {isLoadingSnapshots && <Loader2 size={16} className="animate-spin text-zinc-500" />}
        </div>

        {snapshots.length === 0 && !isLoadingSnapshots && (
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
            No snapshots yet. One is saved automatically the first time you restore.
          </p>
        )}

        <div className="space-y-3">
          {snapshots.map((snapshot) => (
            <div key={snapshot.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
              <div className="space-y-1">
                <p className="text-xs font-black text-zinc-200 uppercase tracking-widest">{snapshot.name}</p>
                <p className="text-[10px] font-bold text-zinc-500">
                  {new Date(snapshot.createdAt).toLocaleString()} · {(snapshot.sizeBytes / 1024).toFixed(1)} KB
                </p>
                <p className="text-[10px] font-bold text-zinc-600">{countLine(snapshot.counts)}</p>
              </div>
              <button
                onClick={() => handleSnapshotDownload(snapshot)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-blue-600 hover:text-white text-zinc-400 text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <DatabaseBackup size={14} /> DOWNLOAD
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
          <ShieldCheck size={16} className="text-blue-400 mt-0.5" />
          <p className="text-[10px] text-zinc-500 font-bold leading-relaxed">
            The export includes the database connection URIs stored on project records, so keep the file private.
            Restoring never runs until the snapshot of the live data is verified.
          </p>
        </div>
      </div>
    </div>
  );
}
