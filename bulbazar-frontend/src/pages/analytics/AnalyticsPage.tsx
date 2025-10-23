import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Table, TableHead, TableRow, TableCell, TableHeader, TableBody } from "@/components/ui/table";
import { format } from "date-fns";
import { AnalyticsService } from "@/services/AnalyticsService";
import CallHistory, { LiveSessionMainInfo } from "./CallHistory";
import { Utils } from "@/lib/utils";
import { useLanguage } from "@/contexts/language.context";

type SortField = 'callerPhoneNumber' | 'startedOn' | 'duration' | 'propertyName';
type SortDirection = 'asc' | 'desc' | null;

interface LiveSessionAnalytics {
    totalCalls: number;
    averageCallDuration: number;
    callsRedirected: number;
    numberOfDifferentCallers: number;
}


const durations = [
    { key: "day", label: "lastDay" },
    { key: "week", label: "lastWeek" },
    { key: "month", label: "lastMonth" },
    { key: "all", label: "allTime" },
];

interface HistoryItem {
    startedOn: number;
    duration: number;
    callerPhoneNumber: string;
    calledPhoneNumber: string;
    propertyName: string;
    status: string;
}

type DurationType = 'day' | 'week' | 'month' | 'all';

export default function AnalyticsPage() {
    const { t } = useLanguage();
    const [duration, setDuration] = useState<DurationType>("week");
    const [summary, setSummary] = useState<LiveSessionAnalytics>(
        {
            totalCalls: 100,
            averageCallDuration: 13,
            callsRedirected: 5632,
            numberOfDifferentCallers: 27,
        }
    );
    const [chartData, setChartData] = useState<any>(
        [
            { date: "2024-07-01", PropertyA: 3, PropertyB: 5 },
            { date: "2024-07-02", PropertyA: 4, PropertyB: 2 },
            { date: "2024-07-03", PropertyA: 2, PropertyB: 6 },
        ]
    );
    const [history, setHistory] = useState<LiveSessionMainInfo[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [sortField, setSortField] = useState<SortField>('startedOn');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const fetchAnalyticsData = () => {
        const { startDate, endDate } = Utils.calculateDateRangeWithOffset(duration);

        AnalyticsService.getStatsAnalytics(startDate, endDate).then((data) => {
            setSummary(data.analytics);
        });
        AnalyticsService.getChartsAnalytics(startDate, endDate).then((data) => {
            console.log("Chart data received:", data);
            console.log("Chart data structure:", data.length > 0 ? Object.keys(data[0]) : "No data");
            setChartData(data);
        });
    };

    const fetchHistoryData = (page: number = 1) => {
        setIsLoadingHistory(true);
        const { startDate, endDate } = Utils.calculateDateRangeWithOffset(duration);

        AnalyticsService.getTranscriptsAnalytics(startDate, endDate, page, 10, `${sortField}:${sortDirection}`).then((data) => {
            setHistory(data.sessions);
            setCurrentPage(page);

            // Handle pagination metadata if available
            if (data.pagination.totalPages) {
                setTotalPages(data.pagination.totalPages);
            }
            if (data.pagination.totalItems) {
                setTotalItems(data.pagination.totalItems);
            }
        }).catch((error) => {
            console.error("Error fetching history:", error);
        }).finally(() => {
            setIsLoadingHistory(false);
        });
    };

    useEffect(() => {
        fetchAnalyticsData();
        fetchHistoryData(1); // Reset to first page when duration changes
    }, [duration, sortField, sortDirection]);

    const handlePageChange = (page: number) => {
        fetchHistoryData(page);
    };

    const handleDurationChange = (newDuration: DurationType) => {
        setDuration(newDuration);
    };

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            // Toggle direction if same field
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            // New field, default to ascending
            setSortField(field);
            setSortDirection('asc');
        }
    };


    return (
        <div className="space-y-6 p-6">
            {/* Duration selector */}
            <div className="flex flex-wrap gap-2">
                {durations.map((d) => (
                    <Button
                        key={d.key}
                        variant={duration === d.key ? "default" : "outline"}
                        onClick={() => handleDurationChange(d.key as DurationType)}
                    >
                        {t(`analytics.duration.${d.label}`)}
                    </Button>
                ))}
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>{t('analytics.summary.totalCalls')}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-2xl font-semibold">{summary.totalCalls}</CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{t('analytics.summary.totalRedirects')}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-2xl font-semibold">{summary.callsRedirected}</CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{t('analytics.summary.totalSeconds')}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-2xl font-semibold">{summary.averageCallDuration}</CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{t('analytics.summary.uniqueCallers')}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-2xl font-semibold">{summary.numberOfDifferentCallers}</CardContent>
                </Card>
            </div>

            {/* Timeseries chart */}
            <Card>
                <CardHeader>
                    <CardTitle>{t('analytics.chart.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <XAxis
                                dataKey="date"
                                tickFormatter={(value) => format(new Date(value), "MMM dd")}
                            />
                            <YAxis />
                            <Tooltip
                                labelFormatter={(value) => format(new Date(value), "MMM dd, yyyy")}
                                formatter={(value, name) => [value, name]}
                                cursor={{ strokeDasharray: '3 3' }}
                                shared={false}
                                contentStyle={{
                                    backgroundColor: 'white',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                            />
                            <Legend
                                verticalAlign="bottom"
                                align="center"
                                wrapperStyle={{
                                    paddingTop: '20px'
                                }}
                            />
                            {chartData.length > 0 &&
                                Object.keys(chartData[0])
                                    .filter((key) => key !== "date")
                                    .map((propertyName, index) => {
                                        // Generate professional blue, green, and gray tones
                                        const colors = [
                                            '#1e40af', // dark blue
                                            '#059669', // dark green
                                            '#374151', // dark gray
                                            '#3b82f6', // medium blue
                                            '#10b981', // medium green
                                            '#6b7280'  // medium gray
                                        ];
                                        const color = colors[index % colors.length];

                                        // Truncate property name if too long
                                        const displayName = propertyName.length > 15
                                            ? `${propertyName.substring(0, 12)}...`
                                            : propertyName;

                                        return (
                                            <Line
                                                key={propertyName}
                                                type="monotone"
                                                dataKey={propertyName}
                                                stroke={color}
                                                strokeWidth={2}
                                                dot={{
                                                    fill: color,
                                                    strokeWidth: 1,
                                                    r: 3,
                                                    stroke: color
                                                }}
                                                activeDot={{
                                                    r: 5,
                                                    stroke: color,
                                                    strokeWidth: 2,
                                                    fill: color
                                                }}
                                                name={displayName}
                                                connectNulls={false}
                                            />
                                        );
                                    })
                            }
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Call history */}
            <Card>
                <CardHeader>
                    <CardTitle>{t('analytics.history.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <CallHistory
                        calls={history}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        isLoading={isLoadingHistory}
                        onPageChange={handlePageChange}
                        sortField={sortField}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
