"use client";

import RentCards from "@/components/dashboard/RentCards";

export default function Dashboard() {
  return (
    <>
      <h1 className="page-title">Dashboard</h1>

      <RentCards propertyId={""} />
      {/* <Map /> */}
    </>
  );
}
