from fastapi import Header, HTTPException


async def get_current_user(x_user_id: str | None = Header(default=None), authorization: str | None = Header(default=None)) -> str:
    """
    Lightweight auth shim. In production, verify Supabase Auth JWT here.
    Accepts:
      - Authorization: Bearer <user_id or JWT>
      - X-User-Id header (dev only)
    """
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1]
        # TODO: validate JWT and extract sub/user_id
        return token
    if x_user_id:
        return x_user_id
    raise HTTPException(status_code=401, detail="Missing user context")
