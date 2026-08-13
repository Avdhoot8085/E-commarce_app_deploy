import sqlite3
from contextlib import contextmanager

DB_PATH = "store.db"


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_db() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                artist TEXT NOT NULL,
                genre TEXT NOT NULL,
                year INTEGER NOT NULL,
                price_cents INTEGER NOT NULL,
                stock INTEGER NOT NULL DEFAULT 0,
                description TEXT NOT NULL,
                color TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS cart_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                product_id INTEGER NOT NULL REFERENCES products(id),
                quantity INTEGER NOT NULL DEFAULT 1,
                UNIQUE(session_id, product_id)
            );

            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                total_cents INTEGER NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            );
            """
        )

        count = db.execute("SELECT COUNT(*) c FROM products").fetchone()["c"]
        if count == 0:
            seed = [
                ("Nightshift Frequencies", "Marra & The Static", "Electronic", 2019, 2400, 14,
                 "Analog synth textures recorded live in a single 40-minute take.", "#C89B3C"),
                ("Low Tide Sessions", "Coral Isles", "Jazz", 2017, 2800, 6,
                 "Warm brushed-drum jazz cut direct to lacquer, no overdubs.", "#8C3F2D"),
                ("Concrete Bloom", "Verso", "Post-Punk", 2021, 2200, 20,
                 "Angular guitars and dry drums, mastered loud on purpose.", "#5C7A6B"),
                ("Field Recordings Vol. II", "Otis Renner", "Ambient", 2015, 2000, 9,
                 "Tape hiss and forest static layered into slow-moving drones.", "#7A6A8C"),
                ("Split Decision", "Various Artists", "Soul", 2018, 2600, 11,
                 "Six-track soul comp pressed from original 45 masters.", "#B85C4A"),
                ("Glass House", "Ines Duarte", "Folk", 2020, 2500, 17,
                 "Fingerpicked guitar and single-mic vocals, cut in a stairwell.", "#C89B3C"),
                ("Static Bloom EP", "Marra & The Static", "Electronic", 2022, 1800, 25,
                 "Four-track follow-up to Nightshift Frequencies.", "#8C3F2D"),
                ("Rooftop Sessions", "Coral Isles", "Jazz", 2019, 3000, 4,
                 "Live rooftop recording, pressed in a run of 500.", "#5C7A6B"),
            ]
            db.executemany(
                "INSERT INTO products (title, artist, genre, year, price_cents, stock, description, color) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                seed,
            )
