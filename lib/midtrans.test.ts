import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { paymentOutcome, verifySignature } from "./midtrans";

const key = "SB-Mid-server-contoh";
const sign = (o: string, s: string, g: string) => createHash("sha512").update(o + s + g + key).digest("hex");

test("signature notifikasi Midtrans: SHA512(order_id+status_code+gross_amount+server_key)", () => {
  const n = { order_id: "HRIS-1-123", status_code: "200", gross_amount: "60000.00" };
  assert.equal(verifySignature({ ...n, signature_key: sign(n.order_id, n.status_code, n.gross_amount) }, key), true);
  assert.equal(verifySignature({ ...n, gross_amount: "1.00", signature_key: sign(n.order_id, n.status_code, n.gross_amount) }, key), false);
  assert.equal(verifySignature({ ...n, signature_key: sign(n.order_id, n.status_code, n.gross_amount) }, "kunci-lain"), false);
  assert.equal(verifySignature({ ...n }, key), false);
});

test("status transaksi Midtrans jadi lunas / menunggu / gagal", () => {
  assert.equal(paymentOutcome({ transaction_status: "settlement" }), "paid");
  assert.equal(paymentOutcome({ transaction_status: "capture", fraud_status: "accept" }), "paid");
  assert.equal(paymentOutcome({ transaction_status: "capture", fraud_status: "challenge" }), "pending");
  assert.equal(paymentOutcome({ transaction_status: "pending" }), "pending");
  for (const s of ["deny", "cancel", "expire", "failure"]) assert.equal(paymentOutcome({ transaction_status: s }), "failed");
});
