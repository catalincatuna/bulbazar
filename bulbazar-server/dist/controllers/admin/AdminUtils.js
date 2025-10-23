"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminUtils = void 0;
class AdminUtils {
    static extractSearchOptions(req) {
        // sort: ["field","ASC"|"DESC"]
        let sort = ['_id', 'ASC'];
        try {
            const parsed = JSON.parse(req.query.sort ?? '["_id","ASC"]');
            if (Array.isArray(parsed) && parsed.length >= 2) {
                const dir = String(parsed[1]).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
                sort = [String(parsed[0]), dir];
            }
        }
        catch { /* keep default */
        }
        // range preferred: [start, end] (inclusive)
        let start;
        let end;
        if (req.query.range != null) {
            try {
                const [s, e] = JSON.parse(String(req.query.range));
                start = Number.isFinite(+s) ? +s : 0;
                end = Number.isFinite(+e) ? +e : (start ?? 0);
            }
            catch {
                start = 0;
                end = 9;
            }
        }
        else {
            const page = Math.max(1, parseInt(req.query.page ?? '1', 10) || 1);
            const perPage = Math.max(1, parseInt(req.query.perPage ?? '10', 10) || 10);
            start = (page - 1) * perPage;
            end = start + perPage - 1;
        }
        // optional filter
        let filter;
        try {
            const raw = req.query.filter;
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && Object.keys(parsed).length) {
                    filter = parsed;
                }
            }
        }
        catch { /* leave undefined */
        }
        return {
            start,
            end,
            sort,
            ...(filter !== undefined ? { filter } : {}),
        };
    }
}
exports.AdminUtils = AdminUtils;
