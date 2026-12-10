import { READER_HELP_URL } from "@/lib/launch-marketing";

export function GET() {
  return Response.redirect(READER_HELP_URL, 302);
}
