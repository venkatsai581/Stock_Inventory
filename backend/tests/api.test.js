// End to end API tests against a temporary in-memory MongoDB
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryReplSet } = require("mongodb-memory-server-core");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123456";

const app = require("../app");
const { connectDB } = require("../config/db");
const { syncCatalog } = require("../utils/catalogSync");
const Product = require("../models/Product");

let db, server, base, admin, staff, staffId, productId;

const call = async (method, path, { token, body, raw } = {}) => {
    const res = await fetch(base + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` })
        },
        body: raw ?? (body && JSON.stringify(body))
    });
    const textBody = await res.text();
    const json = res.headers.get("content-type")?.includes("json") ? JSON.parse(textBody) : null;
    return { status: res.status, body: json, text: textBody };
};

const sample = { name: "Mouse", sku: "m-1", category: "Electronics", supplier: "Acme", price: 100, quantity: 10, reorderLevel: 3 };

before(async () => {
    db = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await connectDB(db.getUri("stockpilot_test"));
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}/api`;
}, { timeout: 180000 });

after(async () => {
    server?.close();
    await mongoose.disconnect();
    await db?.stop();
});

test("first admin can register exactly once", async () => {
    assert.equal((await call("GET", "/auth/status")).body.setupRequired, true);
    const body = { name: "Boss", email: "Boss@Example.com", password: "password123" };
    const first = await call("POST", "/auth/register", { body });
    assert.equal(first.status, 201);
    assert.equal(first.body.user.role, "admin");
    assert.equal(first.body.user.password, undefined);
    admin = first.body.token;
    assert.equal((await call("POST", "/auth/register", { body })).status, 403);
});

test("bad input gives clean 4xx errors", async () => {
    assert.equal((await call("POST", "/auth/login", { body: { email: { $ne: null }, password: "x" } })).status, 400);
    const broken = await call("POST", "/auth/login", { raw: "{oops" });
    assert.equal(broken.status, 400);
    assert.equal(broken.body.message, "Request body is not valid JSON");
    assert.equal((await call("GET", "/products")).status, 401);
    assert.equal((await call("GET", "/products", { token: "junk" })).status, 401);
    assert.equal((await call("GET", "/nope")).status, 404);
    assert.equal((await call("GET", "/products/123", { token: admin })).status, 400);
});

test("admin creates staff; staff is restricted", async () => {
    const created = await call("POST", "/users", { token: admin, body: { name: "Sam", email: "sam@example.com", password: "password123" } });
    assert.equal(created.status, 201);
    staffId = created.body.user.id;
    staff = (await call("POST", "/auth/login", { body: { email: "sam@example.com", password: "password123" } })).body.token;

    assert.equal((await call("POST", "/products", { token: staff, body: sample })).status, 403);
    assert.equal((await call("GET", "/users", { token: staff })).status, 403);
    assert.equal((await call("POST", "/categories", { token: staff, body: { name: "X" } })).status, 403);
});

test("product create, duplicate SKU, update and search", async () => {
    const created = await call("POST", "/products", { token: admin, body: sample });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.sku, "M-1");
    productId = created.body.data._id;

    assert.equal((await call("POST", "/products", { token: admin, body: sample })).status, 409);
    assert.equal((await call("POST", "/products", { token: admin, body: { ...sample, sku: "m-2", price: -1 } })).status, 400);

    const updated = await call("PUT", `/products/${productId}`, { token: admin, body: { ...sample, price: 150, quantity: 999 } });
    assert.equal(updated.body.data.price, 150);
    assert.equal(updated.body.data.quantity, 10, "edit must not change stock");

    assert.equal((await call("GET", "/products?search=.*", { token: staff })).body.count, 0);
    assert.equal((await call("GET", "/products?search=mou", { token: staff })).body.count, 1);
});

test("stock movements are validated and recorded", async () => {
    const move = (type, quantity) => call("POST", `/stock/${type}`, { token: staff, body: { productId, quantity } });

    assert.equal((await move("in", 5)).body.product.quantity, 15);
    assert.equal((await move("out", 100)).status, 400);
    assert.equal((await move("out", 1.5)).status, 400);
    assert.equal((await move("out", "2")).status, 400);
    assert.equal((await move("out", -2)).status, 400);
});

test("simultaneous stock-out requests cannot oversell", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () =>
        call("POST", "/stock/out", { token: staff, body: { productId, quantity: 4 } })));

    assert.equal(results.filter((r) => r.status === 201).length, 3);
    assert.equal((await Product.findById(productId)).quantity, 3);
});

test("history, dashboard and CSV export agree", async () => {
    const history = await call("GET", "/stock/transactions?limit=2", { token: staff });
    assert.equal(history.body.total, 5);
    assert.equal(history.body.pages, 3);
    assert.deepEqual(history.body.summary.OUT, { count: 3, units: 12 });
    assert.equal(history.body.data[0].performedByName, "Sam");

    const dash = await call("GET", "/dashboard/stats", { token: staff });
    assert.equal(dash.body.stats.totalQuantity, 3);
    assert.equal(dash.body.stats.inventoryValue, 450);
    assert.equal(dash.body.stats.lowStockCount, 1);

    await call("POST", "/stock/in", { token: staff, body: { productId, quantity: 1, note: "=HYPERLINK(1)" } });
    const csv = await call("GET", "/stock/transactions/export?type=IN", { token: staff });
    assert.match(csv.text, /"'=HYPERLINK\(1\)"/);
});

test("category rename reaches products; used entries cannot be deleted", async () => {
    await syncCatalog();
    const list = await call("GET", "/categories", { token: admin });
    const id = list.body.data[0]._id;
    assert.equal(list.body.data[0].products, 1);
    assert.equal((await call("POST", "/categories", { token: admin, body: { name: "ELECTRONICS" } })).status, 409);
    assert.equal((await call("PUT", `/categories/${id}`, { token: admin, body: { name: "Gadgets" } })).status, 200);
    assert.equal((await Product.findById(productId)).category, "Gadgets");
    assert.equal((await call("DELETE", `/categories/${id}`, { token: admin })).status, 409);
});

test("disabling staff and changing passwords end old sessions", async () => {
    await call("PATCH", `/users/${staffId}`, { token: admin, body: { isActive: false } });
    assert.equal((await call("GET", "/products", { token: staff })).status, 401);

    const changed = await call("PUT", "/auth/password", { token: admin, body: { currentPassword: "password123", newPassword: "password456" } });
    assert.equal(changed.status, 200);
    assert.equal((await call("GET", "/auth/me", { token: admin })).status, 401);
    admin = changed.body.token;
    assert.equal((await call("GET", "/auth/me", { token: admin })).status, 200);
});

test("deleting a product keeps its history", async () => {
    assert.equal((await call("DELETE", `/products/${productId}`, { token: admin })).status, 200);
    assert.equal((await call("GET", "/stock/transactions", { token: admin })).body.total, 6);
});

test("repeated failed logins are rate limited", async () => {
    let status;
    for (let i = 0; i < 12; i++) {
        status = (await call("POST", "/auth/login", { body: { email: "boss@example.com", password: "wrong" } })).status;
    }
    assert.equal(status, 429);
});
