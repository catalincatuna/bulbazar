import {SearchOptions, SortTuple} from "./model/SearchOptions";
import {Request, Response} from 'express';

export class AdminUtils {

    static extractSearchOptions<TFilter = any>(req: Request): SearchOptions<TFilter> {
        // sort: ["field","ASC"|"DESC"]
        let sort: SortTuple = ['_id', 'ASC'];
        try {
            const parsed = JSON.parse((req.query.sort as string) ?? '["_id","ASC"]');
            if (Array.isArray(parsed) && parsed.length >= 2) {
                const dir = String(parsed[1]).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
                sort = [String(parsed[0]), dir];
            }
        } catch { /* keep default */
        }

        // range preferred: [start, end] (inclusive)
        let start: number;
        let end: number;

        if (req.query.range != null) {
            try {
                const [s, e] = JSON.parse(String(req.query.range));
                start = Number.isFinite(+s) ? +s : 0;
                end = Number.isFinite(+e) ? +e : (start ?? 0);
            } catch {
                start = 0;
                end = 9;
            }
        } else {
            const page = Math.max(1, parseInt((req.query.page as string) ?? '1', 10) || 1);
            const perPage = Math.max(1, parseInt((req.query.perPage as string) ?? '10', 10) || 10);
            start = (page - 1) * perPage;
            end = start + perPage - 1;
        }

        // optional filter
        let filter: TFilter | undefined;
        try {
            const raw = req.query.filter as string | undefined;
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && Object.keys(parsed).length) {
                    filter = parsed as TFilter;
                }
            }
        } catch { /* leave undefined */
        }

        return {
            start,
            end,
            sort,
            ...(filter !== undefined ? {filter} : {}),
        };
    }
}