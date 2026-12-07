-- Authenticated workspace membership.
-- Roles are provisioned server-side.
-- No automatic access to existing simulations.

CREATE TABLE sterile.workspace_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    session_id UUID NOT NULL
        REFERENCES sterile.simulation_sessions(id)
        ON DELETE RESTRICT,

    user_id TEXT NOT NULL
        REFERENCES public."user"("id")
        ON DELETE RESTRICT,

    role TEXT NOT NULL,

    active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    revoked_at TIMESTAMPTZ,

    CONSTRAINT workspace_membership_role_valid
        CHECK (
            role IN (
                'surgeon',
                'nurse',
                'admin',
                'observer'
            )
        ),

    CONSTRAINT workspace_membership_unique
        UNIQUE (session_id, user_id),

    CONSTRAINT workspace_membership_revocation_consistent
        CHECK (
            (
                active = TRUE
                AND revoked_at IS NULL
            )
            OR
            (
                active = FALSE
                AND revoked_at IS NOT NULL
            )
        )
);

CREATE INDEX workspace_membership_active_user_idx
ON sterile.workspace_memberships (
    user_id,
    session_id
)
WHERE active = TRUE;

CREATE INDEX workspace_membership_active_role_idx
ON sterile.workspace_memberships (
    session_id,
    role
)
WHERE active = TRUE;
