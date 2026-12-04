// "use server";
// import { differenceInCalendarDays } from "date-fns";
// import { revalidatePath } from "next/cache";
// import { auth, signIn, signOut } from "./auth";
// import supabase from "./supabase";
// import { getBookings, getCabin, getSettings } from "./data-service";
// import { redirect } from "next/navigation";

// const MAX_TIME_ZONE_OFFSET_MS = 14 * 60 * 60 * 1000;

// function parseDate(value) {
//   if (!(value instanceof Date) && typeof value !== "string") return null;

//   const date = value instanceof Date ? new Date(value) : new Date(value);
//   return Number.isNaN(date.getTime()) ? null : date;
// }

// export async function createBooking(bookingData, formData) {
//   const session = await auth();
//   if (!session?.user?.guestId) throw new Error("You must be logged in");

//   const cabinId = Number(bookingData?.cabinId);
//   const startDate = parseDate(bookingData?.startDate);
//   const endDate = parseDate(bookingData?.endDate);
//   if (!Number.isSafeInteger(cabinId) || cabinId < 1) {
//     throw new Error("Please select a valid cabin");
//   }
//   if (!startDate || !endDate || startDate.getTime() >= endDate.getTime()) {
//     throw new Error("Please select valid reservation dates");
//   }
//   const earliestBookableTime = Date.now() - MAX_TIME_ZONE_OFFSET_MS;
//   if (startDate.getTime() < earliestBookableTime) {
//     throw new Error("Reservation dates cannot be in the past");
//   }

//   const numNights = differenceInCalendarDays(endDate, startDate);
//   if (!Number.isInteger(numNights) || numNights < 1) {
//     throw new Error("Please select valid reservation dates");
//   }

//   const numGuestsValue = formData.get("numGuests");
//   const observationsValue = formData.get("observations");
//   const numGuests = Number(numGuestsValue);
//   if (
//     typeof numGuestsValue !== "string" ||
//     !Number.isInteger(numGuests) ||
//     numGuests < 1
//   ) {
//     throw new Error("Please select a valid number of guests");
//   }
//   if (typeof observationsValue !== "string") {
//     throw new Error("Please provide valid reservation notes");
//   }

//   const [cabin, settings] = await Promise.all([
//     getCabin(cabinId),
//     getSettings(),
//   ]);
//   if (numGuests > cabin.maxCapacity) {
//     throw new Error("Guest count exceeds cabin capacity");
//   }
//   if (
//     numNights < settings.minBookingLength ||
//     numNights > settings.maxBookingLength
//   ) {
//     throw new Error("Stay length is outside the allowed booking limits");
//   }

//   const { data: conflictingBookings, error: availabilityError } =
//     await supabase
//       .from("bookings")
//       .select("id")
//       .eq("cabinId", cabinId)
//       .lte("startDate", endDate.toISOString())
//       .gte("endDate", startDate.toISOString())
//       .limit(1);

//   if (availabilityError) {
//     console.error(availabilityError);
//     throw new Error("Cabin availability could not be checked");
//   }
//   if (!conflictingBookings) {
//     throw new Error("Cabin availability could not be checked");
//   }
//   if (conflictingBookings?.length > 0) {
//     throw new Error("Those dates are no longer available");
//   }

//   const cabinPrice = numNights * (cabin.regularPrice - cabin.discount);
//   if (!Number.isFinite(cabinPrice) || cabinPrice < 0) {
//     throw new Error("Cabin price is invalid");
//   }

//   const newBooking = {
//     cabinId,
//     startDate,
//     endDate,
//     numNights,
//     guestId: session.user.guestId,
//     numGuests,
//     observations: observationsValue.slice(0, 1000),
//     extraPrice: 0,
//     totalPrice: cabinPrice,
//     isPaid: false,
//     hasBreakfast: false,
//     status: "unconfirmed",
//   };

//   const { data, error } = await supabase.from("bookings").insert([newBooking]);

//   if (error?.code === "23P01") {
//     throw new Error("Those dates are no longer available");
//   }
//   if (error) {
//     console.error(error);
//     throw new Error("Booking could not be created");
//   }

//   revalidatePath(`/cabins/${cabinId}`);
//   redirect("/cabins/thankyou");
// }

// export async function UpdateGuest(formData) {
//   const session = await auth();
//   if (!session) throw new Error("You must be logged in");
//   const nationalID = formData.get("nationalID");

//   const [nationality, countryFlag] = formData.get("nationality").split("%");

//   const regex = /^[a-zA-Z0-9]{6,12}$/.test(nationalID);
//   if (!regex) throw new Error("Please Provide a valid national ID");

//   const updateData = { nationality, countryFlag, nationalID };
//   const { data, error } = await supabase
//     .from("guests")
//     .update(updateData)
//     .eq("id", session.user.guestId);

//   if (error) {
//     throw new Error("Guest could not be updated");
//   }
//   revalidatePath("/account/profile");
// }

// export async function deleteBooking(bookingId) {
//   const session = await auth();
//   if (!session) throw new Error("You must be logged in");

//   const guestBookings = await getBookings(session.user.guestId);
//   const guestBookingIds = guestBookings.map((booking) => booking.id);

//   if (!guestBookingIds.includes(bookingId)) {
//     throw new Error("You are not allow to delete this booking");
//   }

//   const { error } = await supabase
//     .from("bookings")
//     .delete()
//     .eq("id", bookingId);

//   if (error) {
//     console.error(error);
//     throw new Error("Booking could not be deleted");
//   }
//   revalidatePath("/account/reservations");
// }
// export async function updateBooking(formData) {
//   const bookingId = Number(formData.get("bookingId"));
//   //1) Auhtentication
//   const session = await auth();
//   if (!session) throw new Error("You must be logged in");
//   //2) Authrization
//   const guestBookings = await getBookings(session.user.guestId);
//   const guestBookingIds = guestBookings.map((booking) => booking.id);

//   if (!guestBookingIds.includes(bookingId)) {
//     throw new Error("You are not allow to update this booking");
//   }
//   //3) Building update Data
//   const updateData = {
//     numGuests: Number(formData.get("numGuests")),
//     observations: formData.get("observations").slice(0, 1000),
//   };
//   //4) Mutation
//   const { error } = await supabase
//     .from("bookings")
//     .update(updateData)
//     .eq("id", bookingId)
//     .select()
//     .single();
//   //5)Error Handling
//   if (error) throw new Error("Booking couldn't be updated");

//   //6) Revalidation
//   revalidatePath(`/account/reservations/edit/${bookingId}`);
//   revalidatePath("/account/reservations");

//   //6) Redirecting
//   redirect("/account/reservations");
// }
// export async function signInAction() {
//   await signIn("google", { redirectTo: "/account" });
// }
// export async function signOutAction() {
//   await signOut({ redirectTo: "/" });
// }
"use server";

import { differenceInCalendarDays } from "date-fns";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "./auth";
import supabase from "./supabase";
import { getCabin, getSettings } from "./data-service";

const MAX_TIME_ZONE_OFFSET_MS = 14 * 60 * 60 * 1000;

function parseDate(value) {
  if (!(value instanceof Date) && typeof value !== "string") return null;
  const date = value instanceof Date ? new Date(value) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function createBooking(bookingData, formData) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  const cabinId = Number(bookingData?.cabinId);
  const startDate = parseDate(bookingData?.startDate);
  const endDate = parseDate(bookingData?.endDate);

  if (!Number.isSafeInteger(cabinId) || cabinId < 1) {
    throw new Error("Please select a valid cabin");
  }
  if (!startDate || !endDate || startDate.getTime() >= endDate.getTime()) {
    throw new Error("Please select valid reservation dates");
  }

  const earliestBookableTime = Date.now() - MAX_TIME_ZONE_OFFSET_MS;
  if (startDate.getTime() < earliestBookableTime) {
    throw new Error("Reservation dates cannot be in the past");
  }

  const numNights = differenceInCalendarDays(endDate, startDate);
  if (!Number.isInteger(numNights) || numNights < 1) {
    throw new Error("Please select valid reservation dates");
  }

  const numGuestsValue = formData.get("numGuests");
  const observationsValue = formData.get("observations") ?? "";
  const numGuests = Number(numGuestsValue);

  if (!Number.isInteger(numGuests) || numGuests < 1) {
    throw new Error("Please select a valid number of guests");
  }
  if (typeof observationsValue !== "string") {
    throw new Error("Please provide valid reservation notes");
  }

  const [cabin, settings] = await Promise.all([
    getCabin(cabinId),
    getSettings(),
  ]);

  if (!cabin) throw new Error("Cabin not found");

  if (numGuests > cabin.maxCapacity) {
    throw new Error("Guest count exceeds cabin capacity");
  }
  if (
    numNights < settings.minBookingLength ||
    numNights > settings.maxBookingLength
  ) {
    throw new Error("Stay length is outside the allowed booking limits");
  }

  // Strict inequality avoids false conflicts on arrival/departure dates
  const { data: conflictingBookings, error: availabilityError } = await supabase
    .from("bookings")
    .select("id")
    .eq("cabinId", cabinId)
    .lt("startDate", endDate.toISOString())
    .gt("endDate", startDate.toISOString())
    .limit(1);

  if (availabilityError || !conflictingBookings) {
    console.error(availabilityError);
    throw new Error("Cabin availability could not be checked");
  }
  if (conflictingBookings.length > 0) {
    return {
      error: "Those dates are no longer available. Please choose another date range.",
    };
  }

  const cabinPrice = numNights * (cabin.regularPrice - cabin.discount);
  if (!Number.isFinite(cabinPrice) || cabinPrice < 0) {
    throw new Error("Cabin price is invalid");
  }

  const newBooking = {
    cabinId,
    startDate,
    endDate,
    numNights,
    guestId: session.user.guestId,
    numGuests,
    observations: observationsValue.slice(0, 1000),
    cabinPrice,
    extrasPrice: 0,
    totalPrice: cabinPrice,
    isPaid: false,
    hasBreakfast: false,
    status: "unconfirmed",
  };

  const { error } = await supabase.from("bookings").insert([newBooking]);

  if (error?.code === "23P01") {
    return {
      error: "Those dates are no longer available. Please choose another date range.",
    };
  }
  if (error) {
    console.error(error);
    throw new Error("Booking could not be created");
  }

  revalidatePath(`/cabins/${cabinId}`);
  redirect("/cabins/thankyou");
}

export async function UpdateGuest(formData) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  const nationalID = formData.get("nationalID");
  const rawNationality = formData.get("nationality");

  if (typeof rawNationality !== "string" || !rawNationality.includes("%")) {
    throw new Error("Please select a valid nationality");
  }

  const [nationality, countryFlag] = rawNationality.split("%");

  if (
    typeof nationalID !== "string" ||
    !/^[a-zA-Z0-9]{6,12}$/.test(nationalID)
  ) {
    throw new Error(
      "Please provide a valid national ID (6-12 alphanumeric characters)",
    );
  }

  const { error } = await supabase
    .from("guests")
    .update({ nationality, countryFlag, nationalID })
    .eq("id", session.user.guestId);

  if (error) {
    console.error(error);
    throw new Error("Guest could not be updated");
  }

  revalidatePath("/account/profile");
}

export async function deleteBooking(bookingId) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  const id = Number(bookingId);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("Invalid booking ID");
  }

  // Enforce ownership directly in the SQL statement
  const { error, count } = await supabase
    .from("bookings")
    .delete({ count: "exact" })
    .eq("id", id)
    .eq("guestId", session.user.guestId);

  if (error) {
    console.error(error);
    throw new Error("Booking could not be deleted");
  }

  if (count === 0) {
    throw new Error(
      "You are not allowed to delete this booking or it does not exist",
    );
  }

  revalidatePath("/account/reservations");
}

export async function updateBooking(formData) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  const bookingId = Number(formData.get("bookingId"));
  const numGuests = Number(formData.get("numGuests"));
  const rawObservations = formData.get("observations") ?? "";

  if (!Number.isSafeInteger(bookingId) || bookingId < 1) {
    throw new Error("Invalid booking ID");
  }
  if (!Number.isInteger(numGuests) || numGuests < 1) {
    throw new Error("Please select a valid number of guests");
  }
  if (typeof rawObservations !== "string") {
    throw new Error("Invalid reservation observations");
  }

  // Fetch the booking to verify ownership and cabin capacity
  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("id, guestId, cabins(maxCapacity)")
    .eq("id", bookingId)
    .single();

  if (fetchError || !booking) {
    throw new Error("Booking not found");
  }
  if (booking.guestId !== session.user.guestId) {
    throw new Error("You are not allowed to update this booking");
  }
  if (numGuests > booking.cabins.maxCapacity) {
    throw new Error("Guest count exceeds cabin capacity");
  }

  const updateData = {
    numGuests,
    observations: rawObservations.slice(0, 1000),
  };

  const { error: updateError } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId);

  if (updateError) {
    console.error(updateError);
    throw new Error("Booking could not be updated");
  }

  revalidatePath(`/account/reservations/edit/${bookingId}`);
  revalidatePath("/account/reservations");
  redirect("/account/reservations");
}

export async function signInAction() {
  await signIn("google", { redirectTo: "/account" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
