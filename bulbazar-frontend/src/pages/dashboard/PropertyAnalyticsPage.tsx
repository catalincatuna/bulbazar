import React, { useEffect, useState } from "react";
import { useProperty } from "@/contexts/property.context";
import { PropertyService } from "@/services/PropertyService";
import { AnalyticsService, LiveSessionAnalytics } from "./calls/CallAnalytics";
import { LiveSessionMainInfo } from "./PropertyCallsHistoryPage";
import CallItem from "./calls/CallItem";
import { Line } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { useLanguage } from '@/contexts/language.context';
import {Utils} from "@/lib/utils.ts";
Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function Summary({ propertyAnalytics }: { propertyAnalytics: LiveSessionAnalytics | null }) {
  const { t } = useLanguage();
    return (
      <div className="bg-white rounded-xl shadow p-4 h-full">
        <h2 className="text-lg font-bold mb-3">{t('analytics.summary')}</h2>
        <div className="space-y-1 text-sm">
          <div>{t('analytics.calls30Days')} <span className="font-semibold">{propertyAnalytics?.totalSessions}</span></div>
          <div>{t('analytics.minutes')} <span className="font-semibold">{Utils.formatCallDuration(propertyAnalytics?.totalDuration || 0)}</span></div>
          <div>{t('analytics.redirects')} <span className="font-semibold">{propertyAnalytics?.callsRedirected}</span></div>
        </div>
      </div>
    );
  }
  
  function AnalyticsCharts({ propertyAnalytics }: { propertyAnalytics: LiveSessionAnalytics | null }) {
    const { t } = useLanguage();

    if (!propertyAnalytics) {
      return (
        <div className="bg-white rounded-xl shadow p-6 h-full min-h-[200px] flex items-center justify-center text-gray-400">
          {t('analytics.loading')}
        </div>
      );
    }

    // Generate last 30 days labels
    const labels = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const callsData = {
      labels,
      datasets: [
        {
          label: t('analytics.numberOfCalls'),
          data: propertyAnalytics.dailyCalls || Array(30).fill(0),
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(96, 165, 250, 0.1)',
          tension: 0.4,
          fill: true,
        },
      ],
    };

    const minutesData = {
      labels,
      datasets: [
        {
          label: t('analytics.minutesPerDayLabel'),
          data: (propertyAnalytics.dailyMinutes),
          borderColor: '#34d399',
          backgroundColor: 'rgba(52, 211, 153, 0.1)',
          tension: 0.4,
          fill: true,
        },
      ],
    };

    const minutesChartOptions = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top' as const,
        },
        tooltip: {
          callbacks: {
            label: function (context: any) {
              const value = Number(context.raw.toFixed(2));
              const minutes = Math.floor(value);
              const seconds = Math.round((value - minutes) * 60);
              return `${minutes}:${seconds.toString().padStart(2, '0')} minutes`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value: any) {
              const valueFixed = Number(value.toFixed(2));
              const minutes = Math.floor(valueFixed);
              const seconds = Math.round((valueFixed - minutes) * 60);
              return `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
          }
        },
      },
    };
    const callsChartOptions = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top' as const,
        },
        tooltip: {
          callbacks: {
            label: function (context: any) {
              return context.raw;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value: any) {
              return value;
            }
          }
        },
      },
    };

    return (
      <div className="bg-white rounded-xl shadow p-4 h-full min-h-[300px]">
        <h2 className="text-lg font-bold mb-3">{t('analytics.charts')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-base font-semibold mb-2">{t('analytics.callsPerDay')}</h3>
            <Line data={callsData} options={callsChartOptions} />
          </div>
          <div>
            <h3 className="text-base font-semibold mb-2">{t('analytics.minutesPerDay')}</h3>
            <Line data={minutesData} options={minutesChartOptions} />
          </div>
        </div>
      </div>
    );
  }

interface CallListProps {
  calls: LiveSessionMainInfo[];
}

const CallList: React.FC<CallListProps> = ({ calls }) => {
  const { t } = useLanguage();

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {calls.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-500">
          <p className="text-center mb-2">{t('analytics.noCallsYet')}</p>
        </div>
      ) : (
        <>
          <div className="flex items-center w-full bg-gray-100 px-4 py-3 rounded-t font-medium text-gray-700 mb-2">
              <div className="flex-1">{t('analytics.caller')}</div>
              <div className="flex-1 text-center">{t('analytics.date')}</div>
              <div className="flex-1 text-right">{t('analytics.duration')}</div>
          </div>
          {calls.map((call: LiveSessionMainInfo) => (
            <CallItem
              key={call.id}
              id={call.id}
              callerPhoneNumber={call.callerPhoneNumber}
              startedOn={call.startedOn}
              duration={call.duration} propertyName={""} />
          ))}
        </>
      )}
    </div>
  );
};

function CallsHistory({ calls }: { calls: LiveSessionMainInfo[] }) {
  const { t } = useLanguage();

  return (
    <div className="bg-white rounded-xl shadow p-6 h-full min-h-[300px]">
      <h2 className="text-xl font-bold mb-4">{t('analytics.callsHistory')}</h2>
      <div>
        <CallList calls={calls} />
      </div>
    </div>
  );
}

const PropertyAnalyticsPage = ({ service }: { service: AnalyticsService }) => {
  const { selectedPropertyId } = useProperty();
  const [propertyAnalytics, setPropertyAnalytics] = useState<LiveSessionAnalytics | null>(null);
  const [calls, setCalls] = useState<LiveSessionMainInfo[]>([]);

  useEffect(() => {
    if (!selectedPropertyId) return;

    // Service configuration object to avoid duplicate if statements
    const serviceConfig = {
      [AnalyticsService.web]: {
        analytics: PropertyService.getWebAnalytics,
        calls: PropertyService.getWebCalls
      },
      [AnalyticsService.voip]: {
        analytics: PropertyService.getVoipAnalytics,
        calls: PropertyService.getPropertyCalls
      }
    };

    const config = serviceConfig[service];

    // Fetch analytics data
    config.analytics(selectedPropertyId).then((analytics) => {
      setPropertyAnalytics(analytics);
    });

    // Fetch and process calls data
    config.calls(selectedPropertyId).then((propertyCalls) => {
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

      const filteredAndSortedCalls = propertyCalls
        .filter(call => call.startedOn >= thirtyDaysAgo)
        .sort((a, b) => b.startedOn - a.startedOn);

      setCalls(filteredAndSortedCalls);
    });

  }, [selectedPropertyId, service]);

  return (
    <div className="p-6 h-full w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {/* Summary */}
        <div className="md:col-span-1">
          <Summary propertyAnalytics={propertyAnalytics} />
        </div>
        {/* Charts */}
        <div className="md:col-span-3">
          <AnalyticsCharts propertyAnalytics={propertyAnalytics} />
        </div>
      </div>
      {/* Calls History */}
      <div>
        <CallsHistory calls={calls} />
      </div>
    </div>
  );
}

export default PropertyAnalyticsPage;
