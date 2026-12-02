"use client";

import LinkText from "@/components/common/LinkText";
import LoadingSection from "@/components/common/LoadingSection";
import { fetchData } from "@/utils/http";
import { useEffect, useState } from "react";
import { Tenant } from "@/types/tenant";

export default function TenantsPage() {
  // Starts true because the effect below fetches on mount.
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<Tenant[]>([]);

  useEffect(() => {
    const fetchTenants = async () => {
      const { tenants } = await fetchData({ url: `/api/tenants` });
      if (tenants) {
        setTenants(tenants);
      }
      setLoading(false);
    };
    fetchTenants();
  }, []);

  return (
    <>
      <h1 className="page-title">Tenants Page</h1>
      <LoadingSection loading={loading}>
        <section className="card-container">
          {tenants.map(({ _id, name, deposit }) => (
            <article className="card" key={_id}>
              <LinkText href={`/dashboard/tenants/${_id}`} text={name || ''} />
              <p>Deposit: {deposit}</p>
            </article>
          ))}
        </section>
      </LoadingSection>
    </>
  );
}
