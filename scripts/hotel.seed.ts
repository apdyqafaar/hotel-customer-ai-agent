
import { nanoid } from "nanoid";
import { db } from "@/db";
import { hotels, rooms } from "@/db/schema";
import { generateId } from "@/lib/helpers/generate-unique-id";

async function seed() {
  const hotelId = nanoid();

  await db.insert(hotels).values({
    id: hotelId,
    name: "Dollo Hotel",
    description:
      "Dollo Hotel offers modern accommodation with comfortable rooms, exceptional hospitality, free Wi-Fi, a restaurant, airport shuttle, and 24/7 customer support.",
    address: "Airport Road",
    city: "Jijiga",
    state: "Somali Regional State",
    country: "Ethiopia",
    postalCode: "1000",
    phone: "+251911234567",
    email: "info@dollohotel.com",
    website: "https://dollohotel.com",
    image: "/images/hotel.jpg",
    rating: "4.7",
    totalRooms: 30,
    checkInTime: "14:00",
    checkOutTime: "12:00",
    hasWifi: true,
    hasParking: true,
    hasRestaurant: true,
    hasPool: true,
    hasGym: true,
    hasAirportShuttle: true,
  });
 console.log("Hotel data was saved")
  const roomTypes = [
    "standard",
    "deluxe",
    "superior",
    "executive",
    "family",
    "suite",
  ] as const;

  const roomData = Array.from({ length: 30 }, (_, index) => {
    const roomNumber = `${100 + index}`;

    const type =
      roomTypes[Math.floor(Math.random() * roomTypes.length)];

    const prices = {
      standard: "60.00",
      deluxe: "85.00",
      superior: "110.00",
      executive: "140.00",
      family: "170.00",
      suite: "220.00",
    };

    return {
      id: generateId("room"),
      hotelId,
      roomNumber,
      type,
      description: `${type[0].toUpperCase()}${type.slice(
        1
      )} room with modern amenities and complimentary Wi-Fi.`,

      floor: Math.floor(index / 10) + 1,

      beds:
        type === "family"
          ? 3
          : type === "suite"
          ? 2
          : 1,

      maxGuests:
        type === "family"
          ? 5
          : type === "suite"
          ? 4
          : 2,

      bathrooms: 1,

      sizeSqm:
        type === "suite"
          ? 55
          : type === "family"
          ? 45
          : type === "executive"
          ? 38
          : type === "superior"
          ? 34
          : type === "deluxe"
          ? 30
          : 24,

      pricePerNight: prices[type],

      available: true,

      smokingAllowed: false,

      hasBalcony:
        type === "suite" ||
        type === "executive" ||
        Math.random() > 0.7,

      hasSeaView: false,

      hasAirConditioning: true,

      hasTv: true,

      hasMiniBar:
        type === "suite" ||
        type === "executive" ||
        type === "deluxe",

      hasWifi: true,

      image: `images/rooms/${type}.jpg`,
    };
  });

  await db.insert(rooms).values(roomData);

  console.log("✅ Hotel seeded");
  console.log("✅ 30 rooms seeded");
}

seed().catch(console.error);
