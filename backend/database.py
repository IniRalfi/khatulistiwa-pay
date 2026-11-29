import sqlite3
from pathlib import Path
from typing import Any

DB_PATH = Path(__file__).resolve().parent / "data" / "khatulistiwapay.db"

DEFAULT_USERS: list[dict[str, Any]] = [
    {
        "id": "USR-001",
        "name": "Andi Pratama",
        "role": "Mahasiswa / Reguler",
        "balance": 3500000,
        "avg_transaction": 75000,
        "city": "Pontianak",
        "active_hours": "08:00 – 21:00 WIB",
        "active_start_hour": 8,
        "active_end_hour": 21,
        "masked_card": "**** 4829",
        "avatar_url": "https://api.dicebear.com/9.x/avataaars/svg?seed=AndiPratama&backgroundColor=a0e0ef",
        "protection_status": "Aktif — Shield Standar",
        "description": "Transaksi harian nominal kecil hingga menengah untuk kebutuhan kampus & digital.",
        "is_custom": 0,
    },
    {
        "id": "USR-002",
        "name": "Siti Rahma",
        "role": "Pemilik UMKM",
        "balance": 48500000,
        "avg_transaction": 2500000,
        "city": "Jakarta Selatan",
        "active_hours": "07:00 – 19:00 WIB",
        "active_start_hour": 7,
        "active_end_hour": 19,
        "masked_card": "**** 7314",
        "avatar_url": "https://api.dicebear.com/9.x/avataaars/svg?seed=SitiRahma&backgroundColor=a0e0ef",
        "protection_status": "Aktif — Shield Bisnis",
        "description": "Frekuensi pembayaran supplier tinggi dengan variasi kategori belanja usaha.",
        "is_custom": 0,
    },
    {
        "id": "USR-003",
        "name": "Budi Santoso",
        "role": "Eksekutif Prioritas",
        "balance": 145000000,
        "avg_transaction": 8000000,
        "city": "Surabaya",
        "active_hours": "08:00 – 22:00 WIB",
        "active_start_hour": 8,
        "active_end_hour": 22,
        "masked_card": "**** 9052",
        "avatar_url": "https://api.dicebear.com/9.x/avataaars/svg?seed=BudiSantoso&backgroundColor=a0e0ef",
        "protection_status": "Aktif — Shield Prioritas",
        "description": "Limit transaksi besar dengan pemantauan ekstra terhadap pola anomali lintas waktu.",
        "is_custom": 0,
    },
    {
        "id": "USR-004",
        "name": "Rina Kusuma",
        "role": "Freelancer / Akun Baru",
        "balance": 6200000,
        "avg_transaction": 250000,
        "city": "Bandung",
        "active_hours": "10:00 – 23:00 WIB",
        "active_start_hour": 10,
        "active_end_hour": 23,
        "masked_card": "**** 2186",
        "avatar_url": "https://api.dicebear.com/9.x/avataaars/svg?seed=RinaKusuma&backgroundColor=a0e0ef",
        "protection_status": "Aktif — Pengawasan Ketat",
        "description": "Akun baru dengan sensitivitas tinggi terhadap indikasi card testing nominal mikro.",
        "is_custom": 0,
    },
]


def _get_connection() -> sqlite3.Connection:
    """
    [EN] Open a SQLite connection with Row factory enabled.
    [ID] Membuka koneksi SQLite dengan Row factory aktif.
    """
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """
    [EN] Create the users table if missing and seed the 4 default demo personas.
    [ID] Membuat tabel users jika belum ada dan mengisi 4 persona demo bawaan.
    """
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                balance REAL NOT NULL,
                avg_transaction REAL NOT NULL,
                city TEXT NOT NULL,
                active_hours TEXT NOT NULL,
                active_start_hour INTEGER NOT NULL,
                active_end_hour INTEGER NOT NULL,
                masked_card TEXT NOT NULL,
                avatar_url TEXT NOT NULL,
                protection_status TEXT NOT NULL,
                description TEXT NOT NULL,
                is_custom INTEGER NOT NULL DEFAULT 1
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if count == 0:
            conn.executemany(
                """
                INSERT INTO users (
                    id, name, role, balance, avg_transaction, city, active_hours,
                    active_start_hour, active_end_hour, masked_card, avatar_url,
                    protection_status, description, is_custom
                ) VALUES (
                    :id, :name, :role, :balance, :avg_transaction, :city, :active_hours,
                    :active_start_hour, :active_end_hour, :masked_card, :avatar_url,
                    :protection_status, :description, :is_custom
                )
                """,
                DEFAULT_USERS,
            )
        conn.commit()


def _row_to_user_dict(row: sqlite3.Row) -> dict[str, Any]:
    """
    [EN] Convert a SQLite user row to camelCase JSON structure matching frontend DemoUser.
    [ID] Mengonversi baris SQLite user ke struktur JSON camelCase sesuai DemoUser di frontend.
    """
    return {
        "id": row["id"],
        "name": row["name"],
        "role": row["role"],
        "balance": row["balance"],
        "avgTransaction": row["avg_transaction"],
        "city": row["city"],
        "activeHours": row["active_hours"],
        "activeStartHour": row["active_start_hour"],
        "activeEndHour": row["active_end_hour"],
        "maskedCard": row["masked_card"],
        "avatarUrl": row["avatar_url"],
        "protectionStatus": row["protection_status"],
        "description": row["description"],
        "isCustom": bool(row["is_custom"]),
    }


def list_users() -> list[dict[str, Any]]:
    """
    [EN] Return all customer personas ordered with default personas first, then custom users.
    [ID] Mengembalikan seluruh persona nasabah dengan urutan persona bawaan lalu user kustom.
    """
    with _get_connection() as conn:
        rows = conn.execute("SELECT * FROM users ORDER BY is_custom ASC, id ASC").fetchall()
        return [_row_to_user_dict(r) for r in rows]


def create_user(payload: dict[str, Any]) -> dict[str, Any]:
    """
    [EN] Persist a new custom customer persona in SQLite and return the created record.
    [ID] Menyimpan persona nasabah kustom baru ke SQLite dan mengembalikan data yang tersimpan.
    """
    with _get_connection() as conn:
        existing_ids = {r[0] for r in conn.execute("SELECT id FROM users").fetchall()}
        next_num = 1
        while f"USR-{next_num:03d}" in existing_ids:
            next_num += 1
        user_id = f"USR-{next_num:03d}"

        start_h = int(payload["active_start_hour"])
        end_h = int(payload["active_end_hour"])
        active_hours = f"{start_h:02d}:00 – {end_h:02d}:00 WIB"
        seed = "".join(ch for ch in payload["name"] if ch.isalnum()) or user_id
        card_suffix = f"{(1000 + (abs(hash(seed)) % 9000))}"

        record = {
            "id": user_id,
            "name": payload["name"].strip(),
            "role": payload["role"].strip(),
            "balance": float(payload["balance"]),
            "avg_transaction": float(payload["avg_transaction"]),
            "city": payload["city"].strip(),
            "active_hours": active_hours,
            "active_start_hour": start_h,
            "active_end_hour": end_h,
            "masked_card": f"**** {card_suffix}",
            "avatar_url": f"https://api.dicebear.com/9.x/avataaars/svg?seed={seed}&backgroundColor=a0e0ef",
            "protection_status": "Aktif — Profil Kustom",
            "description": payload.get("description")
            or f"Profil kustom {payload['name'].strip()} dengan jam aktif {active_hours}.",
            "is_custom": 1,
        }

        conn.execute(
            """
            INSERT INTO users (
                id, name, role, balance, avg_transaction, city, active_hours,
                active_start_hour, active_end_hour, masked_card, avatar_url,
                protection_status, description, is_custom
            ) VALUES (
                :id, :name, :role, :balance, :avg_transaction, :city, :active_hours,
                :active_start_hour, :active_end_hour, :masked_card, :avatar_url,
                :protection_status, :description, :is_custom
            )
            """,
            record,
        )
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return _row_to_user_dict(row)
