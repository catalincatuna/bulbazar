export interface SearchOptions<TFilter = any> {
    start: number;
    end: number;
    sort: SortTuple;
    filter?: TFilter;
}
export type SortTuple = [key: string, direction: 'ASC' | 'DESC'];
