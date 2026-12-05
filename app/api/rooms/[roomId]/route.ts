import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/utils/jwt";
import { findOwnedRoom } from "@/lib/ownership";
import connect from "@/config/db";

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
    return NextResponse.json({ room: owned.room }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { roomId } = params;
  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  try {
    await connect();
    const {name,tp} = await request.json();
    const owned = await findOwnedRoom(roomId, verified.userId);
    if (!owned) {
      return NextResponse.json({ err: "Room not found" }, { status: 404 });
    }
    const { room } = owned;
    room.name = name;
    room.tp = tp;
    await room.save();
    return NextResponse.json({ msg: "updated" }, { status: 200});
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}
