import { SearchOptions } from "./model/SearchOptions";
import { Request } from 'express';
export declare class AdminUtils {
    static extractSearchOptions<TFilter = any>(req: Request): SearchOptions<TFilter>;
}
