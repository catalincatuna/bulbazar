import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {ConfigFile} from "@/config-file";

const SKEW_SECONDS = 30;   // optional grace to avoid edge clock skew

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    console.log('MIDDLEWARE');
    // Only consider redirect on the homepage
    if (pathname === "/") {
        const validSession = await checkSession();
        if (validSession) {
            return NextResponse.redirect(ConfigFile.APP_URL);
        }
    }

    return NextResponse.next();
}

const checkSession: () => Promise<boolean> = async () => {
    try {
        const res: Response = await fetch(ConfigFile.API_URL + '/public/verify-session', {
            method: 'GET',
        });
        return await res.json() as boolean;
    } catch (e) {
        console.log(e);
        return false;
    }


}

export const config = {
    matcher: ["/"], // only run on homepage
};
