
from backend.app.db.session import SessionLocal
from backend.app.models.user import User


def main():
    username = input("Введите username будущего администратора: ").strip()

    if not username:
        print("Username не может быть пустым.")
        return

    db = SessionLocal()

    try:
        user = (
            db.query(User)
            .filter(User.username == username)
            .first()
        )

        if user is None:
            print("Пользователь не найден.")
            return

        if user.is_admin:
            print("Этот пользователь уже является администратором.")
            return

        user.is_admin = True
        db.commit()

        print(f"Пользователь {username} теперь администратор.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
