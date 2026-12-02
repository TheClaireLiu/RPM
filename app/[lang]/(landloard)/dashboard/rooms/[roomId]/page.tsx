"use client";
import { useState, useEffect, use } from "react";
import { fetchData } from "@/utils/http";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import { showToast } from "@/components/common/Toast";
import TenantList from "@/components/tenant/TenantList";
import useAppStore from "@/stores/appStore";
import LinkText from "@/components/common/LinkText";
import FormBackdrop from "@/components/common/form/FormBackdrop";
import { Tenant } from "@/types/tenant";
import { Room } from "@/types/room";
import { Property } from "@/types/property";

export default function RoomPage(props: { params: Promise<{ roomId: string }> }) {
  const params = use(props.params);
  const {t} = useAppStore();
  const { roomId } = params;
  // Starts true because the effect below fetches on mount.
  const [loading, setLoading] = useState(true);
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [room, setRoom] = useState<Room>({});
  const [property, setProperty] = useState<Partial<Property>>({});

  // Bumped by handlers to refetch the tenant list.
  const [reloadKey, setReloadKey] = useState(0);

  const fetchTenants = () => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  const [tenant, setTenant] = useState<Tenant>({});
  const tenantFields: { field: "name" | "deposit" | "startDate" | "endDate"; inputType: string; placeholder: string }[] = [
    { field: "name", inputType: "text", placeholder: "dashboard.Name" },
    { field: "deposit", inputType: "number", placeholder: "dashboard.Deposit" },
    { field: "startDate", inputType: "date", placeholder: "dashboard.StartDate" },
    { field: "endDate", inputType: "date", placeholder: "dashboard.EndDate" },
  ];

  const handleTenantClick = (tenant:Tenant) => {
    setTenant(tenant);
    setShowTenantForm(true);
  }

  const handleSubmit = async () => {
    const method = tenant?._id ? "PUT" : "POST";
    const url = tenant?._id
      ? `/api/tenants/${tenant?._id}`
      : `/api/rooms/${roomId}/tenants`;
    const { msg, err } = await fetchData({
      url,
      method,
      body: tenant,
    });
    if (err) {
      showToast(err);
    } else {
      showToast(msg);
      fetchTenants();
      setTenant({});
    }
  };

  const setCurrentTenant = async (tenant:Tenant) => {
    const {err, msg} = await fetchData({url:`/api/tenants/${tenant._id}`,body:{...tenant,isCurrent:true}, method:'PUT'});
    showToast(err || msg);
    fetchTenants();
  }

  useEffect(() => {
    const loadTenants = async () => {
      const { tenants, room, property, err } = await fetchData({
        url: `/api/rooms/${roomId}/tenants`,
      });
      if (err) {
        showToast(err);
      } else {
        setTenants(tenants);
        setRoom(room);
        setProperty(property);
      }
      setLoading(false);
    };
    loadTenants();
  }, [roomId, reloadKey]);

  return (
    <>
      <LinkText
        href={`/dashboard/properties/${property?._id}`}
        className="page-title"
        text={`${t('home.Property')}: ${property?.name}`}
      />
      <div className="flex justify-between">
        <h1 className="page-title">{t('home.Room')}: {room?.name}</h1>
        <Button tl={t('dashboard.Add')} handleClick={()=>setShowTenantForm(true)} />
      </div>

      {showTenantForm &&
      <FormBackdrop>
      <section className="form-container">
        {tenantFields.map(({ field, inputType, placeholder }) => (
          <Input
            key={field}
            type={inputType}
            placeholder={t(placeholder)}
            value={tenant[field] || ""}
            onChange={(e) => setTenant({ ...tenant, [field]: e.target.value })}
          />
        ))}
        <div className="flex justify-between">
          <Button
            tl={`${tenant?._id ? t("dashboard.Update") : t("dashboard.Add")}`}
            handleClick={handleSubmit}
          />
          <Button tl={t('dashboard.Cancel')} handleClick={()=>{setShowTenantForm(false);setTenant({});}} tp="danger" />
        </div>
      </section>
      </FormBackdrop>
      }

      <TenantList
        loading={loading}
        tenants={tenants}
        onEditClick={handleTenantClick}
        setCurrentTenant={setCurrentTenant}
      />
    </>
  );
}
