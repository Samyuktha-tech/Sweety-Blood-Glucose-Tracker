-- Table: public.users

CREATE TABLE IF NOT EXISTS public.users
(
    id serial NOT NULL,
    name character varying(100) COLLATE pg_catalog."default" NOT NULL,
    email character varying(150) COLLATE pg_catalog."default" NOT NULL,
    password_hash character varying(255) COLLATE pg_catalog."default" NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT users_email_key UNIQUE (email)
)

TABLESPACE pg_default;

-- Table: public.readings

CREATE TABLE IF NOT EXISTS public.readings
(
    id serial NOT NULL,
    user_id integer NOT NULL,
    reading_date date NOT NULL,
    slot character varying(30) COLLATE pg_catalog."default" NOT NULL,
    value integer NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT readings_pkey PRIMARY KEY (id),
    CONSTRAINT unique_daily_slot UNIQUE (user_id, reading_date, slot),
    CONSTRAINT fk_user FOREIGN KEY (user_id)
        REFERENCES public.users (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE,
    CONSTRAINT valid_slot CHECK (slot::text = ANY (ARRAY['morning'::character varying, 'after_breakfast'::character varying, 'after_lunch'::character varying, 'after_dinner'::character varying]::text[])),
    CONSTRAINT valid_value CHECK (value >= 40 AND value <= 600)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.readings
    OWNER to postgres;