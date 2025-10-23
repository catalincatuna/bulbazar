export interface SessionBehaviorMonitor<Events extends string = string> {
    onDecision<E extends Events>(event: E, callback: (payload: any) => void): this;
    destroy(): void;
}
