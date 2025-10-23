import { useLanguage } from "@/contexts/language.context";
import { LiveSessionTranscribeMessage } from "@/pages/dashboard/calls/ChatMessage";
import ChatMessage from "@/pages/dashboard/calls/ChatMessage";
import { Button } from "@/components/ui/button";
import { Table, TableHead, TableRow, TableCell, TableHeader, TableBody } from "@/components/ui/table";
import { useState, useEffect } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronRight } from "lucide-react";
import { Utils } from "@/lib/utils";
import { AnalyticsService } from "@/services/AnalyticsService";
import { toast } from "sonner";

interface CallTableRowProps {
  call: LiveSessionMainInfo;
}

const CallTableRow: React.FC<CallTableRowProps> = ({ call }) => {
  const [expanded, setExpanded] = useState(false);
  const [isLoadingTranscript, setIsLoadingTranscript] = useState(false);
  const [transcription, setTranscription] = useState<LiveSessionTranscribeMessage[]>([]);

  const handleTranscriptClick = async () => {
    setIsLoadingTranscript(true);
    try {
      const transcriptResponse = await AnalyticsService.getTranscriptAnalytics(call.id);
      console.log("Transcript data received:", transcriptResponse);

      if (transcriptResponse) {
        setTranscription(transcriptResponse);
      }

    } catch (error) {
      console.error("Error fetching transcript:", error);
      toast.error("Failed to load transcript");
    } finally {
      setIsLoadingTranscript(false);
    }
  };

  const handleRowClick = async () => {
    const newExpandedState = !expanded;
    setExpanded(newExpandedState);

    // If we're expanding and there's no transcription data, fetch it
    if (newExpandedState && (!transcription || transcription.length === 0)) {
      await handleTranscriptClick();
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(',', '');
  };

  return (
    <>
      <TableRow
        className="hover:bg-gray-50 cursor-pointer"
        onClick={handleRowClick}
      >
        <TableCell className="font-medium text-center">
          {call.callerPhoneNumber}
        </TableCell>
        <TableCell className="text-center">
          {formatDate(call.startedOn)}
        </TableCell>
        <TableCell className="text-center">
          {Utils.formatCallDuration(call.duration)}
        </TableCell>
        <TableCell className="text-center">
          {call.propertyName}
        </TableCell>
        <TableCell className="p-0">
          <div className="flex justify-center">
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-gray-600" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-600" />
            )}
          </div>
        </TableCell>
      </TableRow>

      {/* Expandable transcript section */}
      {expanded && (
        <TableRow>
          <TableCell colSpan={5} className="p-0">
            <div className="bg-gray-50 border-t border-gray-200 p-4">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-medium text-gray-900">Call Transcript</h4>
                <button
                  onClick={handleRowClick}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              {isLoadingTranscript ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
                  <span className="ml-2 text-gray-600">Loading transcript...</span>
                </div>
              ) : (
                <div className="max-h-[400px] overflow-y-auto">
                  <ul className="space-y-2">
                    {transcription?.map((msg: LiveSessionTranscribeMessage, idx: number) => (
                      <li key={idx} className="text-gray-700 text-sm bg-white rounded p-3 shadow-sm">
                        <ChatMessage content={msg.content} owner={msg.owner} timestamp={msg.timestamp} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
};

export interface LiveSessionMainInfo  {
    id: string;
    callerPhoneNumber: string;
    startedOn: number;
    duration: number;
  propertyName: string;
}

type SortField = 'callerPhoneNumber' | 'startedOn' | 'duration' | 'propertyName';
type SortDirection = 'asc' | 'desc' | null;

interface CallListProps {
    calls: LiveSessionMainInfo[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

const CallList: React.FC<CallListProps> = ({
  calls,
  currentPage,
  totalPages,
  totalItems,
  isLoading,
  onPageChange,
  sortField,
  sortDirection,
  onSort
}) => {
    const { t } = useLanguage();

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ChevronsUpDown className="h-4 w-4" />;
    }
    if (sortDirection === 'asc') {
      return <ChevronUp className="h-4 w-4" />;
    }
    if (sortDirection === 'desc') {
      return <ChevronDown className="h-4 w-4" />;
    }
    return <ChevronsUpDown className="h-4 w-4" />;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(',', '');
  };

    return (
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
            <span className="ml-2 text-gray-600">Loading call history...</span>
          </div>
        ) : calls.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-center mb-2">{t('analytics.noCallsYet')}</p>
          </div>
        ) : (
          <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => onSort('callerPhoneNumber')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {t('analytics.caller')}
                            {getSortIcon('callerPhoneNumber')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => onSort('startedOn')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {t('analytics.date')}
                            {getSortIcon('startedOn')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => onSort('duration')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {t('analytics.duration')}
                            {getSortIcon('duration')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => onSort('propertyName')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {t('analytics.property')}
                            {getSortIcon('propertyName')}
                          </div>
                        </TableHead>
                        <TableHead className="w-8"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {calls.map((call: LiveSessionMainInfo) => (
                        <CallTableRow
                          key={call.id}
                          call={call}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6">
                    <div className="text-sm text-gray-600">
                      Showing page {currentPage} of {totalPages}
                      {totalItems > 0 && ` (${totalItems} total items)`}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                      >
                        Previous
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }

                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => onPageChange(pageNum)}
                              className="w-8 h-8 p-0"
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
          </>
        )}
      </div>
    );
};

interface CallHistoryProps {
  calls: LiveSessionMainInfo[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

export default function CallHistory({
  calls,
  currentPage,
  totalPages,
  totalItems,
  isLoading,
  onPageChange,
  sortField,
  sortDirection,
  onSort
}: CallHistoryProps) {
    return (
      <div className="bg-white rounded-xl shadow p-6 h-full min-h-[300px]">
        <CallList
          calls={calls}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          isLoading={isLoading}
          onPageChange={onPageChange}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={onSort}
        />
      </div>
    );
}