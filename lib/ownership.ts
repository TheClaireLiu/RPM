// Ownership lookups for API routes. Each helper returns the document only if it
// belongs to the given user, and null otherwise (including for malformed ids),
// so routes can answer 404 without revealing whether the record exists.
//
// Ownership chain: Property.user -> Room.property -> Tenant.landlord -> Rent.tenant
import { isValidObjectId } from "mongoose";
import Property from "@/models/property";
import Room from "@/models/room";
import Tenant from "@/models/tenant";
import Rent from "@/models/rent";

export const findOwnedProperty = async (propertyId: unknown, userId: string) => {
  if (!isValidObjectId(propertyId)) return null;
  return Property.findOne({ _id: propertyId, user: userId });
};

export const findOwnedRoom = async (roomId: unknown, userId: string) => {
  if (!isValidObjectId(roomId)) return null;
  const room = await Room.findOne({ _id: roomId });
  if (!room) return null;
  const property = await findOwnedProperty(room.property, userId);
  return property ? { room, property } : null;
};

export const findOwnedTenant = async (tenantId: unknown, userId: string) => {
  if (!isValidObjectId(tenantId)) return null;
  return Tenant.findOne({ _id: tenantId, landlord: userId });
};

export const findOwnedRent = async (rentId: unknown, userId: string) => {
  if (!isValidObjectId(rentId)) return null;
  const rent = await Rent.findOne({ _id: rentId });
  if (!rent) return null;
  const tenant = await findOwnedTenant(rent.tenant, userId);
  return tenant ? rent : null;
};
