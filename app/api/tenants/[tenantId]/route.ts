import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/utils/jwt";
import Tenant from "@/models/tenant";
import connect from "@/config/db";
import { findOwnedTenant } from "@/lib/ownership";

interface ParamsProps {
  params: Promise<{
    tenantId: string;
  }>;
}

export async function GET(request: NextRequest, props: ParamsProps) {
  const { tenantId } = await props.params;

  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  try {
    await connect();
    const tenant = await findOwnedTenant(tenantId, verified.userId);
    if (!tenant) {
      return NextResponse.json({ err: "Tenant not found" }, { status: 404 });
    }
    return NextResponse.json({ tenant }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, props: ParamsProps) {
  const params = await props.params;
  const { tenantId } = params;

  const verified = decodeToken(request);
  if (!verified) {
    return NextResponse.json({ err: "Not Login" }, { status: 401 });
  }

  try {
    await connect();

    const { name, startDate, endDate, deposit, isCurrent } = await request.json();
    // Only the landlord who owns this tenant can update it.
    const tenant = await findOwnedTenant(tenantId, verified.userId);
    if (!tenant) {
      return NextResponse.json({ err: "Tenant not found" }, { status: 404 });
    }

    await Tenant.updateOne({isCurrent:true, room: tenant.room, landlord: verified.userId}, {$set:{isCurrent: false}});

    //update tenant
    tenant.name = name;
    tenant.deposit = deposit;
    tenant.startDate = startDate;
    tenant.endDate = endDate;
    tenant.isCurrent = isCurrent;
    await tenant.save();
    return NextResponse.json({ msg: "updated" }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ err }, { status: 500 });
  }
}
