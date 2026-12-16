import { NextRequest } from "next/server"
import { registerWithSupabase } from "@/lib/register-user"

export async function POST(request: NextRequest) {
  return registerWithSupabase(request)
}
