CREATE TABLE "experiences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company" varchar(150) NOT NULL,
	"position" varchar(150) NOT NULL,
	"location" text,
	"description" text,
	"started_on" date NOT NULL,
	"ended_on" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "experiences_date_check" CHECK ("experiences"."ended_on" >= "experiences"."started_on")
);
