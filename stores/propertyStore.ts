import { showToast } from '@/components/common/Toast';
import { Cost } from '@/types/cost';
import { EMPTY_PROPERTY, Property } from '@/types/property';
import { Rent } from '@/types/rent';
import { Room } from '@/types/room';
import { fetchData } from '@/utils/http';
import { Tenant } from '@/types/tenant';
import type { FormEvent } from 'react';
import { create } from 'zustand'

interface RentStats {
  date?:string;
  totalRents?:number;
  pendingRents?:number;
  receivedRents?:number;
  totalCost?:number;
  pendingRentTenants?: { tenant: Tenant; amount: number }[]
}

interface PropertyStatsQuery {
  propertyId?: string;
  selectDate?: string;
}

interface PropertyState {
  rentStats:RentStats,
  properties: Property[];
  curProperty: Property;
  rooms: Room[];
  curRoom: Room;
  setCurRoom:(room:Room)=>void;
  tenants:Tenant[];
  curTenant:Tenant;
  setCurTenant:(tenant:Tenant)=>void;
  fetchTenants:(roomId:string) => Promise<void>;
  rents:Rent[];
  propertiesFetched:boolean;
  fetchProperties: () => Promise<void>;
  costs: Cost[],
  fetchCosts: (propertyId:string) => Promise<void>;
  fetchRents:(tenantId:string | undefined) => Promise<void>;
  fetchPropertyStats: (query:PropertyStatsQuery) => Promise<void>;
  curRent: Rent;
  setCurRent:(rent:Rent) => void;
  showRentForm:boolean;
  setShowRentForm:()=>void;
  handleRentSubmit:(e:FormEvent<HTMLFormElement>) => Promise<void>;
  handleDeleteRent: (ids:{tenantId:string; rentId:string})=> Promise<void>;
}

const usePropertyStore = create<PropertyState>((set, get) => ({
  rentStats:{},
  properties: [],
  curProperty:EMPTY_PROPERTY,
  rooms: [],
  curRoom:{},
  setCurRoom: (room:Room) => {
    set({curRoom: room});
  },
  tenants:[],
  curTenant:{},
  setCurTenant:(tenant:Tenant) => {
    set({curTenant:tenant});
  },

  fetchTenants: async(roomId: string) => {
    const {tenants, err} = await fetchData({url:`/api/rooms/${roomId}/tenants`});
    if (err) {
      showToast(err);
    } else {
      set({tenants});
    }
  },

  rents:[],
  propertiesFetched: false,
  fetchProperties: async () => {
    const {properties,err} = await fetchData({url:'/api/properties'});
    if (err) {
      showToast(err);
    } else {
      set({properties,propertiesFetched:true});
    }
  },

  fetchPropertyStats: async ({propertyId, selectDate}) => {
    const apiUrl = propertyId ? `/api/properties/${propertyId}?date=${selectDate||''}` : `/api/overview?date=${selectDate||''}`;
    const {properties,rooms,tenants,costs,totalRents,receivedRents,pendingRents,pendingRentTenants,totalCost,date} = await fetchData({
      url: apiUrl,
    });
    if (propertyId) {
      set({curProperty:properties[0]});
    }
    set({properties,rooms,tenants,costs});
    set({rentStats:{totalRents,receivedRents,pendingRents,pendingRentTenants,totalCost,date}})
  },

  costs:[],
  fetchCosts: async (propertyId:string) => {
    const {costs, err} = await fetchData({url:`/api/properties/${propertyId}/costs`})
    if (err) {
      showToast(err);
      return;
    }
    set({costs});
  },

  curRent:{},
  setCurRent: (rent:Rent) => {
    set({curRent:rent});
  },
  showRentForm:false,
  setShowRentForm:() => {
    const curShowRentForm = get().showRentForm;
    if (curShowRentForm) {
      set({curRent:{}});
    }
    set({showRentForm:!curShowRentForm});
  },
  fetchRents: async (tenantId) => {
    const { rents, tenant, room, property, err } = await fetchData({
      url: `/api/tenants/${tenantId}/rents`,
    });
    if (err) {
      showToast(err);
    } else {
      set({rents,curTenant:tenant, curProperty:property,curRoom:room});
    }
  },

  handleRentSubmit: async (e) => {
    e.preventDefault();
    const method = get().curRent?._id ? "PUT" : "POST";
    const url = get().curRent?._id
      ? `/api/rents/${get().curRent?._id}`
      : `/api/tenants/${get().curTenant._id}/rents`;
    const { msg, err } = await fetchData({
      url,
      method,
      body: get().curRent,
    });
    showToast(msg || err);
    get().fetchRents(get().curTenant._id);
    get().setShowRentForm();
  },

  handleDeleteRent: async ({tenantId, rentId}) => {
    const { msg, err } = await fetchData({
      url: `/api/rents/${rentId}`,
      method: "DELETE",
    });
    showToast(msg || err);
    get().fetchRents(tenantId);
  }

}))

export default usePropertyStore;