import secrets, string
def new_tracking_id() -> str:
    return "NGK-" + "".join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))
