import { useEffect, useRef, useState } from "react";
import React from "react";
import CallItem from "./calls/CallItem";
import { PropertyService } from "@/services/PropertyService";
import { useProperty } from "@/contexts/property.context";
import { LiveSessionTranscribeMessage } from "./calls/ChatMessage";
import { AnalyticsService } from "./calls/CallAnalytics";


  export interface LiveSessionMainInfo  {
    id: string;
    callerPhoneNumber: string;
    startedOn: number;
    duration: number;
    transcription: LiveSessionTranscribeMessage[]
  }
  
  interface CallListProps {
    calls: LiveSessionMainInfo[];
  }
  
const CallList: React.FC<CallListProps> = ({ calls }) => {

    return (
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {calls.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-center mb-2">No calls yet</p>
          </div>
        ) : (
          <>
            <div className="flex items-center w-full bg-gray-100 px-4 py-3 rounded-t font-medium text-gray-700 mb-2">
              <div className="flex-1">Caller</div>
              <div className="flex-1 text-center">Date</div>
              <div className="flex-1 text-right">Duration</div>
            </div>
            {calls.map((call: LiveSessionMainInfo) => (
              <CallItem
                key={call.id}
                id={call.id}
                callerPhoneNumber={call.callerPhoneNumber}
                startedOn={call.startedOn}
                duration={call.duration}
                propertyName={''}
              />
            ))}
          </>
        )}
      </div>
    );
  };


const PropertyCallHistoryPage = ({ service }: { service: AnalyticsService }) => {
    const [calls, setCalls] = useState<LiveSessionMainInfo[]>([]);
    const {selectedPropertyId} = useProperty();
    // const calls = [
    //     { callId: "1", callerNb: 732012345, date: "2021-01-01", duration: 10,
    //       messages: [
    //         { content: "Hello, how are you?", owner: "user", timestamp: "2021-01-01" },
    //         { content: "I'm good, thank you!", owner: "assistant", timestamp: "2021-01-01" },
    //       ]
    //      },
    //      { callId: "2", callerNb: 732012346, date: "2021-01-02", duration: 20,
    //       messages: [
    //         { content: "Hello, how are you?", owner: "user", timestamp: "2021-01-01" },
    //         { content: "I'm good, thank you!", owner: "assistant", timestamp: "2021-01-01" },
    //       ]
    //      },
    //     { callId: "3", callerNb: 732012347, date: "2021-01-03", duration: 30, 
    //       messages: []
    //      },
    // ];


    useEffect(() => {
        if (selectedPropertyId) {
          const populateCalls = (propertyCalls: LiveSessionMainInfo[]) => {
              const calls = propertyCalls.map((call: LiveSessionMainInfo) => ({
                id: call.id,
                callerPhoneNumber: call.callerPhoneNumber,
                startedOn: call.startedOn,
                duration: call.duration,
                transcription: call.transcription
              })) as LiveSessionMainInfo[];

              // Get the timestamp for 30 days ago
              const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

              // Filter calls from the last 30 days and sort by startedOn date in descending order (newest first)
              const filteredAndSortedCalls = calls
                .filter(call => call.startedOn >= thirtyDaysAgo)
                .sort((a, b) => b.startedOn - a.startedOn);

            setCalls(filteredAndSortedCalls);
          }
        if (service === AnalyticsService.web) {
          PropertyService.getWebCalls(selectedPropertyId).then(populateCalls);
        } else {
          PropertyService.getPropertyCalls(selectedPropertyId).then(populateCalls);
        }
      }
    }, [selectedPropertyId, service]);

    return <div>
        <CallList calls={calls} />
    </div>
}

export default PropertyCallHistoryPage;
