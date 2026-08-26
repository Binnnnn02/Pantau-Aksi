import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

function getUpdateAge(dateValue) {
  if (!dateValue) {
    return {
      text: 'Waktu tidak tersedia',
      stale: true,
    };
  }

  const updateTime = new Date(dateValue).getTime();

  if (Number.isNaN(updateTime)) {
    return {
      text: 'Waktu tidak valid',
      stale: true,
    };
  }

  const diffMs = Math.max(0, Date.now() - updateTime);
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);

  let text;

  if (diffSeconds < 60) {
    text = 'Baru saja';
  } else if (diffMinutes < 60) {
    text = `${diffMinutes} menit lalu`;
  } else if (diffHours < 24) {
    text = `${diffHours} jam lalu`;
  } else {
    const diffDays = Math.floor(diffHours / 24);
    text = `${diffDays} hari lalu`;
  }

  return {
    text,
    stale: diffMinutes >= 30,
  };
}

export default function UpdateAge({
  lastUpdated,
  compact = false,
}) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((value) => value + 1);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const updateAge = getUpdateAge(lastUpdated);

  if (compact) {
    return (
      <span
        className={`text-xs ${
          updateAge.stale
            ? 'text-amber-600'
            : 'text-slate-500'
        }`}
      >
        {updateAge.text}
      </span>
    );
  }

  if (updateAge.stale) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

        <div>
          <p className="text-xs font-semibold text-amber-800">
            {updateAge.text}
          </p>

          <p className="mt-0.5 text-[11px] leading-relaxed text-amber-700">
            Informasi mungkin sudah berubah.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">
      <Clock className="h-4 w-4" />

      <span>
        Diperbarui {updateAge.text}
      </span>
    </div>
  );
}