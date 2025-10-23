import * as React from 'react';
import {useRecordContext, FieldProps} from 'react-admin';
import {Tooltip, Box, Typography, Stack} from '@mui/material';

type EventItem = {
    type: string;
    timestamp: number | string;
    data?: Record<string, unknown>;
};

const EventLogTooltipContent = ({entries}: { entries: EventItem[] }) => (
    <Box sx={{maxWidth: 360, p: 1}}>
        {/*<Typography variant="subtitle2" gutterBottom>*/}
        {/*    Event log ({entries.length})*/}
        {/*</Typography>*/}
        <Stack spacing={0.75}>
            {entries.map((e, idx) => {
                const d = new Date(typeof e.timestamp === 'string' ? Number(e.timestamp) : e.timestamp);
                return (
                    <Box key={idx}>
                        <Typography variant="body2" sx={{fontWeight: 600, lineHeight: 1.2}}>
                            {e.type}
                        </Typography>
                        <Typography variant="caption" sx={{display: 'block', opacity: 0.8}}>
                            {isNaN(d.getTime()) ? String(e.timestamp) : d.toLocaleString()}
                        </Typography>
                        {e.data && (
                            <Typography variant="caption" sx={{display: 'block', wordBreak: 'break-word'}}>
                                {JSON.stringify(e.data)}
                            </Typography>
                        )}
                    </Box>
                );
            })}
        </Stack>
    </Box>
);

export const EventLogField = (props: FieldProps) => {
    const record = useRecordContext(props);
    if (!record) return null;
    const entries: EventItem[] = Array.isArray(record.eventLog) ? record.eventLog : [];
    const text =
        entries.length === 0 ? '—' : `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`;

    return (
        <Tooltip
            title={entries.length ? <EventLogTooltipContent entries={entries}/> : ''}
            arrow
            enterDelay={400}
            placement="top"
        >
            {/* wrap in span so Tooltip works nicely inside table cells */}
            <span style={{cursor: entries.length ? 'help' : 'default', textDecoration: entries.length ? 'underline dotted' : 'none'}}>
    {text}
    </span>
        </Tooltip>
    );
};
