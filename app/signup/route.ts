import { READER_SIGNUP_URL } from "@/lib/launch-marketing";

export function GET() {
  return Response.redirect(READER_SIGNUP_URL, 302);
}
