import { NextResponse } from "next/server";
import { requireOrganization } from "@/lib/auth";

export async function GET() {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  return NextResponse.json({ organization });
}
