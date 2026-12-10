import { READER_LOGIN_URL } from "@/lib/launch-marketing";

export function GET() {
  return Response.redirect(READER_LOGIN_URL, 302);
}
