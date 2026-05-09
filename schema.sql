-- ═══════════════════════════════════════════════════════════════════
-- Smart Task Manager — Database Schema
-- PostgreSQL 18.3
-- ═══════════════════════════════════════════════════════════════════

-- Users Table
CREATE TABLE public.users (
    id       integer                NOT NULL DEFAULT nextval('users_id_seq'::regclass),
    username character varying(80)  NOT NULL,
    email    character varying(120) NOT NULL,
    password character varying(128) NOT NULL
);

ALTER TABLE ONLY public.users ADD CONSTRAINT users_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.users ADD CONSTRAINT users_username_key UNIQUE (username);
ALTER TABLE ONLY public.users ADD CONSTRAINT users_email_key UNIQUE (email);


-- Tasks Table
CREATE TABLE public.tasks (
    id           integer                     NOT NULL DEFAULT nextval('tasks_id_seq'::regclass),
    title        character varying(150)      NOT NULL,
    description  text,
    priority     character varying(20)       NOT NULL,
    status       character varying(20)       NOT NULL,
    created_date timestamp without time zone NOT NULL,
    user_id      integer                     NOT NULL
);

ALTER TABLE ONLY public.tasks ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.tasks ADD CONSTRAINT tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);
