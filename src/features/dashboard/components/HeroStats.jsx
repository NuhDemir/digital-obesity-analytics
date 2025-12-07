import React from "react";
import { Users, FlaskConical, HelpCircle, RefreshCw } from "lucide-react";

/**
 * Hero Stats Component
 * Displays statistics and sync button
 */
export function HeroStats({ stats, loading, syncing, lastSync, onSync }) {
  return (
    <div className="space-y-2">
      {/* Stats Mini */}
      <div className="flex items-center gap-6 sm:gap-8 pt-8 border-t border-cream-dark/20">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <Users size={18} className="text-cream-dark" />
            <p className="stat-number text-2xl sm:text-3xl md:text-4xl">
              {loading ? "..." : stats.participants}
            </p>
          </div>
          <p className="stat-label font-body">Katılımcı</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <FlaskConical size={16} className="text-cream-dark" />
            <p className="stat-number">{stats.hypotheses}</p>
          </div>
          <p className="stat-label font-body">Hipotez</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <HelpCircle size={16} className="text-cream-dark" />
            <p className="stat-number">{stats.questions}</p>
          </div>
          <p className="stat-label font-body">Soru</p>
        </div>

        {/* Sync Button */}
        <button
          onClick={onSync}
          disabled={syncing}
          className="ml-auto flex items-center gap-2 px-3 py-2 rounded-lg bg-cream-dark/10 hover:bg-cream-dark/20 transition-colors text-cream-light text-sm disabled:opacity-50"
          title="Google Sheets'ten verileri güncelle"
        >
          <RefreshCw size={16} className={syncing ? "animate-spin" : ""} />
          <span className="hidden sm:inline">
            {syncing ? "Güncelleniyor..." : "Güncelle"}
          </span>
        </button>
      </div>

      {/* Last Sync Info */}
      {lastSync && (
        <p className="text-xs text-cream-dark/60 mt-2">
          Son güncelleme: {lastSync}
        </p>
      )}
    </div>
  );
}

export default HeroStats;
