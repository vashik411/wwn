import getpass

from app.core.security import hash_password


if __name__ == "__main__":
    password = getpass.getpass("New admin password (minimum 14 characters): ")
    if len(password) < 14:
        raise SystemExit("Use a password with at least 14 characters.")
    print("ADMIN_PASSWORD_HASH=" + hash_password(password))