import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  timestamp,
  decimal,
  boolean,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  allowContextFetch: boolean("allow_context_fetch").default(true).notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

// booking
export const bookingStatus = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "cancelled",
]);

export const bookings = pgTable("bookings", {
    id: text("id").primaryKey(),
  userId: text("user_id")
    .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" })
    .notNull(),
  fullName: varchar("full_name", { length: 255 }),
  email: varchar("email", { length: 255 }),
  phoneNumber: varchar("phone_number", { length: 30 }).notNull(),
  checkInDate: timestamp("check_in_date", { withTimezone: true }).notNull(),
  checkOutDate: timestamp("check_out_date", { withTimezone: true }).notNull(),
  adults: integer("adults").default(1).notNull(),
  children: integer("children").default(0).notNull(),
  specialRequest: text("special_request"),
  status: bookingStatus("status").default("confirmed").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
// Rooms included in a booking
export const bookingRooms = pgTable("booking_rooms", {
   id: text("id").primaryKey(),
  bookingId: text("booking_id")
    .references(() => bookings.id, { onDelete: "cascade" })
    .notNull(),
  roomId: text("room_id")
    .references(() => rooms.id, { onDelete: "restrict" })
    .notNull(),
  pricePerNight: integer("price_per_night").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hotels = pgTable("hotels", {
  id: text("id").primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),

  description: text("description"),

  address: text("address").notNull(),

  city: varchar("city", { length: 100 }).notNull(),

  state: varchar("state", { length: 100 }),

  country: varchar("country", { length: 100 }).notNull(),

  postalCode: varchar("postal_code", { length: 20 }),

  phone: varchar("phone", { length: 30 }).notNull(),

  email: varchar("email", { length: 255 }),

  website: varchar("website", { length: 255 }),

  image: text("image"),

  rating: decimal("rating", {
    precision: 2,
    scale: 1,
  }),

  totalRooms: integer("total_rooms").notNull(),

  checkInTime: varchar("check_in_time", {
    length: 10,
  }).notNull(),

  checkOutTime: varchar("check_out_time", {
    length: 10,
  }).notNull(),

  hasWifi: boolean("has_wifi").default(true),

  hasParking: boolean("has_parking").default(false),

  hasRestaurant: boolean("has_restaurant").default(false),

  hasPool: boolean("has_pool").default(false),

  hasGym: boolean("has_gym").default(false),

  hasAirportShuttle: boolean("has_airport_shuttle").default(false),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const roomTypeEnum = pgEnum("room_type", [
  "single",
  "double",
  "twin",
  "queen",
  "king",
  "standard",
  "deluxe",
  "superior",
  "executive",
  "junior_suite",
  "suite",
  "family",
  "presidential_suite",
  "accessible",
  "studio",
  "villa",
  "bungalow",
  "penthouse",
]);

export const rooms = pgTable("rooms", {
  id: text("id").primaryKey(),

  hotelId: text("hotel_id")
    .references(() => hotels.id, {
      onDelete: "cascade",
    })
    .notNull(),

  roomNumber: varchar("room_number", {
    length: 20,
  }).notNull(),

  type: roomTypeEnum("type").notNull(),

  description: text("description"),

  floor: integer("floor"),

  beds: integer("beds").notNull(),

  maxGuests: integer("max_guests").notNull(),

  bathrooms: integer("bathrooms").default(1),

  sizeSqm: integer("size_sqm"),

  pricePerNight: decimal("price_per_night", {
    precision: 10,
    scale: 2,
  }).notNull(),

  available: boolean("available").default(true),

  smokingAllowed: boolean("smoking_allowed").default(false),

  hasBalcony: boolean("has_balcony").default(false),

  hasSeaView: boolean("has_sea_view").default(false),

  hasAirConditioning: boolean("has_air_conditioning").default(true),

  hasTv: boolean("has_tv").default(true),

  hasMiniBar: boolean("has_mini_bar").default(false),

  hasWifi: boolean("has_wifi").default(true),

  image: text("image"),
});

// message and conversation
export const conversationStatusEnum = pgEnum("conversation_status", [
  "active",
  "disable",
  "end",
]);

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  agentId: text("agent_id"),
  customerId: text("customer_id"),
  title: varchar("title", { length: 255 }),
  status: conversationStatusEnum("status").default("active").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
});

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id")
    .notNull()
    .references(() => conversations.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  role: varchar("role", { length: 50 }).notNull(),
  content: text("content").notNull(),
  metadata: text("metadata"),
  toolCalls: text("tool_calls"),
  toolResults: text("tool_results"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const conversationsRelations = relations(
  conversations,
  ({ many, one }) => ({
    messages: many(messages),
    user: one(user, {
      fields: [conversations.userId],
      references: [user.id],
    }),
  }),
);

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export type NewConversation = typeof conversations.$inferInsert;
export type Conversation = typeof conversations.$inferSelect;

export type NewMessage = typeof messages.$inferInsert;
export type Message = typeof messages.$inferSelect;

export const schema = {
  user,
  session,
  account,
  verification,
  hotels,
  rooms,
  bookings,
  conversations,
  messages,
  conversationsRelations,
  messagesRelations,
  userRelations,
  sessionRelations,
  accountRelations,
};

export const authSchema = {
  user,
  session,
  account,
  verification,
  userRelations,
  sessionRelations,
  accountRelations,
};
