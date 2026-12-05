import { NextRequest, NextResponse } from "next/server";
import { OK, UNAUTHORIZED } from "@/constants/httpStatus";
import connect from "@/config/db";
import { decodeToken } from "@/utils/jwt";
import { findOwnedProperty } from "@/lib/ownership";
import {getStats} from "@/services/stats";

interface ParamsProps {
  params: Promise<{
    propertyId: string;
  }>;
}

export async function GET(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { propertyId } = params;
  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: UNAUTHORIZED });
  }
  try {
    await connect();
    if (!(await findOwnedProperty(propertyId, verified.userId))) {
      return NextResponse.json({ err: "Property not found" }, { status: 404 });
    }
    const date = request.nextUrl.searchParams.get("date") ||'';
    const stats = await getStats({ date, propertyId });

    return NextResponse.json(stats, { status: OK });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { propertyId } = params;
  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  try {
    await connect();
    const { name, ptype } = await request.json();
    const property = await findOwnedProperty(propertyId, verified.userId);
    if (!property) {
      return NextResponse.json({ err: "Property not found" }, { status: 404 });
    }
    property.name = name;
    property.ptype = ptype;
    await property.save();
    return NextResponse.json({ msg: "updated" }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}
