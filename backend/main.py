import os
import uuid

from fastapi import FastAPI, Request, Response, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import get_db, init_db

app = FastAPI(title="Wax & Wane Records API")

# Comma-separated list, e.g. FRONTEND_ORIGINS=https://yourapp.vercel.app,http://localhost:5173
origins = os.environ.get("FRONTEND_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db()


IS_PROD = os.environ.get("ENV", "development") == "production"


def get_session_id(request: Request, response: Response) -> str:
    session_id = request.cookies.get("session_id")
    if not session_id:
        session_id = str(uuid.uuid4())
        # Cross-site cookies (frontend/backend on different domains) need
        # SameSite=None + Secure in production; localhost is fine with Lax.
        if IS_PROD:
            response.set_cookie(
                "session_id", session_id, httponly=True, samesite="none", secure=True
            )
        else:
            response.set_cookie("session_id", session_id, httponly=True, samesite="lax")
    return session_id


class CartAdd(BaseModel):
    product_id: int
    quantity: int = 1


class CartUpdate(BaseModel):
    quantity: int


def product_to_dict(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "artist": row["artist"],
        "genre": row["genre"],
        "year": row["year"],
        "price_cents": row["price_cents"],
        "stock": row["stock"],
        "description": row["description"],
        "color": row["color"],
    }


@app.get("/api/products")
def list_products(genre: str | None = None):
    with get_db() as db:
        if genre:
            rows = db.execute(
                "SELECT * FROM products WHERE genre = ? ORDER BY id", (genre,)
            ).fetchall()
        else:
            rows = db.execute("SELECT * FROM products ORDER BY id").fetchall()
        return {"products": [product_to_dict(r) for r in rows]}


@app.get("/api/products/{product_id}")
def get_product(product_id: int):
    with get_db() as db:
        row = db.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Record not found")
        return product_to_dict(row)


def cart_to_response(db, session_id):
    rows = db.execute(
        """
        SELECT ci.id as cart_item_id, ci.quantity, p.*
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        WHERE ci.session_id = ?
        ORDER BY ci.id
        """,
        (session_id,),
    ).fetchall()
    items = []
    total_cents = 0
    for r in rows:
        item = product_to_dict(r)
        item["cart_item_id"] = r["cart_item_id"]
        item["quantity"] = r["quantity"]
        item["subtotal_cents"] = r["quantity"] * r["price_cents"]
        total_cents += item["subtotal_cents"]
        items.append(item)
    return {"items": items, "total_cents": total_cents}


@app.get("/api/cart")
def get_cart(request: Request, response: Response):
    session_id = get_session_id(request, response)
    with get_db() as db:
        return cart_to_response(db, session_id)


@app.post("/api/cart/add")
def add_to_cart(payload: CartAdd, request: Request, response: Response):
    session_id = get_session_id(request, response)
    with get_db() as db:
        product = db.execute(
            "SELECT * FROM products WHERE id = ?", (payload.product_id,)
        ).fetchone()
        if not product:
            raise HTTPException(status_code=404, detail="Record not found")

        existing = db.execute(
            "SELECT * FROM cart_items WHERE session_id = ? AND product_id = ?",
            (session_id, payload.product_id),
        ).fetchone()

        new_qty = payload.quantity + (existing["quantity"] if existing else 0)
        if new_qty > product["stock"]:
            raise HTTPException(status_code=400, detail="Not enough stock")

        if existing:
            db.execute(
                "UPDATE cart_items SET quantity = ? WHERE id = ?",
                (new_qty, existing["id"]),
            )
        else:
            db.execute(
                "INSERT INTO cart_items (session_id, product_id, quantity) VALUES (?, ?, ?)",
                (session_id, payload.product_id, payload.quantity),
            )
        return cart_to_response(db, session_id)


@app.put("/api/cart/{cart_item_id}")
def update_cart_item(cart_item_id: int, payload: CartUpdate, request: Request, response: Response):
    session_id = get_session_id(request, response)
    with get_db() as db:
        item = db.execute(
            "SELECT * FROM cart_items WHERE id = ? AND session_id = ?",
            (cart_item_id, session_id),
        ).fetchone()
        if not item:
            raise HTTPException(status_code=404, detail="Cart item not found")

        if payload.quantity <= 0:
            db.execute("DELETE FROM cart_items WHERE id = ?", (cart_item_id,))
        else:
            product = db.execute(
                "SELECT * FROM products WHERE id = ?", (item["product_id"],)
            ).fetchone()
            if payload.quantity > product["stock"]:
                raise HTTPException(status_code=400, detail="Not enough stock")
            db.execute(
                "UPDATE cart_items SET quantity = ? WHERE id = ?",
                (payload.quantity, cart_item_id),
            )
        return cart_to_response(db, session_id)


@app.delete("/api/cart/{cart_item_id}")
def remove_cart_item(cart_item_id: int, request: Request, response: Response):
    session_id = get_session_id(request, response)
    with get_db() as db:
        db.execute(
            "DELETE FROM cart_items WHERE id = ? AND session_id = ?",
            (cart_item_id, session_id),
        )
        return cart_to_response(db, session_id)


@app.post("/api/checkout")
def checkout(request: Request, response: Response):
    session_id = get_session_id(request, response)
    with get_db() as db:
        cart = cart_to_response(db, session_id)
        if not cart["items"]:
            raise HTTPException(status_code=400, detail="Cart is empty")

        for item in cart["items"]:
            db.execute(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                (item["quantity"], item["id"]),
            )
        db.execute(
            "INSERT INTO orders (session_id, total_cents) VALUES (?, ?)",
            (session_id, cart["total_cents"]),
        )
        order_id = db.execute("SELECT last_insert_rowid() id").fetchone()["id"]
        db.execute("DELETE FROM cart_items WHERE session_id = ?", (session_id,))
        return {"order_id": order_id, "total_cents": cart["total_cents"]}
