import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/utils/jwt";
import Rent from "@/models/rent";
import connect from "@/config/db";
import { findOwnedRent } from "@/lib/ownership";

interface ParamsProps {
  params: Promise<{
    rentId: string;
  }>;
}

export async function PUT(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const {rentId} = params;

  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  if (!rentId) {
    return NextResponse.json({ err: "Rent Id is required" }, { status: 400 });
  }

  try {
    await connect();
    const foundRent = await findOwnedRent(rentId, verified.userId);
    if (!foundRent) {
      return NextResponse.json({ err: "Rent not found" }, { status: 404 });
    }

    const {status} = await request.json();
    foundRent.status = status;
    await foundRent.save();
    
    return NextResponse.json({ msg: "updated" }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const {rentId} = params;

  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  if (!rentId) {
    return NextResponse.json({ err: "Rent Id is required" }, { status: 400 });
  }

  try {
    await connect();
    const foundRent = await findOwnedRent(rentId, verified.userId);
    if (!foundRent) {
      return NextResponse.json({ err: "Rent not found" }, { status: 404 });
    }

    await Rent.deleteOne({ _id: rentId });
    return NextResponse.json({ msg: "deleted" }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}