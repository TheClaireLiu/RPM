import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/utils/jwt";
import Tenant from "@/models/tenant";
import connect from "@/config/db";
import { findOwnedRoom } from "@/lib/ownership";

interface ParamsProps {
  params: Promise<{
    roomId: string;
  }>;
}

export async function GET(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { roomId } = params;

  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  try {
    await connect();
    const owned = await findOwnedRoom(roomId, verified.userId);
    if (!owned) {
      return NextResponse.json({ err: "Room not found" }, { status: 404 });
    }
    const { room, property } = owned;
    const tenants = await Tenant.find({ room: roomId }).sort({ startDate: -1 });
    return NextResponse.json({ tenants, room, property }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}

export async function POST(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { roomId } = params;

  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  try {
    await connect();
    if (!(await findOwnedRoom(roomId, verified.userId))) {
      return NextResponse.json({ err: "Room not found" }, { status: 404 });
    }
    const { name, startDate, endDate } = await request.json();
    const newTenant = new Tenant({
      name,
      startDate,
      endDate,
      room: roomId,
      landlord: verified.userId,
    });
    await newTenant.save();
    return NextResponse.json({ msg: "added" }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}
