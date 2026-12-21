CREATE TABLE "certifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"issuer" varchar(200) NOT NULL,
	"issued_on" date NOT NULL,
	"expires_on" date,
	"credential_url" text,
	"credential_file" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "certifications_date_check" CHECK ("certifications"."expires_on" >= "certifications"."issued_on")
);
