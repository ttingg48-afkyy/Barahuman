
import { NextResponse } from "next/server";
import {
  adminDb,
  getUserFromRequest,
} from "@/lib/supabase-admin";
import { randomKey } from "@/lib/security";

export async function GET(req: Request) {
  const user = await getUserFromRequest(req);

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const db = adminDb();

  const { data, error } = await db
    .from("sites")
    .select("id,name,hostname,site_key,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ sites: data });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => ({}));

  const name = String(body.name || "")
    .trim()
    .slice(0, 60);

  const hostname = String(body.hostname || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .split(":")[0];

  const validHostname =
    /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(hostname);

  if (!name || !validHostname) {
    return NextResponse.json(
      {
        error: "Enter a valid hostname, such as example.com.",
      },
      { status: 400 }
    );
  }

  const db = adminDb();

  const site = {
    user_id: user.id,
    name,
    hostname,
    site_key: randomKey("bara_site"),
    secret_key: randomKey("bara_secret"),
  };

  const { data, error } = await db
    .from("sites")
    .insert(site)
    .select(
      "id,name,hostname,site_key,secret_key,created_at"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ site: data });
}
