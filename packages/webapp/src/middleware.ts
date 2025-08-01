import { NextResponse, type NextMiddleware } from "next/server";

import { appConfig } from "@/config/app";
import { AuthStrategy } from "@/lib/auth-strategy";
import { middleware as supabaseMiddleware } from "@/lib/supabase/middleware";

let middleware: NextMiddleware = async (req) => {
	console.log(`🚀 MIDDLEWARE CALLED: ${req.nextUrl.pathname}`);
	console.log(`Main middleware: Request to ${req.nextUrl.pathname}, Auth strategy: ${appConfig.authStrategy}`);
	return NextResponse.next({ request: req });
};

console.log(`Middleware setup: Auth strategy is ${appConfig.authStrategy}, using ${appConfig.authStrategy === AuthStrategy.SUPABASE ? 'Supabase' : 'default'} middleware`);

if (appConfig.authStrategy === AuthStrategy.SUPABASE) {
	middleware = supabaseMiddleware;
}

export { middleware };

export const config = {
	matcher: [
		/*
		 * Match all request paths except for the ones starting with:
		 * - _next/static (static files)
		 * - _next/image (image optimization files)
		 * - favicon.ico, sitemap.xml, robots.txt (metadata files)
		 */
		"/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
	],
};