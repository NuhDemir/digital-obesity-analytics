/**
 * SyncButton - Manual Google Sheets Synchronization
 *
 * Features:
 * - Manual trigger only
 * - Loading state with spinner
 * - Success/error toast notifications
 * - Cache invalidation on success
 */

import { useState } from "react";
import { RefreshCw, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { useSync, useCacheStatus } from "../hooks/useDataFetch";

export function SyncButton({ variant = "default", showLastUpdated = true }) {
  const { sync, isSyncing } = useSync();
  const { lastUpdated } = useCacheStatus();
  const [syncStatus, setSyncStatus] = useState(null); // 'success' | 'error' | null

  const handleSync = async () => {
    setSyncStatus(null);

    const result = await sync();

    if (result.success) {
      setSyncStatus("success");
      setTimeout(() => setSyncStatus(null), 3000);
    } else {
      setSyncStatus("error");
      setTimeout(() => setSyncStatus(null), 5000);
    }
  };

  const formatLastUpdated = (timestamp) => {
    if (!timestamp) return "Hiç güncellenmedi";

    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Az önce";
    if (diffMins < 60) return `${diffMins} dakika önce`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} saat önce`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} gün önce`;
  };

  // Variant styles
  const buttonStyles = {
    default: "bg-emerald-600 hover:bg-emerald-700 text-white",
    outline: "border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50",
    ghost: "text-emerald-600 hover:bg-emerald-50",
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        onClick={handleSync}
        disabled={isSyncing}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-lg font-medium
          transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
          ${buttonStyles[variant]}
        `}
      >
        <RefreshCw size={18} className={isSyncing ? "animate-spin" : ""} />
        {isSyncing ? "Senkronize ediliyor..." : "Verileri Güncelle"}
      </button>

      {/* Status Messages */}
      {syncStatus === "success" && (
        <div className="flex items-center gap-2 text-sm text-emerald-600 animate-fade-in">
          <CheckCircle size={16} />
          <span>Veriler başarıyla güncellendi!</span>
        </div>
      )}

      {syncStatus === "error" && (
        <div className="flex items-center gap-2 text-sm text-red-600 animate-fade-in">
          <AlertCircle size={16} />
          <span>Güncelleme başarısız. Lütfen tekrar deneyin.</span>
        </div>
      )}

      {/* Last Updated */}
      {showLastUpdated && !syncStatus && (
        <div className="flex items-center gap-2 text-xs text-cream-dark/60">
          <Clock size={14} />
          <span>Son güncelleme: {formatLastUpdated(lastUpdated)}</span>
        </div>
      )}
    </div>
  );
}

export default SyncButton;
