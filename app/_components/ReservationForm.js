// "use client";

// import Image from "next/image";
// import { differenceInCalendarDays } from "date-fns";
// import { useReservation } from "./ReservationContext";
// import { createBooking } from "../_lib/actions";
// import SubmitButton from "./SubmitButton";
// import { isRangeBooked } from "../_lib/reservation";

// function ReservationForm({ cabin, settings, bookedDates, user }) {
//   const { range } = useReservation();
//   const { maxCapacity, id } = cabin;
//   const hasCompleteRange =
//     range?.from instanceof Date &&
//     range?.to instanceof Date &&
//     Number.isFinite(range.from.getTime()) &&
//     Number.isFinite(range.to.getTime());
//   const numNights = hasCompleteRange
//     ? differenceInCalendarDays(range.to, range.from)
//     : 0;
//   const rangeIsBooked = hasCompleteRange && isRangeBooked(range, bookedDates);
//   const stayLengthIsValid =
//     numNights >= settings.minBookingLength &&
//     numNights <= settings.maxBookingLength;
//   const canReserve =
//     hasCompleteRange && !rangeIsBooked && stayLengthIsValid;
//   const bookingData = {
//     startDate: canReserve ? range.from : undefined,
//     endDate: canReserve ? range.to : undefined,
//     cabinId: id,
//   };
//   const createBookingWithData = createBooking.bind(null, bookingData);
//   const displayName = user.name || "Guest";

//   return (
//     <div className="scale-[1.01]">
//       <div className="bg-primary-800 text-primary-300 px-16 py-2 flex justify-between items-center">
//         <div className="flex gap-4 items-center">
//           {user.image ? (
//             <Image
//               className="h-8 w-8 rounded-full"
//               src={user.image}
//               width={32}
//               height={32}
//               alt={displayName}
//             />
//           ) : (
//             <span
//               aria-hidden="true"
//               className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold"
//             >
//               {displayName.charAt(0).toUpperCase()}
//             </span>
//           )}
//           <p>{displayName}</p>
//         </div>
//       </div>
//       <form
//         action={createBookingWithData}
//         className="bg-primary-900 py-10 px-16 text-lg flex gap-5 flex-col"
//       >
//         <div className="space-y-2">
//           <label htmlFor="numGuests">How many guests?</label>
//           <select
//             name="numGuests"
//             id="numGuests"
//             className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
//             required
//           >
//             <option value="" key="">
//               Select number of guests...
//             </option>
//             {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((x) => (
//               <option value={x} key={x}>
//                 {x} {x === 1 ? "guest" : "guests"}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="space-y-2">
//           <label htmlFor="observations">
//             Anything we should know about your stay?
//           </label>
//           <textarea
//             name="observations"
//             id="observations"
//             className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
//             placeholder="Any pets, allergies, special requirements, etc.?"
//           />
//         </div>

//         <div className="flex justify-end items-center gap-6">
//           {!hasCompleteRange ? (
//             <p className="text-primary-300 text-base">
//               Start by selecting dates
//             </p>
//           ) : rangeIsBooked ? (
//             <p className="text-primary-300 text-base">
//               Those dates are no longer available. Please choose different dates.
//             </p>
//           ) : !stayLengthIsValid ? (
//             <p className="text-primary-300 text-base">
//               Select dates within the allowed stay length.
//             </p>
//           ) : (
//             <SubmitButton pendingLabel="Reserving...">
//               Reserve now{" "}
//             </SubmitButton>
//           )}
//         </div>
//       </form>
//     </div>
//   );
// }

// export default ReservationForm;
"use client";

import { differenceInDays } from "date-fns";
import { useEffect, useState } from "react";
import { useReservation } from "./ReservationContext";
import { createBooking } from "../_lib/actions";
import SubmitButton from "./SubmitButton";

function ReservationForm({ cabin, user }) {
  const { range, resetRange } = useReservation();
  const [error, setError] = useState("");
  const { maxCapacity, regularPrice, discount, id } = cabin;

  const startDate = range.from;
  const endDate = range.to;

  useEffect(() => {
    setError("");
  }, [startDate, endDate]);

  const numNights = differenceInDays(endDate, startDate);
  const cabinPrice = numNights * (regularPrice - discount);

  const bookingData = {
    startDate,
    endDate,
    numNights,
    cabinPrice,
    cabinId: id,
  };

  const createBookingWithData = createBooking.bind(null, bookingData);

  return (
    <div className="scale-[1.01]">
      <div className="bg-primary-800 text-primary-300 px-16 py-2 flex justify-between items-center">
        <p>Logged in as</p>

        <div className="flex gap-4 items-center">
          <img
            // Important to display google profile images
            referrerPolicy="no-referrer"
            className="h-8 rounded-full"
            src={user.image}
            alt={user.name}
          />
          <p>{user.name}</p>
        </div>
      </div>

      <form
        // action={createBookingWithData}
        action={async (formData) => {
          const result = await createBookingWithData(formData);
          if (result?.error) {
            setError(result.error);
            return;
          }
          resetRange();
        }}
        className="bg-primary-900 py-10 px-16 text-lg flex gap-5 flex-col"
      >
        {error && (
          <p role="alert" className="text-red-300">
            {error}
          </p>
        )}
        <div className="space-y-2">
          <label htmlFor="numGuests">How many guests?</label>
          <select
            name="numGuests"
            id="numGuests"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            required
          >
            <option value="" key="">
              Select number of guests...
            </option>
            {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((x) => (
              <option value={x} key={x}>
                {x} {x === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="observations">
            Anything we should know about your stay?
          </label>
          <textarea
            name="observations"
            id="observations"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            placeholder="Any pets, allergies, special requirements, etc.?"
          />
        </div>

        <div className="flex justify-end items-center gap-6">
          {!(startDate && endDate) ? (
            <p className="text-primary-300 text-base">
              Start by selecting dates
            </p>
          ) : (
            <SubmitButton pendingLabel="Reserving...">Reserve now</SubmitButton>
          )}
        </div>
      </form>
    </div>
  );
}

export default ReservationForm;
