import Room from "@/models/room";
import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/utils/jwt";
import connect from "@/config/db";
import { findOwnedProperty } from "@/lib/ownership";

interface ParamsProps {
  params: Promise<{
    propertyId: string;
  }>;
}

export async function GET(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  try {
    const { propertyId } = params;
    
    const verified = decodeToken(request);
    if (!verified) {
      return NextResponse.json({ err: "Not Login" }, { status: 401 });
    }

    await connect();

    const property = await findOwnedProperty(propertyId, verified.userId);
    if (!property) {
      return NextResponse.json({ err: "Property not found" }, { status: 404 });
    }
    const rooms = await Room.find({ property: propertyId });
    
    return NextResponse.json({ property,rooms }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}

export async function POST(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { propertyId } = params;

  const verified = decodeToken(request);

  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  await connect();

  if (!(await findOwnedProperty(propertyId, verified.userId))) {
    return NextResponse.json({ err: "Property not found" }, { status: 404 });
  }

  const { name,tp } = await request.json();
  const newRoom = new Room({ name, tp, property: propertyId });
  await newRoom.save();

  return NextResponse.json({ msg: "added" }, { status: 200 });
}
