CREATE TABLE "educations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"institution" varchar(150) NOT NULL,
	"degree" varchar(100),
	"field_of_study" varchar(100),
	"description" text,
	"started_on" date NOT NULL,
	"ended_on" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "educations_date_check" CHECK ("educations"."ended_on" >= "educations"."started_on")
);
