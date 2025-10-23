import React from "react";
import {Mic, Settings} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface AudioInputSelectorProps {
    devices: MediaDeviceInfo[];
    value: string;
    onChange: (id: string) => void;
    disabled?: boolean;
    onRefresh?: () => void;
}

export const AudioInputSelector = ({
                                       devices,
                                       value,
                                       onChange,
                                       disabled = false,
                                       onRefresh,
                                   }: AudioInputSelectorProps) => {
    return (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 w-64">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                    <Mic className="w-4 h-4 text-gray-600"/>
                    <h3 className="font-medium text-sm text-gray-700">Audio Input</h3>
                </div>
                <Settings className="w-4 h-4 text-gray-500"/>
            </div>

            {devices.length > 0 ? (
                <div className="space-y-2">
                    <Select
                        value={value}
                        onValueChange={onChange}
                        disabled={disabled}
                    >
                        <SelectTrigger className="w-full h-8 text-xs">
                            <SelectValue placeholder="Select audio device"/>
                        </SelectTrigger>
                        <SelectContent>
                            {devices
                                .filter(device => !!device?.deviceId)
                                .map((device) => (
                                <SelectItem key={device.deviceId} value={device.deviceId}>
                                    {device.label || `Mic ${device.deviceId.slice(0, 6)}...`}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            ) : (
                <div className="text-center py-3">
                    <p className="text-sm text-gray-500">No audio devices found</p>
                    {onRefresh && (
                        <button
                            onClick={onRefresh}
                            className="text-xs text-blue-600 hover:text-blue-800 mt-1 underline"
                        >
                            Refresh devices
                        </button>
                    )}
                </div>
            )}

            {disabled && (
                <p className="text-xs text-amber-600 mt-2 text-center">
                    Cannot change audio input during active call
                </p>
            )}
        </div>
    );
};
