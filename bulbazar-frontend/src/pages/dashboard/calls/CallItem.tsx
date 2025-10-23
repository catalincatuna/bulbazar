import React, { useState } from 'react';
import ChatMessage, { LiveSessionTranscribeMessage } from './ChatMessage';
import { LiveSessionMainInfo } from '@/pages/analytics/CallHistory';
import { AnalyticsService } from '@/services/AnalyticsService';
import { toast } from 'sonner';
import { ChevronRight, ChevronDown } from 'lucide-react';

interface CallItemProps extends LiveSessionMainInfo {
  onRowClick?: () => void;
}

const CallItem: React.FC<CallItemProps> = ({ id, callerPhoneNumber, startedOn, duration, onRowClick }) => {
  const [expanded, setExpanded] = useState(false);
  const [isLoadingTranscript, setIsLoadingTranscript] = useState(false);
  const [transcription, setTranscription] = useState<LiveSessionTranscribeMessage[]>([]);

  const handleTranscriptClick = async () => {
    setIsLoadingTranscript(true);
    try {
      const transcriptResponse = await AnalyticsService.getTranscriptAnalytics(id);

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

  const handleExpandClick = async () => {
    const newExpandedState = !expanded;
    setExpanded(newExpandedState);

    // If we're expanding and there's no transcription data, fetch it
    if (newExpandedState && (!transcription || transcription.length === 0)) {
      await handleTranscriptClick();
    }
  };

  // If onRowClick is provided, use it; otherwise use the internal handler
  const handleClick = onRowClick || handleExpandClick;

  return (
    <div className="w-full">
      <div className="flex justify-center">
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-gray-600" />
        ) : (
          <ChevronRight className="h-4 w-4 text-gray-600" />
        )}
      </div>

      {/* Expandable transcript section */}
      {expanded && (
        <div className="absolute left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 mt-1 max-w-2xl">
          <div className="p-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-medium text-gray-900">Call Transcript</h4>
              <button
                onClick={handleExpandClick}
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
                      <li key={idx} className="text-gray-700 text-sm bg-gray-50 rounded p-3">
                        <ChatMessage content={msg.content} owner={msg.owner} timestamp={msg.timestamp} />
                      </li>
                    ))}
                  </ul>
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CallItem;
